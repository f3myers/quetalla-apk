import { requireApiRol } from "@/server/auth";
import { jsonOk, leerCuerpo, ruta } from "@/server/http";
import {
  actualizarMiProducto,
  cambiarEstadoMiProducto,
  eliminarMiProducto,
} from "@/server/services/products-owner";

type Params = { params: Promise<{ id: string }> };

/**
 * PATCH /api/empresario/productos/[id] · solo el estado, desde la lista.
 * PUT · el producto completo (nombre, descripción, precio, categoría, moneda,
 * foto y estado) desde el formulario de edición.
 */
export const PATCH = ruta<Params>(async (request, { params }) => {
  const usuario = await requireApiRol("empresario");
  const { id } = await params;
  const cuerpo = await leerCuerpo(request);

  return jsonOk({
    estado: await cambiarEstadoMiProducto(usuario, id, cuerpo.estado),
  });
});

export const PUT = ruta<Params>(async (request, { params }) => {
  const usuario = await requireApiRol("empresario");
  const { id } = await params;

  return jsonOk(await actualizarMiProducto(usuario, id, await leerCuerpo(request)));
});

export const DELETE = ruta<Params>(async (_request, { params }) => {
  const usuario = await requireApiRol("empresario");
  const { id } = await params;

  await eliminarMiProducto(usuario, id);

  return jsonOk({ eliminado: true });
});
