import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Search, X } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getNegocios, getCatalogoProductos, getCatalogoServicios, getEmpleos, getEventos } from "@/services/catalogo";
import BusinessCard from "@/components/business/BusinessCard";
import EventCard from "@/components/business/EventCard";
import EventDetailsModal from "@/components/business/EventDetailsModal";
import JobCard from "@/components/business/JobCard";
import JobDetailsModal from "@/components/business/JobDetailsModal";
import { CategoriaIcono } from "@/components/ui/CategoryIcon";
import ProductCard from "@/components/business/ProductCard";
import ServiceCard from "@/components/business/ServiceCard";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { useRemote } from "@/services/useRemote";
import {
  colors,
  fonts,
  fontSize,
  gradients,
  radius,
  shadows,
  text,
  whiteAlpha,
} from "@/theme";

type Tab = "producto" | "negocio" | "servicio" | "empleo" | "evento";
type Orden = "az" | "destacados";

const TABS: { tipo: Tab; label: string }[] = [
  { tipo: "producto", label: "Productos" },
  { tipo: "negocio", label: "Negocios" },
  { tipo: "servicio", label: "Servicios" },
  { tipo: "empleo", label: "Empleos" },
  { tipo: "evento", label: "Eventos" },
];

function normalize(valor: string) {
  return valor
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

const comparar = (a: string, b: string) =>
  a.localeCompare(b, "es", { sensitivity: "base" });

function esTab(valor: unknown): valor is Tab {
  return TABS.some((tab) => tab.tipo === valor);
}

export default function Explorar() {
  const router = useRouter();
  const params = useLocalSearchParams<{ tab?: string; categoria?: string }>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<Tab>(esTab(params.tab) ? params.tab : "producto");
  const [orden, setOrden] = useState<Orden>("az");
  const [eventoAbierto, setEventoAbierto] = useState<number | null>(null);
  const [empleoAbierto, setEmpleoAbierto] = useState<number | null>(null);
  const [categoria, setCategoria] = useState<string | null>(
    params.categoria?.trim() || null,
  );

  useEffect(() => {
    if (esTab(params.tab)) setTab(params.tab);
  }, [params.tab]);

  useEffect(() => {
    setCategoria(params.categoria?.trim() || null);
  }, [params.categoria]);

  const remoto = useRemote((signal) => getNegocios({ limit: 100, signal }), []);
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
          if (q && !normalize(p.nombre).includes(q)) return false;
          if (categoria && p.categoria !== categoria) return false;
          return true;
        })
        .sort((a, b) =>
          orden === "destacados"
            ? Number(Boolean(b.destacado)) - Number(Boolean(a.destacado))
            : comparar(a.nombre, b.nombre),
        ),
    [productosRemotos.datos, q, categoria, orden],
  );

  const negocios = useMemo(
    () =>
      (remoto.datos ?? [])
        .filter((n) => {
          if (q && !normalize(n.nombre).includes(q)) return false;
          if (categoria && !n.categorias.some((c) => c.nombre === categoria)) {
            return false;
          }
          return true;
        })
        .sort((a, b) =>
          orden === "destacados"
            ? Number(b.destacado) - Number(a.destacado)
            : comparar(a.nombre, b.nombre),
        ),
    [remoto.datos, q, categoria, orden],
  );

  const servicios = useMemo(
    () =>
      (serviciosRemotos.datos ?? [])
        .filter((s) => {
          if (q && !normalize(s.nombre).includes(q)) return false;
          if (categoria && s.categoria !== categoria) return false;
          return true;
        })
        .sort((a, b) =>
          orden === "destacados"
            ? Number(Boolean(b.destacado)) - Number(Boolean(a.destacado))
            : comparar(a.nombre, b.nombre),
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
            !q ||
            normalize(e.titulo).includes(q) ||
            normalize(e.empresa).includes(q),
        )
        .sort((a, b) =>
          orden === "destacados"
            ? Number(Boolean(b.destacado)) - Number(Boolean(a.destacado))
            : comparar(a.titulo, b.titulo),
        ),
    [empleosRemotos.datos, q, orden],
  );

  const eventos = useMemo(
    () =>
      (eventosRemotos.datos ?? []).filter(
        (e) =>
          !q ||
          normalize(e.title).includes(q) ||
          normalize(e.location ?? "").includes(q),
      ),
    [eventosRemotos.datos, q],
  );

  const conteos: Record<Tab, number> = {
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
            : remoto;

  const cargandoSinDatos = estadoRemoto.cargando && !estadoRemoto.datos;
  const errorSinDatos = Boolean(estadoRemoto.error && !estadoRemoto.datos);
  const listoParaPintar = !cargandoSinDatos && !errorSinDatos;

  return (
    <View style={styles.pantalla}>
      <StatusBar style="light" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 130 }}
        keyboardShouldPersistTaps="handled"
      >
        <LinearGradient
          colors={gradients.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.hero, { paddingTop: insets.top + 14 }]}
        >
          <View style={styles.burbuja} />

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
          </View>

          <Text style={styles.tituloHero}>Explora tu ciudad.</Text>
          <Text style={styles.subtituloHero}>
            Negocios, productos, servicios, empleos y planes cerca de ti.
          </Text>

          <View style={styles.buscador}>
            <Search size={18} color={colors.textSoft} strokeWidth={2.2} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Buscar negocios, productos…"
              placeholderTextColor={colors.textSoft}
              style={styles.input}
              returnKeyType="search"
            />

            {query ? (
              <Pressable
                onPress={() => setQuery("")}
                hitSlop={8}
                style={styles.limpiar}
                accessibilityRole="button"
                accessibilityLabel="Limpiar búsqueda"
              >
                <X size={14} color={colors.textMuted} strokeWidth={2.4} />
              </Pressable>
            ) : null}
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabs}
          >
            {TABS.map((t) => {
              const activo = tab === t.tipo;

              return (
                <Pressable
                  key={t.tipo}
                  onPress={() => {
                    setTab(t.tipo);
                    setCategoria(null);
                  }}
                  style={[styles.tab, activo && styles.tabActivo]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: activo }}
                >
                  <Text style={[styles.tabTexto, activo && styles.tabTextoActivo]}>
                    {t.label}
                  </Text>
                  <View style={[styles.tabCuenta, activo && styles.tabCuentaActiva]}>
                    <Text
                      style={[
                        styles.tabCuentaTexto,
                        activo && styles.tabCuentaTextoActivo,
                      ]}
                    >
                      {conteos[t.tipo]}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        </LinearGradient>

        <View style={styles.panel}>
          <View style={styles.filtrosFila}>
            <Text style={[text.eyebrow, styles.resultados]}>
              {total} {total === 1 ? "resultado" : "resultados"}
            </Text>

            <View style={styles.ordenFila}>
              {(["az", "destacados"] as Orden[]).map((opcion) => {
                const activo = orden === opcion;

                return (
                  <Pressable
                    key={opcion}
                    onPress={() => setOrden(opcion)}
                    style={[styles.orden, activo && styles.ordenActivo]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: activo }}
                  >
                    <Text
                      style={[styles.ordenTexto, activo && styles.ordenTextoActivo]}
                    >
                      {opcion === "az" ? "A-Z" : "Destacados"}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {categoria ? (
            <Pressable
              onPress={() => setCategoria(null)}
              style={styles.filtroCategoria}
              accessibilityRole="button"
              accessibilityLabel={`Quitar el filtro de ${categoria}`}
            >
              <Text style={styles.filtroCategoriaTexto}>{categoria}</Text>
              <X size={11} color={colors.brand700} strokeWidth={3} />
            </Pressable>
          ) : null}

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

          {tab === "producto" && listoParaPintar ? (
            productos.length ? (
              <View style={styles.grid}>
                {productos.map((producto) => (
                  <ProductCard
                    key={producto.id}
                    producto={producto}
                    ancho={anchoTarjeta}
                  />
                ))}
              </View>
            ) : (
              <EmptyState />
            )
          ) : null}

          {tab === "negocio" && listoParaPintar ? (
            negocios.length ? (
              <View style={styles.lista}>
                {negocios.map((negocio) => (
                  <BusinessCard key={negocio.slug} negocio={negocio} />
                ))}
              </View>
            ) : (
              <EmptyState />
            )
          ) : null}

          {tab === "servicio" && listoParaPintar ? (
            servicios.length ? (
              <View style={styles.grid}>
                {servicios.map((servicio) => (
                  <ServiceCard
                    key={servicio.id}
                    servicio={servicio}
                    ancho={anchoTarjeta}
                  />
                ))}
              </View>
            ) : (
              <EmptyState />
            )
          ) : null}

          {tab === "empleo" && listoParaPintar ? (
            empleos.length ? (
              <View style={styles.lista}>
                {empleos.map((empleo, indice) => (
                  <JobCard
                    key={empleo.id}
                    empleo={empleo}
                    onPress={() => setEmpleoAbierto(indice)}
                  />
                ))}
              </View>
            ) : (
              <EmptyState />
            )
          ) : null}

          {tab === "evento" && listoParaPintar ? (
            eventos.length ? (
              <View style={styles.grid}>
                {eventos.map((evento, indice) => (
                  <EventCard
                    key={evento.id ?? indice}
                    evento={evento}
                    ancho={anchoTarjeta}
                    onPress={() => setEventoAbierto(indice)}
                  />
                ))}
              </View>
            ) : (
              <EmptyState />
            )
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
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  hero: { paddingHorizontal: 20, paddingBottom: 44, overflow: "hidden" },
  burbuja: {
    position: "absolute",
    top: -50,
    right: -50,
    height: 190,
    width: 190,
    borderRadius: radius.pill,
    backgroundColor: whiteAlpha(0.06),
  },
  marcaFila: { flexDirection: "row", alignItems: "center" },
  marca: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: {
    height: 42,
    width: 42,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  logoTexto: {
    fontFamily: fonts.extrabold,
    fontSize: 21,
    lineHeight: 25,
    color: colors.brand700,
  },
  marcaTexto: { gap: 2 },
  nombreMarca: {
    fontFamily: fonts.extrabold,
    fontSize: 19,
    lineHeight: 22,
    letterSpacing: -0.5,
    color: colors.white,
  },
  lema: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.wordmark,
    letterSpacing: 1.8,
    color: whiteAlpha(0.55),
  },
  tituloHero: {
    marginTop: 22,
    fontFamily: fonts.extrabold,
    fontSize: 27,
    lineHeight: 31,
    letterSpacing: -0.8,
    color: colors.white,
  },
  subtituloHero: {
    marginTop: 7,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: whiteAlpha(0.72),
    maxWidth: 320,
  },
  buscador: {
    marginTop: 16,
    height: 50,
    borderRadius: radius.field,
    backgroundColor: colors.white,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    ...shadows.card,
  },
  input: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 13.5,
    color: colors.text,
    paddingVertical: 0,
  },
  limpiar: {
    height: 26,
    width: 26,
    borderRadius: radius.pill,
    backgroundColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  tabs: { gap: 6, marginTop: 16, paddingRight: 10 },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    height: 34,
    paddingHorizontal: 11,
    borderRadius: radius.pill,
    backgroundColor: whiteAlpha(0.10),
    borderWidth: 1,
    borderColor: whiteAlpha(0.14),
  },
  tabActivo: { backgroundColor: colors.white, borderColor: colors.white },
  tabTexto: {
    fontFamily: fonts.semibold,
    fontSize: 11.5,
    color: whiteAlpha(0.75),
  },
  tabTextoActivo: { fontFamily: fonts.bold, color: colors.ink },
  tabCuenta: {
    minWidth: 17,
    height: 15,
    paddingHorizontal: 3,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: whiteAlpha(0.92),
  },
  tabCuentaActiva: { backgroundColor: colors.ink },
  tabCuentaTexto: {
    fontFamily: fonts.bold,
    fontSize: 8.5,
    color: colors.ink,
  },
  tabCuentaTextoActivo: { color: colors.white },
  panel: {
    marginTop: -24,
    borderTopLeftRadius: radius.panel,
    borderTopRightRadius: radius.panel,
    backgroundColor: colors.background,
    paddingTop: 18,
    paddingHorizontal: 20,
    minHeight: 400,
  },
  filtrosFila: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 12,
  },
  resultados: { color: colors.textMuted },
  ordenFila: { flexDirection: "row", gap: 6 },
  orden: {
    height: 28,
    paddingHorizontal: 11,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  ordenActivo: {
    borderColor: colors.brand200,
    backgroundColor: colors.brand50,
  },
  ordenTexto: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.textMuted,
  },
  ordenTextoActivo: { color: colors.brand700 },
  filtroCategoria: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    height: 27,
    paddingHorizontal: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.brand50,
    borderWidth: 1,
    borderColor: colors.brand200,
    marginBottom: 12,
  },
  filtroCategoriaTexto: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.brand700,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 4,
  },
  lista: { gap: 10, marginTop: 4 },
  cargando: { paddingVertical: 40, alignItems: "center" },
});
