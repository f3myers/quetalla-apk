import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp, { type Metadata } from "sharp";
import { ApiError } from "@/server/http";

const MAXIMO_BYTES = 2 * 1024 * 1024;
const LADO_MAXIMO = 8000;
const ANCHO_MINIATURA = 400;

/** Carpetas de subida permitidas; también validan la ruta pública. */
export const CARPETAS = ["avatars", "negocios", "productos", "eventos"] as const;
export type CarpetaSubida = (typeof CARPETAS)[number];

/** Ancho máximo y calidad WebP por uso. */
const LIMITES: Record<CarpetaSubida, { ancho: number; calidad: number }> = {
  avatars: { ancho: 400, calidad: 82 },
  negocios: { ancho: 1600, calidad: 82 },
  productos: { ancho: 1200, calidad: 82 },
  eventos: { ancho: 1200, calidad: 82 },
};

/** Formatos de entrada aceptados. GIF se rechaza si tiene animación. */
const FORMATOS = new Set(["jpeg", "png", "webp"]);

export type ImagenGuardada = {
  url: string;
  miniatura: string;
  bytes: number;
};

/** Convierte a WebP con orientación corregida y ancho limitado. */
function convertir(
  entrada: Buffer,
  ancho: number,
  calidad: number,
): Promise<Buffer> {
  return sharp(entrada, { failOn: "error" })
    .rotate()
    .resize({ width: ancho, withoutEnlargement: true, fit: "inside" })
    .webp({ quality: calidad, effort: 4 })
    .toBuffer();
}

/**
 * Guarda una imagen recibida por multipart en `data/uploads/<carpeta>`.
 * Valida el contenido real, la convierte a WebP, genera una miniatura de
 * 400 px y devuelve las dos rutas públicas.
 */
export async function guardarImagen(
  archivo: FormDataEntryValue | null,
  carpeta: CarpetaSubida,
  autorId: string,
): Promise<ImagenGuardada> {
  if (!(archivo instanceof File) || archivo.size === 0) {
    throw new ApiError(400, "archivo_requerido", "Elige una imagen para subir.");
  }

  if (archivo.size > MAXIMO_BYTES) {
    throw new ApiError(400, "archivo_grande", "La imagen no puede pasar de 2 MB.");
  }

  const original = Buffer.from(await archivo.arrayBuffer());
  let metadatos: Metadata;

  try {
    metadatos = await sharp(original, { failOn: "error" }).metadata();
  } catch {
    throw new ApiError(
      400,
      "formato_no_valido",
      "La imagen no se puede leer. Prueba con otra foto.",
    );
  }

  if (!metadatos.format || !FORMATOS.has(metadatos.format)) {
    throw new ApiError(
      400,
      "formato_no_valido",
      "Sube una foto JPG, PNG o WebP. Los GIF no están permitidos.",
    );
  }

  if ((metadatos.pages ?? 1) > 1) {
    throw new ApiError(
      400,
      "formato_no_valido",
      "Las imágenes animadas no están permitidas.",
    );
  }

  if (
    !metadatos.width ||
    !metadatos.height ||
    Math.max(metadatos.width, metadatos.height) > LADO_MAXIMO
  ) {
    throw new ApiError(
      400,
      "imagen_grande",
      `La imagen no puede pasar de ${LADO_MAXIMO} px por lado.`,
    );
  }

  const limite = LIMITES[carpeta];
  let principal = await convertir(original, limite.ancho, limite.calidad);

  // Si aun así pasa de 2 MB, se baja la calidad una vez más.
  if (principal.length > MAXIMO_BYTES) {
    principal = await convertir(original, limite.ancho, 70);
  }

  const miniatura = await convertir(original, ANCHO_MINIATURA, 78);

  const destino = path.join(process.cwd(), "data", "uploads", carpeta);
  await mkdir(destino, { recursive: true });

  const base = `${autorId}-${randomUUID()}`;

  await writeFile(path.join(destino, `${base}.webp`), principal);
  await writeFile(path.join(destino, `${base}-min.webp`), miniatura);

  return {
    url: `/uploads/${carpeta}/${base}.webp`,
    miniatura: `/uploads/${carpeta}/${base}-min.webp`,
    bytes: principal.length,
  };
}

/** Solo nombres generados por la app: uuid del autor + uuid + `-min` opcional. */
export const NOMBRE_IMAGEN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(-min)?\.(jpg|png|webp|gif)$/i;

export const TIPOS_MIME: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};
