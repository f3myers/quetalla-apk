-- =====================================================
-- SUSCRIPCIONES A PLANES — QuéTalla
-- Un registro por asignación de plan. El histórico se conserva:
-- al cambiar de plan la anterior pasa a 'cancelada'.
-- =====================================================

create table if not exists public.suscripcion (
  idsuscripcion        uuid primary key default gen_random_uuid(),
  usuarioidusuario     uuid not null
                       references public.usuario(idusuario) on delete cascade,
  planclave            varchar(20) not null,
  estado               varchar(20) not null default 'activa',
  precio               numeric(12,2) not null default 0,
  monedacodigo         varchar(3) not null default 'CUP',
  iniciaen             timestamp not null default now(),
  venceen              timestamp,
  asignadapor          uuid references public.usuario(idusuario),
  canceladaen          timestamp,
  motivocancelacion    varchar(255),
  notas                varchar(255),
  creadoen             timestamp not null default now(),
  actualizadoen        timestamp not null default now(),

  constraint suscripcion_plan_check check (
    planclave in ('comprador', 'negocio', 'negocio-pro', 'mensajero')
  ),
  constraint suscripcion_estado_check check (
    estado in (
      'pendiente_pago', 'activa', 'por_vencer', 'vencida', 'cancelada'
    )
  ),
  constraint suscripcion_moneda_check check (
    monedacodigo in ('CUP', 'USD', 'MLC')
  ),
  constraint suscripcion_precio_check check (precio >= 0),
  constraint suscripcion_fechas_check check (
    venceen is null or venceen > iniciaen
  ),
  constraint suscripcion_cancelada_check check (
    estado <> 'cancelada' or canceladaen is not null
  )
);

-- Solo puede haber una suscripción vigente por usuario. Un plan nuevo
-- cancela la anterior dentro de la misma transacción.
create unique index if not exists suscripcion_usuario_actual_idx
  on public.suscripcion (usuarioidusuario)
  where estado in ('pendiente_pago', 'activa', 'por_vencer');

-- Búsqueda diaria de vencimientos.
create index if not exists suscripcion_vence_idx
  on public.suscripcion (venceen)
  where estado in ('activa', 'por_vencer');

create index if not exists suscripcion_usuario_historial_idx
  on public.suscripcion (usuarioidusuario, creadoen desc);
