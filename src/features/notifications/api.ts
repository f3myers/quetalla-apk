import { apiDatos, apiDelete, apiPatch } from "@/services/api";

export type Notificacion = {
  id: string;
  titulo: string;
  mensaje: string;
  tipo: string;
  leida: boolean;
  url: string | null;
  creadaEn: string;
};

export function listarNotificaciones(
  token: string,
  signal?: AbortSignal,
): Promise<Notificacion[]> {
  return apiDatos<Notificacion[]>("/api/notificaciones", undefined, {
    token,
    signal,
  });
}

export function marcarNotificacion(
  token: string,
  id?: string,
): Promise<unknown> {
  return apiPatch("/api/notificaciones", id ? { id } : { todas: true }, {
    token,
  });
}

export function eliminarNotificacion(
  token: string,
  id?: string,
): Promise<unknown> {
  return apiDelete("/api/notificaciones", { id }, { token });
}