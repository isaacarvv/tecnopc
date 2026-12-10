// Aparición suave al hacer scroll. JS añade .reveal; al entrar en pantalla añade .is-visible.
let observador;

function crearObservador() {
  return new IntersectionObserver(entradas => {
    entradas.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); observador.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
}

// Anima un elemento concreto (también sirve para elementos creados después, como las tarjetas)
export function revelar(el, retraso = 0) {
  if (!('IntersectionObserver' in window)) return; // sin soporte: queda visible y sin animación
  observador ??= crearObservador();
  el.classList.add('reveal');
  el.style.setProperty('--delay', retraso + 's');
  observador.observe(el);
}

// Anima todos los elementos que coincidan con el selector, escalonando los de una misma cuadrícula
export function iniciarReveal(selector) {
  document.querySelectorAll(selector).forEach(el => {
    const hermanos = Array.from(el.parentElement.children);
    const enGrid = el.parentElement.classList.contains('grid');
    revelar(el, enGrid ? hermanos.indexOf(el) * 0.12 : 0);
  });
}
