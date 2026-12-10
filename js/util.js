// Utilidades pequeñas que usan varias páginas.

// Formatea un número como precio en dólares: 1299 -> "$1,299"
export const usd = n => '$' + n.toLocaleString('en-US');

// Crea un elemento con clase y texto opcionales (textContent evita inyectar HTML por error)
export function crear(etiqueta, clase, texto) {
  const e = document.createElement(etiqueta);
  if (clase) e.className = clase;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

// Quita tildes y pasa a minúsculas, para que "teclado" encuentre "Teclado" y "gráfica" encuentre "grafica"
export const normalizar = texto => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
