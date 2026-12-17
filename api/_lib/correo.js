// Envío de correos con Resend (https://resend.com) mediante su API HTTP: no necesita ninguna librería.
// Variables de entorno:
//   RESEND_API_KEY  clave de Resend. Si falta, los correos simplemente no se envían (la tienda sigue funcionando).
//   CORREO_DE       remitente, p. ej. "TecnoPC <pedidos@tudominio.com>" (el dominio debe estar verificado en Resend).
//                   Sin definirla se usa onboarding@resend.dev, que solo puede enviar al correo dueño de la cuenta de Resend.
//   CORREO_AVISOS   (opcional) tu correo: recibe copia oculta de cada confirmación de pago, como aviso de venta nueva.
const URL_RESEND = process.env.RESEND_URL || 'https://api.resend.com/emails';

const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const usd = n => '$' + Number(n).toLocaleString('en-US');

// Envía un correo. Nunca lanza error: un fallo del correo no debe romper un pago ni un cambio de estado.
export async function enviarCorreo({ a, asunto, html, texto, copia }) {
  const clave = process.env.RESEND_API_KEY;
  if (!clave) { console.log(JSON.stringify({ evento: 'correo_omitido', motivo: 'sin RESEND_API_KEY', asunto })); return false; }
  try {
    const r = await fetch(URL_RESEND, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + clave, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.CORREO_DE || 'TecnoPC <onboarding@resend.dev>', to: [a], bcc: copia ? [copia] : undefined, subject: asunto, html, text: texto }),
      signal: AbortSignal.timeout(6000)
    });
    if (!r.ok) { console.warn(JSON.stringify({ evento: 'correo_fallido', estado: r.status, detalle: (await r.text()).slice(0, 200) })); return false; }
    return true;
  } catch (e) {
    console.warn(JSON.stringify({ evento: 'correo_fallido', detalle: String(e.message || e) }));
    return false;
  }
}

function plantilla(titulo, intro, pedido) {
  const filas = pedido.lineas.map(l =>
    `<tr><td style="padding:6px 0">${l.cantidad} × ${esc(l.nombre)}</td><td style="padding:6px 0;text-align:right">${usd(l.precio * l.cantidad)}</td></tr>`).join('');
  return `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#222">
  <h1 style="font-size:22px">${esc(titulo)}</h1>
  <p>${intro}</p>
  <p style="margin:0"><strong>Pedido ${esc(pedido.numero)}</strong></p>
  <table style="width:100%;border-collapse:collapse;margin:8px 0">${filas}
    <tr><td style="padding:6px 0;border-top:1px solid #ddd">Envío</td><td style="padding:6px 0;border-top:1px solid #ddd;text-align:right">${pedido.envio ? usd(pedido.envio) : 'Gratis'}</td></tr>
    <tr><td style="padding:6px 0"><strong>Total</strong></td><td style="padding:6px 0;text-align:right"><strong>${usd(pedido.total)}</strong></td></tr>
  </table>
  <p>Enviaremos a: ${esc(pedido.direccion)}, ${esc(pedido.ciudad)}</p>
  <p style="color:#777;font-size:12px">TecnoPC · Si no hiciste este pedido, ignora este correo.</p></div>`;
}

const resumen = p => p.lineas.map(l => `${l.cantidad} x ${l.nombre}`).join(', ') + ` — Total ${usd(p.total)}`;

export function correoPagoRecibido(pedido) {
  const prueba = pedido.proveedor === 'simulado' ? ' (compra de prueba, no se cobró nada)' : '';
  return enviarCorreo({
    a: pedido.correo, copia: process.env.CORREO_AVISOS,
    asunto: `Recibimos tu pago · Pedido ${pedido.numero}`,
    html: plantilla('¡Gracias por tu compra!', `Hola ${esc(pedido.nombre)}, recibimos tu pago${prueba}. Te avisaremos cuando salga tu pedido.`, pedido),
    texto: `Hola ${pedido.nombre}, recibimos tu pago${prueba}. Pedido ${pedido.numero}: ${resumen(pedido)}. Te avisaremos cuando salga.`
  });
}

export function correoPedidoEnviado(pedido) {
  return enviarCorreo({
    a: pedido.correo,
    asunto: `Tu pedido ${pedido.numero} va en camino`,
    html: plantilla('Tu pedido va en camino', `Hola ${esc(pedido.nombre)}, ya despachamos tu pedido.`, pedido),
    texto: `Hola ${pedido.nombre}, ya despachamos tu pedido ${pedido.numero}: ${resumen(pedido)}.`
  });
}
