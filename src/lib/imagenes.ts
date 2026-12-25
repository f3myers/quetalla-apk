/**
 * Límites de las imágenes que sube la app.
 *
 * La app reduce el ancho y convierte a WebP antes de enviar la foto.
 * El servidor vuelve a convertirla y genera la miniatura.
 */

export type UsoImagen = "avatar" | "negocio" | "producto" | "evento";

/** Ancho máximo y peso objetivo por uso. El peso va en bytes. */
export const LIMITES_IMAGEN: Record<UsoImagen, { ancho: number; peso: number }> =
  {
    avatar: { ancho: 400, peso: 100 * 1024 },
    negocio: { ancho: 1600, peso: 400 * 1024 },
    producto: { ancho: 1200, peso: 300 * 1024 },
    evento: { ancho: 1200, peso: 300 * 1024 },
  };

/** Una foto original de teléfono suele pesar entre 3 y 8 MB. */
export const PESO_MAXIMO_ENTRADA = 20 * 1024 * 1024;

/** Este es el límite que acepta el servidor. */
export const PESO_MAXIMO_SERVIDOR = 2 * 1024 * 1024;

/** Respuesta de las rutas de subida: versión principal y miniatura. */
export type ImagenSubida = {
  url: string;
  miniatura: string;
};

/** Peso en texto corto, por ejemplo «1,4 MB» o «320 KB». */
export function pesoLegible(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 KB";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;

  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

/** Quita la extensión y añade `.webp`; el servidor renombra el archivo igual. */
export function nombreWebp(nombre: string): string {
  const base = (nombre.split(/[\\/]/).pop() ?? "foto")
    .replace(/\.[a-z0-9]{1,5}$/i, "")
    .replace(/[^a-z0-9._-]/gi, "-")
    .replace(/-+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "");

  return `${base || "foto"}.webp`;
}
