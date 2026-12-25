import { leer } from "@/server/almacenamiento";
import {
  CARPETAS,
  NOMBRE_IMAGEN,
  TIPOS_MIME,
  type CarpetaSubida,
} from "@/server/uploads";

export const runtime = "nodejs";

type Params = { params: Promise<{ tipo: string; archivo: string }> };

function esCarpeta(valor: string): valor is CarpetaSubida {
  return (CARPETAS as readonly string[]).includes(valor);
}

/** GET /uploads/[tipo]/[archivo] · sirve la imagen subida. */
export async function GET(_request: Request, { params }: Params) {
  const { tipo, archivo } = await params;

  if (!esCarpeta(tipo) || !NOMBRE_IMAGEN.test(archivo)) {
    return new Response("No encontrado", { status: 404 });
  }

  let nombre = archivo;
  let contenido = await leer(`${tipo}/${nombre}`);

  // Imágenes antiguas sin miniatura: si piden `-min.webp` y no existe, se
  // sirve la principal para que no aparezcan rotas.
  if (!contenido && /-min\.webp$/i.test(archivo)) {
    const principal = archivo.replace(/-min\.webp$/i, ".webp");

    if (NOMBRE_IMAGEN.test(principal)) {
      nombre = principal;
      contenido = await leer(`${tipo}/${principal}`);
    }
  }

  if (!contenido) {
    return new Response("No encontrado", { status: 404 });
  }

  const extension = nombre.split(".").pop()?.toLowerCase() ?? "";

  return new Response(new Uint8Array(contenido), {
    headers: {
      "Content-Type": TIPOS_MIME[extension] ?? "application/octet-stream",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
