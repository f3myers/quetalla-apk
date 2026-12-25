import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { CalendarDays, MapPin, PartyPopper } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { imagenMiniatura } from "@/config/env";
import { formatearNumero } from "@/lib/money";
import { colors, fonts, gradients, radius, shadows, slateAlpha, text, whiteAlpha } from "@/theme";
import type { EventItem } from "@/data/events";

const MESES = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

/** "2026-10-18" → { dia: "18", mes: "oct" } sin depender de Intl. */
function partesFecha(fecha?: string) {
  const [anio, mes, dia] = (fecha ?? "").split("-").map(Number);

  if (!Number.isFinite(mes) || !Number.isFinite(dia)) {
    return { dia: "--", mes: "---" };
  }

  return {
    dia: String(dia).padStart(2, "0"),
    mes: MESES[Math.min(Math.max(mes - 1, 0), 11)],
    anio,
  };
}

export default function EventCard({
  evento,
  onPress,
  ancho,
}: {
  evento: EventItem;
  onPress?: () => void;
  ancho?: number;
}) {
  const fecha = partesFecha(evento.date);
  const gratis = !evento.price;
  const imagen = imagenMiniatura(evento.image);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.tarjeta,
        ancho ? { width: ancho } : null,
        shadows.card,
        pressed && styles.pulsado,
      ]}
      accessibilityRole="button"
      accessibilityLabel={evento.title}
    >
      <View style={styles.media}>
        {imagen ? (
          <Image
            source={{ uri: imagen }}
            style={styles.imagen}
            contentFit="cover"
            transition={180}
          />
        ) : (
          <LinearGradient
            colors={gradients.dark}
            style={[styles.imagen, styles.placeholder]}
          >
            <PartyPopper size={22} color={whiteAlpha(0.85)} />
          </LinearGradient>
        )}

        <View style={styles.fecha}>
          <Text style={styles.fechaDia}>{fecha.dia}</Text>
          <Text style={styles.fechaMes}>{fecha.mes}</Text>
        </View>

        <View style={[styles.precio, gratis && styles.precioGratis]}>
          <Text style={[text.eyebrow, gratis ? styles.textoVerde : styles.textoBlanco]}>
            {gratis
              ? "Gratis"
              : `${formatearNumero(evento.price ?? 0)} ${evento.currency ?? "CUP"}`}
          </Text>
        </View>
      </View>

      <View style={styles.cuerpo}>
        <Text style={[text.card, styles.titulo]} numberOfLines={2}>
          {evento.title}
        </Text>

        <View style={styles.linea}>
          <CalendarDays size={10} color={colors.textSoft} />
          <Text style={text.caption}>
            {fecha.dia} {fecha.mes}
            {evento.time ? ` · ${evento.time}` : ""}
          </Text>
        </View>

        {evento.location ? (
          <View style={styles.linea}>
            <MapPin size={10} color={colors.textSoft} />
            <Text style={text.caption} numberOfLines={1}>
              {evento.location}
            </Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    width: 244,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
    overflow: "hidden",
  },
  pulsado: { opacity: 0.94 },
  media: { position: "relative", height: 132, width: "100%" },
  imagen: { height: "100%", width: "100%", backgroundColor: colors.line },
  placeholder: { alignItems: "center", justifyContent: "center" },
  fecha: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: whiteAlpha(0.96),
    borderRadius: radius.md,
    paddingHorizontal: 7,
    paddingVertical: 4,
    alignItems: "center",
    minWidth: 34,
  },
  fechaDia: {
    fontFamily: fonts.extrabold,
    fontSize: 14,
    lineHeight: 16,
    color: colors.ink,
  },
  fechaMes: {
    fontFamily: fonts.bold,
    fontSize: 8,
    letterSpacing: 0.6,
    textTransform: "uppercase",
    color: colors.textMuted,
  },
  precio: {
    position: "absolute",
    bottom: 8,
    right: 8,
    backgroundColor: slateAlpha(0.82),
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  precioGratis: { backgroundColor: colors.successSoft },
  textoBlanco: { color: colors.white },
  textoVerde: { color: colors.successText },
  cuerpo: { padding: 14, gap: 7 },
  titulo: { minHeight: 34 },
  linea: { flexDirection: "row", alignItems: "center", gap: 4 },
});
