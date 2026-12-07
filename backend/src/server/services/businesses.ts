import { cache } from "react";
import { consultaConReintento } from "@/server/database/client";
import {
  findNegocioBySlug,
  findNegocios,
  findNegociosDestacados,
} from "@/server/repositories/businesses";
import type { Negocio } from "@/shared/types/business";

/**
 * Backend · servicios de negocio.
 * Punto de entrada para las capas de presentación (Server Components y API).
 */

/**
 * `cache` evita repetir la consulta cuando `generateMetadata` y la página
 * piden el mismo negocio en la misma petición.
 */
export const getNegocioBySlug = cache(
  async (slug: string): Promise<Negocio | null> =>
    consultaConReintento(() => findNegocioBySlug(slug)),
);

export const getNegociosDestacados = cache(
  async (limite = 12): Promise<Negocio[]> =>
    consultaConReintento(() => findNegociosDestacados(limite)),
);

export const getNegocios = cache(async (): Promise<Negocio[]> =>
  consultaConReintento(() => findNegocios({ limite: 60 })),
);

/** Búsqueda con filtro en base de datos (usada por /api/negocios). */
export async function buscarNegocios(
  busqueda?: string,
  limite = 50,
): Promise<Negocio[]> {
  const termino = busqueda?.trim();

  return consultaConReintento(() =>
    findNegocios({
      busqueda: termino ? termino : undefined,
      limite: Math.min(Math.max(limite, 1), 100),
    }),
  );
}
