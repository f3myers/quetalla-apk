import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import {
  AuthNoDisponibleError,
  PATRON_COOKIE_SESION,
  esFalloTransitorio,
} from "@/server/auth-errors";
import { ApiError } from "@/server/http";
import { sql } from "@/server/database/client";
import { obtenerJwks } from "@/server/supabase-jwks";
import type { RolClave, RolEstado, UsuarioSesion } from "@/shared/types/roles";

/** Backend · cliente de Supabase con cookies (solo servidor). */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Las cookies no se pueden modificar en algunos contextos
            // de Server Components. Se actualizarán desde el servidor
            // cuando corresponda.
          }
        },
      },
    },
  );
}

/** Identidad mínima verificada del usuario de Supabase. */
export type UsuarioAuth = {
  id: string;
  email?: string;
  userMetadata: Record<string, unknown>;
};

async function hayCookiesDeSesion(): Promise<boolean> {
  const cookieStore = await cookies();

  return cookieStore
    .getAll()
    .some(({ name }) => PATRON_COOKIE_SESION.test(name));
}

/** Intentos de validación de la sesión antes de darla por no disponible. */
const INTENTOS_SESION = 3;

function aUsuarioAuth(claims: Record<string, unknown>): UsuarioAuth | null {
  const id = typeof claims.sub === "string" ? claims.sub : null;

  if (!id) return null;

  const metadatos = claims.user_metadata;

  return {
    id,
    email: typeof claims.email === "string" ? claims.email : undefined,
    userMetadata:
      metadatos && typeof metadatos === "object"
        ? (metadatos as Record<string, unknown>)
        : {},
  };
}

async function leerClaims(): Promise<Record<string, unknown> | null> {
  const supabase = await createClient();
  const jwks = await obtenerJwks();
  const { data, error } = await supabase.auth.getClaims(
    undefined,
    jwks ? { jwks } : undefined,
  );

  if (error) throw error;

  return (data?.claims as Record<string, unknown> | undefined) ?? null;
}

/**
 * Token de la app nativa. Expo no comparte cookies con el navegador, así que
 * los clientes móviles envían el `access_token` de Supabase en la cabecera
 * `Authorization: Bearer <jwt>`.
 */
async function leerTokenPortador(): Promise<string | null> {
  try {
    const cabeceras = await headers();
    const autorizacion = cabeceras.get("authorization");

    if (!autorizacion?.startsWith("Bearer ")) return null;

    const token = autorizacion.slice(7).trim();

    return token || null;
  } catch {
    return null;
  }
}

async function leerClaimsDeToken(
  token: string,
): Promise<Record<string, unknown> | null> {
  const supabase = await createClient();
  const jwks = await obtenerJwks();
  const { data, error } = await supabase.auth.getClaims(
    token,
    jwks ? { jwks } : undefined,
  );

  if (error) throw error;

  return (data?.claims as Record<string, unknown> | undefined) ?? null;
}

/**
 * Devuelve el usuario autenticado o `null`.
 *
 * `getClaims()` valida el JWT en local (sin llamar al servidor de Auth) cuando
 * el proyecto firma con clave asimétrica. Eso evita los ~3 s de espera y los
 * 401 falsos que aparecían cuando esa llamada fallaba o dos peticiones
 * refrescaban el token a la vez: un fallo transitorio se reintenta con una
 * espera creciente y, si persiste, se lanza `AuthNoDisponibleError` en vez de
 * responder «sin sesión».
 */
export async function getCurrentUser(): Promise<UsuarioAuth | null> {
  const tokenPortador = await leerTokenPortador();

  if (!tokenPortador && !(await hayCookiesDeSesion())) return null;

  const leer = () =>
    tokenPortador ? leerClaimsDeToken(tokenPortador) : leerClaims();

  for (let intento = 1; intento <= INTENTOS_SESION; intento++) {
    try {
      const claims = await leer();
      return claims ? aUsuarioAuth(claims) : null;
    } catch (error) {
      if (!esFalloTransitorio(error)) return null;
      if (intento === INTENTOS_SESION) {
        const causa = error as {
          name?: string;
          status?: number;
          code?: string;
          message?: string;
        } | null;

        console.warn("AUTH · sesión sin verificar", {
          nombre: causa?.name,
          estado: causa?.status,
          codigo: causa?.code,
          mensaje: causa?.message,
        });

        throw new AuthNoDisponibleError(error);
      }

      await new Promise((resolver) => setTimeout(resolver, 150 * intento));
    }
  }

  return null;
}

/** Nombre visible a partir de los metadatos o del correo. */
export function getUserDisplayName(user: UsuarioAuth): string {
  const metadataName =
    user.userMetadata.full_name ?? user.userMetadata.name;

  if (typeof metadataName === "string" && metadataName.trim()) {
    return metadataName.trim();
  }

  const emailName = user.email?.split("@")[0];

  if (!emailName) return "Usuario";

  return emailName
    .split(/[._-]+/)
    .filter(Boolean)
    .map(
      (word) => word.charAt(0).toLocaleUpperCase("es") + word.slice(1),
    )
    .join(" ");
}

type UsuarioRow = {
  idusuario: string;
  nombre: string;
  correo: string;
  telefono: string | null;
  avatar: string | null;
  perfilcompleto: boolean;
  activo: boolean;
  municipio_id: string | null;
  municipio_nombre: string | null;
  municipio_slug: string | null;
  provincia_nombre: string | null;
  provincia_slug: string | null;
  roles: Record<string, RolEstado> | null;
};

function mapUsuario(row: UsuarioRow): UsuarioSesion {
  return {
    id: row.idusuario,
    nombre: row.nombre,
    correo: row.correo,
    telefono: row.telefono,
    avatar: row.avatar,
    municipio:
      row.municipio_id && row.municipio_nombre && row.provincia_nombre
        ? {
            id: row.municipio_id,
            nombre: row.municipio_nombre,
            slug: row.municipio_slug ?? "",
            provincia: {
              nombre: row.provincia_nombre,
              slug: row.provincia_slug ?? "",
            },
          }
        : null,
    perfilCompleto: row.perfilcompleto,
    activo: row.activo,
    roles: (row.roles ?? {}) as Partial<Record<RolClave, RolEstado>>,
  };
}

async function leerUsuario(id: string): Promise<UsuarioRow | null> {
  const rows = await sql<UsuarioRow[]>`
    select
      u.idusuario, u.nombre, u.correo, u.telefono, u.avatar,
      u.perfilcompleto, u.activo,
      u.municipioidmunicipio as municipio_id,
      m.nombre as municipio_nombre,
      m.slug as municipio_slug,
      p.nombreprovincia as provincia_nombre,
      p.slug as provincia_slug,
      coalesce(
        jsonb_object_agg(r.clave, ur.estado)
          filter (where r.clave is not null),
        '{}'::jsonb
      ) as roles
    from usuario u
    left join municipio m on m.idmunicipio = u.municipioidmunicipio
    left join provincia p on p.idprovincia = m.provinciaidprovincia
    left join usuariorol ur on ur.usuarioidusuario = u.idusuario
    left join rol r on r.idrol = ur.rolidrol
    where u.idusuario = ${id}
    group by u.idusuario, m.nombre, m.slug, p.nombreprovincia, p.slug
    limit 1
  `;

  return rows[0] ?? null;
}

/**
 * Usuario de la aplicación (no solo de Supabase) con sus roles.
 * Si el trigger no creó la fila —cuentas antiguas o altas manuales—, se crea
 * aquí con los datos mínimos, igual que haría el trigger.
 */
export const getUsuarioSesion = cache(
  async (): Promise<UsuarioSesion | null> => {
    const user = await getCurrentUser();

    if (!user?.email) return null;

    let fila = await leerUsuario(user.id);

    if (!fila) {
      // En desarrollo con el clúster local, `auth.users` es un stub: la cuenta
      // se creó en Supabase Auth y aquí aún no existe. Se replica para que la
      // FK de `usuario` no tumbe el primer acceso. En Supabase real la fila ya
      // existe y el conflicto deja todo como estaba.
      try {
        await sql`
          insert into auth.users (id, email)
          values (${user.id}, ${user.email})
          on conflict (id) do nothing
        `;
      } catch {
        // Sin acceso al esquema `auth` (permisos), se sigue: quizá la fila ya
        // exista y el trigger solo necesitaba tiempo.
      }

      await sql`
        insert into public.usuario (idusuario, nombre, correo)
        values (${user.id}, ${getUserDisplayName(user)}, ${user.email})
        on conflict (idusuario) do nothing
      `;

      fila = await leerUsuario(user.id);
    }

    return fila ? mapUsuario(fila) : null;
  },
);

/** Guard de página: exige sesión. */
export async function requireUser(
  nextPath = "/mi-cuenta",
): Promise<UsuarioAuth> {
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  return user;
}

/** Guard de página: exige sesión y perfil completo. */
export async function requireUsuarioSesion(
  nextPath = "/mi-cuenta",
): Promise<UsuarioSesion> {
  const usuario = await getUsuarioSesion();

  if (!usuario) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  if (!usuario.activo) {
    redirect("/cuenta-suspendida");
  }

  if (!usuario.perfilCompleto) {
    redirect(`/completar-perfil?next=${encodeURIComponent(nextPath)}`);
  }

  return usuario;
}

/** Guard de página: exige un rol activo concreto. */
export async function requireRolActivo(
  clave: RolClave,
  nextPath: string,
): Promise<UsuarioSesion> {
  const usuario = await requireUsuarioSesion(nextPath);

  if (usuario.roles[clave] !== "activo") {
    redirect(`/mi-cuenta?rol=${clave}`);
  }

  return usuario;
}

/** Guard de API: exige sesión. Lanza `ApiError` (no redirige). */
export async function requireApiUsuario(): Promise<UsuarioSesion> {
  let usuario: UsuarioSesion | null;

  try {
    usuario = await getUsuarioSesion();
  } catch (error) {
    if (error instanceof AuthNoDisponibleError) {
      throw new ApiError(
        503,
        "auth_no_disponible",
        "No hemos podido comprobar tu sesión. Vuelve a intentarlo.",
      );
    }

    throw error;
  }

  if (!usuario) {
    throw new ApiError(401, "no_autenticado", "Inicia sesión para continuar.");
  }

  if (!usuario.activo) {
    throw new ApiError(403, "cuenta_suspendida", "Tu cuenta está suspendida.");
  }

  return usuario;
}

/** Guard de API: exige perfil completo. */
export async function requireApiPerfil(): Promise<UsuarioSesion> {
  const usuario = await requireApiUsuario();

  if (!usuario.perfilCompleto) {
    throw new ApiError(
      403,
      "perfil_incompleto",
      "Completa tu perfil antes de continuar.",
      { siguiente: "/completar-perfil" },
    );
  }

  return usuario;
}

/** Guard de API: exige un rol activo. */
export async function requireApiRol(
  clave: RolClave,
): Promise<UsuarioSesion> {
  const usuario = await requireApiPerfil();

  if (usuario.roles[clave] !== "activo") {
    throw new ApiError(
      403,
      clave === "administrador" ? "sin_permiso" : "rol_requerido",
      `Necesitas el rol de ${clave} activo para esta acción.`,
      { rol: clave },
    );
  }

  return usuario;
}
