import { useRouter } from "expo-router";
import { ShoppingCart, Trash2 } from "lucide-react-native";
import { StatusBar } from "expo-status-bar";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatearDinero } from "@/lib/money";
import { colors, fonts, radius, text, whiteAlpha } from "@/theme";
import HeroCabecera from "@/components/ui/HeroCabecera";
import CartItemRow from "./CartItemRow";
import CartSummary from "./CartSummary";
import { useCarrito } from "./CartProvider";

/** Carrito: cabecera con foto (fondo2), líneas, resumen y acciones. */
export default function Carrito() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { items, unidades, total, cambiarCantidad, quitar, vaciar } =
    useCarrito();

  const moneda = items[0]?.moneda ?? "CUP";

  const confirmarVaciar = () => {
    if (items.length === 0) return;

    Alert.alert("Vaciar carrito", "Se quitarán todos los productos.", [
      { text: "Cancelar", style: "cancel" },
      { text: "Vaciar", style: "destructive", onPress: vaciar },
    ]);
  };

  return (
    <View style={styles.pantalla}>
      <StatusBar style="light" />

      <HeroCabecera
        foto="fondo2"
        volver
        titulo="Tu carrito"
        subtitulo={
          unidades > 0
            ? `${unidades} ${unidades === 1 ? "artículo" : "artículos"} · ${formatearDinero(total, moneda)}`
            : "Vacío"
        }
        accion={
          items.length > 0 ? (
            <Pressable
              onPress={confirmarVaciar}
              hitSlop={8}
              style={({ pressed }) => [styles.botonHeader, pressed && styles.pulsado]}
              accessibilityRole="button"
              accessibilityLabel="Vaciar carrito"
            >
              <Trash2 size={17} color={colors.white} strokeWidth={2.2} />
            </Pressable>
          ) : undefined
        }
      />

      <View style={styles.panel}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.contenido,
            { paddingBottom: insets.bottom + 28 },
          ]}
        >
          {items.length === 0 ? (
            <View style={styles.vacio}>
              <View style={styles.vacioIcono}>
                <ShoppingCart size={26} color={colors.textSoft} strokeWidth={1.6} />
              </View>

              <Text style={[text.h2, styles.vacioTitulo]}>Tu carrito está vacío</Text>
              <Text style={[text.caption, styles.vacioTexto]}>
                Añade productos desde el inicio o desde la ficha de un negocio.
              </Text>

              <Pressable
                onPress={() => router.replace("/explorar")}
                style={styles.botonPrimario}
                accessibilityRole="button"
              >
                <Text style={styles.botonPrimarioTexto}>Explorar productos</Text>
              </Pressable>
            </View>
          ) : (
            <>
              <View style={styles.lista}>
                {items.map((item) => (
                  <CartItemRow
                    key={item.slug}
                    item={item}
                    onQuitar={() => quitar(item.slug)}
                    onCantidad={(cantidad) =>
                      cambiarCantidad(item.slug, cantidad)
                    }
                  />
                ))}
              </View>

              <CartSummary unidades={unidades} total={total} moneda={moneda} />

              <Pressable
                onPress={() => router.push("/checkout")}
                style={styles.botonPrimario}
                accessibilityRole="button"
              >
                <Text style={styles.botonPrimarioTexto}>
                  Continuar con el pedido
                </Text>
              </Pressable>

              <Pressable
                onPress={() => router.replace("/explorar")}
                style={styles.botonSecundario}
                accessibilityRole="button"
              >
                <Text style={styles.botonSecundarioTexto}>Seguir comprando</Text>
              </Pressable>
            </>
          )}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  botonHeader: {
    height: 38,
    width: 38,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: whiteAlpha(0.16),
    borderWidth: 1,
    borderColor: whiteAlpha(0.2),
  },
  pulsado: { opacity: 0.75 },
  panel: {
    flex: 1,
    marginTop: -22,
    borderTopLeftRadius: radius.panel,
    borderTopRightRadius: radius.panel,
    backgroundColor: colors.background,
  },
  contenido: { padding: 16, gap: 14 },
  vacio: { alignItems: "center", paddingVertical: 60, paddingHorizontal: 20 },
  vacioIcono: {
    height: 64,
    width: 64,
    borderRadius: radius.pill,
    backgroundColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  vacioTitulo: { marginTop: 16, textAlign: "center" },
  vacioTexto: { marginTop: 6, textAlign: "center", maxWidth: 280 },
  lista: { gap: 10 },
  botonPrimario: {
    marginTop: 18,
    height: 46,
    paddingHorizontal: 22,
    borderRadius: radius.md,
    backgroundColor: colors.brand600,
    alignItems: "center",
    justifyContent: "center",
  },
  botonPrimarioTexto: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.white,
  },
  botonSecundario: {
    height: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.brand200,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  botonSecundarioTexto: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.brand700,
  },
});
