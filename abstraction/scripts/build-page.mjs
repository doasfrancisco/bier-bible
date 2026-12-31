import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";

const SERVER = process.env.SERVER;
const RUNTIME_ID = process.env.RUNTIME_ID || "";
const APP_MODULES = process.env.APP_MODULES ? path.resolve(process.env.APP_MODULES) : "";
const HOME_ROUTE = process.env.HOME_ROUTE || "/";
const ROUTE = process.env.ROUTE || HOME_ROUTE;
const PAGE_FILE = process.env.PAGE_FILE || process.argv[2] || "";
const ROUTES_SPEC = process.env.ROUTES || "";
const OUT = process.env.OUT || "index.html";
const LOCAL_LIST = (process.env.LOCAL || "").split(",").map((s) => s.trim()).filter(Boolean);
const CACHE_DIR = path.join(os.homedir(), ".cache", "fastabs");
const TOOLS_MODULES = path.join(CACHE_DIR, "tools", "node_modules");

const ALWAYS_SINGLETON = new Set([
  "react",
  "react/jsx-runtime",
  "react-dom",
  "react-dom/client",
  "@tanstack/react-query",
  "sonner",
]);

if (!RUNTIME_ID) throw new Error("Set RUNTIME_ID=<openabs-runtime-id>");
if (!APP_MODULES || !fs.existsSync(APP_MODULES)) {
  throw new Error("Set APP_MODULES=<path/to/this-app/node_modules> (install dependencies in this project first if node_modules does not exist)");
}

const appReq = createRequire(path.join(APP_MODULES, "_"));
function tryLoad(modName) {
  try {
    return appReq(modName);
  } catch {
    return null;
  }
}

function loadFrom(dir, modName) {
  if (!dir || !fs.existsSync(dir)) return null;
  try {
    return createRequire(path.join(path.resolve(dir), "_"))(modName);
  } catch {
    return null;
  }
}

const esbuild =
  tryLoad("esbuild") ||
  loadFrom(process.env.ESBUILD_MODULES, "esbuild") ||
  loadFrom(TOOLS_MODULES, "esbuild");
if (!esbuild) {
  throw new Error(`esbuild not found in APP_MODULES (${APP_MODULES}) or ${TOOLS_MODULES}; install esbuild once in ~/.cache/fastabs/tools or set ESBUILD_MODULES=<path/to/node_modules-with-esbuild>`);
}
const hasLucide = Boolean(tryLoad("lucide-react/package.json"));

async function cachedFetch(cacheName, url, refresh = false) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const cachePath = path.join(CACHE_DIR, cacheName);
  if (!refresh && fs.existsSync(cachePath)) return fs.readFileSync(cachePath, "utf8");
  const res = await fetch(url);
  if (!res.ok) return null;
  const text = await res.text();
  fs.writeFileSync(cachePath, text);
  return text;
}

async function loadManifest(runtimeId) {
  const raw = await cachedFetch(
    `manifest-${runtimeId}.json`,
    `${SERVER}/view/${runtimeId}/files/manifest.json`,
    process.env.REFRESH_MANIFEST === "1"
  );
  if (!raw) throw new Error(`Failed to fetch manifest for ${runtimeId}`);
  return JSON.parse(raw);
}

async function loadRuntimeIcons(runtimeId, manifest) {
  if (Array.isArray(manifest.icons)) return new Set(manifest.icons);
  const entry =
    (await cachedFetch(`entry-${runtimeId}.jsx`, `${SERVER}/view/${runtimeId}/files/build/runtime-entry.jsx`)) ||
    (runtimeId === "332fdfbc"
      ? await cachedFetch(`entry-${runtimeId}.jsx`, `${SERVER}/view/bc790dff/files/build/runtime-entry.jsx`)
      : null);
  if (!entry) return null;
  const m = entry.match(/import\s*\{([^}]*)\}\s*from\s*["']lucide-react["']/);
  if (!m) return null;
  return new Set(m[1].split(",").map((s) => s.trim().split(/\s+as\s+/).pop().trim()).filter(Boolean));
}

function buildLucideMap() {
  const dir = path.dirname(appReq.resolve("lucide-react/package.json"));
  let text = "";
  for (const rel of ["dist/esm/lucide-react.mjs", "dist/esm/lucide-react.js"]) {
    const p = path.join(dir, rel);
    if (fs.existsSync(p)) {
      text = fs.readFileSync(p, "utf8");
      break;
    }
  }
  const map = new Map();
  for (const m of text.matchAll(/export \{([^}]+)\} from '(\.\/icons\/[^']+)'/g)) {
    for (const part of m[1].split(",")) {
      const [a, b] = part.trim().split(/\s+as\s+/);
      map.set((b || a).trim(), { file: path.join(dir, "dist/esm", m[2]), name: a.trim() });
    }
  }
  return map;
}

const t0 = performance.now();
const manifest = await loadManifest(RUNTIME_ID);
const globalName = process.env.RUNTIME_GLOBAL || manifest.global || `__${String(manifest.app || "APP").toUpperCase()}__`;
const runtimeIcons = await loadRuntimeIcons(RUNTIME_ID, manifest);
let lucideCache = null;
const getLucideMap = () => {
  if (!lucideCache && hasLucide) lucideCache = buildLucideMap();
  return lucideCache;
};

const isExcluded = (mod) => !ALWAYS_SINGLETON.has(mod) && LOCAL_LIST.some((tok) => mod === tok || mod.includes(tok));
const externals = new Set((manifest.modules || []).filter((m) => !isExcluded(m)));

const assetBase =
  process.env.ASSET_BASE ||
  process.env.PHOTO_BASE ||
  (manifest.assets && manifest.assets.photos) ||
  (manifest.app === "digent" ? "/view/43a8ab77/files/build/photos/" : "");

const routeEntries = [];
if (ROUTES_SPEC) {
  for (const pair of ROUTES_SPEC.split(",").map((s) => s.trim()).filter(Boolean)) {
    const eq = pair.indexOf("=");
    if (eq <= 0) throw new Error(`Invalid ROUTES item: ${pair} (expected /route=path/to/Page.jsx)`);
    routeEntries.push([pair.slice(0, eq).trim(), path.resolve(pair.slice(eq + 1).trim())]);
  }
} else if (PAGE_FILE) {
  routeEntries.push([ROUTE, path.resolve(PAGE_FILE)]);
}

let pageJs = `window[${JSON.stringify(globalName)}].mount({ homeRoute: ${JSON.stringify(HOME_ROUTE)} });`;

if (routeEntries.length) {
  const firstFile = routeEntries[0][1];
  const resolveDir = path.dirname(firstFile);
  const srcRootMarker = `${path.sep}src${path.sep}`;
  const idx = firstFile.indexOf(srcRootMarker);
  const srcRoot = idx >= 0 ? firstFile.slice(0, idx + 4) : null;

  const resolveLocal = (base) => {
    for (const c of [
      base,
      `${base}.js`,
      `${base}.jsx`,
      `${base}.ts`,
      `${base}.tsx`,
      `${base}.mjs`,
      `${base}.json`,
      path.join(base, "index.js"),
      path.join(base, "index.jsx"),
      path.join(base, "index.ts"),
      path.join(base, "index.tsx"),
    ]) {
      if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
    }
    return null;
  };

  const plugin = {
    name: "openabs-real-runtime",
    setup(build) {
      build.onResolve({ filter: /\.css$/ }, () => ({ path: "css", namespace: "empty" }));
      build.onLoad({ filter: /.*/, namespace: "empty" }, () => ({ contents: "", loader: "js" }));

      if (assetBase) {
        build.onResolve({ filter: /^\.\/photos\/.+\.(jpe?g|png|webp|gif|svg)$/i }, (args) => ({
          path: path.basename(args.path),
          namespace: "asset-url",
        }));
        build.onLoad({ filter: /.*/, namespace: "asset-url" }, (args) => ({
          contents: `export default ${JSON.stringify(assetBase + args.path)};`,
          loader: "js",
        }));
      }

      build.onResolve({ filter: /\?url$/ }, (args) => ({
        path: path.resolve(args.resolveDir, args.path.slice(0, -4)),
        namespace: "asset-dataurl",
      }));
      build.onLoad({ filter: /.*/, namespace: "asset-dataurl" }, (args) => ({
        contents: fs.readFileSync(args.path),
        loader: "dataurl",
      }));

      if (externals.has("lucide-react") && hasLucide) {
        build.onResolve({ filter: /^lucide-react$/ }, (args) => {
          if (!args.importer || args.namespace !== "file") return { path: "lucide-react", namespace: "rt" };
          return { path: args.importer, namespace: "lucide-split" };
        });
        build.onLoad({ filter: /.*/, namespace: "lucide-split" }, (args) => {
          const text = fs.readFileSync(args.path, "utf8");
          const names = new Set();
          for (const m of text.matchAll(/import\s*\{([^}]*)\}\s*from\s*["']lucide-react["']/g)) {
            for (const part of m[1].split(",")) {
              const n = part.trim().split(/\s+as\s+/)[0].trim();
              if (n) names.add(n);
            }
          }
          const lmap = getLucideMap();
          const lines = [`const R = window[${JSON.stringify(globalName)}].require("lucide-react");`];
          for (const n of names) {
            if (runtimeIcons && runtimeIcons.has(n)) {
              lines.push(`export const ${n} = R.${n};`);
            } else if (lmap && lmap.has(n)) {
              const hit = lmap.get(n);
              if (runtimeIcons) {
                lines.push(`export { ${hit.name} as ${n} } from ${JSON.stringify(hit.file)};`);
              } else {
                lines.push(`import { ${hit.name} as __fb_${n} } from ${JSON.stringify(hit.file)};`);
                lines.push(`export const ${n} = R.${n} || __fb_${n};`);
              }
            } else {
              lines.push(`export const ${n} = R.${n};`);
            }
          }
          return { contents: lines.join("\n"), loader: "js", resolveDir: path.dirname(args.path) };
        });
      }

      build.onResolve({ filter: /.*/ }, (args) => {
        if (externals.has(args.path)) {
          return { path: args.path, namespace: "rt" };
        }
        if (srcRoot && args.path.startsWith("@/")) {
          const target = resolveLocal(path.join(srcRoot, args.path.slice(2)));
          if (target) return { path: target };
        }
        if (srcRoot && args.path.startsWith(".") && args.importer) {
          const resolved = path.resolve(path.dirname(args.importer), args.path);
          const rel = path.relative(srcRoot, resolved).replace(/\\/g, "/").replace(/\.(jsx?|tsx?|mjs)$/, "");
          const alias = `@/${rel}`;
          if (externals.has(alias)) return { path: alias, namespace: "rt" };
          const noIndex = alias.replace(/\/index$/, "");
          if (externals.has(noIndex)) return { path: noIndex, namespace: "rt" };
        }
        return null;
      });

      build.onLoad({ filter: /.*/, namespace: "rt" }, (args) => ({
        contents: `const m = window[${JSON.stringify(globalName)}].require(${JSON.stringify(args.path)}); module.exports = Object.assign({ __esModule: true }, m);`,
        loader: "js",
      }));

      if (externals.has("@/build/router")) {
        build.onLoad({ filter: /\.(jsx?|tsx?)$/ }, (args) => {
          if (args.namespace !== "file") return null;
          const raw = fs.readFileSync(args.path, "utf8");
          if (!raw.includes("window.location.search")) return null;
          const patched = `import { getSearch as __routerSearch } from "@/build/router";\n${raw.replaceAll("window.location.search", "__routerSearch()")}`;
          const loader = args.path.endsWith(".tsx") ? "tsx" : args.path.endsWith(".ts") ? "ts" : "jsx";
          return { contents: patched, loader };
        });
      }
    },
  };

  const imports = routeEntries
    .map(([, absPath], i) => `import Page${i} from ${JSON.stringify(absPath)};`)
    .join("\n");
  const overrides = routeEntries
    .map(([route], i) => `${JSON.stringify(route)}: Page${i}`)
    .join(", ");

  const result = await esbuild.build({
    stdin: {
      contents: `${imports}\nwindow[${JSON.stringify(globalName)}].mount({ homeRoute: ${JSON.stringify(HOME_ROUTE)}, overrides: { ${overrides} } });\n`,
      resolveDir,
      loader: "jsx",
    },
    write: false,
    bundle: true,
    minify: true,
    format: "iife",
    target: ["es2020", "safari15"],
    jsx: "automatic",
    nodePaths: [APP_MODULES],
    loader: {
      ".js": "jsx",
      ".jsx": "jsx",
      ".ts": "ts",
      ".tsx": "tsx",
      ".png": "dataurl",
      ".jpg": "dataurl",
      ".jpeg": "dataurl",
      ".webp": "dataurl",
      ".gif": "dataurl",
      ".svg": "dataurl",
    },
    plugins: [plugin],
  });
  pageJs = result.outputFiles[0].text.replaceAll("</script", "<\\/script");
}

const extraCss =
  process.env.EXTRA_CSS && fs.existsSync(process.env.EXTRA_CSS)
    ? `<style>${fs.readFileSync(process.env.EXTRA_CSS, "utf8")}</style>`
    : "";

const html = `<!doctype html>
<html lang="es" class="h-full antialiased">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content" />
    <title>${process.env.TITLE || manifest.app || "App"}</title>
    <link rel="stylesheet" href="/view/${RUNTIME_ID}/files/runtime.css" />
    ${extraCss}
  </head>
  <body class="min-h-full flex flex-col bg-page text-ink">
    <div id="root" class="isolate flex min-h-full flex-1 flex-col"></div>
    <script src="/view/${RUNTIME_ID}/files/runtime.js"></script>
    <script>${pageJs}</script>
  </body>
</html>`;

fs.writeFileSync(OUT, html);
const ms = Math.round(performance.now() - t0);
console.log(
  JSON.stringify({
    mode: "page",
    app: manifest.app,
    runtimeId: RUNTIME_ID,
    routes: routeEntries.map(([r]) => r),
    out: OUT,
    bytes: Buffer.byteLength(html),
    ms,
  })
);
