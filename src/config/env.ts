import { Platform } from "react-native";

/**
 * Origen de la API. La app nativa reutiliza el backend de la web
 * (`D:\pagina`), así que no hay dos bases de datos ni dos lógicas de negocio.
 *
 * - Emulador Android: 10.0.2.2 apunta al equipo anfitrión.
 * - iOS / web: 127.0.0.1.
 * - Móvil real: define `EXPO_PUBLIC_API_URL` con la IP del equipo.
 */
const POR_DEFECTO = Platform.select({
  android: "http://10.0.2.2:3000",
  default: "http://127.0.0.1:3000",
});

export const API_URL = (
  process.env.EXPO_PUBLIC_API_URL?.trim() || POR_DEFECTO
).replace(/\/+$/, "");

/** Convierte las rutas de imagen relativas del backend en URLs absolutas. */
export function imagenUrl(ruta?: string | null): string | null {
  if (!ruta) return null;
  if (/^(https?:|data:|file:|blob:)/i.test(ruta)) return ruta;
  if (ruta.startsWith("/")) return `${API_URL}${ruta}`;
  return ruta;
}
