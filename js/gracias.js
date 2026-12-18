// Página a la que vuelve el cliente tras pagar. El estado se comprueba en el servidor (no se fía de la URL).
import './layout.js';
import { crear, usd } from './util.js';
import { llamarApi } from './api.js';
import { vaciar } from './carrito.js';
import { PAGADOS } from './estados.js';

const id = new URLSearchParams(location.search).get('id');

async function mostrar() {
  const cargando = document.getElementById('done-loading');
  try {
    if (!id) throw new Error('Pedido no encontrado o enlace caducado.'); // sin enlace no hace falta preguntar al servidor
    const p = await llamarApi('/api/pedido?id=' + encodeURIComponent(id || ''));
    const pagado = PAGADOS.includes(p.estado);
    document.getElementById('done-eyebrow').textContent = pagado ? '¡Pago recibido!' : 'Pago pendiente';
    document.getElementById('done-title').textContent = pagado ? 'Gracias por tu compra de prueba' : 'Aún no recibimos el pago';
    document.getElementById('done-text').textContent = pagado
      ? 'Pedido ' + p.numero + ' por ' + usd(p.total) + '. Correo de contacto: ' + p.correo + '.'
      : 'El pedido ' + (p.numero || '') + ' sigue pendiente. Si ya pagaste, actualiza esta página en unos segundos.';
    document.getElementById('done-list').replaceChildren(...p.lineas.map(l => {
      const li = crear('li');
      li.append(crear('span', '', l.cantidad + ' × ' + l.nombre), crear('strong', '', usd(l.precio * l.cantidad)));
      return li;
    }));
    if (pagado) vaciar(); // el pedido ya está pagado: se vacía el carrito
    document.getElementById('done').hidden = false;
  } catch (e) {
    document.getElementById('done-error').textContent = e.message;
  } finally {
    cargando.hidden = true;
  }
}

mostrar();
