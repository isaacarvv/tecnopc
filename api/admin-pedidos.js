// GET /api/admin-pedidos  (cabecera  Authorization: Bearer <ADMIN_TOKEN>)  -> lista de pedidos para el dueño de la tienda.
// Contiene datos personales de los clientes, así que exige la clave ADMIN_TOKEN (variable de entorno en Vercel).
import { timingSafeEqual } from 'node:crypto';
import { preparar, responderError, ErrorHttp } from './_lib/http.js';
import { listarPedidos } from './_lib/pedidos.js';

function autorizado(req) {
  const esperado = process.env.ADMIN_TOKEN;
  if (!esperado) throw new ErrorHttp(503, 'El panel no está activado: define la variable ADMIN_TOKEN.');
  const recibido = (req.headers.authorization || '').replace(/^Bearer /, '');
  const a = Buffer.from(recibido), b = Buffer.from(esperado);
  return a.length === b.length && timingSafeEqual(a, b);
}

export default async function handler(req, res) {
  if (preparar(req, res, 'GET')) return;
  try {
    if (!autorizado(req)) throw new ErrorHttp(401, 'Clave incorrecta.');
    return res.status(200).json({ pedidos: await listarPedidos(200) });
  } catch (error) {
    return responderError(res, error);
  }
}
