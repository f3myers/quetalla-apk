import * as Haptics from "expo-haptics";
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, radius } from "@/theme";

type Props = {
  titulo: string;
  onPress: () => void;
  variante?: "primario" | "secundario" | "fantasma" | "peligro";
  cargando?: boolean;
  desactivado?: boolean;
  icono?: React.ReactNode;
};

export default function Boton({
  titulo,
  onPress,
  variante = "primario",
  cargando,
  desactivado,
  icono,
}: Props) {
  const apagado = desactivado || cargando;
  const esPrimario = variante === "primario";

  function pulsar() {
    if (Platform.OS !== "web") {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
        () => {},
      );
    }

    onPress();
  }

  return (
    <Pressable
      onPress={pulsar}
      disabled={apagado}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.base,
        variante === "primario" && styles.primario,
        variante === "secundario" && styles.secundario,
        variante === "fantasma" && styles.fantasma,
        variante === "peligro" && styles.peligro,
        apagado && styles.apagado,
        pressed && !apagado && styles.pulsado,
      ]}
    >
      {cargando ? (
        <ActivityIndicator
          size="small"
          color={esPrimario ? colors.white : colors.brand700}
        />
      ) : (
        icono
      )}

      <Text
        style={[
          styles.texto,
          esPrimario ? styles.textoPrimario : styles.textoSecundario,
          variante === "peligro" && styles.textoPeligro,
        ]}
      >
        {titulo}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 50,
    borderRadius: radius.field,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 18,
  },
  primario: { backgroundColor: colors.brand700 },
  secundario: {
    backgroundColor: colors.brand50,
    borderWidth: 1,
    borderColor: colors.brand200,
  },
  fantasma: { backgroundColor: "transparent" },
  peligro: { backgroundColor: colors.dangerSoft },
  apagado: { opacity: 0.55 },
  pulsado: { opacity: 0.9, transform: [{ scale: 0.995 }] },
  texto: {
    fontFamily: fonts.bold,
    fontSize: 14,
  },
  textoPrimario: { color: colors.white },
  textoSecundario: { color: colors.brand800 },
  textoPeligro: { color: colors.dangerText },
});