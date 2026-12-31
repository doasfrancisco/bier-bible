import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const roots = { runtime: "runtime", tactics: "tactics" };
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".jpg": "image/jpeg", ".mp4": "video/mp4", ".woff2": "font/woff2" };
http.createServer((req, res) => {
  const m = new URL(req.url, "http://x").pathname.match(/^\/view\/(\w+)\/files\/(.+)$/);
  const root = m && roots[m[1]] && path.resolve(roots[m[1]]);
  const file = root && path.resolve(root, decodeURIComponent(m[2]));
  if (!file || !file.startsWith(root + path.sep) || !fs.existsSync(file)) {
    res.writeHead(404).end();
    return;
  }
  const range = req.headers.range?.match(/bytes=(\d+)-(\d*)/);
  if (range) {
    const { size } = fs.statSync(file);
    const start = Number(range[1]);
    const end = range[2] ? Number(range[2]) : size - 1;
    res.writeHead(206, { "content-type": types[path.extname(file)] || "text/plain", "content-range": `bytes ${start}-${end}/${size}`, "content-length": end - start + 1, "accept-ranges": "bytes" });
    fs.createReadStream(file, { start, end }).pipe(res);
    return;
  }
  res.writeHead(200, { "content-type": types[path.extname(file)] || "text/plain", "cache-control": "no-store" });
  fs.createReadStream(file).pipe(res);
}).listen(Number(process.env.PORT || 4177), "127.0.0.1");
