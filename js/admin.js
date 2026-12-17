// Panel de pedidos: pide la clave de administrador y lista los pedidos guardados en la base de datos.
import './layout.js';
import { crear, usd } from './util.js';
import { llamarApi } from './api.js';

const form = document.getElementById('admin-form');
const mensaje = document.getElementById('admin-msg');
const salida = document.getElementById('admin-out');

form.addEventListener('submit', async evento => {
  evento.preventDefault();
  mensaje.textContent = '';
  try {
    // La clave solo se envía al servidor en la cabecera Authorization y no se guarda en ningún sitio
    const { pedidos } = await llamarApi('/api/admin-pedidos', { headers: { Authorization: 'Bearer ' + document.getElementById('admin-key').value } });
    document.getElementById('admin-count').textContent = pedidos.length + ' pedidos (los más recientes primero)';
    document.getElementById('admin-rows').replaceChildren(...pedidos.map(p => {
      const fila = crear('tr');
      const celda = (texto, clase) => fila.append(crear('td', clase, texto));
      celda(p.numero);
      celda(new Date(p.creado_en).toLocaleString('es'));
      celda(p.estado, 'estado estado--' + p.estado);
      celda(p.nombre + ' · ' + p.correo);
      celda(p.direccion + ', ' + p.ciudad);
      celda(p.lineas.map(l => l.cantidad + ' × ' + l.nombre).join('\n'), 'lineas');
      celda(usd(p.total));
      return fila;
    }));
    salida.hidden = false;
  } catch (e) {
    salida.hidden = true;
    mensaje.textContent = e.message;
  }
});
