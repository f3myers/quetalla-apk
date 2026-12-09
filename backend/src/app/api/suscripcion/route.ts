import { requireApiUsuario } from "@/server/auth";
import { jsonOk, ruta } from "@/server/http";
import { leerPlanDeUsuario } from "@/server/services/subscriptions";

/** GET /api/suscripcion · plan actual del usuario, con vencimiento y límites. */
export const GET = ruta(async () => {
  const usuario = await requireApiUsuario();
  return jsonOk(await leerPlanDeUsuario(usuario.id));
});
