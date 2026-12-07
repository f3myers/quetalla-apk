import { Pressable, StyleSheet, Text, View } from "react-native";
import { Search } from "lucide-react-native";
import { colors, fonts, radius, text } from "@/theme";

export function EmptyState({
  titulo = "Sin resultados",
  mensaje = "Prueba con otra palabra o explora otra categoría.",
  onReintentar,
}: {
  titulo?: string;
  mensaje?: string;
  onReintentar?: () => void;
}) {
  return (
    <View style={styles.contenedor}>
      <View style={styles.iconoCirculo}>
        <Search size={22} color={colors.textSoft} strokeWidth={1.7} />
      </View>

      <Text style={[text.h3, styles.titulo]}>{titulo}</Text>
      <Text style={[text.caption, styles.mensaje]}>{mensaje}</Text>

      {onReintentar ? (
        <Pressable onPress={onReintentar} style={styles.boton}>
          <Text style={styles.botonTexto}>Reintentar</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function ErrorState({
  mensaje,
  onReintentar,
}: {
  mensaje: string;
  onReintentar?: () => void;
}) {
  return (
    <EmptyState
      titulo="Algo no cargó"
      mensaje={mensaje}
      onReintentar={onReintentar}
    />
  );
}

const styles = StyleSheet.create({
  contenedor: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  iconoCirculo: {
    height: 56,
    width: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  titulo: { marginTop: 14 },
  mensaje: { marginTop: 4, textAlign: "center", maxWidth: 260 },
  boton: {
    marginTop: 14,
    paddingHorizontal: 18,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.brand600,
    alignItems: "center",
    justifyContent: "center",
  },
  botonTexto: {
    color: colors.white,
    fontSize: 13,
    fontWeight: "700",
    fontFamily: fonts.bold,
  },
});
