// Local Playground server: serves web/ and maps usagi-core.js to src/index.js.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PORT) || 8080;
const FILES = {
  '/': ['web/index.html', 'text/html; charset=utf-8'],
  '/usagi-core.js': ['src/index.js', 'text/javascript; charset=utf-8'],
  '/usagi-avatar.png': ['web/usagi-avatar.png', 'image/png']
};

http.createServer((req, res) => {
  const file = FILES[req.url.split('?')[0]];
  if (!file) {
    res.writeHead(404).end('Not found');
    return;
  }
  res.writeHead(200, { 'content-type': file[1], 'cache-control': 'no-store' });
  fs.createReadStream(path.join(root, file[0])).pipe(res);
}).listen(port, '127.0.0.1', () => console.log(`Playground: http://localhost:${port}`));
