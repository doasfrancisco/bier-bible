import fs from "node:fs";
import path from "node:path";

const SERVER = process.env.SERVER;
const CMD = process.argv[2] || "put";
const OUT = process.env.OUT || "index.html";
const PAGE_FILE = process.env.PAGE_FILE || process.env.ENTRY || "";
const FEATURE_DIR = process.env.FEATURE_DIR ? path.resolve(process.env.FEATURE_DIR) : "";
const BASE_DIR = process.env.BASE_DIR ? path.resolve(process.env.BASE_DIR) : "";
const BASE_SRC = process.env.BASE_SRC ? path.resolve(process.env.BASE_SRC) : "";
const EXTRA_FILES = (process.env.EXTRA_FILES || "").split(",").map((s) => s.trim()).filter(Boolean);
const SKIP_SOURCES = process.env.SKIP_SOURCES === "1";
const SYNC = process.env.SYNC === "1";
const KEEP_PREFIXES = (process.env.KEEP_PREFIXES || "").split(",").map((s) => s.trim()).filter(Boolean);
const CONCURRENCY = Math.min(24, Math.max(1, Number(process.env.CONCURRENCY || 16)));

const toPosix = (p) => p.split(path.sep).join("/");
const encodePath = (p) => p.split("/").map(encodeURIComponent).join("/");

async function runPool(items, limit, fn) {
  let idx = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (idx < items.length) {
        const cur = items[idx++];
        await fn(cur);
      }
    })
  );
}

async function syncDeleteStale(id, keptKeys) {
  if (!SYNC) return 0;
  const listRes = await fetch(`${SERVER}/api/abstractions/${id}/files`);
  if (!listRes.ok) throw new Error(`Failed to list files for sync: ${listRes.status}`);
  const existing = await listRes.json();
  const stale = existing
    .map((f) => f.path)
    .filter((p) => !keptKeys.has(p) && !KEEP_PREFIXES.some((pre) => p.startsWith(pre)));
  await runPool(stale, CONCURRENCY, async (p) => {
    const res = await fetch(`${SERVER}/api/abstractions/${id}/files/${encodePath(p)}`, { method: "DELETE" });
    if (!res.ok && res.status !== 404) throw new Error(`DELETE ${res.status} on ${p}`);
  });
  return stale.length;
}

if (CMD === "dir") {
  const dirArg = process.argv[3] || process.env.UPLOAD_DIR;
  const id = process.env.ID;
  if (!dirArg) throw new Error("Usage: ID=<id> node build/upload.mjs dir <folder>");
  if (!id && process.env.DRY_RUN !== "1") throw new Error("Set ID=<abstraction-id> for dir upload");
  const root = path.resolve(dirArg);
  const skipNames = new Set(["node_modules", ".git", ".next", "dist", ".DS_Store"]);
  const extraSkip = new Set((process.env.SKIP_NAMES || "").split(",").map((s) => s.trim()).filter(Boolean));
  const entries = [];
  const walk = (cur) => {
    for (const e of fs.readdirSync(cur, { withFileTypes: true })) {
      if (e.isSymbolicLink()) continue;
      if (skipNames.has(e.name) || extraSkip.has(e.name)) continue;
      const abs = path.join(cur, e.name);
      if (e.isDirectory()) walk(abs);
      else if (e.isFile()) {
        const rel = toPosix(path.relative(root, abs));
        entries.push([rel, abs]);
      }
    }
  };
  walk(root);
  entries.sort((a, b) => a[0].localeCompare(b[0]));

  const t0 = performance.now();
  const totalBytes = entries.reduce((sum, [, abs]) => sum + fs.statSync(abs).size, 0);
  const totalKb = Math.round(totalBytes / 1024);

  if (process.env.DRY_RUN === "1") {
    console.log(JSON.stringify({ dryRun: true, mode: "dir", files: entries.length, kb: totalKb, names: entries.map(([k]) => k) }));
    process.exit(0);
  }

  await runPool(entries, CONCURRENCY, async ([rel, abs]) => {
    const body = fs.readFileSync(abs);
    const res = await fetch(`${SERVER}/api/abstractions/${id}/files/${encodePath(rel)}`, { method: "PUT", body });
    if (!res.ok) throw new Error(`${res.status} on ${rel}: ${await res.text()}`);
  });

  const deleted = await syncDeleteStale(id, new Set(entries.map(([k]) => k)));
  const patch = {};
  if (process.env.SHOWN) patch.shown = process.env.SHOWN;
  else if (entries.some(([k]) => k === "index.html")) patch.shown = "index.html";
  if (process.env.OPEN_FILE) patch.open = process.env.OPEN_FILE;
  if (Object.keys(patch).length) {
    const pRes = await fetch(`${SERVER}/api/abstractions/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (!pRes.ok) throw new Error(`PATCH ${pRes.status}: ${await pRes.text()}`);
  }

  console.log(JSON.stringify({ id, url: `${SERVER}/view/${id}/`, mode: "dir", files: entries.length, deleted, kb: totalKb, concurrency: CONCURRENCY, ms: Math.round(performance.now() - t0) }));
  process.exit(0);
}

const files = { "index.html": fs.readFileSync(OUT) };
let openFile = process.env.OPEN_FILE || "";

const addFile = (relKey, absPath) => {
  const key = toPosix(relKey).replace(/^\.\//, "").replace(/^\/+/, "");
  if (!key || files[key]) return;
  if (fs.existsSync(absPath) && fs.statSync(absPath).isFile()) {
    files[key] = fs.readFileSync(absPath);
  }
};

if (PAGE_FILE && fs.existsSync(PAGE_FILE)) {
  const abs = path.resolve(PAGE_FILE);
  const key = FEATURE_DIR && abs.startsWith(FEATURE_DIR + path.sep) ? path.relative(FEATURE_DIR, abs) : path.basename(abs);
  addFile(key, abs);
  if (!openFile) openFile = toPosix(key);
}

for (const entry of EXTRA_FILES) {
  const eq = entry.indexOf("=");
  if (eq > 0) {
    addFile(entry.slice(0, eq).trim(), path.resolve(entry.slice(eq + 1).trim()));
  } else {
    const abs = path.resolve(entry);
    const key = FEATURE_DIR && abs.startsWith(FEATURE_DIR + path.sep) ? path.relative(FEATURE_DIR, abs) : path.basename(abs);
    addFile(key, abs);
  }
}

if (FEATURE_DIR && fs.existsSync(FEATURE_DIR) && !SKIP_SOURCES) {
  const humans = fs.readdirSync(FEATURE_DIR).filter((f) => f.endsWith(".human"));
  const preferred = humans.find((f) => f === "feature.human") || humans.find((f) => f !== "digent.human" && f !== "mina.human" && f !== "palini.human") || humans[0];
  for (const h of humans) {
    if (humans.length > 1 && (h === "digent.human" || h === "mina.human" || h === "palini.human")) continue;
    const hPath = path.join(FEATURE_DIR, h);
    addFile(h, hPath);
    const text = fs.readFileSync(hPath, "utf8");
    for (const m of text.matchAll(/\(abs:([^)#\s]+)/g)) {
      const target = decodeURIComponent(m[1]);
      if (target.startsWith("http://") || target.startsWith("https://")) continue;
      addFile(target, path.join(FEATURE_DIR, target));
    }
  }
  if (!openFile && preferred) openFile = preferred;

  const baseRoot = BASE_DIR || (BASE_SRC ? (path.basename(BASE_SRC) === "src" ? path.dirname(BASE_SRC) : BASE_SRC) : "");
  const walk = (sub) => {
    const start = path.join(FEATURE_DIR, sub);
    if (!fs.existsSync(start)) return [];
    const out = [];
    const stack = [sub];
    while (stack.length) {
      const cur = stack.pop();
      for (const e of fs.readdirSync(path.join(FEATURE_DIR, cur), { withFileTypes: true })) {
        if (e.name === "node_modules" || e.name === "dist" || e.name === ".next" || e.name === "photos" || e.name === "fonts") continue;
        const rel = path.join(cur, e.name);
        if (e.isDirectory()) stack.push(rel);
        else out.push(rel);
      }
    }
    return out;
  };

  if (baseRoot && fs.existsSync(baseRoot)) {
    for (const rel of [...walk("src"), ...walk("build")]) {
      if (!/\.(jsx?|tsx?|mjs|css)$/.test(rel)) continue;
      const curAbs = path.join(FEATURE_DIR, rel);
      const baseAbs = path.join(baseRoot, rel);
      const altAbs = BASE_SRC && rel.startsWith("src" + path.sep) ? path.join(BASE_SRC, rel.slice(4)) : "";
      const refAbs = fs.existsSync(baseAbs) ? baseAbs : (altAbs && fs.existsSync(altAbs) ? altAbs : "");
      if (!refAbs || fs.readFileSync(refAbs, "utf8") !== fs.readFileSync(curAbs, "utf8")) {
        addFile(rel, curAbs);
      }
    }
  }
}

if (!openFile) openFile = "index.html";

const t0 = performance.now();
const totalKb = Math.round(Object.values(files).reduce((a, b) => a + b.length, 0) / 1024);

if (process.env.DRY_RUN === "1") {
  console.log(JSON.stringify({ dryRun: true, open: openFile, sync: SYNC, files: Object.keys(files).length, kb: totalKb, names: Object.keys(files).sort() }));
  process.exit(0);
}

if (CMD === "new") {
  if (!process.env.PROJECT || !process.env.PAGE) throw new Error("Set PROJECT=p-... and PAGE=pg-...");
  const [x, y, w, h] = (process.env.POS || "0,0,1431,914").split(",").map(Number);
  const textFiles = Object.fromEntries(Object.entries(files).map(([k, buf]) => [k, buf.toString("utf8")]));
  const res = await fetch(`${SERVER}/api/abstractions`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      name: process.env.NAME || "new abstraction",
      project: process.env.PROJECT,
      page: process.env.PAGE,
      shown: "index.html",
      open: openFile,
      position: { x, y, w, h },
      files: textFiles,
    }),
  });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  await fetch(`${SERVER}/api/abstractions/${data.id}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ position: { x, y, w, h } }),
  });
  console.log(JSON.stringify({ id: data.id, url: `${SERVER}/view/${data.id}/`, open: openFile, files: Object.keys(files).length, kb: totalKb, ms: Math.round(performance.now() - t0) }));
} else {
  const id = process.env.ID;
  if (!id) throw new Error("Set ID=<abstraction-id> for upload");
  const entries = Object.entries(files);
  await runPool(entries, CONCURRENCY, async ([name, body]) => {
    const res = await fetch(`${SERVER}/api/abstractions/${id}/files/${encodePath(name)}`, { method: "PUT", body });
    if (!res.ok) throw new Error(`${res.status} on ${name}: ${await res.text()}`);
  });
  const deleted = await syncDeleteStale(id, new Set(Object.keys(files)));
  if (SYNC || process.env.OPEN_FILE || process.env.SHOWN) {
    const patch = { shown: process.env.SHOWN || "index.html", open: openFile };
    await fetch(`${SERVER}/api/abstractions/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(patch),
    });
  }
  console.log(JSON.stringify({ id, url: `${SERVER}/view/${id}/`, open: openFile, files: entries.length, deleted, kb: totalKb, concurrency: CONCURRENCY, ms: Math.round(performance.now() - t0) }));
}
