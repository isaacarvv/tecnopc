// Configurador "Arma tu PC": eliges procesador, RAM y disco y el precio se suma solo.
import './layout.js';
import { crear, usd } from './util.js';
import { agregarItem, abrirCarrito } from './carrito.js';
import { rutaImagen } from './catalogo.js';

const contenedorPasos = document.getElementById('builder-steps');
const listaResumen = document.getElementById('sum-list');
const totalEl = document.getElementById('sum-total');
const barraTotal = document.getElementById('bar-total');
const medidor = document.getElementById('meter-fill');
const medidorTexto = document.getElementById('meter-text');
const botones = document.querySelectorAll('.add-build');

let datos;
const elegido = {}; // { cpu: 'r5-7600', ram: '32gb', disco: '1tb' }

const opcionDe = (paso, id) => paso.opciones.find(o => o.id === id);

// ---------- Pasos con opciones (botones de radio: se manejan también con el teclado) ----------
function dibujarPasos() {
  contenedorPasos.replaceChildren(...datos.pasos.map((paso, n) => {
    const campo = crear('fieldset', 'step');
    const leyenda = crear('legend');
    leyenda.append(crear('span', '', 'Paso ' + (n + 1)), paso.titulo);
    const opciones = crear('div', 'options');

    paso.opciones.forEach(o => {
      const etiqueta = crear('label', 'option');
      const radio = document.createElement('input');
      radio.type = 'radio'; radio.name = paso.id; radio.value = o.id;
      radio.checked = o.id === elegido[paso.id];
      radio.addEventListener('change', () => { elegido[paso.id] = o.id; actualizar(); });
      const cuerpo = crear('span', 'option__body');
      cuerpo.append(crear('span', 'option__name', o.nombre), crear('span', 'option__detail', o.detalle), crear('span', 'option__price', '+ ' + usd(o.precio)));
      etiqueta.append(radio, cuerpo);
      opciones.append(etiqueta);
    });

    campo.append(leyenda, opciones);
    return campo;
  }));
}

// ---------- Cálculos ----------
function calcular() {
  let total = datos.base.precio;
  let puntos = 0;
  const partes = datos.pasos.map(paso => {
    const o = opcionDe(paso, elegido[paso.id]);
    total += o.precio;
    puntos += o.puntos * datos.pesos[paso.id];
    return { paso, o };
  });
  return { partes, total, puntos: Math.round(puntos) };
}

// Anima el número del total (suma "sola" en pantalla)
let mostrado = 0, animacion;
function animarTotal(destino) {
  cancelAnimationFrame(animacion);
  const inicio = mostrado, t0 = performance.now(), duracion = 350;
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function paso(t) {
    const k = reducido ? 1 : Math.min((t - t0) / duracion, 1);
    mostrado = Math.round(inicio + (destino - inicio) * k);
    totalEl.textContent = barraTotal.textContent = usd(mostrado);
    if (k < 1) animacion = requestAnimationFrame(paso);
  }
  animacion = requestAnimationFrame(paso);
}

function actualizar() {
  const { partes, total, puntos } = calcular();

  const filas = [];
  const base = crear('li');
  base.append(crear('span', '', datos.base.nombre), crear('strong', '', usd(datos.base.precio)));
  filas.push(base);
  partes.forEach(({ paso, o }) => {
    const li = crear('li');
    const texto = crear('span');
    texto.append(crear('small', '', paso.titulo), document.createTextNode(o.nombre));
    li.append(texto, crear('strong', '', usd(o.precio)));
    filas.push(li);
  });
  listaResumen.replaceChildren(...filas);

  animarTotal(total);
  medidor.style.width = puntos + '%';
  medidorTexto.textContent = puntos + ' / 100';
  const nivel = puntos >= 85 ? 'Nivel entusiasta' : puntos >= 65 ? 'Nivel alto' : 'Nivel medio';
  document.getElementById('meter-level').textContent = nivel;
}

// ---------- Añadir al carrito ----------
function descripcionCorta(partes) {
  return partes.map(({ o }) => o.nombre.replace(/^(AMD|Intel) /, '').replace(' DDR5', '').replace(' NVMe', '')).join(' · ');
}

botones.forEach(b => b.addEventListener('click', () => {
  const { partes, total } = calcular();
  const id = 'pc-custom-' + partes.map(({ o }) => o.id).join('-');
  agregarItem({ id, nombre: 'PC a medida · ' + descripcionCorta(partes), precio: total, imagen: rutaImagen('pc-gamer') });
  const aviso = document.getElementById('build-note');
  aviso.textContent = 'Añadido al carrito. Puedes seguir ajustando y añadir otra configuración.';
  abrirCarrito();
}));

fetch('data/componentes.json')
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(d => {
    datos = d;
    d.pasos.forEach(p => { elegido[p.id] = p.porDefecto; });
    dibujarPasos();
    actualizar();
  })
  .catch(error => { console.error(error); contenedorPasos.textContent = 'No pudimos cargar los componentes. Recarga la página en unos segundos.'; });
