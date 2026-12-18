# TecnoPC

Tienda de computación: sitio estático (HTML, CSS y JavaScript sin framework) con un pequeño backend en funciones serverless para pedidos y pagos.

## Estructura

| Carpeta / archivo | Qué hace |
|---|---|
| `*.html` | Páginas: inicio, tienda, ofertas, nosotros, contacto, carrito, configurador, pago-simulado, gracias y admin (`producto.html` solo redirige las direcciones antiguas) |
| `productos/` | Una página HTML por producto, **generada**: no se edita a mano. Tras cambiar `data/productos.json`, ejecuta `npm run productos` (también actualiza el sitemap) |
| `scripts/` | `generar-productos.mjs`, el generador de las páginas de producto |
| `data/` | Catálogo (`productos.json`) y componentes del configurador (`componentes.json`): **única fuente de datos**, la usan la web y el servidor |
| `js/` | Módulos del navegador. `plantilla.js` monta cabecera, pie y carrito en todas las páginas |
| `api/` | Backend (funciones serverless de Vercel). `api/_lib/` guarda la lógica común: base de datos, pedidos, validación |
| `dev-server.js` | Servidor local que sirve la web y ejecuta `api/` |

## Probar en local

```
npm install
npm run dev        # http://localhost:3000
```

Los pedidos se guardan en una base de datos Postgres **local** (carpeta `.datos-local/`, creada sola y fuera de git). Sin configurar nada, el pago usa una **pasarela simulada** (`/pago-simulado.html`): la tarjeta `4242 4242 4242 4242` paga y `4000 0000 0000 0002` se rechaza.

## Base de datos de pedidos

Los pedidos se guardan en la tabla `pedidos` de Postgres (se crea sola la primera vez). Estado `pendiente` al crearse y `pagado` cuando se confirma el pago. Desde `/admin.html` se puede pasar a `enviado`, `entregado` o `cancelado` (las transiciones permitidas están en `js/estados.js`).

**Límite de peticiones:** `api/_lib/limites.js` cuenta las peticiones por visitante (solo guarda un hash de la IP) en la tabla `limites`: 6 pedidos y 15 intentos de pago cada 10 minutos, y las claves de administrador erróneas se bloquean tras 8 intentos en 15 minutos.

**En Vercel hace falta conectar una base de datos** (sin ella el pago responde 503):
1. Vercel > tu proyecto > **Storage** > crear una base **Neon (Postgres)** y conectarla al proyecto. Es gratis y añade sola la variable `DATABASE_URL`.
2. Define `ADMIN_TOKEN` (una clave larga y aleatoria) para usar el panel `/admin.html`, que lista los pedidos.
3. Vuelve a desplegar.

## Cómo funciona el pago

1. El carrito envía a `POST /api/pedidos` solo **qué productos y cuántas unidades** (nunca precios) y los datos de envío.
2. El servidor recalcula el total con `data/*.json`, valida los datos, **guarda el pedido (pendiente)** y crea el pago.
3. El cliente paga en la pasarela y vuelve a `gracias.html`, que **consulta al servidor** (`GET /api/pedido`) el estado real del pedido.

## Activar Stripe (modo prueba)

1. Crea una cuenta en Stripe y copia la clave secreta de prueba (`sk_test_...`) del panel de desarrolladores. No hace falta añadir métodos de pago.
2. En Vercel: Project > Settings > Environment Variables, añade `STRIPE_SECRET_KEY` y vuelve a desplegar. (En local: `STRIPE_SECRET_KEY=sk_test_... npm run dev`.)
3. Paga con la tarjeta de prueba `4242 4242 4242 4242`, cualquier fecha futura y cualquier CVC.
4. Opcional, recomendado: en Stripe crea un webhook a `https://tu-dominio/api/stripe-webhook` con el evento `checkout.session.completed` y guarda su secreto en `STRIPE_WEBHOOK_SECRET`.

Con la clave `sk_live_...` se cobraría de verdad: úsala solo cuando la tienda esté lista y tengas una cuenta activada.

## Variables de entorno

| Variable | Para qué |
|---|---|
| `STRIPE_SECRET_KEY` | Activa Stripe. Sin ella se usa la pasarela simulada |
| `STRIPE_WEBHOOK_SECRET` | Verifica los avisos de Stripe en `/api/stripe-webhook` |
| `DATABASE_URL` | Base de datos Postgres (Neon). La añade Vercel al conectar Storage |
| `ADMIN_TOKEN` | Clave del panel `/admin.html` (si no se define, el panel queda desactivado) |
| `RESEND_API_KEY` | Clave de [Resend](https://resend.com) para enviar correos (si falta, no se envían y la tienda sigue igual) |
| `CORREO_DE` | Remitente, p. ej. `TecnoPC <pedidos@tudominio.com>` (dominio verificado en Resend) |
| `CORREO_AVISOS` | (Opcional) tu correo: recibe copia oculta de cada pago confirmado |
| `PEDIDOS_SECRET` | Firma los enlaces de la pasarela simulada (pon una cadena larga y aleatoria en producción) |

## Correos

`api/_lib/correo.js` envía por la API de Resend: confirmación al cliente cuando se confirma el pago (solo la primera vez) y aviso de "va en camino" cuando pasas el pedido a `enviado` desde el panel. Un fallo del correo nunca rompe un pago. Sin dominio propio verificado en Resend, el remitente `onboarding@resend.dev` solo puede escribir al correo con el que creaste la cuenta de Resend.

## Pendiente para una tienda real

- Descontar inventario al vender.
- Revisar legalidad (términos, devoluciones, impuestos).
