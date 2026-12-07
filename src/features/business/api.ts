import { apiDatos, apiPost } from "@/services/api";
import type { MiResena } from "@/types/review";

/** GET /api/resenas?negocio=slug · reseña propia (null si aún no hay). */
export function obtenerMiResena(
  token: string,
  slug: string,
  signal?: AbortSignal,
): Promise<MiResena> {
  return apiDatos<{ miResena: MiResena }>(
    "/api/resenas",
    { negocio: slug },
    { token, signal },
  ).then((datos) => datos.miResena);
}

export type PublicarResenaDatos = {
  negocio: string;
  valoracion: number;
  comentario?: string;
};

/** POST /api/resenas · crea o actualiza la reseña propia. */
export function publicarResena(
  token: string,
  datos: PublicarResenaDatos,
): Promise<{ datos: { publicado: boolean } }> {
  return apiPost<{ datos: { publicado: boolean } }>("/api/resenas", datos, {
    token,
  });
}