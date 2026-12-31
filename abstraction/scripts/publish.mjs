import fs from "node:fs";
import { execFileSync } from "node:child_process";

const SERVER = process.env.SERVER;
const STATE = "scripts/openabs.json";
const state = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, "utf8")) : {};
const save = () => fs.writeFileSync(STATE, JSON.stringify(state, null, 2) + "\n");
const api = async (method, url, body) => {
  const res = await fetch(SERVER + url, { method, body: body && JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok) throw new Error(`${method} ${url}: ${data.error}`);
  return data;
};
if (!state.project) {
  const existing = (await api("GET", "/api/projects")).find((p) => p.name === "Bier Bible");
  const p = existing || (await api("POST", "/api/projects", { name: "Bier Bible" }));
  state.project = p.id;
  state.page = p.pages[0].id;
  save();
}
const make = async (key, name, position) => {
  if (state[key]) return;
  const a = await api("POST", "/api/abstractions", { name, project: state.project, page: state.page });
  state[key] = a.id;
  save();
  await api("PATCH", `/api/abstractions/${a.id}`, { position });
};
const VERSION = "0.0.3";
const RUNTIME = `runtime v${VERSION}`;
const TACTICS = "tactics v3";
const upload = (key, dir, open) => console.log(execFileSync("node", ["scripts/upload.mjs", "dir", dir], { env: { ...process.env, ID: state[key], SHOWN: "index.html", OPEN_FILE: open, SYNC: "1" }, encoding: "utf8" }).trim());
const fresh = !state[RUNTIME];
await make(RUNTIME, `bierbible-real-runtime v${VERSION}`, { x: 1530, y: 0, w: 1431, h: 914 });
if (fresh) upload(RUNTIME, "runtime", "runtime.human");
await make(TACTICS, "Bier Tactics v3", { x: 0, y: 0, w: 1431, h: 914 });
execFileSync("sh", ["scripts/pages.sh"], { env: { ...process.env, SERVER, RUNTIME_ID: state[RUNTIME] }, stdio: "inherit" });
upload(TACTICS, "tactics", "feature.human");
console.log(JSON.stringify(state));
