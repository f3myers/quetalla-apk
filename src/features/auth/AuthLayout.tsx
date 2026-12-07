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
import { colors, fonts, gradients, radius, text, whiteAlpha } from "@/theme";

type Props = {
  titulo: string;
  subtitulo: string;
  children: React.ReactNode;
  pie?: React.ReactNode;
};

export default function AuthLayout({
  titulo,
  subtitulo,
  children,
  pie,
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
          style={[styles.hero, { paddingTop: insets.top + 10 }]}
        >
          <View style={styles.burbujaA} />
          <View style={styles.burbujaB} />

          <View style={styles.barra}>
            <Pressable
              onPress={() =>
                router.canGoBack() ? router.back() : router.replace("/")
              }
              hitSlop={10}
              style={styles.volver}
              accessibilityRole="button"
              accessibilityLabel="Volver"
            >
              <ArrowLeft size={19} color={colors.white} strokeWidth={2.4} />
            </Pressable>

            <View style={styles.marca}>
              <View style={styles.logo}>
                <Text style={styles.logoTexto}>Q</Text>
              </View>
              <Text style={styles.marcaTexto}>QuéTalla</Text>
            </View>
          </View>

          <View style={styles.insignia}>
            <Sparkles size={11} color={colors.brand200} />
            <Text style={styles.insigniaTexto}>TU CIUDAD, MÁS CERCA</Text>
          </View>

          <Text style={styles.titulo}>{titulo}</Text>
          <Text style={styles.subtitulo}>{subtitulo}</Text>
        </LinearGradient>

        <View style={[styles.panel, { paddingBottom: insets.bottom + 28 }]}>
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
    paddingHorizontal: 22,
    paddingBottom: 34,
    borderBottomLeftRadius: radius.hero,
    borderBottomRightRadius: radius.hero,
    overflow: "hidden",
  },
  burbujaA: {
    position: "absolute",
    top: -70,
    right: -50,
    height: 190,
    width: 190,
    borderRadius: radius.pill,
    backgroundColor: whiteAlpha(0.06),
  },
  burbujaB: {
    position: "absolute",
    bottom: -80,
    left: -40,
    height: 170,
    width: 170,
    borderRadius: radius.pill,
    backgroundColor: whiteAlpha(0.04),
  },
  barra: { flexDirection: "row", alignItems: "center", gap: 12 },
  volver: {
    height: 36,
    width: 36,
    borderRadius: radius.pill,
    backgroundColor: whiteAlpha(0.12),
    alignItems: "center",
    justifyContent: "center",
  },
  marca: { flexDirection: "row", alignItems: "center", gap: 8 },
  logo: {
    height: 26,
    width: 26,
    borderRadius: 8,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  logoTexto: {
    fontFamily: fonts.extrabold,
    fontSize: 15,
    color: colors.brand800,
  },
  marcaTexto: {
    fontFamily: fonts.extrabold,
    fontSize: 15.5,
    letterSpacing: -0.3,
    color: colors.white,
  },
  insignia: {
    marginTop: 26,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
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
  titulo: {
    marginTop: 12,
    fontFamily: fonts.extrabold,
    fontSize: 27,
    lineHeight: 33,
    letterSpacing: -0.7,
    color: colors.white,
  },
  subtitulo: {
    marginTop: 6,
    fontFamily: fonts.regular,
    fontSize: 13.5,
    lineHeight: 20,
    color: whiteAlpha(0.78),
    maxWidth: 320,
  },
  panel: {
    marginTop: -18,
    marginHorizontal: 16,
    padding: 20,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  pie: { marginTop: 18, gap: 12 },
});