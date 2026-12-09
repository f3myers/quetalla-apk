import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Briefcase, CalendarDays, ShoppingBag, Store, Wrench } from "lucide-react-native";
import { useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import BusinessCard from "@/components/business/BusinessCard";
import EventCard from "@/components/business/EventCard";
import EventDetailsModal from "@/components/business/EventDetailsModal";
import JobCard from "@/components/business/JobCard";
import JobDetailsModal from "@/components/business/JobDetailsModal";
import ProductCard from "@/components/business/ProductCard";
import ServiceCard from "@/components/business/ServiceCard";
import BannerCarrusel from "@/components/ui/BannerCarrusel";
import SideMenu from "@/components/ui/SideMenu";
import type { EventItem } from "@/data/events";
import type { EmpleoMock } from "@/data/jobs";
import { colors, radius } from "@/theme";
import HomeCategories from "./HomeCategories";
import HomeHero from "./HomeHero";
import HomeSection from "./HomeSection";
import { useHomeData } from "./useHomeData";

export default function Inicio() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { categorias, negocios, productos, servicios, eventos, empleos, refrescando, recargar } =
    useHomeData();
  const [eventoAbierto, setEventoAbierto] = useState<EventItem | null>(null);
  const [empleoAbierto, setEmpleoAbierto] = useState<EmpleoMock | null>(null);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const anchoProducto = Math.min(190, (width - 54) / 2);
  const anchoServicio = Math.min(220, width * 0.56);

  return (
    <View style={styles.pantalla}>
      <StatusBar style="light" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contenido}
        refreshControl={
          <RefreshControl
            refreshing={refrescando}
            onRefresh={recargar}
            tintColor={colors.white}
          />
        }
      >
        <HomeHero onAbrirMenu={() => setMenuAbierto(true)} />

        <View style={styles.panel}>
          <HomeCategories
            categorias={categorias.datos}
            cargando={categorias.cargando}
            error={categorias.error}
            onReintentar={categorias.recargar}
          />

          <HomeSection
            title="Negocios cerca de ti"
            icon={Store}
            onPress={() => router.push({ pathname: "/explorar", params: { tab: "negocio" } })}
            cargando={negocios.cargando && negocios.datos.length === 0}
            error={negocios.error}
            onReintentar={negocios.recargar}
            vacio={negocios.datos.length === 0 ? "Todavía no hay negocios publicados." : undefined}
          >
            {negocios.datos.map((negocio) => (
              <BusinessCard key={negocio.slug} negocio={negocio} variante="tile" />
            ))}
          </HomeSection>

          <HomeSection
            title="Para llevar hoy"
            icon={ShoppingBag}
            onPress={() => router.push({ pathname: "/explorar", params: { tab: "producto" } })}
            cargando={productos.cargando && productos.datos.length === 0}
            error={productos.error}
            onReintentar={productos.recargar}
            vacio={productos.datos.length === 0 ? "Todavía no hay productos publicados." : undefined}
          >
            {productos.datos.map((producto) => (
              <ProductCard key={producto.id} producto={producto} ancho={anchoProducto} />
            ))}
          </HomeSection>

          <BannerCarrusel />

          <HomeSection
            title="Servicios cerca de ti"
            icon={Wrench}
            onPress={() => router.push({ pathname: "/explorar", params: { tab: "servicio" } })}
            cargando={servicios.cargando && servicios.datos.length === 0}
            error={servicios.error}
            onReintentar={servicios.recargar}
            vacio={servicios.datos.length === 0 ? "Todavía no hay servicios publicados." : undefined}
          >
            {servicios.datos.map((servicio) => (
              <ServiceCard key={servicio.id} servicio={servicio} ancho={anchoServicio} />
            ))}
          </HomeSection>

          <HomeSection
            title="Qué hacer esta semana"
            icon={CalendarDays}
            onPress={() => router.push({ pathname: "/explorar", params: { tab: "evento" } })}
            cargando={eventos.cargando && eventos.datos.length === 0}
            error={eventos.error}
            onReintentar={eventos.recargar}
            vacio={eventos.datos.length === 0 ? "Todavía no hay eventos próximos." : undefined}
          >
            {eventos.datos.map((evento, indice) => (
              <EventCard
                key={evento.id ?? indice}
                evento={evento}
                onPress={() => setEventoAbierto(evento)}
              />
            ))}
          </HomeSection>

          <HomeSection
            title="Empleos cerca de ti"
            icon={Briefcase}
            onPress={() => router.push({ pathname: "/explorar", params: { tab: "empleo" } })}
            cargando={empleos.cargando && empleos.datos.length === 0}
            error={empleos.error}
            onReintentar={empleos.recargar}
            vacio={empleos.datos.length === 0 ? "Todavía no hay ofertas de empleo." : undefined}
            vertical
          >
            {empleos.datos.map((empleo) => (
              <JobCard key={empleo.id} empleo={empleo} onPress={() => setEmpleoAbierto(empleo)} />
            ))}
          </HomeSection>
        </View>
      </ScrollView>

      <EventDetailsModal evento={eventoAbierto} onClose={() => setEventoAbierto(null)} />
      <JobDetailsModal empleo={empleoAbierto} onClose={() => setEmpleoAbierto(null)} />
      <SideMenu visible={menuAbierto} onClose={() => setMenuAbierto(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  contenido: { paddingBottom: 24 },
  panel: {
    marginTop: -28,
    borderTopLeftRadius: radius.hero,
    borderTopRightRadius: radius.hero,
    backgroundColor: colors.background,
    paddingTop: 24,
    paddingBottom: 20,
    gap: 28,
  },
});
