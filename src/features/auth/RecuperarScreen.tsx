import { useRouter } from "expo-router";
import { AlertCircle, CheckCircle2, Mail } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Boton from "@/components/ui/Boton";
import Campo from "@/components/ui/Campo";
import AuthLayout from "@/features/auth/AuthLayout";
import { useSesion } from "@/features/auth/SessionProvider";
import { colors, fonts, radius, text } from "@/theme";

export default function RecuperarScreen() {
  const router = useRouter();
  const { configurado, recuperarContrasena } = useSesion();

  const [correo, setCorreo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);

  async function enviar() {
    setError(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
      setError("Escribe un correo válido.");
      return;
    }

    setEnviando(true);
    const resultado = await recuperarContrasena(correo.trim());
    setEnviando(false);

    if (resultado.error) {
      setError(resultado.error);
      return;
    }

    setEnviado(true);
  }

  if (enviado) {
    return (
      <AuthLayout
        titulo="Revisa tu correo"
        subtitulo="Si esa dirección tiene cuenta, recibirás un enlace para cambiar la contraseña."
      >
        <View style={styles.exito}>
          <View style={styles.exitoIcono}>
            <CheckCircle2 size={34} color={colors.successText} strokeWidth={1.9} />
          </View>

          <Text style={styles.exitoTitulo}>Enlace enviado</Text>
          <Text style={[text.caption, styles.exitoTexto]}>
            Abre el enlace del correo en este dispositivo. La app se abrirá y te
            pedirá la contraseña nueva.
          </Text>

          <Boton
            titulo="Volver a entrar"
            onPress={() => router.replace("/login" as never)}
          />
        </View>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      titulo="Recupera tu acceso"
      subtitulo="Te enviaremos un enlace para crear una contraseña nueva."
      pie={
        <View style={styles.pieFila}>
          <Text style={styles.pieTexto}>¿Ya la recordaste?</Text>
          <Pressable onPress={() => router.back()} hitSlop={8}>
            <Text style={styles.enlaceFuerte}>Iniciar sesión</Text>
          </Pressable>
        </View>
      }
    >
      {!configurado ? (
        <View style={styles.avisoConfig}>
          <AlertCircle size={16} color={colors.dangerText} />
          <Text style={styles.avisoConfigTexto}>
            Faltan las variables de Supabase en `.env.local`.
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
          ayuda="Usa el mismo correo con el que creaste la cuenta."
          editable={!enviando}
        />

        {error ? (
          <View style={styles.errorCaja}>
            <AlertCircle size={15} color={colors.dangerText} />
            <Text style={styles.errorTexto}>{error}</Text>
          </View>
        ) : null}

        <Boton
          titulo={enviando ? "Enviando…" : "Enviar enlace"}
          onPress={enviar}
          cargando={enviando}
        />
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