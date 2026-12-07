import type { EstadoPedido } from "@/shared/types/orders";

export const ETIQUETA_ESTADO: Record<EstadoPedido, string> = {
  pendiente: "Pendiente",
  asignado: "Asignado a un mensajero",
  preparando: "En preparación",
  recogido: "Recogido",
  en_camino: "En camino",
  entregado: "Entregado",
  cancelado: "Cancelado",
};

export const ORDEN_ESTADOS: EstadoPedido[] = [
  "pendiente",
  "asignado",
  "preparando",
  "recogido",
  "en_camino",
  "entregado",
];

export function claseEstado(estado: EstadoPedido): string {
  switch (estado) {
    case "entregado":
      return "bg-emerald-50 text-emerald-700 ring-emerald-100";
    case "cancelado":
      return "bg-red-50 text-red-700 ring-red-100";
    case "pendiente":
      return "bg-amber-50 text-amber-700 ring-amber-100";
    default:
      return "bg-violet-50 text-violet-700 ring-violet-100";
  }
}

/**
 * Estados que administración puede aplicar sobre un pedido abierto.
 * Los de recogida no pasan por mensajería; los de domicilio solo avanzan
 * cuando ya hay un mensajero asignado.
 */
export function siguientesEstadosAdmin(
  estado: EstadoPedido,
  tipoEntrega: "domicilio" | "recogida",
  asignado: boolean,
): EstadoPedido[] {
  if (estado === "entregado" || estado === "cancelado") return [];

  if (tipoEntrega === "recogida") {
    if (estado === "pendiente") return ["preparando"];
    if (estado === "preparando") return ["entregado"];
    return [];
  }

  if (!asignado) return [];

  switch (estado) {
    case "asignado":
      return ["preparando", "recogido"];
    case "preparando":
      return ["recogido", "entregado"];
    case "recogido":
      return ["en_camino", "entregado"];
    case "en_camino":
      return ["entregado"];
    default:
      return [];
  }
}

export function formatearFecha(iso: string): string {
  return new Date(iso).toLocaleString("es-ES", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}
