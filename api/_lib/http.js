// Utilidades HTTP comunes a todas las funciones del backend.

// Direcciones desde las que se permite usar la API (la tienda en Vercel, en GitHub Pages y en local).
const ORIGENES = ['https://tecnopc.vercel.app', 'https://isaacarvv.github.io', 'http://localhost', 'http://127.0.0.1'];
const permitido = url => ORIGENES.some(o => url === o || url.startsWith(o + '/') || url.startsWith(o + ':'));

// Responde a CORS y al "preflight" OPTIONS. Devuelve true si la petición ya quedó respondida.
export function preparar(req, res, metodo) {
  const origen = req.headers.origin;
  if (origen && permitido(origen)) {
    res.setHeader('Access-Control-Allow-Origin', origen);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', metodo + ', OPTIONS');
  }
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') { res.status(204).end(); return true; }
  if (req.method !== metodo) { res.setHeader('Allow', metodo); res.status(405).json({ error: 'Método no permitido' }); return true; }
  return false;
}

// Error con código HTTP para responder desde cualquier punto del código
export class ErrorHttp extends Error {
  constructor(estado, mensaje) { super(mensaje); this.estado = estado; }
}

export function responderError(res, error) {
  if (error instanceof ErrorHttp) return res.status(error.estado).json({ error: error.message });
  console.error(error);
  return res.status(500).json({ error: 'Error interno del servidor' });
}

// Dirección pública de este servidor (para construir enlaces absolutos)
export function urlServidor(req) {
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const proto = req.headers['x-forwarded-proto'] || (/^(localhost|127\.)/.test(host) ? 'http' : 'https');
  return `${proto}://${host}`;
}

// Dirección de la tienda a la que se vuelve tras pagar. Solo se aceptan las de la lista (evita redirecciones a sitios ajenos).
export function urlRetorno(retorno, req) {
  if (typeof retorno === 'string' && permitido(retorno) && retorno.endsWith('/')) return retorno;
  return urlServidor(req) + '/';
}
