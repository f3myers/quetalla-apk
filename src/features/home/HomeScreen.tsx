import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  Bell,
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
  ImageBackground,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  getCategoriasPrincipales,
  getCatalogoProductos,
  getCatalogoServicios,
  getEmpleos,
  getEventos,
  getNegocios,
} from "@/services/catalogo";
import BusinessCard from "@/components/business/BusinessCard";
import EventCard from "@/components/business/EventCard";
import EventDetailsModal from "@/components/business/EventDetailsModal";
import InviteBoard from "@/components/business/InviteBoard";
import JobCard from "@/components/business/JobCard";
import JobDetailsModal from "@/components/business/JobDetailsModal";
import ProductCard from "@/components/business/ProductCard";
import SectionHeader from "@/components/ui/SectionHeader";
import ServiceCard from "@/components/business/ServiceCard";
import SideMenu from "@/components/ui/SideMenu";
import { CategoriaIcono, tonoCategoria } from "@/components/ui/CategoryIcon";
import { ErrorState } from "@/components/ui/States";
import { useSesion } from "@/features/auth/SessionProvider";
import { useRemote } from "@/services/useRemote";
import {
  colors,
  fonts,
  fontSize,
  radius,
  text,
  whiteAlpha,
} from "@/theme";

export default function Inicio() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { usuario } = useSesion();

  const [eventoAbierto, setEventoAbierto] = useState<number | null>(null);
  const [empleoAbierto, setEmpleoAbierto] = useState<number | null>(null);
  const [menuAbierto, setMenuAbierto] = useState(false);

  const ubicacion = usuario?.municipio
    ? `${usuario.municipio.nombre}, ${usuario.municipio.provincia.nombre}`
    : "Elige tu municipio";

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
  const productosRemotos = useRemote(
    (signal) => getCatalogoProductos({ limit: 16, signal }),
    [],
  );
  const serviciosRemotos = useRemote(
    (signal) => getCatalogoServicios({ limit: 12, signal }),
    [],
  );
  const eventosRemotos = useRemote((signal) => getEventos(signal), []);
  const empleosRemotos = useRemote((signal) => getEmpleos(signal), []);

  const cercanos = useMemo(() => {
    const lista = negocios.datos ?? [];

    return [...lista].sort(
      (a, b) =>
        Number(b.destacado) - Number(a.destacado) ||
        b.valoracionPromedio - a.valoracionPromedio,
    );
  }, [negocios.datos]);

  const productos = (productosRemotos.datos ?? []).slice(0, 8);
  const servicios = (serviciosRemotos.datos ?? []).slice(0, 8).map(
    (servicio) => ({
      ...servicio,
      descripcion: servicio.descripcion ?? "",
      precio: servicio.precio ?? 0,
      duracionMinutos: servicio.duracionMinutos ?? 0,
      descuento: servicio.descuento ?? undefined,
    }),
  );
  const eventos = (eventosRemotos.datos ?? []).slice(0, 5);
  const empleos = (empleosRemotos.datos ?? []).slice(0, 3);

  return (
    <View style={styles.pantalla}>
      <StatusBar style="light" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 130 }}
        refreshControl={
          <RefreshControl
            refreshing={
              (negocios.cargando && !!negocios.datos) ||
              (productosRemotos.cargando && !!productosRemotos.datos)
            }
            onRefresh={() => {
              negocios.recargar();
              categorias.recargar();
              productosRemotos.recargar();
              serviciosRemotos.recargar();
              eventosRemotos.recargar();
              empleosRemotos.recargar();
            }}
            tintColor={colors.white}
          />
        }
      >
        <ImageBackground
          source={require("../../../assets/images/fondo-panel.jpg")}
          resizeMode="cover"
          style={[styles.hero, { paddingTop: insets.top + 14 }]}
        >
          <LinearGradient
            colors={[
              "rgba(42,21,96,0.94)",
              "rgba(63,35,143,0.66)",
              "rgba(109,40,217,0.28)",
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0.2 }}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
          <LinearGradient
            colors={["rgba(20,10,48,0.38)", "rgba(20,10,48,0)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 0.32 }}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />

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

            <View style={styles.acciones}>
              <Pressable
                onPress={() => router.push("/notificaciones")}
                style={styles.cristal}
                accessibilityRole="button"
                accessibilityLabel="Abrir notificaciones"
              >
                <Bell size={18} color={colors.white} strokeWidth={2.2} />
              </Pressable>

              <Pressable
                onPress={() => setMenuAbierto(true)}
                style={styles.cristal}
                accessibilityRole="button"
                accessibilityLabel="Abrir menú"
              >
                <Menu size={18} color={colors.white} strokeWidth={2.2} />
              </Pressable>
            </View>
          </View>

          <View style={styles.ubicacionFila}>
            <Pressable
              onPress={() => router.push(usuario ? "/perfil" : "/login")}
              style={styles.ubicacion}
              accessibilityRole="button"
              accessibilityLabel={`Ubicación: ${ubicacion}`}
            >
              <MapPin size={13} color={whiteAlpha(0.8)} />
              <Text style={styles.ubicacionTexto}>{ubicacion}</Text>
              <ChevronDown size={13} color={whiteAlpha(0.6)} />
            </Pressable>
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
              <SlidersHorizontal size={17} color={colors.white} strokeWidth={2.4} />
            </View>
          </Pressable>
        </ImageBackground>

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
                {(categorias.datos ?? []).map((categoria) => {
                  const tono = tonoCategoria(categoria.slug);

                  return (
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
                      <View
                        style={[
                          styles.categoriaIcono,
                          {
                            backgroundColor: tono.fondo,
                            borderColor: tono.fondo,
                          },
                        ]}
                      >
                        <CategoriaIcono
                          slug={categoria.slug}
                          size={19}
                          color={tono.color}
                        />
                      </View>
                      <Text style={styles.categoriaNombre} numberOfLines={2}>
                        {categoria.nombre}
                      </Text>
                    </Pressable>
                  );
                })}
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
              {productos.length === 0 ? (
                <Text style={[text.caption, styles.vacio]}>
                  {productosRemotos.cargando
                    ? "Cargando productos…"
                    : "Todavía no hay productos publicados."}
                </Text>
              ) : (
                productos.map((producto) => (
                  <ProductCard
                    key={producto.id}
                    producto={producto}
                    ancho={anchoProducto}
                  />
                ))
              )}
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
              {servicios.length === 0 ? (
                <Text style={[text.caption, styles.vacio]}>
                  {serviciosRemotos.cargando
                    ? "Cargando servicios…"
                    : "Todavía no hay servicios publicados."}
                </Text>
              ) : (
                servicios.map((servicio) => (
                  <ServiceCard
                    key={servicio.id}
                    servicio={servicio}
                    ancho={anchoServicio}
                  />
                ))
              )}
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
              {eventos.length === 0 ? (
                <Text style={[text.caption, styles.vacio]}>
                  {eventosRemotos.cargando
                    ? "Cargando eventos…"
                    : "Todavía no hay eventos próximos."}
                </Text>
              ) : (
                eventos.map((evento, indice) => (
                  <EventCard
                    key={evento.id ?? indice}
                    evento={evento}
                    onPress={() => setEventoAbierto(indice)}
                  />
                ))
              )}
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
              {empleos.length === 0 ? (
                <Text style={[text.caption, styles.vacio]}>
                  {empleosRemotos.cargando
                    ? "Cargando ofertas…"
                    : "Todavía no hay ofertas de empleo."}
                </Text>
              ) : (
                empleos.map((empleo, indice) => (
                  <JobCard
                    key={empleo.id}
                    empleo={empleo}
                    onPress={() => setEmpleoAbierto(indice)}
                  />
                ))
              )}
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

      <SideMenu
        visible={menuAbierto}
        onClose={() => setMenuAbierto(false)}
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
    borderRadius: radius.pill,
    backgroundColor: whiteAlpha(0.06),
  },
  burbujaB: {
    position: "absolute",
    bottom: -70,
    left: -30,
    height: 200,
    width: 200,
    borderRadius: radius.pill,
    backgroundColor: colors.brandGlow,
  },
  marcaFila: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  marca: { flexDirection: "row", alignItems: "center", gap: 10 },
  acciones: { flexDirection: "row", alignItems: "center", gap: 8 },
  logo: {
    height: 44,
    width: 44,
    borderRadius: radius.md,
    backgroundColor: colors.white,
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
    color: colors.white,
  },
  lema: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.wordmark,
    letterSpacing: 1.9,
    color: whiteAlpha(0.55),
  },
  cristal: {
    height: 38,
    width: 38,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: whiteAlpha(0.12),
    borderWidth: 1,
    borderColor: whiteAlpha(0.16),
  },
  ubicacionFila: { flexDirection: "row", marginTop: 28 },
  ubicacion: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 34,
    paddingHorizontal: 11,
    borderRadius: radius.pill,
    backgroundColor: whiteAlpha(0.12),
    borderWidth: 1,
    borderColor: whiteAlpha(0.14),
  },
  ubicacionTexto: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    color: colors.white,
  },
  tituloHero: {
    marginTop: 15,
    fontFamily: fonts.extrabold,
    fontSize: 30,
    lineHeight: 33,
    letterSpacing: -0.9,
    color: colors.white,
    textShadowColor: "rgba(20,12,45,0.35)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 12,
  },
  subtituloHero: {
    marginTop: 10,
    fontFamily: fonts.regular,
    fontSize: 13.5,
    lineHeight: 20,
    color: whiteAlpha(0.72),
    maxWidth: 300,
  },
  buscador: {
    marginTop: 20,
    height: 54,
    borderRadius: radius.field,
    backgroundColor: colors.white,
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
    borderRadius: radius.icon,
    backgroundColor: colors.brand600,
    alignItems: "center",
    justifyContent: "center",
  },
  panel: {
    marginTop: -28,
    borderTopLeftRadius: radius.hero,
    borderTopRightRadius: radius.hero,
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
    borderRadius: radius.lg,
    backgroundColor: colors.white,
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
});
