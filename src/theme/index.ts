import { Platform, type TextStyle, type ViewStyle } from "react-native";

/** Mismos tokens de marca que `src/styles/globals.css` de la web. */
export const colors = {
  brand50: "#f5f3ff",
  brand100: "#ede9fe",
  brand200: "#ddd6fe",
  brand300: "#c4b5fd",
  brand400: "#a78bfa",
  brand500: "#8b5cf6",
  brand600: "#7c3aed",
  brand700: "#6d28d9",
  brand800: "#5b21b6",
  brand900: "#3f238f",
  ink: "#2a1560",
  background: "#f7f6fa",
  surface: "#ffffff",
  text: "#0f172a",
  textMuted: "#64748b",
  textSoft: "#94a3b8",
  border: "#e2e8f0",
  line: "#eef2f7",
  success: "#10b981",
  successSoft: "#ecfdf5",
  successText: "#047857",
  danger: "#e11d48",
  dangerSoft: "#fff1f2",
  dangerText: "#be123c",
  warning: "#f59e0b",
  overlay: "rgba(10,4,30,0.55)",

  /** Blanco puro para textos e iconos sobre fondo de marca. */
  white: "#ffffff",
  /** Borde de tarjeta (slate-100). */
  hairline: "#f1f5f9",
  /** Borde de los avisos de éxito. */
  successBorder: "#d1fae5",
  /** Borde translúcido de la insignia de sección. */
  brandHairline: "rgba(221,214,254,0.65)",
  /** Halo lavanda de la cabecera. */
  brandGlow: "rgba(196,181,253,0.10)",
  /** Veladura sobre la portada de una ficha. */
  overlayVeil: "rgba(15,10,40,0.22)",
  /** Tinte morado sobre la foto del hero del inicio. */
  heroTinte: "rgba(42,21,96,0.35)",
  /** Veladura suave de las hojas modales. */
  overlaySoft: "rgba(10,4,30,0.35)",
  /** Badge del carrito. */
  counter: "#fb7185",
  /** Marca de negocio verificado. */
  verified: "#3b82f6",
} as const;

/**
 * Tonos de acento para iconos y etiquetas.
 * Cada tono tiene un fondo muy claro y un color fuerte para el icono o el texto.
 */
export const accents = {
  violet: { soft: "#ede9fe", strong: "#6d28d9" },
  blue: { soft: "#dbeafe", strong: "#1d4ed8" },
  sky: { soft: "#e0f2fe", strong: "#0369a1" },
  teal: { soft: "#ccfbf1", strong: "#0f766e" },
  green: { soft: "#dcfce7", strong: "#15803d" },
  amber: { soft: "#fef3c7", strong: "#b45309" },
  rose: { soft: "#ffe4e6", strong: "#be123c" },
  indigo: { soft: "#e0e7ff", strong: "#4338ca" },
} as const;

export type Tono = keyof typeof accents;

/**
 * Alfa sobre los colores base, para no repetir `rgba(...)` sueltos.
 * El valor se conserva exactamente igual que antes de tokenizar.
 */
export const whiteAlpha = (alfa: number) => `rgba(255,255,255,${alfa})`;
export const inkAlpha = (alfa: number) => `rgba(20,12,45,${alfa})`;
export const slateAlpha = (alfa: number) => `rgba(15,23,42,${alfa})`;
export const violetAlpha = (alfa: number) => `rgba(139,92,246,${alfa})`;
export const blackAlpha = (alfa: number) => `rgba(0,0,0,${alfa})`;

/** Degradados de marca reutilizables. */
export const gradients = {
  /** Cabecera y paneles principales. */
  hero: [colors.ink, colors.brand900, colors.brand700] as const,
  /** Marcadores de imagen sin foto. */
  soft: [colors.brand50, colors.brand200] as const,
  /** Portadas oscuras sin foto. */
  dark: [colors.brand600, colors.brand900] as const,
  /** Ficha de negocio sin portada. */
  cover: [colors.brand700, colors.ink] as const,
  /** Banner de promoción del Inicio: morados de la marca. */
  promo: ["#8b5cf6", "#6d28d9", "#3f238f"] as const,
  /** Velo del hero del inicio: denso a la izquierda, deja ver la foto a la derecha. */
  heroVeladura: [
    colors.ink,
    "rgba(42,21,96,0.92)",
    "rgba(63,35,143,0.6)",
    "rgba(109,40,217,0.35)",
  ] as const,
  /** Sombra vertical suave sobre la foto del hero. */
  heroSombra: [
    "rgba(42,21,96,0.55)",
    "rgba(42,21,96,0)",
    "rgba(42,21,96,0.3)",
  ] as const,
};

export const radius = {
  /** Chips y cuadrados de 24 px. */
  xs: 8,
  sm: 10,
  /** Iconos de 32–38 px. */
  icon: 12,
  md: 14,
  /** Campos de búsqueda. */
  field: 16,
  lg: 18,
  xl: 22,
  /** Hojas modales. */
  sheet: 24,
  /** Paneles curvos de ficha y barra flotante. */
  card: 26,
  /** Panel de Explorar. */
  panel: 28,
  /** Panel de Inicio. */
  hero: 30,
  pill: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
} as const;

export const fonts = {
  regular: "PlusJakartaSans_400Regular",
  medium: "PlusJakartaSans_500Medium",
  semibold: "PlusJakartaSans_600SemiBold",
  bold: "PlusJakartaSans_700Bold",
  extrabold: "PlusJakartaSans_800ExtraBold",
} as const;

/**
 * Elevaciones de la app, de menor a mayor:
 * - `card`: tarjetas y bloques sobre el fondo.
 * - `floating`: barra inferior y FAB del carrito.
 * - `sheet`: hojas modales que suben sobre una veladura oscura.
 */
export const shadows = {
  card: Platform.select<ViewStyle>({
    ios: {
      shadowColor: "#0f172a",
      shadowOpacity: 0.08,
      shadowRadius: 20,
      shadowOffset: { width: 0, height: 10 },
    },
    android: { elevation: 3 },
    default: {},
  }),
  floating: Platform.select<ViewStyle>({
    ios: {
      shadowColor: "#0f172a",
      shadowOpacity: 0.18,
      shadowRadius: 24,
      shadowOffset: { width: 0, height: 12 },
    },
    android: { elevation: 12 },
    default: {},
  }),
  sheet: Platform.select<ViewStyle>({
    ios: {
      shadowColor: "#0f172a",
      shadowOpacity: 0.22,
      shadowRadius: 30,
      shadowOffset: { width: 0, height: -10 },
    },
    android: { elevation: 16 },
    default: {},
  }),
} as const;

/**
 * Escala tipográfica única de la app. Equivalencias con la web:
 * `type-display`, `type-h1`, `type-h2`, `type-h3`, `type-card`, `type-body`,
 * `type-body-sm`, `type-caption`, `type-eyebrow`, `type-label` y `type-price`.
 *
 * Mínimo legible:
 * - Texto de lectura: `label` (11 px) o superior.
 * - Solo las etiquetas en mayúsculas, los contadores de badges y la moneda
 *   dentro de un precio pueden bajar a `micro` (9 px).
 * - `wordmark` (8 px) es un uso decorativo exclusivo del lema de marca.
 */
export const fontSize = {
  wordmark: 8,
  micro: 9,
  eyebrow: 9.5,
  badge: 10,
  label: 11,
  caption: 12,
  bodySmall: 13,
  card: 13.5,
  body: 14,
  h3: 15.5,
  price: 16,
  h2: 18,
  h1: 24,
  display: 31,
} as const;

export const text = {
  display: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.display,
    lineHeight: 35,
    letterSpacing: -0.9,
    color: colors.text,
  } satisfies TextStyle,
  h1: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.h1,
    lineHeight: 29,
    letterSpacing: -0.5,
    color: colors.text,
  } satisfies TextStyle,
  h2: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.h2,
    lineHeight: 23,
    letterSpacing: -0.3,
    color: colors.text,
  } satisfies TextStyle,
  h3: {
    fontFamily: fonts.bold,
    fontSize: fontSize.h3,
    lineHeight: 20,
    letterSpacing: -0.2,
    color: colors.text,
  } satisfies TextStyle,
  card: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.card,
    lineHeight: 17,
    letterSpacing: -0.2,
    color: colors.text,
  } satisfies TextStyle,
  body: {
    fontFamily: fonts.regular,
    fontSize: fontSize.body,
    lineHeight: 21,
    color: colors.textMuted,
  } satisfies TextStyle,
  bodySmall: {
    fontFamily: fonts.regular,
    fontSize: fontSize.bodySmall,
    lineHeight: 19,
    color: colors.textMuted,
  } satisfies TextStyle,
  caption: {
    fontFamily: fonts.regular,
    fontSize: fontSize.caption,
    lineHeight: 16,
    color: colors.textMuted,
  } satisfies TextStyle,
  eyebrow: {
    fontFamily: fonts.bold,
    fontSize: fontSize.eyebrow,
    lineHeight: 12,
    letterSpacing: 0.7,
    textTransform: "uppercase",
    color: colors.textMuted,
  } satisfies TextStyle,
  label: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.label,
    lineHeight: 14,
    color: colors.text,
  } satisfies TextStyle,
  price: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.price,
    lineHeight: 20,
    letterSpacing: -0.3,
    color: colors.text,
  } satisfies TextStyle,
} as const;
