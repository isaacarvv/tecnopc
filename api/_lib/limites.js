// Límite de peticiones por visitante (anti-spam). Se guarda en la base de datos porque cada función
// serverless arranca por separado y no comparte memoria. Del visitante solo se guarda un hash de la IP.
import { createHash } from 'node:crypto';
import { consulta } from './db.js';
import { ErrorHttp } from './http.js';

function huella(req) {
  const ip = String(req.headers['x-vercel-forwarded-for'] || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'desconocida').split(',')[0].trim();
  return createHash('sha256').update(ip + (process.env.PEDIDOS_SECRET || 'dev')).digest('hex').slice(0, 24);
}
const ventana = segundos => Math.floor(Date.now() / 1000 / segundos);
const clave = (req, nombre) => nombre + ':' + huella(req);

async function contar(req, nombre, segundos, sumar) {
  const v = ventana(segundos);
  const k = clave(req, nombre);
  const filas = sumar
    ? await consulta(`INSERT INTO limites (clave, ventana, cuenta) VALUES ($1, $2, 1)
        ON CONFLICT (clave, ventana) DO UPDATE SET cuenta = limites.cuenta + 1 RETURNING cuenta`, [k, v])
    : await consulta('SELECT cuenta FROM limites WHERE clave = $1 AND ventana = $2', [k, v]);
  return Number(filas[0]?.cuenta || 0);
}

function demasiadas(segundos) {
  const min = Math.ceil(segundos / 60);
  return new ErrorHttp(429, `Demasiados intentos. Espera ${min} minuto${min > 1 ? 's' : ''} e inténtalo de nuevo.`);
}

// Cuenta esta petición y la rechaza (429) si supera "max" en la ventana de "segundos".
export async function limitar(req, nombre, max, segundos) {
  if (Math.random() < 0.02) await consulta('DELETE FROM limites WHERE ventana < $1', [ventana(60) - 1440]).catch(() => {}); // limpieza ocasional (>1 día)
  if (await contar(req, nombre, segundos, true) > max) throw demasiadas(segundos);
}

// Variante para intentos fallidos: "comprobar" rechaza si ya se llegó al máximo; "registrarFallo" suma uno.
export async function comprobar(req, nombre, max, segundos) {
  if (await contar(req, nombre, segundos, false) >= max) throw demasiadas(segundos);
}
export const registrarFallo = (req, nombre, segundos) => contar(req, nombre, segundos, true);
