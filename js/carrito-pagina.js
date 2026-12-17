// Página del carrito: lista editable, resumen con envío y pago a través del backend (api/pedidos).
import './layout.js';
import { crear, usd } from './util.js';
import { obtener, cambiarCantidad, quitar, totales, alCambiar, ENVIO_GRATIS_DESDE } from './carrito.js';
import { urlProducto } from './catalogo.js';
import { llamarApi } from './api.js';

const lista = document.getElementById('cp-items');
const vacio = document.getElementById('cp-empty');
const resumen = document.getElementById('cp-summary');

function fila(item) {
  const li = crear('li', 'cp-item');
  const foto = crear('div', 'cp-item__img');
  const img = document.createElement('img');
  img.src = item.imagen; img.alt = ''; img.loading = 'lazy';
  foto.append(img);

  // Los PC a medida no tienen página de detalle
  const esMedida = item.id.startsWith('pc-custom');
  const nombre = esMedida ? crear('span', 'cp-item__name', item.nombre) : crear('a', 'cp-item__name', item.nombre);
  if (!esMedida) nombre.href = urlProducto(item.id);

  const menos = crear('button', '', '−'); menos.type = 'button'; menos.setAttribute('aria-label', 'Quitar una unidad de ' + item.nombre);
  const mas = crear('button', '', '+'); mas.type = 'button'; mas.setAttribute('aria-label', 'Añadir una unidad de ' + item.nombre);
  menos.addEventListener('click', () => cambiarCantidad(item.id, -1));
  mas.addEventListener('click', () => cambiarCantidad(item.id, 1));
  const cantidad = crear('span', '', String(item.cantidad));
  const control = crear('div', 'qty'); control.append(menos, cantidad, mas);

  const borrar = crear('button', 'cp-item__remove', 'Eliminar'); borrar.type = 'button';
  borrar.setAttribute('aria-label', 'Eliminar ' + item.nombre + ' del carrito');
  borrar.addEventListener('click', () => quitar(item.id));

  const fila2 = crear('div', 'cp-item__row'); fila2.append(control, borrar);
  const info = crear('div'); info.append(nombre, crear('p', 'cp-item__unit', usd(item.precio) + ' c/u'), fila2);
  li.append(foto, info, crear('strong', 'cp-item__total', usd(item.precio * item.cantidad)));
  return li;
}

function dibujar() {
  const items = obtener();
  const hay = items.length > 0;
  lista.replaceChildren(...items.map(fila));
  vacio.hidden = hay;
  resumen.hidden = !hay;
  if (!hay) return;
  const { subtotal, envio, total } = totales();
  document.getElementById('cp-subtotal').textContent = usd(subtotal);
  document.getElementById('cp-envio').textContent = envio === 0 ? 'Gratis' : usd(envio);
  document.getElementById('cp-total').textContent = usd(total);
  const falta = ENVIO_GRATIS_DESDE - subtotal;
  document.getElementById('cp-hint').textContent = falta > 0 ? 'Te faltan ' + usd(falta) + ' para el envío gratis.' : '¡Tienes envío gratis!';
  document.getElementById('cp-progress').style.width = Math.min(100, subtotal / ENVIO_GRATIS_DESDE * 100) + '%';
}

alCambiar(dibujar);
dibujar();

// ---------- Pagar: el servidor recalcula el total y nos devuelve la dirección de la pasarela ----------
const form = document.getElementById('checkout-form');
const mensaje = document.getElementById('checkout-msg');
const boton = form.querySelector('button[type=submit]');

if (new URLSearchParams(location.search).has('cancelado')) {
  mensaje.textContent = 'Cancelaste el pago. Tu carrito sigue aquí por si quieres intentarlo de nuevo.';
  mensaje.className = 'form__msg';
}

form.addEventListener('submit', async evento => {
  evento.preventDefault();
  let valido = true;
  form.querySelectorAll('input').forEach(campo => {
    const mal = campo.value.trim() === '' || (campo.type === 'email' && !/^\S+@\S+\.\S+$/.test(campo.value));
    campo.classList.toggle('invalid', mal);
    campo.setAttribute('aria-invalid', mal);
    if (mal) valido = false;
  });
  mensaje.className = 'form__msg error';
  if (!valido) { mensaje.textContent = 'Revisa los campos marcados en rojo.'; return; }

  boton.disabled = true;
  boton.textContent = 'Preparando el pago…';
  mensaje.textContent = '';
  try {
    const datos = Object.fromEntries(new FormData(form));
    // Solo se envía QUÉ y CUÁNTO: los precios los calcula el servidor
    const { url } = await llamarApi('/api/pedidos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: obtener().map(({ id, cantidad }) => ({ id, cantidad })),
        cliente: datos,
        retorno: new URL('.', location.href).href
      })
    });
    location.href = url;
  } catch (error) {
    mensaje.textContent = error.message;
    boton.disabled = false;
    boton.textContent = 'Ir a pagar';
  }
});
