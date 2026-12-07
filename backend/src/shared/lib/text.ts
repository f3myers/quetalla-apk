/** Normaliza para comparar sin mayúsculas ni acentos. */
export function normalizarTexto(valor: string): string {
  return valor
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/** Ordena textos en español ignorando mayúsculas y acentos. */
export function compararTexto(a: string, b: string): number {
  return a.localeCompare(b, "es", { sensitivity: "base" });
}
