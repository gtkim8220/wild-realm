// 와일드 렐름 서버: 게임 페이지(public 폴더)를 내보내고, /healthz 로 상태를 알려 줘요.
// 게임은 모두 브라우저 안에서 돌아가요. 저장도 각자의 브라우저에 돼요.
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 8080;
const PUBLIC = path.join(__dirname, "public");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".ico": "image/x-icon", ".svg": "image/svg+xml" };

const server = http.createServer((req, res) => {
  let url;
  try { url = new URL(req.url, "http://x"); } catch { res.writeHead(400); return res.end(); }
  if (url.pathname === "/healthz") { res.writeHead(200, { "content-type": "text/plain" }); return res.end("ok"); }
  let file;
  try { file = path.normalize(path.join(PUBLIC, decodeURIComponent(url.pathname))); } catch { res.writeHead(400); return res.end(); }
  if (file.includes("\0")) { res.writeHead(400); return res.end(); } // 널 문자(%00)가 든 주소는 readFile 이 예외를 던져 서버가 꺼져요
  if (file !== PUBLIC && !file.startsWith(PUBLIC + path.sep)) { res.writeHead(403); return res.end(); }
  if (url.pathname.endsWith("/")) file = path.join(file, "index.html");
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404, { "content-type": "text/plain" }); return res.end("not found"); }
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream", "cache-control": "no-cache", "content-length": buf.length });
    res.end(req.method === "HEAD" ? undefined : buf);
  });
});

server.listen(PORT, () => console.log(`와일드 렐름 서버: http://localhost:${PORT}`));
