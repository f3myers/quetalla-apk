/**
 * Piezas de sesión compartidas entre `auth.ts`, `http.ts` y `proxy.ts`.
 * Viven aparte para que `http.ts` pueda reconocer el error sin importar
 * `auth.ts` (que a su vez importa `ApiError` de `http.ts`).
 */

/**
 * La comprobación de sesión no pudo completarse (red o Auth caído). No es lo
 * mismo que «no hay sesión»: quien la reciba debe reintentar, no cerrar sesión.
 */
export class AuthNoDisponibleError extends Error {
  readonly causa?: unknown;

  constructor(causa?: unknown) {
    super("No se pudo comprobar la sesión con Supabase.");
    this.name = "AuthNoDisponibleError";
    this.causa = causa;
  }
}

/** Nombre de las cookies de sesión de Supabase (incluye trozos `.0`, `.1`…). */
export const PATRON_COOKIE_SESION = /^sb-.*-auth-token(\.\d+)?$/;

/** Un fallo es transitorio si no hubo respuesta o el servidor falló. */
export function esFalloTransitorio(error: unknown): boolean {
  const estado = (error as { status?: unknown } | null)?.status;

  if (typeof estado !== "number") return true;

  return estado === 0 || estado === 429 || estado >= 500;
}
