import { requireApiRol } from "@/server/auth";
import { jsonOk, leerCuerpo, ruta } from "@/server/http";
import { crearMiNegocio, listarMisNegocios } from "@/server/services/businesses-owner";

/** GET /api/empresario/negocios · negocios propios. */
export const GET = ruta(async () => {
  const usuario = await requireApiRol("empresario");
  return jsonOk(await listarMisNegocios(usuario.id));
});

/** POST /api/empresario/negocios · alta de negocio (nace pendiente). */
export const POST = ruta(async (request) => {
  const usuario = await requireApiRol("empresario");
  const cuerpo = await leerCuerpo(request);

  return jsonOk(await crearMiNegocio(usuario, cuerpo), 201);
});
