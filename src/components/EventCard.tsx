import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { CalendarDays, MapPin, PartyPopper } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { formatearNumero } from "@/lib/money";
import { colors, radius, shadows, text } from "@/theme";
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
function partesFecha(fecha: string) {
  const [anio, mes, dia] = fecha.split("-").map(Number);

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
        {evento.image ? (
          <Image
            source={{ uri: evento.image }}
            style={styles.imagen}
            contentFit="cover"
            transition={180}
          />
        ) : (
          <LinearGradient
            colors={[colors.brand600, colors.brand900]}
            style={[styles.imagen, styles.placeholder]}
          >
            <PartyPopper size={22} color="rgba(255,255,255,0.85)" />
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
    width: 232,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: "#f1f5f9",
    overflow: "hidden",
  },
  pulsado: { opacity: 0.94 },
  media: { position: "relative", height: 118, width: "100%" },
  imagen: { height: "100%", width: "100%", backgroundColor: colors.line },
  placeholder: { alignItems: "center", justifyContent: "center" },
  fecha: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "rgba(255,255,255,0.96)",
    borderRadius: radius.md,
    paddingHorizontal: 7,
    paddingVertical: 4,
    alignItems: "center",
    minWidth: 34,
  },
  fechaDia: {
    fontFamily: "PlusJakartaSans_800ExtraBold",
    fontSize: 14,
    lineHeight: 16,
    color: colors.ink,
  },
  fechaMes: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 8,
    letterSpacing: 0.6,
    textTransform: "uppercase",
    color: colors.textMuted,
  },
  precio: {
    position: "absolute",
    bottom: 8,
    right: 8,
    backgroundColor: "rgba(15,23,42,0.82)",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  precioGratis: { backgroundColor: colors.successSoft },
  textoBlanco: { color: "#fff" },
  textoVerde: { color: colors.successText },
  cuerpo: { padding: 10, gap: 4 },
  titulo: { minHeight: 34 },
  linea: { flexDirection: "row", alignItems: "center", gap: 4 },
});
