import { useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, radius, text } from "@/theme";

export default function ScreenHeader({
  titulo,
  subtitulo,
  accion,
}: {
  titulo: string;
  subtitulo?: string;
  accion?: React.ReactNode;
}) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.contenedor, { paddingTop: insets.top + 8 }]}>
      <Pressable
        onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
        hitSlop={10}
        style={({ pressed }) => [styles.boton, pressed && styles.pulsado]}
        accessibilityRole="button"
        accessibilityLabel="Volver"
      >
        <ArrowLeft size={19} color={colors.text} strokeWidth={2.4} />
      </Pressable>

      <View style={styles.centro}>
        <Text style={[text.h3, styles.titulo]} numberOfLines={1}>
          {titulo}
        </Text>
        {subtitulo ? (
          <Text style={text.caption} numberOfLines={1}>
            {subtitulo}
          </Text>
        ) : null}
      </View>

      {accion ?? <View style={styles.hueco} />}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingBottom: 10,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  boton: {
    height: 38,
    width: 38,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  pulsado: { opacity: 0.6 },
  centro: { flex: 1, alignItems: "center" },
  titulo: { textAlign: "center" },
  hueco: { width: 38 },
});
