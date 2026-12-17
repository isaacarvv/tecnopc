// Oferta del día y cuenta regresiva (se usan en la portada y en la página de ofertas).
import { usd } from './util.js';
import { rutaImagen } from './catalogo.js';

export function dibujarOferta(productos) {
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
export function iniciarCuenta() {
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
