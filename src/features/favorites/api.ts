import { ApiError, apiDatos, apiPost } from "@/services/api";
import type { TipoFavorito } from "@/features/favorites/FavoritesProvider";

export type FavoritosRemotos = {
  negocios: string[];
  productos: string[];
};

export function cargarFavoritos(
  token: string | null,
  signal?: AbortSignal,
): Promise<FavoritosRemotos> {
  return apiDatos<FavoritosRemotos>("/api/favoritos", undefined, {
    token,
    signal,
  });
}

/** Alterna el favorito en el servidor y devuelve si quedó guardado. */
export async function alternarFavoritoRemoto(
  token: string,
  tipo: TipoFavorito,
  slug: string,
): Promise<boolean> {
  const respuesta = await apiPost<{ datos: { favorito: boolean } }>(
    "/api/favoritos",
    { tipo, slug },
    { token },
  );

  if (!respuesta?.datos) {
    throw new ApiError("El servidor no confirmó el favorito.", 500);
  }

  return respuesta.datos.favorito;
}