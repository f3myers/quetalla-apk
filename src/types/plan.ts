/**
 * Estructura de los planes de suscripción.
 * Cada plan define precios por periodo y los beneficios que activa en la app.
 */

export const CLAVES_PLAN = [
  "comprador",
  "negocio",
  "negocio-pro",
  "mensajero",
] as const;

export type ClavePlan = (typeof CLAVES_PLAN)[number];

export type MonedaPlan = "CUP" | "USD" | "MLC";

/** Formas de pago disponibles para los planes de negocio. */
export const PERIODOS_PAGO = ["mensual", "semestral", "anual"] as const;

export type PeriodoPago = (typeof PERIODOS_PAGO)[number];

/** Meses que cubre cada forma de pago. */
export const MESES_POR_PERIODO: Record<PeriodoPago, number> = {
  mensual: 1,
  semestral: 6,
  anual: 12,
};

/** A quién está dirigido el plan. */
export type PublicoPlan = "comprador" | "empresario" | "mensajero";

/** Beneficio que se muestra en la lista, incluido o no en el plan. */
export type BeneficioPlan = {
  texto: string;
  incluido: boolean;
};

/** Límites de publicación. `null` significa sin límite. */
export type LimitesPlan = {
  negocios: number | null;
  productos: number | null;
  empleos: number | null;
  eventos: number | null;
};

/** Importe de cada forma de pago. Un periodo ausente no se ofrece. */
export type PreciosPlan = Partial<Record<PeriodoPago, number>>;

export type Plan = {
  clave: ClavePlan;
  nombre: string;
  publico: PublicoPlan;
  /** Frase corta para la tarjeta. */
  resumen: string;
  /** Moneda de todos los importes del plan. */
  moneda: MonedaPlan;
  /** Precios por forma de pago. Los planes gratis no los llevan. */
  precios?: PreciosPlan;
  /** Texto de la etiqueta de precio cuando no hay importes. */
  precioTexto?: string;
  /** El plan que se resalta en la lista. */
  destacado?: boolean;
  /** `true` si se paga por WhatsApp; los gratis no lo muestran. */
  pago?: boolean;
  limites: LimitesPlan;
  beneficios: BeneficioPlan[];
  /** Botón de la tarjeta. */
  accion: {
    etiqueta: string;
    /** Ruta de la app a la que lleva el botón. */
    ruta: string;
  };
  /** Nombre del rol que se necesita para contratarlo, si hay uno. */
  rolRequerido?: "empresario" | "mensajero";
};

/** Estados de una suscripción asignada por administración. */
export const ESTADOS_SUSCRIPCION = [
  "pendiente_pago",
  "activa",
  "por_vencer",
  "vencida",
  "cancelada",
] as const;

export type EstadoSuscripcion = (typeof ESTADOS_SUSCRIPCION)[number];

export const ETIQUETAS_ESTADO_SUSCRIPCION: Record<EstadoSuscripcion, string> = {
  pendiente_pago: "Pendiente de pago",
  activa: "Activo",
  por_vencer: "Por vencer",
  vencida: "Vencido",
  cancelada: "Cancelado",
};

/** Suscripción tal como la devuelve la API de administración. */
export type Suscripcion = {
  id: string;
  usuarioId: string;
  usuario: string;
  correo: string;
  planClave: ClavePlan;
  planNombre: string;
  estado: EstadoSuscripcion;
  precio: number;
  moneda: MonedaPlan;
  iniciaEn: string;
  venceEn: string | null;
  asignadaPor: string | null;
  canceladaEn: string | null;
  motivoCancelacion: string | null;
  notas: string | null;
  creadoEn: string;
};
