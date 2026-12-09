import type { LucideIcon } from "lucide-react-native";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, radius, shadows, text } from "@/theme";

/**
 * Tarjeta base de la ficha del negocio.
 * Cada bloque (horarios, comodidades, pagos...) usa esta misma tarjeta para
 * que la información no quede toda junta y sea fácil añadir bloques nuevos.
 */
export function TarjetaInfo({
  titulo,
  icono: Icono,
  children,
}: {
  titulo: string;
  icono?: LucideIcon;
  children: ReactNode;
}) {
  return (
    <View style={[styles.tarjeta, shadows.card]}>
      <View style={styles.cabecera}>
        {Icono ? <Icono size={13} color={colors.brand600} /> : null}
        <Text style={[text.eyebrow, styles.titulo]}>{titulo}</Text>
      </View>

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.hairline,
    padding: 14,
  },
  cabecera: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  titulo: { color: colors.textSoft },
});
