import { requireApiRol } from "@/server/auth";
import { jsonOk, leerCuerpo, ruta } from "@/server/http";
import {
  actualizarMiEvento,
  eliminarMiEvento,
} from "@/server/services/events-owner";

type Params = { params: Promise<{ id: string }> };

/** PUT /api/empresario/eventos/[id] · el evento completo desde el formulario. */
export const PUT = ruta<Params>(async (request, { params }) => {
  const usuario = await requireApiRol("empresario");
  const { id } = await params;

  return jsonOk(await actualizarMiEvento(usuario, id, await leerCuerpo(request)));
});

export const DELETE = ruta<Params>(async (_request, { params }) => {
  const usuario = await requireApiRol("empresario");
  const { id } = await params;

  await eliminarMiEvento(usuario, id);

  return jsonOk({ eliminado: true });
});
