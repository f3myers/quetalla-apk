import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  Briefcase,
  CalendarDays,
  ChevronDown,
  LayoutGrid,
  MapPin,
  Menu,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Store,
  Wrench,
} from "lucide-react-native";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getCategoriasPrincipales, getNegocios } from "@/api/catalogo";
import BusinessCard from "@/components/BusinessCard";
import EventCard from "@/components/EventCard";
import EventDetailsModal from "@/components/EventDetailsModal";
import InviteBoard from "@/components/InviteBoard";
import JobCard from "@/components/JobCard";
import JobDetailsModal from "@/components/JobDetailsModal";
import ProductCard from "@/components/ProductCard";
import SectionHeader from "@/components/SectionHeader";
import ServiceCard from "@/components/ServiceCard";
import { CategoriaIcono } from "@/components/CategoryIcon";
import { ErrorState } from "@/components/States";
import { EVENTOS } from "@/data/events";
import { empleosMock } from "@/data/jobs";
import { productosMock } from "@/data/products";
import { serviciosMock } from "@/data/services";
import { useRemote } from "@/hooks/useRemote";
import { colors, fonts, radius, text } from "@/theme";

export default function Inicio() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const [eventoAbierto, setEventoAbierto] = useState<number | null>(null);
  const [empleoAbierto, setEmpleoAbierto] = useState<number | null>(null);

  const anchoProducto = Math.min(190, (width - 52) / 2);
  const anchoServicio = Math.min(220, width * 0.56);

  const negocios = useRemote(
    (signal) => getNegocios({ limit: 12, signal }),
    [],
  );
  const categorias = useRemote(
    (signal) => getCategoriasPrincipales(signal),
    [],
  );

  const cercanos = useMemo(() => {
    const lista = negocios.datos ?? [];

    return [...lista].sort(
      (a, b) =>
        Number(b.destacado) - Number(a.destacado) ||
        b.valoracionPromedio - a.valoracionPromedio,
    );
  }, [negocios.datos]);

  const productos = productosMock.slice(0, 8);
  const servicios = serviciosMock.slice(0, 8);
  const eventos = EVENTOS.slice(0, 5);
  const empleos = empleosMock.slice(0, 3);

  return (
    <View style={styles.pantalla}>
      <StatusBar style="light" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 130 }}
        refreshControl={
          <RefreshControl
            refreshing={negocios.cargando && !!negocios.datos}
            onRefresh={() => {
              negocios.recargar();
              categorias.recargar();
            }}
            tintColor="#fff"
          />
        }
      >
        <LinearGradient
          colors={["#2a1560", "#3f238f", "#6d28d9"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.hero, { paddingTop: insets.top + 14 }]}
        >
          <View style={styles.burbujaA} />
          <View style={styles.burbujaB} />

          <View style={styles.marcaFila}>
            <View style={styles.marca}>
              <View style={styles.logo}>
                <Text style={styles.logoTexto}>Q</Text>
              </View>

              <View style={styles.marcaTexto}>
                <Text style={styles.nombreMarca}>QuéTalla</Text>
                <Text style={styles.lema}>DESCUBRE TU CIUDAD</Text>
              </View>
            </View>

            <Pressable
              onPress={() => router.push("/cuenta")}
              style={styles.cristal}
              accessibilityRole="button"
              accessibilityLabel="Abrir menú"
            >
              <Menu size={18} color="#fff" strokeWidth={2.2} />
            </Pressable>
          </View>

          <View style={styles.ubicacionFila}>
            <View style={styles.ubicacion}>
              <MapPin size={13} color="rgba(255,255,255,0.8)" />
              <Text style={styles.ubicacionTexto}>La Habana</Text>
              <ChevronDown size={13} color="rgba(255,255,255,0.6)" />
            </View>
          </View>

          <Text style={styles.tituloHero}>
            Cerca de ti,{"\n"}todo lo que necesitas.
          </Text>

          <Text style={styles.subtituloHero}>
            Negocios, productos y planes de tu ciudad.
          </Text>

          <Pressable
            onPress={() => router.push("/explorar")}
            style={styles.buscador}
            accessibilityRole="button"
            accessibilityLabel="Buscar en tu ciudad"
          >
            <Search size={19} color={colors.textSoft} strokeWidth={2.2} />
            <Text style={styles.buscadorTexto}>Buscar en tu ciudad...</Text>
            <View style={styles.buscadorAccion}>
              <SlidersHorizontal size={17} color="#fff" strokeWidth={2.4} />
            </View>
          </Pressable>
        </LinearGradient>

        <View style={styles.panel}>
          <View style={styles.seccion}>
            <SectionHeader
              title="Explora por categorías"
              accion="Ver todas"
              icon={LayoutGrid}
              onPress={() => router.push("/explorar")}
            />

            {categorias.cargando && !categorias.datos ? (
              <View style={styles.cargandoCategorias}>
                <ActivityIndicator color={colors.brand600} />
              </View>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.carrusel}
              >
                {(categorias.datos ?? []).map((categoria) => (
                  <Pressable
                    key={categoria.slug}
                    onPress={() =>
                      router.push({
                        pathname: "/explorar",
                        params: { tab: "negocio", categoria: categoria.nombre },
                      })
                    }
                    style={({ pressed }) => [
                      styles.categoria,
                      pressed && styles.pulsado,
                    ]}
                    accessibilityRole="button"
                  >
                    <View style={styles.categoriaIcono}>
                      <CategoriaIcono slug={categoria.slug} size={19} />
                    </View>
                    <Text style={styles.categoriaNombre} numberOfLines={2}>
                      {categoria.nombre}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            )}
          </View>

          <View style={styles.seccion}>
            <SectionHeader
              title="Negocios cerca de ti"
              accion="Ver todos"
              icon={Store}
              onPress={() =>
                router.push({ pathname: "/explorar", params: { tab: "negocio" } })
              }
            />

            {negocios.error && !negocios.datos ? (
              <ErrorState
                mensaje={negocios.error}
                onReintentar={negocios.recargar}
              />
            ) : negocios.cargando && !negocios.datos ? (
              <View style={styles.cargandoCategorias}>
                <ActivityIndicator color={colors.brand600} />
              </View>
            ) : cercanos.length === 0 ? (
              <Text style={[text.caption, styles.vacio]}>
                Todavía no hay negocios publicados.
              </Text>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.carrusel}
              >
                {cercanos.map((negocio) => (
                  <BusinessCard
                    key={negocio.slug}
                    negocio={negocio}
                    variante="tile"
                  />
                ))}
              </ScrollView>
            )}
          </View>

          <View style={styles.seccion}>
            <SectionHeader
              title="Para llevar hoy"
              accion="Ver todos"
              icon={ShoppingBag}
              onPress={() =>
                router.push({
                  pathname: "/explorar",
                  params: { tab: "producto" },
                })
              }
            />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.carrusel}
            >
              {productos.map((producto) => (
                <ProductCard
                  key={producto.id}
                  producto={{
                    slug: producto.slug,
                    nombre: producto.nombre,
                    descripcion: producto.descripcion,
                    precio: producto.precio,
                    moneda: producto.moneda,
                    imagen: producto.imagen,
                    categoria: producto.categoria,
                    negocio: producto.negocio,
                    negocioSlug: producto.negocioSlug,
                    estado: producto.estado,
                    destacado: producto.destacado,
                  }}
                  ancho={anchoProducto}
                />
              ))}
            </ScrollView>
          </View>

          <InviteBoard />

          <View style={styles.seccion}>
            <SectionHeader
              title="Servicios cerca de ti"
              accion="Ver todos"
              icon={Wrench}
              onPress={() =>
                router.push({
                  pathname: "/explorar",
                  params: { tab: "servicio" },
                })
              }
            />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.carrusel}
            >
              {servicios.map((servicio) => (
                <ServiceCard
                  key={servicio.id}
                  servicio={servicio}
                  ancho={anchoServicio}
                />
              ))}
            </ScrollView>
          </View>

          <View style={styles.seccion}>
            <SectionHeader
              title="Qué hacer esta semana"
              accion="Ver todos"
              icon={CalendarDays}
              onPress={() =>
                router.push({
                  pathname: "/explorar",
                  params: { tab: "evento" },
                })
              }
            />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.carrusel}
            >
              {eventos.map((evento, indice) => (
                <EventCard
                  key={evento.id ?? indice}
                  evento={evento}
                  onPress={() => setEventoAbierto(indice)}
                />
              ))}
            </ScrollView>
          </View>

          <View style={[styles.seccion, styles.ultimaSeccion]}>
            <SectionHeader
              title="Empleos cerca de ti"
              accion="Ver todos"
              icon={Briefcase}
              onPress={() =>
                router.push({
                  pathname: "/explorar",
                  params: { tab: "empleo" },
                })
              }
            />

            <View style={styles.listaVertical}>
              {empleos.map((empleo, indice) => (
                <JobCard
                  key={empleo.id}
                  empleo={empleo}
                  onPress={() => setEmpleoAbierto(indice)}
                />
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      <EventDetailsModal
        evento={eventoAbierto === null ? null : (eventos[eventoAbierto] ?? null)}
        onClose={() => setEventoAbierto(null)}
      />

      <JobDetailsModal
        empleo={empleoAbierto === null ? null : (empleos[empleoAbierto] ?? null)}
        onClose={() => setEmpleoAbierto(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  hero: {
    paddingHorizontal: 20,
    paddingBottom: 54,
    overflow: "hidden",
  },
  burbujaA: {
    position: "absolute",
    top: -40,
    right: -40,
    height: 180,
    width: 180,
    borderRadius: 90,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  burbujaB: {
    position: "absolute",
    bottom: -70,
    left: -30,
    height: 200,
    width: 200,
    borderRadius: 100,
    backgroundColor: "rgba(196,181,253,0.10)",
  },
  marcaFila: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  marca: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: {
    height: 44,
    width: 44,
    borderRadius: 14,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  logoTexto: {
    fontFamily: fonts.extrabold,
    fontSize: 22,
    lineHeight: 26,
    color: colors.brand700,
  },
  marcaTexto: { gap: 3 },
  nombreMarca: {
    fontFamily: fonts.extrabold,
    fontSize: 21,
    lineHeight: 24,
    letterSpacing: -0.6,
    color: "#fff",
  },
  lema: {
    fontFamily: fonts.semibold,
    fontSize: 8,
    letterSpacing: 1.9,
    color: "rgba(255,255,255,0.55)",
  },
  cristal: {
    height: 38,
    width: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.12)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.16)",
  },
  ubicacionFila: { flexDirection: "row", marginTop: 28 },
  ubicacion: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 34,
    paddingHorizontal: 11,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
  },
  ubicacionTexto: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    color: "#fff",
  },
  tituloHero: {
    marginTop: 15,
    fontFamily: fonts.extrabold,
    fontSize: 30,
    lineHeight: 33,
    letterSpacing: -0.9,
    color: "#fff",
  },
  subtituloHero: {
    marginTop: 10,
    fontFamily: fonts.regular,
    fontSize: 13.5,
    lineHeight: 20,
    color: "rgba(255,255,255,0.72)",
    maxWidth: 300,
  },
  buscador: {
    marginTop: 20,
    height: 54,
    borderRadius: 17,
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingLeft: 15,
    paddingRight: 6,
  },
  buscadorTexto: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.textSoft,
  },
  buscadorAccion: {
    height: 42,
    width: 42,
    borderRadius: 12,
    backgroundColor: colors.brand600,
    alignItems: "center",
    justifyContent: "center",
  },
  panel: {
    marginTop: -28,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    backgroundColor: colors.background,
    paddingTop: 24,
    paddingBottom: 12,
    gap: 26,
  },
  seccion: { gap: 0, paddingHorizontal: 20 },
  ultimaSeccion: { paddingBottom: 8 },
  carrusel: { gap: 12, paddingRight: 20 },
  cargandoCategorias: { paddingVertical: 26, alignItems: "center" },
  vacio: { paddingVertical: 18 },
  categoria: { width: 76, alignItems: "center", gap: 6 },
  categoriaIcono: {
    height: 56,
    width: 56,
    borderRadius: 18,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: colors.brand100,
    alignItems: "center",
    justifyContent: "center",
  },
  categoriaNombre: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    lineHeight: 14,
    textAlign: "center",
    color: colors.text,
  },
  pulsado: { opacity: 0.75 },
  listaVertical: { gap: 10 },
  iconoSeccion: {
    height: 30,
    width: 30,
    borderRadius: 10,
    backgroundColor: colors.brand100,
    alignItems: "center",
    justifyContent: "center",
  },
});
