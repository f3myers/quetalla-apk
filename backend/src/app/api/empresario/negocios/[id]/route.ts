import { requireApiRol } from "@/server/auth";
import { ApiError, jsonOk, leerCuerpo, ruta } from "@/server/http";
import { findNegocioDeUsuario } from "@/server/repositories/businesses-owner";
import {
  actualizarMiNegocio,
  eliminarMiNegocio,
} from "@/server/services/businesses-owner";

type Params = { params: Promise<{ id: string }> };

export const GET = ruta<Params>(async (_request, { params }) => {
  const usuario = await requireApiRol("empresario");
  const { id } = await params;
  const negocio = await findNegocioDeUsuario(usuario.id, id);

  if (!negocio) {
    throw new ApiError(404, "negocio_no_encontrado", "Ese negocio no existe o no es tuyo.");
  }

  return jsonOk(negocio);
});

export const PATCH = ruta<Params>(async (request, { params }) => {
  const usuario = await requireApiRol("empresario");
  const { id } = await params;

  await actualizarMiNegocio(usuario, id, await leerCuerpo(request));

  return jsonOk({ actualizado: true });
});

export const DELETE = ruta<Params>(async (_request, { params }) => {
  const usuario = await requireApiRol("empresario");
  const { id } = await params;

  await eliminarMiNegocio(usuario, id);

  return jsonOk({ eliminado: true });
});
