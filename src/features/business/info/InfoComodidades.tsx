import { Sparkles } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import { TarjetaInfo } from "@/features/business/info/TarjetaInfo";
import { colors, fonts, radius } from "@/theme";

/**
 * Bloque de etiquetas y comodidades (antes llamado «amenidades»).
 * Las etiquetas usan el color de marca; las comodidades, verde.
 */
export function InfoComodidades({
  etiquetas,
  amenidades,
}: {
  etiquetas: string[];
  amenidades: string[];
}) {
  if (etiquetas.length === 0 && amenidades.length === 0) return null;

  return (
    <TarjetaInfo titulo="Etiquetas y comodidades" icono={Sparkles}>
      <View style={styles.chips}>
        {etiquetas.map((etiqueta) => (
          <View key={etiqueta} style={styles.chip}>
            <Text style={styles.chipTexto}>{etiqueta}</Text>
          </View>
        ))}

        {amenidades.map((amenidad) => (
          <View key={amenidad} style={[styles.chip, styles.chipVerde]}>
            <View style={styles.punto} />
            <Text style={[styles.chipTexto, styles.chipTextoVerde]}>
              {amenidad}
            </Text>
          </View>
        ))}
      </View>
    </TarjetaInfo>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.brand50,
    borderWidth: 1,
    borderColor: colors.brand100,
  },
  chipTexto: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.brand700,
  },
  chipVerde: {
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
  },
  chipTextoVerde: { color: colors.successText },
  punto: {
    height: 5,
    width: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.success,
  },
});
