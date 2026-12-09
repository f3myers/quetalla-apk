import { Wallet } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import { TarjetaInfo } from "@/features/business/info/TarjetaInfo";
import { colors, fonts, radius } from "@/theme";

/** Bloque de métodos de pago aceptados por el negocio. */
export function InfoPagos({ metodos }: { metodos: string[] }) {
  if (metodos.length === 0) return null;

  return (
    <TarjetaInfo titulo="Métodos de pago" icono={Wallet}>
      <View style={styles.chips}>
        {metodos.map((metodo) => (
          <View key={metodo} style={styles.chip}>
            <Text style={styles.chipTexto}>{metodo}</Text>
          </View>
        ))}
      </View>
    </TarjetaInfo>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.successSoft,
    borderWidth: 1,
    borderColor: colors.successBorder,
  },
  chipTexto: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.successText,
  },
});
