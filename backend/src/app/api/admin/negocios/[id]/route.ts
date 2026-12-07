import { requireApiRol } from "@/server/auth";
import { ApiError, jsonOk, leerCuerpo, ruta } from "@/server/http";
import { verificarNegocio } from "@/server/services/admin";

type Params = { params: Promise<{ id: string }> };

/** PATCH /api/admin/negocios/[id] · { accion: "verificar" | "rechazar", motivo } */
export const PATCH = ruta<Params>(async (request, { params }) => {
  const actor = await requireApiRol("administrador");
  const { id } = await params;
  const cuerpo = await leerCuerpo(request);
  const accion = String(cuerpo.accion ?? "");

  if (accion !== "verificar" && accion !== "rechazar") {
    throw new ApiError(400, "datos_invalidos", "Acción no válida.");
  }

  await verificarNegocio(
    actor,
    id,
    accion,
    typeof cuerpo.motivo === "string" ? cuerpo.motivo : undefined,
  );

  return jsonOk({ ok: true });
});
