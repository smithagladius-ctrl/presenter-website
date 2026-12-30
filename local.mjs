// Local preview only: serves the site and saves test enquiries to ./enquiries
import http from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css', '.js':'text/javascript', '.jpg':'image/jpeg', '.png':'image/png', '.woff2':'font/woff2' };
const port = Number(process.env.PORT) || 3000;

http.createServer(async (req, res) => {
  const url = req.url.split('?')[0];
  if (req.method === 'POST' && url === '/api/enquiry') {
    let body = '';
    for await (const chunk of req) { body += chunk; if (body.length > 10000) return res.writeHead(413).end(); }
    const data = Object.fromEntries(new URLSearchParams(body));
    if (!data.name || !data.email || !data.role || !data.message) return res.writeHead(400).end();
    await mkdir(path.join(root, 'enquiries'), { recursive: true });
    await writeFile(path.join(root, 'enquiries', `${Date.now()}.json`), JSON.stringify(data, null, 2));
    return res.writeHead(200).end('{"ok":true}');
  }
  const name = url === '/' ? 'index.html' : url.slice(1);
  if (!/^(fonts\/)?[\w-]+\.(html|css|js|jpg|png|woff2)$/.test(name)) return res.writeHead(404).end('Not found');
  try {
    const file = await readFile(path.join(root, name));
    res.writeHead(200, { 'Content-Type': types[path.extname(name)], 'Cache-Control': 'no-store' }).end(file);
  } catch { res.writeHead(404).end('Not found'); }
}).listen(port, '127.0.0.1', () => console.log(`Open http://localhost:${port}  (press Ctrl+C to stop)`));
