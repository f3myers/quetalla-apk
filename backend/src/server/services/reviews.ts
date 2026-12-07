import { cache } from "react";
import { consultaConReintento } from "@/server/database/client";
import { ApiError } from "@/server/http";
import {
  findMiResena,
  findNegocioIdPorSlug,
  findResenasDeNegocio,
  upsertResena,
} from "@/server/repositories/reviews";
import type { MiResena, ResenaPublica } from "@/shared/types/review";

/** Reseñas aprobadas visualmente en la ficha del negocio. */
export const getResenasDeNegocio = cache(
  (slug: string): Promise<ResenaPublica[]> =>
    consultaConReintento(() => findResenasDeNegocio(slug)),
);

export const getMiResena = cache(
  (slug: string, usuarioId: string): Promise<MiResena> =>
    consultaConReintento(() => findMiResena(slug, usuarioId)),
);

export async function publicarResena(input: {
  slug: string;
  usuarioId: string;
  valoracion: number;
  comentario: string | null;
}): Promise<void> {
  const negocioId = await consultaConReintento(() =>
    findNegocioIdPorSlug(input.slug),
  );

  if (!negocioId) {
    throw new ApiError(
      404,
      "negocio_no_encontrado",
      "El negocio no existe o ya no está disponible.",
    );
  }

  await consultaConReintento(() =>
    upsertResena({
      negocioId,
      usuarioId: input.usuarioId,
      valoracion: input.valoracion,
      comentario: input.comentario,
    }),
  );
}
