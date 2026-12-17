// Reglas de envío: las usan el navegador (carrito) y el servidor (api/), así nunca se desincronizan.
export const ENVIO_GRATIS_DESDE = 100; // coincide con la barra de ofertas
export const COSTO_ENVIO = 9;
export const calcularEnvio = subtotal => (subtotal === 0 || subtotal >= ENVIO_GRATIS_DESDE ? 0 : COSTO_ENVIO);
