import { randomUUID } from "node:crypto";
import sharp, { type Metadata } from "sharp";
import { borrar, claveDeUrl, guardar, urlPublica } from "@/server/almacenamiento";
import { sql } from "@/server/database/client";
import { ApiError } from "@/server/http";

const MAXIMO_BYTES = 2 * 1024 * 1024;
const LADO_MAXIMO = 8000;

/** Calidad WebP inicial y mínima; se baja de a pocos hasta el peso objetivo. */
const CALIDAD_INICIAL = 80;
const CALIDAD_MINIMA = 50;
const PASO_CALIDAD = 8;
const ESFUERZO_WEBP = 5;

/** Carpetas de subida permitidas; también validan la ruta pública. */
export const CARPETAS = ["avatars", "negocios", "productos", "eventos"] as const;
export type CarpetaSubida = (typeof CARPETAS)[number];

/** Ancho máximo y peso objetivo (en bytes) por uso. */
const LIMITES: Record<CarpetaSubida, { ancho: number; peso: number }> = {
  avatars: { ancho: 400, peso: 60 * 1024 },
  negocios: { ancho: 1600, peso: 250 * 1024 },
  productos: { ancho: 1200, peso: 150 * 1024 },
  eventos: { ancho: 1200, peso: 150 * 1024 },
};

const MINIATURA = { ancho: 400, peso: 40 * 1024 };

/** Formatos de entrada aceptados. GIF se rechaza si tiene animación. */
const FORMATOS = new Set(["jpeg", "png", "webp"]);

export type ImagenGuardada = {
  url: string;
  miniatura: string;
  bytes: number;
};

/**
 * Convierte a WebP con orientación corregida y ancho limitado.
 * Empieza con buena calidad y la baja de a pocos hasta no pasar el peso
 * objetivo: la imagen queda ligera y sin pérdida visible.
 */
async function convertir(
  entrada: Buffer,
  ancho: number,
  pesoObjetivo: number,
  calidadInicial = CALIDAD_INICIAL,
): Promise<Buffer> {
  const codificar = (calidad: number) =>
    sharp(entrada, { failOn: "error" })
      .rotate()
      .resize({ width: ancho, withoutEnlargement: true, fit: "inside" })
      .webp({
        quality: calidad,
        effort: ESFUERZO_WEBP,
        smartSubsample: true,
      })
      .toBuffer();

  let calidad = calidadInicial;
  let salida = await codificar(calidad);

  while (salida.length > pesoObjetivo && calidad > CALIDAD_MINIMA) {
    calidad = Math.max(CALIDAD_MINIMA, calidad - PASO_CALIDAD);
    salida = await codificar(calidad);
  }

  return salida;
}

/**
 * Guarda una imagen recibida por multipart en `data/uploads/<carpeta>`.
 * Valida el contenido real, la convierte a WebP con peso objetivo, genera una
 * miniatura de 400 px y devuelve las dos rutas públicas.
 * No hay límite de imágenes por cuenta: el peso lo controla la compresión y
 * los archivos sin dueño se limpian con `scripts/limpiar-huerfanos.mjs`.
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
  const principal = await convertir(original, limite.ancho, limite.peso);
  const miniatura = await convertir(
    original,
    MINIATURA.ancho,
    MINIATURA.peso,
    75,
  );

  const base = `${autorId}-${randomUUID()}`;
  const clave = `${carpeta}/${base}.webp`;
  const claveMiniatura = `${carpeta}/${base}-min.webp`;

  await guardar(clave, principal);
  await guardar(claveMiniatura, miniatura);

  return {
    url: urlPublica(clave),
    miniatura: urlPublica(claveMiniatura),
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

/** `true` si alguna fila de la base sigue apuntando a esa URL. */
async function imagenEnUso(url: string): Promise<boolean> {
  const filas = await sql<{ en_uso: boolean }[]>`
    select (
      exists (select 1 from usuario where avatar = ${url})
      or exists (select 1 from imagennegocio where url = ${url})
      or exists (select 1 from imagenproducto where url = ${url})
      or exists (select 1 from imagenevento where url = ${url})
      or exists (select 1 from producto where imagenurl = ${url})
    ) as en_uso
  `;

  return filas[0]?.en_uso === true;
}

/** Borra la imagen principal y su miniatura si la URL es una subida nuestra. */
export async function borrarImagen(url: string | null | undefined): Promise<void> {
  const clave = claveDeUrl(url);

  if (!clave) return;

  const corte = clave.indexOf("/");

  if (corte < 1) return;

  const carpeta = clave.slice(0, corte);
  const archivo = clave.slice(corte + 1);

  if (!(CARPETAS as readonly string[]).includes(carpeta)) return;

  // Si la URL apunta a la miniatura, se borran igual la principal y la miniatura.
  const principal = archivo.replace(/-min(\.[a-z0-9]+)$/i, "$1");

  if (!NOMBRE_IMAGEN.test(principal)) return;

  const extension = principal.slice(principal.lastIndexOf("."));
  const miniatura = `${principal.slice(0, -extension.length)}-min${extension}`;

  await Promise.all([
    borrar(`${carpeta}/${principal}`),
    borrar(`${carpeta}/${miniatura}`),
  ]);
}

/**
 * Borra una imagen que acaba de quedar sin dueño (al cambiarla o al eliminar la
 * cuenta). No borra si otra fila aún la usa y nunca tumba la petición: un fallo
 * al borrar solo queda en el log.
 */
export async function borrarImagenSiNoSeUsa(
  url: string | null | undefined,
): Promise<void> {
  if (!url || !claveDeUrl(url)) return;

  try {
    if (await imagenEnUso(url)) return;

    await borrarImagen(url);
  } catch (error) {
    console.error("[imagenes] no se pudo borrar una imagen vieja:", error);
  }
}
