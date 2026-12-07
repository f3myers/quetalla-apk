import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import {
  AlertCircle,
  AtSign,
  CheckCircle2,
  Lock,
  Mail,
} from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Boton from "@/components/ui/Boton";
import Campo from "@/components/ui/Campo";
import AuthLayout from "@/features/auth/AuthLayout";
import { destinoSeguro } from "@/features/auth/navigation";
import { useSesion } from "@/features/auth/SessionProvider";
import { colors, fonts, radius, text } from "@/theme";

export default function RegistroScreen() {
  const router = useRouter();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const destino = destinoSeguro(next);
  const { session, cargando, configurado, registrarse, iniciarSesion } =
    useSesion();

  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [repetida, setRepetida] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [confirmarCorreo, setConfirmarCorreo] = useState(false);

  if (!cargando && session && !confirmarCorreo) {
    return <Redirect href={destino as never} />;
  }

  async function crearCuenta() {
    setError(null);

    if (nombre.trim().length < 2) {
      setError("Escribe tu nombre completo.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
      setError("Escribe un correo válido.");
      return;
    }

    if (contrasena.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (contrasena !== repetida) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setEnviando(true);
    const resultado = await registrarse(correo.trim(), contrasena, nombre);
    setEnviando(false);

    if (resultado.error) {
      setError(resultado.error);
      return;
    }

    if (resultado.requiereConfirmacion) {
      setConfirmarCorreo(true);
      return;
    }

    if (resultado.perfilCompleto === false) {
      router.replace(
        `/completar-perfil?next=${encodeURIComponent(destino)}` as never,
      );
      return;
    }

    router.replace(destino as never);
  }

  async function entrarTrasConfirmar() {
    setError(null);
    setEnviando(true);
    const resultado = await iniciarSesion(correo.trim(), contrasena);
    setEnviando(false);

    if (resultado.error) {
      setError(resultado.error);
      return;
    }

    router.replace(
      `/completar-perfil?next=${encodeURIComponent(destino)}` as never,
    );
  }

  if (confirmarCorreo) {
    return (
      <AuthLayout
        titulo="Revisa tu correo"
        subtitulo="Te enviamos un enlace de confirmación para activar tu cuenta."
      >
        <View style={styles.exito}>
          <View style={styles.exitoIcono}>
            <CheckCircle2 size={34} color={colors.successText} strokeWidth={1.9} />
          </View>

          <Text style={styles.exitoTitulo}>Cuenta creada</Text>
          <Text style={[text.caption, styles.exitoTexto]}>
            Abre el enlace que enviamos a {correo.trim()}. Después vuelve aquí
            para entrar.
          </Text>

          {error ? (
            <View style={styles.errorCaja}>
              <AlertCircle size={15} color={colors.dangerText} />
              <Text style={styles.errorTexto}>{error}</Text>
            </View>
          ) : null}

          <Boton
            titulo="Ya confirmé mi correo"
            onPress={entrarTrasConfirmar}
            cargando={enviando}
          />

          <Pressable
            onPress={() => router.replace("/login" as never)}
            hitSlop={8}
          >
            <Text style={styles.enlace}>Volver al inicio de sesión</Text>
          </Pressable>
        </View>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      titulo="Crea tu cuenta"
      subtitulo="Compra, guarda favoritos y solicita ser empresario o mensajero."
      pie={
        <View style={styles.pieFila}>
          <Text style={styles.pieTexto}>¿Ya tienes cuenta?</Text>
          <Pressable
            onPress={() =>
              router.replace(
                `/login?next=${encodeURIComponent(destino)}` as never,
              )
            }
            hitSlop={8}
          >
            <Text style={styles.enlaceFuerte}>Entrar</Text>
          </Pressable>
        </View>
      }
    >
      {!configurado ? (
        <View style={styles.avisoConfig}>
          <AlertCircle size={16} color={colors.dangerText} />
          <Text style={styles.avisoConfigTexto}>
            Faltan las variables de Supabase en `.env.local`; sin ellas no se
            puede crear la cuenta.
          </Text>
        </View>
      ) : null}

      <View style={styles.formulario}>
        <Campo
          etiqueta="Nombre completo"
          valor={nombre}
          onChangeText={setNombre}
          placeholder="Nombre y apellidos"
          icono={<AtSign size={17} color={colors.textSoft} />}
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          editable={!enviando}
        />

        <Campo
          etiqueta="Correo electrónico"
          valor={correo}
          onChangeText={setCorreo}
          placeholder="tucorreo@ejemplo.com"
          icono={<Mail size={17} color={colors.textSoft} />}
          keyboardType="email-address"
          autoComplete="email"
          textContentType="emailAddress"
          editable={!enviando}
        />

        <Campo
          etiqueta="Contraseña"
          valor={contrasena}
          onChangeText={setContrasena}
          placeholder="Mínimo 6 caracteres"
          icono={<Lock size={17} color={colors.textSoft} />}
          seguro
          autoComplete="new-password"
          textContentType="newPassword"
          editable={!enviando}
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
          editable={!enviando}
        />

        {error ? (
          <View style={styles.errorCaja}>
            <AlertCircle size={15} color={colors.dangerText} />
            <Text style={styles.errorTexto}>{error}</Text>
          </View>
        ) : null}

        <Boton
          titulo={enviando ? "Creando cuenta…" : "Crear cuenta"}
          onPress={crearCuenta}
          cargando={enviando}
        />

        <Text style={[text.caption, styles.legal]}>
          Al crear tu cuenta aceptas los términos de uso y la política de
          privacidad de QuéTalla.
        </Text>
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  formulario: { gap: 14 },
  pieFila: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
  },
  pieTexto: { fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted },
  enlaceFuerte: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.brand700,
  },
  enlace: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    color: colors.brand700,
    textAlign: "center",
  },
  legal: { textAlign: "center", fontSize: 11, lineHeight: 16 },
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
  avisoConfig: {
    flexDirection: "row",
    gap: 8,
    padding: 11,
    marginBottom: 14,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: "#fecdd3",
  },
  avisoConfigTexto: {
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
  exitoTitulo: {
    fontFamily: fonts.extrabold,
    fontSize: 18,
    color: colors.text,
  },
  exitoTexto: { textAlign: "center", lineHeight: 18, maxWidth: 280 },
});