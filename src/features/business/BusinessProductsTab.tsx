import { ShoppingBag } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import ProductCard from "@/components/business/ProductCard";
import type { ProductoApi } from "@/services/catalogo";
import { colors, fonts, fontSize, radius, text } from "@/theme";
import type { Negocio } from "@/types/business";

/** Pestaña Productos: cabecera con recuento y cuadrícula de tarjetas. */
export default function BusinessProductsTab({
  negocio,
  productos,
  ancho,
  pedidoListo,
  onPedido,
  onProducto,
}: {
  negocio: Negocio;
  productos: ProductoApi[];
  ancho: number;
  pedidoListo: boolean;
  onPedido: () => void;
  onProducto: (producto: ProductoApi) => void;
}) {
  return (
    <View style={styles.seccion}>
      <View style={styles.cabecera}>
        <View style={styles.cabeceraTexto}>
          <Text style={text.h2}>
            {productos.length}{" "}
            {productos.length === 1 ? "producto" : "productos"}
          </Text>
          <Text style={text.caption}>
            Los productos por encargo se recogen en el negocio; los de vitrina
            solo se muestran.
          </Text>
        </View>

        {pedidoListo ? (
          <Pressable
            onPress={onPedido}
            style={styles.cta}
            accessibilityRole="button"
          >
            <ShoppingBag size={14} color={colors.white} />
            <Text style={styles.ctaTexto}>Hacer pedido</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.grid}>
        {productos.map((producto) => (
          <ProductCard
            key={producto.id}
            producto={{
              slug: producto.id,
              nombre: producto.nombre,
              descripcion: producto.descripcion,
              precio: producto.precio,
              descuento: producto.descuento,
              moneda: producto.moneda,
              imagen: producto.imagen,
              categoria: producto.categoria,
              negocio: negocio.nombre,
              negocioSlug: negocio.slug,
              estado: producto.estado,
            }}
            ancho={ancho}
            onPress={() => onProducto(producto)}
            mostrarNegocio={false}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  seccion: { gap: 10 },
  cabecera: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  cabeceraTexto: { flex: 1, gap: 2 },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    height: 34,
    paddingHorizontal: 12,
    borderRadius: radius.md,
    backgroundColor: colors.brand600,
  },
  ctaTexto: {
    fontFamily: fonts.bold,
    fontSize: fontSize.label,
    color: colors.white,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
});
