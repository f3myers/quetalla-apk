import { Image } from "expo-image";
import { useRouter } from "expo-router";
import {
  Info,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
} from "lucide-react-native";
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
import ScreenHeader from "@/components/ui/ScreenHeader";
import { imagenUrl } from "@/config/env";
import { formatearDinero, formatearNumero } from "@/lib/money";
import { colors, fonts, radius, shadows, text } from "@/theme";
import { useCarrito } from "@/features/cart/CartProvider";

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
      <StatusBar style="dark" />

      <ScreenHeader
        titulo="Tu carrito"
        subtitulo={
          unidades > 0
            ? `${unidades} ${unidades === 1 ? "artículo" : "artículos"}`
            : "Vacío"
        }
        accion={
          items.length > 0 ? (
            <Pressable
              onPress={confirmarVaciar}
              hitSlop={8}
              style={styles.botonHeader}
              accessibilityRole="button"
              accessibilityLabel="Vaciar carrito"
            >
              <Trash2 size={17} color={colors.danger} strokeWidth={2.2} />
            </Pressable>
          ) : undefined
        }
      />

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
              {items.map((item) => {
                const imagen = imagenUrl(item.imagen);

                return (
                  <View key={item.slug} style={[styles.item, shadows.card]}>
                    {imagen ? (
                      <Image
                        source={{ uri: imagen }}
                        style={styles.imagen}
                        contentFit="cover"
                      />
                    ) : (
                      <View style={[styles.imagen, styles.imagenVacia]}>
                        <ShoppingCart size={18} color={colors.brand400} />
                      </View>
                    )}

                    <View style={styles.itemCuerpo}>
                      <Text style={[text.card, { fontSize: 14 }]} numberOfLines={2}>
                        {item.nombre}
                      </Text>
                      <Text style={text.caption} numberOfLines={1}>
                        {item.negocio}
                      </Text>

                      <Text style={[text.price, { fontSize: 14.5 }]}>
                        {formatearDinero(item.precio * item.cantidad, item.moneda)}
                      </Text>
                    </View>

                    <View style={styles.controles}>
                      <Pressable
                        onPress={() => quitar(item.slug)}
                        hitSlop={6}
                        style={styles.quitar}
                        accessibilityRole="button"
                        accessibilityLabel={`Quitar ${item.nombre}`}
                      >
                        <Trash2 size={13} color={colors.danger} strokeWidth={2.2} />
                      </Pressable>

                      <View style={styles.stepper}>
                        <Pressable
                          onPress={() =>
                            cambiarCantidad(item.slug, item.cantidad - 1)
                          }
                          style={styles.stepBoton}
                          hitSlop={4}
                          accessibilityRole="button"
                          accessibilityLabel="Quitar una unidad"
                        >
                          <Minus size={12} color={colors.brand700} strokeWidth={3} />
                        </Pressable>

                        <Text style={styles.cantidad}>{item.cantidad}</Text>

                        <Pressable
                          onPress={() =>
                            cambiarCantidad(item.slug, item.cantidad + 1)
                          }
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
              })}
            </View>

            <View style={[styles.resumen, shadows.card]}>
              <View style={styles.resumenFila}>
                <Text style={text.bodySmall}>Artículos</Text>
                <Text style={styles.resumenValor}>{unidades}</Text>
              </View>

              <View style={styles.resumenFila}>
                <Text style={text.bodySmall}>Subtotal</Text>
                <Text style={styles.resumenValor}>
                  {formatearNumero(total)} {moneda}
                </Text>
              </View>

              <View style={styles.separador} />

              <View style={styles.resumenFila}>
                <Text style={text.h3}>Total</Text>
                <Text style={styles.total}>{formatearDinero(total, moneda)}</Text>
              </View>

              <View style={styles.aviso}>
                <Info size={14} color={colors.brand700} />
                <Text style={styles.avisoTexto}>
                  El envío y el impuesto se calculan al confirmar el pedido,
                  según tu municipio y el negocio.
                </Text>
              </View>
            </View>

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
    backgroundColor: colors.dangerSoft,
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
  lista: { gap: 10 },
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
  itemCuerpo: { flex: 1, gap: 3 },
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
  resumen: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.hairline,
    padding: 14,
    gap: 8,
    marginTop: 4,
  },
  resumenFila: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  resumenValor: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    color: colors.text,
  },
  separador: { height: 1, backgroundColor: colors.line, marginVertical: 4 },
  total: {
    fontFamily: fonts.extrabold,
    fontSize: 18,
    letterSpacing: -0.4,
    color: colors.ink,
  },
  aviso: {
    flexDirection: "row",
    gap: 7,
    backgroundColor: colors.brand50,
    borderRadius: radius.md,
    padding: 10,
    marginTop: 4,
  },
  avisoTexto: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: colors.brand800,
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
