import { requireApiRol } from "@/server/auth";
import { jsonOk, ruta } from "@/server/http";
import { cargarPanelAdmin } from "@/server/services/admin";

/** GET /api/admin/panel · todo lo que pinta el panel de administración. */
export const GET = ruta(async () => {
  await requireApiRol("administrador");
  return jsonOk(await cargarPanelAdmin());
});