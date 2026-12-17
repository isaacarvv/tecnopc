// GET /api/admin-pedidos  (cabecera  Authorization: Bearer <ADMIN_TOKEN>)  -> lista de pedidos para el dueño de la tienda.
// Contiene datos personales de los clientes, así que exige la clave ADMIN_TOKEN (variable de entorno en Vercel).
import { preparar, responderError } from './_lib/http.js';
import { exigirAdmin } from './_lib/admin.js';
import { listarPedidos } from './_lib/pedidos.js';

export default async function handler(req, res) {
  if (preparar(req, res, 'GET')) return;
  try {
    await exigirAdmin(req);
    return res.status(200).json({ pedidos: await listarPedidos(200) });
  } catch (error) {
    return responderError(res, error);
  }
}
