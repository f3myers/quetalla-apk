import { apiDatos } from "@/services/api";
import type {
  ClavePlan,
  EstadoSuscripcion,
  LimitesPlan,
  MonedaPlan,
} from "@/types/plan";

/** Plan efectivo de la cuenta, tal como lo devuelve la API. */
export type MiPlan = {
  suscripcionId: string | null;
  plan: {
    clave: ClavePlan;
    nombre: string;
    pago: boolean;
    precio: number;
    moneda: MonedaPlan;
    limites: LimitesPlan;
  };
  estado: EstadoSuscripcion;
  iniciaEn: string | null;
  venceEn: string | null;
  /** `true` si conserva el plan por haber publicado antes de los planes. */
  heredado: boolean;
};

/** GET /api/suscripcion · plan vigente y vencimiento. */
export function obtenerMiPlan(
  token: string,
  signal?: AbortSignal,
): Promise<MiPlan> {
  return apiDatos<MiPlan>("/api/suscripcion", undefined, { token, signal });
}
