// Página de detalle: lee ?id=... de la URL y dibuja el producto.
// Debe cargarse ANTES de main.js para que el botón "Añadir" ya exista.
const contenedor = document.getElementById('detalle');
const idProducto = new URLSearchParams(window.location.search).get('id');
const producto = PRODUCTOS.find(p => p.id === idProducto);

const usd = n => '$' + n.toLocaleString('en-US');

function el(etiqueta, clase, texto) {
  const e = document.createElement(etiqueta);
  if (clase) e.className = clase;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

const SITIO = 'https://tecnopc.vercel.app/';

// Crea o actualiza una etiqueta <meta> / <link> del <head> (para SEO y para compartir el enlace)
function ponerMeta(selector, crear, atributo, valor) {
  let nodo = document.head.querySelector(selector);
  if (!nodo) { nodo = document.createElement(crear.tag); Object.entries(crear.attrs).forEach(([k, v]) => nodo.setAttribute(k, v)); document.head.append(nodo); }
  nodo.setAttribute(atributo, valor);
}
const meta = (nombre, valor) => ponerMeta(`meta[name="${nombre}"]`, { tag: 'meta', attrs: { name: nombre } }, 'content', valor);
const og = (propiedad, valor) => ponerMeta(`meta[property="${propiedad}"]`, { tag: 'meta', attrs: { property: propiedad } }, 'content', valor);

// Imagen del producto (ilustración SVG en img/products/<id>.svg)
function imagenProducto(p, clase = 'product__img', cargaPerezosa = true) {
  const d = el('div', clase);
  const img = document.createElement('img');
  img.src = 'img/products/' + p.id + '.svg';
  img.alt = p.nombre;
  img.width = 240; img.height = 180;
  if (cargaPerezosa) img.loading = 'lazy';
  d.append(img);
  return d;
}

function tarjetaRelacionada(p) {
  const a = el('a', 'card product related');
  a.href = 'producto.html?id=' + encodeURIComponent(p.id);
  a.append(
    imagenProducto(p),
    el('h3', '', p.nombre),
    el('span', 'price', usd(p.precio))
  );
  return a;
}

if (!producto) {
  document.title = 'Producto no encontrado | TecnoPC';
  meta('robots', 'noindex'); // que Google no indexe páginas de error
  const vacio = el('div', 'container not-found');
  const volver = el('a', 'btn', 'Volver a la tienda');
  volver.href = 'index.html#productos';
  vacio.append(el('h1', '', 'Producto no encontrado'), el('p', '', 'Es posible que el enlace sea incorrecto o que el producto ya no esté disponible.'), volver);
  contenedor.append(vacio);
} else {
  const titulo = producto.nombre + ' | TecnoPC';
  const url = SITIO + 'producto.html?id=' + encodeURIComponent(producto.id);
  const descripcion = producto.descripcion + ' Garantía de 2 años y envío en 24–48 h.';
  document.title = titulo;
  meta('description', descripcion);
  ponerMeta('link[rel="canonical"]', { tag: 'link', attrs: { rel: 'canonical' } }, 'href', url);
  og('og:title', titulo); og('og:description', descripcion); og('og:url', url);

  // Datos estructurados: permiten a Google mostrar precio y disponibilidad
  const datos = document.createElement('script');
  datos.type = 'application/ld+json';
  datos.textContent = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Product',
    name: producto.nombre, description: producto.descripcion,
    category: NOMBRE_CATEGORIA[producto.categoria], image: SITIO + 'img/og.jpg',
    brand: { '@type': 'Brand', name: 'TecnoPC' },
    offers: { '@type': 'Offer', url, priceCurrency: 'USD', price: String(producto.precio), availability: 'https://schema.org/InStock' }
  });
  document.head.append(datos);

  // Contenedor con los data-* que main.js lee al pulsar "Añadir"
  const info = el('div', 'detail__info');
  info.dataset.id = producto.id;
  info.dataset.name = producto.nombre;
  info.dataset.price = producto.precio;
  info.dataset.emoji = producto.emoji;

  const fila = el('div', 'product__top');
  fila.append(el('span', 'eyebrow', NOMBRE_CATEGORIA[producto.categoria]));
  if (producto.etiqueta) {
    fila.append(el('span', producto.etiqueta.startsWith('-') ? 'chip chip--sale' : 'chip chip--violet', producto.etiqueta));
  }
  fila.append(el('span', 'chip chip--stock', 'En stock'));

  const precio = el('div', 'detail__price');
  if (producto.anterior) precio.append(el('s', 'price-was', usd(producto.anterior)));
  precio.append(el('span', 'price', usd(producto.precio)));

  const specs = el('ul', 'specs');
  producto.specs.forEach(([clave, valor]) => {
    const li = el('li');
    li.append(el('span', '', clave), el('strong', '', valor));
    specs.append(li);
  });

  const boton = el('button', 'btn add-to-cart', 'Añadir al carrito');
  const volver = el('a', 'btn btn--ghost', '← Seguir comprando');
  volver.href = 'index.html#productos';
  const acciones = el('div', 'detail__actions');
  acciones.append(boton, volver);

  const garantia = el('ul', 'detail__perks');
  ['Garantía de 2 años', 'Envío en 24–48 h', 'Asesoría personalizada'].forEach(t => garantia.append(el('li', '', '✓ ' + t)));

  info.append(fila, el('h1', '', producto.nombre), precio, el('p', 'detail__desc', producto.descripcion), specs, acciones, garantia);

  const imagen = imagenProducto(producto, 'detail__img card', false);

  const migas = el('nav', 'breadcrumb');
  migas.setAttribute('aria-label', 'Ruta de navegación');
  const inicio = el('a', '', 'Inicio'); inicio.href = 'index.html';
  const cat = el('a', '', NOMBRE_CATEGORIA[producto.categoria]); cat.href = 'index.html#productos';
  migas.append(inicio, ' / ', cat, ' / ', el('span', '', producto.nombre));

  const principal = el('section', 'section');
  const cont = el('div', 'container');
  const rejilla = el('div', 'detail');
  rejilla.append(imagen, info);
  cont.append(migas, rejilla);
  principal.append(cont);

  // Productos relacionados: misma categoría, sin contar el actual
  const relacionados = PRODUCTOS.filter(p => p.categoria === producto.categoria && p.id !== producto.id).slice(0, 4);
  contenedor.append(principal);
  if (relacionados.length) {
    const sec = el('section', 'section section--alt');
    const c = el('div', 'container');
    const cabecera = el('div', 'section__head');
    cabecera.append(el('span', 'eyebrow', 'Te puede interesar'), el('h2', '', 'Productos relacionados'));
    const grid = el('div', 'grid related-grid');
    relacionados.forEach(p => grid.append(tarjetaRelacionada(p)));
    c.append(cabecera, grid);
    sec.append(c);
    contenedor.append(sec);
  }
}
