// Página de ofertas: oferta del día + todos los productos rebajados.
import './layout.js';
import { cargarProductos, crearTarjeta } from './catalogo.js';
import { revelar } from './reveal.js';
import { dibujarOferta, iniciarCuenta } from './oferta.js';

const cuadricula = document.getElementById('offers-grid');
const descuento = p => 1 - p.precio / p.anterior;

iniciarCuenta();
cargarProductos().then(productos => {
  dibujarOferta(productos);
  const rebajados = productos.filter(p => p.anterior).sort((a, b) => descuento(b) - descuento(a));
  cuadricula.replaceChildren(...rebajados.map(p => crearTarjeta(p)));
  Array.from(cuadricula.children).forEach((t, i) => revelar(t, i % 4 * 0.1));
  document.getElementById('results').textContent = rebajados.length + ' productos rebajados, de mayor a menor descuento';
}).catch(error => {
  console.error(error);
  cuadricula.textContent = 'No pudimos cargar las ofertas. Recarga la página en unos segundos.';
});
