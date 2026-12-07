import type { Negocio } from "@/shared/types/business";

type MunicipioRef = {
  nombre: string;
  provincia: { nombre: string };
} | null;

/**
 * Cercanía de un negocio respecto al municipio de la cuenta:
 * 2 = mismo municipio, 1 = misma provincia, 0 = resto.
 */
export function prioridadCercania(
  negocio: Pick<Negocio, "municipio">,
  municipio: MunicipioRef,
): number {
  if (!municipio) return 0;

  const mismoMunicipio =
    negocio.municipio.nombre === municipio.nombre &&
    negocio.municipio.provincia.nombre === municipio.provincia.nombre;

  if (mismoMunicipio) return 2;

  return negocio.municipio.provincia.nombre === municipio.provincia.nombre
    ? 1
    : 0;
}

/** Ordena por cercanía y, dentro de cada grupo, por nombre. */
export function ordenarNegociosPorCercania(
  negocios: Negocio[],
  municipio: MunicipioRef,
): Negocio[] {
  if (!municipio) return negocios;

  return [...negocios].sort(
    (a, b) =>
      prioridadCercania(b, municipio) - prioridadCercania(a, municipio) ||
      a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" }),
  );
}
