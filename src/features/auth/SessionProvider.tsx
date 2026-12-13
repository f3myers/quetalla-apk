import type { AuthError, Session } from "@supabase/supabase-js";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { SUPABASE_CONFIGURADO } from "@/config/env";
import { urlNuevaContrasena } from "@/features/auth/recuperacion";
import {
  eliminarCuentaApi,
  obtenerPerfil,
} from "@/features/profile/api";
import { supabase } from "@/lib/supabase";
import type { UsuarioSesion } from "@/types/user";

export type ResultadoAuth = {
  error?: string;
  /** El alta se creó pero Supabase exige confirmar el correo. */
  requiereConfirmacion?: boolean;
  /** Estado del perfil tras entrar, para decidir si falta completarlo. */
  perfilCompleto?: boolean;
};

type SesionContexto = {
  configurado: boolean;
  session: Session | null;
  token: string | null;
  usuario: UsuarioSesion | null;
  /** Carga inicial de la sesión guardada. */
  cargando: boolean;
  cargandoPerfil: boolean;
  errorPerfil: string | null;
  iniciarSesion: (correo: string, contrasena: string) => Promise<ResultadoAuth>;
  registrarse: (
    correo: string,
    contrasena: string,
    nombre: string,
  ) => Promise<ResultadoAuth>;
  recuperarContrasena: (correo: string) => Promise<ResultadoAuth>;
  cerrarSesion: () => Promise<void>;
  eliminarCuenta: () => Promise<ResultadoAuth>;
  refrescarPerfil: () => Promise<UsuarioSesion | null>;
};

const SesionContext = createContext<SesionContexto | null>(null);

/** Traduce los errores de Supabase Auth a mensajes claros en español. */
function mensajeAuth(error: AuthError): string {
  const codigo = error.code ?? "";
  const mensaje = error.message.toLowerCase();

  if (
    codigo === "invalid_credentials" ||
    mensaje.includes("invalid login credentials")
  ) {
    return "Correo o contraseña incorrectos.";
  }

  if (
    codigo === "email_not_confirmed" ||
    mensaje.includes("email not confirmed")
  ) {
    return "Tu correo aún no está confirmado. Revisa tu bandeja de entrada.";
  }

  if (
    codigo === "user_already_exists" ||
    mensaje.includes("already registered")
  ) {
    return "Ese correo ya tiene una cuenta. Inicia sesión.";
  }

  if (
    codigo === "weak_password" ||
    mensaje.includes("password should be at least")
  ) {
    return "La contraseña debe tener al menos 6 caracteres.";
  }

  if (
    codigo === "over_email_send_rate_limit" ||
    mensaje.includes("rate limit") ||
    mensaje.includes("too many requests")
  ) {
    return "Demasiados intentos seguidos. Espera un minuto y vuelve a probar.";
  }

  if (
    codigo === "validation_failed" ||
    mensaje.includes("invalid email") ||
    mensaje.includes("unable to validate email")
  ) {
    return "Escribe un correo válido.";
  }

  if (mensaje.includes("network") || mensaje.includes("fetch")) {
    return "No pudimos conectar con Supabase. Comprueba tu conexión.";
  }

  return error.message || "No pudimos completar la operación.";
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [usuario, setUsuario] = useState<UsuarioSesion | null>(null);
  const [cargando, setCargando] = useState(true);
  const [cargandoPerfil, setCargandoPerfil] = useState(false);
  const [errorPerfil, setErrorPerfil] = useState<string | null>(null);
  const [versionPerfil, setVersionPerfil] = useState(0);

  useEffect(() => {
    if (!supabase) {
      setCargando(false);
      return;
    }

    let activo = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (activo) setSession(data.session);
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    const { data } = supabase.auth.onAuthStateChange((_evento, siguiente) => {
      setSession(siguiente);
    });

    return () => {
      activo = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const token = session?.access_token ?? null;

  useEffect(() => {
    if (!token) {
      setUsuario(null);
      setErrorPerfil(null);
      return;
    }

    let activo = true;
    const control = new AbortController();

    setCargandoPerfil(true);

    obtenerPerfil(token, control.signal)
      .then((perfil) => {
        if (activo) {
          setUsuario(perfil);
          setErrorPerfil(null);
        }
      })
      .catch((error: unknown) => {
        if (!activo || control.signal.aborted) return;

        const mensaje =
          error instanceof Error
            ? error.message
            : "No pudimos cargar tu perfil.";

        setErrorPerfil(mensaje);
      })
      .finally(() => {
        if (activo) setCargandoPerfil(false);
      });

    return () => {
      activo = false;
      control.abort();
    };
  }, [token, versionPerfil]);

  const iniciarSesion = useCallback(
    async (correo: string, contrasena: string): Promise<ResultadoAuth> => {
      if (!supabase) {
        return {
          error:
            "Falta configurar Supabase. Revisa EXPO_PUBLIC_SUPABASE_URL y EXPO_PUBLIC_SUPABASE_ANON_KEY.",
        };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: correo.trim().toLowerCase(),
        password: contrasena,
      });

      if (error) return { error: mensajeAuth(error) };

      let perfilCompleto: boolean | undefined;

      if (data.session) {
        try {
          const perfil = await obtenerPerfil(data.session.access_token);
          perfilCompleto = perfil.perfilCompleto;
        } catch {
          // El perfil se reintenta en segundo plano desde el proveedor.
        }
      }

      return { perfilCompleto };
    },
    [],
  );

  const registrarse = useCallback(
    async (
      correo: string,
      contrasena: string,
      nombre: string,
    ): Promise<ResultadoAuth> => {
      if (!supabase) {
        return {
          error:
            "Falta configurar Supabase. Revisa EXPO_PUBLIC_SUPABASE_URL y EXPO_PUBLIC_SUPABASE_ANON_KEY.",
        };
      }

      const { data, error } = await supabase.auth.signUp({
        email: correo.trim().toLowerCase(),
        password: contrasena,
        options: {
          data: { full_name: nombre.trim().replace(/\s+/g, " ") },
        },
      });

      if (error) return { error: mensajeAuth(error) };

      if (!data.session) return { requiereConfirmacion: true };

      let perfilCompleto: boolean | undefined;

      try {
        const perfil = await obtenerPerfil(data.session.access_token);
        perfilCompleto = perfil.perfilCompleto;
      } catch {
        // Sin perfil visible todavía; la pantalla de alta lo reintenta.
      }

      return { perfilCompleto };
    },
    [],
  );

  const recuperarContrasena = useCallback(
    async (correo: string): Promise<ResultadoAuth> => {
      if (!supabase) {
        return {
          error:
            "Falta configurar Supabase. Revisa EXPO_PUBLIC_SUPABASE_URL y EXPO_PUBLIC_SUPABASE_ANON_KEY.",
        };
      }

      const { error } = await supabase.auth.resetPasswordForEmail(
        correo.trim().toLowerCase(),
        { redirectTo: urlNuevaContrasena() },
      );

      return error ? { error: mensajeAuth(error) } : {};
    },
    [],
  );

  const cerrarSesion = useCallback(async () => {
    await supabase?.auth.signOut();
    setUsuario(null);
    setErrorPerfil(null);
  }, []);

  const eliminarCuenta = useCallback(async (): Promise<ResultadoAuth> => {
    if (!token) return { error: "No hay una sesión activa." };

    try {
      await eliminarCuentaApi(token);
    } catch (error) {
      return {
        error:
          error instanceof Error
            ? error.message
            : "No pudimos eliminar la cuenta.",
      };
    }

    // La identidad ya no existe: se limpia la sesión local aunque signOut falle.
    try {
      await supabase?.auth.signOut();
    } catch {
      // Sin sesión en el servidor; el estado local se limpia igual.
    }

    setUsuario(null);
    setErrorPerfil(null);
    return {};
  }, [token]);

  const refrescarPerfil = useCallback(async () => {
    if (!token) return null;

    try {
      const perfil = await obtenerPerfil(token);
      setUsuario(perfil);
      setErrorPerfil(null);
      return perfil;
    } catch (error) {
      setErrorPerfil(
        error instanceof Error ? error.message : "No pudimos cargar tu perfil.",
      );
      return null;
    }
  }, [token]);

  const valor = useMemo<SesionContexto>(
    () => ({
      configurado: SUPABASE_CONFIGURADO,
      session,
      token,
      usuario,
      cargando,
      cargandoPerfil,
      errorPerfil,
      iniciarSesion,
      registrarse,
      recuperarContrasena,
      cerrarSesion,
      eliminarCuenta,
      refrescarPerfil,
    }),
    [
      session,
      token,
      usuario,
      cargando,
      cargandoPerfil,
      errorPerfil,
      iniciarSesion,
      registrarse,
      recuperarContrasena,
      cerrarSesion,
      eliminarCuenta,
      refrescarPerfil,
    ],
  );

  return (
    <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>
  );
}

export function useSesion(): SesionContexto {
  const contexto = useContext(SesionContext);

  if (!contexto) {
    throw new Error("useSesion debe usarse dentro de <SessionProvider>.");
  }

  return contexto;
}

/** Para pantallas que exigen cuenta: devuelve `true` mientras se resuelve. */
export function useSesionRequerida(): {
  listo: boolean;
  usuario: UsuarioSesion | null;
} {
  const { cargando, usuario } = useSesion();

  return { listo: !cargando && usuario !== null, usuario };
}