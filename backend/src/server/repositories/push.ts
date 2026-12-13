import { sql } from "@/server/database/client";

/**
 * Backend · dispositivos que reciben notificaciones push.
 * El token de Expo es único: si otra cuenta entra en el mismo teléfono,
 * el token pasa a esa cuenta.
 */

export async function guardarDispositivo(
  usuarioId: string,
  token: string,
  plataforma: "android" | "ios" | null,
): Promise<void> {
  await sql`
    insert into public.dispositivo_push (
      usuarioidusuario, token, plataforma
    ) values (
      ${usuarioId}, ${token}, ${plataforma}
    )
    on conflict (token) do update
      set usuarioidusuario = excluded.usuarioidusuario,
          plataforma = excluded.plataforma,
          actualizadoen = now()
  `;
}

export async function eliminarDispositivo(
  usuarioId: string,
  token: string,
): Promise<void> {
  await sql`
    delete from public.dispositivo_push
     where usuarioidusuario = ${usuarioId}
       and token = ${token}
  `;
}

/** Tokens de una lista de cuentas, sin repetir. */
export async function tokensDeUsuarios(
  usuarios: string[],
): Promise<string[]> {
  const tokens = new Set<string>();

  // La lista es corta (avisos a una cuenta o a los administradores).
  for (const usuarioId of new Set(usuarios)) {
    const filas = await sql<{ token: string }[]>`
      select token
        from public.dispositivo_push
       where usuarioidusuario = ${usuarioId}
    `;

    for (const fila of filas) tokens.add(fila.token);
  }

  return [...tokens];
}

/** Borra tokens que Expo ya no reconoce. */
export async function eliminarTokensInvalidos(
  tokens: string[],
): Promise<void> {
  if (tokens.length === 0) return;

  for (const token of tokens) {
    await sql`
      delete from public.dispositivo_push
       where token = ${token}
    `;
  }
}
