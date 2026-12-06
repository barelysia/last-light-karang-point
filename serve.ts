// Local offline static server for LAST LIGHT — Keeper of Karang Point
// Usage: node serve.ts (serves game/ on http://localhost:8080 by default)

import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const GAME_ROOT = resolve(REPO_ROOT, 'game');
const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 8080);

const MIME_BY_EXT: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

function resolveSafeFile(urlPath: string): string | null {
  const cleanPath = decodeURIComponent(urlPath.split('?')[0] || '/');
  const relativePath = cleanPath === '/' ? 'index.html' : cleanPath.replace(/^\/+/, '');
  const fullPath = resolve(GAME_ROOT, normalize(relativePath));
  if (!fullPath.startsWith(GAME_ROOT)) return null;
  if (!existsSync(fullPath)) return null;
  const stats = statSync(fullPath);
  if (stats.isDirectory()) {
    const nestedIndex = join(fullPath, 'index.html');
    return existsSync(nestedIndex) ? nestedIndex : null;
  }
  return fullPath;
}

function handleRequest(req: IncomingMessage, res: ServerResponse): void {
  const target = resolveSafeFile(req.url || '/');
  if (!target) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }

  const ext = extname(target).toLowerCase();
  const contentType = MIME_BY_EXT[ext] || 'application/octet-stream';
  const body = readFileSync(target);
  res.writeHead(200, {
    'Content-Type': contentType,
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

const server = createServer(handleRequest);
server.listen(PORT, HOST, () => {
  console.log(`LAST LIGHT — Keeper of Karang Point`);
  console.log(`Serving game/ at http://localhost:${PORT}`);
});
