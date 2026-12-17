// Cabecera, pie de página y carrito lateral: se escriben UNA sola vez aquí y se montan en todas las páginas.
// Para cambiar el menú o el pie, edita este archivo y el cambio llega a toda la web.
//
// Cada página solo declara dónde van:
//   <header class="header" id="site-header" data-actual="tienda"></header>   (data-actual = enlace del menú a resaltar)
//   <footer class="footer on-dark" id="site-footer"></footer>
//   <body data-sin-cajon>  (opcional: páginas sin carrito lateral, como carrito.html)

const MENU = [
  ['index.html', 'Inicio', 'inicio'],
  ['tienda.html', 'Tienda', 'tienda'],
  ['ofertas.html', 'Ofertas', 'ofertas'],
  ['configurador.html', 'Arma tu PC', 'configurador'],
  ['nosotros.html', 'Nosotros', 'nosotros']
];

const cabecera = actual => `
  <!-- Barra de ofertas: está dentro del header, así queda fija junto a él -->
  <div class="promo"><strong>Envío gratis</strong> en compras mayores a $100<span class="promo__extra"> · Garantía de 2 años</span></div>
  <div class="container header__inner">
    <a href="index.html" class="logo">Tecno<span>PC</span></a>
    <nav class="nav" id="menu" aria-label="Principal">
      ${MENU.map(([href, texto, clave]) => `<a href="${href}"${clave === actual ? ' aria-current="page"' : ''}>${texto}</a>`).join('\n      ')}
      <a href="contacto.html" class="btn btn--small"${actual === 'contacto' ? ' aria-current="page"' : ''}>Contacto</a>
    </nav>
    <div class="header__actions">
      <button class="cart-btn" id="cart-open">
        <svg class="cart-btn__icon" aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2.2l2.1 10.2a1.5 1.5 0 0 0 1.5 1.2h8.1a1.5 1.5 0 0 0 1.5-1.1L20 8H6.2"/><circle cx="9.5" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/></svg><span class="sr-only">Carrito:</span>
        <span class="cart-btn__count" id="cart-count">0</span>
      </button>
      <button class="nav-toggle" aria-label="Abrir menú" aria-expanded="false">☰</button>
    </div>
  </div>`;

const pie = `
  <div class="container">
    <div class="footer__grid">
      <div>
        <a href="index.html" class="logo">Tecno<span>PC</span></a>
        <p class="footer__about">Equipos, componentes y accesorios con garantía y asesoría real.</p>
      </div>
      <div>
        <h3>Tienda</h3>
        <ul>
          <li><a href="tienda.html">Todos los productos</a></li>
          <li><a href="ofertas.html">Ofertas</a></li>
          <li><a href="configurador.html">Arma tu PC</a></li>
          <li><a href="carrito.html">Carrito</a></li>
        </ul>
      </div>
      <div>
        <h3>Ayuda</h3>
        <ul>
          <li><a href="nosotros.html">Por qué elegirnos</a></li>
          <li><a href="nosotros.html#preguntas">Garantía y envíos</a></li>
          <li><a href="contacto.html">Contacto</a></li>
        </ul>
      </div>
    </div>
    <div class="footer__bottom">
      <span>© <span id="year"></span> TecnoPC. Todos los derechos reservados.</span>
      <span>Hecho con HTML, CSS y JavaScript</span>
    </div>
  </div>`;

const cajon = `
  <div class="overlay" id="overlay"></div>
  <aside class="cart" id="cart" aria-label="Carrito de compras">
    <div class="cart__header">
      <h2>Tu carrito</h2>
      <button class="cart__close" id="cart-close" aria-label="Cerrar carrito">✕</button>
    </div>
    <ul class="cart__items" id="cart-items"></ul>
    <p class="cart__empty" id="cart-empty">Tu carrito está vacío.</p>
    <div class="cart__footer">
      <div class="cart__total"><span>Total</span><strong id="cart-total">$0</strong></div>
      <a class="btn" id="cart-checkout" href="carrito.html" hidden>Ver carrito y finalizar</a>
    </div>
  </aside>`;

const botonArriba = '<button class="to-top" id="to-top" aria-label="Volver arriba">↑</button>';

const encabezado = document.getElementById('site-header');
if (encabezado) encabezado.innerHTML = cabecera(encabezado.dataset.actual);

const piePagina = document.getElementById('site-footer');
if (piePagina) piePagina.innerHTML = pie;

document.body.insertAdjacentHTML('beforeend', (document.body.hasAttribute('data-sin-cajon') ? '' : cajon) + botonArriba);
