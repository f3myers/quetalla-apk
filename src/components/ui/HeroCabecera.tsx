import { useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, radius, whiteAlpha } from "@/theme";
import HeroFondo, { type FotoHero } from "./HeroFondo";

/**
 * Cabecera con foto para pantallas que no son el Inicio: título blanco,
 * subtítulo, acción opcional y botón de volver opcional (pestañas no llevan).
 *
 * El contenido de la pantalla va después, solapándose con `-22` de margen y
 * esquinas superiores redondeadas, igual que en Inicio y Explorar.
 */
export default function HeroCabecera({
  foto,
  titulo,
  subtitulo,
  accion,
  volver = false,
  children,
}: {
  foto: FotoHero;
  titulo: string;
  subtitulo?: string;
  accion?: ReactNode;
  volver?: boolean;
  children?: ReactNode;
}) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.hero}>
      <HeroFondo foto={foto} />

      <View style={[styles.contenido, { paddingTop: insets.top + 12 }]}>
        <View style={styles.fila}>
          {volver ? (
            <Pressable
              onPress={() =>
                router.canGoBack() ? router.back() : router.replace("/")
              }
              hitSlop={10}
              style={({ pressed }) => [styles.volver, pressed && styles.pulsado]}
              accessibilityRole="button"
              accessibilityLabel="Volver"
            >
              <ArrowLeft size={18} color={colors.white} strokeWidth={2.4} />
            </Pressable>
          ) : null}

          <View style={styles.textos}>
            <Text style={styles.titulo} numberOfLines={1}>
              {titulo}
            </Text>
            {subtitulo ? (
              <Text style={styles.subtitulo} numberOfLines={1}>
                {subtitulo}
              </Text>
            ) : null}
          </View>

          {accion ?? null}
        </View>

        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.ink,
    overflow: "hidden",
    paddingBottom: 34,
  },
  contenido: { paddingHorizontal: 18 },
  fila: { flexDirection: "row", alignItems: "center", gap: 12 },
  volver: {
    height: 38,
    width: 38,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: whiteAlpha(0.16),
    borderWidth: 1,
    borderColor: whiteAlpha(0.2),
  },
  pulsado: { opacity: 0.75 },
  textos: { flex: 1, gap: 2 },
  titulo: {
    fontFamily: fonts.extrabold,
    fontSize: 24,
    letterSpacing: -0.7,
    color: colors.white,
  },
  subtitulo: {
    fontFamily: fonts.regular,
    fontSize: 12.5,
    color: whiteAlpha(0.72),
  },
});
