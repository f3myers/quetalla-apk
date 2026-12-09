import type { TextStyle } from "react-native";
import { colors, fonts } from "@/theme";

/**
 * Base de todo campo de texto de la app.
 * Quita el borde y el recuadro que el navegador dibuja al escribir.
 * El recuadro visible lo pone la caja que envuelve al campo.
 */
export const entradaBase = {
  minWidth: 0,
  borderWidth: 0,
  backgroundColor: "transparent",
  outlineWidth: 0,
  outlineColor: "transparent",
  padding: 0,
  fontFamily: fonts.medium,
  fontSize: 14,
  color: colors.text,
} satisfies TextStyle;
