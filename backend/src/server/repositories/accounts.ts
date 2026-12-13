import { randomUUID } from "node:crypto";
import type postgres from "postgres";
import { sql } from "@/server/database/client";
import { enviarPushAUsuarios } from "@/server/services/push";
import type { RolClave, RolEstado, SolicitudRol } from "@/shared/types/roles";

/** Acepta tanto la conexión normal como una transacción abierta. */
type Db = postgres.Sql | postgres.TransactionSql;

export async function actualizarPerfil(
  db: Db,
  usuarioId: string,
  datos: {
    nombre: string;
    telefono: string;
    avatar: string | null;
    municipioId: string | null;
  },
) {
  await db`
    update public.usuario
       set nombre = ${datos.nombre},
           telefono = ${datos.telefono},
           avatar = ${datos.avatar},
           municipioidmunicipio = ${datos.municipioId},
           perfilcompleto = true,
           actualizadoen = now()
     where idusuario = ${usuarioId}
  `;
}

export async function findEstadoRol(
  usuarioId: string,
  clave: RolClave,
): Promise<RolEstado | null> {
  const rows = await sql<{ estado: RolEstado }[]>`
    select ur.estado
      from usuariorol ur
      join rol r on r.idrol = ur.rolidrol
     where ur.usuarioidusuario = ${usuarioId} and r.clave = ${clave}
     limit 1
  `;

  return rows[0]?.estado ?? null;
}

/** Asigna (o reactiva) un rol sin pasar por revisión. */
export async function activarRol(
  db: Db,
  usuarioId: string,
  clave: RolClave,
) {
  await db`
    insert into usuariorol (usuarioidusuario, rolidrol, estado, solicitadoen, resueltoen)
    select ${usuarioId}, r.idrol, 'activo', now(), now()
      from rol r where r.clave = ${clave}
    on conflict (usuarioidusuario, rolidrol) do update
      set estado = 'activo',
          resueltoen = now(),
          motivorechazo = null
      where usuariorol.estado in ('pendiente', 'rechazado')
  `;
}

/** Crea (o devuelve a la cola) una solicitud de rol pendiente. */
export async function solicitarRol(
  db: Db,
  usuarioId: string,
  clave: RolClave,
) {
  await db`
    insert into usuariorol (usuarioidusuario, rolidrol, estado, solicitadoen)
    select ${usuarioId}, r.idrol, 'pendiente', now()
      from rol r where r.clave = ${clave}
    on conflict (usuarioidusuario, rolidrol) do update
      set estado = 'pendiente',
          solicitadoen = now(),
          resueltoen = null,
          motivorechazo = null
      where usuariorol.estado = 'rechazado'
  `;
}

export async function idsAdministradoresActivos(): Promise<string[]> {
  const rows = await sql<{ id: string }[]>`
    select ur.usuarioidusuario as id
      from usuariorol ur
      join rol r on r.idrol = ur.rolidrol
     where r.clave = 'administrador' and ur.estado = 'activo'
  `;

  return rows.map((row) => row.id);
}

export async function notificar(
  db: Db,
  destinos: string[],
  datos: {
    titulo: string;
    mensaje: string;
    tipo: string;
    url?: string | null;
  },
) {
  if (destinos.length === 0) return;

  const ahora = new Date();
  const filas = destinos.map((usuarioId) => ({
    idnotificacion: randomUUID(),
    titulo: datos.titulo.slice(0, 150),
    mensaje: datos.mensaje.slice(0, 2000),
    tipo: datos.tipo,
    leida: false,
    url: datos.url ?? null,
    creadoen: ahora,
    usuarioidusuario: usuarioId,
  }));

  await db`insert into public.notificacion ${db(filas)}`;

  // El aviso dentro de la app ya quedó guardado. El push es best-effort:
  // si Expo falla, la acción principal no se revierte.
  void enviarPushAUsuarios(destinos, {
    titulo: datos.titulo,
    mensaje: datos.mensaje,
    url: datos.url,
  }).catch((error) => {
    console.error("[push] aviso no enviado:", error);
  });
}

type SolicitudRow = {
  usuarioidusuario: string;
  nombre: string;
  correo: string;
  telefono: string | null;
  estado: RolEstado;
  solicitadoen: Date | null;
  resueltoen: Date | null;
  otorgado_por: string | null;
  motivorechazo: string | null;
};

export async function listarSolicitudesMensajero(): Promise<SolicitudRol[]> {
  const rows = await sql<SolicitudRow[]>`
    select
      ur.usuarioidusuario,
      u.nombre,
      u.correo,
      u.telefono,
      ur.estado,
      ur.solicitadoen,
      ur.resueltoen,
      admin.nombre as otorgado_por,
      ur.motivorechazo
    from usuariorol ur
    join rol r on r.idrol = ur.rolidrol
    join usuario u on u.idusuario = ur.usuarioidusuario
    left join usuario admin on admin.idusuario = ur.otorgadopor
    where r.clave = 'mensajero'
      and ur.estado = 'pendiente'
    order by
      case ur.estado when 'pendiente' then 0 else 1 end,
      ur.solicitadoen desc
    limit 100
  `;

  return rows.map((row) => ({
    usuarioId: row.usuarioidusuario,
    nombre: row.nombre,
    correo: row.correo,
    telefono: row.telefono,
    estado: row.estado,
    solicitadoEn: row.solicitadoen?.toISOString() ?? null,
    resueltoEn: row.resueltoen?.toISOString() ?? null,
    otorgadoPor: row.otorgado_por,
    motivoRechazo: row.motivorechazo,
  }));
}
