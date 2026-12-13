import { sql } from "@/server/database/client";

/**
 * Backend · eventos visibles en Explorar: los que aún no han pasado, de
 * negocios activos.
 */

export type EventoPublico = {
  id: string;
  negocioSlug: string;
  negocio: string;
  titulo: string;
  descripcion: string;
  fecha: string;
  hora: string | null;
  ubicacion: string;
  precio: number | null;
  descuento: number | null;
  moneda: string;
  imagen: string | null;
  destacado: boolean;
};

type FilaEvento = {
  id: string;
  negocio_slug: string;
  negocio: string;
  titulo: string;
  descripcion: string;
  fecha: string;
  hora: string | null;
  ubicacion: string;
  precio: number | null;
  descuento: number | null;
  moneda: string;
  imagen: string | null;
  destacado: boolean;
};

export async function listarEventosPublicos(): Promise<EventoPublico[]> {
  const filas = await sql<FilaEvento[]>`
    select
      e.idevento as id,
      n.slug as negocio_slug,
      n.nombre as negocio,
      e.titulo,
      e.descripcionevento as descripcion,
      to_char(e.fecha, 'YYYY-MM-DD') as fecha,
      to_char(e.hora, 'HH24:MI') as hora,
      e.ubicacion,
      e.precio::float as precio,
      e.descuento,
      mo.codigo as moneda,
      e.destacado,
      (
        select i.url
          from imagenevento i
         where i.eventoidevento = e.idevento
           and i.tipo = 'portada'
         order by i.orden
         limit 1
      ) as imagen
      from evento e
      join negocio n on n.idnegocio = e.negocioidnegocio
      join moneda mo on mo.idmoneda = e.monedaidmoneda
     where n.eliminadoen is null
       and n.suspendidoen is null
       and e.fecha >= current_date
     order by e.fecha, e.hora nulls last
     limit 200
  `;

  return filas.map((fila) => ({
    id: fila.id,
    negocioSlug: fila.negocio_slug,
    negocio: fila.negocio,
    titulo: fila.titulo,
    descripcion: fila.descripcion,
    fecha: fila.fecha,
    hora: fila.hora,
    ubicacion: fila.ubicacion,
    precio: fila.precio,
    descuento: fila.descuento,
    moneda: fila.moneda,
    imagen: fila.imagen,
    destacado: fila.destacado,
  }));
}
