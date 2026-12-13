import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import {
  AlertCircle,
  ArrowRight,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react-native";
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

    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(limpio)) {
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
      mostrarVolver={false}
      pie={
        <View style={styles.registro}>
          <View style={styles.registroTexto}>
            <Text style={styles.registroTitulo}>¿Primera vez en QuéTalla?</Text>
            <Text style={text.caption}>Crea tu cuenta en menos de un minuto.</Text>
          </View>

          <Pressable
            onPress={() =>
              router.push(
                `/registro?next=${encodeURIComponent(destino)}` as never,
              )
            }
            hitSlop={8}
            style={({ pressed }) => [
              styles.registroBoton,
              pressed && styles.pulsado,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Crear una cuenta"
          >
            <Text style={styles.registroBotonTexto}>Crear cuenta</Text>
            <ArrowRight size={14} color={colors.brand700} strokeWidth={2.4} />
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
        <View style={styles.formCabecera}>
          <View style={styles.formIcono}>
            <KeyRound size={18} color={colors.brand700} strokeWidth={2.1} />
          </View>
          <View style={styles.formTexto}>
            <Text style={styles.formTitulo}>Entra con tu correo</Text>
            <Text style={text.caption}>
              Usa los mismos datos con los que te registraste.
            </Text>
          </View>
        </View>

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

        <Pressable
          onPress={() => router.push("/recuperar" as never)}
          style={styles.olvido}
          hitSlop={8}
        >
          <Text style={styles.enlace}>¿Olvidaste tu contraseña?</Text>
        </Pressable>

        {error ? (
          <View style={styles.errorCaja}>
            <AlertCircle size={15} color={colors.dangerText} />
            <Text style={styles.errorTexto}>{error}</Text>
          </View>
        ) : null}

        <Boton
          titulo={enviando ? "Entrando…" : "Iniciar sesión"}
          onPress={entrar}
          cargando={enviando}
          icono={<ShieldCheck size={17} color={colors.white} />}
        />
      </View>

      <View style={styles.seguro}>
        <ShieldCheck size={16} color={colors.successText} strokeWidth={2.1} />
        <Text style={styles.seguroTexto}>
          Conexión segura. Tu sesión queda guardada en este dispositivo.
        </Text>
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  formulario: { gap: 13 },
  formCabecera: { flexDirection: "row", alignItems: "center", gap: 10 },
  formIcono: {
    height: 38,
    width: 38,
    borderRadius: radius.icon,
    backgroundColor: colors.brand50,
    alignItems: "center",
    justifyContent: "center",
  },
  formTexto: { flex: 1, gap: 1 },
  formTitulo: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.text,
  },
  olvido: { alignSelf: "flex-end", marginTop: -3 },
  enlace: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    color: colors.brand700,
    textAlign: "right",
  },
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
  seguro: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 11,
    borderRadius: radius.md,
    backgroundColor: colors.successSoft,
    borderWidth: 1,
    borderColor: colors.successBorder,
  },
  seguroTexto: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.successText,
  },
  registro: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  registroTexto: { flex: 1, gap: 1 },
  registroTitulo: {
    fontFamily: fonts.bold,
    fontSize: 12.5,
    color: colors.text,
  },
  registroBoton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.brand50,
    borderWidth: 1,
    borderColor: colors.brand200,
  },
  registroBotonTexto: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.brand700,
  },
  pulsado: { opacity: 0.7 },
});
