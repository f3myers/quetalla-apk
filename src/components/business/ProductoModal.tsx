import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import { Check, Plus, ShoppingBag } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { ProductoApi } from "@/services/catalogo";
import { imagenUrl } from "@/config/env";
import { Sheet, SheetButton, SheetHeader, SheetSection } from "@/components/ui/Sheet";
import { carritoDesdeProducto } from "@/lib/carrito";
import { formatearDinero, precioConDescuento } from "@/lib/money";
import { esPedible, etiquetaEstadoProducto } from "@/types/product";
import { colors, fonts, radius, text } from "@/theme";
import { useCarrito } from "@/features/cart/CartProvider";
import type { Negocio } from "@/types/business";

/** Detalle de producto, equivalente al modal de la ficha web. */
export default function ProductoModal({
  producto,
  negocio,
  onClose,
}: {
  producto: ProductoApi | null;
  /** Basta con el nombre y el slug: también se abre desde Explorar. */
  negocio: Pick<Negocio, "nombre" | "slug">;
  onClose: () => void;
}) {
  const { agregar, cantidadDe } = useCarrito();
  const [anadido, setAnadido] = useState(false);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (temporizador.current) clearTimeout(temporizador.current);
    },
    [],
  );

  if (!producto) return null;

  const imagen = imagenUrl(producto.imagen);
  const precio = precioConDescuento(producto.precio, producto.descuento);
  const conOferta = precio < producto.precio;
  const pedible = esPedible(producto.estado);
  const enCarrito = cantidadDe(producto.id);

  const sumar = () => {
    if (!pedible) return;

    agregar(carritoDesdeProducto(producto, negocio, precio));
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    setAnadido(true);
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setAnadido(false), 1400);
  };

  return (
    <Sheet
      onClose={onClose}
      header={
        <SheetHeader
          icon={<ShoppingBag size={17} color={colors.white} strokeWidth={2.2} />}
          eyebrow={producto.categoria}
          title={producto.nombre}
          onClose={onClose}
        />
      }
      footer={
        pedible ? (
          <SheetButton
            label={
              anadido
                ? "Añadido al carrito"
                : enCarrito > 0
                  ? `Añadir al carrito (${enCarrito})`
                  : "Añadir al carrito"
            }
            tone={anadido ? "success" : "primary"}
            icon={
              anadido ? (
                <Check size={16} color={colors.white} strokeWidth={3} />
              ) : (
                <Plus size={16} color={colors.white} strokeWidth={3} />
              )
            }
            onPress={sumar}
          />
        ) : (
          <SheetButton
            label={
              producto.estado === "vitrina"
                ? "Solo disponible en tienda"
                : "Agotado por ahora"
            }
            disabled
            onPress={() => undefined}
          />
        )
      }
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
        <View style={[styles.estado, pedible ? styles.estadoOk : styles.estadoGris]}>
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

      <SheetSection title="Descripción">
        <Text style={text.body}>
          {producto.descripcion ||
            "Este producto no tiene una descripción detallada."}
        </Text>
      </SheetSection>

      {producto.estado === "encargo" ? (
        <Text style={[text.caption, styles.aviso]}>
          Se prepara al pedirlo: solo recogida en el negocio.
        </Text>
      ) : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  imagen: {
    height: 190,
    width: "100%",
    borderRadius: radius.lg,
    backgroundColor: colors.line,
  },
  imagenVacia: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.brand50,
  },
  estadoFila: { flexDirection: "row", alignItems: "center", gap: 8 },
  estado: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  estadoOk: { backgroundColor: colors.successSoft, borderColor: colors.successBorder },
  estadoGris: { backgroundColor: colors.line, borderColor: colors.border },
  precioFila: {
    flexDirection: "row",
    alignItems: "baseline",
    flexWrap: "wrap",
    gap: 8,
  },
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
  ofertaTexto: { fontFamily: fonts.bold, fontSize: 10, color: colors.white },
  aviso: {
    padding: 10,
    borderRadius: radius.md,
    backgroundColor: colors.brand50,
    color: colors.brand800,
  },
});
