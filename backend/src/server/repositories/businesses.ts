import { sql } from "@/server/database/client";
import type { Negocio } from "@/shared/types/business";

/**
 * Backend · repositorio de negocios.
 * Aquí vive TODO el SQL; el resto de la aplicación trabaja con `Negocio`.
 */

type NegocioRow = {
  slug: string;
  nombre: string;
  tipo: string;
  descripcioncorta: string;
  descripcion: string;
  direccion: string;
  telefono: string;
  whatsapp: string;
  correo: string;
  sitioweb: string | null;
  facebook: string | null;
  instagram: string | null;
  telegram: string | null;
  valoracionpromedio: number;
  totalresenas: number;
  creadoen: Date;
  destacado: boolean;
  verificado: boolean;
  reparto_activo: boolean;
  latitud: number | null;
  longitud: number | null;
  aniofundacion: number | null;
  municipio_nombre: string;
  municipio_slug: string;
  provincia_nombre: string;
  provincia_slug: string;
  categorias: Negocio["categorias"];
  imagenes: Negocio["imagenes"];
  horarios: Negocio["horarios"];
  amenidades: string[];
  etiquetas: string[];
  metodospago: string[];
};

function mapRow(row: NegocioRow): Negocio {
  return {
    slug: row.slug,
    nombre: row.nombre,
    tipo: row.tipo as Negocio["tipo"],
    descripcionCorta: row.descripcioncorta,
    descripcion: row.descripcion,
    direccion: row.direccion,
    telefono: row.telefono,
    whatsapp: row.whatsapp,
    correo: row.correo,
    sitioWeb: row.sitioweb ?? undefined,
    facebook: row.facebook ?? undefined,
    instagram: row.instagram ?? undefined,
    telegram: row.telegram ?? undefined,
    municipio: {
      nombre: row.municipio_nombre,
      slug: row.municipio_slug,
      provincia: {
        nombre: row.provincia_nombre,
        slug: row.provincia_slug,
      },
    },
    latitud: row.latitud ?? undefined,
    longitud: row.longitud ?? undefined,
    valoracionPromedio: row.valoracionpromedio,
    totalResenas: row.totalresenas,
    creadoEn: row.creadoen.toISOString(),
    destacado: row.destacado,
    verificado: row.verificado,
    repartoActivo: row.reparto_activo,
    anioFundacion: row.aniofundacion ?? undefined,
    categorias: row.categorias ?? [],
    imagenes: row.imagenes ?? [],
    horarios: row.horarios ?? [],
    amenidades: row.amenidades ?? [],
    etiquetas: row.etiquetas ?? [],
    metodosPago: row.metodospago ?? [],
  };
}

const CAMPOS = sql`
  n.slug, n.nombre, n.tipo,
  n.descripcioncorta, n.descripcion,
  n.direccion, n.telefono, n.whatsapp, n.correo,
  n.sitioweb, n.facebook, n.instagram, n.telegram,
  n.valoracionpromedio::float AS valoracionpromedio,
  n.totalresenas,
  n.creadoen,
  n.destacado, n.verificado,
  m.mensajeriaactiva AS reparto_activo,
  n.latitud::float AS latitud,
  n.longitud::float AS longitud,
  n.aniofundacion,
  m.nombre AS municipio_nombre,
  m.slug   AS municipio_slug,
  p.nombreprovincia AS provincia_nombre,
  p.slug   AS provincia_slug,
  COALESCE((
    SELECT json_agg(json_build_object(
      'nombre', c.nombrecategoria,
      'slug',   c.slug,
      'icono',  c.icono,
      'esPrincipal', cn.esprincipal
    ) ORDER BY cn.esprincipal DESC)
    FROM categorianegocio cn
    JOIN categoria c ON c.idcategoria = cn.categoriaidcategoria
    WHERE cn.negocioidnegocio = n.idnegocio
  ), '[]'::json) AS categorias,
  COALESCE((
    SELECT json_agg(json_build_object(
      'url', i.url,
      'tipo', i.tipo,
      'orden', i.orden
    ) ORDER BY i.orden)
    FROM imagennegocio i
    WHERE i.negocioidnegocio = n.idnegocio
  ), '[]'::json) AS imagenes,
  COALESCE((
    SELECT json_agg(json_build_object(
      'dia', h.dia,
      'apertura', to_char(h.apertura, 'HH24:MI'),
      'cierre',   to_char(h.cierre,   'HH24:MI')
    ))
    FROM horarionegocio h
    WHERE h.negocioidnegocio = n.idnegocio
  ), '[]'::json) AS horarios,
  COALESCE((
    SELECT json_agg(a.nombreamenidad)
    FROM amenidadnegocio an
    JOIN amenidad a ON a.idamenidad = an.amenidadidamenidad
    WHERE an.negocioidnegocio = n.idnegocio
  ), '[]'::json) AS amenidades,
  COALESCE((
    SELECT json_agg(e.nombreetiqueta)
    FROM etiquetanegocio en
    JOIN etiqueta e ON e.idetiqueta = en.etiquetaidetiqueta
    WHERE en.negocioidnegocio = n.idnegocio
  ), '[]'::json) AS etiquetas,
  COALESCE((
    SELECT json_agg(mp.nombremetodopago)
    FROM negociometodopago nmp
    JOIN metodopago mp ON mp.idmetodopago = nmp.metodopagoidmetodopago
    WHERE nmp.negocioidnegocio = n.idnegocio
  ), '[]'::json) AS metodospago
`;

const FROM = sql`
  FROM negocio n
  JOIN municipio m ON m.idmunicipio = n.municipioidmunicipio
  JOIN provincia p ON p.idprovincia = m.provinciaidprovincia
`;

export async function findNegocioBySlug(slug: string): Promise<Negocio | null> {
  const rows = await sql<NegocioRow[]>`
    SELECT ${CAMPOS}
    ${FROM}
    WHERE n.slug = ${slug}
      AND n.eliminadoen IS NULL
      AND n.suspendidoen IS NULL
    LIMIT 1
  `;

  const row = rows[0];

  return row ? mapRow(row) : null;
}

type FindNegociosOptions = {
  busqueda?: string;
  limite?: number;
};

export async function findNegocios({
  busqueda,
  limite = 60,
}: FindNegociosOptions = {}): Promise<Negocio[]> {
  const patron = busqueda ? `%${busqueda}%` : null;

  const rows = await sql<NegocioRow[]>`
    SELECT ${CAMPOS}
    ${FROM}
    ${
      patron
        ? sql`WHERE n.eliminadoen IS NULL AND n.suspendidoen IS NULL AND (n.nombre ILIKE ${patron} OR n.descripcioncorta ILIKE ${patron})`
        : sql`WHERE n.eliminadoen IS NULL AND n.suspendidoen IS NULL`
    }
    ORDER BY n.nombre ASC
    LIMIT ${limite}
  `;

  return rows.map(mapRow);
}

export async function findNegociosDestacados(limite = 12): Promise<Negocio[]> {
  const rows = await sql<NegocioRow[]>`
    SELECT ${CAMPOS}
    ${FROM}
    WHERE n.destacado = true
      AND n.eliminadoen IS NULL
      AND n.suspendidoen IS NULL
    ORDER BY n.valoracionpromedio DESC, n.nombre ASC
    LIMIT ${limite}
  `;

  return rows.map(mapRow);
}
