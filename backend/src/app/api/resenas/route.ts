import { requireApiPerfil } from "@/server/auth";
import { ApiError, jsonOk, leerCuerpo, ruta } from "@/server/http";
import { findMiResena } from "@/server/repositories/reviews";
import { publicarResena } from "@/server/services/reviews";

const COMENTARIO_MINIMO = 10;
const COMENTARIO_MAXIMO = 1000;

/** GET /api/resenas?negocio=slug · reseña propia, para precargar el formulario. */
export const GET = ruta(async (request) => {
  const usuario = await requireApiPerfil();
  const slug = new URL(request.url).searchParams.get("negocio")?.trim() ?? "";

  if (!slug) {
    throw new ApiError(400, "datos_invalidos", "Falta el negocio de la reseña.");
  }

  return jsonOk({ miResena: await findMiResena(slug, usuario.id) });
});

/** POST /api/resenas · crea o actualiza la reseña del usuario en un negocio. */
export const POST = ruta(async (request) => {
  const usuario = await requireApiPerfil();
  const cuerpo = await leerCuerpo(request);

  const slug = String(cuerpo.negocio ?? "").trim();
  const valoracion = Number(cuerpo.valoracion);
  const comentario =
    typeof cuerpo.comentario === "string" ? cuerpo.comentario.trim() : "";

  if (!slug) {
    throw new ApiError(400, "datos_invalidos", "Falta el negocio de la reseña.");
  }

  if (
    !Number.isInteger(valoracion) ||
    valoracion < 1 ||
    valoracion > 5
  ) {
    throw new ApiError(
      400,
      "valoracion_invalida",
      "Elige entre 1 y 5 estrellas.",
    );
  }

  if (comentario.length > 0 && comentario.length < COMENTARIO_MINIMO) {
    throw new ApiError(
      400,
      "comentario_corto",
      `El comentario debe tener al menos ${COMENTARIO_MINIMO} caracteres.`,
    );
  }

  if (comentario.length > COMENTARIO_MAXIMO) {
    throw new ApiError(
      400,
      "comentario_largo",
      `El comentario no puede superar los ${COMENTARIO_MAXIMO} caracteres.`,
    );
  }

  await publicarResena({
    slug,
    usuarioId: usuario.id,
    valoracion,
    comentario: comentario || null,
  });

  return jsonOk({ publicado: true }, 201);
});
