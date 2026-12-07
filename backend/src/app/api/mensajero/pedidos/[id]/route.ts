import { requireApiPerfil } from "@/server/auth";
import { ApiError, jsonOk, leerCuerpo, ruta } from "@/server/http";
import { avanzarPedido, cogerPedido } from "@/server/services/courier";
import type { EstadoPedido } from "@/shared/types/orders";

type Params = { params: Promise<{ id: string }> };

const ESTADOS: EstadoPedido[] = ["preparando", "recogido", "en_camino", "entregado"];

/** POST /api/mensajero/pedidos/[id] · coger el pedido (atómico). */
export const POST = ruta<Params>(async (_request, { params }) => {
  const usuario = await requireApiPerfil();
  const { id } = await params;

  await cogerPedido(usuario, id);

  return jsonOk({ asignado: true });
});

/** PATCH /api/mensajero/pedidos/[id] · avanzar el estado del reparto. */
export const PATCH = ruta<Params>(async (request, { params }) => {
  const usuario = await requireApiPerfil();
  const { id } = await params;
  const cuerpo = await leerCuerpo(request);
  const estado = String(cuerpo.estado ?? "") as EstadoPedido;

  if (!ESTADOS.includes(estado)) {
    throw new ApiError(400, "datos_invalidos", "Estado de reparto no válido.");
  }

  const resultado = await avanzarPedido(usuario, id, estado, cuerpo.cobrado === true);

  return jsonOk(resultado);
});
