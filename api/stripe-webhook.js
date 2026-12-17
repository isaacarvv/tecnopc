// POST /api/stripe-webhook  -> Stripe avisa aquí cuando un pago se completa (es la fuente de verdad del cobro).
// Configúralo en Stripe (Developers > Webhooks) con el evento checkout.session.completed
// y guarda su "signing secret" en la variable STRIPE_WEBHOOK_SECRET.
import Stripe from 'stripe';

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
    // Aquí es donde, más adelante, guardarías el pedido en una base de datos o enviarías un correo.
    console.log(JSON.stringify({ evento: 'pedido_pagado', numero: s.metadata?.numero, total: s.amount_total / 100, sesion: s.id }));
  }
  return res.status(200).json({ recibido: true });
}
