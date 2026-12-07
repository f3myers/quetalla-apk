import { requireApiRol } from "@/server/auth";
import { jsonOk, leerCuerpo, ruta } from "@/server/http";
import { crearMiProducto, listarMisProductos } from "@/server/services/products-owner";

type Params = { params: Promise<{ id: string }> };

/** GET /api/empresario/negocios/[id]/productos · catálogo propio. */
export const GET = ruta<Params>(async (_request, { params }) => {
  const usuario = await requireApiRol("empresario");
  const { id } = await params;

  return jsonOk(await listarMisProductos(usuario.id, id));
});

/** POST /api/empresario/negocios/[id]/productos · publicar un producto. */
export const POST = ruta<Params>(async (request, { params }) => {
  const usuario = await requireApiRol("empresario");
  const { id } = await params;

  return jsonOk(await crearMiProducto(usuario, id, await leerCuerpo(request)), 201);
});
