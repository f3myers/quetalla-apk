import {
  AtSign,
  Clock3,
  Globe,
  Mail,
  MapPin,
  Phone,
  Send,
  Sparkles,
  ThumbsUp,
  Wallet,
} from "lucide-react-native";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { diaSemanaDe, formatearHora12 } from "@/lib/schedule";
import { colors, fonts, fontSize, radius, shadows, text } from "@/theme";
import type { DiaSemana, Negocio } from "@/types/business";

const DIAS: { key: DiaSemana; label: string }[] = [
  { key: "lunes", label: "Lunes" },
  { key: "martes", label: "Martes" },
  { key: "miercoles", label: "Miércoles" },
  { key: "jueves", label: "Jueves" },
  { key: "viernes", label: "Viernes" },
  { key: "sabado", label: "Sábado" },
  { key: "domingo", label: "Domingo" },
];

/** Pestaña Info: descripción, horarios, características, ubicación y contacto. */
export default function BusinessInfoTab({ negocio }: { negocio: Negocio }) {
  return (
    <View style={styles.contenido}>
      {negocio.descripcion ? (
        <View style={styles.tarjetaAbierta}>
          <Text style={[text.eyebrow, styles.titulo]}>Sobre el negocio</Text>
          <Text style={[text.body, styles.sobreTexto]}>{negocio.descripcion}</Text>
        </View>
      ) : null}

      <Informacion negocio={negocio} />
    </View>
  );
}

function Informacion({ negocio }: { negocio: Negocio }) {
  const hoy = diaSemanaDe();
  const redes = [
    negocio.instagram
      ? {
          icono: AtSign,
          etiqueta: "Instagram",
          url: `https://instagram.com/${negocio.instagram}`,
        }
      : null,
    negocio.facebook
      ? {
          icono: ThumbsUp,
          etiqueta: "Facebook",
          url: `https://facebook.com/${negocio.facebook}`,
        }
      : null,
    negocio.telegram
      ? {
          icono: Send,
          etiqueta: "Telegram",
          url: `https://t.me/${negocio.telegram}`,
        }
      : null,
  ].filter((red): red is NonNullable<typeof red> => red !== null);

  const direccionCompleta = `${negocio.direccion}, ${negocio.municipio.nombre}, ${negocio.municipio.provincia.nombre}`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    direccionCompleta,
  )}`;

  return (
    <View style={styles.seccion}>
      <Text style={text.h2}>Información</Text>

      <View style={[styles.tarjeta, shadows.card]}>
        <View style={styles.cabecera}>
          <Clock3 size={13} color={colors.brand600} />
          <Text style={[text.eyebrow, styles.titulo]}>Horarios</Text>
        </View>

        {DIAS.map(({ key, label }) => {
          const horario = negocio.horarios.find((h) => h.dia === key);
          const esHoy = hoy === key;

          return (
            <View key={key} style={[styles.horarioFila, esHoy && styles.horarioHoy]}>
              <View style={styles.horarioDia}>
                <View style={[styles.horarioPunto, esHoy && styles.horarioPuntoHoy]} />
                <Text style={[text.caption, esHoy && styles.horarioTextoHoy]}>
                  {label}
                </Text>
              </View>

              <Text
                style={[
                  text.caption,
                  !horario && styles.horarioCerrado,
                  esHoy && horario && styles.horarioTextoHoy,
                ]}
              >
                {horario
                  ? `${formatearHora12(horario.apertura)} – ${formatearHora12(
                      horario.cierre,
                    )}`
                  : "Cerrado"}
              </Text>
            </View>
          );
        })}

        {negocio.etiquetas.length > 0 || negocio.amenidades.length > 0 ? (
          <View style={styles.bloque}>
            <View style={styles.cabecera}>
              <Sparkles size={13} color={colors.brand600} />
              <Text style={[text.eyebrow, styles.titulo]}>Etiquetas y servicios</Text>
            </View>

            <View style={styles.chips}>
              {negocio.etiquetas.map((etiqueta) => (
                <View key={etiqueta} style={styles.chip}>
                  <Text style={styles.chipTexto}>{etiqueta}</Text>
                </View>
              ))}

              {negocio.amenidades.map((amenidad) => (
                <View key={amenidad} style={[styles.chip, styles.chipVerde]}>
                  <View style={styles.chipPunto} />
                  <Text style={[styles.chipTexto, styles.chipTextoVerde]}>
                    {amenidad}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {negocio.metodosPago.length > 0 ? (
          <View style={styles.bloque}>
            <View style={styles.cabecera}>
              <Wallet size={13} color={colors.brand600} />
              <Text style={[text.eyebrow, styles.titulo]}>Métodos de pago</Text>
            </View>

            <View style={styles.chips}>
              {negocio.metodosPago.map((metodo) => (
                <View key={metodo} style={[styles.chip, styles.chipVerde]}>
                  <Text style={[styles.chipTexto, styles.chipTextoVerde]}>
                    {metodo}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        <View style={styles.bloque}>
          <View style={styles.cabecera}>
            <MapPin size={13} color={colors.brand600} />
            <Text style={[text.eyebrow, styles.titulo]}>Ubicación</Text>
          </View>

          <Text style={styles.ubicacionTexto}>{negocio.direccion}</Text>
          <Text style={text.caption}>
            {negocio.municipio.nombre}, {negocio.municipio.provincia.nombre}
          </Text>

          <Pressable
            onPress={() => Linking.openURL(mapsUrl)}
            style={styles.ubicacionBoton}
            accessibilityRole="link"
            accessibilityLabel={`Ver ${negocio.nombre} en Google Maps`}
          >
            <MapPin size={12} color={colors.brand700} />
            <Text style={styles.chipAccionTexto}>Ver en Google Maps</Text>
          </Pressable>
        </View>

        <View style={styles.bloque}>
          <View style={styles.cabecera}>
            <Phone size={13} color={colors.brand600} />
            <Text style={[text.eyebrow, styles.titulo]}>Contacto</Text>
          </View>

          <View style={styles.chips}>
            {negocio.sitioWeb ? (
              <Pressable
                onPress={() => Linking.openURL(negocio.sitioWeb as string)}
                style={styles.chipAccion}
                accessibilityRole="link"
              >
                <Globe size={11} color={colors.brand700} />
                <Text style={styles.chipAccionTexto}>Sitio web</Text>
              </Pressable>
            ) : null}

            {negocio.correo ? (
              <Pressable
                onPress={() => Linking.openURL(`mailto:${negocio.correo}`)}
                style={styles.chipAccion}
                accessibilityRole="link"
              >
                <Mail size={11} color={colors.brand700} />
                <Text style={styles.chipAccionTexto}>Correo</Text>
              </Pressable>
            ) : null}

            {redes.map(({ icono: Icono, etiqueta, url }) => (
              <Pressable
                key={etiqueta}
                onPress={() => Linking.openURL(url)}
                style={styles.chipAccion}
                accessibilityRole="link"
              >
                <Icono size={11} color={colors.brand700} />
                <Text style={styles.chipAccionTexto}>{etiqueta}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenido: { gap: 18 },
  tarjetaAbierta: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.hairline,
    padding: 14,
  },
  sobreTexto: { marginTop: 5 },
  titulo: { color: colors.textSoft },
  seccion: { gap: 10 },
  tarjeta: { padding: 12, gap: 3 },
  cabecera: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 5,
  },
  bloque: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  horarioFila: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderRadius: radius.sm,
  },
  horarioHoy: { backgroundColor: colors.brand50 },
  horarioDia: { flexDirection: "row", alignItems: "center", gap: 7 },
  horarioPunto: {
    height: 5,
    width: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
  },
  horarioPuntoHoy: { backgroundColor: colors.brand500 },
  horarioTextoHoy: { fontFamily: fonts.bold, color: colors.brand800 },
  horarioCerrado: { color: colors.textSoft },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.brand50,
    borderWidth: 1,
    borderColor: colors.brand100,
  },
  chipTexto: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.brand700,
  },
  chipVerde: {
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
  },
  chipTextoVerde: { color: colors.successText },
  chipPunto: {
    height: 5,
    width: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.success,
  },
  ubicacionTexto: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.bodySmall,
    color: colors.text,
  },
  ubicacionBoton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 8,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.brand200,
  },
  chipAccion: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.brand200,
  },
  chipAccionTexto: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.brand700,
  },
});
