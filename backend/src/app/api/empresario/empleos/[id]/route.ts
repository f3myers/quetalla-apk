import { requireApiRol } from "@/server/auth";
import { jsonOk, leerCuerpo, ruta } from "@/server/http";
import {
  actualizarMiOferta,
  cambiarEstadoMiOferta,
  eliminarMiOferta,
} from "@/server/services/jobs-owner";

type Params = { params: Promise<{ id: string }> };

/**
 * PATCH /api/empresario/empleos/[id] · solo `activa`, desde la lista.
 * PUT · la oferta completa desde el formulario.
 */
export const PATCH = ruta<Params>(async (request, { params }) => {
  const usuario = await requireApiRol("empresario");
  const { id } = await params;
  const cuerpo = await leerCuerpo(request);

  return jsonOk({
    activa: await cambiarEstadoMiOferta(usuario, id, cuerpo.activa),
  });
});

export const PUT = ruta<Params>(async (request, { params }) => {
  const usuario = await requireApiRol("empresario");
  const { id } = await params;

  return jsonOk(await actualizarMiOferta(usuario, id, await leerCuerpo(request)));
});

export const DELETE = ruta<Params>(async (_request, { params }) => {
  const usuario = await requireApiRol("empresario");
  const { id } = await params;

  await eliminarMiOferta(usuario, id);

  return jsonOk({ eliminada: true });
});
