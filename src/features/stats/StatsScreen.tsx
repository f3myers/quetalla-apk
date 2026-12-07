import { useRouter } from "expo-router";
import { BarChart3, Bike, Lightbulb, ShoppingBag, Store } from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Boton from "@/components/ui/Boton";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { ErrorState } from "@/components/ui/States";
import { useSesion } from "@/features/auth/SessionProvider";
import {
  cargarEstadisticas,
  type ImportePorMoneda,
  type RolEstadisticas,
} from "@/features/stats/api";
import { formatearDinero, formatearNumero } from "@/lib/money";
import { useRemote } from "@/services/useRemote";
import { colors, fonts, radius, shadows, text } from "@/theme";

const MESES = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

function etiquetaMes(mes: string) {
  const [anio, numero] = mes.split("-");
  const indice = Number(numero) - 1;
  return `${MESES[indice] ?? numero} ${anio?.slice(2) ?? ""}`.trim();
}

function etiquetaDia(fecha: string) {
  const [, mes, dia] = fecha.split("-");
  const indice = Number(mes) - 1;
  return `${Number(dia)} ${MESES[indice] ?? mes}`;
}

export default function StatsScreen() {
  const router = useRouter();
  const { token, cargando: cargandoSesion } = useSesion();
  const [rol, setRol] = useState<RolEstadisticas | undefined>(undefined);

  const stats = useRemote(
    (signal) =>
      token
        ? cargarEstadisticas(token, rol, signal)
        : Promise.resolve(null),
    [token, rol],
  );

  if (cargandoSesion) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator color={colors.brand600} />
      </View>
    );
  }

  if (!token) {
    return (
      <View style={styles.centro}>
        <Text style={[text.h3, { textAlign: "center" }]}>
          Inicia sesión para ver tus estadísticas.
        </Text>
        <Boton
          titulo="Entrar"
          onPress={() =>
            router.replace({ pathname: "/login", params: { next: "/estadisticas" } })
          }
        />
      </View>
    );
  }

  const datos = stats.datos;
  const activo = datos?.activo ?? rol ?? "comprador";

  return (
    <View style={styles.pantalla}>
      <ScreenHeader titulo="Estadísticas" subtitulo="Tus números de un vistazo" />

      {datos && datos.roles.length > 1 ? (
        <View style={styles.pestanas}>
          {datos.roles.map((opcion) => (
            <Pressable
              key={opcion}
              onPress={() => setRol(opcion)}
              style={[styles.pestana, activo === opcion && styles.pestanaActiva]}
            >
              <Text
                style={[
                  styles.pestanaTexto,
                  activo === opcion && styles.pestanaTextoActivo,
                ]}
              >
                {opcion === "comprador"
                  ? "Mis compras"
                  : opcion === "empresario"
                    ? "Mi negocio"
                    : "Mis repartos"}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      {stats.error ? (
        <ErrorState mensaje={stats.error} onReintentar={stats.recargar} />
      ) : !datos ? (
        <View style={styles.centro}>
          <ActivityIndicator color={colors.brand600} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.contenido}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={stats.cargando}
              onRefresh={stats.recargar}
              tintColor={colors.brand600}
            />
          }
        >
          <Cabecera activo={activo} />

          {activo === "comprador" && datos.comprador ? (
            <Comprador datos={datos.comprador} />
          ) : null}

          {activo === "empresario" && datos.empresario ? (
            <Empresario datos={datos.empresario} />
          ) : null}

          {activo === "mensajero" && datos.mensajero ? (
            <Mensajero datos={datos.mensajero} />
          ) : null}

          {datos[activo]?.consejos.length ? (
            <View style={styles.tarjeta}>
              <View style={styles.filaTitulo}>
                <Lightbulb size={16} color={colors.brand700} />
                <Text style={styles.tarjetaTitulo}>Consejos</Text>
              </View>
              {datos[activo]!.consejos.map((consejo) => (
                <View key={consejo} style={styles.consejoFila}>
                  <View style={styles.consejoPunto} />
                  <Text style={[text.bodySmall, { flex: 1 }]}>{consejo}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </ScrollView>
      )}
    </View>
  );
}

function Cabecera({ activo }: { activo: RolEstadisticas }) {
  const Icono =
    activo === "empresario" ? Store : activo === "mensajero" ? Bike : ShoppingBag;
  const descripcion =
    activo === "empresario"
      ? "Ventas, inventario y ritmo de tus negocios."
      : activo === "mensajero"
        ? "Entregas, tiempos e ingresos de tus repartos."
        : "Tus pedidos, gasto y negocios favoritos.";

  return (
    <View style={styles.cabecera}>
      <View style={styles.cabeceraIcono}>
        <Icono size={20} color={colors.white} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[text.h3, { color: colors.white }]}>
          {activo === "empresario"
            ? "Tu negocio"
            : activo === "mensajero"
              ? "Tus repartos"
              : "Tus compras"}
        </Text>
        <Text style={[text.caption, { color: colors.brand100 }]}>
          {descripcion}
        </Text>
      </View>
      <BarChart3 size={18} color="rgba(255,255,255,0.6)" />
    </View>
  );
}

function Cifras({
  items,
}: {
  items: { etiqueta: string; valor: string }[];
}) {
  return (
    <View style={styles.cifras}>
      {items.map((item) => (
        <View key={item.etiqueta} style={styles.cifra}>
          <Text style={styles.cifraValor}>{item.valor}</Text>
          <Text style={styles.cifraEtiqueta}>{item.etiqueta}</Text>
        </View>
      ))}
    </View>
  );
}

function Importes({ items }: { items: ImportePorMoneda[] }) {
  if (!items.length) {
    return (
      <Text style={text.bodySmall}>Todavía no hay importes registrados.</Text>
    );
  }

  return (
    <View style={{ gap: 6 }}>
      {items.map((item) => (
        <View key={item.moneda} style={styles.importeFila}>
          <Text style={text.bodySmall}>{item.moneda}</Text>
          <Text style={styles.importeValor}>
            {formatearDinero(item.total, item.moneda)}
          </Text>
        </View>
      ))}
    </View>
  );
}

function Barras({
  datos,
  etiqueta,
}: {
  datos: { etiqueta: string; valor: number }[];
  etiqueta: string;
}) {
  const maximo = Math.max(1, ...datos.map((d) => d.valor));

  return (
    <View style={{ gap: 8 }}>
      <Text style={styles.barrasEtiqueta}>{etiqueta}</Text>
      {datos.map((dato) => (
        <View key={dato.etiqueta} style={styles.barraFila}>
          <Text style={styles.barraNombre}>{dato.etiqueta}</Text>
          <View style={styles.barraPista}>
            <View
              style={[
                styles.barraRelleno,
                { width: `${Math.max(4, (dato.valor / maximo) * 100)}%` },
              ]}
            />
          </View>
          <Text style={styles.barraValor}>{formatearNumero(dato.valor)}</Text>
        </View>
      ))}
    </View>
  );
}

function Comprador({
  datos,
}: {
  datos: import("@/features/stats/api").StatsComprador;
}) {
  return (
    <>
      <View style={styles.tarjeta}>
        <Cifras
          items={[
            { etiqueta: "pedidos", valor: formatearNumero(datos.resumen.pedidos) },
            { etiqueta: "en curso", valor: formatearNumero(datos.resumen.enCurso) },
            {
              etiqueta: "entregados",
              valor: formatearNumero(datos.resumen.entregados),
            },
            {
              etiqueta: "favoritos",
              valor: formatearNumero(datos.resumen.favoritos),
            },
          ]}
        />
      </View>

      {datos.porMes.length ? (
        <View style={styles.tarjeta}>
          <Barras
            etiqueta="Pedidos por mes"
            datos={datos.porMes.map((m) => ({
              etiqueta: etiquetaMes(m.mes),
              valor: m.pedidos,
            }))}
          />
        </View>
      ) : null}

      <View style={styles.tarjeta}>
        <Text style={styles.tarjetaTitulo}>Gasto consumado</Text>
        <Importes items={datos.gastoPorMoneda} />
      </View>

      {datos.topNegocios.length ? (
        <View style={styles.tarjeta}>
          <Text style={styles.tarjetaTitulo}>Donde más compras</Text>
          {datos.topNegocios.map((negocio) => (
            <View key={negocio.slug} style={styles.importeFila}>
              <Text style={[text.bodySmall, { flex: 1 }]} numberOfLines={1}>
                {negocio.nombre}
              </Text>
              <Text style={styles.importeValor}>
                {formatearNumero(negocio.pedidos)} pedidos
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </>
  );
}

function Empresario({
  datos,
}: {
  datos: import("@/features/stats/api").StatsEmpresario;
}) {
  return (
    <>
      <View style={styles.tarjeta}>
        <Cifras
          items={[
            { etiqueta: "pedidos", valor: formatearNumero(datos.totales.pedidos) },
            { etiqueta: "unidades", valor: formatearNumero(datos.totales.unidades) },
            { etiqueta: "clientes", valor: formatearNumero(datos.totales.clientes) },
          ]}
        />
      </View>

      <View style={styles.tarjeta}>
        <Text style={styles.tarjetaTitulo}>Ingresos</Text>
        <Importes items={datos.ingresosPorMoneda} />
        {datos.proyeccion30d.length ? (
          <>
            <Text style={[styles.barrasEtiqueta, { marginTop: 8 }]}>
              Proyección a 30 días
            </Text>
            <Importes items={datos.proyeccion30d} />
          </>
        ) : null}
      </View>

      {datos.porDia.length ? (
        <View style={styles.tarjeta}>
          <Barras
            etiqueta="Pedidos últimos 14 días"
            datos={datos.porDia.map((d) => ({
              etiqueta: etiquetaDia(d.fecha),
              valor: d.pedidos,
            }))}
          />
        </View>
      ) : null}

      <View style={styles.tarjeta}>
        <Text style={styles.tarjetaTitulo}>Inventario</Text>
        <Cifras
          items={[
            {
              etiqueta: "disponibles",
              valor: formatearNumero(datos.inventario.disponibles),
            },
            {
              etiqueta: "agotados",
              valor: formatearNumero(datos.inventario.agotados),
            },
            { etiqueta: "vitrina", valor: formatearNumero(datos.inventario.vitrina) },
            {
              etiqueta: "encargo",
              valor: formatearNumero(datos.inventario.encargo),
            },
          ]}
        />
      </View>

      {datos.topProductos.length ? (
        <View style={styles.tarjeta}>
          <Text style={styles.tarjetaTitulo}>Productos más vendidos</Text>
          {datos.topProductos.map((producto) => (
            <View key={producto.nombre} style={styles.importeFila}>
              <Text style={[text.bodySmall, { flex: 1 }]} numberOfLines={1}>
                {producto.nombre}
              </Text>
              <Text style={styles.importeValor}>
                {formatearNumero(producto.unidades)} uds
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      {datos.porNegocio.length ? (
        <View style={styles.tarjeta}>
          <Text style={styles.tarjetaTitulo}>Por negocio</Text>
          {datos.porNegocio.map((negocio) => (
            <View key={negocio.id} style={styles.negocioFila}>
              <Text style={text.bodySmall} numberOfLines={1}>
                {negocio.nombre}
              </Text>
              <Text style={text.caption}>
                {formatearNumero(negocio.pedidos)} pedidos ·{" "}
                {formatearNumero(negocio.unidades)} uds
              </Text>
              <Importes items={negocio.ingresos} />
            </View>
          ))}
        </View>
      ) : null}
    </>
  );
}

function Mensajero({
  datos,
}: {
  datos: import("@/features/stats/api").StatsMensajero;
}) {
  return (
    <>
      <View style={styles.tarjeta}>
        <Cifras
          items={[
            {
              etiqueta: "entregas",
              valor: formatearNumero(datos.totales.entregas),
            },
            { etiqueta: "en curso", valor: formatearNumero(datos.totales.enCurso) },
            {
              etiqueta: "por cobrar",
              valor: formatearNumero(datos.totales.cobrosPendientes),
            },
            {
              etiqueta: "tiempo medio",
              valor:
                datos.tiempoMedioMin != null
                  ? `${datos.tiempoMedioMin} min`
                  : "—",
            },
          ]}
        />
      </View>

      <View style={styles.tarjeta}>
        <Text style={styles.tarjetaTitulo}>Ingresos</Text>
        <Importes items={datos.ingresosPorMoneda} />
        {datos.ingresos14dPorMoneda.length ? (
          <>
            <Text style={[styles.barrasEtiqueta, { marginTop: 8 }]}>
              Últimos 14 días
            </Text>
            <Importes items={datos.ingresos14dPorMoneda} />
          </>
        ) : null}
      </View>

      {datos.porDia.length ? (
        <View style={styles.tarjeta}>
          <Barras
            etiqueta="Entregas últimos 14 días"
            datos={datos.porDia.map((d) => ({
              etiqueta: etiquetaDia(d.fecha),
              valor: d.entregas,
            }))}
          />
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  centro: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    padding: 24,
    backgroundColor: colors.background,
  },
  pestanas: {
    flexDirection: "row",
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: colors.surface,
  },
  pestana: {
    flex: 1,
    height: 34,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  pestanaActiva: {
    backgroundColor: colors.brand600,
    borderColor: colors.brand600,
  },
  pestanaTexto: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.textMuted,
  },
  pestanaTextoActivo: { color: colors.white },
  contenido: { padding: 16, paddingBottom: 60, gap: 14 },
  cabecera: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.brand700,
    borderRadius: radius.lg,
    padding: 16,
    ...shadows.card,
  },
  cabeceraIcono: {
    height: 40,
    width: 40,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  tarjeta: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    gap: 10,
    ...shadows.card,
  },
  tarjetaTitulo: { fontFamily: fonts.bold, fontSize: 13, color: colors.ink },
  filaTitulo: { flexDirection: "row", alignItems: "center", gap: 7 },
  cifras: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  cifra: {
    flexGrow: 1,
    minWidth: "40%",
    backgroundColor: colors.background,
    borderRadius: radius.md,
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: "center",
  },
  cifraValor: {
    fontFamily: fonts.bold,
    fontSize: 20,
    color: colors.ink,
  },
  cifraEtiqueta: {
    fontFamily: fonts.medium,
    fontSize: 10.5,
    color: colors.textMuted,
    marginTop: 2,
    textTransform: "uppercase",
  },
  importeFila: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  importeValor: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.ink,
  },
  barrasEtiqueta: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.textMuted,
  },
  barraFila: { flexDirection: "row", alignItems: "center", gap: 8 },
  barraNombre: {
    width: 52,
    fontFamily: fonts.medium,
    fontSize: 10,
    color: colors.textMuted,
  },
  barraPista: {
    flex: 1,
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
    overflow: "hidden",
  },
  barraRelleno: {
    height: "100%",
    borderRadius: radius.pill,
    backgroundColor: colors.brand500,
  },
  barraValor: {
    width: 26,
    textAlign: "right",
    fontFamily: fonts.semibold,
    fontSize: 10.5,
    color: colors.ink,
  },
  consejoFila: { flexDirection: "row", gap: 8, alignItems: "flex-start" },
  consejoPunto: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 5,
    backgroundColor: colors.brand500,
  },
  negocioFila: {
    gap: 5,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
});