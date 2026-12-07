import { requireApiRol } from "@/server/auth";
import { ApiError, jsonOk, leerCuerpo, ruta } from "@/server/http";
import { suspenderMensajero } from "@/server/services/admin";

type Params = { params: Promise<{ id: string }> };

/** PATCH /api/admin/mensajeros/[id] · { accion: "suspender", motivo } */
export const PATCH = ruta<Params>(async (request, { params }) => {
  const actor = await requireApiRol("administrador");
  const { id } = await params;
  const cuerpo = await leerCuerpo(request);

  if (String(cuerpo.accion ?? "") !== "suspender") {
    throw new ApiError(400, "datos_invalidos", "Acción no válida.");
  }

  const resultado = await suspenderMensajero(actor, {
    usuarioId: id,
    motivo: typeof cuerpo.motivo === "string" ? cuerpo.motivo : undefined,
  });

  return jsonOk(resultado);
});
