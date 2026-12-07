import { useRouter } from "expo-router";
import { Clock, Sparkles, Wrench } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { formatearNumero, precioConDescuento } from "@/lib/money";
import { colors, fonts, fontSize, radius, shadows, text } from "@/theme";
import type { ServicioMock } from "@/data/services";

export default function ServiceCard({
  servicio,
  ancho,
}: {
  servicio: ServicioMock;
  ancho?: number;
}) {
  const router = useRouter();
  const precio = precioConDescuento(servicio.precio, servicio.descuento);

  return (
    <Pressable
      onPress={() => router.push(`/negocio/${servicio.negocioSlug}`)}
      style={({ pressed }) => [
        styles.tarjeta,
        ancho ? { width: ancho } : null,
        shadows.card,
        pressed && styles.pulsado,
      ]}
      accessibilityRole="button"
    >
      <View style={styles.cabecera}>
        <View style={styles.icono}>
          <Wrench size={15} color={colors.brand600} strokeWidth={2} />
        </View>

        <View style={styles.categoriaPill}>
          <Text style={[text.eyebrow, styles.categoriaTexto]} numberOfLines={1}>
            {servicio.categoria}
          </Text>
        </View>

        {servicio.destacado ? (
          <Sparkles size={12} color={colors.brand500} />
        ) : null}
      </View>

      <Text style={[text.card, styles.nombre]} numberOfLines={2}>
        {servicio.nombre}
      </Text>

      <Text style={text.caption} numberOfLines={2}>
        {servicio.descripcion}
      </Text>

      <Text style={styles.negocio} numberOfLines={1}>
        {servicio.negocio}
      </Text>

      <View style={styles.pie}>
        <Text style={text.price}>
          {formatearNumero(precio)}{" "}
          <Text style={styles.moneda}>{servicio.moneda}</Text>
        </Text>

        <View style={styles.duracion}>
          <Clock size={10} color={colors.textMuted} />
          <Text style={text.caption}>{servicio.duracionMinutos} min</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    padding: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
    gap: 7,
  },
  pulsado: { opacity: 0.94 },
  cabecera: { flexDirection: "row", alignItems: "center", gap: 6 },
  icono: {
    height: 28,
    width: 28,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.brand50,
  },
  categoriaPill: {
    flexShrink: 1,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.line,
  },
  categoriaTexto: { color: colors.textMuted },
  nombre: { marginTop: 2, minHeight: 34 },
  negocio: {
    fontFamily: fonts.semibold,
    fontSize: 11.5,
    color: colors.brand700,
  },
  pie: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
    paddingTop: 9,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    gap: 6,
  },
  moneda: { fontSize: fontSize.label, color: colors.textSoft },
  duracion: { flexDirection: "row", alignItems: "center", gap: 3 },
});
