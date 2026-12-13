import { randomUUID } from "node:crypto";
import type postgres from "postgres";
import { sql } from "@/server/database/client";
import { conActor } from "@/server/db";
import type {
  EstadoPedido,
  PedidoDetalle,
  PedidoEnPool,
  RepartoAsignado,
} from "@/shared/types/orders";
import type { EstadoProducto } from "@/shared/types/product";

/** Acepta tanto la conexión normal como una transacción abierta. */
type Db = postgres.Sql | postgres.TransactionSql;

export type ProductoParaPedido = {
  idproducto: string;
  nombreproducto: string;
  precio: number;
  descuento: number | null;
  estado: EstadoProducto;
  negocioidnegocio: string;
  negocio_nombre: string;
  negocio_slug: string;
  negocio_eliminado: boolean;
  municipioidmunicipio: string;
  municipio_nombre: string;
  mensajeriaactiva: boolean;
  tarifareparto: number;
  monedaidmoneda: string;
};

export async function findProductosParaPedido(
  ids: string[],
): Promise<ProductoParaPedido[]> {
  if (ids.length === 0) return [];

  return sql<ProductoParaPedido[]>`
    select
      p.idproducto, p.nombreproducto, p.precio::float as precio,
      p.descuento, p.estado,
      n.idnegocio as negocioidnegocio,
      n.nombre as negocio_nombre,
      n.slug as negocio_slug,
      (n.eliminadoen is not null or n.suspendidoen is not null) as negocio_eliminado,
      m.idmunicipio as municipioidmunicipio,
      m.nombre as municipio_nombre,
      m.mensajeriaactiva,
      m.tarifareparto::float as tarifareparto,
      p.monedaidmoneda
    from producto p
    join negocio n on n.idnegocio = p.negocioidnegocio
    join municipio m on m.idmunicipio = n.municipioidmunicipio
    where p.idproducto in ${sql(ids)}
  `;
}

export type NegocioCheckout = {
  id: string;
  nombre: string;
  slug: string;
  municipio: string;
  municipioId: string;
  repartoActivo: boolean;
  tarifa: number;
  /** Código de la moneda de los productos del negocio. */
  moneda: string;
};

export async function findNegocioCheckout(
  slug: string,
): Promise<NegocioCheckout | null> {
  const rows = await sql<{
    idnegocio: string;
    nombre: string;
    slug: string;
    municipio: string;
    municipioidmunicipio: string;
    mensajeriaactiva: boolean;
    tarifareparto: number;
    monedacodigo: string;
  }[]>`
    select
      n.idnegocio, n.nombre, n.slug,
      mu.nombre as municipio,
      mu.idmunicipio as municipioidmunicipio,
      mu.mensajeriaactiva,
      mu.tarifareparto::float as tarifareparto,
      coalesce((
        select mn.codigo
          from producto p
          join moneda mn on mn.idmoneda = p.monedaidmoneda
         where p.negocioidnegocio = n.idnegocio
         order by p.nombreproducto
         limit 1
      ), 'CUP') as monedacodigo
    from negocio n
    join municipio mu on mu.idmunicipio = n.municipioidmunicipio
    where n.slug = ${slug}
      and n.eliminadoen is null
      and n.suspendidoen is null
    limit 1
  `;

  const row = rows[0];

  return row
    ? {
        id: row.idnegocio,
        nombre: row.nombre,
        slug: row.slug,
        municipio: row.municipio,
        municipioId: row.municipioidmunicipio,
        repartoActivo: row.mensajeriaactiva,
        tarifa: row.tarifareparto,
        moneda: row.monedacodigo,
      }
    : null;
}

export type ProductoCheckout = {
  id: string;
  nombre: string;
  precio: number;
  descuento: number | null;
  estado: EstadoProducto;
};

/** Ni los agotados ni la vitrina se ofrecen; los de encargo sí, pero solo para recoger. */
export async function listarProductosComprables(
  negocioId: string,
): Promise<ProductoCheckout[]> {
  const rows = await sql<{
    idproducto: string;
    nombreproducto: string;
    precio: number;
    descuento: number | null;
    estado: EstadoProducto;
  }[]>`
    select idproducto, nombreproducto, precio::float as precio, descuento, estado
      from producto
     where negocioidnegocio = ${negocioId}
       and estado in ('disponible', 'encargo')
     order by nombreproducto
     limit 100
  `;

  return rows.map((row) => ({
    id: row.idproducto,
    nombre: row.nombreproducto,
    precio: row.precio,
    descuento: row.descuento,
    estado: row.estado,
  }));
}

type InsertarPedidoInput = {
  usuarioId: string | null;
  contacto: { nombre: string; correo: string; telefono: string };
  tipoEntrega: "domicilio" | "recogida";
  direccion: string | null;
  referencia: string | null;
  observaciones: string | null;
  fechaSolicitada: Date;
  municipioId: string;
  monedaId: string;
  subtotal: number;
  importeMensajeria: number;
  impuesto: number;
  total: number;
  items: {
    productoId: string;
    negocioId: string;
    nombre: string;
    precio: number;
    cantidad: number;
    subtotal: number;
  }[];
};

export async function insertarPedido(
  datos: InsertarPedidoInput,
): Promise<{ id: string; token: string }> {
  const id = randomUUID();
  const token = randomUUID();
  const ahora = new Date();

  await sql.begin(async (tx) => {
    await tx`
      insert into public.pedido (
        idpedido, subtotal, importemensajeria, impuestoquetalla, total, estado,
        fechahoraentregasolicitada, creadoen, actualizadoen,
        direccionentrega, referenciaentrega, observaciones,
        usuarioidusuario, monedaidmoneda, tipoentrega, municipioidmunicipio,
        contactonombre, contactocorreo, contactotelefono, tokenpublico
      ) values (
        ${id}, ${datos.subtotal}, ${datos.importeMensajeria}, ${datos.impuesto}, ${datos.total}, 'pendiente',
        ${datos.fechaSolicitada}, ${ahora}, ${ahora},
        ${datos.direccion}, ${datos.referencia}, ${datos.observaciones},
        ${datos.usuarioId}, ${datos.monedaId}, ${datos.tipoEntrega}, ${datos.municipioId},
        ${datos.contacto.nombre}, ${datos.contacto.correo}, ${datos.contacto.telefono}, ${token}
      )
    `;

    for (const item of datos.items) {
      await tx`
        insert into public.pedidoitem (
          idpedidoitem, nombreproducto, preciounitario, cantidad, subtotal,
          pedidoidpedido, productoidproducto, negocioidnegocio
        ) values (
          ${randomUUID()}, ${item.nombre}, ${item.precio}, ${item.cantidad}, ${item.subtotal},
          ${id}, ${item.productoId}, ${item.negocioId}
        )
      `;
    }
  });

  return { id, token };
}

type PedidoRow = {
  idpedido: string;
  tokenpublico: string;
  estado: EstadoPedido;
  tipoentrega: "domicilio" | "recogida";
  subtotal: number;
  importemensajeria: number;
  impuestoquetalla: number;
  total: number;
  cobrado: boolean;
  direccionentrega: string | null;
  referenciaentrega: string | null;
  observaciones: string | null;
  fechahoraentregasolicitada: Date;
  fechaentrega: Date | null;
  creadoen: Date;
  municipio: string;
  contactonombre: string;
  contactocorreo: string;
  contactotelefono: string;
  items: PedidoDetalle["items"] | null;
  historial: PedidoDetalle["historial"] | null;
  reparto_estado: string | null;
  reparto_mensajero: string | null;
  monedacodigo: string;
};

const PEDIDO_SELECT = sql`
  select
    p.idpedido,
    p.tokenpublico,
    p.estado,
    p.tipoentrega,
    p.subtotal::float as subtotal,
    p.importemensajeria::float as importemensajeria,
    p.impuestoquetalla::float as impuestoquetalla,
    p.total::float as total,
    p.cobrado,
    p.direccionentrega,
    p.referenciaentrega,
    p.observaciones,
    p.fechahoraentregasolicitada,
    p.fechaentrega,
    p.creadoen,
    mu.nombre as municipio,
    mn.codigo as monedacodigo,
    p.contactonombre,
    p.contactocorreo,
    p.contactotelefono,
    coalesce((
      select json_agg(json_build_object(
        'nombreProducto', pi.nombreproducto,
        'cantidad', pi.cantidad,
        'precioUnitario', pi.preciounitario::float,
        'subtotal', pi.subtotal::float,
        'negocio', n.nombre,
        'negocioSlug', n.slug
      ) order by pi.nombreproducto)
      from pedidoitem pi
      join negocio n on n.idnegocio = pi.negocioidnegocio
      where pi.pedidoidpedido = p.idpedido
    ), '[]'::json) as items,
    coalesce((
      select json_agg(json_build_object(
        'estado', h.estado,
        'observacion', h.observacion,
        'actorRol', h.actor_rol,
        'creadoEn', h.creadoen
      ) order by h.creadoen)
      from pedidohistorial h
      where h.pedidoidpedido = p.idpedido
    ), '[]'::json) as historial,
    mg.estado as reparto_estado,
    md.nombre as reparto_mensajero
  from pedido p
  join municipio mu on mu.idmunicipio = p.municipioidmunicipio
  join moneda mn on mn.idmoneda = p.monedaidmoneda
  left join mensajeria mg on mg.pedidoidpedido = p.idpedido
  left join mensajero me on me.idmensajero = mg.mensajeroidmensajero
  left join usuario md on md.idusuario = me.usuarioidusuario
`;

function mapPedido(row: PedidoRow): PedidoDetalle {
  return {
    id: row.idpedido,
    token: row.tokenpublico,
    estado: row.estado,
    tipoEntrega: row.tipoentrega,
    moneda: row.monedacodigo,
    subtotal: row.subtotal,
    importeMensajeria: row.importemensajeria,
    impuestoQueTalla: row.impuestoquetalla,
    total: row.total,
    cobrado: row.cobrado,
    direccionEntrega: row.direccionentrega,
    referenciaEntrega: row.referenciaentrega,
    observaciones: row.observaciones,
    fechaSolicitada: row.fechahoraentregasolicitada.toISOString(),
    fechaEntrega: row.fechaentrega?.toISOString() ?? null,
    creadoEn: row.creadoen.toISOString(),
    municipio: row.municipio,
    contacto: {
      nombre: row.contactonombre,
      correo: row.contactocorreo,
      telefono: row.contactotelefono,
    },
    items: (row.items ?? []).map((item) => ({
      ...item,
      precioUnitario: Number(item.precioUnitario),
      subtotal: Number(item.subtotal),
    })),
    historial: (row.historial ?? []).map((paso) => ({
      ...paso,
      creadoEn: new Date(paso.creadoEn).toISOString(),
    })),
    reparto: row.reparto_estado
      ? { estado: row.reparto_estado, mensajero: row.reparto_mensajero }
      : null,
  };
}

export async function findPedidoPorToken(
  token: string,
): Promise<PedidoDetalle | null> {
  const rows = await sql<PedidoRow[]>`
    ${PEDIDO_SELECT}
    where p.tokenpublico = ${token}
    limit 1
  `;

  return rows[0] ? mapPedido(rows[0]) : null;
}

export async function findPedidoPorId(
  id: string,
): Promise<PedidoDetalle | null> {
  const rows = await sql<PedidoRow[]>`
    ${PEDIDO_SELECT}
    where p.idpedido = ${id}
    limit 1
  `;

  return rows[0] ? mapPedido(rows[0]) : null;
}

export async function findPedidosDeUsuario(
  usuarioId: string,
): Promise<PedidoDetalle[]> {
  const rows = await sql<PedidoRow[]>`
    ${PEDIDO_SELECT}
    where p.usuarioidusuario = ${usuarioId}
    order by p.creadoen desc
    limit 50
  `;

  return rows.map(mapPedido);
}

/** Solo se puede cancelar mientras siga en `pendiente`. */
export async function cancelarPedidoPendientePorToken(
  token: string,
  motivo: string,
  usuarioId: string | null,
): Promise<boolean> {
  return conActor(usuarioId ?? "", "comprador", async (tx) => {
    const [pedido] = await tx<{ idpedido: string; estado: string }[]>`
      select idpedido, estado
        from public.pedido
       where tokenpublico = ${token}
       for update
    `;

    if (!pedido || pedido.estado !== "pendiente") return false;

    const [reparto] = await tx<{ idmensajeria: string }[]>`
      select idmensajeria from public.mensajeria where pedidoidpedido = ${pedido.idpedido}
    `;

    if (reparto) {
      // El disparador copia el estado al pedido y escribe UNA línea de historial.
      await tx`
        update public.mensajeria
           set estado = 'cancelado'
         where idmensajeria = ${reparto.idmensajeria}
      `;
    } else {
      await tx`
        update public.pedido
           set estado = 'cancelado', actualizadoen = now()
         where idpedido = ${pedido.idpedido}
      `;

      await tx`
        insert into public.pedidohistorial (
          idpedidohistorial, estado, observacion, creadoen, pedidoidpedido,
          usuarioidusuario, actor_rol
        ) values (
          ${randomUUID()}, 'cancelado', ${motivo.slice(0, 255)}, now(), ${pedido.idpedido},
          ${usuarioId}, 'comprador'
        )
      `;
    }

    await tx`
      update public.pedido
         set canceladoen = now(),
             canceladomotivo = ${motivo.slice(0, 255)},
             actualizadoen = now()
       where idpedido = ${pedido.idpedido}
    `;

    return true;
  });
}

// ---------------------------------------------------------------------------
// Reparto
// ---------------------------------------------------------------------------

export type MensajeroRow = {
  idmensajero: string;
  usuarioidusuario: string;
  activo: boolean;
  disponible: boolean;
  municipioidmunicipio: string | null;
};

export async function findMensajeroPorUsuario(
  usuarioId: string,
): Promise<MensajeroRow | null> {
  const rows = await sql<MensajeroRow[]>`
    select idmensajero, usuarioidusuario, activo, disponible, municipioidmunicipio
      from public.mensajero
     where usuarioidusuario = ${usuarioId}
     limit 1
  `;

  return rows[0] ?? null;
}

type PoolRow = {
  pedido_id: string;
  negocio: string | null;
  municipio: string;
  importe: number;
  fecha: Date;
  total: number;
};

export async function listarPool(
  municipioId: string,
): Promise<PedidoEnPool[]> {
  const rows = await sql<PoolRow[]>`
    select
      p.idpedido as pedido_id,
      (
        select string_agg(distinct n.nombre, ', ')
          from pedidoitem pi
          join negocio n on n.idnegocio = pi.negocioidnegocio
         where pi.pedidoidpedido = p.idpedido
      ) as negocio,
      mu.nombre as municipio,
      m.importe::float as importe,
      p.fechahoraentregasolicitada as fecha,
      p.total::float as total
    from mensajeria m
    join pedido p on p.idpedido = m.pedidoidpedido
    join municipio mu on mu.idmunicipio = p.municipioidmunicipio
    where m.estado = 'pendiente'
      and m.mensajeroidmensajero is null
      and p.municipioidmunicipio = ${municipioId}
      and p.estado = 'pendiente'
    order by p.fechahoraentregasolicitada asc
    limit 100
  `;

  return rows.map((row) => ({
    pedidoId: row.pedido_id,
    negocio: row.negocio ?? "Varios negocios",
    municipio: row.municipio,
    importeReparto: row.importe,
    fechaSolicitada: row.fecha.toISOString(),
    total: row.total,
  }));
}

export async function listarRepartosDeMensajero(
  mensajeroId: string,
): Promise<RepartoAsignado[]> {
  const rows = await sql<(PoolRow & { estado: EstadoPedido; direccion: string | null; telefono: string; referencia: string | null; observaciones: string | null; cobrado: boolean })[]>`
    select
      p.idpedido as pedido_id,
      (
        select string_agg(distinct n.nombre, ', ')
          from pedidoitem pi
          join negocio n on n.idnegocio = pi.negocioidnegocio
         where pi.pedidoidpedido = p.idpedido
      ) as negocio,
      mu.nombre as municipio,
      m.importe::float as importe,
      p.fechahoraentregasolicitada as fecha,
      p.total::float as total,
      m.estado,
      p.direccionentrega as direccion,
      p.contactotelefono as telefono,
      p.referenciaentrega as referencia,
      p.observaciones,
      p.cobrado
    from mensajeria m
    join pedido p on p.idpedido = m.pedidoidpedido
    join municipio mu on mu.idmunicipio = p.municipioidmunicipio
    where m.mensajeroidmensajero = ${mensajeroId}
      and m.estado not in ('entregado', 'cancelado')
    order by p.fechahoraentregasolicitada asc
  `;

  return rows.map((row) => ({
    pedidoId: row.pedido_id,
    negocio: row.negocio ?? "Varios negocios",
    municipio: row.municipio,
    importeReparto: row.importe,
    fechaSolicitada: row.fecha.toISOString(),
    total: row.total,
    estado: row.estado,
    direccion: row.direccion,
    telefono: row.telefono,
    referencia: row.referencia,
    observaciones: row.observaciones,
    cobrado: row.cobrado,
  }));
}

/** Asignación atómica: solo gana quien llega primero. */
export async function cogerReparto(
  db: Db,
  pedidoId: string,
  mensajeroId: string,
  municipioId: string,
): Promise<boolean> {
  const rows = await db<{ idmensajeria: string }[]>`
    update public.mensajeria m
       set mensajeroidmensajero = ${mensajeroId},
           estado = 'asignado'
      from public.pedido p
     where p.idpedido = m.pedidoidpedido
       and p.idpedido = ${pedidoId}
       and p.municipioidmunicipio = ${municipioId}
       and m.estado = 'pendiente'
       and m.mensajeroidmensajero is null
    returning m.idmensajeria
  `;

  return rows.length > 0;
}

export async function findRepartoAsignado(
  pedidoId: string,
  mensajeroId: string,
): Promise<{
  estado: EstadoPedido;
  tipoEntrega: string;
  cobrado: boolean;
} | null> {
  const rows = await sql<{
    estado: EstadoPedido;
    tipoentrega: string;
    cobrado: boolean;
  }[]>`
    select p.estado, p.tipoentrega, p.cobrado
      from mensajeria m
      join pedido p on p.idpedido = m.pedidoidpedido
     where m.pedidoidpedido = ${pedidoId}
       and m.mensajeroidmensajero = ${mensajeroId}
     limit 1
  `;

  const row = rows[0];

  return row
    ? { estado: row.estado, tipoEntrega: row.tipoentrega, cobrado: row.cobrado }
    : null;
}

export async function actualizarEstadoReparto(
  db: Db,
  pedidoId: string,
  mensajeroId: string,
  estado: EstadoPedido,
): Promise<void> {
  await db`
    update public.mensajeria
       set estado = ${estado}
     where pedidoidpedido = ${pedidoId}
       and mensajeroidmensajero = ${mensajeroId}
  `;
}

export async function marcarCobrado(db: Db, pedidoId: string): Promise<void> {
  await db`
    update public.pedido
       set cobrado = true,
           fechacobro = now()
     where idpedido = ${pedidoId}
  `;
}

export async function registrarIncidencia(
  db: Db,
  pedidoId: string,
  observacion: string,
  actorId: string,
): Promise<void> {
  const [pedido] = await db<{ estado: EstadoPedido }[]>`
    select estado from public.pedido where idpedido = ${pedidoId} limit 1
  `;

  await db`
    insert into public.pedidohistorial (
      idpedidohistorial, estado, observacion, creadoen, pedidoidpedido,
      usuarioidusuario, actor_rol
    ) values (
      ${randomUUID()}, ${pedido?.estado ?? "en_camino"}, ${observacion.slice(0, 255)},
      now(), ${pedidoId}, ${actorId}, 'mensajero'
    )
  `;
}

/** Dueño del pedido y estado actual, para autorizar la cancelación pública. */
export async function findPropietarioPedido(
  token: string,
): Promise<{ usuarioId: string | null; estado: EstadoPedido } | null> {
  const rows = await sql<{ usuarioidusuario: string | null; estado: EstadoPedido }[]>`
    select usuarioidusuario, estado
      from public.pedido
     where tokenpublico = ${token}
     limit 1
  `;

  return rows[0]
    ? { usuarioId: rows[0].usuarioidusuario, estado: rows[0].estado }
    : null;
}

/** Negocios implicados en un pedido, con el correo al que avisarles. */
export async function findNegociosDelPedido(pedidoId: string): Promise<
  { idnegocio: string; nombre: string; slug: string; correo: string }[]
> {
  return sql<{ idnegocio: string; nombre: string; slug: string; correo: string }[]>`
    select distinct n.idnegocio, n.nombre, n.slug, n.correo
      from pedidoitem pi
      join negocio n on n.idnegocio = pi.negocioidnegocio
     where pi.pedidoidpedido = ${pedidoId}
     order by n.nombre
  `;
}

export async function findDatosPedidoParaAviso(pedidoId: string): Promise<{
  usuarioId: string | null;
  correo: string;
  token: string;
  mensajeroUsuarioId: string | null;
  negocios: string[];
} | null> {
  const [row] = await sql<{
    usuarioidusuario: string | null;
    contactocorreo: string;
    tokenpublico: string;
    mensajeroidusuario: string | null;
  }[]>`
    select
      p.usuarioidusuario, p.contactocorreo, p.tokenpublico,
      me.usuarioidusuario as mensajeroidusuario
    from pedido p
    left join mensajeria m on m.pedidoidpedido = p.idpedido
    left join mensajero me on me.idmensajero = m.mensajeroidmensajero
    where p.idpedido = ${pedidoId}
  `;

  if (!row) return null;

  const negocios = await sql<{ dueno: string | null }[]>`
    select distinct n.usuarioidusuario as dueno
      from pedidoitem pi
      join negocio n on n.idnegocio = pi.negocioidnegocio
     where pi.pedidoidpedido = ${pedidoId}
  `;

  return {
    usuarioId: row.usuarioidusuario,
    correo: row.contactocorreo,
    token: row.tokenpublico,
    mensajeroUsuarioId: row.mensajeroidusuario,
    negocios: negocios
      .map((n) => n.dueno)
      .filter((id): id is string => Boolean(id)),
  };
}
