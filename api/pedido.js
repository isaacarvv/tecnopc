// GET /api/pedido?id=...  -> estado de un pedido, verificado en el servidor (no se fía de lo que diga la URL).
// id puede ser una sesión de Stripe (cs_...) o un token de la pasarela simulada.
import Stripe from 'stripe';
import { preparar, responderError, ErrorHttp } from './_lib/http.js';
import { leerToken } from './_lib/firma.js';

const resumen = p => ({ numero: p.numero, total: p.total, envio: p.envio, lineas: p.lineas.map(({ nombre, precio, cantidad }) => ({ nombre, precio, cantidad })) });

export default async function handler(req, res) {
  if (preparar(req, res, 'GET')) return;
  try {
    const id = String(req.query?.id || new URL(req.url, 'http://x').searchParams.get('id') || '');
    if (id.startsWith('cs_')) {
      if (!process.env.STRIPE_SECRET_KEY) throw new ErrorHttp(400, 'Pasarela no configurada.');
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      const s = await stripe.checkout.sessions.retrieve(id, { expand: ['line_items'] });
      return res.status(200).json({
        estado: s.payment_status === 'paid' ? 'pagado' : 'pendiente',
        numero: s.metadata?.numero, total: s.amount_total / 100, correo: s.customer_email,
        lineas: s.line_items.data.map(l => ({ nombre: l.description, precio: l.amount_total / 100 / l.quantity, cantidad: l.quantity }))
      });
    }
    const datos = leerToken(id);
    if (!datos || !['pedido', 'recibo'].includes(datos.tipo)) throw new ErrorHttp(404, 'Pedido no encontrado o enlace caducado.');
    return res.status(200).json({ estado: datos.tipo === 'recibo' ? 'pagado' : 'pendiente', correo: datos.cliente.correo, ...resumen(datos) });
  } catch (error) {
    return responderError(res, error);
  }
}
