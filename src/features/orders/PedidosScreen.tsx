import { Redirect, useRouter } from "expo-router";
import { ChevronRight, Package, ShoppingBag } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { useSesion } from "@/features/auth/SessionProvider";
import { listarMisPedidos } from "@/features/orders/api";
import { fechaCorta } from "@/lib/fecha";
import { formatearNumero } from "@/lib/money";
import { colors, fonts, radius, shadows, text } from "@/theme";
import {
  ETIQUETAS_ESTADO_PEDIDO,
  type EstadoPedido,
  type PedidoDetalle,
} from "@/types/order";

const COLOR_ESTADO: Record<EstadoPedido, { fondo: string; texto: string }> = {
  pendiente: { fondo: "#fef3c7", texto: "#92400e" },
  asignado: { fondo: colors.brand50, texto: colors.brand800 },
  preparando: { fondo: colors.brand50, texto: colors.brand800 },
  recogido: { fondo: colors.brand50, texto: colors.brand800 },
  en_camino: { fondo: colors.brand100, texto: colors.brand800 },
  entregado: { fondo: colors.successSoft, texto: colors.successText },
  cancelado: { fondo: colors.dangerSoft, texto: colors.dangerText },
};

export default function PedidosScreen() {
  const router = useRouter();
  const { token, cargando: cargandoSesion } = useSesion();

  const [pedidos, setPedidos] = useState<PedidoDetalle[] | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refrescando, setRefrescando] = useState(false);

  useEffect(() => {
    if (!token) {
      setCargando(false);
      return;
    }

    let activo = true;
    const control = new AbortController();

    listarMisPedidos(token, control.signal)
      .then((datos) => {
        if (activo) {
          setPedidos(datos);
          setError(null);
        }
      })
      .catch((fallo: unknown) => {
        if (activo && !control.signal.aborted) {
          setError(
            fallo instanceof Error
              ? fallo.message
              : "No pudimos cargar tus pedidos.",
          );
        }
      })
      .finally(() => {
        if (activo) {
          setCargando(false);
          setRefrescando(false);
        }
      });

    return () => {
      activo = false;
      control.abort();
    };
  }, [token]);

  if (!cargandoSesion && !token) {
    return <Redirect href={"/login?next=%2Fpedidos" as never} />;
  }

  function recargar() {
    setRefrescando(true);
    if (!token) return;

    listarMisPedidos(token)
      .then((datos) => {
        setPedidos(datos);
        setError(null);
      })
      .catch(() => undefined)
      .finally(() => setRefrescando(false));
  }

  return (
    <View style={styles.pantalla}>
      <ScreenHeader
        titulo="Mis pedidos"
        subtitulo={
          pedidos && pedidos.length > 0
            ? `${pedidos.length} ${pedidos.length === 1 ? "pedido" : "pedidos"}`
            : "Sigue tus compras"
        }
      />

      {cargando ? (
        <View style={styles.centro}>
          <ActivityIndicator color={colors.brand600} />
        </View>
      ) : error && !pedidos ? (
        <ErrorState mensaje={error} onReintentar={recargar} />
      ) : (
        <FlatList
          data={pedidos ?? []}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.lista}
          refreshControl={
            <RefreshControl
              refreshing={refrescando}
              onRefresh={recargar}
              tintColor={colors.brand600}
            />
          }
          ListEmptyComponent={
            <EmptyState
              titulo="Todavía no hay pedidos"
              mensaje="Cuando compres algo, podrás seguir el reparto desde aquí."
              onReintentar={() => router.push("/explorar")}
            />
          }
          renderItem={({ item }) => {
            const color = COLOR_ESTADO[item.estado];
            const negocios = [...new Set(item.items.map((i) => i.negocio))];
            const articulos = item.items.reduce(
              (suma, linea) => suma + linea.cantidad,
              0,
            );

            return (
              <Pressable
                onPress={() =>
                  router.push(`/pedido/${item.token}` as never)
                }
                style={({ pressed }) => [
                  styles.pedido,
                  shadows.card,
                  pressed && styles.pulsado,
                ]}
                accessibilityRole="button"
              >
                <View style={styles.pedidoCabecera}>
                  <View style={styles.pedidoIcono}>
                    <Package size={17} color={colors.brand700} />
                  </View>

                  <View style={styles.pedidoTexto}>
                    <Text style={styles.pedidoNegocio} numberOfLines={1}>
                      {negocios.join(" · ") || "Pedido"}
                    </Text>
                    <Text style={text.caption}>
                      {articulos} {articulos === 1 ? "artículo" : "artículos"} ·{" "}
                      {fechaCorta(item.creadoEn)}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.estado,
                      { backgroundColor: color.fondo },
                    ]}
                  >
                    <Text style={[styles.estadoTexto, { color: color.texto }]}>
                      {ETIQUETAS_ESTADO_PEDIDO[item.estado]}
                    </Text>
                  </View>
                </View>

                <View style={styles.pedidoPie}>
                  <Text style={styles.total}>
                    {formatearNumero(item.total)}{" "}
                    <Text style={styles.moneda}>{item.moneda}</Text>
                  </Text>

                  <View style={styles.ver}>
                    <Text style={styles.verTexto}>Ver seguimiento</Text>
                    <ChevronRight size={14} color={colors.brand700} />
                  </View>
                </View>
              </Pressable>
            );
          }}
        />
      )}

      <Pressable
        onPress={() => router.push("/explorar")}
        style={({ pressed }) => [styles.fab, pressed && styles.pulsado]}
        accessibilityRole="button"
      >
        <ShoppingBag size={17} color={colors.white} />
        <Text style={styles.fabTexto}>Seguir comprando</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  centro: { flex: 1, alignItems: "center", justifyContent: "center" },
  lista: { padding: 16, gap: 10, paddingBottom: 110 },
  pedido: {
    padding: 13,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
    gap: 11,
  },
  pulsado: { opacity: 0.93 },
  pedidoCabecera: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  pedidoIcono: {
    height: 38,
    width: 38,
    borderRadius: radius.icon,
    backgroundColor: colors.brand50,
    alignItems: "center",
    justifyContent: "center",
  },
  pedidoTexto: { flex: 1, gap: 2 },
  pedidoNegocio: {
    fontFamily: fonts.bold,
    fontSize: 13.5,
    color: colors.text,
  },
  estado: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  estadoTexto: {
    fontFamily: fonts.bold,
    fontSize: 9.5,
    letterSpacing: 0.3,
    textTransform: "uppercase",
  },
  pedidoPie: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 9,
  },
  total: {
    fontFamily: fonts.extrabold,
    fontSize: 16,
    color: colors.text,
  },
  moneda: { fontSize: 10, color: colors.textMuted },
  ver: { flexDirection: "row", alignItems: "center", gap: 2 },
  verTexto: {
    fontFamily: fonts.bold,
    fontSize: 11,
    color: colors.brand700,
  },
  fab: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 20,
    height: 48,
    borderRadius: radius.field,
    backgroundColor: colors.brand700,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  fabTexto: {
    fontFamily: fonts.bold,
    fontSize: 13.5,
    color: colors.white,
  },
});