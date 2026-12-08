import { X } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, radius, text } from "@/theme";

export type OrdenExplorar = "az" | "destacados" | "recientes" | "antiguos";

const ORDENES: { valor: OrdenExplorar; label: string }[] = [
  { valor: "az", label: "A-Z" },
  { valor: "destacados", label: "Destacados" },
  { valor: "recientes", label: "Recientes" },
  { valor: "antiguos", label: "Antiguos" },
];

/**
 * Barra de resultados: recuento, orden y etiqueta de la categoría activa.
 * Todas las pestañas traen fecha, así que las cuatro órdenes están siempre.
 */
export default function ExploreToolbar({
  total,
  orden,
  onOrden,
  categoria,
  onQuitarCategoria,
}: {
  total: number;
  orden: OrdenExplorar;
  onOrden: (orden: OrdenExplorar) => void;
  categoria: string | null;
  onQuitarCategoria: () => void;
}) {
  return (
    <View style={styles.contenedor}>
      <View style={styles.fila}>
        <Text style={[text.eyebrow, styles.resultados]}>
          {total} {total === 1 ? "resultado" : "resultados"}
        </Text>

        <View style={styles.ordenes}>
          {ORDENES.map((opcion) => {
            const activo = orden === opcion.valor;

            return (
              <Pressable
                key={opcion.valor}
                onPress={() => onOrden(opcion.valor)}
                style={[styles.orden, activo && styles.ordenActivo]}
                accessibilityRole="button"
                accessibilityState={{ selected: activo }}
                accessibilityLabel={`Ordenar: ${opcion.label}`}
              >
                <Text style={[styles.ordenTexto, activo && styles.ordenTextoActivo]}>
                  {opcion.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {categoria ? (
        <Pressable
          onPress={onQuitarCategoria}
          style={styles.categoria}
          accessibilityRole="button"
          accessibilityLabel={`Quitar el filtro de ${categoria}`}
        >
          <Text style={styles.categoriaTexto}>{categoria}</Text>
          <X size={11} color={colors.brand700} strokeWidth={3} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { gap: 12, marginBottom: 12 },
  fila: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  resultados: { color: colors.textMuted },
  ordenes: { flexDirection: "row", flexWrap: "wrap", gap: 6, justifyContent: "flex-end" },
  orden: {
    height: 28,
    paddingHorizontal: 10,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  ordenActivo: {
    borderColor: colors.brand200,
    backgroundColor: colors.brand50,
  },
  ordenTexto: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.textMuted,
  },
  ordenTextoActivo: { color: colors.brand700 },
  categoria: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    height: 27,
    paddingHorizontal: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.brand50,
    borderWidth: 1,
    borderColor: colors.brand200,
  },
  categoriaTexto: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.brand700,
  },
});
