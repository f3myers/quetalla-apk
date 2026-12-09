import { randomUUID } from "node:crypto";
import type postgres from "postgres";
import { sql } from "@/server/database/client";
import { PLANES_SUSCRIPCION } from "@/shared/types/plans";
import type {
  ClavePlan,
  EstadoSuscripcion,
  MonedaPlan,
  Suscripcion,
} from "@/shared/types/plans";

/** Acepta tanto la conexión normal como una transacción abierta. */
type Db = postgres.Sql | postgres.TransactionSql;

type FilaSuscripcion = {
  idsuscripcion: string;
  usuarioidusuario: string;
  nombre: string;
  correo: string;
  planclave: ClavePlan;
  estado: EstadoSuscripcion;
  precio: number;
  monedacodigo: MonedaPlan;
  iniciaen: Date;
  venceen: Date | null;
  asignadapor: string | null;
  canceladaen: Date | null;
  motivocancelacion: string | null;
  notas: string | null;
  creadoen: Date;
};

function mapSuscripcion(row: FilaSuscripcion): Suscripcion {
  return {
    id: row.idsuscripcion,
    usuarioId: row.usuarioidusuario,
    usuario: row.nombre,
    correo: row.correo,
    planClave: row.planclave,
    planNombre: PLANES_SUSCRIPCION[row.planclave].nombre,
    estado: row.estado,
    precio: row.precio,
    moneda: row.monedacodigo,
    iniciaEn: row.iniciaen.toISOString(),
    venceEn: row.venceen?.toISOString() ?? null,
    asignadaPor: row.asignadapor,
    canceladaEn: row.canceladaen?.toISOString() ?? null,
    motivoCancelacion: row.motivocancelacion,
    notas: row.notas,
    creadoEn: row.creadoen.toISOString(),
  };
}

/**
 * Pone al día los estados según la fecha. Una suscripción vencida deja de
 * contar como vigente y el usuario vuelve al plan Gratis.
 */
export async function actualizarEstadosPorFecha(): Promise<void> {
  await sql`
    update suscripcion
       set estado = 'vencida', actualizadoen = now()
     where estado in ('activa', 'por_vencer')
       and venceen is not null
       and venceen <= now()
  `;

  await sql`
    update suscripcion
       set estado = 'por_vencer', actualizadoen = now()
     where estado = 'activa'
       and venceen is not null
       and venceen > now()
       and venceen <= now() + interval '7 days'
  `;
}

/** Suscripciones asignadas, de la más reciente a la más antigua. */
export async function listarSuscripcionesAdmin(): Promise<Suscripcion[]> {
  const rows = await sql<FilaSuscripcion[]>`
    select
      s.idsuscripcion, s.usuarioidusuario, u.nombre, u.correo,
      s.planclave, s.estado, s.precio::float as precio, s.monedacodigo,
      s.iniciaen, s.venceen, s.asignadapor, s.canceladaen,
      s.motivocancelacion, s.notas, s.creadoen
    from suscripcion s
    join usuario u on u.idusuario = s.usuarioidusuario
    order by s.creadoen desc
    limit 200
  `;

  return rows.map(mapSuscripcion);
}

/** Solo la suscripción vigente de una cuenta, si la hay. */
export async function buscarSuscripcionVigente(
  usuarioId: string,
): Promise<Suscripcion | null> {
  const rows = await sql<FilaSuscripcion[]>`
    select
      s.idsuscripcion, s.usuarioidusuario, u.nombre, u.correo,
      s.planclave, s.estado, s.precio::float as precio, s.monedacodigo,
      s.iniciaen, s.venceen, s.asignadapor, s.canceladaen,
      s.motivocancelacion, s.notas, s.creadoen
    from suscripcion s
    join usuario u on u.idusuario = s.usuarioidusuario
    where s.usuarioidusuario = ${usuarioId}
      and s.estado in ('pendiente_pago', 'activa', 'por_vencer')
    limit 1
  `;

  return rows[0] ? mapSuscripcion(rows[0]) : null;
}

/**
 * Cierra la suscripción vigente antes de asignar otra. El índice único
 * parcial impide que queden dos abiertas a la vez.
 */
export async function cancelarSuscripcionVigente(
  db: Db,
  usuarioId: string,
  motivo: string,
): Promise<boolean> {
  const rows = await db<{ idsuscripcion: string }[]>`
    update suscripcion
       set estado = 'cancelada',
           canceladaen = now(),
           motivocancelacion = ${motivo.slice(0, 255)},
           actualizadoen = now()
     where usuarioidusuario = ${usuarioId}
       and estado in ('pendiente_pago', 'activa', 'por_vencer')
    returning idsuscripcion
  `;

  return Boolean(rows[0]);
}

export type NuevaSuscripcion = {
  usuarioId: string;
  planClave: ClavePlan;
  precio: number;
  moneda: MonedaPlan;
  iniciaEn: Date;
  venceEn: Date | null;
  asignadaPor: string;
  notas: string | null;
};

export async function crearSuscripcion(
  db: Db,
  datos: NuevaSuscripcion,
): Promise<Suscripcion> {
  const rows = await db<{
    idsuscripcion: string;
    usuarioidusuario: string;
    nombre: string;
    correo: string;
    planclave: ClavePlan;
    estado: EstadoSuscripcion;
    precio: number;
    monedacodigo: MonedaPlan;
    iniciaen: Date;
    venceen: Date | null;
    asignadapor: string | null;
    canceladaen: Date | null;
    motivocancelacion: string | null;
    notas: string | null;
    creadoen: Date;
  }[]>`
    with creada as (
      insert into suscripcion (
        idsuscripcion, usuarioidusuario, planclave, estado, precio,
        monedacodigo, iniciaen, venceen, asignadapor, notas
      ) values (
        ${randomUUID()}, ${datos.usuarioId}, ${datos.planClave}, 'activa',
        ${datos.precio}, ${datos.moneda}, ${datos.iniciaEn}, ${datos.venceEn},
        ${datos.asignadaPor}, ${datos.notas}
      )
      returning *
    )
    select
      c.idsuscripcion, c.usuarioidusuario, u.nombre, u.correo,
      c.planclave, c.estado, c.precio::float as precio, c.monedacodigo,
      c.iniciaen, c.venceen, c.asignadapor, c.canceladaen,
      c.motivocancelacion, c.notas, c.creadoen
    from creada c
    join usuario u on u.idusuario = c.usuarioidusuario
  `;

  return mapSuscripcion(rows[0]);
}
