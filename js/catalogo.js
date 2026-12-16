// Catálogo de productos: carga data/productos.json y dibuja tarjetas.
// Es la ÚNICA fuente de datos de productos de toda la web.
import { crear, usd } from './util.js';

export const NOMBRES_CATEGORIA = {
  laptops: 'Laptops', pcs: 'PCs', procesadores: 'Procesadores', graficas: 'Tarjetas gráficas', memoria: 'Memoria RAM',
  m2: 'SSD M.2 NVMe', ssd: 'SSD y discos', monitores: 'Monitores', perifericos: 'Periféricos'
};

// Las categorías se agrupan en "divisiones" para el filtro y para el catálogo
export const GRUPOS = [
  { id: 'equipos', nombre: 'Equipos', categorias: ['laptops', 'pcs'] },
  { id: 'componentes', nombre: 'Componentes', categorias: ['procesadores', 'graficas', 'memoria', 'm2', 'ssd'] },
  { id: 'perifericos', nombre: 'Monitores y periféricos', categorias: ['monitores', 'perifericos'] }
];
export const grupoDe = categoria => GRUPOS.find(g => g.categorias.includes(categoria));

export const rutaImagen = id => `img/products/${id}.svg`;
export const urlProducto = id => `producto.html?id=${encodeURIComponent(id)}`;

// Se descarga una sola vez; las demás llamadas reutilizan el resultado
let promesa;
export function cargarProductos() {
  promesa ??= fetch('data/productos.json').then(r => {
    if (!r.ok) throw new Error('No se pudo cargar el catálogo (' + r.status + ')');
    return r.json();
  });
  return promesa;
}

// Etiqueta de estado de una tarjeta: "-15%" y similares son rojas, el resto violeta; sin etiqueta: "En stock"
export function chipEstado(p) {
  if (!p.etiqueta) return crear('span', 'chip chip--stock', 'En stock');
  return crear('span', p.etiqueta.startsWith('-') ? 'chip chip--sale' : 'chip chip--violet', p.etiqueta);
}

export function bloquePrecio(p) {
  if (!p.anterior) return crear('span', 'price', usd(p.precio));
  const b = crear('span', 'price-block');
  b.append(crear('s', 'price-was', usd(p.anterior)), crear('span', 'price', usd(p.precio)));
  return b;
}

// Tarjeta de producto. opciones.titulo: etiqueta del título (h2 en el hero, h3 en la cuadrícula)
export function crearTarjeta(p, { titulo = 'h3', carga = 'lazy' } = {}) {
  const tarjeta = crear('article', 'card product');
  tarjeta.dataset.id = p.id;
  tarjeta.dataset.category = p.categoria;

  const top = crear('div', 'product__top');
  top.append(crear('span', 'eyebrow', NOMBRES_CATEGORIA[p.categoria]), chipEstado(p));

  // La imagen enlaza al detalle, pero se oculta a lectores de pantalla: el enlace "de verdad" es el título
  const enlaceImg = crear('a', 'product__img');
  enlaceImg.href = urlProducto(p.id);
  enlaceImg.tabIndex = -1;
  enlaceImg.setAttribute('aria-hidden', 'true');
  const img = document.createElement('img');
  img.src = rutaImagen(p.id);
  img.alt = p.nombre;
  img.width = 240; img.height = 180;
  img.loading = carga;
  enlaceImg.append(img);

  const h = crear(titulo, titulo === 'h2' ? 'product__title' : '');
  const enlace = crear('a', 'product__link', p.nombre);
  enlace.href = urlProducto(p.id);
  h.append(enlace);

  // En la tarjeta se muestran solo las 4 primeras especificaciones; el detalle muestra todas
  const specs = crear('ul', 'specs');
  p.specs.slice(0, 4).forEach(s => {
    const li = crear('li');
    li.append(crear('span', '', s.nombre), crear('strong', '', s.valor));
    specs.append(li);
  });

  const pie = crear('div', 'product__footer');
  const boton = crear('button', 'btn btn--small add-to-cart', 'Añadir');
  boton.type = 'button';
  boton.setAttribute('aria-label', 'Añadir ' + p.nombre + ' al carrito');
  pie.append(bloquePrecio(p), boton);

  tarjeta.append(top, enlaceImg, h, specs, pie);
  return tarjeta;
}
