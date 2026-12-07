import { Briefcase, MapPin, Sparkles } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, radius, shadows, text } from "@/theme";
import { etiquetaModalidad, etiquetaTipoEmpleo } from "@/types/job";
import type { EmpleoMock } from "@/data/jobs";

export default function JobCard({
  empleo,
  onPress,
}: {
  empleo: EmpleoMock;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.tarjeta,
        shadows.card,
        pressed && styles.pulsado,
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${empleo.titulo}, ${empleo.empresa}`}
    >
      <View style={styles.cabecera}>
        <View style={styles.icono}>
          <Briefcase size={15} color={colors.brand600} strokeWidth={2} />
        </View>

        <View style={styles.cabeceraTexto}>
          <Text style={[text.card, styles.titulo]} numberOfLines={1}>
            {empleo.titulo}
          </Text>
          <Text style={text.caption} numberOfLines={1}>
            {empleo.empresa}
          </Text>
        </View>

        {empleo.destacado ? (
          <Sparkles size={13} color={colors.brand500} />
        ) : null}
      </View>

      <View style={styles.etiquetas}>
        <View style={styles.etiqueta}>
          <Text style={[text.eyebrow, { color: colors.brand700 }]}>
            {etiquetaTipoEmpleo(empleo.tipo)}
          </Text>
        </View>

        {empleo.modalidad ? (
          <View style={[styles.etiqueta, styles.etiquetaNeutra]}>
            <Text style={[text.eyebrow, { color: colors.textMuted }]}>
              {etiquetaModalidad(empleo.modalidad)}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.pie}>
        <View style={styles.ubicacion}>
          <MapPin size={10} color={colors.textSoft} />
          <Text style={text.caption} numberOfLines={1}>
            {empleo.ubicacion}
          </Text>
        </View>

        <Text style={styles.salario} numberOfLines={1}>
          {empleo.salario ?? "A convenir"}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pulsado: { opacity: 0.94 },
  tarjeta: {
    padding: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
    gap: 10,
  },
  cabecera: { flexDirection: "row", alignItems: "center", gap: 9 },
  icono: {
    height: 32,
    width: 32,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.brand50,
  },
  cabeceraTexto: { flex: 1 },
  titulo: { fontSize: 14 },
  etiquetas: { flexDirection: "row", gap: 5, flexWrap: "wrap" },
  etiqueta: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.brand50,
    borderWidth: 1,
    borderColor: colors.brand100,
  },
  etiquetaNeutra: {
    backgroundColor: colors.line,
    borderColor: colors.line,
  },
  pie: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  ubicacion: { flexDirection: "row", alignItems: "center", gap: 3, flexShrink: 1 },
  salario: {
    fontFamily: fonts.bold,
    fontSize: 11.5,
    color: colors.successText,
  },
});
