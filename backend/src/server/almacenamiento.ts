import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Almacenamiento de archivos subidos.
 *
 * Hoy usa el disco local (`backend/data/uploads`). El resto del servidor solo
 * llama a `guardar`, `leer`, `borrar` y `urlPublica`; para pasar a Supabase
 * Storage o Cloudflare R2 basta con cambiar este archivo.
 */

const RAIZ = path.join(process.cwd(), "data", "uploads");
const PREFIJO_PUBLICO = "/uploads/";

/** Ruta local segura para una clave; rechaza rutas fuera de la raíz. */
function rutaDe(clave: string): string {
  const destino = path.resolve(RAIZ, clave);
  const relativa = path.relative(RAIZ, destino);

  if (!relativa || relativa.startsWith("..") || path.isAbsolute(relativa)) {
    throw new Error(`Clave de almacenamiento no válida: ${clave}`);
  }

  return destino;
}

/** Guarda un archivo en la clave indicada y crea las carpetas necesarias. */
export async function guardar(clave: string, contenido: Buffer): Promise<void> {
  const ruta = rutaDe(clave);
  await mkdir(path.dirname(ruta), { recursive: true });
  await writeFile(ruta, contenido);
}

/** Lee un archivo; devuelve `null` si no existe. */
export async function leer(clave: string): Promise<Buffer | null> {
  try {
    return await readFile(rutaDe(clave));
  } catch {
    return null;
  }
}

/** Borra un archivo. Si ya no existe, no hace nada. */
export async function borrar(clave: string): Promise<void> {
  try {
    await unlink(rutaDe(clave));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
}

/** URL pública de una clave: es lo que se guarda en la base. */
export function urlPublica(clave: string): string {
  return `${PREFIJO_PUBLICO}${clave}`;
}

/** Clave de una URL pública; `null` si la URL no pertenece al almacén. */
export function claveDeUrl(url: string | null | undefined): string | null {
  if (!url?.startsWith(PREFIJO_PUBLICO)) return null;

  const clave = url.slice(PREFIJO_PUBLICO.length);

  if (!clave || clave.includes("\\") || clave.split("/").includes("..")) {
    return null;
  }

  return clave;
}
