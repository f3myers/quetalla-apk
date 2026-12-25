import { randomUUID } from "node:crypto";
import type postgres from "postgres";
import { sql } from "@/server/database/client";
import { borrarImagenSiNoSeUsa } from "@/server/uploads";

/**
 * Backend · eventos de los negocios del usuario.
 * Igual que en productos y ofertas, la pertenencia se comprueba con
 * `negocio.usuarioidusuario` en todas las escrituras.
 */

type Db = postgres.Sql | postgres.TransactionSql;

export type EventoPropio = {
  id: string;
  negocioId: string;
  negocio: string;
  titulo: string;
  descripcion: string;
  fecha: string;
  hora: string | null;
  ubicacion: string;
  precio: number | null;
  descuento: number | null;
  monedaId: string;
  moneda: string;
  imagen: string | null;
  creadoEn: string;
};

export type DatosEvento = {
  negocioId: string;
  titulo: string;
  descripcion: string;
  fecha: string;
  hora: string | null;
  ubicacion: string;
  precio: number | null;
  descuento: number | null;
  monedaId: string;
  imagen: string | null;
};

type FilaEvento = {
  idevento: string;
  negocioidnegocio: string;
  negocio: string;
  titulo: string;
  descripcion: string;
  fecha: string;
  hora: string | null;
  ubicacion: string;
  precio: number | null;
  descuento: number | null;
  moneda_id: string;
  moneda: string;
  imagen: string | null;
  creadoen: Date;
};

const CAMPOS = sql`
  e.idevento, e.negocioidnegocio, n.nombre as negocio,
  e.titulo, e.descripcionevento as descripcion,
  to_char(e.fecha, 'YYYY-MM-DD') as fecha,
  to_char(e.hora, 'HH24:MI') as hora,
  e.ubicacion, e.precio::float as precio, e.descuento,
  m.idmoneda as moneda_id, m.codigo as moneda,
  (
    select i.url
      from imagenevento i
     where i.eventoidevento = e.idevento
       and i.tipo = 'portada'
     order by i.orden
     limit 1
  ) as imagen,
  e.creadoen
`;

const DESDE = sql`
  from evento e
  join negocio n on n.idnegocio = e.negocioidnegocio
  join moneda m on m.idmoneda = e.monedaidmoneda
`;

function mapear(fila: FilaEvento): EventoPropio {
  return {
    id: fila.idevento,
    negocioId: fila.negocioidnegocio,
    negocio: fila.negocio,
    titulo: fila.titulo,
    descripcion: fila.descripcion,
    fecha: fila.fecha,
    hora: fila.hora,
    ubicacion: fila.ubicacion,
    precio: fila.precio,
    descuento: fila.descuento,
    monedaId: fila.moneda_id,
    moneda: fila.moneda,
    imagen: fila.imagen,
    creadoEn: fila.creadoen.toISOString(),
  };
}

async function obtenerEvento(
  db: Db,
  usuarioId: string,
  eventoId: string,
): Promise<EventoPropio | null> {
  const filas = await db<FilaEvento[]>`
    select ${CAMPOS}
    ${DESDE}
    where e.idevento = ${eventoId}
      and n.usuarioidusuario = ${usuarioId}
      and n.eliminadoen is null
    limit 1
  `;

  return filas[0] ? mapear(filas[0]) : null;
}

/**
 * La portada del evento vive en `imagenevento`: se reemplaza la anterior y la
 * nueva va al final del orden para no chocar con la galería.
 */
async function guardarPortada(
  tx: postgres.TransactionSql,
  eventoId: string,
  url: string | null,
): Promise<string[]> {
  const previas = await tx<{ url: string }[]>`
    select url
      from imagenevento
     where eventoidevento = ${eventoId}
       and tipo = 'portada'
  `;

  await tx`delete from imagenevento where eventoidevento = ${eventoId} and tipo = 'portada'`;

  if (url) {
    const orden = await tx<{ siguiente: number }[]>`
      select coalesce(max(orden), -1) + 1 as siguiente
        from imagenevento
       where eventoidevento = ${eventoId}
    `;

    await tx`
      insert into imagenevento (idimagenevento, eventoidevento, url, tipo, orden)
      values (${randomUUID()}, ${eventoId}, ${url}, 'portada', ${orden[0]?.siguiente ?? 0})
    `;
  }

  return previas.map((fila) => fila.url);
}

export async function listarEventosDeUsuario(
  usuarioId: string,
): Promise<EventoPropio[]> {
  const filas = await sql<FilaEvento[]>`
    select ${CAMPOS}
    ${DESDE}
    where n.usuarioidusuario = ${usuarioId}
      and n.eliminadoen is null
    order by e.fecha desc, e.hora desc nulls last
    limit 200
  `;

  return filas.map(mapear);
}

export async function crearEvento(
  usuarioId: string,
  datos: DatosEvento,
): Promise<EventoPropio | null> {
  return sql.begin(async (tx) => {
    const negocio = await tx<{ idnegocio: string }[]>`
      select idnegocio
        from negocio
       where idnegocio = ${datos.negocioId}
         and usuarioidusuario = ${usuarioId}
         and eliminadoen is null
         and suspendidoen is null
       limit 1
    `;

    if (!negocio[0]) return null;

    const id = randomUUID();

    await tx`
      insert into evento (
        idevento, titulo, descripcionevento, fecha, hora, ubicacion,
        precio, descuento, negocioidnegocio, monedaidmoneda
      ) values (
        ${id}, ${datos.titulo}, ${datos.descripcion}, ${datos.fecha}::date,
        ${datos.hora}::time, ${datos.ubicacion}, ${datos.precio},
        ${datos.descuento}, ${datos.negocioId}, ${datos.monedaId}
      )
    `;

    await guardarPortada(tx, id, datos.imagen);

    return obtenerEvento(tx, usuarioId, id);
  });
}

export async function actualizarEvento(
  usuarioId: string,
  eventoId: string,
  datos: DatosEvento,
): Promise<EventoPropio | null> {
  const anteriores: string[] = [];

  const evento = await sql.begin(async (tx) => {
    const filas = await tx<{ idevento: string }[]>`
      update evento e
         set negocioidnegocio = ${datos.negocioId},
             titulo = ${datos.titulo},
             descripcionevento = ${datos.descripcion},
             fecha = ${datos.fecha}::date,
             hora = ${datos.hora}::time,
             ubicacion = ${datos.ubicacion},
             precio = ${datos.precio},
             descuento = ${datos.descuento},
             monedaidmoneda = ${datos.monedaId},
             actualizadoen = now()
        from negocio n
       where e.idevento = ${eventoId}
         and e.negocioidnegocio = n.idnegocio
         and n.usuarioidusuario = ${usuarioId}
         and n.eliminadoen is null
         and n.suspendidoen is null
         and exists (
           select 1 from negocio destino
            where destino.idnegocio = ${datos.negocioId}
              and destino.usuarioidusuario = ${usuarioId}
              and destino.eliminadoen is null
              and destino.suspendidoen is null
         )
      returning e.idevento
    `;

    if (!filas[0]) return null;

    anteriores.push(...(await guardarPortada(tx, eventoId, datos.imagen)));

    return obtenerEvento(tx, usuarioId, eventoId);
  });

  if (evento) {
    for (const url of anteriores) {
      if (url !== datos.imagen) await borrarImagenSiNoSeUsa(url);
    }
  }

  return evento;
}

/** `evento` no tiene borrado lógico: se eliminan también sus imágenes y etiquetas. */
export async function eliminarEvento(
  usuarioId: string,
  eventoId: string,
): Promise<boolean> {
  const imagenes = await sql.begin(async (tx) => {
    const filas = await tx<{ idevento: string }[]>`
      select e.idevento
        from evento e
        join negocio n on n.idnegocio = e.negocioidnegocio
       where e.idevento = ${eventoId}
         and n.usuarioidusuario = ${usuarioId}
         and n.eliminadoen is null
         and n.suspendidoen is null
       limit 1
    `;

    if (!filas[0]) return null;

    const urls = await tx<{ url: string }[]>`
      select url from imagenevento where eventoidevento = ${eventoId}
    `;

    await tx`delete from imagenevento where eventoidevento = ${eventoId}`;
    await tx`delete from etiquetaevento where eventoidevento = ${eventoId}`;
    await tx`delete from evento where idevento = ${eventoId}`;

    return urls.map((fila) => fila.url);
  });

  if (imagenes === null) return false;

  for (const url of imagenes) {
    await borrarImagenSiNoSeUsa(url);
  }

  return true;
}
