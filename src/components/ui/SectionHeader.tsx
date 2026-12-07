import { Pressable, StyleSheet, Text, View } from "react-native";
import { ArrowRight, type LucideIcon } from "lucide-react-native";
import { colors, fonts, radius, text } from "@/theme";

export default function SectionHeader({
  title,
  accion,
  onPress,
  icon: Icon,
}: {
  title: string;
  accion?: string;
  onPress?: () => void;
  icon?: LucideIcon;
}) {
  return (
    <View style={styles.fila}>
      <View style={styles.tituloFila}>
        {Icon ? (
          <View style={styles.icono}>
            <Icon size={16} color={colors.brand600} strokeWidth={2.2} />
          </View>
        ) : null}

        <Text style={[text.h2, styles.titulo]} numberOfLines={1}>
          {title}
        </Text>
      </View>

      {accion && onPress ? (
        <Pressable
          onPress={onPress}
          hitSlop={8}
          style={({ pressed }) => [styles.accion, pressed && styles.pulsado]}
          accessibilityRole="button"
        >
          <Text style={styles.accionTexto}>{accion}</Text>
          <ArrowRight size={13} color={colors.brand700} strokeWidth={2.6} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fila: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 12,
  },
  tituloFila: { flexDirection: "row", alignItems: "center", gap: 9, flexShrink: 1 },
  icono: {
    height: 32,
    width: 32,
    borderRadius: radius.icon,
    backgroundColor: colors.brand100,
    borderWidth: 1,
    borderColor: colors.brandHairline,
    alignItems: "center",
    justifyContent: "center",
  },
  titulo: { flexShrink: 1 },
  accion: { flexDirection: "row", alignItems: "center", gap: 3 },
  pulsado: { opacity: 0.6 },
  accionTexto: {
    fontFamily: fonts.bold,
    fontSize: 12.5,
    color: colors.brand700,
  },
});
