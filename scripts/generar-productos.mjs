// Genera una página HTML por producto en productos/<id>.html a partir de data/productos.json y actualiza el sitemap.
// Así Google y las vistas previas al compartir ven el contenido sin ejecutar JavaScript.
// Uso:  npm run productos      (vuelve a ejecutarlo cada vez que cambies data/productos.json)
import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';

const SITIO = 'https://tecnopc.vercel.app/';
const HOY = new Date().toISOString().slice(0, 10);
const NOMBRES_CATEGORIA = {
  laptops: 'Laptops', pcs: 'PCs', procesadores: 'Procesadores', graficas: 'Tarjetas gráficas', memoria: 'Memoria RAM',
  m2: 'SSD M.2 NVMe', ssd: 'SSD y discos', monitores: 'Monitores', perifericos: 'Periféricos'
};
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const usd = n => '$' + n.toLocaleString('en-US');

const productos = JSON.parse(readFileSync('data/productos.json', 'utf8'));

function pagina(p) {
  const titulo = p.nombre + ' | TecnoPC';
  const url = `${SITIO}productos/${p.id}.html`;
  const descripcion = p.descripcion + ' Garantía de 2 años y envío en 24–48 h.';
  const categoria = NOMBRES_CATEGORIA[p.categoria];
  const datos = {
    '@context': 'https://schema.org', '@type': 'Product',
    name: p.nombre, description: p.descripcion, category: categoria, image: SITIO + 'img/og.jpg',
    brand: { '@type': 'Brand', name: 'TecnoPC' },
    offers: { '@type': 'Offer', url, priceCurrency: 'USD', price: String(p.precio), availability: 'https://schema.org/InStock' }
  };
  const chipEtiqueta = p.etiqueta ? `<span class="chip ${p.etiqueta.startsWith('-') ? 'chip--sale' : 'chip--violet'}">${esc(p.etiqueta)}</span>` : '';
  const precio = (p.anterior ? `<s class="price-was">${usd(p.anterior)}</s>` : '') + `<span class="price">${usd(p.precio)}</span>`;
  const specs = p.specs.map(s => `<li><span>${esc(s.nombre)}</span><strong>${esc(s.valor)}</strong></li>`).join('');

  return `<!DOCTYPE html>
<html lang="es" data-theme="dark">
<head>
  <meta charset="UTF-8">
  <!-- Generado por scripts/generar-productos.mjs: no lo edites a mano -->
  <base href="../">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(titulo)}</title>
  <meta name="description" content="${esc(descripcion)}">
  <link rel="canonical" href="${url}">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <meta name="theme-color" content="#0b0f19">
  <meta property="og:type" content="product">
  <meta property="og:site_name" content="TecnoPC">
  <meta property="og:locale" content="es_ES">
  <meta property="og:title" content="${esc(titulo)}">
  <meta property="og:description" content="${esc(descripcion)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITIO}img/og.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;700&display=swap" onload="this.onload=null;this.rel='stylesheet'">
  <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;700&display=swap"></noscript>
  <link rel="stylesheet" href="css/styles.css">
  <script type="application/ld+json">${JSON.stringify(datos).replace(/</g, '\\u003c')}</script>
</head>
<body data-producto="${esc(p.id)}">

  <header class="header" id="site-header" data-actual="tienda"></header>

  <main id="detalle">
    <section class="section">
      <div class="container">
        <nav class="breadcrumb" aria-label="Ruta de navegación"><a href="index.html">Inicio</a> / <a href="tienda.html?categoria=${p.categoria}">${esc(categoria)}</a> / <span>${esc(p.nombre)}</span></nav>
        <div class="detail">
          <div class="detail__img card"><img src="img/products/${esc(p.id)}.svg" alt="${esc(p.nombre)}" width="240" height="180"></div>
          <div class="detail__info" data-id="${esc(p.id)}">
            <div class="product__top"><span class="eyebrow">${esc(categoria)}</span>${chipEtiqueta}<span class="chip chip--stock">En stock</span></div>
            <h1>${esc(p.nombre)}</h1>
            <div class="detail__price">${precio}</div>
            <p class="detail__desc">${esc(p.descripcion)}</p>
            <ul class="specs">${specs}</ul>
            <div class="detail__actions"><button class="btn add-to-cart" type="button">Añadir al carrito</button><a class="btn btn--ghost" href="tienda.html">← Seguir comprando</a></div>
            <ul class="detail__perks"><li>✓ Garantía de 2 años</li><li>✓ Envío en 24–48 h</li><li>✓ Asesoría personalizada</li></ul>
          </div>
        </div>
      </div>
    </section>
    <!-- Aquí js/producto.js añade los productos relacionados -->
    <div id="relacionados"></div>
  </main>

  <footer class="footer on-dark" id="site-footer"></footer>

  <script type="module" src="js/producto.js"></script>
</body>
</html>
`;
}

mkdirSync('productos', { recursive: true });
for (const f of readdirSync('productos')) if (f.endsWith('.html')) unlinkSync('productos/' + f); // borra los de productos que ya no existen
for (const p of productos) writeFileSync(`productos/${p.id}.html`, pagina(p));

// Sitemap: se sustituyen las entradas de producto por las nuevas páginas
let sitemap = readFileSync('sitemap.xml', 'utf8').replace(/\s*<url><loc>[^<]*\/producto[^<]*<\/loc>.*?<\/url>/g, '');
const nuevas = productos.map(p => `  <url><loc>${SITIO}productos/${p.id}.html</loc><lastmod>${HOY}</lastmod><priority>0.7</priority></url>`).join('\n');
sitemap = sitemap.replace('</urlset>', nuevas + '\n</urlset>');
writeFileSync('sitemap.xml', sitemap);
console.log(`${productos.length} páginas en productos/ y sitemap actualizado.`);
