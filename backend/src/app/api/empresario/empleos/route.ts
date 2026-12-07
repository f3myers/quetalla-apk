import { requireApiRol } from "@/server/auth";
import { jsonOk, leerCuerpo, ruta } from "@/server/http";
import {
  crearMiOferta,
  listarMisOfertas,
} from "@/server/services/jobs-owner";

/** GET /api/empresario/empleos · ofertas de empleo de todos mis negocios. */
export const GET = ruta(async () => {
  const usuario = await requireApiRol("empresario");

  return jsonOk(await listarMisOfertas(usuario.id));
});

/** POST /api/empresario/empleos · publicar una oferta. */
export const POST = ruta(async (request) => {
  const usuario = await requireApiRol("empresario");

  return jsonOk(await crearMiOferta(usuario, await leerCuerpo(request)), 201);
});
