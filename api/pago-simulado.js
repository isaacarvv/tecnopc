// POST /api/pago-simulado { token, tarjeta }
// Pasarela de pago SIMULADA. Solo acepta tarjetas de prueba: nunca escribas una tarjeta real.
import { preparar, responderError, ErrorHttp } from './_lib/http.js';
import { leerToken, crearToken } from './_lib/firma.js';
import { obtenerPedido, marcarPagado } from './_lib/pedidos.js';
import { limitar } from './_lib/limites.js';

const EXITO = '4242424242424242';
const RECHAZADA = '4000000000000002';

export default async function handler(req, res) {
  if (preparar(req, res, 'POST')) return;
  try {
    await limitar(req, 'pago', 15, 10 * 60); // máx. 15 intentos de pago cada 10 minutos
    const { token, tarjeta } = req.body || {};
    const pago = leerToken(token);
    if (!pago || pago.tipo !== 'pago') throw new ErrorHttp(400, 'El enlace de pago no es válido o ya caducó. Vuelve al carrito.');
    const pedido = await obtenerPedido(pago.numero);
    if (!pedido || pedido.proveedor !== 'simulado') throw new ErrorHttp(404, 'Pedido no encontrado.');
    if (pedido.estado === 'cancelado') throw new ErrorHttp(409, 'Este pedido fue cancelado.');

    const numero = String(tarjeta || '').replace(/\D/g, '');
    if (numero === RECHAZADA) throw new ErrorHttp(402, 'Pago rechazado (tarjeta de prueba de rechazo).');
    if (numero !== EXITO) throw new ErrorHttp(400, 'Esto es una simulación: usa la tarjeta de prueba 4242 4242 4242 4242.');

    // El número de tarjeta no se guarda ni se registra en ningún sitio.
    await marcarPagado(pedido.numero);
    const recibo = crearToken({ tipo: 'recibo', numero: pedido.numero }, 60 * 24);
    return res.status(200).json({ url: `${pago.volver}gracias.html?id=${recibo}` });
  } catch (error) {
    return responderError(res, error);
  }
}
