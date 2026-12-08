export type TipoNegocio = "local" | "servicio" | "tienda" | "empresa";

export type DiaSemana =
  | "lunes"
  | "martes"
  | "miercoles"
  | "jueves"
  | "viernes"
  | "sabado"
  | "domingo";

export type ImagenNegocioTipo = "logo" | "portada" | "galeria";

export type HorarioNegocio = {
  dia: DiaSemana;
  apertura: string;
  cierre: string;
};

export type ImagenNegocio = {
  url: string;
  tipo: ImagenNegocioTipo;
  orden: number;
};

export type CategoriaRef = {
  nombre: string;
  slug: string;
  icono: string | null;
  esPrincipal: boolean;
};

export type Provincia = {
  nombre: string;
  slug: string;
};

export type Municipio = {
  nombre: string;
  slug: string;
  provincia: Provincia;
};

export type Negocio = {
  slug: string;
  nombre: string;
  tipo: TipoNegocio;
  /** Fecha de alta del negocio: ordena por recientes en Explorar. */
  creadoEn?: string;
  descripcionCorta: string;
  descripcion: string;
  direccion: string;
  telefono: string;
  whatsapp: string;
  correo: string;

  sitioWeb?: string;
  facebook?: string;
  instagram?: string;
  telegram?: string;

  municipio: Municipio;
  latitud?: number;
  longitud?: number;

  valoracionPromedio: number;
  totalResenas: number;

  destacado: boolean;
  verificado: boolean;
  /** Si el municipio tiene el reparto a domicilio activo. */
  repartoActivo: boolean;

  anioFundacion?: number;

  categorias: CategoriaRef[];
  imagenes: ImagenNegocio[];
  horarios: HorarioNegocio[];
  amenidades: string[];
  etiquetas: string[];
  metodosPago: string[];
};

export function portadaDe(n: Negocio): string {
  return (
    n.imagenes.find((i) => i.tipo === "portada")?.url ??
    n.imagenes[0]?.url ??
    ""
  );
}

export function logoDe(n: Negocio): string {
  return n.imagenes.find((i) => i.tipo === "logo")?.url ?? portadaDe(n);
}

/**
 * Un negocio puede no tener categorías asociadas (datos incompletos en la
 * base). Antes esto devolvía `undefined` y la tarjeta rompía al leer `.icono`.
 */
export const CATEGORIA_DESCONOCIDA: CategoriaRef = {
  nombre: "Sin categoría",
  slug: "sin-categoria",
  icono: null,
  esPrincipal: false,
};

export function categoriaPrincipalDe(n: Negocio): CategoriaRef {
  return (
    n.categorias.find((c) => c.esPrincipal) ??
    n.categorias[0] ??
    CATEGORIA_DESCONOCIDA
  );
}

export function horarioDe(
  n: Negocio,
  dia: DiaSemana,
): HorarioNegocio | undefined {
  return n.horarios.find((h) => h.dia === dia);
}
