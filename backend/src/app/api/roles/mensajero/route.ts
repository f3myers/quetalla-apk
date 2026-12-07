import { requireApiPerfil } from "@/server/auth";
import { jsonOk, ruta } from "@/server/http";
import { solicitarMensajero } from "@/server/services/perfil";

/** POST /api/roles/mensajero · deja la solicitud pendiente. */
export const POST = ruta(async () => {
  await solicitarMensajero(await requireApiPerfil());

  return jsonOk({ estado: "pendiente" });
});
