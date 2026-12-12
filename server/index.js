import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import { WebSocketServer } from 'ws';

const PORT = process.env.PORT || 8080;
const DIST = new URL('../dist', import.meta.url).pathname;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
};

export function metricTick(t = Date.now()) {
  return {
    ts: t,
    requestsPerSec: Math.round(400 + 120 * Math.sin(t / 5000) + Math.random() * 60),
    activeUsers: Math.round(1200 + 300 * Math.sin(t / 11000) + Math.random() * 80),
    errorRate: +(0.4 + 0.3 * Math.abs(Math.sin(t / 9000)) + Math.random() * 0.2).toFixed(2),
    latencyMs: Math.round(45 + 15 * Math.sin(t / 7000) + Math.random() * 10),
  };
}

const server = createServer(async (req, res) => {
  const url = (req.url || '/').split('?')[0];
  if (url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok' }));
    return;
  }
  if (url === '/api/summary') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(metricTick()));
    return;
  }
  const safe = normalize(url).replace(/^(\.\.[/\\])+/, '');
  const path = join(DIST, safe === '/' ? 'index.html' : safe);
  try {
    const body = await readFile(path);
    res.writeHead(200, { 'Content-Type': MIME[extname(path)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    try {
      const body = await readFile(join(DIST, 'index.html'));
      res.writeHead(200, { 'Content-Type': MIME['.html'] });
      res.end(body);
    } catch {
      res.writeHead(404); res.end('not found');
    }
  }
});

const wss = new WebSocketServer({ server, path: '/ws' });
wss.on('connection', (ws) => {
  ws.send(JSON.stringify(metricTick()));
  const timer = setInterval(() => {
    if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(metricTick()));
  }, 1000);
  ws.on('close', () => clearInterval(timer));
});

if (process.env.NODE_ENV !== 'test') {
  server.listen(PORT, () => console.log(`dashboard listening on ${PORT}`));
}

export default server;
