import { requireApiRol } from "@/server/auth";
import { ApiError, jsonOk, leerCuerpo, ruta } from "@/server/http";
import { resolverSolicitudMensajero } from "@/server/services/admin";

type Params = { params: Promise<{ id: string }> };

/** PATCH /api/admin/solicitudes/[id] · { accion: "aprobar" | "rechazar" } */
export const PATCH = ruta<Params>(async (request, { params }) => {
  const actor = await requireApiRol("administrador");
  const { id } = await params;
  const cuerpo = await leerCuerpo(request);
  const accion = String(cuerpo.accion ?? "");

  if (accion !== "aprobar" && accion !== "rechazar") {
    throw new ApiError(400, "datos_invalidos", "Acción no válida.");
  }

  await resolverSolicitudMensajero(actor, {
    usuarioId: id,
    accion,
    municipioId:
      typeof cuerpo.municipioId === "string" ? cuerpo.municipioId : undefined,
    motivo: typeof cuerpo.motivo === "string" ? cuerpo.motivo : undefined,
  });

  return jsonOk({ ok: true });
});
