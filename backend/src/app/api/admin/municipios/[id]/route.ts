import { requireApiRol } from "@/server/auth";
import { ApiError, jsonOk, leerCuerpo, ruta } from "@/server/http";
import { actualizarTarifa, alternarReparto } from "@/server/services/admin";

type Params = { params: Promise<{ id: string }> };

/** PATCH /api/admin/municipios/[id] · { activa?: boolean; tarifa?: number } */
export const PATCH = ruta<Params>(async (request, { params }) => {
  const actor = await requireApiRol("administrador");
  const { id } = await params;
  const cuerpo = await leerCuerpo(request);

  const tieneActiva = typeof cuerpo.activa === "boolean";
  const tieneTarifa = cuerpo.tarifa !== undefined;

  if (!tieneActiva && !tieneTarifa) {
    throw new ApiError(
      400,
      "datos_invalidos",
      "Indica si el reparto queda activo o la nueva tarifa.",
    );
  }

  if (tieneActiva) {
    await alternarReparto(actor, id, cuerpo.activa as boolean);
  }

  if (tieneTarifa) {
    await actualizarTarifa(actor, id, Number(cuerpo.tarifa));
  }

  return jsonOk({ ok: true });
});
