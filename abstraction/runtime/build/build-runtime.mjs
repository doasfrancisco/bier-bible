import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const APP_MODULES = path.resolve(process.env.APP_MODULES || path.join(ROOT, "..", "node_modules"));
const esbuild = createRequire(path.join(APP_MODULES, "_"))("esbuild");
const VERSION = process.env.VERSION || "0.0.3";
const FONTS = {
  "eb-garamond": ["400-normal", "400-italic", "600-italic", "700-normal", "700-italic"],
};
const NAMES = { "eb-garamond": "EB Garamond" };

fs.mkdirSync(path.join(ROOT, "fonts"), { recursive: true });
let faces = "";
for (const [font, cuts] of Object.entries(FONTS)) {
  for (const cut of cuts) {
    const [weight, style] = cut.split("-");
    const file = `${font}-latin-${cut}.woff2`;
    fs.copyFileSync(path.join(APP_MODULES, "@fontsource", font, "files", file), path.join(ROOT, "fonts", file));
    faces += `@font-face{font-family:"${NAMES[font]}";font-weight:${weight};font-style:${style};font-display:swap;src:url(fonts/${file}) format("woff2")}\n`;
  }
}
fs.writeFileSync(path.join(ROOT, "runtime.css"), faces + fs.readFileSync(path.join(ROOT, "src", "base.css"), "utf8"));

const result = await esbuild.build({
  entryPoints: [path.join(ROOT, "build", "runtime-entry.jsx")],
  bundle: true,
  minify: true,
  format: "iife",
  target: ["es2020", "safari15"],
  jsx: "automatic",
  nodePaths: [APP_MODULES],
  alias: { "@": path.join(ROOT, "src") },
  define: { "process.env.NODE_ENV": '"production"' },
  outfile: path.join(ROOT, "runtime.js"),
  legalComments: "none",
});
if (result.errors.length) throw new Error("runtime build failed");
fs.writeFileSync(path.join(ROOT, "manifest.json"), JSON.stringify({
  app: "Bier Bible", global: "__BIER__", version: VERSION, sourceId: "bierbible", assets: {}, icons: [],
  modules: ["react", "react/jsx-runtime", "react-dom/client", "@/entries", "@/ui"],
}, null, 2) + "\n");
fs.writeFileSync(path.join(ROOT, "index.html"), `<!doctype html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Bier Bible runtime v${VERSION}</title><link rel="stylesheet" href="runtime.css"></head><body><div id="root"></div><script src="runtime.js"></script><script>window.__BIER__.mount();</script></body></html>
`);
console.log(JSON.stringify({ version: VERSION, kb: Math.round(fs.statSync(path.join(ROOT, "runtime.js")).size / 1024) }));
