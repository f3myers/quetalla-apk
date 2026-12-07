import { requireApiRol } from "@/server/auth";
import { ApiError, jsonOk, leerCuerpo, ruta } from "@/server/http";
import {
  avanzarEstadoPedido,
  cancelarPedido,
  liberarPedido,
} from "@/server/services/admin";
import type { EstadoPedido } from "@/shared/types/orders";

type Params = { params: Promise<{ id: string }> };

const ESTADOS: EstadoPedido[] = [
  "asignado",
  "preparando",
  "recogido",
  "en_camino",
  "entregado",
];

/** PATCH /api/admin/pedidos/[id] · { accion: "cancelar" | "liberar" | "avanzar" } */
export const PATCH = ruta<Params>(async (request, { params }) => {
  const actor = await requireApiRol("administrador");
  const { id } = await params;
  const cuerpo = await leerCuerpo(request);
  const accion = String(cuerpo.accion ?? "");

  if (accion === "cancelar") {
    await cancelarPedido(actor, id, String(cuerpo.motivo ?? ""));
    return jsonOk({ ok: true });
  }

  if (accion === "liberar") {
    await liberarPedido(actor, id);
    return jsonOk({ ok: true });
  }

  if (accion === "avanzar") {
    const estado = String(cuerpo.estado ?? "") as EstadoPedido;

    if (!ESTADOS.includes(estado)) {
      throw new ApiError(400, "datos_invalidos", "Estado de pedido no válido.");
    }

    return jsonOk(
      await avanzarEstadoPedido(actor, id, estado, cuerpo.cobrado !== false),
    );
  }

  throw new ApiError(400, "datos_invalidos", "Acción no válida.");
});
