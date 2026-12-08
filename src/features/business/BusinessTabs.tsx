import {
  Briefcase,
  CalendarDays,
  Info,
  MessageSquare,
  Package,
  Wrench,
  type LucideIcon,
} from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { colors, fonts, fontSize, radius, whiteAlpha } from "@/theme";

export type TabFicha =
  | "info"
  | "productos"
  | "servicios"
  | "eventos"
  | "empleos"
  | "resenas";

/** Mismas pestañas que la ficha de la web, con su icono. */
const TABS: { clave: TabFicha; etiqueta: string; Icono: LucideIcon }[] = [
  { clave: "info", etiqueta: "Info", Icono: Info },
  { clave: "productos", etiqueta: "Productos", Icono: Package },
  { clave: "servicios", etiqueta: "Servicios", Icono: Wrench },
  { clave: "eventos", etiqueta: "Eventos", Icono: CalendarDays },
  { clave: "empleos", etiqueta: "Empleos", Icono: Briefcase },
  { clave: "resenas", etiqueta: "Reseñas", Icono: MessageSquare },
];

export default function BusinessTabs({
  tab,
  conteos,
  onCambiar,
}: {
  tab: TabFicha;
  conteos: { productos: number; servicios: number; resenas: number };
  onCambiar: (tab: TabFicha) => void;
}) {
  return (
    <View style={styles.tabs}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.contenido}
      >
        {TABS.map(({ clave, etiqueta, Icono }) => {
          const activo = tab === clave;
          const cuenta =
            clave === "productos" || clave === "servicios" || clave === "resenas"
              ? conteos[clave]
              : 0;

          return (
            <Pressable
              key={clave}
              onPress={() => onCambiar(clave)}
              style={[styles.tab, activo && styles.tabActivo]}
              accessibilityRole="tab"
              accessibilityState={{ selected: activo }}
              accessibilityLabel={etiqueta}
            >
              <Icono
                size={13}
                strokeWidth={2.4}
                color={activo ? colors.white : colors.textMuted}
              />
              <Text style={[styles.texto, activo && styles.textoActivo]}>
                {etiqueta}
              </Text>

              {cuenta > 0 ? (
                <View style={[styles.cuenta, activo && styles.cuentaActiva]}>
                  <Text style={[styles.cuentaTexto, activo && styles.cuentaTextoActivo]}>
                    {cuenta}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: {
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.hairline,
    paddingVertical: 8,
  },
  contenido: {
    paddingHorizontal: 14,
    gap: 6,
    alignItems: "center",
  },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    height: 32,
    paddingHorizontal: 11,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  tabActivo: {
    backgroundColor: colors.brand600,
    borderColor: colors.brand600,
  },
  texto: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.label,
    color: colors.textMuted,
  },
  textoActivo: { fontFamily: fonts.bold, color: colors.white },
  cuenta: {
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  cuentaActiva: { backgroundColor: whiteAlpha(0.22) },
  cuentaTexto: {
    fontFamily: fonts.bold,
    fontSize: 9,
    color: colors.textMuted,
  },
  cuentaTextoActivo: { color: colors.white },
});
