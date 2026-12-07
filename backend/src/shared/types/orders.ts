export type EstadoPedido =
  | "pendiente"
  | "asignado"
  | "preparando"
  | "recogido"
  | "en_camino"
  | "entregado"
  | "cancelado";

export type TipoEntrega = "domicilio" | "recogida";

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
  /** Código de la moneda del pedido (CUP, USD, MLC…). */
  moneda: string;
  subtotal: number;
  importeMensajeria: number;
  /** Impuesto QueTalla aplicado sobre el subtotal (0 si no se aplicó). */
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

/** Resumen que ve un mensajero en el pool: sin dirección ni teléfono. */
export type PedidoEnPool = {
  pedidoId: string;
  negocio: string;
  municipio: string;
  importeReparto: number;
  fechaSolicitada: string;
  total: number;
};

export type RepartoAsignado = PedidoEnPool & {
  estado: EstadoPedido;
  direccion: string | null;
  telefono: string;
  referencia: string | null;
  observaciones: string | null;
  cobrado: boolean;
};
