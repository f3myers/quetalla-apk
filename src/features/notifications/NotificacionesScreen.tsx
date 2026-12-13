import { Redirect, useRouter } from "expo-router";
import {
  Bell,
  BellOff,
  CheckCheck,
  Package,
  ShieldCheck,
  Trash2,
} from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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
import {
  eliminarNotificacion,
  listarNotificaciones,
  marcarNotificacion,
  type Notificacion,
} from "@/features/notifications/api";
import { rutaDeAviso } from "@/features/notifications/rutas";
import { haceCuanto } from "@/lib/fecha";
import { colors, fonts, radius, shadows, text } from "@/theme";

function iconoDe(tipo: string) {
  if (tipo === "pedido") return Package;
  if (tipo === "solicitud" || tipo === "rol") return ShieldCheck;
  return Bell;
}

export default function NotificacionesScreen() {
  const router = useRouter();
  const { token, cargando: cargandoSesion } = useSesion();

  const [items, setItems] = useState<Notificacion[] | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refrescando, setRefrescando] = useState(false);

  const cargar = useCallback(
    async (signal?: AbortSignal) => {
      if (!token) return;

      try {
        const datos = await listarNotificaciones(token, signal);
        setItems(datos);
        setError(null);
      } catch (fallo) {
        if (signal?.aborted) return;
        setError(
          fallo instanceof Error
            ? fallo.message
            : "No pudimos cargar los avisos.",
        );
      } finally {
        setCargando(false);
        setRefrescando(false);
      }
    },
    [token],
  );

  useEffect(() => {
    if (!token) {
      setCargando(false);
      return;
    }

    const control = new AbortController();
    setCargando(true);
    void cargar(control.signal);

    return () => control.abort();
  }, [token, cargar]);

  if (!cargandoSesion && !token) {
    return (
      <Redirect
        href={"/login?next=%2Fnotificaciones" as never}
      />
    );
  }

  async function marcarTodas() {
    if (!token || !items) return;

    setItems(items.map((item) => ({ ...item, leida: true })));
    await marcarNotificacion(token).catch(() => undefined);
  }

  async function marcarUna(item: Notificacion) {
    if (!token || item.leida) return;

    setItems(
      (actuales) =>
        actuales?.map((fila) =>
          fila.id === item.id ? { ...fila, leida: true } : fila,
        ) ?? null,
    );

    await marcarNotificacion(token, item.id).catch(() => undefined);
  }

  function abrir(item: Notificacion) {
    void marcarUna(item);

    if (item.url) {
      router.push(rutaDeAviso(item.url, item.tipo) as never);
    }
  }

  function borrar(item: Notificacion) {
    if (!token) return;

    Alert.alert("Borrar aviso", "¿Quieres eliminarlo de tu lista?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Borrar",
        style: "destructive",
        onPress: () => {
          setItems(
            (actuales) =>
              actuales?.filter((fila) => fila.id !== item.id) ?? null,
          );
          void eliminarNotificacion(token, item.id).catch(() => undefined);
        },
      },
    ]);
  }

  const sinLeer = items?.filter((item) => !item.leida).length ?? 0;

  return (
    <View style={styles.pantalla}>
      <ScreenHeader
        titulo="Avisos"
        subtitulo={
          sinLeer > 0 ? `${sinLeer} sin leer` : "Todo al día"
        }
        accion={
          sinLeer > 0 ? (
            <Pressable
              onPress={marcarTodas}
              hitSlop={8}
              style={styles.marcar}
              accessibilityRole="button"
            >
              <CheckCheck size={15} color={colors.brand700} />
              <Text style={styles.marcarTexto}>Leídas</Text>
            </Pressable>
          ) : (
            <View style={styles.hueco} />
          )
        }
      />

      {cargando && !items ? (
        <View style={styles.centro}>
          <ActivityIndicator color={colors.brand600} />
        </View>
      ) : error && !items ? (
        <ErrorState
          mensaje={error}
          onReintentar={() => {
            setCargando(true);
            void cargar();
          }}
        />
      ) : (
        <FlatList
          data={items ?? []}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.lista}
          refreshControl={
            <RefreshControl
              refreshing={refrescando}
              onRefresh={() => {
                setRefrescando(true);
                void cargar();
              }}
              tintColor={colors.brand600}
            />
          }
          ListEmptyComponent={
            <EmptyState
              titulo="Sin avisos"
              mensaje="Cuando cambie un pedido o una solicitud de rol, te avisamos aquí."
            />
          }
          renderItem={({ item }) => {
            const Icono = iconoDe(item.tipo);

            return (
              <Pressable
                onPress={() => abrir(item)}
                onLongPress={() => borrar(item)}
                style={({ pressed }) => [
                  styles.aviso,
                  !item.leida && styles.avisoNuevo,
                  shadows.card,
                  pressed && styles.pulsado,
                ]}
                accessibilityRole="button"
              >
                <View
                  style={[
                    styles.icono,
                    !item.leida && styles.iconoNuevo,
                  ]}
                >
                  <Icono
                    size={17}
                    color={
                      item.leida ? colors.textSoft : colors.brand700
                    }
                    strokeWidth={2}
                  />
                </View>

                <View style={styles.avisoTexto}>
                  <View style={styles.avisoFila}>
                    <Text
                      style={[
                        styles.avisoTitulo,
                        !item.leida && styles.avisoTituloNuevo,
                      ]}
                      numberOfLines={1}
                    >
                      {item.titulo}
                    </Text>

                    {!item.leida ? <View style={styles.punto} /> : null}
                  </View>

                  <Text style={text.caption} numberOfLines={2}>
                    {item.mensaje}
                  </Text>

                  <Text style={styles.fecha}>{haceCuanto(item.creadaEn)}</Text>
                </View>

                <Pressable
                  onPress={(evento) => {
                    // Borrar no debe abrir también el aviso.
                    evento.stopPropagation();
                    borrar(item);
                  }}
                  hitSlop={8}
                  style={styles.borrar}
                  accessibilityRole="button"
                  accessibilityLabel="Borrar aviso"
                >
                  <Trash2 size={15} color={colors.textSoft} />
                </Pressable>
              </Pressable>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  centro: { flex: 1, alignItems: "center", justifyContent: "center" },
  lista: { padding: 16, gap: 10, paddingBottom: 40 },
  hueco: { width: 38 },
  marcar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    height: 30,
    borderRadius: radius.pill,
    backgroundColor: colors.brand50,
  },
  marcarTexto: {
    fontFamily: fonts.bold,
    fontSize: 10.5,
    color: colors.brand700,
  },
  aviso: {
    flexDirection: "row",
    gap: 11,
    padding: 13,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  avisoNuevo: {
    borderColor: colors.brand200,
    backgroundColor: colors.brand50,
  },
  pulsado: { opacity: 0.92 },
  icono: {
    height: 36,
    width: 36,
    borderRadius: radius.icon,
    backgroundColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  iconoNuevo: { backgroundColor: colors.surface },
  avisoTexto: { flex: 1, gap: 2 },
  avisoFila: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  avisoTitulo: {
    flex: 1,
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.text,
  },
  avisoTituloNuevo: { fontFamily: fonts.bold },
  punto: {
    height: 6,
    width: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.brand600,
  },
  fecha: {
    marginTop: 2,
    fontFamily: fonts.medium,
    fontSize: 10,
    color: colors.textSoft,
  },
  borrar: {
    height: 28,
    width: 28,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
});