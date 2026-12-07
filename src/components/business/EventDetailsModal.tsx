import { Image } from "expo-image";
import {
  CalendarDays,
  CalendarPlus,
  Clock,
  MapPin,
  Tag,
  Ticket,
} from "lucide-react-native";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import {
  InfoChip,
  Sheet,
  SheetButton,
  SheetHeader,
  SheetSection,
} from "@/components/ui/Sheet";
import { formatearNumero, precioConDescuento } from "@/lib/money";
import { colors, fonts, radius, text } from "@/theme";
import type { EventItem } from "@/data/events";

const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

const DIAS = [
  "domingo",
  "lunes",
  "martes",
  "miércoles",
  "jueves",
  "viernes",
  "sábado",
];

/** Las fechas de la base llegan sin hora: se leen como hora local. */
function aFechaLocal(iso: string) {
  return new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
}

function formatoLargo(iso: string) {
  const fecha = aFechaLocal(iso);

  if (Number.isNaN(fecha.getTime())) return iso;

  const dia = DIAS[fecha.getDay()];

  return `${dia.charAt(0).toUpperCase()}${dia.slice(1)}, ${fecha.getDate()} de ${
    MESES[fecha.getMonth()]
  } de ${fecha.getFullYear()}`;
}

function formatoCorto(iso: string) {
  const fecha = aFechaLocal(iso);

  if (Number.isNaN(fecha.getTime())) return iso;

  return `${String(fecha.getDate()).padStart(2, "0")} ${
    MESES[fecha.getMonth()].slice(0, 3)
  } ${fecha.getFullYear()}`;
}

function urlCalendario(evento: EventItem) {
  const inicio = new Date(`${evento.date}T${evento.time || "09:00"}:00`);
  const fin = new Date(inicio.getTime() + 2 * 60 * 60 * 1000);

  const fmt = (fecha: Date) =>
    fecha.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: evento.title,
    dates: `${fmt(inicio)}/${fmt(fin)}`,
    details: evento.description || "",
    location: evento.location || "",
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export default function EventDetailsModal({
  evento,
  onClose,
}: {
  evento: EventItem | null;
  onClose: () => void;
}) {
  if (!evento) return null;

  const descuento = Math.min(100, Math.max(0, evento.descuento ?? 0));
  const precioFinal =
    evento.price !== undefined
      ? precioConDescuento(evento.price, descuento)
      : undefined;
  const gratis = precioFinal === 0;
  const moneda = evento.currency ?? "CUP";
  const precioAntes: number | null =
    descuento > 0 && precioFinal !== undefined && !gratis
      ? (evento.price ?? null)
      : null;
  const precioTexto =
    precioFinal === undefined
      ? null
      : gratis
        ? "Gratis"
        : `${formatearNumero(precioFinal)} ${moneda}`;

  return (
    <Sheet
      onClose={onClose}
      header={
        <SheetHeader
          icon={<CalendarDays size={17} color={colors.white} strokeWidth={2.2} />}
          eyebrow={evento.category}
          title={evento.title}
          onClose={onClose}
        />
      }
      footer={
        <SheetButton
          label="Añadir a calendario"
          icon={<CalendarPlus size={15} color={colors.white} strokeWidth={2.2} />}
          onPress={() => Linking.openURL(urlCalendario(evento))}
        />
      }
    >
      {evento.image ? (
        <Image
          source={{ uri: evento.image }}
          style={styles.imagen}
          contentFit="cover"
        />
      ) : null}

      <View style={styles.chips}>
        <InfoChip
          icon={<CalendarDays size={11} color={colors.brand600} />}
          label="Fecha"
          value={formatoCorto(evento.date)}
        />

        {evento.time ? (
          <InfoChip
            icon={<Clock size={11} color={colors.brand600} />}
            label="Hora"
            value={evento.time}
          />
        ) : null}

        {evento.location ? (
          <InfoChip
            icon={<MapPin size={11} color={colors.brand600} />}
            label="Lugar"
            value={evento.location}
          />
        ) : null}

        {precioTexto ? (
          <InfoChip
            icon={<Ticket size={11} color={colors.brand600} />}
            label="Entrada"
            value={precioTexto}
          />
        ) : null}
      </View>

      <SheetSection title="Descripción">
        <Text style={text.body}>
          {evento.description ||
            "No se proporcionó una descripción detallada para este evento."}
        </Text>
      </SheetSection>

      {evento.tags && evento.tags.length > 0 ? (
        <SheetSection title="Etiquetas">
          <View style={styles.chips}>
            {evento.tags.map((etiqueta) => (
              <View key={etiqueta} style={styles.etiqueta}>
                <Tag size={9} color={colors.brand600} />
                <Text style={styles.etiquetaTexto}>{etiqueta}</Text>
              </View>
            ))}
          </View>
        </SheetSection>
      ) : null}

      <SheetSection title="Fecha y hora">
        <View style={styles.bloque}>
          <Text style={text.h3}>{formatoLargo(evento.date)}</Text>

          {evento.time ? (
            <View style={styles.linea}>
              <Clock size={11} color={colors.textSoft} />
              <Text style={text.caption}>{evento.time}</Text>
            </View>
          ) : null}
        </View>
      </SheetSection>

      {evento.location ? (
        <SheetSection title="Ubicación">
          <View style={styles.bloque}>
            <Text style={text.h3}>{evento.location}</Text>

            <Pressable
              onPress={() =>
                Linking.openURL(
                  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    evento.location ?? "",
                  )}`,
                )
              }
              style={styles.botonSecundario}
              accessibilityRole="button"
            >
              <MapPin size={12} color={colors.brand700} />
              <Text style={styles.botonSecundarioTexto}>Cómo llegar</Text>
            </Pressable>
          </View>
        </SheetSection>
      ) : null}

      {precioTexto ? (
        <SheetSection title="Entrada">
          <View style={styles.bloque}>
            <View style={styles.precioFila}>
              {precioAntes !== null ? (
                <Text style={styles.precioAntes}>
                  {formatearNumero(precioAntes)} {moneda}
                </Text>
              ) : null}

              <Text style={[text.price, gratis && styles.precioGratis]}>
                {gratis ? "Entrada libre" : precioTexto}
              </Text>

              {precioAntes !== null ? (
                <View style={styles.descuento}>
                  <Text style={styles.descuentoTexto}>-{descuento}%</Text>
                </View>
              ) : null}
            </View>
          </View>
        </SheetSection>
      ) : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  imagen: {
    height: 168,
    width: "100%",
    borderRadius: radius.lg,
    backgroundColor: colors.line,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  bloque: {
    gap: 6,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  linea: { flexDirection: "row", alignItems: "center", gap: 4 },
  etiqueta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.brand100,
    backgroundColor: colors.brand50,
  },
  etiquetaTexto: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.brand700,
  },
  precioFila: {
    flexDirection: "row",
    alignItems: "baseline",
    flexWrap: "wrap",
    gap: 8,
  },
  precioAntes: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.textSoft,
    textDecorationLine: "line-through",
  },
  precioGratis: { color: colors.successText },
  descuento: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.danger,
  },
  descuentoTexto: { fontFamily: fonts.bold, fontSize: 10, color: colors.white },
  botonSecundario: {
    marginTop: 4,
    height: 38,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.brand200,
    backgroundColor: colors.brand50,
  },
  botonSecundarioTexto: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.brand700,
  },
});
