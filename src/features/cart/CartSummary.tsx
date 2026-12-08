import { Info } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import { formatearDinero, formatearNumero } from "@/lib/money";
import { colors, fonts, radius, shadows, text } from "@/theme";

/** Resumen del pedido: artículos, subtotal, total y aviso de cálculo. */
export default function CartSummary({
  unidades,
  total,
  moneda,
}: {
  unidades: number;
  total: number;
  moneda: string;
}) {
  return (
    <View style={[styles.resumen, shadows.card]}>
      <View style={styles.fila}>
        <Text style={text.bodySmall}>Artículos</Text>
        <Text style={styles.valor}>{unidades}</Text>
      </View>

      <View style={styles.fila}>
        <Text style={text.bodySmall}>Subtotal</Text>
        <Text style={styles.valor}>
          {formatearNumero(total)} {moneda}
        </Text>
      </View>

      <View style={styles.separador} />

      <View style={styles.fila}>
        <Text style={text.h3}>Total</Text>
        <Text style={styles.total}>{formatearDinero(total, moneda)}</Text>
      </View>

      <View style={styles.aviso}>
        <Info size={14} color={colors.brand700} />
        <Text style={styles.avisoTexto}>
          El envío y el impuesto se calculan al confirmar el pedido, según tu
          municipio y el negocio.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  resumen: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.hairline,
    padding: 14,
    gap: 8,
    marginTop: 4,
  },
  fila: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  valor: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    color: colors.text,
  },
  separador: { height: 1, backgroundColor: colors.line, marginVertical: 4 },
  total: {
    fontFamily: fonts.extrabold,
    fontSize: 18,
    letterSpacing: -0.4,
    color: colors.ink,
  },
  aviso: {
    flexDirection: "row",
    gap: 7,
    backgroundColor: colors.brand50,
    borderRadius: radius.md,
    padding: 10,
    marginTop: 4,
  },
  avisoTexto: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: colors.brand800,
  },
});
