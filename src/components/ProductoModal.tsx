import { Image } from "expo-image";
import { Check, Plus, ShoppingBag, X } from "lucide-react-native";
import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { ProductoApi } from "@/api/catalogo";
import { imagenUrl } from "@/config/env";
import { carritoDesdeProducto } from "@/lib/carrito";
import { formatearDinero, precioConDescuento } from "@/lib/money";
import {
  esPedible,
  etiquetaEstadoProducto,
} from "@/types/product";
import { colors, fonts, radius, text } from "@/theme";
import { useCarrito } from "@/store/cart";
import type { Negocio } from "@/types/business";

/** Detalle de producto, equivalente al modal de la ficha web. */
export default function ProductoModal({
  producto,
  negocio,
  onClose,
}: {
  producto: ProductoApi | null;
  negocio: Negocio;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { agregar, cantidadDe } = useCarrito();
  const [anadido, setAnadido] = useState(false);

  if (!producto) return null;

  const imagen = imagenUrl(producto.imagen);
  const precio = precioConDescuento(producto.precio, producto.descuento);
  const conOferta = precio < producto.precio;
  const pedible = esPedible(producto.estado);
  const enCarrito = cantidadDe(producto.id);

  const sumar = () => {
    if (!pedible) return;

    agregar(carritoDesdeProducto(producto, negocio, precio));
    setAnadido(true);
    setTimeout(() => setAnadido(false), 1400);
  };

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
            <View style={styles.cabeceraTexto}>
              <Text style={[text.eyebrow, { color: colors.brand600 }]} numberOfLines={1}>
                {producto.categoria}
              </Text>
              <Text style={[text.h2, { fontSize: 17 }]} numberOfLines={2}>
                {producto.nombre}
              </Text>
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
            {imagen ? (
              <Image
                source={{ uri: imagen }}
                style={styles.imagen}
                contentFit="cover"
              />
            ) : (
              <View style={[styles.imagen, styles.imagenVacia]}>
                <ShoppingBag size={34} color={colors.brand400} strokeWidth={1.6} />
              </View>
            )}

            <View style={styles.estadoFila}>
              <View
                style={[
                  styles.estado,
                  pedible ? styles.estadoOk : styles.estadoGris,
                ]}
              >
                <Text
                  style={[
                    text.eyebrow,
                    { color: pedible ? colors.successText : colors.textMuted },
                  ]}
                >
                  {etiquetaEstadoProducto(producto.estado)}
                </Text>
              </View>

              <Text style={text.caption} numberOfLines={1}>
                {negocio.nombre}
              </Text>
            </View>

            <View style={styles.precioFila}>
              <Text style={[text.price, { fontSize: 22 }]}>
                {formatearDinero(precio, producto.moneda)}
              </Text>

              {conOferta ? (
                <>
                  <Text style={styles.precioAntes}>
                    {formatearDinero(producto.precio, producto.moneda)}
                  </Text>
                  <View style={styles.oferta}>
                    <Text style={styles.ofertaTexto}>
                      -{Math.round(producto.descuento ?? 0)}%
                    </Text>
                  </View>
                </>
              ) : null}
            </View>

            <View style={styles.seccion}>
              <Text style={[text.eyebrow, { color: colors.textSoft }]}>
                Descripción
              </Text>
              <Text style={text.body}>
                {producto.descripcion ||
                  "Este producto no tiene una descripción detallada."}
              </Text>
            </View>

            {producto.estado === "encargo" ? (
              <Text style={[text.caption, styles.aviso]}>
                Se prepara al pedirlo: solo recogida en el negocio.
              </Text>
            ) : null}
          </ScrollView>

          {pedible ? (
            <Pressable
              onPress={sumar}
              style={[styles.boton, anadido && styles.botonHecho]}
              accessibilityRole="button"
              accessibilityLabel={`Añadir ${producto.nombre} al carrito`}
            >
              {anadido ? (
                <Check size={16} color="#fff" strokeWidth={3} />
              ) : (
                <Plus size={16} color="#fff" strokeWidth={3} />
              )}

              <Text style={styles.botonTexto}>
                {anadido ? "Añadido al carrito" : "Añadir al carrito"}
              </Text>

              {enCarrito > 0 && !anadido ? (
                <View style={styles.contador}>
                  <Text style={styles.contadorTexto}>
                    {enCarrito > 9 ? "9+" : enCarrito}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          ) : (
            <View style={styles.botonDeshabilitado}>
              <Text style={styles.botonDeshabilitadoTexto}>
                {producto.estado === "vitrina"
                  ? "Solo disponible en tienda"
                  : "Agotado por ahora"}
              </Text>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  velo: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(15,23,42,0.55)" },
  fondo: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  hoja: {
    maxHeight: "90%",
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
    alignItems: "flex-start",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  cabeceraTexto: { flex: 1, gap: 3 },
  cerrar: {
    height: 30,
    width: 30,
    borderRadius: 15,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  contenido: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 16, gap: 14 },
  imagen: {
    height: 190,
    width: "100%",
    borderRadius: radius.lg,
    backgroundColor: colors.line,
  },
  imagenVacia: { alignItems: "center", justifyContent: "center", backgroundColor: colors.brand50 },
  estadoFila: { flexDirection: "row", alignItems: "center", gap: 8 },
  estado: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  estadoOk: { backgroundColor: colors.successSoft, borderColor: "#d1fae5" },
  estadoGris: { backgroundColor: colors.line, borderColor: colors.border },
  precioFila: { flexDirection: "row", alignItems: "baseline", flexWrap: "wrap", gap: 8 },
  precioAntes: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.textSoft,
    textDecorationLine: "line-through",
  },
  oferta: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.brand600,
  },
  ofertaTexto: { fontFamily: fonts.bold, fontSize: 10, color: "#fff" },
  seccion: { gap: 6 },
  aviso: {
    padding: 10,
    borderRadius: radius.md,
    backgroundColor: colors.brand50,
    color: colors.brand800,
  },
  boton: {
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
  botonHecho: { backgroundColor: colors.success },
  botonTexto: { fontFamily: fonts.bold, fontSize: 13, color: "#fff" },
  contador: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 4,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.24)",
    alignItems: "center",
    justifyContent: "center",
  },
  contadorTexto: { fontFamily: fonts.bold, fontSize: 10, color: "#fff" },
  botonDeshabilitado: {
    marginHorizontal: 16,
    marginTop: 10,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  botonDeshabilitadoTexto: {
    fontFamily: fonts.bold,
    fontSize: 12.5,
    color: colors.textMuted,
  },
});
