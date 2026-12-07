import { ApiError } from "@/server/http";
import {
  alternarFavoritoNegocio,
  alternarFavoritoProducto,
  listarFavoritos,
  type Favoritos,
} from "@/server/repositories/favorites";

export type TipoFavorito = "negocio" | "producto";

export function cargarFavoritos(usuarioId: string): Promise<Favoritos> {
  return listarFavoritos(usuarioId);
}

/** Devuelve si el elemento queda guardado después del cambio. */
export async function alternarFavorito(
  usuarioId: string,
  tipo: TipoFavorito,
  slug: string,
): Promise<boolean> {
  const limpio = slug.trim();

  if (limpio.length < 1 || limpio.length > 140) {
    throw new ApiError(400, "datos_invalidos", "El favorito no es válido.");
  }

  if (tipo === "negocio") {
    const estado = await alternarFavoritoNegocio(usuarioId, limpio);

    if (estado === null) {
      throw new ApiError(404, "negocio_no_encontrado", "Ese negocio ya no existe.");
    }

    return estado;
  }

  if (tipo === "producto") {
    return alternarFavoritoProducto(usuarioId, limpio);
  }

  throw new ApiError(400, "datos_invalidos", "Tipo de favorito no válido.");
}
