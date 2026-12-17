// Dirección del backend. En Vercel y en local la API está en el mismo sitio ('').
// Si la web se abre desde GitHub Pages (que solo sirve archivos), se usa la API de Vercel.
export const API = location.hostname.endsWith('github.io') ? 'https://tecnopc.vercel.app' : '';

// Llama a la API y devuelve el JSON; si falla lanza un Error con un mensaje legible para el cliente.
export async function llamarApi(ruta, opciones) {
  let respuesta;
  try {
    respuesta = await fetch(API + ruta, opciones);
  } catch {
    throw new Error('No pudimos conectar con el servidor. Inténtalo de nuevo en unos segundos.');
  }
  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) throw new Error(datos.error || 'Ocurrió un error. Inténtalo de nuevo.');
  return datos;
}
