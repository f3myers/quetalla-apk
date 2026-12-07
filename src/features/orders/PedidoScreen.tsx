import { useLocalSearchParams, useRouter } from "expo-router";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  Phone,
  Store,
  Truck,
  UserRound,
} from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { ErrorState } from "@/components/ui/States";
import { useSesion } from "@/features/auth/SessionProvider";
import { cancelarPedido, obtenerPedido } from "@/features/orders/api";
import { fechaHora } from "@/lib/fecha";
import { formatearNumero } from "@/lib/money";
import { colors, fonts, radius, shadows, text } from "@/theme";
import {
  ETIQUETAS_ESTADO_PEDIDO,
  type EstadoPedido,
  type PedidoDetalle,
} from "@/types/order";

const PASOS: { estado: EstadoPedido; titulo: string }[] = [
  { estado: "pendiente", titulo: "Pedido recibido" },
  { estado: "asignado", titulo: "Mensajero asignado" },
  { estado: "recogido", titulo: "Recogido del negocio" },
  { estado: "en_camino", titulo: "En camino" },
  { estado: "entregado", titulo: "Entregado" },
];

const ORDEN: Record<EstadoPedido, number> = {
  pendiente: 0,
  asignado: 1,
  preparando: 1,
  recogido: 2,
  en_camino: 3,
  entregado: 4,
  cancelado: -1,
};

export default function PedidoScreen() {
  const router = useRouter();
  const { token: tokenPedido } = useLocalSearchParams<{ token: string }>();
  const { token: tokenSesion } = useSesion();

  const [pedido, setPedido] = useState<PedidoDetalle | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelando, setCancelando] = useState(false);

  const cargar = useCallback(
    async (signal?: AbortSignal) => {
      if (!tokenPedido) return;

      try {
        const datos = await obtenerPedido(tokenPedido, signal);
        setPedido(datos);
        setError(null);
      } catch (fallo) {
        if (signal?.aborted) return;
        setError(
          fallo instanceof Error
            ? fallo.message
            : "No pudimos cargar el pedido.",
        );
      } finally {
        setCargando(false);
      }
    },
    [tokenPedido],
  );

  useEffect(() => {
    const control = new AbortController();
    void cargar(control.signal);

    return () => control.abort();
  }, [cargar]);

  function confirmarCancelacion() {
    if (!tokenPedido || !pedido) return;

    Alert.alert(
      "Cancelar pedido",
      "El negocio dejará de prepararlo. Esta acción no se puede deshacer.",
      [
        { text: "Volver", style: "cancel" },
        {
          text: "Cancelar pedido",
          style: "destructive",
          onPress: async () => {
            setCancelando(true);
            try {
              const actualizado = await cancelarPedido(
                tokenPedido,
                tokenSesion,
              );
              setPedido(actualizado);
            } catch (fallo) {
              Alert.alert(
                "No se pudo cancelar",
                fallo instanceof Error
                  ? fallo.message
                  : "El pedido cambió de estado.",
              );
            } finally {
              setCancelando(false);
            }
          },
        },
      ],
    );
  }

  if (cargando) {
    return (
      <View style={styles.pantalla}>
        <ScreenHeader titulo="Tu pedido" />
        <View style={styles.centro}>
          <ActivityIndicator color={colors.brand600} />
        </View>
      </View>
    );
  }

  if (error || !pedido) {
    return (
      <View style={styles.pantalla}>
        <ScreenHeader titulo="Tu pedido" />
        <ErrorState
          mensaje={error ?? "No encontramos este pedido."}
          onReintentar={() => {
            setCargando(true);
            void cargar();
          }}
        />
      </View>
    );
  }

  const pasoActual = ORDEN[pedido.estado];
  const cancelado = pedido.estado === "cancelado";

  return (
    <View style={styles.pantalla}>
      <ScreenHeader
        titulo="Tu pedido"
        subtitulo={`#${pedido.token.slice(0, 8).toUpperCase()}`}
      />

      <ScrollView
        contentContainerStyle={styles.contenido}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.estadoCard, shadows.card]}>
          <View
            style={[
              styles.estadoIcono,
              cancelado && styles.estadoIconoMal,
            ]}
          >
            {cancelado ? (
              <AlertTriangle size={24} color={colors.dangerText} />
            ) : pedido.estado === "entregado" ? (
              <CheckCircle2 size={24} color={colors.successText} />
            ) : (
              <Truck size={24} color={colors.brand700} />
            )}
          </View>

          <View style={styles.estadoTexto}>
            <Text style={styles.estadoTitulo}>
              {ETIQUETAS_ESTADO_PEDIDO[pedido.estado]}
            </Text>
            <Text style={text.caption}>
              {cancelado
                ? "Este pedido fue cancelado."
                : pedido.estado === "entregado"
                  ? `Entregado ${pedido.fechaEntrega ? fechaHora(pedido.fechaEntrega) : ""}`
                  : `Entrega prevista: ${fechaHora(pedido.fechaSolicitada)}`}
            </Text>
          </View>
        </View>

        {!cancelado ? (
          <View style={[styles.tarjeta, shadows.card]}>
            <Text style={styles.tarjetaTitulo}>Seguimiento</Text>

            {PASOS.map((paso, indice) => {
              const hecho = indice <= pasoActual;
              const activo = indice === pasoActual;

              return (
                <View key={paso.estado} style={styles.paso}>
                  <View style={styles.pasoMarcaColumna}>
                    <View
                      style={[
                        styles.pasoMarca,
                        hecho && styles.pasoMarcaHecho,
                        activo && styles.pasoMarcaActiva,
                      ]}
                    >
                      {hecho ? (
                        <CheckCircle2
                          size={13}
                          color={colors.white}
                          strokeWidth={3}
                        />
                      ) : null}
                    </View>

                    {indice < PASOS.length - 1 ? (
                      <View
                        style={[
                          styles.pasoLinea,
                          indice < pasoActual && styles.pasoLineaHecha,
                        ]}
                      />
                    ) : null}
                  </View>

                  <View style={styles.pasoTexto}>
                    <Text
                      style={[
                        styles.pasoTitulo,
                        !hecho && styles.pasoTituloPendiente,
                      ]}
                    >
                      {paso.titulo}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        ) : null}

        <View style={[styles.tarjeta, shadows.card]}>
          <Text style={styles.tarjetaTitulo}>Productos</Text>

          {pedido.items.map((item, indice) => (
            <View
              key={`${item.nombreProducto}-${indice}`}
              style={styles.item}
            >
              <View style={styles.itemIcono}>
                <Package size={15} color={colors.brand700} />
              </View>

              <View style={styles.itemTexto}>
                <Text style={styles.itemNombre} numberOfLines={2}>
                  {item.nombreProducto}
                </Text>
                <Text style={text.caption}>
                  {item.cantidad} × {formatearNumero(item.precioUnitario)}{" "}
                  {pedido.moneda} · {item.negocio}
                </Text>
              </View>

              <Text style={styles.itemSubtotal}>
                {formatearNumero(item.subtotal)}
              </Text>
            </View>
          ))}

          <View style={styles.totales}>
            <Fila
              etiqueta="Subtotal"
              valor={`${formatearNumero(pedido.subtotal)} ${pedido.moneda}`}
            />

            <Fila
              etiqueta={
                pedido.tipoEntrega === "domicilio"
                  ? "Envío a domicilio"
                  : "Recogida en el negocio"
              }
              valor={
                pedido.importeMensajeria > 0
                  ? `${formatearNumero(pedido.importeMensajeria)} ${pedido.moneda}`
                  : "Gratis"
              }
            />

            {pedido.impuestoQueTalla > 0 ? (
              <Fila
                etiqueta="Impuesto QuéTalla"
                valor={`${formatearNumero(pedido.impuestoQueTalla)} ${pedido.moneda}`}
              />
            ) : null}

            <View style={styles.totalFila}>
              <Text style={styles.totalEtiqueta}>Total</Text>
              <Text style={styles.totalValor}>
                {formatearNumero(pedido.total)}{" "}
                <Text style={styles.totalMoneda}>{pedido.moneda}</Text>
              </Text>
            </View>
          </View>
        </View>

        <View style={[styles.tarjeta, shadows.card]}>
          <Text style={styles.tarjetaTitulo}>Entrega</Text>

          <Dato
            icono={
              pedido.tipoEntrega === "domicilio" ? (
                <MapPin size={15} color={colors.brand700} />
              ) : (
                <Store size={15} color={colors.brand700} />
              )
            }
            etiqueta={
              pedido.tipoEntrega === "domicilio"
                ? "Dirección"
                : "Recogida"
            }
            valor={
              pedido.tipoEntrega === "domicilio"
                ? pedido.direccionEntrega ?? pedido.municipio
                : `Retiras en ${pedido.items[0]?.negocio ?? "el negocio"}`
            }
          />

          {pedido.referenciaEntrega ? (
            <Dato
              icono={<MapPin size={15} color={colors.brand700} />}
              etiqueta="Referencia"
              valor={pedido.referenciaEntrega}
            />
          ) : null}

          <Dato
            icono={<UserRound size={15} color={colors.brand700} />}
            etiqueta="Contacto"
            valor={pedido.contacto.nombre}
          />

          <Dato
            icono={<Phone size={15} color={colors.brand700} />}
            etiqueta="Teléfono"
            valor={pedido.contacto.telefono}
          />

          {pedido.observaciones ? (
            <Dato
              icono={<Clock size={15} color={colors.brand700} />}
              etiqueta="Observaciones"
              valor={pedido.observaciones}
            />
          ) : null}
        </View>

        {pedido.historial.length > 0 ? (
          <View style={[styles.tarjeta, shadows.card]}>
            <Text style={styles.tarjetaTitulo}>Historial</Text>

            {pedido.historial.map((evento, indice) => (
              <View
                key={`${evento.creadoEn}-${indice}`}
                style={styles.historial}
              >
                <View style={styles.historialPunto} />
                <View style={styles.historialTexto}>
                  <Text style={styles.historialTitulo}>
                    {ETIQUETAS_ESTADO_PEDIDO[evento.estado]}
                  </Text>
                  <Text style={text.caption}>
                    {fechaHora(evento.creadoEn)}
                    {evento.observacion ? ` · ${evento.observacion}` : ""}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {pedido.estado === "pendiente" ? (
          <Pressable
            onPress={confirmarCancelacion}
            disabled={cancelando}
            style={({ pressed }) => [
              styles.cancelar,
              pressed && styles.pulsado,
              cancelando && styles.inactivo,
            ]}
            accessibilityRole="button"
          >
            <Text style={styles.cancelarTexto}>
              {cancelando ? "Cancelando…" : "Cancelar pedido"}
            </Text>
          </Pressable>
        ) : null}

        <Pressable
          onPress={() => router.push("/pedidos" as never)}
          hitSlop={8}
        >
          <Text style={styles.verTodos}>Ver todos mis pedidos</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

function Fila({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <View style={styles.filaTotal}>
      <Text style={text.caption}>{etiqueta}</Text>
      <Text style={styles.filaValor}>{valor}</Text>
    </View>
  );
}

function Dato({
  icono,
  etiqueta,
  valor,
}: {
  icono: React.ReactNode;
  etiqueta: string;
  valor: string;
}) {
  return (
    <View style={styles.dato}>
      <View style={styles.datoIcono}>{icono}</View>
      <View style={styles.datoTexto}>
        <Text style={styles.datoEtiqueta}>{etiqueta}</Text>
        <Text style={styles.datoValor}>{valor}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  centro: { flex: 1, alignItems: "center", justifyContent: "center" },
  contenido: { padding: 16, gap: 12, paddingBottom: 40 },
  estadoCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 15,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  estadoIcono: {
    height: 48,
    width: 48,
    borderRadius: radius.pill,
    backgroundColor: colors.brand50,
    alignItems: "center",
    justifyContent: "center",
  },
  estadoIconoMal: { backgroundColor: colors.dangerSoft },
  estadoTexto: { flex: 1, gap: 2 },
  estadoTitulo: {
    fontFamily: fonts.extrabold,
    fontSize: 17,
    color: colors.text,
  },
  tarjeta: {
    padding: 15,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
    gap: 9,
  },
  tarjetaTitulo: {
    fontFamily: fonts.extrabold,
    fontSize: 14,
    color: colors.text,
  },
  paso: { flexDirection: "row", gap: 10 },
  pasoMarcaColumna: { alignItems: "center", width: 20 },
  pasoMarca: {
    height: 20,
    width: 20,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
  },
  pasoMarcaHecho: {
    backgroundColor: colors.brand600,
    borderColor: colors.brand600,
  },
  pasoMarcaActiva: {
    backgroundColor: colors.brand700,
    borderColor: colors.brand700,
  },
  pasoLinea: {
    width: 2,
    flex: 1,
    minHeight: 18,
    backgroundColor: colors.line,
    marginVertical: 2,
  },
  pasoLineaHecha: { backgroundColor: colors.brand200 },
  pasoTexto: { flex: 1, paddingBottom: 14 },
  pasoTitulo: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    color: colors.text,
    marginTop: 1,
  },
  pasoTituloPendiente: { color: colors.textSoft, fontFamily: fonts.regular },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 6,
  },
  itemIcono: {
    height: 32,
    width: 32,
    borderRadius: radius.xs,
    backgroundColor: colors.brand50,
    alignItems: "center",
    justifyContent: "center",
  },
  itemTexto: { flex: 1, gap: 1 },
  itemNombre: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    color: colors.text,
  },
  itemSubtotal: {
    fontFamily: fonts.bold,
    fontSize: 12.5,
    color: colors.text,
  },
  totales: {
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 9,
    gap: 5,
    marginTop: 4,
  },
  filaTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  filaValor: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.text,
  },
  totalFila: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  totalEtiqueta: {
    fontFamily: fonts.extrabold,
    fontSize: 14,
    color: colors.text,
  },
  totalValor: {
    fontFamily: fonts.extrabold,
    fontSize: 18,
    color: colors.text,
  },
  totalMoneda: { fontSize: 10, color: colors.textMuted },
  dato: { flexDirection: "row", gap: 9, alignItems: "flex-start" },
  datoIcono: {
    height: 28,
    width: 28,
    borderRadius: radius.xs,
    backgroundColor: colors.brand50,
    alignItems: "center",
    justifyContent: "center",
  },
  datoTexto: { flex: 1, gap: 1 },
  datoEtiqueta: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 0.3,
    textTransform: "uppercase",
    color: colors.textSoft,
  },
  datoValor: {
    fontFamily: fonts.medium,
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.text,
  },
  historial: { flexDirection: "row", gap: 9, alignItems: "flex-start" },
  historialPunto: {
    height: 8,
    width: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.brand400,
    marginTop: 5,
  },
  historialTexto: { flex: 1, gap: 1 },
  historialTitulo: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    color: colors.text,
  },
  cancelar: {
    height: 46,
    borderRadius: radius.field,
    borderWidth: 1,
    borderColor: "#fecdd3",
    backgroundColor: colors.dangerSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelarTexto: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.dangerText,
  },
  pulsado: { opacity: 0.9 },
  inactivo: { opacity: 0.6 },
  verTodos: {
    textAlign: "center",
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.brand700,
    paddingVertical: 6,
  },
});