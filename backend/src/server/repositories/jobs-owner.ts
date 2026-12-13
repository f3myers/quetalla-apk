import { randomUUID } from "node:crypto";
import type postgres from "postgres";
import { sql } from "@/server/database/client";
import type { ModalidadEmpleo, TipoEmpleo } from "@/shared/types/job";

/**
 * Backend · ofertas de empleo de los negocios del usuario.
 * Todas las consultas filtran por `negocio.usuarioidusuario`: la pertenencia se
 * comprueba en el servidor, nunca con un id que llegue del cliente.
 */

type Db = postgres.Sql | postgres.TransactionSql;

export type OfertaEmpleo = {
  id: string;
  negocioId: string;
  negocio: string;
  puesto: string;
  tipo: TipoEmpleo;
  modalidad: ModalidadEmpleo | null;
  descripcion: string;
  salarioMinimo: number | null;
  salarioMaximo: number | null;
  monedaId: string;
  moneda: string;
  vacantes: number | null;
  experiencia: string | null;
  horario: string | null;
  fechaLimite: string | null;
  activa: boolean;
  requisitos: string[];
  beneficios: string[];
};

export type DatosOferta = {
  negocioId: string;
  puesto: string;
  tipo: TipoEmpleo;
  modalidad: ModalidadEmpleo | null;
  descripcion: string;
  salarioMinimo: number | null;
  salarioMaximo: number | null;
  monedaId: string;
  vacantes: number | null;
  experiencia: string | null;
  horario: string | null;
  fechaLimite: string | null;
  requisitos: string[];
  beneficios: string[];
};

type FilaOferta = {
  idofertaempleo: string;
  negocioidnegocio: string;
  negocio: string;
  puesto: string;
  tipo: TipoEmpleo;
  modalidad: ModalidadEmpleo | null;
  descripcion: string;
  salario_minimo: number | null;
  salario_maximo: number | null;
  moneda_id: string;
  moneda: string;
  vacantes: number | null;
  experiencia: string | null;
  horario: string | null;
  fecha_limite: string | null;
  activa: boolean;
  requisitos: string[];
  beneficios: string[];
};

const CAMPOS = sql`
  o.idofertaempleo, o.negocioidnegocio, n.nombre as negocio,
  o.puesto, o.tipo, o.modalidad, o.descripcionempleo as descripcion,
  o.salariominimo::float as salario_minimo,
  o.salariomaximo::float as salario_maximo,
  m.idmoneda as moneda_id, m.codigo as moneda,
  o.vacantes, o.experiencia, o.horario,
  to_char(o.fechalimite, 'YYYY-MM-DD') as fecha_limite,
  o.activa,
  coalesce((
    select json_agg(r.texto order by r.texto)
      from requisitoempleo r
     where r.ofertaempleoidofertaempleo = o.idofertaempleo
  ), '[]'::json) as requisitos,
  coalesce((
    select json_agg(b.texto order by b.texto)
      from beneficioempleo b
     where b.ofertaempleoidofertaempleo = o.idofertaempleo
  ), '[]'::json) as beneficios
`;

const DESDE = sql`
  from ofertaempleo o
  join negocio n on n.idnegocio = o.negocioidnegocio
  join moneda m on m.idmoneda = o.monedaidmoneda
`;

function mapear(fila: FilaOferta): OfertaEmpleo {
  return {
    id: fila.idofertaempleo,
    negocioId: fila.negocioidnegocio,
    negocio: fila.negocio,
    puesto: fila.puesto,
    tipo: fila.tipo,
    modalidad: fila.modalidad,
    descripcion: fila.descripcion,
    salarioMinimo: fila.salario_minimo,
    salarioMaximo: fila.salario_maximo,
    monedaId: fila.moneda_id,
    moneda: fila.moneda,
    vacantes: fila.vacantes,
    experiencia: fila.experiencia,
    horario: fila.horario,
    fechaLimite: fila.fecha_limite,
    activa: fila.activa,
    requisitos: fila.requisitos ?? [],
    beneficios: fila.beneficios ?? [],
  };
}

async function obtenerOferta(
  db: Db,
  usuarioId: string,
  ofertaId: string,
): Promise<OfertaEmpleo | null> {
  const filas = await db<FilaOferta[]>`
    select ${CAMPOS}
    ${DESDE}
    where o.idofertaempleo = ${ofertaId}
      and n.usuarioidusuario = ${usuarioId}
      and n.eliminadoen is null
    limit 1
  `;

  return filas[0] ? mapear(filas[0]) : null;
}

/** Sustituye requisitos y beneficios: el formulario siempre manda la lista completa. */
async function guardarListas(
  tx: postgres.TransactionSql,
  ofertaId: string,
  datos: DatosOferta,
): Promise<void> {
  await tx`delete from requisitoempleo where ofertaempleoidofertaempleo = ${ofertaId}`;
  await tx`delete from beneficioempleo where ofertaempleoidofertaempleo = ${ofertaId}`;

  for (const texto of datos.requisitos) {
    await tx`
      insert into requisitoempleo (idrequisitoempleo, texto, ofertaempleoidofertaempleo)
      values (${randomUUID()}, ${texto}, ${ofertaId})
    `;
  }

  for (const texto of datos.beneficios) {
    await tx`
      insert into beneficioempleo (idbeneficioempleo, texto, ofertaempleoidofertaempleo)
      values (${randomUUID()}, ${texto}, ${ofertaId})
    `;
  }
}

export async function listarOfertasDeUsuario(
  usuarioId: string,
): Promise<OfertaEmpleo[]> {
  const filas = await sql<FilaOferta[]>`
    select ${CAMPOS}
    ${DESDE}
    where n.usuarioidusuario = ${usuarioId}
      and n.eliminadoen is null
    order by o.creadoen desc
    limit 200
  `;

  return filas.map(mapear);
}

export async function crearOferta(
  usuarioId: string,
  datos: DatosOferta,
): Promise<OfertaEmpleo | null> {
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
      insert into ofertaempleo (
        idofertaempleo, titulo, puesto, tipo, modalidad, descripcionempleo,
        salariominimo, salariomaximo, vacantes, experiencia, horario,
        publicadoen, fechalimite, negocioidnegocio, monedaidmoneda, activa
      ) values (
        ${id}, ${datos.puesto}, ${datos.puesto}, ${datos.tipo}, ${datos.modalidad},
        ${datos.descripcion}, ${datos.salarioMinimo}, ${datos.salarioMaximo},
        ${datos.vacantes}, ${datos.experiencia}, ${datos.horario},
        current_date, ${datos.fechaLimite}::date, ${datos.negocioId},
        ${datos.monedaId}, true
      )
    `;

    await guardarListas(tx, id, datos);

    return obtenerOferta(tx, usuarioId, id);
  });
}

export async function actualizarOferta(
  usuarioId: string,
  ofertaId: string,
  datos: DatosOferta,
): Promise<OfertaEmpleo | null> {
  return sql.begin(async (tx) => {
    const filas = await tx<{ idofertaempleo: string }[]>`
      update ofertaempleo o
         set negocioidnegocio = ${datos.negocioId},
             titulo = ${datos.puesto},
             puesto = ${datos.puesto},
             tipo = ${datos.tipo},
             modalidad = ${datos.modalidad},
             descripcionempleo = ${datos.descripcion},
             salariominimo = ${datos.salarioMinimo},
             salariomaximo = ${datos.salarioMaximo},
             vacantes = ${datos.vacantes},
             experiencia = ${datos.experiencia},
             horario = ${datos.horario},
             fechalimite = ${datos.fechaLimite}::date,
             monedaidmoneda = ${datos.monedaId},
             actualizadoen = now()
        from negocio n
       where o.idofertaempleo = ${ofertaId}
         and o.negocioidnegocio = n.idnegocio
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
      returning o.idofertaempleo
    `;

    if (!filas[0]) return null;

    await guardarListas(tx, ofertaId, datos);

    return obtenerOferta(tx, usuarioId, ofertaId);
  });
}

/** Abrir o cerrar la oferta desde la lista, sin tocar el resto de datos. */
export async function cambiarActivaOferta(
  usuarioId: string,
  ofertaId: string,
  activa: boolean,
): Promise<boolean> {
  const filas = await sql<{ idofertaempleo: string }[]>`
    update ofertaempleo o
       set activa = ${activa}, actualizadoen = now()
      from negocio n
     where o.idofertaempleo = ${ofertaId}
       and o.negocioidnegocio = n.idnegocio
       and n.usuarioidusuario = ${usuarioId}
       and n.eliminadoen is null
       and n.suspendidoen is null
    returning o.idofertaempleo
  `;

  return filas.length > 0;
}

export async function eliminarOferta(
  usuarioId: string,
  ofertaId: string,
): Promise<boolean> {
  return sql.begin(async (tx) => {
    const filas = await tx<{ idofertaempleo: string }[]>`
      delete from ofertaempleo o
       using negocio n
       where o.idofertaempleo = ${ofertaId}
         and o.negocioidnegocio = n.idnegocio
         and n.usuarioidusuario = ${usuarioId}
         and n.eliminadoen is null
         and n.suspendidoen is null
      returning o.idofertaempleo
    `;

    return filas.length > 0;
  });
}
