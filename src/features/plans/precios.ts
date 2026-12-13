import {
  MESES_POR_PERIODO,
  type PeriodoPago,
  type Plan,
} from "@/types/plan";

/** Texto corto que acompaña al importe: /mes, /semestre o /año. */
export const SUFIJO_PERIODO: Record<PeriodoPago, string> = {
  mensual: "mes",
  semestral: "semestre",
  anual: "año",
};

/** Importe del plan para una forma de pago, o `null` si no se ofrece. */
export function precioDelPeriodo(
  plan: Plan,
  periodo: PeriodoPago,
): number | null {
  return plan.precios?.[periodo] ?? null;
}

/** Precio equivalente por mes, para comparar periodos largos. */
export function precioMensualEquivalente(
  plan: Plan,
  periodo: PeriodoPago,
): number | null {
  const precio = precioDelPeriodo(plan, periodo);

  if (precio === null) return null;

  return precio / MESES_POR_PERIODO[periodo];
}

/** Dinero que se ahorra frente a pagar el mismo tiempo mes a mes. */
export function ahorroDelPeriodo(plan: Plan, periodo: PeriodoPago): number {
  const precio = precioDelPeriodo(plan, periodo);
  const mensual = precioDelPeriodo(plan, "mensual");

  if (precio === null || mensual === null) return 0;

  const sinDescuento = mensual * MESES_POR_PERIODO[periodo];

  return Math.max(0, sinDescuento - precio);
}
