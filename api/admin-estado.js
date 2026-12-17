// POST /api/admin-estado  { numero, estado }  (cabecera Authorization: Bearer <ADMIN_TOKEN>)
// Cambia el estado de un pedido (enviado, entregado, cancelado...) respetando las transiciones permitidas.
import { preparar, responderError, ErrorHttp } from './_lib/http.js';
import { exigirAdmin } from './_lib/admin.js';
import { cambiarEstado } from './_lib/pedidos.js';

export default async function handler(req, res) {
  if (preparar(req, res, 'POST')) return;
  try {
    await exigirAdmin(req);
    const { numero, estado } = req.body || {};
    if (typeof numero !== 'string' || typeof estado !== 'string') throw new ErrorHttp(400, 'Faltan datos.');
    return res.status(200).json({ pedido: await cambiarEstado(numero, estado) });
  } catch (error) {
    return responderError(res, error);
  }
}
