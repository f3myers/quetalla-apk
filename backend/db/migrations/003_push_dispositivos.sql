-- =====================================================
-- DISPOSITIVOS PARA NOTIFICACIONES PUSH — QuéTalla
-- Un registro por teléfono. El token de Expo identifica
-- el dispositivo y se actualiza si cambia de dueño.
-- =====================================================

create table if not exists public.dispositivo_push (
  iddispositivo        uuid primary key default gen_random_uuid(),
  usuarioidusuario     uuid not null
                       references public.usuario(idusuario) on delete cascade,
  token                text not null,
  plataforma           varchar(20),
  creadoen             timestamp not null default now(),
  actualizadoen        timestamp not null default now(),

  constraint dispositivo_push_token_unico unique (token),
  constraint dispositivo_push_plataforma_check check (
    plataforma is null or plataforma in ('android', 'ios')
  )
);

create index if not exists dispositivo_push_usuario_idx
  on public.dispositivo_push (usuarioidusuario);
