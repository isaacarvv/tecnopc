// Página de detalle: lee ?id=... de la URL, busca el producto en el catálogo y lo dibuja.
import './layout.js';
import { crear, usd } from './util.js';
import { cargarProductos, crearTarjeta, NOMBRES_CATEGORIA, rutaImagen, chipEstado } from './catalogo.js';
import { revelar } from './reveal.js';

const contenedor = document.getElementById('detalle');
const SITIO = 'https://tecnopc.vercel.app/';

// Crea o actualiza una etiqueta <meta>/<link> del <head> (SEO y vista previa al compartir)
function ponerEnHead(selector, etiqueta, atributos, atributo, valor) {
  let nodo = document.head.querySelector(selector);
  if (!nodo) { nodo = document.createElement(etiqueta); Object.entries(atributos).forEach(([k, v]) => nodo.setAttribute(k, v)); document.head.append(nodo); }
  nodo.setAttribute(atributo, valor);
}
const meta = (nombre, valor) => ponerEnHead(`meta[name="${nombre}"]`, 'meta', { name: nombre }, 'content', valor);
const og = (propiedad, valor) => ponerEnHead(`meta[property="${propiedad}"]`, 'meta', { property: propiedad }, 'content', valor);

function imagenProducto(p, clase, carga = 'lazy') {
  const d = crear('div', clase);
  const img = document.createElement('img');
  img.src = rutaImagen(p.id); img.alt = p.nombre; img.width = 240; img.height = 180; img.loading = carga;
  d.append(img);
  return d;
}

function noEncontrado() {
  document.title = 'Producto no encontrado | TecnoPC';
  meta('robots', 'noindex'); // que Google no indexe páginas de error
  const vacio = crear('div', 'container not-found');
  const volver = crear('a', 'btn', 'Volver a la tienda');
  volver.href = 'index.html#productos';
  vacio.append(crear('h1', '', 'Producto no encontrado'), crear('p', '', 'Es posible que el enlace sea incorrecto o que el producto ya no esté disponible.'), volver);
  contenedor.replaceChildren(vacio);
}

function seo(p) {
  const titulo = p.nombre + ' | TecnoPC';
  const url = SITIO + 'producto.html?id=' + encodeURIComponent(p.id);
  const descripcion = p.descripcion + ' Garantía de 2 años y envío en 24–48 h.';
  document.title = titulo;
  meta('description', descripcion);
  ponerEnHead('link[rel="canonical"]', 'link', { rel: 'canonical' }, 'href', url);
  og('og:title', titulo); og('og:description', descripcion); og('og:url', url);
  const datos = document.createElement('script');
  datos.type = 'application/ld+json';
  datos.textContent = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Product',
    name: p.nombre, description: p.descripcion, category: NOMBRES_CATEGORIA[p.categoria], image: SITIO + 'img/og.jpg',
    brand: { '@type': 'Brand', name: 'TecnoPC' },
    offers: { '@type': 'Offer', url, priceCurrency: 'USD', price: String(p.precio), availability: 'https://schema.org/InStock' }
  });
  document.head.append(datos);
}

function dibujar(p, todos) {
  seo(p);

  const info = crear('div', 'detail__info');
  info.dataset.id = p.id; // el botón "Añadir" lo usa para saber qué producto es

  const fila = crear('div', 'product__top');
  fila.append(crear('span', 'eyebrow', NOMBRES_CATEGORIA[p.categoria]));
  if (p.etiqueta) fila.append(chipEstado(p));
  fila.append(crear('span', 'chip chip--stock', 'En stock'));

  const precio = crear('div', 'detail__price');
  if (p.anterior) precio.append(crear('s', 'price-was', usd(p.anterior)));
  precio.append(crear('span', 'price', usd(p.precio)));

  const specs = crear('ul', 'specs');
  p.specs.forEach(s => { const li = crear('li'); li.append(crear('span', '', s.nombre), crear('strong', '', s.valor)); specs.append(li); });

  const boton = crear('button', 'btn add-to-cart', 'Añadir al carrito');
  boton.type = 'button';
  const volver = crear('a', 'btn btn--ghost', '← Seguir comprando');
  volver.href = 'index.html#productos';
  const acciones = crear('div', 'detail__actions');
  acciones.append(boton, volver);

  const ventajas = crear('ul', 'detail__perks');
  ['Garantía de 2 años', 'Envío en 24–48 h', 'Asesoría personalizada'].forEach(t => ventajas.append(crear('li', '', '✓ ' + t)));

  info.append(fila, crear('h1', '', p.nombre), precio, crear('p', 'detail__desc', p.descripcion), specs, acciones, ventajas);

  const migas = crear('nav', 'breadcrumb');
  migas.setAttribute('aria-label', 'Ruta de navegación');
  const inicio = crear('a', '', 'Inicio'); inicio.href = 'index.html';
  const cat = crear('a', '', NOMBRES_CATEGORIA[p.categoria]); cat.href = 'index.html#productos';
  migas.append(inicio, ' / ', cat, ' / ', crear('span', '', p.nombre));

  const rejilla = crear('div', 'detail');
  rejilla.append(imagenProducto(p, 'detail__img card', 'eager'), info);
  const cont = crear('div', 'container');
  cont.append(migas, rejilla);
  const principal = crear('section', 'section');
  principal.append(cont);

  const secciones = [principal];
  const relacionados = todos.filter(x => x.categoria === p.categoria && x.id !== p.id).slice(0, 4);
  if (relacionados.length) {
    const cabecera = crear('div', 'section__head');
    cabecera.append(crear('span', 'eyebrow', 'Te puede interesar'), crear('h2', '', 'Productos relacionados'));
    const grid = crear('div', 'grid related-grid');
    relacionados.forEach((r, i) => { const t = crearTarjeta(r); grid.append(t); revelar(t, i * 0.1); });
    const c = crear('div', 'container');
    c.append(cabecera, grid);
    const sec = crear('section', 'section section--alt');
    sec.append(c);
    secciones.push(sec);
  }
  contenedor.replaceChildren(...secciones);
}

const id = new URLSearchParams(window.location.search).get('id');
cargarProductos().then(todos => {
  const p = todos.find(x => x.id === id);
  if (p) dibujar(p, todos); else noEncontrado();
}).catch(error => { console.error(error); noEncontrado(); });
