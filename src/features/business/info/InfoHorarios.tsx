import { Clock3 } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import { TarjetaInfo } from "@/features/business/info/TarjetaInfo";
import { diaSemanaDe, formatearHora12 } from "@/lib/schedule";
import { colors, fonts, radius, text } from "@/theme";
import type { DiaSemana, HorarioNegocio } from "@/types/business";

/** Orden fijo de la semana para pintar los horarios. */
const DIAS: { key: DiaSemana; label: string }[] = [
  { key: "lunes", label: "Lunes" },
  { key: "martes", label: "Martes" },
  { key: "miercoles", label: "Miércoles" },
  { key: "jueves", label: "Jueves" },
  { key: "viernes", label: "Viernes" },
  { key: "sabado", label: "Sábado" },
  { key: "domingo", label: "Domingo" },
];

/**
 * Bloque de horarios en su propia tarjeta.
 * Marca el día de hoy y muestra «Cerrado» cuando falta el horario.
 */
export function InfoHorarios({ horarios }: { horarios: HorarioNegocio[] }) {
  const hoy = diaSemanaDe();

  return (
    <TarjetaInfo titulo="Horarios" icono={Clock3}>
      {DIAS.map(({ key, label }) => {
        const horario = horarios.find((item) => item.dia === key);
        const esHoy = hoy === key;

        return (
          <View
            key={key}
            style={[styles.fila, esHoy && styles.filaHoy]}
          >
            <View style={styles.dia}>
              <View style={[styles.punto, esHoy && styles.puntoHoy]} />
              <Text style={[text.caption, esHoy && styles.textoHoy]}>
                {label}
              </Text>
            </View>

            <Text
              style={[
                text.caption,
                !horario && styles.cerrado,
                esHoy && horario && styles.textoHoy,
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
    </TarjetaInfo>
  );
}

const styles = StyleSheet.create({
  fila: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderRadius: radius.sm,
  },
  filaHoy: { backgroundColor: colors.brand50 },
  dia: { flexDirection: "row", alignItems: "center", gap: 7 },
  punto: {
    height: 5,
    width: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
  },
  puntoHoy: { backgroundColor: colors.brand500 },
  textoHoy: { fontFamily: fonts.bold, color: colors.brand800 },
  cerrado: { color: colors.textSoft },
});
