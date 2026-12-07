/** Tipos y etiquetas de las ofertas de empleo (compartido con la UI). */

export type TipoEmpleo =
  | "tiempo_completo"
  | "medio_tiempo"
  | "temporal"
  | "practicas";

export type ModalidadEmpleo = "presencial" | "remoto" | "hibrido";

export const TIPOS_EMPLEO: { valor: TipoEmpleo; etiqueta: string }[] = [
  { valor: "tiempo_completo", etiqueta: "Tiempo completo" },
  { valor: "medio_tiempo", etiqueta: "Medio tiempo" },
  { valor: "temporal", etiqueta: "Temporal" },
  { valor: "practicas", etiqueta: "Prácticas" },
];

export const MODALIDADES_EMPLEO: { valor: ModalidadEmpleo; etiqueta: string }[] = [
  { valor: "presencial", etiqueta: "Presencial" },
  { valor: "remoto", etiqueta: "Remoto" },
  { valor: "hibrido", etiqueta: "Híbrido" },
];

export function etiquetaTipoEmpleo(valor: string): string {
  return TIPOS_EMPLEO.find((tipo) => tipo.valor === valor)?.etiqueta ?? valor;
}

export function etiquetaModalidad(valor: string | null): string {
  return MODALIDADES_EMPLEO.find((modalidad) => modalidad.valor === valor)?.etiqueta ?? "";
}
