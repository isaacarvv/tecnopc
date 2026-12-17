// Tokens firmados (HMAC-SHA256): permiten pasar datos del pedido entre páginas sin base de datos,
// y nadie puede modificarlos sin conocer el secreto. Solo los usa la pasarela simulada.
import { createHmac, timingSafeEqual } from 'node:crypto';

// En producción define PEDIDOS_SECRET en Vercel. El valor por defecto solo sirve para desarrollo local.
const SECRETO = process.env.PEDIDOS_SECRET || 'secreto-solo-para-desarrollo';
const firmar = texto => createHmac('sha256', SECRETO).update(texto).digest('base64url');

export function crearToken(datos, minutosDeVida = 30) {
  const cuerpo = Buffer.from(JSON.stringify({ ...datos, exp: Date.now() + minutosDeVida * 60_000 })).toString('base64url');
  return cuerpo + '.' + firmar(cuerpo);
}

// Devuelve los datos si la firma es válida y no ha caducado; si no, null.
export function leerToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const [cuerpo, firma] = token.split('.');
  const esperada = firmar(cuerpo);
  if (firma.length !== esperada.length || !timingSafeEqual(Buffer.from(firma), Buffer.from(esperada))) return null;
  try {
    const datos = JSON.parse(Buffer.from(cuerpo, 'base64url').toString());
    return datos.exp > Date.now() ? datos : null;
  } catch { return null; }
}
