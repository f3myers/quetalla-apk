import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";
import { colors, gradients } from "@/theme";

/** Fotografías de cabecera disponibles (copias locales comprimidas, ~200 KB). */
export type FotoHero = "fondo" | "fondo1" | "fondo2" | "fondo6";

const FOTOS: Record<FotoHero, number> = {
  fondo: require("../../../assets/images/fondos/fondo.jpg"),
  fondo1: require("../../../assets/images/fondos/fondo1.jpg"),
  fondo2: require("../../../assets/images/fondos/fondo2.jpg"),
  fondo6: require("../../../assets/images/fondos/fondo6.jpg"),
};

/**
 * Fondo de cabecera compartido (Inicio, Explorar, Favoritos y Carrito).
 *
 * Capas, de abajo arriba:
 * 1. La foto a sangre (`cover`).
 * 2. Un tinte morado plano que apaga la foto.
 * 3. El velo de marca, denso a la izquierda y transparente a la derecha.
 * 4. Una sombra vertical suave, para separar la cabecera del contenido.
 *
 * Se pinta como hermano absoluto: el contenedor debe llevar `overflow: hidden`
 * y un color de fondo (`colors.ink`) por si la foto tarda en cargar.
 */
export default function HeroFondo({ foto }: { foto: FotoHero }) {
  return (
    <>
      {/* Sin `transition`: el fondo debe estar desde el primer frame. */}
      <Image source={FOTOS[foto]} contentFit="cover" style={StyleSheet.absoluteFill} />

      <View style={styles.tinte} pointerEvents="none" />

      <LinearGradient
        colors={gradients.heroVeladura}
        locations={[0, 0.28, 0.62, 1]}
        start={{ x: 0, y: 0.15 }}
        end={{ x: 1, y: 0.85 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <LinearGradient
        colors={gradients.heroSombra}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
    </>
  );
}

const styles = StyleSheet.create({
  tinte: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.heroTinte,
  },
});
