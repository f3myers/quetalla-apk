import { requireApiRol } from "@/server/auth";
import { jsonOk, leerCuerpo, ruta } from "@/server/http";
import {
  actualizarMiServicio,
  cambiarDisponibleMiServicio,
  eliminarMiServicio,
} from "@/server/services/services-owner";

type Params = { params: Promise<{ id: string }> };

/**
 * PATCH /api/empresario/servicios/[id] · solo `disponible`, desde la lista.
 * PUT · el servicio completo desde el formulario.
 */
export const PATCH = ruta<Params>(async (request, { params }) => {
  const usuario = await requireApiRol("empresario");
  const { id } = await params;
  const cuerpo = await leerCuerpo(request);

  return jsonOk({
    disponible: await cambiarDisponibleMiServicio(usuario, id, cuerpo.disponible),
  });
});

export const PUT = ruta<Params>(async (request, { params }) => {
  const usuario = await requireApiRol("empresario");
  const { id } = await params;

  return jsonOk(await actualizarMiServicio(usuario, id, await leerCuerpo(request)));
});

export const DELETE = ruta<Params>(async (_request, { params }) => {
  const usuario = await requireApiRol("empresario");
  const { id } = await params;

  await eliminarMiServicio(usuario, id);

  return jsonOk({ eliminado: true });
});
