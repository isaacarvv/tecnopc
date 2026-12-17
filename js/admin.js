// Panel de pedidos: pide la clave de administrador, lista los pedidos y permite cambiar su estado.
import './layout.js';
import { crear, usd } from './util.js';
import { llamarApi } from './api.js';
import { TRANSICIONES } from './estados.js';

const form = document.getElementById('admin-form');
const mensaje = document.getElementById('admin-msg');
const salida = document.getElementById('admin-out');
const ETIQUETA = { pagado: 'Volver a pagado', enviado: 'Marcar enviado', entregado: 'Marcar entregado', cancelado: 'Cancelar' };

let clave = ''; // solo vive en memoria: no se guarda en el navegador

const cabecera = () => ({ Authorization: 'Bearer ' + clave });

async function cargar() {
  const { pedidos } = await llamarApi('/api/admin-pedidos', { headers: cabecera() });
  document.getElementById('admin-count').textContent = pedidos.length + ' pedidos (los más recientes primero)';
  document.getElementById('admin-rows').replaceChildren(...pedidos.map(fila));
  salida.hidden = false;
}

function fila(p) {
  const tr = crear('tr');
  const celda = (texto, clase) => tr.append(crear('td', clase, texto));
  celda(p.numero);
  celda(new Date(p.creado_en).toLocaleString('es'));
  celda(p.estado, 'estado estado--' + p.estado);
  celda(p.nombre + ' · ' + p.correo);
  celda(p.direccion + ', ' + p.ciudad);
  celda(p.lineas.map(l => l.cantidad + ' × ' + l.nombre).join('\n'), 'lineas');
  celda(usd(p.total));
  const acciones = crear('td', 'acciones');
  for (const estado of TRANSICIONES[p.estado] || []) {
    const boton = crear('button', 'btn btn--small btn--ghost' + (estado === 'cancelado' ? ' btn--peligro' : ''), ETIQUETA[estado]);
    boton.type = 'button';
    boton.addEventListener('click', () => cambiar(p, estado, boton));
    acciones.append(boton);
  }
  tr.append(acciones);
  return tr;
}

async function cambiar(p, estado, boton) {
  if (estado === 'cancelado' && !confirm('¿Cancelar el pedido ' + p.numero + '?')) return;
  boton.disabled = true;
  mensaje.textContent = '';
  try {
    await llamarApi('/api/admin-estado', {
      method: 'POST',
      headers: { ...cabecera(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ numero: p.numero, estado })
    });
    await cargar();
  } catch (e) {
    mensaje.textContent = e.message;
    boton.disabled = false;
  }
}

form.addEventListener('submit', async evento => {
  evento.preventDefault();
  mensaje.textContent = '';
  clave = document.getElementById('admin-key').value;
  try {
    await cargar();
  } catch (e) {
    salida.hidden = true;
    mensaje.textContent = e.message;
  }
});
