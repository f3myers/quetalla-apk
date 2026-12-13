import * as Linking from "expo-linking";
import { Platform } from "react-native";

export type EnlaceRecuperacion = {
  code: string | null;
  tokenHash: string | null;
  accessToken: string | null;
  refreshToken: string | null;
  error: string | null;
};

/**
 * Supabase puede devolver el enlace de recuperación de tres formas:
 * `?code=` (PKCE), `?token_hash=` o los tokens en el fragmento `#`.
 * Se aceptan las tres para que el correo funcione en móvil y en web.
 */
export function leerEnlaceRecuperacion(url: string): EnlaceRecuperacion {
  const [sinFragmento, fragmento = ""] = url.split("#");
  const consulta = sinFragmento.includes("?")
    ? sinFragmento.slice(sinFragmento.indexOf("?") + 1)
    : "";
  const query = new URLSearchParams(consulta);
  const hash = new URLSearchParams(fragmento);

  function valor(clave: string): string | null {
    return hash.get(clave) ?? query.get(clave);
  }

  const error =
    valor("error_description") ??
    valor("error_code") ??
    valor("error");

  return {
    code: valor("code"),
    tokenHash: valor("token_hash"),
    accessToken: valor("access_token"),
    refreshToken: valor("refresh_token"),
    error: error ? decodeURIComponent(error.replace(/\+/g, " ")) : null,
  };
}

/** URL a la que Supabase devuelve al usuario después de pulsar el correo. */
export function urlNuevaContrasena(): string {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    return `${window.location.origin}/nueva-contrasena`;
  }

  return Linking.createURL("nueva-contrasena");
}
