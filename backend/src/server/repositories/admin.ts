import { randomUUID } from "node:crypto";
import type postgres from "postgres";
import { sql } from "@/server/database/client";
import { siguientesEstadosAdmin } from "@/shared/lib/orders";
import type { EstadoPedido } from "@/shared/types/orders";
import type { RolClave, RolEstado } from "@/shared/types/roles";
import { PLANES_SUSCRIPCION } from "@/shared/types/plans";
import type { ClavePlan, EstadoSuscripcion } from "@/shared/types/plans";

/** Acepta tanto la conexión normal como una transacción abierta. */
type Db = postgres.Sql | postgres.TransactionSql;

export type NegocioAdmin = {
  id: string;
  nombre: string;
  slug: string;
  estadoVerificacion: "pendiente" | "verificado" | "rechazado";
  creadoEn: string;
  municipio: string;
  dueno: string | null;
  /** `true` si el negocio está oculto por un administrador. */
  suspendido: boolean;
  motivoSuspension: string | null;
  motivoRechazo: string | null;
};

export async function listarNegociosParaVerificacion(): Promise<NegocioAdmin[]> {
  const rows = await sql<{
    idnegocio: string;
    nombre: string;
    slug: string;
    estadoverificacion: NegocioAdmin["estadoVerificacion"];
    creadoen: Date;
    municipio: string;
    dueno: string | null;
    suspendido: boolean;
    motivosuspension: string | null;
    motivorechazo: string | null;
  }[]>`
    select
      n.idnegocio, n.nombre, n.slug, n.estadoverificacion, n.creadoen,
      mu.nombre as municipio,
      dueno.nombre as dueno,
      n.suspendidoen is not null as suspendido,
      n.motivosuspension,
      n.motivorechazo
    from negocio n
    join municipio mu on mu.idmunicipio = n.municipioidmunicipio
    left join usuario dueno on dueno.idusuario = n.usuarioidusuario
    order by
      case n.estadoverificacion when 'pendiente' then 0 else 1 end,
      case when n.suspendidoen is null then 0 else 1 end,
      n.creadoen desc
    limit 100
  `;

  return rows.map((row) => ({
    id: row.idnegocio,
    nombre: row.nombre,
    slug: row.slug,
    estadoVerificacion: row.estadoverificacion,
    creadoEn: row.creadoen.toISOString(),
    municipio: row.municipio,
    dueno: row.dueno,
    suspendido: row.suspendido,
    motivoSuspension: row.motivosuspension,
    motivoRechazo: row.motivorechazo,
  }));
}

export async function actualizarVerificacion(
  negocioId: string,
  accion: "verificar" | "rechazar",
  actorId: string,
  motivo: string | null,
): Promise<{ dueno: string | null; nombre: string } | null> {
  const estado = accion === "verificar" ? "verificado" : "rechazado";

  const rows = await sql<{ usuarioidusuario: string | null; nombre: string }[]>`
    update public.negocio
       set estadoverificacion = ${estado},
           verificadopor = ${actorId},
           verificadoen = now(),
           motivorechazo = ${estado === "rechazado" ? motivo : null},
           actualizadoen = now()
     where idnegocio = ${negocioId}
       and eliminadoen is null
       and suspendidoen is null
    returning usuarioidusuario, nombre
  `;

  return rows[0]
    ? { dueno: rows[0].usuarioidusuario, nombre: rows[0].nombre }
    : null;
}

export type MunicipioReparto = {
  id: string;
  nombre: string;
  provincia: string;
  activa: boolean;
  tarifa: number;
  mensajerosActivos: number;
  pedidosEnCola: number;
  actualizadoEn: string | null;
};

export async function listarMunicipiosReparto(): Promise<MunicipioReparto[]> {
  const rows = await sql<{
    idmunicipio: string;
    nombre: string;
    provincia: string;
    mensajeriaactiva: boolean;
    tarifareparto: number;
    mensajeros_activos: number;
    pedidos_cola: number;
    mensajeriaactivaen: Date | null;
  }[]>`
    select
      m.idmunicipio, m.nombre, pr.nombreprovincia as provincia,
      m.mensajeriaactiva, m.tarifareparto::float as tarifareparto,
      m.mensajeriaactivaen,
      (
        select count(*)::int from mensajero me
         where me.municipioidmunicipio = m.idmunicipio and me.activo
      ) as mensajeros_activos,
      (
        select count(*)::int from pedido p
         where p.municipioidmunicipio = m.idmunicipio
           and p.estado = 'pendiente'
           and p.tipoentrega = 'domicilio'
           and not exists (
             select 1 from mensajeria mg
              where mg.pedidoidpedido = p.idpedido
                and mg.mensajeroidmensajero is not null
           )
      ) as pedidos_cola
    from municipio m
    join provincia pr on pr.idprovincia = m.provinciaidprovincia
    order by m.mensajeriaactiva desc, pr.nombreprovincia, m.nombre
    limit 300
  `;

  return rows.map((row) => ({
    id: row.idmunicipio,
    nombre: row.nombre,
    provincia: row.provincia,
    activa: row.mensajeriaactiva,
    tarifa: row.tarifareparto,
    mensajerosActivos: row.mensajeros_activos,
    pedidosEnCola: row.pedidos_cola,
    actualizadoEn: row.mensajeriaactivaen?.toISOString() ?? null,
  }));
}

export async function cambiarReparto(
  db: Db,
  municipioId: string,
  activa: boolean,
  actorId: string,
): Promise<void> {
  await db`
    update public.municipio
       set mensajeriaactiva = ${activa},
           mensajeriaactivadapor = ${actorId},
           mensajeriaactivaen = now()
     where idmunicipio = ${municipioId}
  `;

  await db`
    insert into public.repartehistorial (
      idrepartehistorial, municipioidmunicipio, activa, usuarioidusuario
    ) values (
      ${randomUUID()}, ${municipioId}, ${activa}, ${actorId}
    )
  `;
}

/** Precio base del reparto en un municipio, antes del recargo por negocio. */
export async function actualizarTarifaReparto(
  db: Db,
  municipioId: string,
  tarifa: number,
): Promise<boolean> {
  const rows = await db<{ idmunicipio: string }[]>`
    update public.municipio
       set tarifareparto = ${tarifa}
     where idmunicipio = ${municipioId}
    returning idmunicipio
  `;

  return Boolean(rows[0]);
}

export type PedidoBloqueante = {
  id: string;
  fechaSolicitada: string;
  negocio: string | null;
};

export async function pedidosBloqueantes(
  municipioId: string,
): Promise<PedidoBloqueante[]> {
  const rows = await sql<{
    idpedido: string;
    fechahoraentregasolicitada: Date;
    negocio: string | null;
  }[]>`
    select
      p.idpedido,
      p.fechahoraentregasolicitada,
      (
        select string_agg(distinct n.nombre, ', ')
          from pedidoitem pi
          join negocio n on n.idnegocio = pi.negocioidnegocio
         where pi.pedidoidpedido = p.idpedido
      ) as negocio
    from pedido p
    where p.municipioidmunicipio = ${municipioId}
      and p.estado = 'pendiente'
      and p.tipoentrega = 'domicilio'
      and not exists (
        select 1 from mensajeria mg
         where mg.pedidoidpedido = p.idpedido
           and mg.mensajeroidmensajero is not null
      )
    order by p.fechahoraentregasolicitada
    limit 50
  `;

  return rows.map((row) => ({
    id: row.idpedido,
    fechaSolicitada: row.fechahoraentregasolicitada.toISOString(),
    negocio: row.negocio,
  }));
}

export type PedidoAdmin = {
  id: string;
  estado: EstadoPedido;
  tipoEntrega: "domicilio" | "recogida";
  total: number;
  /** Código de la moneda del pedido. */
  moneda: string;
  cobrado: boolean;
  asignado: boolean;
  fechaSolicitada: string;
  municipio: string;
  negocio: string | null;
  cliente: string | null;
  telefono: string | null;
  mensajero: string | null;
  siguientes: EstadoPedido[];
};

/** Pedidos abiertos con las acciones que administración puede aplicar. */
export async function listarPedidosActivos(): Promise<PedidoAdmin[]> {
  const rows = await sql<{
    idpedido: string;
    estado: EstadoPedido;
    tipoentrega: "domicilio" | "recogida";
    total: number;
    cobrado: boolean;
    asignado: boolean;
    fechahoraentregasolicitada: Date;
    municipio: string;
    monedacodigo: string;
    negocio: string | null;
    contactonombre: string | null;
    contactotelefono: string | null;
    mensajero: string | null;
  }[]>`
    select
      p.idpedido, p.estado, p.tipoentrega, p.total::float as total, p.cobrado,
      (mg.mensajeroidmensajero is not null) as asignado,
      p.fechahoraentregasolicitada,
      mu.nombre as municipio,
      mn.codigo as monedacodigo,
      (
        select string_agg(distinct n.nombre, ', ')
          from pedidoitem pi
          join negocio n on n.idnegocio = pi.negocioidnegocio
         where pi.pedidoidpedido = p.idpedido
      ) as negocio,
      p.contactonombre, p.contactotelefono,
      md.nombre as mensajero
    from pedido p
    join municipio mu on mu.idmunicipio = p.municipioidmunicipio
    join moneda mn on mn.idmoneda = p.monedaidmoneda
    left join mensajeria mg on mg.pedidoidpedido = p.idpedido
    left join mensajero me on me.idmensajero = mg.mensajeroidmensajero
    left join usuario md on md.idusuario = me.usuarioidusuario
    where p.estado not in ('entregado', 'cancelado')
    order by p.fechahoraentregasolicitada asc
    limit 100
  `;

  return rows.map((row) => ({
    id: row.idpedido,
    estado: row.estado,
    tipoEntrega: row.tipoentrega,
    total: row.total,
    moneda: row.monedacodigo,
    cobrado: row.cobrado,
    asignado: row.asignado,
    fechaSolicitada: row.fechahoraentregasolicitada.toISOString(),
    municipio: row.municipio,
    negocio: row.negocio,
    cliente: row.contactonombre,
    telefono: row.contactotelefono,
    mensajero: row.mensajero,
    siguientes: siguientesEstadosAdmin(
      row.estado,
      row.tipoentrega,
      row.asignado,
    ),
  }));
}

export async function findRepartoPorPedido(pedidoId: string): Promise<{
  idmensajeria: string;
  estado: string;
  mensajeroidmensajero: string | null;
} | null> {
  const rows = await sql<{
    idmensajeria: string;
    estado: string;
    mensajeroidmensajero: string | null;
  }[]>`
    select idmensajeria, estado, mensajeroidmensajero
      from public.mensajeria
     where pedidoidpedido = ${pedidoId}
     limit 1
  `;

  return rows[0] ?? null;
}

/** Actualiza el reparto; el disparador propaga estado e historial al pedido. */
export async function avanzarEstadoReparto(
  db: Db,
  idmensajeria: string,
  estado: EstadoPedido,
): Promise<void> {
  await db`
    update public.mensajeria
       set estado = ${estado}
     where idmensajeria = ${idmensajeria}
  `;
}

/** Pedido sin reparto (recogida): cambia el estado y deja el paso en el historial. */
export async function avanzarEstadoSinReparto(
  db: Db,
  pedidoId: string,
  estado: EstadoPedido,
  actorId: string,
): Promise<void> {
  await db`
    update public.pedido
       set estado = ${estado},
           fechaentrega = case
             when ${estado} = 'entregado' then coalesce(fechaentrega, now())
             else fechaentrega
           end,
           actualizadoen = now()
     where idpedido = ${pedidoId}
  `;

  await db`
    insert into public.pedidohistorial (
      idpedidohistorial, estado, observacion, creadoen, pedidoidpedido,
      usuarioidusuario, actor_rol
    ) values (
      ${randomUUID()}, ${estado}, 'Actualizado por administración', now(),
      ${pedidoId}, ${actorId}, 'administrador'
    )
  `;
}

/** Cancela un pedido y su reparto. El historial lo escribe el disparador. */
export async function cancelarPedidoAdmin(
  db: Db,
  pedidoId: string,
  actorId: string,
  motivo: string,
): Promise<void> {
  const [reparto] = await db<{ idmensajeria: string }[]>`
    select idmensajeria from public.mensajeria where pedidoidpedido = ${pedidoId}
  `;

  if (reparto) {
    await db`
      update public.mensajeria
         set estado = 'cancelado'
       where idmensajeria = ${reparto.idmensajeria}
    `;
  } else {
    await db`
      update public.pedido
         set estado = 'cancelado', actualizadoen = now()
       where idpedido = ${pedidoId}
    `;

    await db`
      insert into public.pedidohistorial (
        idpedidohistorial, estado, observacion, creadoen, pedidoidpedido,
        usuarioidusuario, actor_rol
      ) values (
        ${randomUUID()}, 'cancelado', ${motivo.slice(0, 255)}, now(), ${pedidoId},
        ${actorId}, 'administrador'
      )
    `;
  }

  await db`
    update public.pedido
       set canceladopor = ${actorId},
           canceladomotivo = ${motivo.slice(0, 255)},
           canceladoen = now(),
           actualizadoen = now()
     where idpedido = ${pedidoId}
  `;
}

/** Devuelve al pool un pedido asignado, sin tocar el historial de reparto previo. */
export async function liberarPedidoAdmin(
  db: Db,
  pedidoId: string,
  actorId: string,
): Promise<{ mensajeroUsuario: string | null } | null> {
  const [actual] = await db<{
    idmensajeria: string;
    estado: string;
    mensajeroidusuario: string | null;
  }[]>`
    select
      m.idmensajeria, m.estado, me.usuarioidusuario as mensajeroidusuario
    from mensajeria m
    left join mensajero me on me.idmensajero = m.mensajeroidmensajero
    where m.pedidoidpedido = ${pedidoId}
  `;

  if (!actual || !["asignado", "preparando"].includes(actual.estado)) {
    return null;
  }

  await db`
    update public.mensajeria
       set mensajeroidmensajero = null,
           estado = 'pendiente',
           asignadoen = null
     where idmensajeria = ${actual.idmensajeria}
  `;

  await db`
    insert into public.pedidohistorial (
      idpedidohistorial, estado, observacion, creadoen, pedidoidpedido,
      usuarioidusuario, actor_rol
    ) values (
      ${randomUUID()}, 'pendiente', 'Pedido liberado por un administrador',
      now(), ${pedidoId}, ${actorId}, 'administrador'
    )
  `;

  return { mensajeroUsuario: actual.mensajeroidusuario };
}

export async function aprobarRolMensajero(
  db: Db,
  usuarioId: string,
  actorId: string,
  municipioId: string,
): Promise<boolean> {
  const rows = await db<{ usuarioidusuario: string }[]>`
    update public.usuariorol ur
       set estado = 'activo',
           otorgadopor = ${actorId},
           resueltoen = now(),
           motivorechazo = null
      from public.rol r
     where r.idrol = ur.rolidrol
       and r.clave = 'mensajero'
       and ur.usuarioidusuario = ${usuarioId}
       and ur.estado = 'pendiente'
    returning ur.usuarioidusuario
  `;

  if (!rows[0]) return false;

  await db`
    insert into public.mensajero (
      idmensajero, activo, disponible, usuarioidusuario, municipioidmunicipio, actualizadoen
    ) values (
      ${randomUUID()}, true, false, ${usuarioId}, ${municipioId}, now()
    )
    on conflict (usuarioidusuario) do update
      set activo = true,
          disponible = false,
          municipioidmunicipio = ${municipioId},
          actualizadoen = now()
  `;

  return true;
}

export async function rechazarRolMensajero(
  db: Db,
  usuarioId: string,
  actorId: string,
  motivo: string,
): Promise<boolean> {
  const rows = await db<{ usuarioidusuario: string }[]>`
    update public.usuariorol ur
       set estado = 'rechazado',
           otorgadopor = ${actorId},
           resueltoen = now(),
           motivorechazo = ${motivo.slice(0, 255)}
      from public.rol r
     where r.idrol = ur.rolidrol
       and r.clave = 'mensajero'
       and ur.usuarioidusuario = ${usuarioId}
       and ur.estado = 'pendiente'
    returning ur.usuarioidusuario
  `;

  return Boolean(rows[0]);
}

export async function suspenderRolMensajero(
  db: Db,
  usuarioId: string,
  actorId: string,
  motivo: string,
): Promise<{
  aplicado: boolean;
  liberados: string[];
  enCurso: string[];
}> {
  const rol = await db<{ usuarioidusuario: string }[]>`
    update public.usuariorol ur
       set estado = 'suspendido',
           otorgadopor = ${actorId},
           resueltoen = now(),
           motivorechazo = ${motivo.slice(0, 255)}
      from public.rol r
     where r.idrol = ur.rolidrol
       and r.clave = 'mensajero'
       and ur.usuarioidusuario = ${usuarioId}
       and ur.estado in ('activo', 'pendiente')
    returning ur.usuarioidusuario
  `;

  if (!rol[0]) {
    return { aplicado: false, liberados: [], enCurso: [] };
  }

  await db`
    update public.mensajero
       set activo = false, disponible = false, actualizadoen = now()
     where usuarioidusuario = ${usuarioId}
  `;

  const liberados = await db<{ pedidoidpedido: string }[]>`
    update public.mensajeria m
       set estado = 'pendiente',
           mensajeroidmensajero = null,
           asignadoen = null
      from public.mensajero me
     where me.idmensajero = m.mensajeroidmensajero
       and me.usuarioidusuario = ${usuarioId}
       and m.estado in ('asignado', 'preparando')
    returning m.pedidoidpedido
  `;

  const enCurso = await db<{ pedidoidpedido: string }[]>`
    select m.pedidoidpedido
      from public.mensajeria m
      join public.mensajero me on me.idmensajero = m.mensajeroidmensajero
     where me.usuarioidusuario = ${usuarioId}
       and m.estado in ('recogido', 'en_camino')
  `;

  return {
    aplicado: true,
    liberados: liberados.map((row) => row.pedidoidpedido),
    enCurso: enCurso.map((row) => row.pedidoidpedido),
  };
}

export type MensajeroAdmin = {
  usuarioId: string;
  nombre: string;
  correo: string;
  municipio: string | null;
  disponible: boolean;
  activo: boolean;
  resueltoEn: string | null;
  otorgadoPor: string | null;
};

export async function listarMensajeros(): Promise<MensajeroAdmin[]> {
  const rows = await sql<{
    usuarioidusuario: string;
    nombre: string;
    correo: string;
    municipio: string | null;
    disponible: boolean;
    activo: boolean;
    resueltoen: Date | null;
    otorgado_por: string | null;
  }[]>`
    select
      me.usuarioidusuario, u.nombre, u.correo,
      mu.nombre as municipio,
      me.disponible, me.activo,
      ur.resueltoen,
      admin.nombre as otorgado_por
    from mensajero me
    join usuario u on u.idusuario = me.usuarioidusuario
    left join municipio mu on mu.idmunicipio = me.municipioidmunicipio
    left join usuariorol ur on ur.usuarioidusuario = me.usuarioidusuario
      and ur.rolidrol = (select idrol from rol where clave = 'mensajero')
    left join usuario admin on admin.idusuario = ur.otorgadopor
    order by u.nombre
    limit 200
  `;

  return rows.map((row) => ({
    usuarioId: row.usuarioidusuario,
    nombre: row.nombre,
    correo: row.correo,
    municipio: row.municipio,
    disponible: row.disponible,
    activo: row.activo,
    resueltoEn: row.resueltoen?.toISOString() ?? null,
    otorgadoPor: row.otorgado_por,
  }));
}

export type ColaReparto = {
  municipio: string;
  pendientes: number;
  sinMensajero: number;
  enCurso: number;
};

export async function listarColaReparto(): Promise<ColaReparto[]> {
  const rows = await sql<{
    municipio: string;
    pendientes: number;
    sin_mensajero: number;
    en_curso: number;
  }[]>`
    select
      mu.nombre as municipio,
      count(*) filter (where p.estado = 'pendiente')::int as pendientes,
      count(*) filter (
        where p.estado = 'pendiente' and m.mensajeroidmensajero is null
      )::int as sin_mensajero,
      count(*) filter (
        where p.estado in ('asignado', 'preparando', 'recogido', 'en_camino')
      )::int as en_curso
    from pedido p
    join municipio mu on mu.idmunicipio = p.municipioidmunicipio
    left join mensajeria m on m.pedidoidpedido = p.idpedido
    where p.estado not in ('entregado', 'cancelado')
    group by mu.nombre
    order by sin_mensajero desc, pendientes desc
  `;

  return rows.map((row) => ({
    municipio: row.municipio,
    pendientes: row.pendientes,
    sinMensajero: row.sin_mensajero,
    enCurso: row.en_curso,
  }));
}

export type PlanUsuarioAdmin = {
  clave: ClavePlan;
  nombre: string;
  /** `true` si el plan se paga. */
  pago: boolean;
  estado: EstadoSuscripcion;
  venceEn: string | null;
  heredado: boolean;
};

export type UsuarioAdmin = {
  id: string;
  nombre: string;
  correo: string;
  perfilCompleto: boolean;
  activo: boolean;
  creadoEn: string;
  pedidos: number;
  roles: Partial<Record<RolClave, RolEstado>>;
  /** Plan efectivo de la cuenta. Siempre existe: como mínimo, Gratis. */
  plan: PlanUsuarioAdmin;
};

export type ResumenAdmin = {
  usuarios: number;
  usuariosActivos: number;
  negocios: number;
  negociosPendientes: number;
  pedidosAbiertos: number;
  pedidosEntregados: number;
  ingresos: number;
  mensajerosActivos: number;
  solicitudesPendientes: number;
};

/** Cifras globales de la plataforma para la cabecera del panel. */
export async function resumenAdmin(): Promise<ResumenAdmin> {
  const [fila] = await sql<{
    usuarios: number;
    usuariosactivos: number;
    negocios: number;
    negociospendientes: number;
    pedidosabiertos: number;
    pedidosentregados: number;
    ingresos: string;
    mensajerosactivos: number;
    solicitudespendientes: number;
  }[]>`
    select
      (select count(*) from usuario)::int as usuarios,
      (select count(*) from usuario where activo)::int as usuariosactivos,
      (select count(*) from negocio where eliminadoen is null)::int as negocios,
      (
        select count(*) from negocio
         where eliminadoen is null and estadoverificacion = 'pendiente'
      )::int as negociospendientes,
      (
        select count(*) from pedido
         where estado not in ('entregado', 'cancelado')
      )::int as pedidosabiertos,
      (
        select count(*) from pedido where estado = 'entregado'
      )::int as pedidosentregados,
      (
        select coalesce(sum(total), 0) from pedido where cobrado
      )::text as ingresos,
      (select count(*) from mensajero where activo)::int as mensajerosactivos,
      (
        select count(*) from usuariorol ur
          join rol r on r.idrol = ur.rolidrol
         where r.clave = 'mensajero' and ur.estado = 'pendiente'
      )::int as solicitudespendientes
  `;

  return {
    usuarios: fila?.usuarios ?? 0,
    usuariosActivos: fila?.usuariosactivos ?? 0,
    negocios: fila?.negocios ?? 0,
    negociosPendientes: fila?.negociospendientes ?? 0,
    pedidosAbiertos: fila?.pedidosabiertos ?? 0,
    pedidosEntregados: fila?.pedidosentregados ?? 0,
    ingresos: Number(fila?.ingresos ?? 0),
    mensajerosActivos: fila?.mensajerosactivos ?? 0,
    solicitudesPendientes: fila?.solicitudespendientes ?? 0,
  };
}

/** Todas las cuentas con sus roles y su actividad, para administrarlas. */
export async function listarUsuariosAdmin(): Promise<UsuarioAdmin[]> {
  const rows = await sql<{
    idusuario: string;
    nombre: string;
    correo: string;
    perfilcompleto: boolean;
    activo: boolean;
    creadoen: Date;
    pedidos: number;
    negocios: number;
    roles: Record<string, RolEstado> | null;
    planclave: ClavePlan | null;
    planestado: EstadoSuscripcion | null;
    planvenceen: Date | null;
  }[]>`
    select
      u.idusuario, u.nombre, u.correo, u.perfilcompleto, u.activo, u.creadoen,
      coalesce(
        jsonb_object_agg(r.clave, ur.estado)
          filter (where r.clave is not null),
        '{}'::jsonb
      ) as roles,
      (
        select count(*) from pedido p where p.usuarioidusuario = u.idusuario
      )::int as pedidos,
      (
        select count(*) from negocio n
         where n.usuarioidusuario = u.idusuario
           and n.eliminadoen is null
      )::int as negocios,
      (
        select s.planclave from suscripcion s
         where s.usuarioidusuario = u.idusuario
           and s.estado in ('pendiente_pago', 'activa', 'por_vencer')
         order by s.creadoen desc
         limit 1
      ) as planclave,
      (
        select s.estado from suscripcion s
         where s.usuarioidusuario = u.idusuario
           and s.estado in ('pendiente_pago', 'activa', 'por_vencer')
         order by s.creadoen desc
         limit 1
      ) as planestado,
      (
        select s.venceen from suscripcion s
         where s.usuarioidusuario = u.idusuario
           and s.estado in ('pendiente_pago', 'activa', 'por_vencer')
         order by s.creadoen desc
         limit 1
      ) as planvenceen
    from usuario u
    left join usuariorol ur on ur.usuarioidusuario = u.idusuario
    left join rol r on r.idrol = ur.rolidrol
    group by u.idusuario
    order by u.creadoen desc
    limit 200
  `;

  return rows.map((row) => {
    const roles = (row.roles ?? {}) as Partial<Record<RolClave, RolEstado>>;

    return {
      id: row.idusuario,
      nombre: row.nombre,
      correo: row.correo,
      perfilCompleto: row.perfilcompleto,
      activo: row.activo,
      creadoEn: row.creadoen.toISOString(),
      pedidos: row.pedidos,
      roles,
      plan: planVigente(row, roles),
    };
  });
}

/**
 * Plan efectivo que se muestra en el panel. Si no hay suscripción, un
 * empresario con negocios ya publicados conserva el plan Negocio heredado;
 * el resto de cuentas queda en el plan Gratis.
 */
function planVigente(
  row: {
    planclave: ClavePlan | null;
    planestado: EstadoSuscripcion | null;
    planvenceen: Date | null;
    negocios: number;
  },
  roles: Partial<Record<RolClave, RolEstado>>,
): PlanUsuarioAdmin {
  if (row.planclave) {
    return {
      clave: row.planclave,
      nombre: PLANES_SUSCRIPCION[row.planclave].nombre,
      pago: PLANES_SUSCRIPCION[row.planclave].pago,
      estado: row.planestado ?? "activa",
      venceEn: row.planvenceen?.toISOString() ?? null,
      heredado: false,
    };
  }

  if (roles.empresario === "activo" && row.negocios > 0) {
    return {
      clave: "negocio",
      nombre: PLANES_SUSCRIPCION.negocio.nombre,
      pago: false,
      estado: "activa",
      venceEn: null,
      heredado: true,
    };
  }

  // Toda cuenta tiene el plan Gratis aunque no tenga suscripción.
  return {
    clave: "comprador",
    nombre: PLANES_SUSCRIPCION.comprador.nombre,
    pago: false,
    estado: "activa",
    venceEn: null,
    heredado: false,
  };
}

export async function cambiarEstadoCuenta(
  db: Db,
  usuarioId: string,
  activo: boolean,
): Promise<boolean> {
  const rows = await db<{ idusuario: string }[]>`
    update public.usuario
       set activo = ${activo}, actualizadoen = now()
     where idusuario = ${usuarioId}
    returning idusuario
  `;

  return Boolean(rows[0]);
}

export async function otorgarRolActivo(
  db: Db,
  usuarioId: string,
  clave: RolClave,
  actorId: string,
): Promise<boolean> {
  const rows = await db<{ usuarioidusuario: string }[]>`
    insert into public.usuariorol (
      usuarioidusuario, rolidrol, estado, otorgadopor, resueltoen
    )
    select ${usuarioId}, r.idrol, 'activo', ${actorId}, now()
      from public.rol r
     where r.clave = ${clave}
    on conflict (usuarioidusuario, rolidrol) do update
       set estado = 'activo',
           otorgadopor = excluded.otorgadopor,
           resueltoen = now(),
           motivorechazo = null
    returning usuarioidusuario
  `;

  return Boolean(rows[0]);
}

export async function quitarRol(
  db: Db,
  usuarioId: string,
  clave: RolClave,
): Promise<boolean> {
  const rows = await db<{ usuarioidusuario: string }[]>`
    delete from public.usuariorol ur
     using public.rol r
     where r.idrol = ur.rolidrol
       and r.clave = ${clave}
       and ur.usuarioidusuario = ${usuarioId}
    returning ur.usuarioidusuario
  `;

  return Boolean(rows[0]);
}

export async function contarAdministradoresActivos(): Promise<number> {
  const [fila] = await sql<{ total: number }[]>`
    select count(*)::int as total
      from usuariorol ur
      join rol r on r.idrol = ur.rolidrol
      join usuario u on u.idusuario = ur.usuarioidusuario
     where r.clave = 'administrador'
       and ur.estado = 'activo'
       and u.activo
  `;

  return fila?.total ?? 0;
}
