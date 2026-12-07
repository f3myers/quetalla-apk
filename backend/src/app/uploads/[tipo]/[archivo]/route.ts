import { readFile } from "node:fs/promises";
import path from "node:path";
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

  const extension = archivo.split(".").pop()?.toLowerCase() ?? "";
  const ruta = path.join(
    process.cwd(),
    "data",
    "uploads",
    tipo,
    path.basename(archivo),
  );

  try {
    const contenido = await readFile(ruta);

    return new Response(new Uint8Array(contenido), {
      headers: {
        "Content-Type": TIPOS_MIME[extension] ?? "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("No encontrado", { status: 404 });
  }
}
