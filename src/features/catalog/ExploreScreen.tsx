import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ProductoModal from "@/components/business/ProductoModal";
import EventDetailsModal from "@/components/business/EventDetailsModal";
import JobDetailsModal from "@/components/business/JobDetailsModal";
import SideMenu from "@/components/ui/SideMenu";
import { ErrorState } from "@/components/ui/States";
import { useSesion } from "@/features/auth/SessionProvider";
import {
  getCatalogoProductos,
  getCatalogoServicios,
  getEmpleos,
  getEventos,
  getNegocios,
  type ProductoCatalogo,
  type ServicioCatalogo,
} from "@/services/catalogo";
import { useRemote } from "@/services/useRemote";
import type { Negocio } from "@/types/business";
import type { EmpleoMock } from "@/data/jobs";
import type { ServicioMock } from "@/data/services";
import type { EventItem } from "@/data/events";
import { colors, radius } from "@/theme";
import ExploreHero, { type TabExplorar } from "./ExploreHero";
import ExploreResults from "./ExploreResults";
import ExploreToolbar, { type OrdenExplorar } from "./ExploreToolbar";

function normalize(valor: string) {
  return valor
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/** Coincide con cualquiera de los campos que se buscan en esa pestaña. */
function coincide(campos: (string | null | undefined)[], q: string) {
  return campos.some((campo) => campo && normalize(campo).includes(q));
}

const comparar = (a: string, b: string) =>
  a.localeCompare(b, "es", { sensitivity: "base" });

/** Comparador único para las cuatro órdenes de Explorar. */
function ordenarPor<T>(
  orden: OrdenExplorar,
  campo: {
    nombre: (item: T) => string;
    fecha?: (item: T) => string | undefined;
    destacado?: (item: T) => boolean;
  },
) {
  return (a: T, b: T) => {
    if (orden === "destacados") {
      const resta =
        Number(Boolean(campo.destacado?.(b))) -
        Number(Boolean(campo.destacado?.(a)));
      return resta || comparar(campo.nombre(a), campo.nombre(b));
    }

    if (orden === "recientes" || orden === "antiguos") {
      const fa = Date.parse(campo.fecha?.(a) ?? "") || 0;
      const fb = Date.parse(campo.fecha?.(b) ?? "") || 0;
      const resta = orden === "recientes" ? fb - fa : fa - fb;
      return resta || comparar(campo.nombre(a), campo.nombre(b));
    }

    return comparar(campo.nombre(a), campo.nombre(b));
  };
}

function esTab(valor: unknown): valor is TabExplorar {
  return ["producto", "negocio", "servicio", "empleo", "evento"].includes(
    String(valor),
  );
}

export default function Explorar() {
  const router = useRouter();
  const params = useLocalSearchParams<{ tab?: string; categoria?: string }>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { usuario } = useSesion();

  const ubicacion = usuario?.municipio
    ? `${usuario.municipio.nombre}, ${usuario.municipio.provincia.nombre}`
    : "Elige tu municipio";

  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<TabExplorar>(
    esTab(params.tab) ? params.tab : "producto",
  );
  const [orden, setOrden] = useState<OrdenExplorar>("az");
  const [categoria, setCategoria] = useState<string | null>(
    params.categoria?.trim() || null,
  );
  const [productoAbierto, setProductoAbierto] = useState<ProductoCatalogo | null>(
    null,
  );
  const [eventoAbierto, setEventoAbierto] = useState<number | null>(null);
  const [empleoAbierto, setEmpleoAbierto] = useState<number | null>(null);
  const [menuAbierto, setMenuAbierto] = useState(false);

  useEffect(() => {
    if (esTab(params.tab)) setTab(params.tab);
  }, [params.tab]);

  useEffect(() => {
    setCategoria(params.categoria?.trim() || null);
  }, [params.categoria]);

  const negociosRemotos = useRemote(
    (signal) => getNegocios({ limit: 100, signal }),
    [],
  );
  const productosRemotos = useRemote(
    (signal) => getCatalogoProductos({ limit: 120, signal }),
    [],
  );
  const serviciosRemotos = useRemote(
    (signal) => getCatalogoServicios({ limit: 120, signal }),
    [],
  );
  const empleosRemotos = useRemote((signal) => getEmpleos(signal), []);
  const eventosRemotos = useRemote((signal) => getEventos(signal), []);

  const q = normalize(query.trim());
  const anchoTarjeta = (width - 40 - 12) / 2;

  const productos = useMemo(
    () =>
      (productosRemotos.datos ?? [])
        .filter((p) => {
          if (categoria && p.categoria !== categoria) return false;
          return (
            !q || coincide([p.nombre, p.categoria, p.negocio, p.descripcion], q)
          );
        })
        .sort(
          ordenarPor<ProductoCatalogo>(orden, {
            nombre: (p) => p.nombre,
            fecha: (p) => p.creadoEn,
            destacado: (p) => p.destacado,
          }),
        ),
    [productosRemotos.datos, q, categoria, orden],
  );

  const negocios = useMemo(
    () =>
      (negociosRemotos.datos ?? [])
        .filter((n) => {
          if (categoria && !n.categorias.some((c) => c.nombre === categoria)) {
            return false;
          }
          return (
            !q ||
            coincide(
              [
                n.nombre,
                n.descripcionCorta,
                ...n.categorias.map((c) => c.nombre),
                n.municipio.nombre,
                n.municipio.provincia.nombre,
              ],
              q,
            )
          );
        })
        .sort(
          ordenarPor<Negocio>(orden, {
            nombre: (n) => n.nombre,
            fecha: (n) => n.creadoEn,
            destacado: (n) => n.destacado,
          }),
        ),
    [negociosRemotos.datos, q, categoria, orden],
  );

  const servicios = useMemo<ServicioMock[]>(() =>
    (serviciosRemotos.datos ?? [])
        .filter((s) => {
          if (categoria && s.categoria !== categoria) return false;
          return (
            !q || coincide([s.nombre, s.categoria, s.negocio, s.descripcion], q)
          );
        })
        .sort(
          ordenarPor<ServicioCatalogo>(orden, {
            nombre: (s) => s.nombre,
            fecha: (s) => s.creadoEn,
            destacado: (s) => s.destacado,
          }),
        )
        .map((servicio) => ({
          ...servicio,
          descripcion: servicio.descripcion ?? "",
          precio: servicio.precio ?? 0,
          duracionMinutos: servicio.duracionMinutos ?? 0,
          descuento: servicio.descuento ?? undefined,
        })),
    [serviciosRemotos.datos, q, categoria, orden],
  );

  const empleos = useMemo(
    () =>
      (empleosRemotos.datos ?? [])
        .filter(
          (e) =>
            !q || coincide([e.titulo, e.empresa, e.ubicacion, e.descripcion], q),
        )
        .sort(
          ordenarPor<EmpleoMock>(orden, {
            nombre: (e) => e.titulo,
            fecha: (e) => e.publicado,
            destacado: (e) => Boolean(e.destacado),
          }),
        ),
    [empleosRemotos.datos, q, orden],
  );

  const eventos = useMemo(
    () =>
      (eventosRemotos.datos ?? [])
        .filter((e) =>
          coincide([e.title, e.location, e.description, e.category], q),
        )
        .sort(
          ordenarPor<EventItem>(orden, {
            nombre: (e) => e.title,
            fecha: (e) => e.date,
            destacado: (e) => Boolean(e.destacado),
          }),
        ),
    [eventosRemotos.datos, q, orden],
  );

  const conteos: Record<TabExplorar, number> = {
    producto: productos.length,
    negocio: negocios.length,
    servicio: servicios.length,
    empleo: empleos.length,
    evento: eventos.length,
  };

  const total = conteos[tab];

  const estadoRemoto =
    tab === "producto"
      ? productosRemotos
      : tab === "servicio"
        ? serviciosRemotos
        : tab === "empleo"
          ? empleosRemotos
          : tab === "evento"
            ? eventosRemotos
            : negociosRemotos;

  const cargandoSinDatos = estadoRemoto.cargando && !estadoRemoto.datos;
  const errorSinDatos = Boolean(estadoRemoto.error && !estadoRemoto.datos);
  const listoParaPintar = !cargandoSinDatos && !errorSinDatos;

  const cambiarTab = (siguiente: TabExplorar) => {
    setTab(siguiente);
    setCategoria(null);
  };

  return (
    <View style={styles.pantalla}>
      <StatusBar style="light" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 130 }}
        keyboardShouldPersistTaps="handled"
      >
        <ExploreHero
          insetTop={insets.top}
          query={query}
          onQuery={setQuery}
          tab={tab}
          conteos={conteos}
          onTab={cambiarTab}
          ubicacion={ubicacion}
          onAbrirMenu={() => setMenuAbierto(true)}
          onUbicacion={() => router.push(usuario ? "/perfil" : "/login")}
        />

        <View style={styles.panel}>
          <ExploreToolbar
            total={total}
            orden={orden}
            onOrden={setOrden}
            categoria={categoria}
            onQuitarCategoria={() => setCategoria(null)}
          />

          {cargandoSinDatos ? (
            <View style={styles.cargando}>
              <ActivityIndicator color={colors.brand600} />
            </View>
          ) : null}

          {errorSinDatos ? (
            <ErrorState
              mensaje={estadoRemoto.error ?? "No pudimos cargar los datos."}
              onReintentar={estadoRemoto.recargar}
            />
          ) : null}

          {listoParaPintar ? (
            <ExploreResults
              tab={tab}
              productos={productos}
              negocios={negocios}
              servicios={servicios}
              empleos={empleos}
              eventos={eventos}
              ancho={anchoTarjeta}
              onProducto={setProductoAbierto}
              onEmpleo={setEmpleoAbierto}
              onEvento={setEventoAbierto}
            />
          ) : null}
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

      <ProductoModal
        producto={productoAbierto}
        negocio={{
          nombre: productoAbierto?.negocio ?? "",
          slug: productoAbierto?.negocioSlug ?? "",
        }}
        onClose={() => setProductoAbierto(null)}
      />

      <SideMenu visible={menuAbierto} onClose={() => setMenuAbierto(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  panel: {
    marginTop: -24,
    borderTopLeftRadius: radius.panel,
    borderTopRightRadius: radius.panel,
    backgroundColor: colors.background,
    paddingTop: 18,
    paddingHorizontal: 20,
    minHeight: 400,
  },
  cargando: { paddingVertical: 40, alignItems: "center" },
});
