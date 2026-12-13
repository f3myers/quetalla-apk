import { sql } from "@/server/database/client";
import type { MiResena, ResenaPublica } from "@/shared/types/review";

/**
 * Backend · reseñas de negocios.
 * Una cuenta deja como máximo una reseña por negocio (`resenaunica`); volver
 * a enviarla actualiza la anterior.
 */

type FilaResena = {
  idresena: string;
  valoracion: number;
  comentario: string | null;
  creadoen: Date;
  autor_nombre: string;
  autor_avatar: string | null;
};

const FECHA = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function mapResena(fila: FilaResena): ResenaPublica {
  return {
    id: fila.idresena,
    valoracion: fila.valoracion,
    comentario: fila.comentario,
    fecha: FECHA.format(fila.creadoen),
    autor: {
      nombre: fila.autor_nombre,
      avatar: fila.autor_avatar,
    },
  };
}

export async function findResenasDeNegocio(
  slug: string,
): Promise<ResenaPublica[]> {
  const filas = await sql<FilaResena[]>`
    select
      r.idresena,
      r.valoracion::float as valoracion,
      r.comentario,
      r.creadoen,
      u.nombre  as autor_nombre,
      u.avatar  as autor_avatar
    from resena r
    join usuario u on u.idusuario = r.usuarioidusuario
    join negocio n on n.idnegocio = r.negocioidnegocio
         where n.slug = ${slug}
       and n.eliminadoen is null
       and n.suspendidoen is null
    order by r.creadoen desc
  `;

  return filas.map(mapResena);
}

export async function findMiResena(
  slug: string,
  usuarioId: string,
): Promise<MiResena> {
  const filas = await sql<{ valoracion: number; comentario: string | null }[]>`
    select r.valoracion::float as valoracion, r.comentario
    from resena r
    join negocio n on n.idnegocio = r.negocioidnegocio
    where n.slug = ${slug}
      and r.usuarioidusuario = ${usuarioId}
    limit 1
  `;

  return filas[0] ?? null;
}

export async function findNegocioIdPorSlug(
  slug: string,
): Promise<string | null> {
  const filas = await sql<{ idnegocio: string }[]>`
    select idnegocio
    from negocio
         where slug = ${slug}
       and eliminadoen is null
       and suspendidoen is null
    limit 1
  `;

  return filas[0]?.idnegocio ?? null;
}

type GuardarResenaInput = {
  negocioId: string;
  usuarioId: string;
  valoracion: number;
  comentario: string | null;
};

export async function upsertResena({
  negocioId,
  usuarioId,
  valoracion,
  comentario,
}: GuardarResenaInput): Promise<void> {
  await sql.begin(async (tx) => {
    await tx`
      insert into resena (
        idresena, valoracion, comentario,
        negocioidnegocio, usuarioidusuario
      )
      values (
        gen_random_uuid(), ${valoracion}, ${comentario},
        ${negocioId}, ${usuarioId}
      )
      on conflict (usuarioidusuario, negocioidnegocio) do update
        set valoracion = excluded.valoracion,
            comentario = excluded.comentario,
            actualizadoen = now()
    `;

    await tx`
      update negocio n
         set valoracionpromedio = coalesce((
               select round(avg(r.valoracion), 1)
                 from resena r
                where r.negocioidnegocio = ${negocioId}
             ), 0),
             totalresenas = (
               select count(*)
                 from resena r
                where r.negocioidnegocio = ${negocioId}
             )
       where n.idnegocio = ${negocioId}
    `;
  });
}
