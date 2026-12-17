// Operaciones sobre la tabla de pedidos. Todo el SQL de pedidos vive aquí.
import { consulta } from './db.js';
import { ErrorHttp } from './http.js';
import { TRANSICIONES } from '../../js/estados.js';
import { correoPagoRecibido, correoPedidoEnviado } from './correo.js';

const COLUMNAS = 'numero, estado, proveedor, referencia, nombre, correo, direccion, ciudad, subtotal, envio, total, lineas, creado_en, pagado_en';
const aFecha = f => (f ? new Date(f).toISOString() : null);
const formato = fila => fila && { ...fila, creado_en: aFecha(fila.creado_en), pagado_en: aFecha(fila.pagado_en) };

// Guarda un pedido nuevo en estado "pendiente". El número es aleatorio; si choca con otro, se reintenta.
export async function crearPedido({ proveedor, cliente, lineas, subtotal, envio, total }) {
  for (let intento = 0; intento < 5; intento++) {
    const numero = 'TP-' + String(Math.floor(100000 + Math.random() * 900000));
    const filas = await consulta(
      `INSERT INTO pedidos (numero, proveedor, nombre, correo, direccion, ciudad, subtotal, envio, total, lineas)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb)
       ON CONFLICT (numero) DO NOTHING RETURNING numero`,
      [numero, proveedor, cliente.nombre, cliente.correo, cliente.direccion, cliente.ciudad, subtotal, envio, total, JSON.stringify(lineas)]
    );
    if (filas.length) return numero;
  }
  throw new Error('No se pudo generar un número de pedido único');
}

export async function guardarReferencia(numero, referencia) {
  await consulta('UPDATE pedidos SET referencia = $2 WHERE numero = $1', [numero, referencia]);
}

export async function obtenerPedido(numero) {
  const filas = await consulta(`SELECT ${COLUMNAS} FROM pedidos WHERE numero = $1`, [numero]);
  return formato(filas[0]);
}

// Pasa de pendiente a pagado. Es seguro llamarlo varias veces (Stripe puede avisar dos veces): solo cambia la primera,
// y solo esa primera vez se envía el correo de confirmación.
export async function marcarPagado(numero) {
  const filas = await consulta(`UPDATE pedidos SET estado = 'pagado', pagado_en = now() WHERE numero = $1 AND estado = 'pendiente' RETURNING numero`, [numero]);
  const pedido = await obtenerPedido(numero);
  if (filas.length) await correoPagoRecibido(pedido);
  return pedido;
}

export async function listarPedidos(limite = 100) {
  const filas = await consulta(`SELECT ${COLUMNAS} FROM pedidos ORDER BY creado_en DESC LIMIT $1`, [limite]);
  return filas.map(formato);
}

// Cambio de estado desde el panel. Solo se permiten los saltos de TRANSICIONES; el UPDATE exige que el
// estado siga siendo el que se leyó, así dos clics a la vez no se pisan.
export async function cambiarEstado(numero, nuevo) {
  const actual = await obtenerPedido(numero);
  if (!actual) throw new ErrorHttp(404, 'Pedido no encontrado.');
  if (!(TRANSICIONES[actual.estado] || []).includes(nuevo)) {
    throw new ErrorHttp(409, `No se puede pasar de "${actual.estado}" a "${nuevo}".`);
  }
  const filas = await consulta(
    `UPDATE pedidos SET estado = $3 WHERE numero = $1 AND estado = $2 RETURNING numero`, [numero, actual.estado, nuevo]);
  if (!filas.length) throw new ErrorHttp(409, 'El pedido cambió mientras tanto. Recarga la lista.');
  const pedido = await obtenerPedido(numero);
  if (nuevo === 'enviado' && actual.estado === 'pagado') await correoPedidoEnviado(pedido); // solo al despachar por primera vez
  return pedido;
}
