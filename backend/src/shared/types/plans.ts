/**
 * Planes de suscripción y su asignación desde administración.
 * Los precios quedan en 0 («por definir») hasta que se elija una pasarela.
 */

export const CLAVES_PLAN = [
  "comprador",
  "negocio",
  "negocio-pro",
  "mensajero",
] as const;

export type ClavePlan = (typeof CLAVES_PLAN)[number];

export type MonedaPlan = "CUP" | "USD" | "MLC";

export type EstadoSuscripcion =
  | "pendiente_pago"
  | "activa"
  | "por_vencer"
  | "vencida"
  | "cancelada";

export type LimitesPlan = {
  negocios: number | null;
  productos: number | null;
  empleos: number | null;
  eventos: number | null;
};

export type PlanSuscripcion = {
  clave: ClavePlan;
  nombre: string;
  /** Meses que dura una asignación. `null` = no vence. */
  duracionMeses: number | null;
  precio: number;
  moneda: MonedaPlan;
  /** `true` si el plan se paga; los gratis no usan WhatsApp de pago. */
  pago: boolean;
  limites: LimitesPlan;
  /** Rol que debe tener la cuenta. `null` = cualquier cuenta. */
  rolRequerido: "empresario" | "mensajero" | null;
};

/** Catálogo del servidor: solo lo que hace falta para asignar y comprobar. */
export const PLANES_SUSCRIPCION: Record<ClavePlan, PlanSuscripcion> = {
  comprador: {
    clave: "comprador",
    nombre: "Gratis",
    duracionMeses: null,
    precio: 0,
    moneda: "CUP",
    pago: false,
    // 0 = no puede publicar. El plan Gratis es solo para comprar.
    limites: { negocios: 0, productos: 0, empleos: 0, eventos: 0 },
    rolRequerido: null,
  },
  negocio: {
    clave: "negocio",
    nombre: "Negocio",
    duracionMeses: 1,
    precio: 0,
    moneda: "CUP",
    pago: true,
    limites: { negocios: 1, productos: 20, empleos: 2, eventos: 2 },
    rolRequerido: "empresario",
  },
  "negocio-pro": {
    clave: "negocio-pro",
    nombre: "Negocio Pro",
    duracionMeses: 1,
    precio: 0,
    moneda: "CUP",
    pago: true,
    limites: { negocios: 2, productos: null, empleos: 6, eventos: 6 },
    rolRequerido: "empresario",
  },
  mensajero: {
    clave: "mensajero",
    nombre: "Mensajero",
    duracionMeses: null,
    precio: 0,
    moneda: "CUP",
    pago: false,
    // 0 = no puede publicar. El plan Mensajero es solo para repartir.
    limites: { negocios: 0, productos: 0, empleos: 0, eventos: 0 },
    rolRequerido: "mensajero",
  },
};

export function esClavePlan(valor: string): valor is ClavePlan {
  return (CLAVES_PLAN as readonly string[]).includes(valor);
}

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
