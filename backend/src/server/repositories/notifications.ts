import { sql } from "@/server/database/client";

/**
 * Backend · notificaciones de una cuenta.
 * Siempre se filtran por `usuarioidusuario`: el id sale de la sesión, nunca del
 * cliente.
 */

export type Notificacion = {
  id: string;
  titulo: string;
  mensaje: string;
  tipo: string;
  leida: boolean;
  url: string | null;
  creadaEn: string;
};

type FilaNotificacion = {
  idnotificacion: string;
  titulo: string;
  mensaje: string;
  tipo: string;
  leida: boolean;
  url: string | null;
  creadoen: Date;
};

export async function listarNotificaciones(
  usuarioId: string,
  limite = 30,
): Promise<Notificacion[]> {
  const filas = await sql<FilaNotificacion[]>`
    select idnotificacion, titulo, mensaje, tipo, leida, url, creadoen
      from notificacion
     where usuarioidusuario = ${usuarioId}
     order by creadoen desc
     limit ${limite}
  `;

  return filas.map((fila) => ({
    id: fila.idnotificacion,
    titulo: fila.titulo,
    mensaje: fila.mensaje,
    tipo: fila.tipo,
    leida: fila.leida,
    url: fila.url,
    creadaEn: fila.creadoen.toISOString(),
  }));
}

/** Sin `id` marca todas las pendientes; con `id`, solo esa. */
export async function marcarNotificacionesLeidas(
  usuarioId: string,
  id?: string,
): Promise<void> {
  if (id) {
    await sql`
      update notificacion
         set leida = true
       where usuarioidusuario = ${usuarioId}
         and idnotificacion = ${id}
    `;
    return;
  }

  await sql`
    update notificacion
       set leida = true
     where usuarioidusuario = ${usuarioId}
       and leida = false
  `;
}

/** Borra un aviso de la cuenta; sin `id`, borra todos los suyos. */
export async function eliminarNotificacion(
  usuarioId: string,
  id?: string,
): Promise<void> {
  if (id) {
    await sql`
      delete from notificacion
       where usuarioidusuario = ${usuarioId}
         and idnotificacion = ${id}
    `;
    return;
  }

  await sql`
    delete from notificacion
     where usuarioidusuario = ${usuarioId}
  `;
}
