import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Briefcase,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Settings2,
  Store,
  Trash2,
  Wrench,
  X,
} from "lucide-react-native";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Boton from "@/components/ui/Boton";
import Aparecer from "@/components/ui/Aparecer";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { ErrorState } from "@/components/ui/States";
import { useSesion } from "@/features/auth/SessionProvider";
import {
  EventoForm,
  EmpleoForm,
  ProductoForm,
  ServicioForm,
} from "@/features/panels/FormulariosPropios";
import {
  cambiarActivaEmpleoPropio,
  cambiarDisponibleServicioPropio,
  cambiarEstadoProductoPropio,
  cargarCatalogosEmpresario,
  eliminarEmpleoPropio,
  eliminarEventoPropio,
  eliminarProductoPropio,
  eliminarServicioPropio,
  listarEmpleosPropios,
  listarEventosPropios,
  listarProductosPropios,
  listarServiciosPropios,
  obtenerNegocioPropio,
  type EventoPropio,
  type OfertaPropia,
  type ProductoPropio,
  type ServicioPropio,
} from "@/features/panels/api";
import { fechaCorta } from "@/lib/fecha";
import { formatearDinero, formatearRangoSalario } from "@/lib/money";
import { useRemote } from "@/services/useRemote";
import { colors, fonts, radius, shadows, text } from "@/theme";

type Pestana = "productos" | "servicios" | "empleos" | "eventos" | "negocio";

type FormAbierto =
  | { tipo: "producto"; item: ProductoPropio | null }
  | { tipo: "servicio"; item: ServicioPropio | null }
  | { tipo: "empleo"; item: OfertaPropia | null }
  | { tipo: "evento"; item: EventoPropio | null };

const PESTANAS: { clave: Pestana; etiqueta: string }[] = [
  { clave: "productos", etiqueta: "Productos" },
  { clave: "servicios", etiqueta: "Servicios" },
  { clave: "empleos", etiqueta: "Empleos" },
  { clave: "eventos", etiqueta: "Eventos" },
  { clave: "negocio", etiqueta: "Negocio" },
];

export default function NegocioGestionScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const { token, cargando } = useSesion();
  const [pestana, setPestana] = useState<Pestana>("productos");
  const [form, setForm] = useState<FormAbierto | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [fallo, setFallo] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState<string | null>(null);

  const negocio = useRemote(
    (signal) =>
      token && id
        ? obtenerNegocioPropio(token, id, signal)
        : Promise.resolve(null),
    [token, id],
  );

  const catalogos = useRemote(
    (signal) =>
      token ? cargarCatalogosEmpresario(token, signal) : Promise.resolve(null),
    [token],
  );

  const productos = useRemote(
    (signal) =>
      token && id
        ? listarProductosPropios(token, id, signal)
        : Promise.resolve([]),
    [token, id],
  );

  const servicios = useRemote(
    (signal) =>
      token && id
        ? listarServiciosPropios(token, id, signal)
        : Promise.resolve([]),
    [token, id],
  );

  const empleos = useRemote(
    (signal) =>
      token ? listarEmpleosPropios(token, signal) : Promise.resolve([]),
    [token],
  );

  const eventos = useRemote(
    (signal) =>
      token ? listarEventosPropios(token, signal) : Promise.resolve([]),
    [token],
  );

  const misEmpleos = useMemo(
    () => (empleos.datos ?? []).filter((item) => item.negocioId === id),
    [empleos.datos, id],
  );

  const misEventos = useMemo(
    () => (eventos.datos ?? []).filter((item) => item.negocioId === id),
    [eventos.datos, id],
  );

  function avisar(mensaje: string) {
    setFallo(null);
    setAviso(mensaje);
    setTimeout(() => setAviso(null), 3200);
  }

  function fallar(mensaje: string) {
    setAviso(null);
    setFallo(mensaje);
    setTimeout(() => setFallo(null), 4600);
  }

  async function ejecutar(clave: string, accion: () => Promise<unknown>, exito: string) {
    setOcupado(clave);

    try {
      await accion();
      avisar(exito);
    } catch (error) {
      fallar(
        error instanceof Error ? error.message : "No se pudo completar la acción.",
      );
    } finally {
      setOcupado(null);
    }
  }

  function confirmarEliminar(
    nombre: string,
    clave: string,
    accion: () => Promise<unknown>,
    recargar: () => void,
  ) {
    Alert.alert(
      `Eliminar ${nombre}`,
      "Esta acción no se puede deshacer.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => {
            void ejecutar(clave, accion, `${nombre} eliminado.`).then(recargar);
          },
        },
      ],
    );
  }

  const recargarTodo = () => {
    negocio.recargar();
    productos.recargar();
    servicios.recargar();
    empleos.recargar();
    eventos.recargar();
  };

  if (cargando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator color={colors.brand600} />
      </View>
    );
  }

  if (!token || !id) {
    return (
      <View style={styles.centro}>
        <Text style={[text.h3, { textAlign: "center" }]}>
          Inicia sesión para gestionar tu negocio.
        </Text>
        <Boton titulo="Entrar" onPress={() => router.replace("/login")} />
      </View>
    );
  }

  if (negocio.cargando && !negocio.datos) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator color={colors.brand600} />
      </View>
    );
  }

  if (negocio.error || !negocio.datos) {
    return (
      <View style={styles.pantalla}>
        <ScreenHeader titulo="Mi negocio" />
        <ErrorState
          mensaje={negocio.error ?? "No encontramos ese negocio."}
          onReintentar={negocio.recargar}
        />
      </View>
    );
  }

  const datos = negocio.datos;
  const catalogosListos = catalogos.datos;
  // El negocio suspendido se puede consultar, pero no editar ni publicar.
  const bloqueado = datos.suspendido;

  return (
    <View style={styles.pantalla}>
      <ScreenHeader
        titulo={datos.nombre}
        subtitulo={`${datos.municipio} · ${
          datos.estadoVerificacion ?? "pendiente"
        }`}
        accion={
          bloqueado ? undefined : (
            <Pressable
              onPress={() => router.push(`/panel/negocio/${id}/editar`)}
              style={styles.iconoBoton}
              accessibilityRole="button"
              accessibilityLabel="Editar negocio"
            >
              <Settings2 size={17} color={colors.brand700} />
            </Pressable>
          )
        }
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.pestanas}
        style={styles.pestanasScroll}
      >
        {PESTANAS.map((opcion) => {
          const activa = opcion.clave === pestana;
          const cuenta =
            opcion.clave === "productos"
              ? productos.datos?.length
              : opcion.clave === "servicios"
                ? servicios.datos?.length
                : opcion.clave === "empleos"
                  ? misEmpleos.length
                  : opcion.clave === "eventos"
                    ? misEventos.length
                    : undefined;

          return (
            <Pressable
              key={opcion.clave}
              onPress={() => setPestana(opcion.clave)}
              style={[styles.pestana, activa && styles.pestanaActiva]}
            >
              <Text
                style={[styles.pestanaTexto, activa && styles.pestanaTextoActivo]}
              >
                {opcion.etiqueta}
                {cuenta !== undefined ? ` (${cuenta})` : ""}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contenido}
        refreshControl={
          <RefreshControl
            refreshing={
              negocio.cargando ||
              productos.cargando ||
              servicios.cargando ||
              empleos.cargando ||
              eventos.cargando
            }
            onRefresh={recargarTodo}
            tintColor={colors.brand600}
          />
        }
      >
        {bloqueado ? (
          <View style={styles.avisoSuspension}>
            <Text style={styles.avisoSuspensionTitulo}>
              Negocio suspendido
            </Text>
            <Text style={styles.avisoSuspensionTexto}>
              {datos.motivoSuspension ??
                "Un administrador suspendió este negocio."}{" "}
              No puedes editarlo ni publicar contenido hasta que lo restauren.
            </Text>
          </View>
        ) : null}

        {pestana === "productos" ? (
          <Seccion
            titulo="Productos del catálogo"
            onNuevo={
              bloqueado ? undefined : () => setForm({ tipo: "producto", item: null })
            }
            nuevoTexto="Nuevo producto"
            cargando={productos.cargando}
            error={productos.error}
            onReintentar={productos.recargar}
            vacio={
              (productos.datos ?? []).length === 0
                ? "Aún no hay productos. Publica el primero para aparecer en Inicio."
                : null
            }
          >
            {(productos.datos ?? []).map((producto) => (
              <TarjetaSimple
                key={producto.id}
                titulo={producto.nombre}
                subtitulo={`${producto.categoria} · ${formatearDinero(
                  producto.precio,
                  producto.moneda,
                )}${
                  producto.descuento
                    ? ` · -${producto.descuento}%`
                    : ""
                }`}
                etiqueta={PRODUCTO_ETIQUETA[producto.estado]}
                tono={producto.estado === "disponible" ? "success" : "neutral"}
                bloqueado={bloqueado}
                acciones={[
                  {
                    clave: "editar",
                    icono: <Pencil size={14} color={colors.brand700} />,
                    onPress: () => setForm({ tipo: "producto", item: producto }),
                  },
                  {
                    clave: "estado",
                    icono: <Clock3 size={14} color={colors.brand700} />,
                    cargando: ocupado === `prod-${producto.id}`,
                    onPress: () =>
                      void ejecutar(
                        `prod-${producto.id}`,
                        () =>
                          cambiarEstadoProductoPropio(
                            token,
                            producto.id,
                            producto.estado === "agotado"
                              ? "disponible"
                              : "agotado",
                          ),
                        producto.estado === "agotado"
                          ? "Producto disponible de nuevo."
                          : "Producto marcado como agotado.",
                      ).then(productos.recargar),
                  },
                  {
                    clave: "eliminar",
                    icono: <Trash2 size={14} color={colors.dangerText} />,
                    onPress: () =>
                      confirmarEliminar(
                        producto.nombre,
                        `prod-del-${producto.id}`,
                        () => eliminarProductoPropio(token, producto.id),
                        productos.recargar,
                      ),
                  },
                ]}
              />
            ))}
          </Seccion>
        ) : null}

        {pestana === "servicios" ? (
          <Seccion
            titulo="Servicios que ofreces"
            onNuevo={
              bloqueado ? undefined : () => setForm({ tipo: "servicio", item: null })
            }
            nuevoTexto="Nuevo servicio"
            cargando={servicios.cargando}
            error={servicios.error}
            onReintentar={servicios.recargar}
            vacio={
              (servicios.datos ?? []).length === 0
                ? "Aún no hay servicios publicados."
                : null
            }
          >
            {(servicios.datos ?? []).map((servicio) => (
              <TarjetaSimple
                key={servicio.id}
                titulo={servicio.nombre}
                subtitulo={`${servicio.categoria}${
                  servicio.precio != null
                    ? ` · ${formatearDinero(servicio.precio, servicio.moneda)}`
                    : ""
                }${
                  servicio.duracionMinutos
                    ? ` · ${servicio.duracionMinutos} min`
                    : ""
                }`}
                etiqueta={servicio.disponible ? "Disponible" : "Pausado"}
                tono={servicio.disponible ? "success" : "neutral"}
                bloqueado={bloqueado}
                acciones={[
                  {
                    clave: "editar",
                    icono: <Pencil size={14} color={colors.brand700} />,
                    onPress: () => setForm({ tipo: "servicio", item: servicio }),
                  },
                  {
                    clave: "disponible",
                    icono: <Check size={14} color={colors.brand700} />,
                    cargando: ocupado === `serv-${servicio.id}`,
                    onPress: () =>
                      void ejecutar(
                        `serv-${servicio.id}`,
                        () =>
                          cambiarDisponibleServicioPropio(
                            token,
                            servicio.id,
                            !servicio.disponible,
                          ),
                        servicio.disponible
                          ? "Servicio pausado."
                          : "Servicio disponible de nuevo.",
                      ).then(servicios.recargar),
                  },
                  {
                    clave: "eliminar",
                    icono: <Trash2 size={14} color={colors.dangerText} />,
                    onPress: () =>
                      confirmarEliminar(
                        servicio.nombre,
                        `serv-del-${servicio.id}`,
                        () => eliminarServicioPropio(token, servicio.id),
                        servicios.recargar,
                      ),
                  },
                ]}
              />
            ))}
          </Seccion>
        ) : null}

        {pestana === "empleos" ? (
          <Seccion
            titulo="Ofertas de empleo"
            onNuevo={
              bloqueado ? undefined : () => setForm({ tipo: "empleo", item: null })
            }
            nuevoTexto="Nueva oferta"
            cargando={empleos.cargando}
            error={empleos.error}
            onReintentar={empleos.recargar}
            vacio={
              misEmpleos.length === 0
                ? "Aún no has publicado ofertas para este negocio."
                : null
            }
          >
            {misEmpleos.map((oferta) => (
              <TarjetaSimple
                key={oferta.id}
                titulo={oferta.puesto}
                subtitulo={`${formatearRangoSalario(
                  oferta.salarioMinimo,
                  oferta.salarioMaximo,
                  oferta.moneda,
                )}${oferta.fechaLimite ? ` · hasta ${oferta.fechaLimite}` : ""}`}
                etiqueta={oferta.activa ? "Abierta" : "Cerrada"}
                tono={oferta.activa ? "success" : "neutral"}
                bloqueado={bloqueado}
                acciones={[
                  {
                    clave: "editar",
                    icono: <Pencil size={14} color={colors.brand700} />,
                    onPress: () => setForm({ tipo: "empleo", item: oferta }),
                  },
                  {
                    clave: "activa",
                    icono: <Check size={14} color={colors.brand700} />,
                    cargando: ocupado === `emp-${oferta.id}`,
                    onPress: () =>
                      void ejecutar(
                        `emp-${oferta.id}`,
                        () =>
                          cambiarActivaEmpleoPropio(
                            token,
                            oferta.id,
                            !oferta.activa,
                          ),
                        oferta.activa
                          ? "Oferta cerrada."
                          : "Oferta abierta de nuevo.",
                      ).then(empleos.recargar),
                  },
                  {
                    clave: "eliminar",
                    icono: <Trash2 size={14} color={colors.dangerText} />,
                    onPress: () =>
                      confirmarEliminar(
                        oferta.puesto,
                        `emp-del-${oferta.id}`,
                        () => eliminarEmpleoPropio(token, oferta.id),
                        empleos.recargar,
                      ),
                  },
                ]}
              />
            ))}
          </Seccion>
        ) : null}

        {pestana === "eventos" ? (
          <Seccion
            titulo="Próximos eventos"
            onNuevo={
              bloqueado ? undefined : () => setForm({ tipo: "evento", item: null })
            }
            nuevoTexto="Nuevo evento"
            cargando={eventos.cargando}
            error={eventos.error}
            onReintentar={eventos.recargar}
            vacio={
              misEventos.length === 0
                ? "Aún no has publicado eventos para este negocio."
                : null
            }
          >
            {misEventos.map((evento) => (
              <TarjetaSimple
                key={evento.id}
                titulo={evento.titulo}
                subtitulo={`${fechaCorta(evento.fecha)}${
                  evento.hora ? ` · ${evento.hora}` : ""
                } · ${
                  evento.precio != null
                    ? formatearDinero(evento.precio, evento.moneda)
                    : "Gratis"
                }`}
                etiqueta="Publicado"
                tono="brand"
                bloqueado={bloqueado}
                acciones={[
                  {
                    clave: "editar",
                    icono: <Pencil size={14} color={colors.brand700} />,
                    onPress: () => setForm({ tipo: "evento", item: evento }),
                  },
                  {
                    clave: "eliminar",
                    icono: <Trash2 size={14} color={colors.dangerText} />,
                    onPress: () =>
                      confirmarEliminar(
                        evento.titulo,
                        `eve-del-${evento.id}`,
                        () => eliminarEventoPropio(token, evento.id),
                        eventos.recargar,
                      ),
                  },
                ]}
              />
            ))}
          </Seccion>
        ) : null}

        {pestana === "negocio" ? (
          <View style={styles.negocioCaja}>
            <View style={styles.negocioCabecera}>
              <Store size={18} color={colors.brand700} />
              <Text style={[text.h3, { flex: 1 }]}>{datos.nombre}</Text>
            </View>
            <Text style={text.bodySmall}>{datos.descripcionCorta}</Text>
            <View style={styles.datoFila}>
              <MapPin size={14} color={colors.textSoft} />
              <Text style={text.caption}>{datos.direccion}</Text>
            </View>
            <View style={styles.datoFila}>
              <Briefcase size={14} color={colors.textSoft} />
              <Text style={text.caption}>
                {datos.municipio} · {datos.tipo}
              </Text>
            </View>
            <View style={styles.datoFila}>
              <Package size={14} color={colors.textSoft} />
              <Text style={text.caption}>
                {productos.datos?.length ?? 0} productos ·{" "}
                {servicios.datos?.length ?? 0} servicios
              </Text>
            </View>
            <View style={styles.datoFila}>
              <CalendarDays size={14} color={colors.textSoft} />
              <Text style={text.caption}>
                {misEmpleos.length} ofertas · {misEventos.length} eventos
              </Text>
            </View>

            {!bloqueado ? (
              <>
                <Boton
                  titulo="Editar datos y portada"
                  icono={<Pencil size={15} color={colors.white} />}
                  onPress={() => router.push(`/panel/negocio/${id}/editar`)}
                />
                <Boton
                  titulo="Ver ficha pública"
                  variante="secundario"
                  onPress={() => router.push(`/negocio/${datos.slug}`)}
                />
              </>
            ) : null}
          </View>
        ) : null}
      </ScrollView>

      {aviso || fallo ? (
        <View style={[styles.toast, fallo ? styles.toastFallo : styles.toastOk]}>
          <Text style={styles.toastTexto}>{fallo ?? aviso}</Text>
        </View>
      ) : null}

      {form?.tipo === "producto" && catalogosListos ? (
        <ProductoForm
          key={form.item?.id ?? "nuevo-producto"}
          negocioId={id}
          catalogos={catalogosListos}
          inicial={form.item}
          onClose={() => setForm(null)}
          onSaved={() => {
            productos.recargar();
            negocio.recargar();
          }}
        />
      ) : null}

      {form?.tipo === "servicio" && catalogosListos ? (
        <ServicioForm
          key={form.item?.id ?? "nuevo-servicio"}
          negocioId={id}
          catalogos={catalogosListos}
          inicial={form.item}
          onClose={() => setForm(null)}
          onSaved={() => {
            servicios.recargar();
            negocio.recargar();
          }}
        />
      ) : null}

      {form?.tipo === "empleo" && catalogosListos ? (
        <EmpleoForm
          key={form.item?.id ?? "nuevo-empleo"}
          negocioId={id}
          catalogos={catalogosListos}
          inicial={form.item}
          onClose={() => setForm(null)}
          onSaved={() => {
            empleos.recargar();
            negocio.recargar();
          }}
        />
      ) : null}

      {form?.tipo === "evento" && catalogosListos ? (
        <EventoForm
          key={form.item?.id ?? "nuevo-evento"}
          negocioId={id}
          catalogos={catalogosListos}
          inicial={form.item}
          onClose={() => setForm(null)}
          onSaved={() => {
            eventos.recargar();
            negocio.recargar();
          }}
        />
      ) : null}
    </View>
  );
}

const PRODUCTO_ETIQUETA: Record<string, string> = {
  disponible: "Disponible",
  encargo: "Por encargo",
  vitrina: "Solo vitrina",
  agotado: "Agotado",
};

function Seccion({
  titulo,
  nuevoTexto,
  onNuevo,
  cargando,
  error,
  onReintentar,
  vacio,
  children,
}: {
  titulo: string;
  nuevoTexto: string;
  onNuevo?: () => void;
  cargando: boolean;
  error: string | null;
  onReintentar: () => void;
  vacio: string | null;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.seccion}>
      <View style={styles.seccionCabecera}>
        <Text style={[text.h3, { flex: 1 }]}>{titulo}</Text>
        {onNuevo ? (
          <Pressable onPress={onNuevo} style={styles.nuevoBoton}>
            <Plus size={14} color={colors.white} strokeWidth={2.6} />
            <Text style={styles.nuevoTexto}>{nuevoTexto}</Text>
          </Pressable>
        ) : null}
      </View>

      {cargando ? (
        <ActivityIndicator color={colors.brand600} style={{ marginTop: 12 }} />
      ) : error ? (
        <View style={styles.errorCaja}>
          <Text style={styles.errorTexto}>{error}</Text>
          <Pressable onPress={onReintentar} style={styles.reintentarBoton}>
            <RefreshCw size={13} color={colors.brand700} />
            <Text style={styles.reintentarTexto}>Reintentar</Text>
          </Pressable>
        </View>
      ) : vacio ? (
        <View style={styles.vacioCaja}>
          <Text style={[text.bodySmall, { textAlign: "center" }]}>{vacio}</Text>
        </View>
      ) : (
        children
      )}
    </View>
  );
}

type AccionTarjeta = {
  clave: string;
  icono: React.ReactNode;
  onPress: () => void;
  cargando?: boolean;
};

function TarjetaSimple({
  titulo,
  subtitulo,
  etiqueta,
  tono,
  acciones,
  bloqueado,
}: {
  titulo: string;
  subtitulo: string;
  etiqueta: string;
  tono: "success" | "neutral" | "brand";
  acciones: AccionTarjeta[];
  bloqueado?: boolean;
}) {
  return (
    <Aparecer>
      <View style={styles.tarjeta}>
        <View style={{ flex: 1 }}>
          <Text style={[text.card, { fontSize: 13 }]} numberOfLines={1}>
            {titulo}
          </Text>
          <Text style={text.caption} numberOfLines={2}>
            {subtitulo}
          </Text>
          <View
            style={[
              styles.pill,
              tono === "success" && styles.pillSuccess,
              tono === "brand" && styles.pillBrand,
            ]}
          >
            <Text
              style={[
                styles.pillTexto,
                tono === "success" && styles.pillTextoSuccess,
                tono === "brand" && styles.pillTextoBrand,
              ]}
            >
              {etiqueta}
            </Text>
          </View>
        </View>

        <View style={styles.acciones}>
          {bloqueado
            ? null
            : acciones.map((accion) => (
            <Pressable
              key={accion.clave}
              onPress={accion.onPress}
              disabled={accion.cargando}
              style={styles.accionBoton}
              accessibilityRole="button"
            >
              {accion.cargando ? (
                <ActivityIndicator size="small" color={colors.brand700} />
              ) : (
                accion.icono
              )}
            </Pressable>
          ))}
        </View>
      </View>
    </Aparecer>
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
  iconoBoton: {
    height: 38,
    width: 38,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.brand50,
  },
  pestanasScroll: { flexGrow: 0, backgroundColor: colors.surface },
  pestanas: { gap: 7, paddingHorizontal: 14, paddingVertical: 10 },
  pestana: {
    height: 32,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    paddingHorizontal: 13,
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
  contenido: { padding: 16, paddingBottom: 60, gap: 16 },
  avisoSuspension: {
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.dangerText,
    padding: 14,
    gap: 4,
  },
  avisoSuspensionTitulo: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.dangerText,
  },
  avisoSuspensionTexto: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 17,
    color: colors.dangerText,
  },
  seccion: { gap: 10 },
  seccionCabecera: { flexDirection: "row", alignItems: "center", gap: 10 },
  nuevoBoton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.brand600,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  nuevoTexto: {
    fontFamily: fonts.bold,
    fontSize: 10.5,
    color: colors.white,
  },
  errorCaja: {
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    padding: 12,
    gap: 8,
  },
  errorTexto: {
    fontFamily: fonts.semibold,
    fontSize: 11.5,
    color: colors.dangerText,
  },
  reintentarBoton: { flexDirection: "row", alignItems: "center", gap: 5 },
  reintentarTexto: {
    fontFamily: fonts.bold,
    fontSize: 11,
    color: colors.brand700,
  },
  vacioCaja: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 18,
  },
  tarjeta: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 12,
    ...shadows.card,
  },
  acciones: { flexDirection: "row", gap: 6, paddingTop: 2 },
  accionBoton: {
    height: 30,
    width: 30,
    borderRadius: radius.sm,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  pill: {
    alignSelf: "flex-start",
    marginTop: 6,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
    backgroundColor: colors.background,
  },
  pillSuccess: { backgroundColor: colors.successSoft },
  pillBrand: { backgroundColor: colors.brand50 },
  pillTexto: {
    fontFamily: fonts.bold,
    fontSize: 9.5,
    color: colors.textMuted,
    textTransform: "uppercase",
  },
  pillTextoSuccess: { color: colors.successText },
  pillTextoBrand: { color: colors.brand700 },
  negocioCaja: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    gap: 10,
    ...shadows.card,
  },
  negocioCabecera: { flexDirection: "row", alignItems: "center", gap: 8 },
  datoFila: { flexDirection: "row", alignItems: "center", gap: 7 },
  toast: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 24,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    ...shadows.card,
  },
  toastOk: { backgroundColor: colors.ink },
  toastFallo: { backgroundColor: colors.dangerText },
  toastTexto: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.white,
    textAlign: "center",
  },
});