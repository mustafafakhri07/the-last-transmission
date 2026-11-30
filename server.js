// THE LAST TRANSMISSION - zero-dependency server with real HTTP 404s.
const http = require('http'), fs = require('fs'), path = require('path');
const PUB = path.join(__dirname, 'public');
const PORT = process.env.PORT || 3000;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };
const SHELL = fs.readFileSync(path.join(PUB, 'index.html'));

function send(res, req, status, type, body, extra = {}) {
  res.writeHead(status, { 'Content-Type': type, 'Content-Length': body.length, 'X-Content-Type-Options': 'nosniff', ...extra });
  res.end(req.method === 'HEAD' ? undefined : body);
}
const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, req, 405, 'text/plain', Buffer.from('Method Not Allowed'), { Allow: 'GET, HEAD' });
  let p;
  try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { p = '/__bad__'; }
  if (p === '/') return send(res, req, 200, TYPES['.html'], SHELL, { 'Cache-Control': 'no-cache' });
  if (p.startsWith('/assets/')) {
    const file = path.normalize(path.join(PUB, p));
    if (file.startsWith(path.join(PUB, 'assets') + path.sep) && fs.existsSync(file) && fs.statSync(file).isFile())
      return send(res, req, 200, TYPES[path.extname(file)] || 'application/octet-stream', fs.readFileSync(file), { 'Cache-Control': 'public, max-age=3600' });
  }
  // Everything else: the custom experience with a genuine 404 status.
  send(res, req, 404, TYPES['.html'], SHELL, { 'Cache-Control': 'no-store' });
});
server.listen(PORT, () => console.log(`Listening on http://localhost:${PORT}`));
