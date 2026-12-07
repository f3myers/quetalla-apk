import { sql } from "@/server/database/client";
import type {
  StatsComprador,
  StatsEmpresario,
  StatsMensajero,
} from "@/shared/types/stats";

export type DatosComprador = Omit<StatsComprador, "consejos">;
export type DatosEmpresario = Omit<StatsEmpresario, "consejos">;
export type DatosMensajero = Omit<StatsMensajero, "consejos">;

/**
 * Cada rol se resuelve en una sola consulta: un CTE materializado lee una vez
 * las filas que comparten todos los indicadores y devuelve un único JSON.
 * Así se evitan entre cinco y siete viajes a la base por pestaña.
 */
export async function statsDeComprador(
  usuarioId: string,
): Promise<DatosComprador> {
  const [fila] = await sql<{ datos: DatosComprador }[]>`
    with pedidos as materialized (
      select p.idpedido, p.estado, p.total, p.creadoen, p.monedaidmoneda
        from public.pedido p
       where p.usuarioidusuario = ${usuarioId}
    ),
    meses as (
      select generate_series(
        date_trunc('month', now()) - interval '5 months',
        date_trunc('month', now()),
        interval '1 month'
      )::date as mes
    ),
    negocios as (
      select
        n.nombre,
        n.slug,
        count(distinct p.idpedido)::int as pedidos
      from pedidos p
      join public.pedidoitem pi on pi.pedidoidpedido = p.idpedido
      join public.negocio n on n.idnegocio = pi.negocioidnegocio
      where p.estado <> 'cancelado'
      group by n.idnegocio, n.nombre, n.slug
      order by pedidos desc, n.nombre
      limit 5
    )
    select json_build_object(
      'resumen', (
        select json_build_object(
          'pedidos', count(*)::int,
          'enCurso', count(*) filter (
            where estado not in ('entregado', 'cancelado')
          )::int,
          'entregados', count(*) filter (where estado = 'entregado')::int,
          'cancelados', count(*) filter (where estado = 'cancelado')::int,
          'favoritos', (
            (
              select count(*)
                from public.favorito f
                join public.negocio fn on fn.idnegocio = f.negocioidnegocio
               where f.usuarioidusuario = ${usuarioId}
                 and fn.eliminadoen is null
            ) + (
              select count(*)
                from public.favoritoproducto fp
               where fp.usuarioidusuario = ${usuarioId}
            )
          )::int
        )
        from pedidos
      ),
      'porMes', (
        select coalesce(
          json_agg(
            json_build_object('mes', s.mes, 'pedidos', s.pedidos)
            order by s.mes
          ),
          '[]'::json
        )
        from (
          select
            to_char(m.mes, 'YYYY-MM') as mes,
            count(p.idpedido)::int as pedidos
          from meses m
          left join pedidos p
            on p.creadoen >= m.mes
           and p.creadoen < m.mes + interval '1 month'
          group by m.mes
        ) s
      ),
      'estados', (
        select coalesce(
          json_agg(
            json_build_object('estado', s.estado, 'total', s.total)
            order by s.total desc, s.estado
          ),
          '[]'::json
        )
        from (
          select estado, count(*)::int as total
            from pedidos
           group by estado
        ) s
      ),
      'gastoPorMoneda', (
        select coalesce(
          json_agg(
            json_build_object('moneda', t.moneda, 'total', t.total)
            order by t.total desc
          ),
          '[]'::json
        )
        from (
          select mn.codigo as moneda, sum(p.total)::float as total
            from pedidos p
            join public.moneda mn on mn.idmoneda = p.monedaidmoneda
           where p.estado = 'entregado'
           group by mn.codigo
        ) t
      ),
      'topNegocios', (
        select coalesce(
          json_agg(
            json_build_object(
              'nombre', n.nombre,
              'slug', n.slug,
              'pedidos', n.pedidos
            )
            order by n.pedidos desc, n.nombre
          ),
          '[]'::json
        )
        from negocios n
      )
    ) as datos
  `;

  return fila.datos;
}

export async function statsDeEmpresario(
  usuarioId: string,
): Promise<DatosEmpresario> {
  const [fila] = await sql<{ datos: DatosEmpresario }[]>`
    with ventas as materialized (
      select
        p.idpedido,
        p.creadoen,
        p.contactocorreo,
        mn.codigo as moneda,
        pi.cantidad,
        pi.subtotal,
        pi.nombreproducto,
        pi.negocioidnegocio,
        n.nombre as negocio_nombre,
        n.slug as negocio_slug
      from public.pedidoitem pi
      join public.pedido p on p.idpedido = pi.pedidoidpedido
      join public.negocio n on n.idnegocio = pi.negocioidnegocio
      join public.moneda mn on mn.idmoneda = p.monedaidmoneda
      where n.usuarioidusuario = ${usuarioId}
        and p.estado <> 'cancelado'
    ),
    dias as (
      select generate_series(
        date_trunc('day', now()) - interval '13 days',
        date_trunc('day', now()),
        interval '1 day'
      )::date as dia
    ),
    por_dia as (
      select
        d.dia,
        count(distinct v.idpedido)::int as pedidos,
        coalesce(sum(v.cantidad), 0)::int as unidades
      from dias d
      left join ventas v on v.creadoen::date = d.dia
      group by d.dia
      order by d.dia
    ),
    resumen_negocio as (
      select
        negocioidnegocio as id,
        negocio_nombre as nombre,
        negocio_slug as slug,
        count(distinct idpedido)::int as pedidos,
        coalesce(sum(cantidad), 0)::int as unidades
      from ventas
      group by negocioidnegocio, negocio_nombre, negocio_slug
    ),
    ingresos_negocio as (
      select
        negocioidnegocio,
        json_agg(
          json_build_object('moneda', moneda, 'total', total)
          order by total desc
        ) as ingresos,
        max(total) as mayor
      from (
        select
          negocioidnegocio,
          moneda,
          sum(subtotal)::float as total
        from ventas
        group by negocioidnegocio, moneda
      ) monedas
      group by negocioidnegocio
    ),
    por_negocio as (
      select
        r.id,
        r.nombre,
        r.slug,
        r.pedidos,
        r.unidades,
        i.ingresos,
        i.mayor
      from resumen_negocio r
      join ingresos_negocio i on i.negocioidnegocio = r.id
    )
    select json_build_object(
      'totales', (
        select json_build_object(
          'pedidos', count(distinct idpedido)::int,
          'unidades', coalesce(sum(cantidad), 0)::int,
          'clientes', count(distinct lower(contactocorreo))::int
        )
        from ventas
      ),
      'ingresosPorMoneda', (
        select coalesce(
          json_agg(
            json_build_object('moneda', s.moneda, 'total', s.total)
            order by s.total desc
          ),
          '[]'::json
        )
        from (
          select moneda, sum(subtotal)::float as total
            from ventas
           group by moneda
        ) s
      ),
      'porDia', (
        select coalesce(
          json_agg(
            json_build_object(
              'fecha', to_char(d.dia, 'YYYY-MM-DD'),
              'pedidos', d.pedidos,
              'unidades', d.unidades
            )
            order by d.dia
          ),
          '[]'::json
        )
        from por_dia d
      ),
      'topProductos', (
        select coalesce(
          json_agg(
            json_build_object('nombre', s.nombre, 'unidades', s.unidades)
            order by s.unidades desc, s.nombre
          ),
          '[]'::json
        )
        from (
          select
            nombreproducto as nombre,
            sum(cantidad)::int as unidades
          from ventas
          group by nombreproducto
          order by unidades desc, nombre
          limit 5
        ) s
      ),
      'porNegocio', (
        select coalesce(
          json_agg(
            json_build_object(
              'id', n.id,
              'nombre', n.nombre,
              'slug', n.slug,
              'pedidos', n.pedidos,
              'unidades', n.unidades,
              'ingresos', n.ingresos
            )
            order by n.mayor desc, n.nombre
          ),
          '[]'::json
        )
        from por_negocio n
      ),
      'proyeccion30d', (
        select coalesce(
          json_agg(
            json_build_object('moneda', s.moneda, 'total', s.total)
            order by s.total desc
          ),
          '[]'::json
        )
        from (
          select
            moneda,
            round((sum(subtotal)::numeric / 14) * 30, 2)::float as total
          from ventas
          where creadoen >= now() - interval '14 days'
          group by moneda
        ) s
      ),
      'inventario', (
        select json_build_object(
          'disponibles', count(*) filter (
            where pr.estado = 'disponible'
          )::int,
          'agotados', count(*) filter (where pr.estado = 'agotado')::int,
          'vitrina', count(*) filter (where pr.estado = 'vitrina')::int,
          'encargo', count(*) filter (where pr.estado = 'encargo')::int
        )
        from public.producto pr
        join public.negocio n on n.idnegocio = pr.negocioidnegocio
        where n.usuarioidusuario = ${usuarioId}
          and n.eliminadoen is null
      )
    ) as datos
  `;

  return fila.datos;
}

export async function statsDeMensajero(
  mensajeroId: string,
): Promise<DatosMensajero> {
  const [fila] = await sql<{ datos: DatosMensajero }[]>`
    with repartos as materialized (
      select
        m.idmensajeria,
        m.estado,
        m.importe,
        coalesce(m.entregadoen, p.fechaentrega) as entregadoen,
        coalesce(m.asignadoen, m.creadoen) as asignadoen,
        p.cobrado,
        mn.codigo as moneda
      from public.mensajeria m
      join public.pedido p on p.idpedido = m.pedidoidpedido
      join public.moneda mn on mn.idmoneda = p.monedaidmoneda
      where m.mensajeroidmensajero = ${mensajeroId}
    ),
    dias as (
      select generate_series(
        date_trunc('day', now()) - interval '13 days',
        date_trunc('day', now()),
        interval '1 day'
      )::date as dia
    ),
    por_dia as (
      select
        d.dia,
        count(r.idmensajeria)::int as entregas
      from dias d
      left join repartos r
        on r.estado = 'entregado'
       and r.entregadoen::date = d.dia
      group by d.dia
      order by d.dia
    )
    select json_build_object(
      'totales', (
        select json_build_object(
          'entregas', count(*) filter (where estado = 'entregado')::int,
          'enCurso', count(*) filter (
            where estado not in ('entregado', 'cancelado')
          )::int,
          'canceladas', count(*) filter (where estado = 'cancelado')::int,
          'cobrosPendientes', count(*) filter (
            where estado = 'entregado' and cobrado = false
          )::int
        )
        from repartos
      ),
      'tiempoMedioMin', (
        select round(
          avg(
            greatest(
              extract(epoch from (entregadoen - asignadoen)),
              0
            )
          ) / 60
        )::int
        from repartos
        where estado = 'entregado'
          and entregadoen is not null
      ),
      'ingresosPorMoneda', (
        select coalesce(
          json_agg(
            json_build_object('moneda', s.moneda, 'total', s.total)
            order by s.total desc
          ),
          '[]'::json
        )
        from (
          select moneda, sum(importe)::float as total
            from repartos
           where estado = 'entregado'
           group by moneda
        ) s
      ),
      'ingresos14dPorMoneda', (
        select coalesce(
          json_agg(
            json_build_object('moneda', s.moneda, 'total', s.total)
            order by s.total desc
          ),
          '[]'::json
        )
        from (
          select moneda, sum(importe)::float as total
            from repartos
           where estado = 'entregado'
             and entregadoen >= now() - interval '14 days'
           group by moneda
        ) s
      ),
      'porDia', (
        select coalesce(
          json_agg(
            json_build_object(
              'fecha', to_char(d.dia, 'YYYY-MM-DD'),
              'entregas', d.entregas
            )
            order by d.dia
          ),
          '[]'::json
        )
        from por_dia d
      ),
      'estados', (
        select coalesce(
          json_agg(
            json_build_object('estado', s.estado, 'total', s.total)
            order by s.total desc, s.estado
          ),
          '[]'::json
        )
        from (
          select estado, count(*)::int as total
            from repartos
           group by estado
        ) s
      )
    ) as datos
  `;

  return fila.datos;
}
