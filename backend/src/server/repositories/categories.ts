import { sql } from "@/server/database/client";
import type { Categoria } from "@/shared/types/category";

/** Backend · repositorio de categorías. */

export async function findCategorias(): Promise<Categoria[]> {
  return await sql<Categoria[]>`
    SELECT
      idcategoria     AS id,
      nombrecategoria AS nombre,
      slug,
      icono
    FROM categoria
    ORDER BY nombrecategoria ASC
  `;
}
