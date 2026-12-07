/**
 * Estado de un producto del catálogo. El empresario lo elige al publicarlo:
 * solo «disponible» se puede enviar a domicilio; «por encargo» se recoge en
 * el negocio; «vitrina» se muestra sin poder pedirse, y «agotado» tampoco se
 * puede comprar.
 */
export type EstadoProducto = "disponible" | "encargo" | "vitrina" | "agotado";

export const ESTADOS_PRODUCTO: {
  valor: EstadoProducto;
  etiqueta: string;
  ayuda: string;
}[] = [
  {
    valor: "disponible",
    etiqueta: "Disponible",
    ayuda: "Se puede comprar ahora y llega por mensajería.",
  },
  {
    valor: "encargo",
    etiqueta: "Por encargo",
    ayuda: "Se hace al pedirlo: solo recogida en el negocio.",
  },
  {
    valor: "vitrina",
    etiqueta: "Solo vitrina",
    ayuda: "Se muestra en el catálogo, pero no se puede pedir: el negocio lo ofrece en tienda.",
  },
  {
    valor: "agotado",
    etiqueta: "Agotado",
    ayuda: "Se muestra en el catálogo, pero no se puede comprar.",
  },
];

/** Solo lo disponible y lo que se hace por encargo se puede pedir. */
export function esPedible(estado: EstadoProducto): boolean {
  return estado === "disponible" || estado === "encargo";
}

export function esEstadoProducto(valor: unknown): valor is EstadoProducto {
  return ESTADOS_PRODUCTO.some((estado) => estado.valor === valor);
}

export function etiquetaEstadoProducto(estado: EstadoProducto): string {
  return ESTADOS_PRODUCTO.find((opcion) => opcion.valor === estado)?.etiqueta ?? estado;
}
