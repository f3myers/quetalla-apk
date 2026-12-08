import type { LucideIcon } from "lucide-react-native";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, radius, shadows, text } from "@/theme";

/** Tarjeta con título que agrupa el contenido de una pestaña. */
export function Seccion({
  titulo,
  subtitulo,
  children,
}: {
  titulo: string;
  subtitulo?: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.seccion}>
      <View style={styles.cabecera}>
        <Text style={text.h2}>{titulo}</Text>
        {subtitulo ? <Text style={text.caption}>{subtitulo}</Text> : null}
      </View>
      <View style={[styles.tarjeta, shadows.card]}>{children}</View>
    </View>
  );
}

/** Estado vacío de una pestaña sin contenido. */
export function Vacio({
  icono: Icono,
  titulo,
  mensaje,
}: {
  icono: LucideIcon;
  titulo: string;
  mensaje: string;
}) {
  return (
    <View style={styles.vacio}>
      <View style={styles.vacioIcono}>
        <Icono size={20} color={colors.textSoft} strokeWidth={1.8} />
      </View>
      <Text style={[text.h3, styles.centrado]}>{titulo}</Text>
      <Text style={[text.caption, styles.centrado]}>{mensaje}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  seccion: { gap: 10 },
  cabecera: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 8,
  },
  tarjeta: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.hairline,
    overflow: "hidden",
  },
  vacio: {
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 40,
    paddingHorizontal: 24,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: "dashed",
  },
  vacioIcono: {
    height: 48,
    width: 48,
    borderRadius: radius.pill,
    backgroundColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  centrado: { textAlign: "center" },
});
