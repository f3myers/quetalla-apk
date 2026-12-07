import { apiDatos, apiPatch, apiPost } from "@/services/api";
import type { CrearPedidoDatos, PedidoDetalle } from "@/types/order";

type RespuestaDatos<T> = { datos: T };

export function listarMisPedidos(
  token: string,
  signal?: AbortSignal,
): Promise<PedidoDetalle[]> {
  return apiDatos<PedidoDetalle[]>("/api/pedidos", undefined, {
    token,
    signal,
    timeoutMs: 20000,
  });
}

/** Seguimiento público por token: no requiere sesión. */
export function obtenerPedido(
  tokenPedido: string,
  signal?: AbortSignal,
): Promise<PedidoDetalle> {
  return apiDatos<PedidoDetalle>(
    `/api/pedidos/${encodeURIComponent(tokenPedido)}`,
    undefined,
    { signal, timeoutMs: 20000 },
  );
}

export async function crearPedido(
  datos: CrearPedidoDatos,
  token?: string | null,
): Promise<{ id: string; token: string }> {
  const respuesta = await apiPost<RespuestaDatos<{ id: string; token: string }>>(
    "/api/pedidos",
    datos,
    { token, timeoutMs: 30000 },
  );

  return respuesta.datos;
}

export async function cancelarPedido(
  tokenPedido: string,
  token?: string | null,
): Promise<PedidoDetalle> {
  const respuesta = await apiPatch<RespuestaDatos<PedidoDetalle>>(
    `/api/pedidos/${encodeURIComponent(tokenPedido)}`,
    {},
    { token },
  );

  return respuesta.datos;
}