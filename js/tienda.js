// Página principal: dibuja el producto destacado, la oferta del día y el catálogo.
import './layout.js';
import { usd, normalizar, crear } from './util.js';
import { cargarProductos, crearTarjeta, rutaImagen, urlProducto, NOMBRES_CATEGORIA, GRUPOS, grupoDe } from './catalogo.js';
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

// ---------- Producto destacado del hero ----------
function dibujarDestacado() {
  const p = productos.find(x => x.destacado);
  const cont = document.getElementById('hero-featured');
  if (!p || !cont) return;
  const tarjeta = crearTarjeta(p, { titulo: 'h2', carga: 'eager' });
  tarjeta.classList.add('product--featured');
  cont.replaceChildren(tarjeta);
}

// ---------- Oferta del día ----------
function dibujarOferta() {
  const p = productos.find(x => x.oferta);
  const oferta = document.getElementById('deal');
  if (!p || !oferta) return;
  oferta.dataset.id = p.id;
  document.getElementById('deal-img').src = rutaImagen(p.id);
  document.getElementById('deal-title').textContent = p.oferta.titulo;
  document.getElementById('deal-text').textContent = p.oferta.texto;
  document.getElementById('deal-price').textContent = usd(p.precio);
  document.getElementById('deal-was').textContent = usd(p.anterior);
  document.getElementById('deal-off').textContent = '-' + Math.round((1 - p.precio / p.anterior) * 100) + '%';
  oferta.hidden = false;
}

// Cuenta regresiva hasta la medianoche (demo: en una tienda real usaría la fecha real de fin)
function iniciarCuenta() {
  const h = document.getElementById('cd-h'), m = document.getElementById('cd-m'), s = document.getElementById('cd-s');
  if (!h) return;
  const dos = n => String(n).padStart(2, '0');
  function actualizar() {
    const ahora = new Date();
    const fin = new Date(ahora);
    fin.setHours(24, 0, 0, 0);
    const seg = Math.floor((fin - ahora) / 1000);
    h.textContent = dos(Math.floor(seg / 3600));
    m.textContent = dos(Math.floor((seg % 3600) / 60));
    s.textContent = dos(seg % 60);
  }
  actualizar();
  setInterval(actualizar, 1000);
}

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
}

botonesGrupo.forEach(b => b.addEventListener('click', () => elegir(b.dataset.group)));
// Las tarjetas de categoría también activan el filtro
document.querySelectorAll('[data-filter-link]').forEach(a => a.addEventListener('click', () => {
  const g = grupoDe(a.dataset.filterLink);
  if (g) elegir(g.id, a.dataset.filterLink);
}));

let temporizador;
campoBusqueda.addEventListener('input', () => {
  clearTimeout(temporizador);
  temporizador = setTimeout(() => { texto = campoBusqueda.value; dibujarCatalogo(); }, 150);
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

iniciarCuenta();
cargarProductos().then(datos => {
  productos = datos;
  dibujarDestacado();
  dibujarOferta();
  dibujarCatalogo();
  datosEstructurados();
}).catch(error => {
  console.error(error);
  cuadricula.textContent = 'No pudimos cargar el catálogo. Recarga la página en unos segundos.';
});

// Formulario de contacto (por ahora solo valida; más adelante se conectará a un servicio de envío)
const form = document.getElementById('contact-form');
const mensaje = document.getElementById('form-msg');
if (form) form.addEventListener('submit', evento => {
  evento.preventDefault();
  let valido = true;
  form.querySelectorAll('input, textarea').forEach(campo => {
    const vacio = campo.value.trim() === '';
    const correoMal = campo.type === 'email' && !/^\S+@\S+\.\S+$/.test(campo.value);
    campo.classList.toggle('invalid', vacio || correoMal);
    if (vacio || correoMal) valido = false;
  });
  mensaje.textContent = valido ? '¡Gracias! Te responderemos pronto.' : 'Revisa los campos marcados en rojo.';
  mensaje.className = 'form__msg ' + (valido ? 'ok' : 'error');
  if (valido) form.reset();
});
