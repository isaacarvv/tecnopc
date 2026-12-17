// Servidor local para desarrollo: sirve la web y ejecuta las funciones de api/ como lo hace Vercel.
// Uso:  node dev-server.js   (o  npm run dev)   y abre http://localhost:3000
// Para probar Stripe en local:  STRIPE_SECRET_KEY=sk_test_... node dev-server.js
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const RAIZ = process.cwd();
const PUERTO = process.env.PORT || 3000;
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8' };

async function llamarApi(req, res, nombre, url) {
  let modulo;
  try { modulo = await import(`./api/${nombre}.js?t=${Date.now()}`); } catch { res.writeHead(404); return res.end('{"error":"No existe"}'); }
  // Misma forma que en Vercel: req.query, req.body ya convertido a JSON y res.status().json()
  req.query = Object.fromEntries(url.searchParams);
  if (modulo.config?.api?.bodyParser !== false && ['POST', 'PUT'].includes(req.method)) {
    const trozos = [];
    for await (const t of req) trozos.push(t);
    try { req.body = JSON.parse(Buffer.concat(trozos).toString() || '{}'); } catch { req.body = {}; }
  }
  res.status = codigo => { res.statusCode = codigo; return res; };
  res.json = datos => { res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(datos)); return res; };
  try { await modulo.default(req, res); } catch (e) { console.error(e); if (!res.writableEnded) res.status(500).json({ error: 'Error interno' }); }
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname.startsWith('/api/')) return llamarApi(req, res, url.pathname.slice(5), url);
  let ruta = normalize(decodeURIComponent(url.pathname)).replace(/^([/\\]\.\.)+/, '');
  if (ruta.endsWith('/') || ruta.endsWith('\\')) ruta += 'index.html';
  try {
    const datos = await readFile(join(RAIZ, ruta));
    res.writeHead(200, { 'Content-Type': TIPOS[extname(ruta)] || 'application/octet-stream' });
    res.end(datos);
  } catch { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('No encontrado'); }
}).listen(PUERTO, () => console.log(`TecnoPC en http://localhost:${PUERTO}  (${process.env.STRIPE_SECRET_KEY ? 'Stripe' : 'pasarela SIMULADA'})`));
