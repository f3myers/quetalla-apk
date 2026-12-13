-- =====================================================
-- SUSPENSIÓN DE NEGOCIOS — QuéTalla
-- Un negocio suspendido deja de ser público, pero su dueño
-- sigue viéndolo en su panel y no puede editarlo ni publicar
-- productos, servicios, empleos o eventos hasta restaurarlo.
-- =====================================================

alter table public.negocio
  add column if not exists suspendidoen timestamp,
  add column if not exists suspendidopor uuid
    references public.usuario(idusuario),
  add column if not exists motivosuspension varchar(255);

-- Búsquedas del catálogo: los suspendidos no cuentan como activos.
create index if not exists negocio_suspendido_idx
  on public.negocio (suspendidoen)
  where suspendidoen is not null;
