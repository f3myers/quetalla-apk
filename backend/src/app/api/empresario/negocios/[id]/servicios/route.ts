import { requireApiRol } from "@/server/auth";
import { jsonOk, leerCuerpo, ruta } from "@/server/http";
import {
  crearMiServicio,
  listarMisServicios,
} from "@/server/services/services-owner";

type Params = { params: Promise<{ id: string }> };

/** GET /api/empresario/negocios/[id]/servicios · servicios propios del negocio. */
export const GET = ruta<Params>(async (_request, { params }) => {
  const usuario = await requireApiRol("empresario");
  const { id } = await params;

  return jsonOk(await listarMisServicios(usuario.id, id));
});

/** POST /api/empresario/negocios/[id]/servicios · publicar un servicio. */
export const POST = ruta<Params>(async (request, { params }) => {
  const usuario = await requireApiRol("empresario");
  const { id } = await params;

  return jsonOk(await crearMiServicio(usuario, id, await leerCuerpo(request)), 201);
});
