import { Image } from "expo-image";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { imagenUrl } from "@/config/env";
import { formatearDinero } from "@/lib/money";
import { colors, fonts, radius, shadows, text } from "@/theme";
import type { ItemCarrito } from "./CartProvider";

/** Línea del carrito: imagen, nombre, negocio, importe y contador. */
export default function CartItemRow({
  item,
  onQuitar,
  onCantidad,
}: {
  item: ItemCarrito;
  onQuitar: () => void;
  onCantidad: (cantidad: number) => void;
}) {
  const imagen = imagenUrl(item.imagen);

  return (
    <View style={[styles.item, shadows.card]}>
      {imagen ? (
        <Image source={{ uri: imagen }} style={styles.imagen} contentFit="cover" />
      ) : (
        <View style={[styles.imagen, styles.imagenVacia]}>
          <ShoppingCart size={18} color={colors.brand400} />
        </View>
      )}

      <View style={styles.cuerpo}>
        <Text style={[text.card, styles.nombre]} numberOfLines={2}>
          {item.nombre}
        </Text>
        <Text style={text.caption} numberOfLines={1}>
          {item.negocio}
        </Text>
        <Text style={[text.price, styles.precio]}>
          {formatearDinero(item.precio * item.cantidad, item.moneda)}
        </Text>
      </View>

      <View style={styles.controles}>
        <Pressable
          onPress={onQuitar}
          hitSlop={6}
          style={styles.quitar}
          accessibilityRole="button"
          accessibilityLabel={`Quitar ${item.nombre}`}
        >
          <Trash2 size={13} color={colors.danger} strokeWidth={2.2} />
        </Pressable>

        <View style={styles.stepper}>
          <Pressable
            onPress={() => onCantidad(item.cantidad - 1)}
            style={styles.stepBoton}
            hitSlop={4}
            accessibilityRole="button"
            accessibilityLabel="Quitar una unidad"
          >
            <Minus size={12} color={colors.brand700} strokeWidth={3} />
          </Pressable>

          <Text style={styles.cantidad}>{item.cantidad}</Text>

          <Pressable
            onPress={() => onCantidad(item.cantidad + 1)}
            style={styles.stepBoton}
            hitSlop={4}
            accessibilityRole="button"
            accessibilityLabel="Añadir una unidad"
          >
            <Plus size={12} color={colors.brand700} strokeWidth={3} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: "row",
    gap: 11,
    padding: 11,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  imagen: {
    height: 62,
    width: 62,
    borderRadius: radius.md,
    backgroundColor: colors.line,
  },
  imagenVacia: { alignItems: "center", justifyContent: "center" },
  cuerpo: { flex: 1, gap: 3 },
  nombre: { fontSize: 14 },
  precio: { fontSize: 14.5 },
  controles: { alignItems: "flex-end", justifyContent: "space-between" },
  quitar: {
    height: 26,
    width: 26,
    borderRadius: radius.pill,
    backgroundColor: colors.dangerSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.brand50,
    borderRadius: radius.pill,
    paddingHorizontal: 5,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: colors.brand100,
  },
  stepBoton: {
    height: 20,
    width: 20,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  cantidad: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.brand800,
    minWidth: 14,
    textAlign: "center",
  },
});
