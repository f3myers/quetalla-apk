import { Image } from "expo-image";
import {
  CalendarDays,
  CalendarPlus,
  Clock,
  MapPin,
  Tag,
  Ticket,
  X,
} from "lucide-react-native";
import {
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatearNumero, precioConDescuento } from "@/lib/money";
import { colors, fonts, radius, text } from "@/theme";
import type { EventItem } from "@/data/events";

const MESES_LARGOS = [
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

const DIAS_LARGOS = [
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

  const dia = DIAS_LARGOS[fecha.getDay()];
  const mes = MESES_LARGOS[fecha.getMonth()];

  return `${dia.charAt(0).toUpperCase()}${dia.slice(1)}, ${fecha.getDate()} de ${mes} de ${fecha.getFullYear()}`;
}

function formatoCorto(iso: string) {
  const fecha = aFechaLocal(iso);

  if (Number.isNaN(fecha.getTime())) return iso;

  return `${String(fecha.getDate()).padStart(2, "0")} ${
    MESES_LARGOS[fecha.getMonth()].slice(0, 3)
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
  const insets = useSafeAreaInsets();

  if (!evento) return null;

  const descuento = Math.min(100, Math.max(0, evento.descuento ?? 0));
  const precioFinal =
    evento.price !== undefined
      ? precioConDescuento(evento.price, descuento)
      : undefined;
  const gratis = precioFinal === 0;
  const precioAntes: number | null =
    descuento > 0 && precioFinal !== undefined && !gratis
      ? (evento.price ?? null)
      : null;
  const moneda = evento.currency ?? "CUP";
  const precioTexto =
    precioFinal === undefined
      ? null
      : gratis
        ? "Gratis"
        : `${formatearNumero(precioFinal)} ${moneda}`;

  return (
    <Modal
      visible
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.velo}>
        <Pressable style={styles.fondo} onPress={onClose} />

        <View style={[styles.hoja, { paddingBottom: insets.bottom + 12 }]}>
          <View style={styles.asa} />

          <View style={styles.cabecera}>
            <View style={styles.cabeceraIcono}>
              <CalendarDays size={17} color="#fff" strokeWidth={2.2} />
            </View>

            <View style={styles.cabeceraTexto}>
              <Text style={[text.h2, { fontSize: 16 }]} numberOfLines={2}>
                {evento.title}
              </Text>

              {evento.category ? (
                <View style={styles.categoria}>
                  <Text style={[text.eyebrow, { color: colors.brand700 }]}>
                    {evento.category}
                  </Text>
                </View>
              ) : null}
            </View>

            <Pressable
              onPress={onClose}
              hitSlop={8}
              style={styles.cerrar}
              accessibilityRole="button"
              accessibilityLabel="Cerrar"
            >
              <X size={15} color={colors.textMuted} strokeWidth={2.4} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.contenido}
          >
            {evento.image ? (
              <Image
                source={{ uri: evento.image }}
                style={styles.imagen}
                contentFit="cover"
              />
            ) : null}

            <View style={styles.chips}>
              <Chip
                icono={<CalendarDays size={11} color={colors.brand600} />}
                etiqueta="Fecha"
                valor={formatoCorto(evento.date)}
              />

              {evento.time ? (
                <Chip
                  icono={<Clock size={11} color={colors.brand600} />}
                  etiqueta="Hora"
                  valor={evento.time}
                />
              ) : null}

              {evento.location ? (
                <Chip
                  icono={<MapPin size={11} color={colors.brand600} />}
                  etiqueta="Lugar"
                  valor={evento.location}
                />
              ) : null}

              {precioTexto ? (
                <Chip
                  icono={<Ticket size={11} color={colors.brand600} />}
                  etiqueta="Entrada"
                  valor={precioTexto}
                />
              ) : null}
            </View>

            <Seccion titulo="Descripción">
              <Text style={text.body}>
                {evento.description ||
                  "No se proporcionó una descripción detallada para este evento."}
              </Text>
            </Seccion>

            {evento.tags && evento.tags.length > 0 ? (
              <Seccion titulo="Etiquetas">
                <View style={styles.etiquetas}>
                  {evento.tags.map((etiqueta) => (
                    <View key={etiqueta} style={styles.etiqueta}>
                      <Tag size={9} color={colors.brand600} />
                      <Text style={styles.etiquetaTexto}>{etiqueta}</Text>
                    </View>
                  ))}
                </View>
              </Seccion>
            ) : null}

            <Seccion titulo="Fecha y hora">
              <View style={styles.bloque}>
                <Text style={text.h3}>
                  {formatoLargo(evento.date)}
                </Text>

                {evento.time ? (
                  <View style={styles.linea}>
                    <Clock size={11} color={colors.textSoft} />
                    <Text style={text.caption}>{evento.time}</Text>
                  </View>
                ) : null}
              </View>
            </Seccion>

            {evento.location ? (
              <Seccion titulo="Ubicación">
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
              </Seccion>
            ) : null}

            {precioTexto ? (
              <Seccion titulo="Entrada">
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
              </Seccion>
            ) : null}
          </ScrollView>

          <Pressable
            onPress={() => Linking.openURL(urlCalendario(evento))}
            style={styles.botonPrincipal}
            accessibilityRole="button"
          >
            <CalendarPlus size={15} color="#fff" strokeWidth={2.2} />
            <Text style={styles.botonPrincipalTexto}>Añadir a calendario</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function Chip({
  icono,
  etiqueta,
  valor,
}: {
  icono: React.ReactNode;
  etiqueta: string;
  valor: string;
}) {
  return (
    <View style={styles.chip}>
      <View style={styles.chipIcono}>{icono}</View>
      <View style={styles.chipTexto}>
        <Text style={[text.eyebrow, { color: colors.textSoft }]}>{etiqueta}</Text>
        <Text style={styles.chipValor} numberOfLines={1}>
          {valor}
        </Text>
      </View>
    </View>
  );
}

function Seccion({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.seccion}>
      <Text style={[text.eyebrow, styles.seccionTitulo]}>{titulo}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  velo: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(15,23,42,0.55)" },
  fondo: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  hoja: {
    maxHeight: "88%",
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 8,
  },
  asa: {
    alignSelf: "center",
    height: 4,
    width: 40,
    borderRadius: 2,
    backgroundColor: colors.border,
  },
  cabecera: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  cabeceraIcono: {
    height: 38,
    width: 38,
    borderRadius: 12,
    backgroundColor: colors.brand600,
    alignItems: "center",
    justifyContent: "center",
  },
  cabeceraTexto: { flex: 1, gap: 5 },
  categoria: {
    alignSelf: "flex-start",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.brand50,
  },
  cerrar: {
    height: 30,
    width: 30,
    borderRadius: 15,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  contenido: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 18, gap: 16 },
  imagen: { height: 168, width: "100%", borderRadius: radius.lg, backgroundColor: colors.line },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    flexGrow: 1,
    flexBasis: "46%",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 9,
    paddingVertical: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "#fff",
  },
  chipIcono: {
    height: 24,
    width: 24,
    borderRadius: 8,
    backgroundColor: colors.brand50,
    alignItems: "center",
    justifyContent: "center",
  },
  chipTexto: { flex: 1, gap: 1 },
  chipValor: { fontFamily: fonts.semibold, fontSize: 11.5, color: colors.text },
  seccion: { gap: 7 },
  seccionTitulo: { color: colors.textSoft },
  bloque: {
    gap: 6,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "#fff",
  },
  linea: { flexDirection: "row", alignItems: "center", gap: 4 },
  etiquetas: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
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
  etiquetaTexto: { fontFamily: fonts.semibold, fontSize: 11, color: colors.brand700 },
  precioFila: { flexDirection: "row", alignItems: "baseline", flexWrap: "wrap", gap: 8 },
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
  descuentoTexto: { fontFamily: fonts.bold, fontSize: 10, color: "#fff" },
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
  botonSecundarioTexto: { fontFamily: fonts.bold, fontSize: 12, color: colors.brand700 },
  botonPrincipal: {
    marginHorizontal: 16,
    marginTop: 10,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.brand600,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  botonPrincipalTexto: { fontFamily: fonts.bold, fontSize: 13, color: "#fff" },
});
