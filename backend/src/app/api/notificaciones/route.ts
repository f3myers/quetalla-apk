import { requireApiUsuario } from "@/server/auth";
import { jsonOk, leerCuerpo, ruta } from "@/server/http";
import {
  eliminarNotificacion,
  listarNotificaciones,
  marcarNotificacionesLeidas,
} from "@/server/repositories/notifications";

/** GET /api/notificaciones · últimas notificaciones de la cuenta. */
export const GET = ruta(async () => {
  const usuario = await requireApiUsuario();

  return jsonOk(await listarNotificaciones(usuario.id));
});

/** PATCH /api/notificaciones · `{ todas: true }` o `{ id }`. */
export const PATCH = ruta(async (request) => {
  const usuario = await requireApiUsuario();
  const cuerpo = await leerCuerpo(request);
  const id = typeof cuerpo.id === "string" && cuerpo.id.trim() ? cuerpo.id.trim() : undefined;

  await marcarNotificacionesLeidas(usuario.id, id);

  return jsonOk({ actualizado: true });
});

/** DELETE /api/notificaciones?id=… · borra una; sin `id`, todas las de la cuenta. */
export const DELETE = ruta(async (request) => {
  const usuario = await requireApiUsuario();
  const id =
    new URL(request.url).searchParams.get("id")?.trim() || undefined;

  await eliminarNotificacion(usuario.id, id);

  return jsonOk({ eliminada: true });
});
