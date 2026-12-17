// Conexión a la base de datos (Postgres).
//  - Producción: Neon, con la variable DATABASE_URL (la crea Vercel al conectar Storage > Neon).
//  - Local: PGlite, un Postgres embebido que guarda en la carpeta .datos-local/ (no hace falta instalar nada).
// Las dos hablan el mismo SQL, así que lo que pruebas en local es lo que corre en producción.
import { mkdirSync } from 'node:fs';
import { ErrorHttp } from './http.js';

const ESQUEMA = [
  `CREATE TABLE IF NOT EXISTS pedidos (
    numero      text PRIMARY KEY,
    estado      text NOT NULL DEFAULT 'pendiente',
    proveedor   text NOT NULL,
    referencia  text,
    nombre      text NOT NULL,
    correo      text NOT NULL,
    direccion   text NOT NULL,
    ciudad      text NOT NULL,
    subtotal    integer NOT NULL,
    envio       integer NOT NULL,
    total       integer NOT NULL,
    lineas      jsonb NOT NULL,
    creado_en   timestamptz NOT NULL DEFAULT now(),
    pagado_en   timestamptz
  )`,
  `CREATE INDEX IF NOT EXISTS pedidos_creado_en ON pedidos (creado_en DESC)`,
  `CREATE TABLE IF NOT EXISTS limites (
    clave   text NOT NULL,
    ventana bigint NOT NULL,
    cuenta  integer NOT NULL DEFAULT 0,
    PRIMARY KEY (clave, ventana)
  )`
];

async function conectar() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  let consultar;
  if (url) {
    const { neon } = await import('@neondatabase/serverless');
    const sql = neon(url);
    consultar = (texto, params = []) => sql.query(texto, params);
  } else if (process.env.VERCEL) {
    throw new ErrorHttp(503, 'La tienda aún no tiene la base de datos configurada.');
  } else {
    const { PGlite } = await import('@electric-sql/pglite');
    mkdirSync('./.datos-local', { recursive: true });
    const db = new PGlite('./.datos-local/pg');
    consultar = async (texto, params = []) => (await db.query(texto, params)).rows;
  }
  for (const sentencia of ESQUEMA) await consultar(sentencia); // crea la tabla si no existe
  return consultar;
}

let conexion;
export async function consulta(texto, params) {
  conexion ??= conectar().catch(error => { conexion = undefined; throw error; });
  return (await conexion)(texto, params);
}
