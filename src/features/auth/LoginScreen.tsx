import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { AlertCircle, Lock, Mail, ShieldCheck } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Boton from "@/components/ui/Boton";
import Campo from "@/components/ui/Campo";
import AuthLayout from "@/features/auth/AuthLayout";
import { destinoSeguro } from "@/features/auth/navigation";
import { useSesion } from "@/features/auth/SessionProvider";
import { colors, fonts, radius, text } from "@/theme";

export default function LoginScreen() {
  const router = useRouter();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const destino = destinoSeguro(next);
  const { session, cargando, configurado, iniciarSesion } = useSesion();

  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  if (!cargando && session) {
    return <Redirect href={destino as never} />;
  }

  async function entrar() {
    setError(null);

    const limpio = correo.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpio)) {
      setError("Escribe un correo válido.");
      return;
    }

    if (contrasena.length < 1) {
      setError("Escribe tu contraseña.");
      return;
    }

    setEnviando(true);
    const resultado = await iniciarSesion(limpio, contrasena);
    setEnviando(false);

    if (resultado.error) {
      setError(resultado.error);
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

  return (
    <AuthLayout
      titulo="Bienvenido de vuelta"
      subtitulo="Entra para seguir tus pedidos, guardar favoritos y gestionar tus negocios."
      pie={
        <View style={styles.pieFila}>
          <Text style={styles.pieTexto}>¿No tienes cuenta?</Text>
          <Pressable
            onPress={() =>
              router.push(
                `/registro?next=${encodeURIComponent(destino)}` as never,
              )
            }
            hitSlop={8}
          >
            <Text style={styles.enlaceFuerte}>Crear una</Text>
          </Pressable>
        </View>
      }
    >
      {!configurado ? (
        <View style={styles.avisoConfig}>
          <AlertCircle size={16} color={colors.dangerText} />
          <Text style={styles.avisoConfigTexto}>
            Faltan EXPO_PUBLIC_SUPABASE_URL y EXPO_PUBLIC_SUPABASE_ANON_KEY en
            `.env.local`. Sin ellas la app no puede autenticarse.
          </Text>
        </View>
      ) : null}

      <View style={styles.formulario}>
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
          placeholder="Tu contraseña"
          icono={<Lock size={17} color={colors.textSoft} />}
          seguro
          autoComplete="current-password"
          textContentType="password"
          editable={!enviando}
        />

        {error ? (
          <View style={styles.errorCaja}>
            <AlertCircle size={15} color={colors.dangerText} />
            <Text style={styles.errorTexto}>{error}</Text>
          </View>
        ) : null}

        <Pressable
          onPress={() => router.push("/recuperar" as never)}
          style={styles.olvido}
          hitSlop={8}
        >
          <Text style={styles.enlace}>¿Olvidaste tu contraseña?</Text>
        </Pressable>

        <Boton
          titulo={enviando ? "Entrando…" : "Iniciar sesión"}
          onPress={entrar}
          cargando={enviando}
          icono={<ShieldCheck size={17} color={colors.white} />}
        />
      </View>

      <View style={styles.nota}>
        <Text style={[text.caption, styles.notaTexto]}>
          Tu sesión se guarda en este dispositivo para que no tengas que entrar
          cada vez.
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
  pieTexto: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textMuted,
  },
  enlaceFuerte: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.brand700,
  },
  enlace: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    color: colors.brand700,
    textAlign: "right",
  },
  olvido: { alignSelf: "flex-end" },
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
  nota: {
    marginTop: 16,
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  notaTexto: { fontSize: 11.5, lineHeight: 17, color: colors.textSoft },
});