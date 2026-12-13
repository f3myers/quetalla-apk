import { requireApiRol } from "@/server/auth";
import { ApiError, jsonOk, leerCuerpo, ruta } from "@/server/http";
import {
  actualizarNegocioComoAdmin,
  obtenerNegocioAdmin,
  suspenderNegocioComoAdmin,
} from "@/server/services/businesses-owner";
import { verificarNegocio } from "@/server/services/admin";

type Params = { params: Promise<{ id: string }> };

/** GET /api/admin/negocios/[id] · datos completos para editar. */
export const GET = ruta<Params>(async (_request, { params }) => {
  await requireApiRol("administrador");
  const { id } = await params;

  return jsonOk(await obtenerNegocioAdmin(id));
});

/**
 * PATCH /api/admin/negocios/[id] · verificar, rechazar, suspender o restaurar.
 * `motivo` es obligatorio al rechazar y al suspender.
 */
export const PATCH = ruta<Params>(async (request, { params }) => {
  const actor = await requireApiRol("administrador");
  const { id } = await params;
  const cuerpo = await leerCuerpo(request);
  const accion = String(cuerpo.accion ?? "");
  const motivo =
    typeof cuerpo.motivo === "string" ? cuerpo.motivo : undefined;

  if (accion === "verificar" || accion === "rechazar") {
    await verificarNegocio(actor, id, accion, motivo);
    return jsonOk({ ok: true });
  }

  if (accion === "suspender" || accion === "reactivar") {
    await suspenderNegocioComoAdmin(actor, id, accion === "suspender", motivo);
    return jsonOk({ ok: true });
  }

  throw new ApiError(400, "datos_invalidos", "Acción no válida.");
});

/** PUT /api/admin/negocios/[id] · corrige la información del negocio. */
export const PUT = ruta<Params>(async (request, { params }) => {
  await requireApiRol("administrador");
  const { id } = await params;

  await actualizarNegocioComoAdmin(id, await leerCuerpo(request));

  return jsonOk({ actualizado: true });
});
