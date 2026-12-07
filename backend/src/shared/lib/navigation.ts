/** Destino por defecto tras iniciar sesión. */
export const DEFAULT_AUTH_REDIRECT = "/mi-cuenta";

const AUTH_ROUTES = [
  "/login",
  "/registro",
  "/auth",
  "/recuperar",
  "/completar-perfil",
];

/**
 * Devuelve una ruta interna segura a partir de `?next=`.
 * Evita redirecciones abiertas (`//dominio`, `https://…`) y bucles hacia
 * las propias pantallas de acceso.
 */
export function safeNextPath(
  value: string | null | undefined,
  fallback: string = DEFAULT_AUTH_REDIRECT,
): string {
  if (!value) return fallback;

  const path = value.trim();

  if (!path.startsWith("/")) return fallback;
  if (path.startsWith("//") || path.includes("://") || path.includes("\\")) {
    return fallback;
  }

  const pathname = path.split("?")[0];

  if (AUTH_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`))) {
    return fallback;
  }

  return path;
}

/**
 * Destino obligatorio tras iniciar sesión o crear la cuenta: el usuario pasa
 * primero por «Completar perfil» y desde ahí sigue a la ruta que pedía.
 */
export function rutaCompletarPerfil(
  next: string | null | undefined,
): string {
  const destino = safeNextPath(next);

  if (destino === DEFAULT_AUTH_REDIRECT) return "/completar-perfil";

  return `/completar-perfil?next=${encodeURIComponent(destino)}`;
}
