// Pasarela de pago SIMULADA: muestra el pedido y acepta solo tarjetas de prueba (la validación la hace el servidor).
import './layout.js';
import { crear, usd } from './util.js';
import { llamarApi } from './api.js';

const token = new URLSearchParams(location.search).get('token');
const pagina = document.getElementById('pay-page');
const errorGeneral = document.getElementById('pay-error');
const mensaje = document.getElementById('pay-msg');
const boton = document.getElementById('pay-btn');
const campo = document.getElementById('card');

async function cargar() {
  try {
    if (!token) throw new Error('El enlace de pago no es válido o ya caducó. Vuelve al carrito.');
    const p = await llamarApi('/api/pedido?id=' + encodeURIComponent(token || ''));
    document.getElementById('pay-num').textContent = p.numero;
    document.getElementById('pay-list').replaceChildren(...p.lineas.map(l => {
      const li = crear('li');
      li.append(crear('span', '', l.cantidad + ' × ' + l.nombre), crear('strong', '', usd(l.precio * l.cantidad)));
      return li;
    }));
    document.getElementById('pay-ship').textContent = p.envio === 0 ? 'Gratis' : usd(p.envio);
    document.getElementById('pay-total').textContent = usd(p.total);
    pagina.hidden = false;
  } catch (e) {
    errorGeneral.textContent = e.message;
  }
}

// Agrupa el número de 4 en 4 mientras se escribe
campo.addEventListener('input', () => { campo.value = campo.value.replace(/\D/g, '').slice(0, 19).replace(/(.{4})/g, '$1 ').trim(); });
document.querySelectorAll('[data-card]').forEach(b => b.addEventListener('click', () => { campo.value = b.dataset.card; campo.focus(); }));

document.getElementById('pay-form').addEventListener('submit', async evento => {
  evento.preventDefault();
  mensaje.className = 'form__msg error';
  mensaje.textContent = '';
  if (campo.value.trim() === '') { mensaje.textContent = 'Escribe un número de tarjeta de prueba.'; return; }
  boton.disabled = true; boton.textContent = 'Procesando…';
  try {
    const { url } = await llamarApi('/api/pago-simulado', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, tarjeta: campo.value })
    });
    location.href = url;
  } catch (e) {
    mensaje.textContent = e.message;
    boton.disabled = false; boton.textContent = 'Pagar';
  }
});

cargar();
