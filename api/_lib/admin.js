// Comprobación de la clave de administrador (ADMIN_TOKEN) con freno a los intentos fallidos.
import { timingSafeEqual } from 'node:crypto';
import { ErrorHttp } from './http.js';
import { comprobar, registrarFallo } from './limites.js';

const MAX_FALLOS = 8, VENTANA = 15 * 60;

export async function exigirAdmin(req) {
  const esperado = process.env.ADMIN_TOKEN;
  if (!esperado) throw new ErrorHttp(503, 'El panel no está activado: define la variable ADMIN_TOKEN.');
  await comprobar(req, 'admin', MAX_FALLOS, VENTANA);
  const a = Buffer.from((req.headers.authorization || '').replace(/^Bearer /, '')), b = Buffer.from(esperado);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    await registrarFallo(req, 'admin', VENTANA);
    throw new ErrorHttp(401, 'Clave incorrecta.');
  }
}
