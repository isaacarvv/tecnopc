// Portada: producto destacado del hero, oferta del día y unos pocos productos de muestra.
import './layout.js';
import { cargarProductos, crearTarjeta } from './catalogo.js';
import { revelar } from './reveal.js';
import { dibujarOferta, iniciarCuenta } from './oferta.js';

const cuadricula = document.getElementById('home-grid');

iniciarCuenta();
cargarProductos().then(productos => {
  const destacado = productos.find(x => x.destacado);
  const cont = document.getElementById('hero-featured');
  if (destacado && cont) {
    const tarjeta = crearTarjeta(destacado, { titulo: 'h2', carga: 'eager' });
    tarjeta.classList.add('product--featured');
    cont.replaceChildren(tarjeta);
  }
  dibujarOferta(productos);
  const muestra = productos.filter(p => p.inicio);
  cuadricula.replaceChildren(...muestra.map(p => crearTarjeta(p)));
  Array.from(cuadricula.children).forEach((t, i) => revelar(t, i * 0.1));
  const total = document.getElementById('total-productos');
  if (total) total.textContent = productos.length;
}).catch(error => {
  console.error(error);
  cuadricula.textContent = 'No pudimos cargar los productos. Recarga la página en unos segundos.';
});
