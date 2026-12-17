// GET /api/pedido?id=...  -> estado de un pedido, leído de la base de datos (no se fía de lo que diga la URL).
// id puede ser una sesión de Stripe (cs_...) o un token de la pasarela simulada.
import Stripe from 'stripe';
import { preparar, responderError, ErrorHttp } from './_lib/http.js';
import { leerToken } from './_lib/firma.js';
import { obtenerPedido, marcarPagado } from './_lib/pedidos.js';

export default async function handler(req, res) {
  if (preparar(req, res, 'GET')) return;
  try {
    const id = String(req.query?.id || new URL(req.url, 'http://x').searchParams.get('id') || '');
    let numero;
    if (id.startsWith('cs_')) {
      if (!process.env.STRIPE_SECRET_KEY) throw new ErrorHttp(400, 'Pasarela no configurada.');
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      const sesion = await stripe.checkout.sessions.retrieve(id);
      numero = sesion.metadata?.numero;
      // Stripe es la fuente de verdad del cobro: si ya está pagado, se refleja en la base de datos
      // (por si el webhook aún no llegó). Se comprueba también que el importe coincida con el pedido.
      const guardado = numero && await obtenerPedido(numero);
      if (guardado && sesion.payment_status === 'paid' && sesion.amount_total === guardado.total * 100) await marcarPagado(numero);
    } else {
      const datos = leerToken(id);
      if (!datos || !['pago', 'recibo'].includes(datos.tipo)) throw new ErrorHttp(404, 'Pedido no encontrado o enlace caducado.');
      numero = datos.numero;
    }
    const p = numero && await obtenerPedido(numero);
    if (!p) throw new ErrorHttp(404, 'Pedido no encontrado.');
    return res.status(200).json({
      estado: p.estado, numero: p.numero, total: p.total, envio: p.envio, correo: p.correo,
      lineas: p.lineas.map(({ nombre, precio, cantidad }) => ({ nombre, precio, cantidad }))
    });
  } catch (error) {
    return responderError(res, error);
  }
}
