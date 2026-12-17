// POST /api/stripe-webhook  -> Stripe avisa aquí cuando un pago se completa (es la fuente de verdad del cobro).
// Configúralo en Stripe (Developers > Webhooks) con el evento checkout.session.completed
// y guarda su "signing secret" en la variable STRIPE_WEBHOOK_SECRET.
import Stripe from 'stripe';
import { obtenerPedido, marcarPagado } from './_lib/pedidos.js';

export const config = { api: { bodyParser: false } }; // la firma se calcula sobre el cuerpo SIN procesar

async function cuerpoCrudo(req) {
  const trozos = [];
  for await (const t of req) trozos.push(t);
  return Buffer.concat(trozos);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) return res.status(503).json({ error: 'Webhook no configurado' });
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  let evento;
  try {
    evento = stripe.webhooks.constructEvent(await cuerpoCrudo(req), req.headers['stripe-signature'], process.env.STRIPE_WEBHOOK_SECRET);
  } catch {
    return res.status(400).json({ error: 'Firma no válida' });
  }
  if (evento.type === 'checkout.session.completed') {
    const s = evento.data.object;
    const pedido = s.metadata?.numero && await obtenerPedido(s.metadata.numero);
    // Solo se marca como pagado si el pedido existe y el importe cobrado coincide con el guardado
    if (pedido && s.payment_status === 'paid' && s.amount_total === pedido.total * 100) {
      await marcarPagado(pedido.numero);
      console.log(JSON.stringify({ evento: 'pedido_pagado', numero: pedido.numero, total: pedido.total }));
    } else {
      console.warn(JSON.stringify({ evento: 'pago_no_coincide', sesion: s.id, numero: s.metadata?.numero }));
    }
  }
  return res.status(200).json({ recibido: true });
}
