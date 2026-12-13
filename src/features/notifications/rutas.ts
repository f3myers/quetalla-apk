/**
 * Rutas antiguas que guardan algunos avisos.
 * Se traducen a las pantallas actuales para que el aviso abra algo real.
 */
const RUTAS_ANTIGUAS: Record<string, string> = {
  "/empresario": "/panel/empresario",
  "/mensajero": "/panel/mensajero",
  "/mi-cuenta": "/cuenta",
  "/cuenta-suspendida": "/cuenta",
};

const SECCION_ADMIN_POR_TIPO: Record<string, string> = {
  negocio: "negocios",
  pedido: "pedidos",
  solicitud: "solicitudes",
};

/** Ruta segura de un aviso. Siempre devuelve una ruta interna. */
export function rutaDeAviso(
  url: string | null | undefined,
  tipo?: string,
): string {
  const limpia = (url ?? "").trim();

  if (!limpia || !limpia.startsWith("/")) return "/notificaciones";

  // Los avisos antiguos del panel no guardaban la sección.
  if (limpia === "/admin") {
    const seccion = SECCION_ADMIN_POR_TIPO[tipo ?? ""] ?? "solicitudes";
    return `/panel/administrador?seccion=${seccion}`;
  }

  return RUTAS_ANTIGUAS[limpia] ?? limpia;
}
