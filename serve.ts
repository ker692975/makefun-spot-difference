import { createServer, IncomingMessage, ServerResponse } from 'http';
import { readFileSync, existsSync, statSync } from 'fs';
import { join, resolve, extname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const GAME_DIR = resolve(__dirname, 'game');
const DEFAULT_PORT = 8080;

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject',
};

function getMimeType(filePath: string): string {
  const ext = extname(filePath).toLowerCase();
  return MIME_TYPES[ext] || 'application/octet-stream';
}

function isSafePath(requestPath: string): boolean {
  const resolved = resolve(GAME_DIR, requestPath);
  return resolved.startsWith(GAME_DIR + (process.platform === 'win32' ? '\\' : '/')) || resolved === GAME_DIR;
}

function serveFile(res: ServerResponse, filePath: string) {
  try {
    const content = readFileSync(filePath);
    res.writeHead(200, { 'Content-Type': getMimeType(filePath), 'Cache-Control': 'no-cache' });
    res.end(content);
  } catch {
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end('Internal Server Error');
  }
}

function handleRequest(req: IncomingMessage, res: ServerResponse) {
  let urlPath = req.url || '/';
  if (urlPath.includes('?')) {
    urlPath = urlPath.split('?')[0];
  }
  if (urlPath === '/') urlPath = '/index.html';

  if (!isSafePath(urlPath.slice(1))) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Forbidden');
    return;
  }

  const filePath = join(GAME_DIR, urlPath);

  if (!existsSync(filePath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
    return;
  }

  const stat = statSync(filePath);
  if (stat.isDirectory()) {
    const indexPath = join(filePath, 'index.html');
    if (existsSync(indexPath)) {
      serveFile(res, indexPath);
    } else {
      res.writeHead(403, { 'Content-Type': 'text/plain' });
      res.end('Forbidden');
    }
    return;
  }

  serveFile(res, filePath);
}

function parsePort(args: string[]): number {
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--port' && i + 1 < args.length) {
      const port = parseInt(args[i + 1], 10);
      if (!isNaN(port) && port > 0 && port < 65536) {
        return port;
      }
    }
  }
  return DEFAULT_PORT;
}

const port = parsePort(process.argv.slice(2));

const server = createServer(handleRequest);

server.listen(port, () => {
  console.log(`Server running at http://localhost:${port}/`);
  console.log(`Serving ${GAME_DIR}`);
});

server.on('error', (err: NodeJS.ErrnoException) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use`);
  } else {
    console.error('Server error:', err);
  }
  process.exit(1);
});

function dirname(path: string): string {
  return path.split('/').slice(0, -1).join('/') || '.';
}