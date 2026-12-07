import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { ApiError } from "@/server/http";

/** Tipos aceptados y su extensión en disco. */
const TIPOS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const MAXIMO_BYTES = 2 * 1024 * 1024;

/** Carpetas de subida permitidas; también validan la ruta pública. */
export const CARPETAS = ["avatars", "negocios", "productos", "eventos"] as const;
export type CarpetaSubida = (typeof CARPETAS)[number];

/**
 * Guarda una imagen recibida por multipart en `data/uploads/<carpeta>` y
 * devuelve su ruta pública. El nombre lleva el id del autor para poder
 * reconocer el archivo y evitar colisiones.
 */
export async function guardarImagen(
  archivo: FormDataEntryValue | null,
  carpeta: CarpetaSubida,
  autorId: string,
): Promise<string> {
  if (!(archivo instanceof File) || archivo.size === 0) {
    throw new ApiError(400, "archivo_requerido", "Elige una imagen para subir.");
  }

  const extension = TIPOS[archivo.type];

  if (!extension) {
    throw new ApiError(
      400,
      "formato_no_valido",
      "La imagen debe ser JPG, PNG, WebP o GIF.",
    );
  }

  if (archivo.size > MAXIMO_BYTES) {
    throw new ApiError(400, "archivo_grande", "La imagen no puede pasar de 2 MB.");
  }

  const destino = path.join(process.cwd(), "data", "uploads", carpeta);
  await mkdir(destino, { recursive: true });

  const nombre = `${autorId}-${randomUUID()}.${extension}`;

  await writeFile(
    path.join(destino, nombre),
    new Uint8Array(await archivo.arrayBuffer()),
  );

  return `/uploads/${carpeta}/${nombre}`;
}

/** Solo nombres generados por la app: uuid del autor + uuid + extensión. */
export const NOMBRE_IMAGEN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|gif)$/i;

export const TIPOS_MIME: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};
