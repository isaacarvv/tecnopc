// Envío de correos con Resend (https://resend.com) mediante su API HTTP: no necesita ninguna librería.
// Variables de entorno:
//   RESEND_API_KEY  clave de Resend. Si falta, los correos simplemente no se envían (la tienda sigue funcionando).
//   CORREO_DE       remitente, p. ej. "TecnoPC <pedidos@tudominio.com>" (el dominio debe estar verificado en Resend).
//                   Sin definirla se usa onboarding@resend.dev, que solo puede enviar al correo dueño de la cuenta de Resend.
//   CORREO_AVISOS   (opcional) tu correo: recibe copia oculta de cada confirmación de pago, como aviso de venta nueva.
const URL_RESEND = process.env.RESEND_URL || 'https://api.resend.com/emails';

const URL_TIENDA = process.env.URL_TIENDA || 'https://tecnopc.vercel.app';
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

const ORO = '#f3b987', ORO_TEXTO = '#a8641a', FONDO = '#f4f5f8', TARJETA = '#ffffff', BORDE = '#e3e6ee', TEXTO = '#1a1f2e', APAGADO = '#5d6679';
const FUENTE = "font-family:'Google Sans',Segoe UI,Roboto,Helvetica,Arial,sans-serif;";

// Barra de progreso del pedido: paso 1 = pago recibido, 2 = enviado.
function progreso(paso) {
  const pasos = ['Pago recibido', 'Enviado', 'Entregado'];
  const celdas = pasos.map((t, i) => {
    const hecho = i < paso, actual = i === paso - 1;
    return `<td align="center" width="33%" style="padding:0 4px">
      <div style="height:4px;border-radius:4px;background:${hecho ? ORO : BORDE}"></div>
      <div style="${FUENTE}font-size:12px;padding-top:8px;color:${actual ? ORO_TEXTO : hecho ? TEXTO : APAGADO};font-weight:${actual ? '700' : '400'}">${hecho ? '✓ ' : ''}${t}</div></td>`;
  }).join('');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0 4px"><tr>${celdas}</tr></table>`;
}

// Correo con estilo de la tienda (claro con acento dorado). Solo HTML de tablas y estilos en línea, que es lo que entienden Gmail y Outlook.
export function plantilla({ titulo, intro, pedido, paso, aviso }) {
  const filas = pedido.lineas.map(l => `
    <tr>
      <td style="${FUENTE}padding:14px 0;border-bottom:1px solid ${BORDE};color:${TEXTO};font-size:15px">${esc(l.nombre)}<br><span style="color:${APAGADO};font-size:13px">Cantidad: ${l.cantidad} · ${usd(l.precio)} c/u</span></td>
      <td align="right" style="${FUENTE}padding:14px 0;border-bottom:1px solid ${BORDE};color:${TEXTO};font-size:15px;white-space:nowrap">${usd(l.precio * l.cantidad)}</td>
    </tr>`).join('');
  const fila = (a, b, fuerte) => `<tr><td style="${FUENTE}padding:6px 0;color:${fuerte ? TEXTO : APAGADO};font-size:${fuerte ? 17 : 14}px;font-weight:${fuerte ? 700 : 400}">${a}</td><td align="right" style="${FUENTE}padding:6px 0;color:${fuerte ? ORO_TEXTO : TEXTO};font-size:${fuerte ? 20 : 14}px;font-weight:${fuerte ? 700 : 400}">${b}</td></tr>`;
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(titulo)}</title></head>
<body style="margin:0;padding:0;background:${FONDO}" bgcolor="${FONDO}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(titulo)} · Pedido ${esc(pedido.numero)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${FONDO}" style="background:${FONDO}"><tr><td align="center" style="padding:32px 12px">
  <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px">
    <tr><td style="${FUENTE}padding:0 4px 20px;font-size:22px;font-weight:700;color:${TEXTO};letter-spacing:.5px">Tecno<span style="color:${ORO_TEXTO}">PC</span></td></tr>
    <tr><td bgcolor="${TARJETA}" style="background:${TARJETA};border:1px solid ${BORDE};border-radius:20px;padding:36px 32px">
      <div style="${FUENTE}font-size:12px;letter-spacing:2px;text-transform:uppercase;color:${ORO_TEXTO};font-weight:700">Pedido ${esc(pedido.numero)}</div>
      <h1 style="${FUENTE}margin:10px 0 12px;font-size:28px;line-height:1.2;color:${TEXTO}">${esc(titulo)}</h1>
      <p style="${FUENTE}margin:0;font-size:15px;line-height:1.6;color:${APAGADO}">${intro}</p>
      ${progreso(paso)}
      ${aviso ? `<div style="${FUENTE}margin:20px 0 0;padding:12px 14px;border:1px dashed ${ORO};border-radius:12px;color:${ORO_TEXTO};font-size:13px">${aviso}</div>` : ''}
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:24px;border-top:1px solid ${BORDE}">${filas}</table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px">
        ${fila('Subtotal', usd(pedido.subtotal))}${fila('Envío', pedido.envio ? usd(pedido.envio) : 'Gratis')}${fila('Total', usd(pedido.total), true)}
      </table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:24px"><tr><td bgcolor="${FONDO}" style="background:${FONDO};border:1px solid ${BORDE};border-radius:14px;padding:16px 18px">
        <div style="${FUENTE}font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:${APAGADO}">Enviamos a</div>
        <div style="${FUENTE}margin-top:6px;font-size:15px;line-height:1.5;color:${TEXTO}">${esc(pedido.nombre)}<br>${esc(pedido.direccion)}, ${esc(pedido.ciudad)}</div>
      </td></tr></table>
      <table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px auto 0"><tr><td align="center" bgcolor="${ORO}" style="background:${ORO};border-radius:999px">
        <a href="${URL_TIENDA}" style="${FUENTE}display:inline-block;padding:14px 32px;font-size:15px;font-weight:700;color:${TEXTO};text-decoration:none">Seguir comprando</a>
      </td></tr></table>
    </td></tr>
    <tr><td align="center" style="${FUENTE}padding:22px 12px 0;font-size:12px;line-height:1.6;color:${APAGADO}">TecnoPC · Tecnología para tu setup<br>Si no hiciste este pedido, ignora este mensaje.</td></tr>
  </table>
</td></tr></table></body></html>`;
}

const resumen = p => p.lineas.map(l => `${l.cantidad} x ${l.nombre}`).join(', ') + ` — Total ${usd(p.total)}`;

export function correoPagoRecibido(pedido) {
  const prueba = pedido.proveedor === 'simulado' ? ' (compra de prueba, no se cobró nada)' : '';
  return enviarCorreo({
    a: pedido.correo, copia: process.env.CORREO_AVISOS,
    asunto: `Recibimos tu pago · Pedido ${pedido.numero}`,
    html: plantilla({ titulo: '¡Gracias por tu compra!', intro: `Hola ${esc(pedido.nombre)}, recibimos tu pago. Estamos preparando tu pedido y te avisaremos en cuanto salga.`, pedido, paso: 1,
      aviso: pedido.proveedor === 'simulado' ? 'Compra de prueba: no se cobró nada.' : '' }),
    texto: `Hola ${pedido.nombre}, recibimos tu pago${prueba}. Pedido ${pedido.numero}: ${resumen(pedido)}. Te avisaremos cuando salga.`
  });
}

export function correoPedidoEnviado(pedido) {
  return enviarCorreo({
    a: pedido.correo,
    asunto: `Tu pedido ${pedido.numero} va en camino`,
    html: plantilla({ titulo: 'Tu pedido va en camino', intro: `Hola ${esc(pedido.nombre)}, ya despachamos tu pedido. Pronto lo tendrás en tus manos.`, pedido, paso: 2 }),
    texto: `Hola ${pedido.nombre}, ya despachamos tu pedido ${pedido.numero}: ${resumen(pedido)}.`
  });
}
