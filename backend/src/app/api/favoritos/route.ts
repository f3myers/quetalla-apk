import { getUsuarioSesion } from "@/server/auth";
import { ApiError, jsonOk, leerCuerpo, ruta } from "@/server/http";
import {
  alternarFavorito,
  cargarFavoritos,
  type TipoFavorito,
} from "@/server/services/favorites";

/** GET /api/favoritos · slugs guardados por el usuario de la sesión. */
export const GET = ruta(async () => {
  const usuario = await getUsuarioSesion();

  if (!usuario) {
    return jsonOk({ negocios: [], productos: [] });
  }

  return jsonOk(await cargarFavoritos(usuario.id));
});

/** POST /api/favoritos · alterna un negocio o producto y devuelve su estado. */
export const POST = ruta(async (request) => {
  const usuario = await getUsuarioSesion();

  if (!usuario) {
    throw new ApiError(401, "sin_sesion", "Inicia sesión para guardar favoritos.");
  }

  const cuerpo = await leerCuerpo(request);
  const tipo = String(cuerpo.tipo ?? "");
  const slug = String(cuerpo.slug ?? "");

  if (tipo !== "negocio" && tipo !== "producto") {
    throw new ApiError(400, "datos_invalidos", "Tipo de favorito no válido.");
  }

  const favorito = await alternarFavorito(usuario.id, tipo as TipoFavorito, slug);

  return jsonOk({ favorito });
});
