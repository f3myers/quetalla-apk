import { cache } from "react";
import { consultaConReintento } from "@/server/database/client";
import { findCategorias } from "@/server/repositories/categories";
import type { Categoria } from "@/shared/types/category";

/** Backend · servicios de categorías. */

export const getCategorias = cache(async (): Promise<Categoria[]> =>
  consultaConReintento(findCategorias),
);

const SLUGS_PRINCIPALES = [
  "restaurantes",
  "tiendas",
  "cafeterias",
  "bares",
  "hoteles",
  "supermercados",
  "gimnasios",
  "farmacias",
  "peluquerias",
];

export const getCategoriasPrincipales = cache(
  async (): Promise<Categoria[]> => {
    const todas = await getCategorias();

    return SLUGS_PRINCIPALES.map((slug) =>
      todas.find((c) => c.slug === slug),
    ).filter((c): c is Categoria => Boolean(c));
  },
);
