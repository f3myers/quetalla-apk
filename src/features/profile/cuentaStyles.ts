import { StyleSheet } from "react-native";
import { colors, fonts, radius } from "@/theme";

/** Estilos compartidos por la pantalla Mi cuenta y sus bloques. */
export const cuentaStyles = StyleSheet.create({
  carta: {
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
    gap: 12,
  },
  beneficio: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  beneficioIcono: {
    height: 30,
    width: 30,
    borderRadius: radius.xs,
    backgroundColor: colors.brand50,
    alignItems: "center",
    justifyContent: "center",
  },
  beneficioTexto: { flex: 1, gap: 1 },
  beneficioTitulo: {
    fontFamily: fonts.bold,
    fontSize: 12.5,
    color: colors.text,
  },
});
