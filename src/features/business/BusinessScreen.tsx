import { useLocalSearchParams, useRouter } from "expo-router";
import { Briefcase, CalendarDays, Package, Wrench } from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ProductoModal from "@/components/business/ProductoModal";
import { ErrorState } from "@/components/ui/States";
import { useCarrito } from "@/features/cart/CartProvider";
import ResenaModal from "@/features/business/ResenaModal";
import { useRemote } from "@/services/useRemote";
import { estaAbiertoAhora } from "@/lib/schedule";
import { getDetalleNegocio, type ProductoApi } from "@/services/catalogo";
import { esPedible } from "@/types/product";
import { colors, fonts } from "@/theme";
import BusinessHeader from "./BusinessHeader";
import BusinessInfoTab from "./BusinessInfoTab";
import BusinessProductsTab from "./BusinessProductsTab";
import BusinessReviewsTab from "./BusinessReviewsTab";
import BusinessServicesTab from "./BusinessServicesTab";
import BusinessTabs, { type TabFicha } from "./BusinessTabs";
import { Vacio } from "./SectionCard";

export default function NegocioDetalle() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { items: itemsCarrito } = useCarrito();
  const { width } = useWindowDimensions();

  const [productoAbierto, setProductoAbierto] = useState<ProductoApi | null>(null);
  const [resenaAbierta, setResenaAbierta] = useState(false);
  const [tab, setTab] = useState<TabFicha>("info");

  /* Dos columnas en móvil y tres en tablet: no hay vista de escritorio. */
  const columnas = width >= 640 ? 3 : 2;
  const anchoProducto = Math.floor((width - 36 - 10 * (columnas - 1)) / columnas);

  const detalle = useRemote((signal) => getDetalleNegocio(slug, signal), [slug]);
  const negocio = detalle.datos?.negocio;

  if (detalle.cargando && !negocio) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator color={colors.brand600} size="large" />
      </View>
    );
  }

  if (!negocio) {
    return (
      <View style={[styles.centrado, { paddingTop: insets.top }]}>
        <ErrorState
          mensaje={detalle.error ?? "Este negocio no está disponible."}
          onReintentar={detalle.recargar}
        />
        <Pressable onPress={() => router.back()} style={styles.volver}>
          <Text style={styles.volverTexto}>Volver</Text>
        </Pressable>
      </View>
    );
  }

  const datos = detalle.datos;
  const abierto = estaAbiertoAhora(negocio);
  const hayPedibles = datos?.productos.some((p) => esPedible(p.estado)) ?? false;
  /** El checkout de la app es del carrito: solo se ofrece si es de este negocio. */
  const pedidoListo =
    hayPedibles &&
    itemsCarrito.length > 0 &&
    itemsCarrito.every((item) => item.negocioSlug === negocio.slug);

  return (
    <View style={styles.pantalla}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
        stickyHeaderIndices={[1]}
      >
        <BusinessHeader
          negocio={negocio}
          abierto={abierto}
          inset={insets.top}
          alVolver={() =>
            router.canGoBack() ? router.back() : router.replace("/")
          }
        />

        <BusinessTabs
          tab={tab}
          onCambiar={setTab}
          conteos={{
            productos: datos?.productos.length ?? 0,
            servicios: datos?.servicios.length ?? 0,
            resenas: datos?.resenas.length ?? 0,
          }}
        />

        <View style={styles.panel}>
          {tab === "info" ? <BusinessInfoTab negocio={negocio} /> : null}

          {tab === "productos" ? (
            datos && datos.productos.length > 0 ? (
              <BusinessProductsTab
                negocio={negocio}
                productos={datos.productos}
                ancho={anchoProducto}
                pedidoListo={pedidoListo}
                onPedido={() => router.push("/checkout")}
                onProducto={setProductoAbierto}
              />
            ) : (
              <Vacio
                icono={Package}
                titulo="Todavía no hay productos publicados"
                mensaje="Este negocio aún no ha añadido productos a su catálogo."
              />
            )
          ) : null}

          {tab === "servicios" ? (
            datos && datos.servicios.length > 0 ? (
              <BusinessServicesTab servicios={datos.servicios} />
            ) : (
              <Vacio
                icono={Wrench}
                titulo="Todavía no hay servicios publicados"
                mensaje="Cuando el negocio publique sus servicios aparecerán aquí."
              />
            )
          ) : null}

          {tab === "eventos" ? (
            <Vacio
              icono={CalendarDays}
              titulo="Sin eventos próximos"
              mensaje="Este negocio no tiene eventos programados por ahora."
            />
          ) : null}

          {tab === "empleos" ? (
            <Vacio
              icono={Briefcase}
              titulo="Sin ofertas de empleo activas"
              mensaje="Este negocio no está buscando personal en este momento."
            />
          ) : null}

          {tab === "resenas" && datos ? (
            <BusinessReviewsTab
              resumen={datos.resumen}
              resenas={datos.resenas}
              onEscribir={() => setResenaAbierta(true)}
            />
          ) : null}
        </View>
      </ScrollView>

      <ProductoModal
        producto={productoAbierto}
        negocio={negocio}
        onClose={() => setProductoAbierto(null)}
      />

      {resenaAbierta ? (
        <ResenaModal
          slug={negocio.slug}
          negocio={negocio.nombre}
          onClose={() => setResenaAbierta(false)}
          onPublicada={detalle.recargar}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  centrado: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  volver: { padding: 12 },
  volverTexto: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.brand700,
  },
  panel: {
    backgroundColor: colors.background,
    paddingTop: 18,
    paddingHorizontal: 18,
    paddingBottom: 8,
  },
});
