import * as Linking from "expo-linking";
import { useRouter } from "expo-router";
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Lock,
} from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Boton from "@/components/ui/Boton";
import Campo from "@/components/ui/Campo";
import AuthLayout from "@/features/auth/AuthLayout";
import {
  leerEnlaceRecuperacion,
  type EnlaceRecuperacion,
} from "@/features/auth/recuperacion";
import { useSesion } from "@/features/auth/SessionProvider";
import { supabase } from "@/lib/supabase";
import { colors, fonts, radius, text } from "@/theme";

type Estado = "cargando" | "listo" | "error" | "hecho";

/** Texto claro para los fallos más comunes de Supabase Auth. */
function mensajeError(mensaje: string): string {
  const texto = mensaje.toLowerCase();

  if (texto.includes("same password")) {
    return "La contraseña nueva debe ser distinta de la anterior.";
  }

  if (texto.includes("session missing") || texto.includes("jwt expired")) {
    return "El enlace venció o ya se usó. Pide uno nuevo.";
  }

  if (texto.includes("password should be at least")) {
    return "La contraseña debe tener al menos 6 caracteres.";
  }

  if (texto.includes("network") || texto.includes("fetch")) {
    return "No pudimos conectar. Comprueba tu conexión.";
  }

  return mensaje || "No pudimos cambiar la contraseña.";
}

export default function NuevaContrasenaScreen() {
  const router = useRouter();
  const { configurado } = useSesion();
  const [estado, setEstado] = useState<Estado>("cargando");
  const [errorEnlace, setErrorEnlace] = useState<string | null>(null);
  const [contrasena, setContrasena] = useState("");
  const [repetida, setRepetida] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const procesado = useRef(false);

  useEffect(() => {
    if (!supabase) {
      setErrorEnlace("Falta configurar Supabase en esta instalación.");
      setEstado("error");
      return;
    }

    let activo = true;

    async function abrirEnlace(url: string) {
      if (procesado.current) return;
      procesado.current = true;

      const datos: EnlaceRecuperacion = leerEnlaceRecuperacion(url);

      if (datos.error) {
        if (activo) {
          setErrorEnlace(
            "El enlace venció o ya se usó. Pide uno nuevo desde «Recuperar contraseña».",
          );
          setEstado("error");
        }
        return;
      }

      try {
        if (datos.code) {
          const { error: fallo } = await supabase!.auth.exchangeCodeForSession(
            datos.code,
          );
          if (fallo) throw fallo;
        } else if (datos.tokenHash) {
          const { error: fallo } = await supabase!.auth.verifyOtp({
            token_hash: datos.tokenHash,
            type: "recovery",
          });
          if (fallo) throw fallo;
        } else if (datos.accessToken && datos.refreshToken) {
          const { error: fallo } = await supabase!.auth.setSession({
            access_token: datos.accessToken,
            refresh_token: datos.refreshToken,
          });
          if (fallo) throw fallo;
        } else {
          throw new Error(
            "Abre el enlace que enviamos a tu correo para crear la contraseña.",
          );
        }

        // En web se quita el código de la barra para que no se reutilice.
        if (Platform.OS === "web" && typeof window !== "undefined") {
          try {
            window.history.replaceState({}, "", "/nueva-contrasena");
          } catch {
            // El enlace ya se canjeó; la barra no es imprescindible.
          }
        }

        if (activo) setEstado("listo");
      } catch (fallo) {
        if (!activo) return;

        const mensaje =
          fallo instanceof Error
            ? fallo.message
            : "No pudimos validar el enlace.";

        setErrorEnlace(
          mensaje.includes("Abre el enlace")
            ? mensaje
            : "El enlace venció, ya se usó o se abrió en otro dispositivo. Pide uno nuevo.",
        );
        setEstado("error");
      }
    }

    void (async () => {
      const inicial = await Linking.getInitialURL();

      if (inicial) {
        await abrirEnlace(inicial);
        return;
      }

      if (Platform.OS === "web" && typeof window !== "undefined") {
        await abrirEnlace(window.location.href);
        return;
      }

      if (activo) {
        setErrorEnlace(
          "Abre el enlace que enviamos a tu correo para crear la contraseña.",
        );
        setEstado("error");
      }
    })();

    const suscripcion = Linking.addEventListener("url", ({ url }) => {
      void abrirEnlace(url);
    });

    return () => {
      activo = false;
      suscripcion.remove();
    };
  }, []);

  async function guardar() {
    setError(null);

    if (!supabase) {
      setError("Falta configurar Supabase en esta instalación.");
      return;
    }

    if (contrasena.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (contrasena !== repetida) {
      setError("Las dos contraseñas no coinciden.");
      return;
    }

    setGuardando(true);
    const { error: fallo } = await supabase.auth.updateUser({
      password: contrasena,
    });

    if (fallo) {
      setGuardando(false);
      setError(mensajeError(fallo.message));
      return;
    }

    // Se cierra la sesión de recuperación: hay que entrar con la clave nueva.
    await supabase.auth.signOut().catch(() => undefined);
    setGuardando(false);
    setEstado("hecho");
  }

  if (!configurado) {
    return (
      <AuthLayout
        titulo="Falta configuración"
        subtitulo="Esta instalación no tiene las claves de Supabase."
        mostrarVolver={false}
      >
        <View style={styles.aviso}>
          <AlertCircle size={16} color={colors.dangerText} />
          <Text style={styles.avisoTexto}>
            Revisa EXPO_PUBLIC_SUPABASE_URL y EXPO_PUBLIC_SUPABASE_ANON_KEY.
          </Text>
        </View>
      </AuthLayout>
    );
  }

  if (estado === "cargando") {
    return (
      <AuthLayout
        titulo="Comprobando enlace"
        subtitulo="Estamos validando el enlace de tu correo."
        mostrarVolver={false}
      >
        <View style={styles.centro}>
          <ActivityIndicator color={colors.brand700} />
        </View>
      </AuthLayout>
    );
  }

  if (estado === "error") {
    return (
      <AuthLayout
        titulo="Enlace no válido"
        subtitulo="No pudimos abrir la recuperación de contraseña."
        mostrarVolver={false}
      >
        <View style={styles.errorCaja}>
          <AlertCircle size={17} color={colors.dangerText} />
          <Text style={styles.errorTexto}>
            {errorEnlace ?? "El enlace venció o ya se usó."}
          </Text>
        </View>

        <Boton
          titulo="Pedir otro enlace"
          onPress={() => router.replace("/recuperar" as never)}
        />
        <Boton
          titulo="Volver a entrar"
          variante="secundario"
          onPress={() => router.replace("/login" as never)}
        />
      </AuthLayout>
    );
  }

  if (estado === "hecho") {
    return (
      <AuthLayout
        titulo="Contraseña actualizada"
        subtitulo="Ya puedes entrar con tu contraseña nueva."
        mostrarVolver={false}
      >
        <View style={styles.exito}>
          <View style={styles.exitoIcono}>
            <CheckCircle2
              size={34}
              color={colors.successText}
              strokeWidth={1.9}
            />
          </View>
          <Text style={styles.exitoTexto}>
            Guarda tu contraseña nueva. La usarás la próxima vez que entres.
          </Text>
        </View>

        <Boton
          titulo="Iniciar sesión"
          onPress={() => router.replace("/login" as never)}
        />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      titulo="Crea tu contraseña nueva"
      subtitulo="Elige una contraseña que no uses en otros sitios."
      mostrarVolver={false}
      pie={
        <View style={styles.pieFila}>
          <Text style={styles.pieTexto}>¿El enlace no funciona?</Text>
          <Pressable
            onPress={() => router.replace("/recuperar" as never)}
            hitSlop={8}
          >
            <Text style={styles.enlace}>Pedir otro</Text>
          </Pressable>
        </View>
      }
    >
      <View style={styles.cabecera}>
        <View style={styles.cabeceraIcono}>
          <KeyRound size={18} color={colors.brand700} />
        </View>
        <View style={styles.cabeceraTexto}>
          <Text style={styles.cabeceraTitulo}>Tu nueva clave</Text>
          <Text style={text.caption}>Mínimo 6 caracteres.</Text>
        </View>
      </View>

      <View style={styles.formulario}>
        <Campo
          etiqueta="Contraseña nueva"
          valor={contrasena}
          onChangeText={setContrasena}
          placeholder="Mínimo 6 caracteres"
          icono={<Lock size={17} color={colors.textSoft} />}
          seguro
          autoComplete="new-password"
          textContentType="newPassword"
          editable={!guardando}
        />

        <Campo
          etiqueta="Repite la contraseña"
          valor={repetida}
          onChangeText={setRepetida}
          placeholder="Vuelve a escribirla"
          icono={<Lock size={17} color={colors.textSoft} />}
          seguro
          autoComplete="new-password"
          textContentType="newPassword"
          editable={!guardando}
        />

        {error ? (
          <View style={styles.errorCaja}>
            <AlertCircle size={15} color={colors.dangerText} />
            <Text style={styles.errorTexto}>{error}</Text>
          </View>
        ) : null}

        <Boton
          titulo={guardando ? "Guardando…" : "Guardar contraseña"}
          onPress={guardar}
          cargando={guardando}
          icono={<KeyRound size={16} color={colors.white} />}
        />
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  centro: { alignItems: "center", paddingVertical: 24 },
  cabecera: { flexDirection: "row", alignItems: "center", gap: 10 },
  cabeceraIcono: {
    height: 38,
    width: 38,
    borderRadius: radius.icon,
    backgroundColor: colors.brand50,
    alignItems: "center",
    justifyContent: "center",
  },
  cabeceraTexto: { flex: 1, gap: 1 },
  cabeceraTitulo: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.text,
  },
  formulario: { gap: 13 },
  errorCaja: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 11,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: "#fecdd3",
  },
  errorTexto: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 17,
    color: colors.dangerText,
  },
  aviso: {
    flexDirection: "row",
    gap: 8,
    padding: 11,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: "#fecdd3",
  },
  avisoTexto: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 11.5,
    lineHeight: 17,
    color: colors.dangerText,
  },
  exito: { alignItems: "center", gap: 12 },
  exitoIcono: {
    height: 68,
    width: 68,
    borderRadius: radius.pill,
    backgroundColor: colors.successSoft,
    borderWidth: 1,
    borderColor: colors.successBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  exitoTexto: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textMuted,
    textAlign: "center",
  },
  pieFila: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
  },
  pieTexto: { fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted },
  enlace: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.brand700,
  },
});
