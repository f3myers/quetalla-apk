import { requireApiUsuario } from "@/server/auth";
import { jsonOk, ruta } from "@/server/http";
import { cargarEstadisticas } from "@/server/services/stats";

/** GET /api/estadisticas?rol= · resumen estadístico del usuario autenticado. */
export const GET = ruta(async (request) => {
  const usuario = await requireApiUsuario();
  const rol = new URL(request.url).searchParams.get("rol") ?? undefined;

  return jsonOk(await cargarEstadisticas(usuario, rol));
});
