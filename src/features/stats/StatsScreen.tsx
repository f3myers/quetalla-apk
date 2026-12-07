import { useRouter } from "expo-router";
import {
  BarChart3,
  Bike,
  Lightbulb,
  ShoppingBag,
  Store,
} from "lucide-react-native";
import { useState } from "react";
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
import { BarChart, LineChart, PieChart } from "react-native-gifted-charts";
import Aparecer from "@/components/ui/Aparecer";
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

const PALETA = [
  colors.brand500,
  colors.brand300,
  colors.warning,
  colors.success,
  colors.danger,
  colors.brand700,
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

function bonitoEstado(estado: string) {
  const limpio = estado.replace(/_/g, " ");
  return limpio.charAt(0).toUpperCase() + limpio.slice(1);
}

function useAnchoGrafico() {
  const { width } = useWindowDimensions();
  return Math.max(200, Math.min(width - 78, 520));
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
          <Aparecer>
            <Cabecera activo={activo} />
          </Aparecer>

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
            <Aparecer delay={320}>
              <View style={styles.tarjeta}>
                <View style={styles.filaTitulo}>
                  <Lightbulb size={16} color={colors.warning} />
                  <Text style={styles.tarjetaTitulo}>Consejos</Text>
                </View>
                {datos[activo]!.consejos.map((consejo) => (
                  <View key={consejo} style={styles.consejoFila}>
                    <View style={styles.consejoPunto} />
                    <Text style={[text.bodySmall, { flex: 1 }]}>{consejo}</Text>
                  </View>
                ))}
              </View>
            </Aparecer>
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

function GraficoBarras({
  etiqueta,
  datos,
}: {
  etiqueta: string;
  datos: { etiqueta: string; valor: number }[];
}) {
  const ancho = useAnchoGrafico();
  const maximo = Math.max(1, ...datos.map((d) => d.valor));
  const comprimir = datos.length > 8;

  return (
    <View style={styles.graficoCaja}>
      <Text style={styles.graficoEtiqueta}>{etiqueta}</Text>
      <BarChart
        data={datos.map((dato, indice) => ({
          value: dato.valor,
          label:
            comprimir && indice % 2 === 1 ? "" : dato.etiqueta,
          frontColor: colors.brand500,
        }))}
        width={ancho}
        height={150}
        barWidth={Math.max(7, Math.min(20, ancho / (datos.length * 1.9)))}
        spacing={Math.max(6, Math.min(26, ancho / (datos.length * 2.5)))}
        initialSpacing={6}
        endSpacing={4}
        barBorderRadius={5}
        maxValue={Math.ceil(maximo * 1.2)}
        noOfSections={3}
        yAxisThickness={0}
        xAxisThickness={1}
        xAxisColor={colors.line}
        rulesColor={colors.line}
        rulesType="dashed"
        yAxisTextStyle={{ color: colors.textSoft, fontSize: 9 }}
        xAxisLabelTextStyle={{ color: colors.textMuted, fontSize: 8.5 }}
        disablePress
        isAnimated
        animationDuration={650}
      />
    </View>
  );
}

function GraficoLinea({
  etiqueta,
  datos,
}: {
  etiqueta: string;
  datos: { etiqueta: string; valor: number }[];
}) {
  const ancho = useAnchoGrafico();
  const comprimir = datos.length > 7;

  return (
    <View style={styles.graficoCaja}>
      <Text style={styles.graficoEtiqueta}>{etiqueta}</Text>
      <LineChart
        data={datos.map((dato, indice) => ({
          value: dato.valor,
          label: comprimir && indice % 3 !== 0 ? "" : dato.etiqueta,
        }))}
        width={ancho}
        height={150}
        areaChart
        curved
        color={colors.brand600}
        thickness={2.5}
        startFillColor={colors.brand400}
        endFillColor={colors.brand100}
        startOpacity={0.45}
        endOpacity={0.05}
        hideDataPoints={datos.length > 9}
        dataPointsColor={colors.brand600}
        dataPointsRadius={3}
        yAxisThickness={0}
        xAxisThickness={1}
        xAxisColor={colors.line}
        rulesColor={colors.line}
        rulesType="dashed"
        noOfSections={3}
        yAxisTextStyle={{ color: colors.textSoft, fontSize: 9 }}
        xAxisLabelTextStyle={{ color: colors.textMuted, fontSize: 8.5 }}
        initialSpacing={10}
        endSpacing={10}
        spacing={Math.max(12, ancho / Math.max(datos.length, 1))}
        disableScroll
        isAnimated
        animationDuration={650}
      />
    </View>
  );
}

function GraficoDonut({
  etiqueta,
  datos,
  centro = "total",
}: {
  etiqueta: string;
  datos: { etiqueta: string; valor: number }[];
  centro?: string;
}) {
  const visibles = datos.filter((dato) => dato.valor > 0);

  if (!visibles.length) {
    return (
      <View style={styles.graficoCaja}>
        <Text style={styles.graficoEtiqueta}>{etiqueta}</Text>
        <Text style={text.bodySmall}>Sin datos todavía.</Text>
      </View>
    );
  }

  const total = visibles.reduce((suma, dato) => suma + dato.valor, 0);

  return (
    <View style={styles.graficoCaja}>
      <Text style={styles.graficoEtiqueta}>{etiqueta}</Text>
      <View style={styles.donutFila}>
        <PieChart
          data={visibles.map((dato, indice) => ({
            value: dato.valor,
            color: PALETA[indice % PALETA.length],
          }))}
          donut
          radius={64}
          innerRadius={41}
          innerCircleColor={colors.surface}
          centerLabelComponent={() => (
            <View style={{ alignItems: "center" }}>
              <Text style={styles.donutTotal}>{formatearNumero(total)}</Text>
              <Text style={styles.donutSub}>{centro}</Text>
            </View>
          )}
        />
        <View style={styles.leyenda}>
          {visibles.map((dato, indice) => (
            <View key={dato.etiqueta} style={styles.leyendaFila}>
              <View
                style={[
                  styles.leyendaPunto,
                  { backgroundColor: PALETA[indice % PALETA.length] },
                ]}
              />
              <Text style={[text.caption, { flex: 1 }]} numberOfLines={1}>
                {dato.etiqueta}
              </Text>
              <Text style={styles.importeValor}>
                {formatearNumero(dato.valor)}
              </Text>
            </View>
          ))}
        </View>
      </View>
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
      <Aparecer delay={60}>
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
      </Aparecer>

      {datos.porMes.length ? (
        <Aparecer delay={120}>
          <View style={styles.tarjeta}>
            <GraficoBarras
              etiqueta="Pedidos por mes"
              datos={datos.porMes.map((m) => ({
                etiqueta: etiquetaMes(m.mes),
                valor: m.pedidos,
              }))}
            />
          </View>
        </Aparecer>
      ) : null}

      {datos.estados.length ? (
        <Aparecer delay={180}>
          <View style={styles.tarjeta}>
            <GraficoDonut
              etiqueta="Estado de tus pedidos"
              centro="pedidos"
              datos={datos.estados.map((e) => ({
                etiqueta: bonitoEstado(e.estado),
                valor: e.total,
              }))}
            />
          </View>
        </Aparecer>
      ) : null}

      <Aparecer delay={240}>
        <View style={styles.tarjeta}>
          <Text style={styles.tarjetaTitulo}>Gasto consumado</Text>
          <Importes items={datos.gastoPorMoneda} />
        </View>
      </Aparecer>

      {datos.topNegocios.length ? (
        <Aparecer delay={300}>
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
        </Aparecer>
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
      <Aparecer delay={60}>
        <View style={styles.tarjeta}>
          <Cifras
            items={[
              { etiqueta: "pedidos", valor: formatearNumero(datos.totales.pedidos) },
              { etiqueta: "unidades", valor: formatearNumero(datos.totales.unidades) },
              { etiqueta: "clientes", valor: formatearNumero(datos.totales.clientes) },
            ]}
          />
        </View>
      </Aparecer>

      <Aparecer delay={120}>
        <View style={styles.tarjeta}>
          <Text style={styles.tarjetaTitulo}>Ingresos</Text>
          <Importes items={datos.ingresosPorMoneda} />
          {datos.proyeccion30d.length ? (
            <>
              <Text style={[styles.graficoEtiqueta, { marginTop: 8 }]}>
                Proyección a 30 días
              </Text>
              <Importes items={datos.proyeccion30d} />
            </>
          ) : null}
        </View>
      </Aparecer>

      {datos.porDia.length ? (
        <Aparecer delay={180}>
          <View style={styles.tarjeta}>
            <GraficoLinea
              etiqueta="Ritmo de ventas · últimos 14 días"
              datos={datos.porDia.map((d) => ({
                etiqueta: etiquetaDia(d.fecha),
                valor: d.pedidos,
              }))}
            />
          </View>
        </Aparecer>
      ) : null}

      <Aparecer delay={240}>
        <View style={styles.tarjeta}>
          <GraficoDonut
            etiqueta="Inventario"
            centro="productos"
            datos={[
              {
                etiqueta: "Disponibles",
                valor: datos.inventario.disponibles,
              },
              { etiqueta: "Agotados", valor: datos.inventario.agotados },
              { etiqueta: "Vitrina", valor: datos.inventario.vitrina },
              { etiqueta: "Encargo", valor: datos.inventario.encargo },
            ]}
          />
        </View>
      </Aparecer>

      {datos.topProductos.length ? (
        <Aparecer delay={300}>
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
        </Aparecer>
      ) : null}

      {datos.porNegocio.length ? (
        <Aparecer delay={360}>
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
        </Aparecer>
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
      <Aparecer delay={60}>
        <View style={styles.tarjeta}>
          <Cifras
            items={[
              {
                etiqueta: "entregas",
                valor: formatearNumero(datos.totales.entregas),
              },
              {
                etiqueta: "en curso",
                valor: formatearNumero(datos.totales.enCurso),
              },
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
      </Aparecer>

      <Aparecer delay={120}>
        <View style={styles.tarjeta}>
          <Text style={styles.tarjetaTitulo}>Ingresos</Text>
          <Importes items={datos.ingresosPorMoneda} />
          {datos.ingresos14dPorMoneda.length ? (
            <>
              <Text style={[styles.graficoEtiqueta, { marginTop: 8 }]}>
                Últimos 14 días
              </Text>
              <Importes items={datos.ingresos14dPorMoneda} />
            </>
          ) : null}
        </View>
      </Aparecer>

      {datos.porDia.length ? (
        <Aparecer delay={180}>
          <View style={styles.tarjeta}>
            <GraficoLinea
              etiqueta="Entregas · últimos 14 días"
              datos={datos.porDia.map((d) => ({
                etiqueta: etiquetaDia(d.fecha),
                valor: d.entregas,
              }))}
            />
          </View>
        </Aparecer>
      ) : null}

      {datos.estados.length ? (
        <Aparecer delay={240}>
          <View style={styles.tarjeta}>
            <GraficoDonut
              etiqueta="Estado de los repartos"
              centro="repartos"
              datos={datos.estados.map((e) => ({
                etiqueta: bonitoEstado(e.estado),
                valor: e.total,
              }))}
            />
          </View>
        </Aparecer>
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
  graficoCaja: { gap: 8 },
  graficoEtiqueta: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.textMuted,
  },
  donutFila: { flexDirection: "row", alignItems: "center", gap: 12 },
  donutTotal: { fontFamily: fonts.bold, fontSize: 17, color: colors.ink },
  donutSub: {
    fontFamily: fonts.medium,
    fontSize: 9.5,
    color: colors.textMuted,
    textTransform: "uppercase",
  },
  leyenda: { flex: 1, gap: 7 },
  leyendaFila: { flexDirection: "row", alignItems: "center", gap: 7 },
  leyendaPunto: { width: 9, height: 9, borderRadius: 3 },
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