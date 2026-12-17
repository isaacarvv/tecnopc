// Calcula el pedido en el SERVIDOR a partir de los datos oficiales (data/*.json).
// El navegador solo envía qué producto y cuántas unidades: los precios nunca se aceptan desde fuera.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { calcularEnvio } from '../../js/envio.js';
import { ErrorHttp } from './http.js';

const leerJson = nombre => JSON.parse(readFileSync(join(process.cwd(), 'data', nombre), 'utf8'));
const productos = leerJson('productos.json');
const componentes = leerJson('componentes.json');

const MAX_LINEAS = 20, MAX_UNIDADES = 10;

// "pc-custom-r5-7600-rtx-4060-32gb-1tb" -> un PC con una opción de cada paso (los ids llevan guiones, así que se prueba prefijo a prefijo)
function pcAMedida(id) {
  let resto = id.slice('pc-custom-'.length);
  const elegidas = [];
  for (const paso of componentes.pasos) {
    const opcion = paso.opciones.find(o => resto === o.id || resto.startsWith(o.id + '-'));
    if (!opcion) return null;
    elegidas.push(opcion);
    resto = resto.slice(opcion.id.length + 1);
  }
  if (resto !== '') return null;
  return {
    nombre: 'PC a medida · ' + elegidas.map(o => o.nombre).join(' · '),
    precio: componentes.base.precio + elegidas.reduce((s, o) => s + o.precio, 0)
  };
}

function buscar(id) {
  if (id.startsWith('pc-custom-')) return pcAMedida(id);
  const p = productos.find(x => x.id === id);
  return p ? { nombre: p.nombre, precio: p.precio } : null;
}

export function calcularPedido(items) {
  if (!Array.isArray(items) || items.length === 0) throw new ErrorHttp(400, 'El carrito está vacío.');
  if (items.length > MAX_LINEAS) throw new ErrorHttp(400, 'Demasiados productos distintos en el carrito.');
  const lineas = items.map(item => {
    const id = typeof item?.id === 'string' ? item.id.slice(0, 120) : '';
    const cantidad = item?.cantidad;
    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > MAX_UNIDADES) throw new ErrorHttp(400, `Cantidad no válida (máximo ${MAX_UNIDADES} por producto).`);
    const producto = buscar(id);
    if (!producto) throw new ErrorHttp(400, 'Un producto del carrito ya no está disponible. Quítalo y vuelve a intentarlo.');
    return { id, nombre: producto.nombre, precio: producto.precio, cantidad };
  });
  const subtotal = lineas.reduce((s, l) => s + l.precio * l.cantidad, 0);
  const envio = calcularEnvio(subtotal);
  return { lineas, subtotal, envio, total: subtotal + envio };
}

// Datos del comprador: se limpian y se limitan en longitud
export function validarCliente(c) {
  const limpiar = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const cliente = { nombre: limpiar(c?.nombre, 100), correo: limpiar(c?.correo, 120), direccion: limpiar(c?.direccion, 160), ciudad: limpiar(c?.ciudad, 80) };
  if (!cliente.nombre || !cliente.direccion || !cliente.ciudad) throw new ErrorHttp(400, 'Completa todos los datos de envío.');
  if (!/^\S+@\S+\.\S+$/.test(cliente.correo)) throw new ErrorHttp(400, 'El correo no es válido.');
  return cliente;
}

export const numeroDePedido = () => 'TP-' + String(Math.floor(100000 + Math.random() * 900000));
