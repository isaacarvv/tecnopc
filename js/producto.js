// Página de detalle. El contenido del producto ya viene en el HTML (lo genera scripts/generar-productos.mjs),
// así que aquí solo se añaden los productos relacionados.
// También cubre la dirección antigua producto.html?id=...: redirige a la página nueva.
import './layout.js';
import { crear } from './util.js';
import { cargarProductos, crearTarjeta } from './catalogo.js';
import { revelar } from './reveal.js';

const idEstatico = document.body.dataset.producto;
const idAntiguo = new URLSearchParams(window.location.search).get('id');

function noEncontrado() {
  const vacio = crear('div', 'container not-found');
  const volver = crear('a', 'btn', 'Volver a la tienda');
  volver.href = 'tienda.html';
  vacio.append(crear('h1', '', 'Producto no encontrado'), crear('p', '', 'Es posible que el enlace sea incorrecto o que el producto ya no esté disponible.'), volver);
  document.getElementById('detalle').replaceChildren(vacio);
}

function relacionados(p, todos) {
  const lista = todos.filter(x => x.categoria === p.categoria && x.id !== p.id).slice(0, 4);
  if (!lista.length) return;
  const cabecera = crear('div', 'section__head');
  cabecera.append(crear('span', 'eyebrow', 'Te puede interesar'), crear('h2', '', 'Productos relacionados'));
  const grid = crear('div', 'grid related-grid');
  lista.forEach((r, i) => { const t = crearTarjeta(r); grid.append(t); revelar(t, i * 0.1); });
  const c = crear('div', 'container');
  c.append(cabecera, grid);
  const sec = crear('section', 'section section--alt');
  sec.append(c);
  document.getElementById('relacionados').replaceWith(sec);
}

cargarProductos().then(todos => {
  const p = todos.find(x => x.id === (idEstatico || idAntiguo));
  if (!p) return noEncontrado();
  if (idEstatico) relacionados(p, todos);
  else window.location.replace('productos/' + p.id + '.html'); // dirección antigua
}).catch(error => { console.error(error); noEncontrado(); });
