import { Clock } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import { formatearNumero } from "@/lib/money";
import type { ServicioApi } from "@/services/catalogo";
import { colors, fonts, fontSize, radius, text } from "@/theme";
import { Seccion } from "./SectionCard";

/** Pestaña Servicios: precio, duración y descripción de cada servicio. */
export default function BusinessServicesTab({
  servicios,
}: {
  servicios: ServicioApi[];
}) {
  return (
    <Seccion
      titulo="Servicios"
      subtitulo={`${servicios.length} ${
        servicios.length === 1 ? "servicio" : "servicios"
      }`}
    >
      {servicios.map((servicio, indice) => (
        <View
          key={servicio.id}
          style={[styles.fila, indice === servicios.length - 1 && styles.sinBorde]}
        >
          <View style={styles.icono}>
            <Clock size={14} color={colors.brand600} />
          </View>

          <View style={styles.texto}>
            <Text style={styles.nombre} numberOfLines={2}>
              {servicio.nombre}
            </Text>
            {servicio.descripcion ? (
              <Text style={text.caption} numberOfLines={2}>
                {servicio.descripcion}
              </Text>
            ) : null}
            {servicio.duracionMinutos ? (
              <Text style={styles.duracion}>{servicio.duracionMinutos} min</Text>
            ) : null}
          </View>

          <Text style={styles.precio}>
            {servicio.precio === null
              ? "A convenir"
              : formatearNumero(servicio.precio)}{" "}
            {servicio.precio !== null ? (
              <Text style={styles.moneda}>{servicio.moneda}</Text>
            ) : null}
          </Text>
        </View>
      ))}
    </Seccion>
  );
}

const styles = StyleSheet.create({
  fila: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    padding: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  sinBorde: { borderBottomWidth: 0 },
  icono: {
    height: 32,
    width: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.brand50,
    alignItems: "center",
    justifyContent: "center",
  },
  texto: { flex: 1, gap: 2 },
  nombre: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.text,
  },
  duracion: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.label,
    color: colors.brand700,
  },
  precio: {
    fontFamily: fonts.extrabold,
    fontSize: 14,
    color: colors.text,
  },
  moneda: { fontSize: fontSize.label, color: colors.textSoft },
});
