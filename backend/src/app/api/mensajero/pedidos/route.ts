import { requireApiPerfil } from "@/server/auth";
import { jsonOk, ruta } from "@/server/http";
import { listarMisRepartos, listarPoolMensajero } from "@/server/services/courier";

/** GET /api/mensajero/pedidos · disponibles + asignados. */
export const GET = ruta(async () => {
  const usuario = await requireApiPerfil();

  const [pool, asignados] = await Promise.all([
    listarPoolMensajero(usuario),
    listarMisRepartos(usuario),
  ]);

  return jsonOk({ pool, asignados });
});
