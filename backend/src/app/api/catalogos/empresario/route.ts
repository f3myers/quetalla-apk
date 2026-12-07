import { requireApiRol } from "@/server/auth";
import { jsonOk, ruta } from "@/server/http";
import {
  listarCategoriasProducto,
  listarCategoriasServicio,
  listarMonedas,
} from "@/server/repositories/catalogs";

/** GET /api/catalogos/empresario · opciones de los formularios del panel. */
export const GET = ruta(async () => {
  await requireApiRol("empresario");

  const [categoriasProducto, categoriasServicio, monedas] = await Promise.all([
    listarCategoriasProducto(),
    listarCategoriasServicio(),
    listarMonedas(),
  ]);

  return jsonOk({ categoriasProducto, categoriasServicio, monedas });
});