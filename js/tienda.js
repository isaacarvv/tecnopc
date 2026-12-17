// Página de la tienda: catálogo completo con grupos, categorías, buscador y orden.
// Acepta ?grupo=, ?categoria= y ?q= en la URL (así se enlaza desde otras páginas).
import './layout.js';
import { normalizar, crear } from './util.js';
import { cargarProductos, crearTarjeta, urlProducto, NOMBRES_CATEGORIA, GRUPOS, grupoDe } from './catalogo.js';
import { revelar } from './reveal.js';

const cuadricula = document.getElementById('product-grid');
const botonesGrupo = document.querySelectorAll('[data-group]');
const subfiltros = document.getElementById('cat-filters');

let productos = [];
let grupo = 'all';
let categoria = 'all';
let texto = '';
let orden = 'destacados';
let primeraVez = true;
const campoBusqueda = document.getElementById('search');
const campoOrden = document.getElementById('sort');
const sinResultados = document.getElementById('no-results');
const contador = document.getElementById('results');

// ---------- Catálogo ----------
// Texto en el que se busca: nombre, categoría, descripción y valores de las specs (sin acentos ni mayúsculas)
const indice = new Map();
function textoDe(p) {
  if (!indice.has(p.id)) {
    indice.set(p.id, normalizar([p.nombre, NOMBRES_CATEGORIA[p.categoria], p.descripcion, ...p.specs.map(s => s.valor)].join(' ')));
  }
  return indice.get(p.id);
}

const ORDENES = {
  'precio-asc': (a, b) => a.precio - b.precio,
  'precio-desc': (a, b) => b.precio - a.precio,
  nombre: (a, b) => a.nombre.localeCompare(b.nombre, 'es')
};

function encabezado(texto, cantidad) {
  const h = crear('h3', 'grid__group', texto);
  h.append(crear('span', '', String(cantidad)));
  return h;
}

// Sin búsqueda ni orden especial, el catálogo se muestra dividido en secciones con título
function dibujarCatalogo() {
  const palabras = normalizar(texto).split(/\s+/).filter(Boolean);
  const categoriasDelGrupo = grupo === 'all' ? null : GRUPOS.find(g => g.id === grupo).categorias;
  const visibles = productos
    .filter(p => !categoriasDelGrupo || categoriasDelGrupo.includes(p.categoria))
    .filter(p => categoria === 'all' || p.categoria === categoria)
    .filter(p => palabras.every(w => textoDe(p).includes(w)));
  if (ORDENES[orden]) visibles.sort(ORDENES[orden]);

  const hijos = [];
  const dividir = categoria === 'all' && palabras.length === 0 && orden === 'destacados';
  if (dividir) {
    const secciones = grupo === 'all'
      ? GRUPOS.map(g => ({ nombre: g.nombre, lista: visibles.filter(p => g.categorias.includes(p.categoria)) }))
      : categoriasDelGrupo.map(c => ({ nombre: NOMBRES_CATEGORIA[c], lista: visibles.filter(p => p.categoria === c) }));
    secciones.filter(s => s.lista.length).forEach(s => hijos.push(encabezado(s.nombre, s.lista.length), ...s.lista.map(p => crearTarjeta(p))));
  } else {
    hijos.push(...visibles.map(p => crearTarjeta(p)));
  }
  cuadricula.replaceChildren(...hijos);

  if (primeraVez) {
    cuadricula.querySelectorAll('.product').forEach((t, i) => revelar(t, i % 4 * 0.1));
    primeraVez = false;
  }
  sinResultados.hidden = visibles.length > 0;
  contador.textContent = visibles.length === 1 ? '1 producto' : visibles.length + ' productos';
}

// Botones de grupo (fijos en el HTML) y de categoría (se generan según el grupo elegido)
function dibujarSubfiltros() {
  const g = GRUPOS.find(x => x.id === grupo);
  subfiltros.hidden = !g;
  if (!g) { subfiltros.replaceChildren(); return; }
  const boton = (id, nombre, cantidad) => {
    const b = crear('button', 'filter filter--sub' + (categoria === id ? ' is-active' : ''), nombre + ' ');
    b.type = 'button'; b.dataset.cat = id; b.setAttribute('aria-pressed', categoria === id);
    b.append(crear('span', 'filter__count', String(cantidad)));
    b.addEventListener('click', () => elegir(grupo, id));
    return b;
  };
  const cuenta = c => productos.filter(p => p.categoria === c).length;
  subfiltros.replaceChildren(boton('all', 'Todo', g.categorias.reduce((s, c) => s + cuenta(c), 0)), ...g.categorias.map(c => boton(c, NOMBRES_CATEGORIA[c], cuenta(c))));
}

function elegir(nuevoGrupo, nuevaCategoria = 'all') {
  grupo = nuevoGrupo; categoria = nuevaCategoria;
  botonesGrupo.forEach(b => {
    const activo = b.dataset.group === grupo;
    b.classList.toggle('is-active', activo);
    b.setAttribute('aria-pressed', activo);
  });
  dibujarSubfiltros();
  dibujarCatalogo();
  actualizarUrl();
}

function actualizarUrl() {
  const params = new URLSearchParams();
  if (categoria !== 'all') params.set('categoria', categoria);
  else if (grupo !== 'all') params.set('grupo', grupo);
  if (texto.trim()) params.set('q', texto.trim());
  history.replaceState(null, '', location.pathname + (params.size ? '?' + params : ''));
}

botonesGrupo.forEach(b => b.addEventListener('click', () => elegir(b.dataset.group)));

let temporizador;
campoBusqueda.addEventListener('input', () => {
  clearTimeout(temporizador);
  temporizador = setTimeout(() => { texto = campoBusqueda.value; dibujarCatalogo(); actualizarUrl(); }, 150);
});
campoOrden.addEventListener('change', () => { orden = campoOrden.value; dibujarCatalogo(); });
document.getElementById('reset-filters').addEventListener('click', () => {
  texto = ''; campoBusqueda.value = '';
  orden = 'destacados'; campoOrden.value = orden;
  elegir('all');
  campoBusqueda.focus();
});

// ---------- Datos estructurados: lista de productos para buscadores ----------
function datosEstructurados() {
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'ItemList', name: 'Productos de TecnoPC',
    itemListElement: productos.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.nombre, url: new URL(urlProducto(p.id), 'https://tecnopc.vercel.app/').href }))
  });
  document.head.append(script);
}

cargarProductos().then(datos => {
  productos = datos;
  // Estado inicial a partir de la URL
  const params = new URLSearchParams(location.search);
  const cat = params.get('categoria'), g = params.get('grupo');
  if (cat && grupoDe(cat)) { grupo = grupoDe(cat).id; categoria = cat; }
  else if (g && GRUPOS.some(x => x.id === g)) grupo = g;
  texto = params.get('q') || '';
  campoBusqueda.value = texto;
  botonesGrupo.forEach(b => {
    const activo = b.dataset.group === grupo;
    b.classList.toggle('is-active', activo);
    b.setAttribute('aria-pressed', activo);
  });
  dibujarSubfiltros();
  dibujarCatalogo();
  datosEstructurados();
}).catch(error => {
  console.error(error);
  cuadricula.textContent = 'No pudimos cargar el catálogo. Recarga la página en unos segundos.';
});
