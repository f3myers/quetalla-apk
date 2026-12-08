import { ArrowUpRight, CalendarDays, Compass, Heart, Package } from "lucide-react-native";
import { ChartColumn } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ETIQUETAS_ESTADO_PEDIDO } from "@/types/order";
import type { PedidoDetalle } from "@/types/order";
import { fechaCorta } from "@/lib/fecha";
import { colors, fonts, radius, text } from "@/theme";

type Props = {
  pedidos: PedidoDetalle[];
  totalFavoritos: number;
  onExplorar: () => void;
  onVerEstadisticas: () => void;
};

export default function ActividadResumen({
  pedidos,
  totalFavoritos,
  onExplorar,
  onVerEstadisticas,
}: Props) {
  const enCurso = pedidos.filter(
    (p) => p.estado !== "entregado" && p.estado !== "cancelado",
  );
  const ultimo = [...pedidos].sort((a, b) =>
    b.creadoEn.localeCompare(a.creadoEn),
  )[0];
  const sinActividad = pedidos.length === 0 && totalFavoritos === 0;

  if (sinActividad) {
    return (
      <View style={styles.seccion}>
        <Text style={[text.eyebrow, styles.seccionTitulo]}>TU ACTIVIDAD</Text>
        <View style={styles.carta}>
          <View style={styles.beneficio}>
            <View style={styles.beneficioIcono}>
              <Compass size={16} color={colors.brand700} strokeWidth={2.1} />
            </View>
            <View style={styles.beneficioTexto}>
              <Text style={styles.beneficioTitulo}>Aquí empezará tu actividad</Text>
              <Text style={text.caption}>
                Guarda negocios y sigue tus pedidos desde un solo sitio.
              </Text>
            </View>
          </View>
          <Pressable
            onPress={onExplorar}
            style={styles.botonActivar}
            accessibilityRole="button"
          >
            <Text style={styles.botonActivarTexto}>Explorar negocios</Text>
            <ArrowUpRight size={13} color={colors.brand700} />
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.seccion}>
      <Text style={[text.eyebrow, styles.seccionTitulo]}>TU ACTIVIDAD</Text>
      <View style={styles.datosGrid}>
        <Dato
          etiqueta="Pedidos en curso"
          valor={String(enCurso.length)}
          nota={
            enCurso.length > 0
              ? `${pedidos.length} en total`
              : pedidos.length > 0
                ? "Todos finalizados"
                : "Aún sin pedidos"
          }
        />
        <Dato
          etiqueta="Favoritos"
          valor={String(totalFavoritos)}
          nota={
            totalFavoritos === 0
              ? "Guarda lo que te guste"
              : "Negocios y productos"
          }
        />
        <Dato
          etiqueta="Último pedido"
          valor={ultimo ? fechaCorta(ultimo.creadoEn) : "Todavía no"}
          nota={
            ultimo
              ? ETIQUETAS_ESTADO_PEDIDO[ultimo.estado]
              : "Aquí verás tus compras"
          }
        />
      </View>
      <Pressable
        onPress={onVerEstadisticas}
        style={styles.estadisticasLink}
        accessibilityRole="button"
      >
        <View style={styles.estadisticasLinkIcono}>
          <ChartColumn size={18} color={colors.white} strokeWidth={2.1} />
        </View>
        <View style={styles.estadisticasLinkTexto}>
          <Text style={styles.estadisticasLinkTitulo}>Ver mis estadísticas</Text>
          <Text style={styles.estadisticasLinkDetalle}>
            Gráficos, estimaciones y consejos según tu rol
          </Text>
        </View>
        <ArrowUpRight size={15} color={colors.brand500} style={{ marginLeft: "auto" }} />
      </Pressable>
    </View>
  );
}

function Dato({
  etiqueta,
  valor,
  nota,
}: {
  etiqueta: string;
  valor: string;
  nota?: string;
}) {
  return (
    <View style={styles.dato}>
      <View style={styles.datoTexto}>
        <Text style={styles.datoEtiqueta}>{etiqueta}</Text>
        <Text style={styles.datoValor} numberOfLines={1}>
          {valor}
        </Text>
        {nota ? <Text style={text.caption}>{nota}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  seccion: { gap: 9 },
  seccionTitulo: { color: colors.textSoft, marginLeft: 2 },
  carta: {
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
    gap: 12,
  },
  beneficio: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  beneficioIcono: {
    height: 30,
    width: 30,
    borderRadius: radius.xs,
    backgroundColor: colors.brand50,
    alignItems: "center",
    justifyContent: "center",
  },
  beneficioTexto: { flex: 1, gap: 1 },
  beneficioTitulo: {
    fontFamily: fonts.bold,
    fontSize: 12.5,
    color: colors.text,
  },
  botonActivar: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.brand50,
  },
  botonActivarTexto: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.brand700,
  },
  datosGrid: { gap: 9 },
  dato: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 12,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  datoTexto: { flex: 1, gap: 1 },
  datoEtiqueta: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 0.6,
    color: colors.textSoft,
    textTransform: "uppercase",
  },
  datoValor: {
    fontFamily: fonts.bold,
    fontSize: 13.5,
    color: colors.text,
  },
  estadisticasLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 4,
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: colors.brand50,
    borderWidth: 1,
    borderColor: colors.brand200,
  },
  estadisticasLinkIcono: {
    height: 36,
    width: 36,
    borderRadius: radius.icon,
    backgroundColor: colors.brand700,
    alignItems: "center",
    justifyContent: "center",
  },
  estadisticasLinkTexto: { flex: 1, gap: 1 },
  estadisticasLinkTitulo: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.brand900,
  },
  estadisticasLinkDetalle: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.textMuted,
  },
});
