// POST /api/pedidos  { items: [{id, cantidad}], cliente: {...}, retorno }
// Valida el carrito, calcula el total y crea el pago. Responde { url } a la que hay que enviar al cliente.
import Stripe from 'stripe';
import { preparar, responderError, urlServidor, urlRetorno } from './_lib/http.js';
import { calcularPedido, validarCliente, numeroDePedido } from './_lib/carrito.js';
import { crearToken } from './_lib/firma.js';

export default async function handler(req, res) {
  if (preparar(req, res, 'POST')) return;
  try {
    const { items, cliente: datos, retorno } = req.body || {};
    const pedido = calcularPedido(items);
    const cliente = validarCliente(datos);
    const numero = numeroDePedido();
    const volver = urlRetorno(retorno, req);

    // Con STRIPE_SECRET_KEY: pasarela real de Stripe (modo prueba si la clave empieza por sk_test_).
    if (process.env.STRIPE_SECRET_KEY) {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      const sesion = await stripe.checkout.sessions.create({
        mode: 'payment',
        customer_email: cliente.correo,
        line_items: pedido.lineas.map(l => ({
          quantity: l.cantidad,
          price_data: { currency: 'usd', unit_amount: l.precio * 100, product_data: { name: l.nombre } }
        })),
        shipping_options: [{
          shipping_rate_data: {
            type: 'fixed_amount', display_name: pedido.envio ? 'Envío estándar' : 'Envío gratis',
            fixed_amount: { amount: pedido.envio * 100, currency: 'usd' }
          }
        }],
        metadata: { numero, nombre: cliente.nombre, direccion: cliente.direccion, ciudad: cliente.ciudad },
        success_url: `${volver}gracias.html?id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${volver}carrito.html?cancelado=1`
      });
      return res.status(200).json({ url: sesion.url, numero });
    }

    // Sin clave: pasarela SIMULADA (para desarrollar y probar sin cuenta de pagos).
    const token = crearToken({ tipo: 'pedido', numero, cliente, ...pedido, volver });
    return res.status(200).json({ url: `${urlServidor(req)}/pago-simulado.html?token=${token}`, numero });
  } catch (error) {
    return responderError(res, error);
  }
}
