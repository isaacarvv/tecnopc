// ===== Header: azul arriba, blanco al hacer scroll =====
const header = document.querySelector('.header');

function actualizarHeader() {
  header.classList.toggle('scrolled', window.scrollY > 10);
}

// Un solo manejador de scroll, limitado a un cálculo por fotograma y marcado como "pasivo"
// (así el navegador no espera a JavaScript para desplazar la página)
let esperandoFotograma = false;
let ultimoScroll = window.scrollY;
const botonArriba = document.getElementById('to-top');

function alHacerScroll() {
  esperandoFotograma = false;
  const y = window.scrollY;
  actualizarHeader();
  // El botón "volver arriba" solo aparece al subir (así no tapa el contenido mientras lees)
  botonArriba.classList.toggle('show', y > 400 && y < ultimoScroll);
  ultimoScroll = y;
}

window.addEventListener('scroll', () => {
  if (!esperandoFotograma) { esperandoFotograma = true; requestAnimationFrame(alHacerScroll); }
}, { passive: true });
requestAnimationFrame(alHacerScroll); // por si la página se recarga ya con scroll

// ===== Menú móvil =====
const toggle = document.querySelector('.nav-toggle');
const menu = document.getElementById('menu');

toggle.addEventListener('click', () => {
  const abierto = menu.classList.toggle('open');
  toggle.setAttribute('aria-expanded', abierto);
});

// Cierra el menú al pulsar un enlace
menu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  });
});

// ===== Carrito =====
const panel = document.getElementById('cart');
const overlay = document.getElementById('overlay');
const listaCarrito = document.getElementById('cart-items');
const carritoVacio = document.getElementById('cart-empty');
const totalEl = document.getElementById('cart-total');
const contador = document.getElementById('cart-count');
const nota = document.getElementById('cart-note');

// El carrito es un arreglo de objetos: { id, nombre, precio, emoji, cantidad }
let carrito = [];
try {
  carrito = JSON.parse(localStorage.getItem('carrito')) || [];
} catch (e) {
  carrito = [];
}

const dinero = n => '$' + n.toLocaleString('en-US');

function guardar() {
  try { localStorage.setItem('carrito', JSON.stringify(carrito)); } catch (e) { /* sin almacenamiento */ }
}

function abrirCarrito() {
  panel.classList.add('open');
  overlay.classList.add('open');
  document.body.classList.add('no-scroll');
}

function cerrarCarrito() {
  panel.classList.remove('open');
  overlay.classList.remove('open');
  document.body.classList.remove('no-scroll');
}

function crearBoton(texto, etiqueta, clase, alHacerClic) {
  const b = document.createElement('button');
  b.textContent = texto;
  b.setAttribute('aria-label', etiqueta);
  if (clase) b.className = clase;
  b.addEventListener('click', alHacerClic);
  return b;
}

function cambiarCantidad(id, delta) {
  const item = carrito.find(p => p.id === id);
  if (!item) return;
  item.cantidad += delta;
  if (item.cantidad <= 0) carrito = carrito.filter(p => p.id !== id);
  dibujarCarrito();
}

function dibujarCarrito() {
  listaCarrito.textContent = '';

  carrito.forEach(item => {
    const li = document.createElement('li');
    li.className = 'cart-item';

    const emoji = document.createElement('div');
    emoji.className = 'cart-item__emoji';
    const foto = document.createElement('img');
    foto.src = 'img/products/' + item.id + '.svg';
    foto.alt = '';
    foto.width = 56; foto.height = 42;
    // si la imagen no existe, vuelve al emoji guardado
    foto.addEventListener('error', () => { foto.remove(); emoji.textContent = item.emoji; });
    emoji.append(foto);

    const info = document.createElement('div');
    const nombre = document.createElement('div');
    nombre.className = 'cart-item__name';
    nombre.textContent = item.nombre;
    const controles = document.createElement('div');
    controles.className = 'cart-item__controls';
    const cant = document.createElement('span');
    cant.textContent = item.cantidad;
    controles.append(
      crearBoton('−', 'Quitar una unidad', '', () => cambiarCantidad(item.id, -1)),
      cant,
      crearBoton('+', 'Añadir una unidad', '', () => cambiarCantidad(item.id, 1))
    );
    info.append(nombre, controles);

    const derecha = document.createElement('div');
    const precio = document.createElement('div');
    precio.className = 'cart-item__price';
    precio.textContent = dinero(item.precio * item.cantidad);
    derecha.append(
      precio,
      crearBoton('🗑', 'Eliminar producto', 'cart-item__remove', () => cambiarCantidad(item.id, -item.cantidad))
    );

    li.append(emoji, info, derecha);
    listaCarrito.append(li);
  });

  const unidades = carrito.reduce((suma, p) => suma + p.cantidad, 0);
  const total = carrito.reduce((suma, p) => suma + p.precio * p.cantidad, 0);

  contador.textContent = unidades;
  totalEl.textContent = dinero(total);
  carritoVacio.hidden = carrito.length > 0;
  nota.textContent = '';
  guardar();
}

// Botones "Añadir": leen los data-* de la tarjeta y abren el carrito
document.querySelectorAll('.add-to-cart').forEach(boton => {
  boton.addEventListener('click', () => {
    const tarjeta = boton.closest('[data-id]'); // tarjeta de producto u oferta del día
    const id = tarjeta.dataset.id;
    const existente = carrito.find(p => p.id === id);

    if (existente) {
      existente.cantidad++;
    } else {
      carrito.push({
        id,
        nombre: tarjeta.dataset.name,
        precio: Number(tarjeta.dataset.price),
        emoji: tarjeta.dataset.emoji,
        cantidad: 1
      });
    }
    dibujarCarrito();
    abrirCarrito();
  });
});

document.getElementById('cart-open').addEventListener('click', abrirCarrito);
document.getElementById('cart-close').addEventListener('click', cerrarCarrito);
overlay.addEventListener('click', cerrarCarrito);
document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarCarrito(); });

document.getElementById('checkout').addEventListener('click', () => {
  nota.textContent = carrito.length
    ? 'Esto es una demo: el pago se conectará más adelante.'
    : 'Añade algún producto primero.';
});

dibujarCarrito(); // pinta el carrito guardado al cargar la página

// ===== Validación del formulario =====
const form = document.getElementById('contact-form');
const mensaje = document.getElementById('form-msg');

// (producto.html no tiene formulario, por eso el "if")
if (form) form.addEventListener('submit', evento => {
  evento.preventDefault(); // evita que la página se recargue

  let valido = true;
  form.querySelectorAll('input, textarea').forEach(campo => {
    const vacio = campo.value.trim() === '';
    const correoMal = campo.type === 'email' && !/^\S+@\S+\.\S+$/.test(campo.value);
    const error = vacio || correoMal;
    campo.classList.toggle('invalid', error);
    if (error) valido = false;
  });

  if (valido) {
    // Aquí más adelante conectaremos un backend para enviar el correo
    mensaje.textContent = '¡Gracias! Te responderemos pronto.';
    mensaje.className = 'form__msg ok';
    form.reset();
  } else {
    mensaje.textContent = 'Revisa los campos marcados en rojo.';
    mensaje.className = 'form__msg error';
  }
});

// ===== Botón volver arriba =====
botonArriba.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ===== Aparición suave al hacer scroll =====
const elementos = document.querySelectorAll(
  '.section__head, .filters, .grid > *, .contact > *, .cta-band, .deal'
);

if ('IntersectionObserver' in window) {
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach(entrada => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add('is-visible');
        observador.unobserve(entrada.target); // solo anima la primera vez
      }
    });
  }, { threshold: 0.15 });

  elementos.forEach((el, i) => {
    el.classList.add('reveal');
    // Retraso escalonado para las tarjetas de una misma fila
    if (el.parentElement.classList.contains('grid')) {
      const posicion = Array.from(el.parentElement.children).indexOf(el);
      el.style.setProperty('--delay', (posicion * 0.12) + 's');
    }
    observador.observe(el);
  });
}

// ===== Filtro de productos por categoría =====
const botonesFiltro = document.querySelectorAll('.filter');
const tarjetasProducto = document.querySelectorAll('#productos .product');

function filtrar(categoria) {
  botonesFiltro.forEach(b => {
    const activo = b.dataset.filter === categoria;
    b.classList.toggle('is-active', activo);
    b.setAttribute('aria-pressed', activo);
  });
  tarjetasProducto.forEach(t => {
    // el atributo "hidden" oculta la tarjeta sin borrarla
    t.hidden = !(categoria === 'all' || t.dataset.category === categoria);
  });
}

botonesFiltro.forEach(b => b.addEventListener('click', () => filtrar(b.dataset.filter)));

// Las tarjetas de categoría también activan el filtro
document.querySelectorAll('[data-filter-link]').forEach(enlace => {
  enlace.addEventListener('click', () => filtrar(enlace.dataset.filterLink));
});

// ===== Cuenta regresiva de la oferta del día (hasta la medianoche) =====
const cdH = document.getElementById('cd-h');
const cdM = document.getElementById('cd-m');
const cdS = document.getElementById('cd-s');
const dos = n => String(n).padStart(2, '0');

function actualizarCuenta() {
  const ahora = new Date();
  const fin = new Date(ahora);
  fin.setHours(24, 0, 0, 0); // próxima medianoche
  const seg = Math.floor((fin - ahora) / 1000);
  cdH.textContent = dos(Math.floor(seg / 3600));
  cdM.textContent = dos(Math.floor((seg % 3600) / 60));
  cdS.textContent = dos(seg % 60);
}

if (cdH) {
  actualizarCuenta();
  setInterval(actualizarCuenta, 1000);
}

// ===== Enlaces a la página de detalle (solo en index.html) =====
document.querySelectorAll('#productos .product').forEach(tarjeta => {
  const url = 'producto.html?id=' + encodeURIComponent(tarjeta.dataset.id);
  const titulo = tarjeta.querySelector('h3');
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.className = 'product__link';
  enlace.textContent = titulo.textContent;
  titulo.textContent = '';
  titulo.append(enlace);
  // La imagen también lleva al detalle
  const imagen = tarjeta.querySelector('.product__img');
  imagen.addEventListener('click', () => { window.location.href = url; });
  imagen.style.cursor = 'pointer';
});

// ===== Año actual en el footer =====
document.getElementById('year').textContent = new Date().getFullYear();
