import Constants from "expo-constants";
import { Platform } from "react-native";

/**
 * Origen de la API. La app nativa reutiliza el backend de la web
 * (`D:\pagina`), así que no hay dos bases de datos ni dos lógicas de negocio.
 *
 * - Emulador Android: 10.0.2.2 apunta al equipo anfitrión.
 * - iOS / web: 127.0.0.1.
 * - Móvil real: se toma la IP del equipo desde el host de Expo; si no se
 *   puede, define `EXPO_PUBLIC_API_URL`.
 */
const POR_DEFECTO = Platform.select({
  android: "http://10.0.2.2:3000",
  default: "http://127.0.0.1:3000",
});

function hostDeDesarrollo(): string | null {
  const hostUri =
    Constants.expoConfig?.hostUri ??
    (Constants.expoGoConfig as { debuggerHost?: string } | undefined)
      ?.debuggerHost;

  const host = hostUri?.split(":")[0]?.trim();

  return host && host !== "localhost" ? host : null;
}

const host = Platform.OS === "web" ? null : hostDeDesarrollo();

export const API_URL = (
  process.env.EXPO_PUBLIC_API_URL?.trim() ||
  (host ? `http://${host}:3000` : POR_DEFECTO)
).replace(/\/+$/, "");

export const SUPABASE_URL = (
  process.env.EXPO_PUBLIC_SUPABASE_URL ?? ""
).trim();

export const SUPABASE_ANON_KEY = (
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? ""
).trim();

/**
 * WhatsApp del administrador para pagar o renovar un plan. Solo dígitos.
 * Se cambia con `EXPO_PUBLIC_WHATSAPP_ADMIN` sin tocar el código.
 */
export const WHATSAPP_ADMIN = (
  process.env.EXPO_PUBLIC_WHATSAPP_ADMIN?.trim() || "5355500000"
).replace(/[^\d]/g, "");

/** Sin estas dos variables la app puede navegar, pero no autenticarse. */
export const SUPABASE_CONFIGURADO = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

/** Proyecto de EAS que firma los tokens de notificaciones push. */
export const EAS_PROJECT_ID = (
  process.env.EXPO_PUBLIC_EAS_PROJECT_ID ?? ""
).trim();

/** Convierte las rutas de imagen relativas del backend en URLs absolutas. */
export function imagenUrl(ruta?: string | null): string | null {
  if (!ruta) return null;
  if (/^(https?:|data:|file:|blob:)/i.test(ruta)) return ruta;
  if (ruta.startsWith("/")) return `${API_URL}${ruta}`;
  return ruta;
}

/**
 * URL de la miniatura de una imagen subida.
 * El servidor guarda la miniatura como `<archivo>-min.webp` junto a la
 * principal. Si la ruta no es de `/uploads/` (por ejemplo, imágenes de
 * ejemplo) o no es WebP, devuelve la imagen original.
 */
export function imagenMiniatura(ruta?: string | null): string | null {
  if (!ruta) return null;

  const base = ruta.startsWith(`${API_URL}/uploads/`)
    ? ruta.slice(API_URL.length)
    : ruta;
  const esImagenSubida =
    base.startsWith("/uploads/") &&
    /\.webp$/i.test(base) &&
    !/-min\.webp$/i.test(base);

  return imagenUrl(
    esImagenSubida ? base.replace(/\.webp$/i, "-min.webp") : ruta,
  );
}