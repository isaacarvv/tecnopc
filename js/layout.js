// Comportamiento común a todas las páginas: header, menú móvil, "volver arriba", año del footer.
// Lo primero es montar la cabecera, el pie y el carrito (plantilla.js), porque el resto los usa.
import './plantilla.js';
import { iniciarReveal } from './reveal.js';
import { initCarrito } from './carrito.js';

const header = document.querySelector('.header');
const botonArriba = document.getElementById('to-top');
const toggle = document.querySelector('.nav-toggle');
const menu = document.getElementById('menu');

// --- Scroll: un solo manejador, limitado a un cálculo por fotograma y "pasivo" ---
let esperando = false;
let ultimoScroll = window.scrollY;

function alHacerScroll() {
  esperando = false;
  const y = window.scrollY;
  header.classList.toggle('scrolled', y > 10);
  // El botón "volver arriba" solo aparece al subir (así no tapa el contenido mientras lees)
  botonArriba.classList.toggle('show', y > 400 && y < ultimoScroll);
  ultimoScroll = y;
}
window.addEventListener('scroll', () => {
  if (!esperando) { esperando = true; requestAnimationFrame(alHacerScroll); }
}, { passive: true });
requestAnimationFrame(alHacerScroll);

botonArriba.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// --- Menú móvil ---
toggle.addEventListener('click', () => {
  const abierto = menu.classList.toggle('open');
  toggle.setAttribute('aria-expanded', abierto);
});
menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  menu.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
}));

// --- Resto ---
document.getElementById('year').textContent = new Date().getFullYear();
initCarrito();
iniciarReveal('.section__head, .toolbar, .grid > *, .contact > *, .cta-band, .deal, .cart-page > *, .builder > *');
