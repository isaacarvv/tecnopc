// Operaciones sobre la tabla de pedidos. Todo el SQL de pedidos vive aquí.
import { consulta } from './db.js';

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

// Pasa de pendiente a pagado. Es seguro llamarlo varias veces (Stripe puede avisar dos veces): solo cambia la primera.
export async function marcarPagado(numero) {
  await consulta(`UPDATE pedidos SET estado = 'pagado', pagado_en = now() WHERE numero = $1 AND estado = 'pendiente'`, [numero]);
  return obtenerPedido(numero);
}

export async function listarPedidos(limite = 100) {
  const filas = await consulta(`SELECT ${COLUMNAS} FROM pedidos ORDER BY creado_en DESC LIMIT $1`, [limite]);
  return filas.map(formato);
}
