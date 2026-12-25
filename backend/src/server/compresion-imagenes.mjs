/**
 * Compresión de imágenes compartida por el servidor y por el script de
 * medición (`scripts/medir-imagenes.mjs`).
 *
 * Convierte a WebP con orientación corregida y ancho limitado. Empieza con
 * buena calidad y la baja de a pocos hasta no pasar el peso objetivo: la
 * imagen queda ligera y sin pérdida visible.
 */
import sharp from "sharp";

/** Calidad WebP inicial y mínima; se baja de a pocos hasta el peso objetivo. */
export const CALIDAD_INICIAL = 80;
export const CALIDAD_MINIMA = 50;
export const PASO_CALIDAD = 8;
export const ESFUERZO_WEBP = 5;

/** Ancho máximo y peso objetivo (en bytes) por uso. */
export const LIMITES = {
  avatars: { ancho: 400, peso: 60 * 1024 },
  negocios: { ancho: 1600, peso: 250 * 1024 },
  productos: { ancho: 1200, peso: 150 * 1024 },
  eventos: { ancho: 1200, peso: 150 * 1024 },
};

/** Miniatura de tarjeta: 400 px de ancho y empieza con calidad 75. */
export const MINIATURA = { ancho: 400, peso: 40 * 1024, calidad: 75 };

/**
 * Convierte una imagen a WebP con el límite de ancho y peso indicado.
 * Devuelve el archivo y la calidad final que hizo falta usar.
 *
 * @param {Buffer | string} entrada archivo leído en memoria o ruta
 * @param {{ ancho: number, peso: number }} limite ancho máximo y peso objetivo
 * @param {number} [calidadInicial] calidad WebP de partida
 * @returns {Promise<{ contenido: Buffer, calidad: number }>}
 */
export async function comprimirWebp(
  entrada,
  limite,
  calidadInicial = CALIDAD_INICIAL,
) {
  const codificar = (calidad) =>
    sharp(entrada, { failOn: "error" })
      .rotate()
      .resize({ width: limite.ancho, withoutEnlargement: true, fit: "inside" })
      .webp({
        quality: calidad,
        effort: ESFUERZO_WEBP,
        smartSubsample: true,
      })
      .toBuffer();

  let calidad = calidadInicial;
  let contenido = await codificar(calidad);

  while (contenido.length > limite.peso && calidad > CALIDAD_MINIMA) {
    calidad = Math.max(CALIDAD_MINIMA, calidad - PASO_CALIDAD);
    contenido = await codificar(calidad);
  }

  return { contenido, calidad };
}
