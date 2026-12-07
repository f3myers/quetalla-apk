import { requireApiRol } from "@/server/auth";
import { ApiError, jsonOk, leerCuerpo, ruta } from "@/server/http";
import { ajustarConfiguracionPedido } from "@/server/services/admin";

/** PATCH /api/admin/configuracion · { impuesto: number; recargoMultinegocio: number } */
export const PATCH = ruta(async (request) => {
  const actor = await requireApiRol("administrador");
  const cuerpo = await leerCuerpo(request);

  if (cuerpo.impuesto === undefined || cuerpo.recargoMultinegocio === undefined) {
    throw new ApiError(
      400,
      "datos_invalidos",
      "Indica el impuesto QueTalla y el recargo por negocio extra.",
    );
  }

  await ajustarConfiguracionPedido(actor, {
    impuesto: Number(cuerpo.impuesto),
    recargoMultinegocio: Number(cuerpo.recargoMultinegocio),
  });

  return jsonOk({ ok: true });
});
