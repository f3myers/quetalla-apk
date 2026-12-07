import { requireApiRol } from "@/server/auth";
import { jsonOk, leerCuerpo, ruta } from "@/server/http";
import {
  crearMiEvento,
  listarMisEventos,
} from "@/server/services/events-owner";

/** GET /api/empresario/eventos · eventos de todos mis negocios. */
export const GET = ruta(async () => {
  const usuario = await requireApiRol("empresario");

  return jsonOk(await listarMisEventos(usuario.id));
});

/** POST /api/empresario/eventos · publicar un evento. */
export const POST = ruta(async (request) => {
  const usuario = await requireApiRol("empresario");

  return jsonOk(await crearMiEvento(usuario, await leerCuerpo(request)), 201);
});
