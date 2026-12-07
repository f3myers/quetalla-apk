/** Espejo de `src/shared/types/orders.ts` de la web. */

export type EstadoPedido =
  | "pendiente"
  | "asignado"
  | "preparando"
  | "recogido"
  | "en_camino"
  | "entregado"
  | "cancelado";

export type TipoEntrega = "domicilio" | "recogida";

export const ETIQUETAS_ESTADO_PEDIDO: Record<EstadoPedido, string> = {
  pendiente: "Pendiente",
  asignado: "Asignado",
  preparando: "Preparando",
  recogido: "Recogido",
  en_camino: "En camino",
  entregado: "Entregado",
  cancelado: "Cancelado",
};

export type PedidoItem = {
  nombreProducto: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  negocio: string;
  negocioSlug: string;
};

export type PedidoDetalle = {
  id: string;
  token: string;
  estado: EstadoPedido;
  tipoEntrega: TipoEntrega;
  moneda: string;
  subtotal: number;
  importeMensajeria: number;
  impuestoQueTalla: number;
  total: number;
  cobrado: boolean;
  direccionEntrega: string | null;
  referenciaEntrega: string | null;
  observaciones: string | null;
  fechaSolicitada: string;
  fechaEntrega: string | null;
  creadoEn: string;
  municipio: string;
  contacto: {
    nombre: string;
    correo: string;
    telefono: string;
  };
  items: PedidoItem[];
  historial: {
    estado: EstadoPedido;
    observacion: string | null;
    actorRol: string;
    creadoEn: string;
  }[];
  reparto: {
    estado: string;
    mensajero: string | null;
  } | null;
};

export type CrearPedidoDatos = {
  items: { productoId: string; cantidad: number }[];
  tipoEntrega: TipoEntrega;
  contacto: { nombre: string; correo: string; telefono: string };
  direccion?: string | null;
  referencia?: string | null;
  observaciones?: string | null;
  fechaSolicitada?: string | null;
};