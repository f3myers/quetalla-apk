import { getUsuarioSesion } from "@/server/auth";
import { jsonOk, ruta } from "@/server/http";
import { cancelarPedido, obtenerPedido } from "@/server/services/orders";

type Params = { params: Promise<{ token: string }> };

/** GET /api/pedidos/[token] · seguimiento, sin sesión. */
export const GET = ruta<Params>(async (_request, { params }) => {
  const { token } = await params;
  return jsonOk(await obtenerPedido(token));
});

/** PATCH /api/pedidos/[token] · cancelar mientras siga pendiente. */
export const PATCH = ruta<Params>(async (_request, { params }) => {
  const { token } = await params;
  return jsonOk(await cancelarPedido(token, await getUsuarioSesion()));
});
