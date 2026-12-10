// Carrito de compras: estado guardado en localStorage + panel lateral (cajón).
// Lo comparten todas las páginas, así el carrito se conserva al navegar.
import { crear, usd } from './util.js';
import { cargarProductos, rutaImagen } from './catalogo.js';

const CLAVE = 'carrito';
export const ENVIO_GRATIS_DESDE = 100; // coincide con la barra de ofertas
export const COSTO_ENVIO = 9;

// Cada artículo: { id, nombre, precio, imagen, cantidad }
function leer() {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE));
    if (!Array.isArray(datos)) return [];
    return datos
      .filter(i => i && i.id && Number.isFinite(Number(i.precio)) && Number(i.cantidad) > 0)
      .map(i => ({ id: i.id, nombre: i.nombre, precio: Number(i.precio), cantidad: Number(i.cantidad), imagen: i.imagen || rutaImagen(i.id) }));
  } catch { return []; }
}

let items = leer();
const oyentes = new Set();

function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(items)); } catch { /* sin almacenamiento */ }
  oyentes.forEach(fn => fn(items));
}

export const obtener = () => items;

export function agregarItem(nuevo, cantidad = 1) {
  const existente = items.find(i => i.id === nuevo.id);
  if (existente) existente.cantidad += cantidad;
  else items.push({ ...nuevo, cantidad });
  guardar();
}

export function cambiarCantidad(id, delta) {
  const item = items.find(i => i.id === id);
  if (!item) return;
  item.cantidad += delta;
  if (item.cantidad <= 0) items = items.filter(i => i.id !== id);
  guardar();
}

export function quitar(id) { items = items.filter(i => i.id !== id); guardar(); }
export function vaciar() { items = []; guardar(); }

export function totales() {
  const unidades = items.reduce((s, i) => s + i.cantidad, 0);
  const subtotal = items.reduce((s, i) => s + i.precio * i.cantidad, 0);
  const envio = subtotal === 0 || subtotal >= ENVIO_GRATIS_DESDE ? 0 : COSTO_ENVIO;
  return { unidades, subtotal, envio, total: subtotal + envio };
}

// Llama a fn ahora y cada vez que el carrito cambie
export function alCambiar(fn) { oyentes.add(fn); fn(items); }

// Si el carrito se modifica en otra pestaña, esta se actualiza
window.addEventListener('storage', e => { if (e.key === CLAVE) { items = leer(); oyentes.forEach(fn => fn(items)); } });

// ---------- Botones "Añadir" (en cualquier página) ----------
let abrirCajon = null;

document.addEventListener('click', async evento => {
  const boton = evento.target.closest('.add-to-cart');
  const contenedor = boton && boton.closest('[data-id]');
  if (!contenedor) return;
  try {
    const producto = (await cargarProductos()).find(p => p.id === contenedor.dataset.id);
    if (!producto) return;
    agregarItem({ id: producto.id, nombre: producto.nombre, precio: producto.precio, imagen: rutaImagen(producto.id) });
    if (abrirCajon) abrirCajon();
  } catch (e) { console.error(e); }
});

export function abrirCarrito() { if (abrirCajon) abrirCajon(); }

// ---------- Cajón lateral ----------
export function initCarrito() {
  const panel = document.getElementById('cart');
  const overlay = document.getElementById('overlay');
  const lista = document.getElementById('cart-items');
  const vacio = document.getElementById('cart-empty');
  const totalEl = document.getElementById('cart-total');
  const contador = document.getElementById('cart-count');
  const botonAbrir = document.getElementById('cart-open');
  const botonCerrar = document.getElementById('cart-close');
  const enlacePagar = document.getElementById('cart-checkout');

  if (!contador) return;

  // En la página del carrito no hay cajón: el contador se actualiza igual
  if (!panel) { alCambiar(() => { contador.textContent = totales().unidades; }); return; }

  const abrir = () => { panel.classList.add('open'); overlay.classList.add('open'); document.body.classList.add('no-scroll'); botonCerrar.focus(); };
  const cerrar = () => { panel.classList.remove('open'); overlay.classList.remove('open'); document.body.classList.remove('no-scroll'); };
  abrirCajon = abrir;

  botonAbrir.addEventListener('click', abrir);
  botonCerrar.addEventListener('click', cerrar);
  overlay.addEventListener('click', cerrar);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });

  function boton(texto, etiqueta, clase, accion) {
    const b = crear('button', clase, texto);
    b.type = 'button';
    b.setAttribute('aria-label', etiqueta);
    b.addEventListener('click', accion);
    return b;
  }

  alCambiar(carrito => {
    lista.textContent = '';
    carrito.forEach(item => {
      const li = crear('li', 'cart-item');

      const miniatura = crear('div', 'cart-item__emoji');
      const foto = document.createElement('img');
      foto.src = item.imagen; foto.alt = ''; foto.width = 56; foto.height = 42;
      miniatura.append(foto);

      const info = crear('div');
      const controles = crear('div', 'cart-item__controls');
      controles.append(
        boton('−', 'Quitar una unidad de ' + item.nombre, '', () => cambiarCantidad(item.id, -1)),
        crear('span', '', item.cantidad),
        boton('+', 'Añadir una unidad de ' + item.nombre, '', () => cambiarCantidad(item.id, 1))
      );
      info.append(crear('div', 'cart-item__name', item.nombre), controles);

      const derecha = crear('div');
      derecha.append(
        crear('div', 'cart-item__price', usd(item.precio * item.cantidad)),
        boton('🗑', 'Eliminar ' + item.nombre, 'cart-item__remove', () => quitar(item.id))
      );

      li.append(miniatura, info, derecha);
      lista.append(li);
    });

    const t = totales();
    contador.textContent = t.unidades;
    totalEl.textContent = usd(t.subtotal);
    vacio.hidden = carrito.length > 0;
    if (enlacePagar) enlacePagar.hidden = carrito.length === 0;
  });
}
