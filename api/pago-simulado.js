// POST /api/pago-simulado { token, tarjeta }
// Pasarela de pago SIMULADA. Solo acepta tarjetas de prueba: nunca escribas una tarjeta real.
import { preparar, responderError, ErrorHttp } from './_lib/http.js';
import { leerToken, crearToken } from './_lib/firma.js';

const EXITO = '4242424242424242';
const RECHAZADA = '4000000000000002';

export default async function handler(req, res) {
  if (preparar(req, res, 'POST')) return;
  try {
    const { token, tarjeta } = req.body || {};
    const pedido = leerToken(token);
    if (!pedido || pedido.tipo !== 'pedido') throw new ErrorHttp(400, 'El enlace de pago no es válido o ya caducó. Vuelve al carrito.');
    const numero = String(tarjeta || '').replace(/\D/g, '');
    if (numero === RECHAZADA) throw new ErrorHttp(402, 'Pago rechazado (tarjeta de prueba de rechazo).');
    if (numero !== EXITO) throw new ErrorHttp(400, 'Esto es una simulación: usa la tarjeta de prueba 4242 4242 4242 4242.');

    // El número de tarjeta no se guarda ni se registra en ningún sitio.
    console.log(JSON.stringify({ evento: 'pedido_pagado_simulado', numero: pedido.numero, total: pedido.total }));
    const { exp, tipo, ...datos } = pedido;
    const recibo = crearToken({ ...datos, tipo: 'recibo', estado: 'pagado' }, 60 * 24);
    return res.status(200).json({ url: `${pedido.volver}gracias.html?id=${recibo}` });
  } catch (error) {
    return responderError(res, error);
  }
}
