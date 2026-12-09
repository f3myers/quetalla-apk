import { requireApiRol } from "@/server/auth";
import { jsonOk, leerCuerpo, ruta } from "@/server/http";
import {
  asignarPlan,
  cargarSuscripcionesAdmin,
} from "@/server/services/subscriptions";

/**
 * GET  /api/admin/suscripciones · catálogo de planes y suscripciones asignadas.
 * POST /api/admin/suscripciones · asigna un plan a una cuenta.
 */
export const GET = ruta(async () => {
  await requireApiRol("administrador");
  return jsonOk(await cargarSuscripcionesAdmin());
});

export const POST = ruta(async (request) => {
  const actor = await requireApiRol("administrador");
  const cuerpo = await leerCuerpo(request);

  const suscripcion = await asignarPlan(actor, {
    usuarioId: String(cuerpo.usuarioId ?? ""),
    planClave: String(cuerpo.planClave ?? ""),
    venceEn: cuerpo.venceEn,
    notas: typeof cuerpo.notas === "string" ? cuerpo.notas : undefined,
  });

  return jsonOk({ suscripcion }, 201);
});
