import { useRouter } from "expo-router";
import {
  Dumbbell,
  GraduationCap,
  Music,
  Scissors,
  Sparkles,
  Wrench,
  type LucideIcon,
} from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { formatearNumero, precioConDescuento } from "@/lib/money";
import { colors, fonts, fontSize, radius, shadows, text } from "@/theme";
import type { ServicioMock } from "@/data/services";

/** Icono según la categoría, para cuando el negocio no sube foto del servicio. */
const ICONOS: { claves: RegExp; Icono: LucideIcon }[] = [
  { claves: /corte|barber|peinado|manicure|maquillaje|uñas/i, Icono: Scissors },
  { claves: /reparaci|plomer|mecánic|carpinter|taller|aire/i, Icono: Wrench },
  { claves: /clase|academia|inglés|idioma/i, Icono: GraduationCap },
  { claves: /baile|dj|música|sonido/i, Icono: Music },
  { claves: /entrenamiento|gym|fitness|deporte/i, Icono: Dumbbell },
  { claves: /limpieza|decoraci|fiesta|evento/i, Icono: Sparkles },
];

function iconoDe(categoria: string): LucideIcon {
  return ICONOS.find(({ claves }) => claves.test(categoria))?.Icono ?? Wrench;
}

export default function ServiceCard({
  servicio,
  ancho,
}: {
  servicio: ServicioMock;
  ancho?: number;
}) {
  const router = useRouter();
  const Icono = iconoDe(servicio.categoria);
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
      {/* Foto opcional del servicio; si no hay, se usa el icono de su categoría. */}
      {servicio.imagen ? (
        <View style={styles.media}>
          <Image
            source={{ uri: servicio.imagen }}
            style={styles.mediaImagen}
            contentFit="cover"
            transition={200}
          />
          <View style={styles.mediaPill}>
            <Text style={[text.eyebrow, styles.categoriaTexto]} numberOfLines={1}>
              {servicio.categoria}
            </Text>
          </View>
        </View>
      ) : null}

      <View style={styles.cuerpo}>
        {servicio.imagen ? null : (
          <View style={styles.cabecera}>
            <View style={styles.icono}>
              <Icono size={16} color={colors.brand600} strokeWidth={2} />
            </View>

            <View style={styles.categoriaPill}>
              <Text
                style={[text.eyebrow, styles.categoriaTexto]}
                numberOfLines={1}
              >
                {servicio.categoria}
              </Text>
            </View>

            {servicio.destacado ? (
              <Sparkles size={12} color={colors.brand500} />
            ) : null}
          </View>
        )}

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

          <Text style={text.caption}>{servicio.duracionMinutos} min</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
    overflow: "hidden",
  },
  pulsado: { opacity: 0.94 },
  media: { height: 104, backgroundColor: colors.line },
  mediaImagen: { height: "100%", width: "100%" },
  mediaPill: {
    position: "absolute",
    left: 8,
    bottom: 8,
    maxWidth: "80%",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
  },
  cuerpo: { padding: 14, gap: 7 },
  cabecera: { flexDirection: "row", alignItems: "center", gap: 6 },
  icono: {
    height: 30,
    width: 30,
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
});
