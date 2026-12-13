/**
 * Formato único de importes: dos decimales en español y el código de la
 * moneda del pedido. El dólar y el euro usan su símbolo habitual.
 */
const SIMBOLOS: Record<string, string> = {
  USD: "US$",
  EUR: "€",
};

/** Importe sin decimales, para las tarjetas y el detalle de producto. */
export function formatearNumero(valor: number): string {
  const numero = Math.round(Number.isFinite(valor) ? valor : 0);
  const signo = numero < 0 ? "-" : "";
  const digitos = String(Math.abs(numero));

  // Punto de miles fijo: no depende de los datos de idioma del dispositivo.
  return `${signo}${digitos.replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

/** Redondeo monetario a dos decimales, igual que en el servidor. */
export function redondearDinero(valor: number): number {
  return Math.round(valor * 100) / 100;
}

/** Precio tras aplicar un descuento de oferta en porcentaje (0-100). */
export function precioConDescuento(
  precio: number,
  descuento: number | null | undefined,
): number {
  const porcentaje = Math.min(100, Math.max(0, descuento ?? 0));
  return redondearDinero(precio * (1 - porcentaje / 100));
}

/** Rango de salario de una oferta de empleo, o «a convenir» si no hay cifra. */export function formatearRangoSalario(
  minimo: number | null,
  maximo: number | null,
  moneda: string | null | undefined,
): string {
  if (minimo === null && maximo === null) return "Salario a convenir";

  if (minimo !== null && maximo !== null) {
    return `${formatearDinero(minimo, moneda)} – ${formatearDinero(maximo, moneda)}`;
  }

  return formatearDinero((minimo ?? maximo) as number, moneda);
}

export function formatearDinero(
  valor: number,
  moneda: string | null | undefined,
): string {
  const codigo = (moneda ?? "CUP").trim().toUpperCase() || "CUP";
  const importe = new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(valor) ? valor : 0);

  return `${importe} ${SIMBOLOS[codigo] ?? codigo}`;
}
