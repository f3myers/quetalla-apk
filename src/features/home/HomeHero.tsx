import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  Bell,
  ChevronDown,
  MapPin,
  Menu,
  Search,
  SlidersHorizontal,
} from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSesion } from "@/features/auth/SessionProvider";
import { colors, fonts, fontSize, radius, whiteAlpha } from "@/theme";

const fondo = require("../../../assets/images/fondo.jpg");
const proporcionFondo = 7000 / 3938;

export default function HomeHero({ onAbrirMenu }: { onAbrirMenu: () => void }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { usuario } = useSesion();
  const [anchoFoto, setAnchoFoto] = useState(0);
  const ubicacion = usuario?.municipio
    ? `${usuario.municipio.nombre}, ${usuario.municipio.provincia.nombre}`
    : "Elige tu municipio";

  return (
    <View style={styles.hero}>
      <View
        style={styles.fondo}
        pointerEvents="none"
        onLayout={({ nativeEvent: { layout } }) =>
          setAnchoFoto(Math.min(layout.width, layout.height * proporcionFondo))
        }
      >
        <View style={[styles.foto, { width: anchoFoto }]}>
          <Image source={fondo} contentFit="contain" style={StyleSheet.absoluteFill} />
          <LinearGradient
            colors={[
              colors.ink,
              "rgba(42,21,96,0)",
              "rgba(42,21,96,0)",
              colors.ink,
            ]}
            locations={[0, 0.16, 0.84, 1]}
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            colors={[
              colors.ink,
              "rgba(42,21,96,0)",
              "rgba(42,21,96,0)",
              colors.ink,
            ]}
            locations={[0, 0.06, 0.94, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </View>
      </View>

      <LinearGradient
        colors={[
          "rgba(42,21,96,0.96)",
          "rgba(63,35,143,0.82)",
          "rgba(63,35,143,0.42)",
          "rgba(63,35,143,0.12)",
        ]}
        locations={[0, 0.35, 0.7, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <View style={[styles.contenido, { paddingTop: insets.top + 16 }]}>
        <View style={styles.marcaFila}>
          <View style={styles.marca}>
            <View style={styles.logo}>
              <Text style={styles.logoTexto}>Q</Text>
            </View>
            <View style={styles.marcaTexto}>
              <Text style={styles.nombreMarca}>QuéTalla</Text>
              <Text style={styles.lema} numberOfLines={1}>
                DESCUBRE TU CIUDAD
              </Text>
            </View>
          </View>

          <View style={styles.acciones}>
            <Pressable
              onPress={() => router.push("/notificaciones")}
              style={({ pressed }) => [styles.cristal, pressed && styles.pulsado]}
              accessibilityRole="button"
              accessibilityLabel="Abrir notificaciones"
            >
              <Bell size={19} color={colors.white} strokeWidth={2.2} />
            </Pressable>
            <Pressable
              onPress={onAbrirMenu}
              style={({ pressed }) => [styles.cristal, pressed && styles.pulsado]}
              accessibilityRole="button"
              accessibilityLabel="Abrir menú"
            >
              <Menu size={19} color={colors.white} strokeWidth={2.2} />
            </Pressable>
          </View>
        </View>

        <Pressable
          onPress={() => router.push(usuario ? "/perfil" : "/login")}
          style={({ pressed }) => [styles.ubicacion, pressed && styles.pulsado]}
          accessibilityRole="button"
          accessibilityLabel={`Ubicación: ${ubicacion}`}
        >
          <MapPin size={13} color={whiteAlpha(0.9)} />
          <Text style={styles.ubicacionTexto} numberOfLines={1}>
            {ubicacion}
          </Text>
          <ChevronDown size={13} color={whiteAlpha(0.8)} />
        </Pressable>

        <Text style={styles.titulo}>
          Cerca de ti,{"\n"}todo lo que necesitas.
        </Text>
        <Text style={styles.subtitulo}>
          Negocios, productos y planes de tu ciudad.
        </Text>

        <Pressable
          onPress={() => router.push("/explorar")}
          style={({ pressed }) => [styles.buscador, pressed && styles.pulsado]}
          accessibilityRole="button"
          accessibilityLabel="Buscar en tu ciudad"
        >
          <Search size={19} color={colors.textSoft} strokeWidth={2.2} />
          <Text style={styles.buscadorTexto} numberOfLines={1}>
            Buscar en tu ciudad...
          </Text>
          <View style={styles.buscadorAccion}>
            <SlidersHorizontal size={17} color={colors.white} strokeWidth={2.4} />
          </View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.ink, overflow: "hidden" },
  fondo: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  foto: { aspectRatio: proporcionFondo },
  contenido: { paddingHorizontal: 20, paddingBottom: 54 },
  marcaFila: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  marca: { flexDirection: "row", alignItems: "center", gap: 10, flexShrink: 1 },
  marcaTexto: { gap: 3, flexShrink: 1 },
  acciones: { flexDirection: "row", alignItems: "center", gap: 8 },
  logo: {
    height: 44,
    width: 44,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  logoTexto: {
    fontFamily: fonts.extrabold,
    fontSize: 22,
    lineHeight: 26,
    color: colors.brand700,
  },
  nombreMarca: {
    fontFamily: fonts.extrabold,
    fontSize: 21,
    lineHeight: 24,
    letterSpacing: -0.6,
    color: colors.white,
  },
  lema: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.wordmark,
    letterSpacing: 1.9,
    color: whiteAlpha(0.75),
  },
  cristal: {
    height: 44,
    width: 44,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: whiteAlpha(0.16),
    borderWidth: 1,
    borderColor: whiteAlpha(0.2),
  },
  ubicacion: {
    alignSelf: "flex-start",
    maxWidth: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 28,
    minHeight: 34,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: whiteAlpha(0.14),
    borderWidth: 1,
    borderColor: whiteAlpha(0.18),
  },
  ubicacionTexto: {
    flexShrink: 1,
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    color: colors.white,
  },
  titulo: {
    marginTop: 18,
    fontFamily: fonts.extrabold,
    fontSize: 30,
    lineHeight: 35,
    letterSpacing: -0.9,
    color: colors.white,
    textShadowColor: "rgba(20,12,45,0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 12,
  },
  subtitulo: {
    marginTop: 12,
    fontFamily: fonts.regular,
    fontSize: 13.5,
    lineHeight: 20,
    color: whiteAlpha(0.9),
    maxWidth: 300,
    textShadowColor: "rgba(20,12,45,0.6)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  buscador: {
    marginTop: 24,
    height: 54,
    borderRadius: radius.field,
    backgroundColor: colors.white,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingLeft: 15,
    paddingRight: 6,
  },
  buscadorTexto: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.textSoft,
  },
  buscadorAccion: {
    height: 42,
    width: 42,
    borderRadius: radius.icon,
    backgroundColor: colors.brand600,
    alignItems: "center",
    justifyContent: "center",
  },
  pulsado: { opacity: 0.8 },
});
