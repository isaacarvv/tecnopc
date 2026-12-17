# TecnoPC

Tienda de computación: sitio estático (HTML, CSS y JavaScript sin framework) con un pequeño backend en funciones serverless para pedidos y pagos.

## Estructura

| Carpeta / archivo | Qué hace |
|---|---|
| `*.html` | Páginas: inicio, tienda, ofertas, nosotros, contacto, producto, carrito, configurador, pago-simulado y gracias |
| `data/` | Catálogo (`productos.json`) y componentes del configurador (`componentes.json`): **única fuente de datos**, la usan la web y el servidor |
| `js/` | Módulos del navegador. `plantilla.js` monta cabecera, pie y carrito en todas las páginas |
| `api/` | Backend (funciones serverless de Vercel) |
| `dev-server.js` | Servidor local que sirve la web y ejecuta `api/` |

## Probar en local

```
npm install
npm run dev        # http://localhost:3000
```

Sin configurar nada, el pago usa una **pasarela simulada** (`/pago-simulado.html`): la tarjeta `4242 4242 4242 4242` paga y `4000 0000 0000 0002` se rechaza.

## Cómo funciona el pago

1. El carrito envía a `POST /api/pedidos` solo **qué productos y cuántas unidades** (nunca precios) y los datos de envío.
2. El servidor recalcula el total con `data/*.json`, valida los datos y crea el pago.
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
| `PEDIDOS_SECRET` | Firma los enlaces de la pasarela simulada (pon una cadena larga y aleatoria en producción) |

## Pendiente para una tienda real

- Guardar los pedidos en una base de datos (hoy los pedidos pagados quedan en Stripe y en los registros de Vercel).
- Enviar correos de confirmación.
- Limitar peticiones por IP y revisar legalidad (términos, devoluciones, impuestos).
