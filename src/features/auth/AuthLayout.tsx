import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { ArrowLeft, Sparkles } from "lucide-react-native";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  colors,
  fonts,
  gradients,
  radius,
  shadows,
  text,
  whiteAlpha,
} from "@/theme";

type Props = {
  titulo: string;
  subtitulo: string;
  children: React.ReactNode;
  pie?: React.ReactNode;
  /** La pantalla de entrada no muestra flecha porque no hay a dónde volver. */
  mostrarVolver?: boolean;
};

export default function AuthLayout({
  titulo,
  subtitulo,
  children,
  pie,
  mostrarVolver = true,
}: Props) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      style={styles.pantalla}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        <LinearGradient
          colors={gradients.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.hero, { paddingTop: insets.top + 12 }]}
        >
          <View style={styles.burbujaA} />
          <View style={styles.burbujaB} />
          <Text style={styles.marcaAgua} accessible={false}>
            Q
          </Text>

          <View style={styles.barra}>
            {mostrarVolver ? (
              <Pressable
                onPress={() =>
                  router.canGoBack() ? router.back() : router.replace("/")
                }
                hitSlop={10}
                style={({ pressed }) => [
                  styles.volver,
                  pressed && styles.pulsado,
                ]}
                accessibilityRole="button"
                accessibilityLabel="Volver"
              >
                <ArrowLeft size={19} color={colors.white} strokeWidth={2.4} />
              </Pressable>
            ) : (
              <View style={styles.huecoBoton} />
            )}

            <View style={styles.marca}>
              <View style={styles.logo}>
                <Text style={styles.logoTexto}>Q</Text>
              </View>
              <Text style={styles.marcaTexto}>QuéTalla</Text>
            </View>

            <View style={styles.huecoBoton} />
          </View>

          <View style={styles.heroCentro}>
            <View style={styles.insignia}>
              <Sparkles size={11} color={colors.brand200} />
              <Text style={styles.insigniaTexto}>TU CIUDAD, MÁS CERCA</Text>
            </View>
            <Text style={styles.heroLema}>
              Compra, vende y reparte en tu municipio.
            </Text>
          </View>
        </LinearGradient>

        <View
          style={[
            styles.panel,
            shadows.card,
            { marginBottom: insets.bottom + 24 },
          ]}
        >
          <View style={styles.panelCabecera}>
            <Text style={styles.panelEyebrow}>TU CUENTA</Text>
            <Text style={styles.titulo}>{titulo}</Text>
            <Text style={styles.subtitulo}>{subtitulo}</Text>
          </View>

          {children}
          {pie ? <View style={styles.pie}>{pie}</View> : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1 },
  hero: {
    paddingHorizontal: 20,
    paddingBottom: 56,
    borderBottomLeftRadius: radius.hero,
    borderBottomRightRadius: radius.hero,
    overflow: "hidden",
  },
  burbujaA: {
    position: "absolute",
    top: -80,
    right: -60,
    height: 210,
    width: 210,
    borderRadius: radius.pill,
    backgroundColor: whiteAlpha(0.06),
  },
  burbujaB: {
    position: "absolute",
    bottom: -110,
    left: -50,
    height: 200,
    width: 200,
    borderRadius: radius.pill,
    backgroundColor: whiteAlpha(0.04),
  },
  marcaAgua: {
    position: "absolute",
    right: -8,
    top: -32,
    fontFamily: fonts.extrabold,
    fontSize: 190,
    lineHeight: 210,
    color: whiteAlpha(0.045),
  },
  barra: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  huecoBoton: { height: 38, width: 38 },
  volver: {
    height: 38,
    width: 38,
    borderRadius: radius.pill,
    backgroundColor: whiteAlpha(0.12),
    alignItems: "center",
    justifyContent: "center",
  },
  pulsado: { opacity: 0.7 },
  marca: { flexDirection: "row", alignItems: "center", gap: 9 },
  logo: {
    height: 32,
    width: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  logoTexto: {
    fontFamily: fonts.extrabold,
    fontSize: 18,
    color: colors.brand800,
  },
  marcaTexto: {
    fontFamily: fonts.extrabold,
    fontSize: 17,
    letterSpacing: -0.4,
    color: colors.white,
  },
  heroCentro: { alignItems: "center", marginTop: 24, gap: 10 },
  insignia: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: whiteAlpha(0.12),
    borderWidth: 1,
    borderColor: whiteAlpha(0.14),
  },
  insigniaTexto: {
    fontFamily: fonts.bold,
    fontSize: 9,
    letterSpacing: 0.9,
    color: colors.brand100,
  },
  heroLema: {
    fontFamily: fonts.extrabold,
    fontSize: 21,
    lineHeight: 27,
    letterSpacing: -0.5,
    color: colors.white,
    textAlign: "center",
    maxWidth: 290,
  },
  panel: {
    marginTop: -34,
    marginHorizontal: 14,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 22,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
    gap: 20,
  },
  panelCabecera: { gap: 5 },
  panelEyebrow: {
    fontFamily: fonts.bold,
    fontSize: 9.5,
    letterSpacing: 1,
    color: colors.brand600,
  },
  titulo: {
    fontFamily: fonts.extrabold,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.6,
    color: colors.text,
  },
  subtitulo: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textMuted,
    maxWidth: 310,
  },
  pie: { marginTop: 2 },
});
