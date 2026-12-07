import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  AlertTriangle,
  BadgeCheck,
  Bike,
  Check,
  ChevronRight,
  ClipboardList,
  Clock3,
  MapPin,
  PackageCheck,
  Phone,
  Plus,
  RefreshCw,
  ShieldCheck,
  Store,
  Truck,
  Users,
  X,
} from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { ErrorState } from "@/components/ui/States";
import MunicipioPicker from "@/features/profile/MunicipioPicker";
import { obtenerMunicipios } from "@/features/profile/api";
import { useSesion } from "@/features/auth/SessionProvider";
import { imagenUrl } from "@/config/env";
import { fechaCorta, haceCuanto } from "@/lib/fecha";
import { formatearDinero } from "@/lib/money";
import { useRemote } from "@/services/useRemote";
import { colors, fonts, radius, shadows, text } from "@/theme";
import { ETIQUETAS_ESTADO_PEDIDO, type EstadoPedido } from "@/types/order";
import {
  ETIQUETAS_ESTADO_ROL,
  ETIQUETAS_ROL,
  type RolClave,
} from "@/types/user";
import {
  accionPedidoAdmin,
  accionUsuarioAdmin,
  avanzarReparto,
  cargarPanelAdmin,
  cargarRepartos,
  cogerPedido,
  guardarConfigAdmin,
  listarMisNegocios,
  resolverSolicitud,
  verificarNegocioAdmin,
  type NegocioAdmin,
  type NegocioPropio,
  type PedidoAdmin,
  type RepartoAsignado,
  type SolicitudRol,
  type UsuarioAdmin,
} from "@/features/panels/api";

const ROLES_VALIDOS: RolClave[] = ["empresario", "mensajero", "administrador"];

const SIGUIENTE: Record<string, { estado: EstadoPedido; etiqueta: string }> = {
  asignado: { estado: "preparando", etiqueta: "Marcar preparando" },
  preparando: { estado: "recogido", etiqueta: "Marcar recogido" },
  recogido: { estado: "en_camino", etiqueta: "Salir en camino" },
  en_camino: { estado: "entregado", etiqueta: "Confirmar entrega" },
};

type Tono = "brand" | "success" | "warning" | "danger" | "neutral";

type Accion = {
  clave: string;
  titulo: string;
  mensaje: string;
  confirmar: string;
  tono?: "brand" | "danger";
  requiereMotivo?: boolean;
  ejecutar: (motivo: string) => Promise<unknown>;
  exito: string;
};

export default function PanelScreen() {
  const { rol } = useLocalSearchParams<{ rol?: string }>();
  const router = useRouter();
  const { usuario, token, cargando } = useSesion();

  const rolNormalizado = rol === "admin" ? "administrador" : rol;
  const rolClave = ROLES_VALIDOS.includes(rolNormalizado as RolClave)
    ? (rolNormalizado as RolClave)
    : null;

  const negocios = useRemote(
    (signal) =>
      rolClave === "empresario" && token
        ? listarMisNegocios(token, signal)
        : Promise.resolve([]),
    [rolClave, token],
  );

  const repartos = useRemote(
    (signal) =>
      rolClave === "mensajero" && token
        ? cargarRepartos(token, signal)
        : Promise.resolve(null),
    [rolClave, token],
  );

  const panel = useRemote(
    (signal) =>
      rolClave === "administrador" && token
        ? cargarPanelAdmin(token, signal)
        : Promise.resolve(null),
    [rolClave, token],
  );

  const municipios = useRemote((signal) => obtenerMunicipios(signal), []);

  const [accion, setAccion] = useState<Accion | null>(null);
  const [motivo, setMotivo] = useState("");
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [fallo, setFallo] = useState<string | null>(null);
  const [solicitudAprobar, setSolicitudAprobar] = useState<string | null>(null);
  const [seccionAdmin, setSeccionAdmin] = useState("solicitudes");
  const [busquedaUsuarios, setBusquedaUsuarios] = useState("");
  const [impuesto, setImpuesto] = useState(
    String(panel.datos?.configuracion.impuesto ?? ""),
  );
  const [recargo, setRecargo] = useState(
    String(panel.datos?.configuracion.recargoMultinegocio ?? ""),
  );
  const [configIniciada, setConfigIniciada] = useState(false);

  useEffect(() => {
    if (!panel.datos || configIniciada) return;
    setConfigIniciada(true);
    setImpuesto(String(panel.datos.configuracion.impuesto));
    setRecargo(String(panel.datos.configuracion.recargoMultinegocio));
  }, [panel.datos, configIniciada]);

  const recargarTodo = () => {
    if (rolClave === "empresario") negocios.recargar();
    if (rolClave === "mensajero") repartos.recargar();
    if (rolClave === "administrador") panel.recargar();
  };

  const avisar = (mensaje: string) => {
    setFallo(null);
    setAviso(mensaje);
    setTimeout(() => setAviso(null), 3200);
  };

  const fallar = (error: unknown) => {
    setAviso(null);
    setFallo(
      error instanceof Error ? error.message : "No pudimos completar la acción.",
    );
    setTimeout(() => setFallo(null), 4200);
  };

  const ejecutarAccion = async (definicion: Accion, textoMotivo?: string) => {
    setOcupado(definicion.clave);
    try {
      await definicion.ejecutar(textoMotivo ?? "");
      setAccion(null);
      setMotivo("");
      avisar(definicion.exito);
      recargarTodo();
    } catch (error) {
      fallar(error);
    } finally {
      setOcupado(null);
    }
  };

  const pantallaCargando = !rolClave || cargando;

  if (pantallaCargando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator color={colors.brand600} />
      </View>
    );
  }

  if (!usuario || !token) {
    return (
      <View style={styles.pantalla}>
        <ScreenHeader titulo="Panel" subtitulo="Necesitas una cuenta" />
        <View style={styles.vacio}>
          <ShieldCheck size={30} color={colors.brand600} />
          <Text style={[text.h2, styles.vacioTitulo]}>Inicia sesión</Text>
          <Text style={[text.caption, styles.vacioTexto]}>
            Entra con tu cuenta de QuéTalla para abrir el panel de{" "}
            {ETIQUETAS_ROL[rolClave].toLowerCase()}.
          </Text>
          <Pressable
            onPress={() =>
              router.replace({
                pathname: "/login",
                params: { next: `/panel/${rolClave}` },
              })
            }
            style={styles.boton}
          >
            <Text style={styles.botonTexto}>Entrar</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const estadoRol = usuario.roles[rolClave];

  if (estadoRol !== "activo") {
    const pendiente = estadoRol === "pendiente";

    return (
      <View style={styles.pantalla}>
        <ScreenHeader
          titulo={`Panel de ${ETIQUETAS_ROL[rolClave].toLowerCase()}`}
          subtitulo={usuario.nombre}
        />
        <View style={styles.vacio}>
          <View style={styles.vacioIcono}>
            {pendiente ? (
              <Clock3 size={28} color={colors.warning} />
            ) : (
              <AlertTriangle size={28} color={colors.danger} />
            )}
          </View>
          <Text style={[text.h2, styles.vacioTitulo]}>
            {pendiente
              ? "Solicitud en revisión"
              : estadoRol
                ? `Rol ${ETIQUETAS_ESTADO_ROL[estadoRol].toLowerCase()}`
                : "Todavía no tienes este rol"}
          </Text>
          <Text style={[text.caption, styles.vacioTexto]}>
            {pendiente
              ? "Un administrador revisará tu solicitud. Te avisaremos cuando esté aprobada."
              : estadoRol === "suspendido"
                ? "Un administrador suspendió este rol. Contacta con soporte desde tu cuenta."
                : `Solicita el rol de ${ETIQUETAS_ROL[rolClave].toLowerCase()} desde tu perfil para acceder a este panel.`}
          </Text>
          <Pressable
            onPress={() => router.push("/perfil")}
            style={styles.boton}
          >
            <Text style={styles.botonTexto}>
              {pendiente ? "Revisar mi perfil" : "Solicitar el rol"}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.pantalla}>
      <ScreenHeader
        titulo={`Panel de ${ETIQUETAS_ROL[rolClave].toLowerCase()}`}
        subtitulo={usuario.nombre}
        accion={
          <Pressable
            onPress={recargarTodo}
            hitSlop={8}
            style={styles.headerBoton}
            accessibilityRole="button"
            accessibilityLabel="Actualizar"
          >
            <RefreshCw size={16} color={colors.text} strokeWidth={2.4} />
          </Pressable>
        }
      />

      {(aviso || fallo) && (
        <View style={[styles.toast, fallo ? styles.toastFallo : styles.toastOk]}>
          <Text
            style={[
              styles.toastTexto,
              { color: fallo ? colors.dangerText : colors.successText },
            ]}
          >
            {fallo ?? aviso}
          </Text>
        </View>
      )}

      {rolClave === "empresario" && (
        <EmpresarioPanel router={router} negocios={negocios} />
      )}

      {rolClave === "mensajero" && (
        <MensajeroPanel
          repartos={repartos}
          token={token}
          ocupado={ocupado}
          onOcupado={setOcupado}
          onAviso={avisar}
          onFallo={fallar}
          onRecargar={repartos.recargar}
        />
      )}

      {rolClave === "administrador" && (
        <AdminPanel
          panel={panel}
          token={token}
          seccion={seccionAdmin}
          onSeccion={setSeccionAdmin}
          municipios={municipios.datos ?? []}
          cargandoMunicipios={municipios.cargando}
          ocupado={ocupado}
          onOcupado={setOcupado}
          onAviso={avisar}
          onFallo={fallar}
          onAccion={setAccion}
          onAprobar={(usuarioId) => setSolicitudAprobar(usuarioId)}
          busqueda={busquedaUsuarios}
          onBusqueda={setBusquedaUsuarios}
          impuesto={impuesto}
          recargo={recargo}
          onImpuesto={setImpuesto}
          onRecargo={setRecargo}
          onGuardarConfig={() =>
            setAccion({
              clave: "config",
              titulo: "Guardar ajustes",
              mensaje:
                "El impuesto se aplica sobre el subtotal de cada pedido y el recargo por cada negocio extra.",
              confirmar: "Guardar",
              ejecutar: () =>
                guardarConfigAdmin(token, {
                  impuesto: Number(impuesto.replace(",", ".")),
                  recargoMultinegocio: Number(recargo.replace(",", ".")),
                }),
              exito: "Configuración actualizada.",
            })
          }
        />
      )}

      {solicitudAprobar && (
        <MunicipioPicker
          municipios={municipios.datos ?? []}
          seleccionado={null}
          cargando={municipios.cargando}
          onCerrar={() => setSolicitudAprobar(null)}
          onSeleccionar={(municipioId) => {
            const usuarioId = solicitudAprobar;
            setSolicitudAprobar(null);
            void ejecutarAccion(
              {
                clave: `solicitud-${usuarioId}`,
                titulo: "Aprobar mensajero",
                mensaje: "",
                confirmar: "",
                ejecutar: () =>
                  resolverSolicitud(token, usuarioId, "aprobar", {
                    municipioId,
                  }),
                exito: "Mensajero aprobado.",
              },
              "",
            );
          }}
        />
      )}

      <AccionModal
        accion={accion}
        motivo={motivo}
        onMotivo={setMotivo}
        ocupado={Boolean(ocupado)}
        onCerrar={() => {
          setAccion(null);
          setMotivo("");
        }}
        onConfirmar={() => {
          if (accion) void ejecutarAccion(accion, motivo);
        }}
      />
    </View>
  );
}

function EmpresarioPanel({
  router,
  negocios,
}: {
  router: ReturnType<typeof useRouter>;
  negocios: ReturnType<typeof useRemote<NegocioPropio[]>>;
}) {
  const lista = negocios.datos ?? [];
  const verificados = lista.filter((negocio) => negocio.verificado).length;

  if (negocios.error && !negocios.datos) {
    return (
      <ErrorState mensaje={negocios.error} onReintentar={negocios.recargar} />
    );
  }

  if (negocios.cargando && !negocios.datos) {
    return <ActivityIndicator style={styles.cargando} color={colors.brand600} />;
  }

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.contenido}
      refreshControl={
        <RefreshControl
          refreshing={negocios.cargando && Boolean(negocios.datos)}
          onRefresh={negocios.recargar}
          tintColor={colors.brand600}
        />
      }
    >
      <View style={styles.resumen}>
        <ResumenCifra valor={lista.length} etiqueta="Negocios" tono="brand" />
        <ResumenCifra
          valor={verificados}
          etiqueta="Verificados"
          tono="success"
        />
        <ResumenCifra
          valor={lista.length - verificados}
          etiqueta="En revisión"
          tono="warning"
        />
      </View>

      <Pressable
        onPress={() => router.push("/panel/nuevo-negocio")}
        style={({ pressed }) => [styles.accionPrincipal, pressed && styles.pulsado]}
      >
        <Plus size={17} color={colors.white} strokeWidth={2.6} />
        <Text style={styles.accionPrincipalTexto}>Publicar un negocio</Text>
      </Pressable>

      <Text style={[text.eyebrow, styles.tituloSeccion]}>MIS NEGOCIOS</Text>

      {lista.length === 0 ? (
        <View style={styles.tarjeta}>
          <Text style={[text.bodySmall, { textAlign: "center" }]}>
            Aún no has publicado negocios. Crea el primero para empezar a vender.
          </Text>
        </View>
      ) : (
        lista.map((negocio) => (
          <TarjetaNegocio
            key={negocio.id}
            negocio={negocio}
            onPress={() => router.push(`/panel/negocio/${negocio.id}`)}
          />
        ))
      )}
    </ScrollView>
  );
}

function TarjetaNegocio({
  negocio,
  onPress,
}: {
  negocio: NegocioPropio;
  onPress: () => void;
}) {
  const portada = imagenUrl(negocio.portada ?? undefined);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.tarjeta, pressed && styles.pulsado]}
    >
      <View style={styles.negocioFila}>
        {portada ? (
          <Image source={{ uri: portada }} style={styles.negocioImagen} />
        ) : (
          <View style={[styles.negocioImagen, styles.negocioImagenVacia]}>
            <Store size={18} color={colors.brand600} />
          </View>
        )}

        <View style={styles.negocioCuerpo}>
          <Text style={[text.card, { fontSize: 13.5 }]} numberOfLines={1}>
            {negocio.nombre}
          </Text>
          <Text style={text.caption} numberOfLines={1}>
            {negocio.municipio} · {negocio.tipo}
          </Text>
          <View style={styles.filaEstado}>
            <Pill
              texto={
                negocio.verificado
                  ? "Verificado"
                  : negocio.estadoVerificacion === "rechazado"
                    ? "Rechazado"
                    : "En revisión"
              }
              tono={
                negocio.verificado
                  ? "success"
                  : negocio.estadoVerificacion === "rechazado"
                    ? "danger"
                    : "warning"
              }
            />
            <Text style={text.caption}>{fechaCorta(negocio.creadoEn)}</Text>
          </View>
        </View>

        <ChevronRight size={16} color={colors.textSoft} />
      </View>

      {negocio.motivoRechazo ? (
        <Text style={styles.motivoRechazo}>{negocio.motivoRechazo}</Text>
      ) : null}
    </Pressable>
  );
}

function MensajeroPanel({
  repartos,
  token,
  ocupado,
  onOcupado,
  onAviso,
  onFallo,
  onRecargar,
}: {
  repartos: ReturnType<typeof useRemote<Awaited<ReturnType<typeof cargarRepartos>> | null>>;
  token: string;
  ocupado: string | null;
  onOcupado: (valor: string | null) => void;
  onAviso: (mensaje: string) => void;
  onFallo: (error: unknown) => void;
  onRecargar: () => void;
}) {
  const ejecutar = async (
    clave: string,
    tarea: () => Promise<unknown>,
    exito: string,
  ) => {
    onOcupado(clave);
    try {
      await tarea();
      onAviso(exito);
      onRecargar();
    } catch (error) {
      onFallo(error);
      onRecargar();
    } finally {
      onOcupado(null);
    }
  };

  if (repartos.error && !repartos.datos) {
    return <ErrorState mensaje={repartos.error} onReintentar={onRecargar} />;
  }

  if (repartos.cargando && !repartos.datos) {
    return <ActivityIndicator style={styles.cargando} color={colors.brand600} />;
  }

  const pool = repartos.datos?.pool ?? [];
  const asignados = repartos.datos?.asignados ?? [];

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.contenido}
      refreshControl={
        <RefreshControl
          refreshing={repartos.cargando && Boolean(repartos.datos)}
          onRefresh={onRecargar}
          tintColor={colors.brand600}
        />
      }
    >
      <View style={styles.resumen}>
        <ResumenCifra valor={pool.length} etiqueta="Por coger" tono="brand" />
        <ResumenCifra
          valor={asignados.length}
          etiqueta="En reparto"
          tono="warning"
        />
        <ResumenCifra
          valor={asignados.filter((p) => p.estado === "entregado").length}
          etiqueta="Entregados"
          tono="success"
        />
      </View>

      <Text style={[text.eyebrow, styles.tituloSeccion]}>PEDIDOS DISPONIBLES</Text>

      {pool.length === 0 ? (
        <View style={styles.tarjeta}>
          <Text style={[text.bodySmall, { textAlign: "center" }]}>
            No hay pedidos esperando mensajero en tu municipio.
          </Text>
        </View>
      ) : (
        pool.map((pedido) => {
          const clave = `coger-${pedido.pedidoId}`;

          return (
            <View key={pedido.pedidoId} style={styles.tarjeta}>
              <View style={styles.filaTitulo}>
                <View style={styles.filaTexto}>
                  <Text style={text.card} numberOfLines={1}>
                    {pedido.negocio}
                  </Text>
                  <Text style={text.caption}>
                    {pedido.municipio} · {fechaCorta(pedido.fechaSolicitada)}
                  </Text>
                </View>
                <Text style={styles.importe}>
                  {formatearDinero(pedido.importeReparto, "CUP")}
                </Text>
              </View>

              <View style={styles.filaTitulo}>
                <Text style={text.caption}>
                  Total del pedido: {formatearDinero(pedido.total, "CUP")}
                </Text>
                <MiniBoton
                  titulo="Coger pedido"
                  icono={<Bike size={13} color={colors.white} />}
                  cargando={ocupado === clave}
                  onPress={() =>
                    void ejecutar(
                      clave,
                      () => cogerPedido(token, pedido.pedidoId),
                      "Pedido asignado a ti.",
                    )
                  }
                />
              </View>
            </View>
          );
        })
      )}

      <Text style={[text.eyebrow, styles.tituloSeccion]}>MIS REPARTOS</Text>

      {asignados.length === 0 ? (
        <View style={styles.tarjeta}>
          <Text style={[text.bodySmall, { textAlign: "center" }]}>
            Cuando cojas un pedido aparecerá aquí con la dirección y el contacto.
          </Text>
        </View>
      ) : (
        asignados.map((reparto) => (
          <TarjetaReparto
            key={reparto.pedidoId}
            reparto={reparto}
            ocupado={ocupado}
            onAvanzar={(estado, cobrado) =>
              void ejecutar(
                `avanzar-${reparto.pedidoId}`,
                () =>
                  avanzarReparto(token, reparto.pedidoId, estado, cobrado),
                estado === "entregado"
                  ? "Entrega registrada."
                  : "Estado del reparto actualizado.",
              )
            }
          />
        ))
      )}
    </ScrollView>
  );
}

function TarjetaReparto({
  reparto,
  ocupado,
  onAvanzar,
}: {
  reparto: RepartoAsignado;
  ocupado: string | null;
  onAvanzar: (estado: EstadoPedido, cobrado: boolean) => void;
}) {
  const siguiente = SIGUIENTE[reparto.estado];
  const clave = `avanzar-${reparto.pedidoId}`;
  const [confirmando, setConfirmando] = useState<EstadoPedido | null>(null);

  return (
    <View style={styles.tarjeta}>
      <View style={styles.filaTitulo}>
        <View style={styles.filaTexto}>
          <Text style={text.card} numberOfLines={1}>
            {reparto.negocio}
          </Text>
          <Text style={text.caption}>
            {reparto.municipio} · {fechaCorta(reparto.fechaSolicitada)}
          </Text>
        </View>
        <Pill
          texto={ETIQUETAS_ESTADO_PEDIDO[reparto.estado]}
          tono={tonoPedido(reparto.estado)}
        />
      </View>

      <View style={styles.datosReparto}>
        {reparto.direccion ? (
          <LineaDato
            icono={<MapPin size={13} color={colors.textMuted} />}
            texto={reparto.direccion}
          />
        ) : null}
        {reparto.referencia ? (
          <LineaDato
            icono={<MapPin size={13} color={colors.textMuted} />}
            texto={reparto.referencia}
          />
        ) : null}
        <LineaDato
          icono={<Phone size={13} color={colors.textMuted} />}
          texto={reparto.telefono}
        />
        {reparto.observaciones ? (
          <LineaDato
            icono={<ClipboardList size={13} color={colors.textMuted} />}
            texto={reparto.observaciones}
          />
        ) : null}
      </View>

      <View style={styles.filaTitulo}>
        <Text style={styles.importe}>
          Cobrar {formatearDinero(reparto.total, "CUP")}
        </Text>

        {siguiente ? (
          <MiniBoton
            titulo={siguiente.etiqueta}
            icono={
              siguiente.estado === "entregado" ? (
                <PackageCheck size={13} color={colors.white} />
              ) : (
                <Truck size={13} color={colors.white} />
              )
            }
            cargando={ocupado === clave}
            onPress={() => setConfirmando(siguiente.estado)}
          />
        ) : (
          <Pill
            texto={reparto.cobrado ? "Cobrado" : "Sin cobro"}
            tono={reparto.cobrado ? "success" : "warning"}
          />
        )}
      </View>

      {confirmando ? (
        <ConfirmarInline
          texto={
            confirmando === "entregado"
              ? "¿Confirmas la entrega y que cobraste el pedido?"
              : `¿Pasar el pedido a «${ETIQUETAS_ESTADO_PEDIDO[confirmando]}»?`
          }
          cargando={ocupado === clave}
          onCancelar={() => setConfirmando(null)}
          onConfirmar={() => {
            onAvanzar(confirmando, confirmando === "entregado");
            setConfirmando(null);
          }}
        />
      ) : null}
    </View>
  );
}

function AdminPanel({
  panel,
  token,
  seccion,
  onSeccion,
  municipios,
  cargandoMunicipios,
  ocupado,
  onOcupado,
  onAviso,
  onFallo,
  onAccion,
  onAprobar,
  busqueda,
  onBusqueda,
  impuesto,
  recargo,
  onImpuesto,
  onRecargo,
  onGuardarConfig,
}: {
  panel: ReturnType<typeof useRemote<Awaited<ReturnType<typeof cargarPanelAdmin>> | null>>;
  token: string;
  seccion: string;
  onSeccion: (valor: string) => void;
  municipios: Parameters<typeof MunicipioPicker>[0]["municipios"];
  cargandoMunicipios: boolean;
  ocupado: string | null;
  onOcupado: (valor: string | null) => void;
  onAviso: (mensaje: string) => void;
  onFallo: (error: unknown) => void;
  onAccion: (accion: Accion) => void;
  onAprobar: (usuarioId: string) => void;
  busqueda: string;
  onBusqueda: (valor: string) => void;
  impuesto: string;
  recargo: string;
  onImpuesto: (valor: string) => void;
  onRecargo: (valor: string) => void;
  onGuardarConfig: () => void;
}) {
  const datos = panel.datos;
  const resumen = datos?.resumen;

  const usuarios = useMemo(() => {
    const lista = datos?.usuarios ?? [];
    const patron = busqueda.trim().toLowerCase();

    return patron
      ? lista.filter(
          (usuario) =>
            usuario.nombre.toLowerCase().includes(patron) ||
            usuario.correo.toLowerCase().includes(patron),
        )
      : lista;
  }, [datos?.usuarios, busqueda]);

  if (panel.error && !datos) {
    return <ErrorState mensaje={panel.error} onReintentar={panel.recargar} />;
  }

  if (panel.cargando && !datos) {
    return <ActivityIndicator style={styles.cargando} color={colors.brand600} />;
  }

  if (!datos || !resumen) return null;

  const pendientes = datos.solicitudes.filter((s) => s.estado === "pendiente");

  const acciones: Record<string, (usuario: UsuarioAdmin) => void> = {
    suspender: (usuario) =>
      onAccion({
        clave: `usuario-${usuario.id}`,
        titulo: "Suspender cuenta",
        mensaje: `Se suspenderá la cuenta de ${usuario.nombre} y se cancelarán sus pedidos abiertos.`,
        confirmar: "Suspender",
        tono: "danger",
        ejecutar: () =>
          accionUsuarioAdmin(token, usuario.id, "suspender"),
        exito: "Cuenta suspendida.",
      }),
    reactivar: (usuario) =>
      onAccion({
        clave: `usuario-${usuario.id}`,
        titulo: "Reactivar cuenta",
        mensaje: `La cuenta de ${usuario.nombre} volverá a estar activa.`,
        confirmar: "Reactivar",
        ejecutar: () =>
          accionUsuarioAdmin(token, usuario.id, "reactivar"),
        exito: "Cuenta reactivada.",
      }),
    "otorgar-mensajero": (usuario) =>
      onAccion({
        clave: `usuario-${usuario.id}`,
        titulo: "Otorgar mensajero",
        mensaje: `Se dará el rol de mensajero a ${usuario.nombre}.`,
        confirmar: "Otorgar",
        ejecutar: () =>
          accionUsuarioAdmin(token, usuario.id, "otorgar_rol", "mensajero"),
        exito: "Rol de mensajero otorgado.",
      }),
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.contenido}
      refreshControl={
        <RefreshControl
          refreshing={panel.cargando && Boolean(datos)}
          onRefresh={panel.recargar}
          tintColor={colors.brand600}
        />
      }
    >
      <View style={styles.resumen}>
        <ResumenCifra
          valor={resumen.usuariosActivos}
          etiqueta={`Usuarios de ${resumen.usuarios}`}
          tono="brand"
        />
        <ResumenCifra
          valor={resumen.pedidosAbiertos}
          etiqueta="Pedidos abiertos"
          tono="warning"
        />
        <ResumenCifra
          valor={resumen.negociosPendientes}
          etiqueta="Negocios por revisar"
          tono="danger"
        />
        <ResumenCifra
          valor={resumen.mensajerosActivos}
          etiqueta="Mensajeros activos"
          tono="success"
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        {[
          { clave: "solicitudes", texto: `Solicitudes (${pendientes.length})` },
          {
            clave: "negocios",
            texto: `Negocios (${resumen.negociosPendientes})`,
          },
          { clave: "pedidos", texto: "Pedidos" },
          { clave: "usuarios", texto: "Usuarios" },
          { clave: "cola", texto: "Cola de reparto" },
          { clave: "ajustes", texto: "Ajustes" },
        ].map((opcion) => {
          const activa = opcion.clave === seccion;

          return (
            <Pressable
              key={opcion.clave}
              onPress={() => onSeccion(opcion.clave)}
              style={[styles.chip, activa && styles.chipActivo]}
            >
              <Text style={[styles.chipTexto, activa && styles.chipTextoActivo]}>
                {opcion.texto}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {seccion === "solicitudes" && (
        <View style={styles.lista}>
          {datos.solicitudes.length === 0 ? (
            <Text style={[text.caption, styles.vacioLista]}>
              No hay solicitudes de mensajero.
            </Text>
          ) : (
            datos.solicitudes.map((solicitud) => (
              <TarjetaSolicitud
                key={solicitud.usuarioId}
                solicitud={solicitud}
                ocupado={ocupado === `solicitud-${solicitud.usuarioId}`}
                onAprobar={() => onAprobar(solicitud.usuarioId)}
                onRechazar={() =>
                  onAccion({
                    clave: `solicitud-${solicitud.usuarioId}`,
                    titulo: "Rechazar solicitud",
                    mensaje: `Se rechazará la solicitud de ${solicitud.nombre}. Puedes dejar un motivo visible para la persona.`,
                    confirmar: "Rechazar",
                    tono: "danger",
                    requiereMotivo: true,
                    ejecutar: (textoMotivo) =>
                      resolverSolicitud(
                        token,
                        solicitud.usuarioId,
                        "rechazar",
                        { motivo: textoMotivo },
                      ),
                    exito: "Solicitud rechazada.",
                  })
                }
              />
            ))
          )}
        </View>
      )}

      {seccion === "negocios" && (
        <View style={styles.lista}>
          {datos.negocios.length === 0 ? (
            <Text style={[text.caption, styles.vacioLista]}>
              No hay negocios registrados.
            </Text>
          ) : (
            datos.negocios.map((negocio) => (
              <TarjetaNegocioAdmin
                key={negocio.id}
                negocio={negocio}
                ocupado={ocupado === `negocio-${negocio.id}`}
                onVerificar={() =>
                  onAccion({
                    clave: `negocio-${negocio.id}`,
                    titulo: "Verificar negocio",
                    mensaje: `${negocio.nombre} pasará a mostrarse como verificado en el catálogo.`,
                    confirmar: "Verificar",
                    ejecutar: () =>
                      verificarNegocioAdmin(token, negocio.id, "verificar"),
                    exito: "Negocio verificado.",
                  })
                }
                onRechazar={() =>
                  onAccion({
                    clave: `negocio-${negocio.id}`,
                    titulo: "Rechazar negocio",
                    mensaje: `Se rechazará ${negocio.nombre}. Indica el motivo si quieres que lo vea el dueño.`,
                    confirmar: "Rechazar",
                    tono: "danger",
                    requiereMotivo: true,
                    ejecutar: (textoMotivo) =>
                      verificarNegocioAdmin(
                        token,
                        negocio.id,
                        "rechazar",
                        textoMotivo,
                      ),
                    exito: "Negocio rechazado.",
                  })
                }
              />
            ))
          )}
        </View>
      )}

      {seccion === "pedidos" && (
        <View style={styles.lista}>
          {datos.pedidos.length === 0 ? (
            <Text style={[text.caption, styles.vacioLista]}>
              No hay pedidos abiertos.
            </Text>
          ) : (
            datos.pedidos.map((pedido) => (
              <TarjetaPedidoAdmin
                key={pedido.id}
                pedido={pedido}
                ocupado={ocupado === `pedido-${pedido.id}`}
                onAvanzar={(estado) =>
                  onAccion({
                    clave: `pedido-${pedido.id}`,
                    titulo: "Avanzar pedido",
                    mensaje: `El pedido pasará a «${ETIQUETAS_ESTADO_PEDIDO[estado]}».`,
                    confirmar: "Avanzar",
                    ejecutar: () =>
                      accionPedidoAdmin(token, pedido.id, "avanzar", {
                        estado,
                      }),
                    exito: "Pedido actualizado.",
                  })
                }
                onLiberar={() =>
                  onAccion({
                    clave: `pedido-${pedido.id}`,
                    titulo: "Liberar pedido",
                    mensaje:
                      "El reparto volverá al pool para que otro mensajero lo coja.",
                    confirmar: "Liberar",
                    tono: "danger",
                    ejecutar: () =>
                      accionPedidoAdmin(token, pedido.id, "liberar"),
                    exito: "Pedido liberado.",
                  })
                }
                onCancelar={() =>
                  onAccion({
                    clave: `pedido-${pedido.id}`,
                    titulo: "Cancelar pedido",
                    mensaje:
                      "Se cancelará el pedido y se avisará al cliente. Indica el motivo.",
                    confirmar: "Cancelar pedido",
                    tono: "danger",
                    requiereMotivo: true,
                    ejecutar: (textoMotivo) =>
                      accionPedidoAdmin(token, pedido.id, "cancelar", {
                        motivo: textoMotivo,
                      }),
                    exito: "Pedido cancelado.",
                  })
                }
              />
            ))
          )}
        </View>
      )}

      {seccion === "usuarios" && (
        <>
          <View style={styles.buscador}>
            <Users size={15} color={colors.textSoft} />
            <TextInput
              value={busqueda}
              onChangeText={onBusqueda}
              placeholder="Buscar por nombre o correo"
              placeholderTextColor={colors.textSoft}
              autoCapitalize="none"
              style={styles.buscadorTexto}
            />
          </View>

          <View style={styles.lista}>
            {usuarios.length === 0 ? (
              <Text style={[text.caption, styles.vacioLista]}>
                No encontramos usuarios con esa búsqueda.
              </Text>
            ) : (
              usuarios.map((usuario) => (
                <TarjetaUsuario
                  key={usuario.id}
                  usuario={usuario}
                  ocupado={ocupado === `usuario-${usuario.id}`}
                  acciones={acciones}
                />
              ))
            )}
          </View>
        </>
      )}

      {seccion === "cola" && (
        <View style={styles.lista}>
          {datos.cola.length === 0 ? (
            <Text style={[text.caption, styles.vacioLista]}>
              No hay pedidos en cola.
            </Text>
          ) : (
            datos.cola.map((fila) => (
              <View key={fila.municipio} style={styles.tarjeta}>
                <View style={styles.filaTitulo}>
                  <Text style={text.card}>{fila.municipio}</Text>
                  <Pill
                    texto={`${fila.pendientes} pendientes`}
                    tono={fila.sinMensajero > 0 ? "danger" : "neutral"}
                  />
                </View>
                <Text style={text.caption}>
                  Sin mensajero: {fila.sinMensajero} · En curso: {fila.enCurso}
                </Text>
              </View>
            ))
          )}
        </View>
      )}

      {seccion === "ajustes" && (
        <View style={styles.tarjeta}>
          <Text style={[text.eyebrow, { color: colors.textSoft }]}>
            CONFIGURACIÓN DE PEDIDOS
          </Text>

          <Text style={[text.caption, { marginTop: 6 }]}>
            El impuesto QueTalla se suma sobre el subtotal. El recargo se cobra
            por cada negocio extra en un mismo pedido.
          </Text>

          <Text style={styles.etiquetaCampo}>Impuesto QueTalla (%)</Text>
          <TextInput
            value={impuesto}
            onChangeText={onImpuesto}
            keyboardType="decimal-pad"
            placeholder="0"
            placeholderTextColor={colors.textSoft}
            style={styles.entrada}
          />

          <Text style={styles.etiquetaCampo}>Recargo multinegocio (CUP)</Text>
          <TextInput
            value={recargo}
            onChangeText={onRecargo}
            keyboardType="decimal-pad"
            placeholder="0"
            placeholderTextColor={colors.textSoft}
            style={styles.entrada}
          />

          <MiniBoton
            titulo="Guardar ajustes"
            icono={<Check size={13} color={colors.white} />}
            cargando={ocupado === "config"}
            onPress={onGuardarConfig}
            ancho
          />
        </View>
      )}
    </ScrollView>
  );
}

function TarjetaSolicitud({
  solicitud,
  ocupado,
  onAprobar,
  onRechazar,
}: {
  solicitud: SolicitudRol;
  ocupado: boolean;
  onAprobar: () => void;
  onRechazar: () => void;
}) {
  const pendiente = solicitud.estado === "pendiente";

  return (
    <View style={styles.tarjeta}>
      <View style={styles.filaTitulo}>
        <View style={styles.filaTexto}>
          <Text style={text.card} numberOfLines={1}>
            {solicitud.nombre}
          </Text>
          <Text style={text.caption} numberOfLines={1}>
            {solicitud.correo}
          </Text>
          <Text style={text.caption} numberOfLines={1}>
            {solicitud.telefono ?? "Sin teléfono"} ·{" "}
            {solicitud.solicitadoEn
              ? haceCuanto(solicitud.solicitadoEn)
              : "Sin fecha"}
          </Text>
        </View>
        <Pill
          texto={ETIQUETAS_ESTADO_ROL[solicitud.estado]}
          tono={
            pendiente
              ? "warning"
              : solicitud.estado === "activo"
                ? "success"
                : "danger"
          }
        />
      </View>

      {pendiente ? (
        <View style={styles.filaBotones}>
          <MiniBoton
            titulo="Aprobar"
            icono={<BadgeCheck size={13} color={colors.white} />}
            cargando={ocupado}
            onPress={onAprobar}
          />
          <MiniBoton
            titulo="Rechazar"
            variante="peligro"
            onPress={onRechazar}
          />
        </View>
      ) : solicitud.motivoRechazo ? (
        <Text style={styles.motivoRechazo}>{solicitud.motivoRechazo}</Text>
      ) : null}
    </View>
  );
}

function TarjetaNegocioAdmin({
  negocio,
  ocupado,
  onVerificar,
  onRechazar,
}: {
  negocio: NegocioAdmin;
  ocupado: boolean;
  onVerificar: () => void;
  onRechazar: () => void;
}) {
  const pendiente = negocio.estadoVerificacion === "pendiente";

  return (
    <View style={styles.tarjeta}>
      <View style={styles.filaTitulo}>
        <View style={styles.filaTexto}>
          <Text style={text.card} numberOfLines={1}>
            {negocio.nombre}
          </Text>
          <Text style={text.caption} numberOfLines={1}>
            {negocio.municipio} · {negocio.dueno ?? "Sin dueño"}
          </Text>
          <Text style={text.caption}>{fechaCorta(negocio.creadoEn)}</Text>
        </View>
        <Pill
          texto={
            negocio.estadoVerificacion === "verificado"
              ? "Verificado"
              : negocio.estadoVerificacion === "rechazado"
                ? "Rechazado"
                : "En revisión"
          }
          tono={
            negocio.estadoVerificacion === "verificado"
              ? "success"
              : negocio.estadoVerificacion === "rechazado"
                ? "danger"
                : "warning"
          }
        />
      </View>

      {pendiente ? (
        <View style={styles.filaBotones}>
          <MiniBoton
            titulo="Verificar"
            icono={<BadgeCheck size={13} color={colors.white} />}
            cargando={ocupado}
            onPress={onVerificar}
          />
          <MiniBoton
            titulo="Rechazar"
            variante="peligro"
            onPress={onRechazar}
          />
        </View>
      ) : negocio.motivoRechazo ? (
        <Text style={styles.motivoRechazo}>{negocio.motivoRechazo}</Text>
      ) : null}
    </View>
  );
}

function TarjetaPedidoAdmin({
  pedido,
  ocupado,
  onAvanzar,
  onLiberar,
  onCancelar,
}: {
  pedido: PedidoAdmin;
  ocupado: boolean;
  onAvanzar: (estado: EstadoPedido) => void;
  onLiberar: () => void;
  onCancelar: () => void;
}) {
  return (
    <View style={styles.tarjeta}>
      <View style={styles.filaTitulo}>
        <View style={styles.filaTexto}>
          <Text style={text.card} numberOfLines={1}>
            {pedido.negocio ?? "Pedido"}
          </Text>
          <Text style={text.caption} numberOfLines={1}>
            {pedido.cliente ?? "Cliente"} · {pedido.municipio}
          </Text>
          <Text style={text.caption}>
            {fechaCorta(pedido.fechaSolicitada)} ·{" "}
            {pedido.mensajero ?? "Sin mensajero"}
          </Text>
        </View>
        <View style={styles.columnaDerecha}>
          <Pill
            texto={ETIQUETAS_ESTADO_PEDIDO[pedido.estado]}
            tono={tonoPedido(pedido.estado)}
          />
          <Text style={styles.importe}>
            {formatearDinero(pedido.total, pedido.moneda)}
          </Text>
        </View>
      </View>

      <View style={styles.filaBotones}>
        {pedido.siguientes[0] ? (
          <MiniBoton
            titulo={`Avanzar a ${ETIQUETAS_ESTADO_PEDIDO[pedido.siguientes[0]]}`}
            cargando={ocupado}
            onPress={() => onAvanzar(pedido.siguientes[0])}
          />
        ) : null}

        {pedido.asignado && pedido.estado !== "entregado" ? (
          <MiniBoton
            titulo="Liberar"
            variante="secundario"
            onPress={onLiberar}
          />
        ) : null}

        {pedido.estado !== "entregado" ? (
          <MiniBoton
            titulo="Cancelar"
            variante="peligro"
            onPress={onCancelar}
          />
        ) : null}
      </View>
    </View>
  );
}

function TarjetaUsuario({
  usuario,
  ocupado,
  acciones,
}: {
  usuario: UsuarioAdmin;
  ocupado: boolean;
  acciones: Record<string, (usuario: UsuarioAdmin) => void>;
}) {
  const roles = Object.entries(usuario.roles);

  return (
    <View style={styles.tarjeta}>
      <View style={styles.filaTitulo}>
        <View style={styles.filaTexto}>
          <Text style={text.card} numberOfLines={1}>
            {usuario.nombre}
          </Text>
          <Text style={text.caption} numberOfLines={1}>
            {usuario.correo} · {usuario.pedidos} pedidos
          </Text>
          <View style={styles.filaRoles}>
            {roles.length === 0 ? (
              <Text style={text.caption}>Sin roles</Text>
            ) : (
              roles.map(([clave, estado]) => (
                <Pill
                  key={clave}
                  texto={`${ETIQUETAS_ROL[clave as RolClave] ?? clave}: ${
                    ETIQUETAS_ESTADO_ROL[
                      estado as keyof typeof ETIQUETAS_ESTADO_ROL
                    ] ?? estado
                  }`}
                  tono={
                    estado === "activo"
                      ? "success"
                      : estado === "pendiente"
                        ? "warning"
                        : "danger"
                  }
                />
              ))
            )}
          </View>
        </View>
        <Pill
          texto={usuario.activo ? "Activa" : "Suspendida"}
          tono={usuario.activo ? "success" : "danger"}
        />
      </View>

      <View style={styles.filaBotones}>
        <MiniBoton
          titulo={usuario.activo ? "Suspender" : "Reactivar"}
          variante={usuario.activo ? "peligro" : "secundario"}
          cargando={ocupado}
          onPress={() =>
            acciones[usuario.activo ? "suspender" : "reactivar"](usuario)
          }
        />
        {usuario.activo && !usuario.roles.mensajero ? (
          <MiniBoton
            titulo="Dar mensajero"
            variante="secundario"
            onPress={() => acciones["otorgar-mensajero"](usuario)}
          />
        ) : null}
      </View>
    </View>
  );
}

function AccionModal({
  accion,
  motivo,
  onMotivo,
  ocupado,
  onCerrar,
  onConfirmar,
}: {
  accion: Accion | null;
  motivo: string;
  onMotivo: (valor: string) => void;
  ocupado: boolean;
  onCerrar: () => void;
  onConfirmar: () => void;
}) {
  return (
    <Modal
      visible={Boolean(accion)}
      transparent
      animationType="fade"
      onRequestClose={onCerrar}
      statusBarTranslucent
    >
      <View style={styles.modalVelo}>
        <Pressable style={styles.modalFondo} onPress={onCerrar} />

        <View style={styles.modalCaja}>
          <View style={styles.modalCabecera}>
            <Text style={[text.h3, { flex: 1 }]}>
              {accion?.titulo ?? ""}
            </Text>
            <Pressable onPress={onCerrar} hitSlop={8}>
              <X size={17} color={colors.textMuted} />
            </Pressable>
          </View>

          {accion?.mensaje ? (
            <Text style={[text.bodySmall, { marginTop: 8 }]}>
              {accion.mensaje}
            </Text>
          ) : null}

          {accion?.requiereMotivo ? (
            <TextInput
              value={motivo}
              onChangeText={onMotivo}
              placeholder="Motivo (opcional)"
              placeholderTextColor={colors.textSoft}
              multiline
              style={[styles.entrada, styles.entradaArea]}
            />
          ) : null}

          <View style={styles.modalBotones}>
            <MiniBoton
              titulo="Cancelar"
              variante="secundario"
              onPress={onCerrar}
              ancho
            />
            <MiniBoton
              titulo={accion?.confirmar ?? "Confirmar"}
              variante={accion?.tono === "danger" ? "peligro" : "primario"}
              cargando={ocupado}
              onPress={onConfirmar}
              ancho
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

function ConfirmarInline({
  texto,
  cargando,
  onCancelar,
  onConfirmar,
}: {
  texto: string;
  cargando: boolean;
  onCancelar: () => void;
  onConfirmar: () => void;
}) {
  return (
    <View style={styles.confirmar}>
      <Text style={[text.caption, { flex: 1 }]}>{texto}</Text>
      <MiniBoton titulo="No" variante="secundario" onPress={onCancelar} />
      <MiniBoton titulo="Sí" cargando={cargando} onPress={onConfirmar} />
    </View>
  );
}

function ResumenCifra({
  valor,
  etiqueta,
  tono,
}: {
  valor: number;
  etiqueta: string;
  tono: "brand" | "success" | "warning" | "danger";
}) {
  const fondos: Record<typeof tono, string> = {
    brand: colors.brand50,
    success: colors.successSoft,
    warning: "#fffbeb",
    danger: colors.dangerSoft,
  };

  const tintes: Record<typeof tono, string> = {
    brand: colors.brand700,
    success: colors.successText,
    warning: "#b45309",
    danger: colors.dangerText,
  };

  return (
    <View style={[styles.cifra, { backgroundColor: fondos[tono] }]}>
      <Text style={[styles.cifraValor, { color: tintes[tono] }]}>{valor}</Text>
      <Text style={[styles.cifraEtiqueta, { color: tintes[tono] }]}>
        {etiqueta}
      </Text>
    </View>
  );
}

function Pill({ texto, tono }: { texto: string; tono: Tono }) {
  const estilos: Record<Tono, { fondo: string; texto: string }> = {
    brand: { fondo: colors.brand50, texto: colors.brand700 },
    success: { fondo: colors.successSoft, texto: colors.successText },
    warning: { fondo: "#fffbeb", texto: "#b45309" },
    danger: { fondo: colors.dangerSoft, texto: colors.dangerText },
    neutral: { fondo: colors.line, texto: colors.textMuted },
  };

  const paleta = estilos[tono];

  return (
    <View style={[styles.pill, { backgroundColor: paleta.fondo }]}>
      <Text style={[styles.pillTexto, { color: paleta.texto }]}>{texto}</Text>
    </View>
  );
}

function MiniBoton({
  titulo,
  onPress,
  icono,
  variante = "primario",
  cargando,
  ancho,
}: {
  titulo: string;
  onPress: () => void;
  icono?: React.ReactNode;
  variante?: "primario" | "secundario" | "peligro";
  cargando?: boolean;
  ancho?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={cargando}
      style={({ pressed }) => [
        styles.miniBoton,
        variante === "primario" && styles.miniPrimario,
        variante === "secundario" && styles.miniSecundario,
        variante === "peligro" && styles.miniPeligro,
        ancho && styles.miniAncho,
        pressed && styles.pulsado,
        cargando && { opacity: 0.6 },
      ]}
      accessibilityRole="button"
    >
      {cargando ? (
        <ActivityIndicator
          size="small"
          color={variante === "primario" ? colors.white : colors.brand700}
        />
      ) : (
        icono
      )}
      <Text
        style={[
          styles.miniBotonTexto,
          variante === "primario" && { color: colors.white },
          variante === "secundario" && { color: colors.brand800 },
          variante === "peligro" && { color: colors.dangerText },
        ]}
        numberOfLines={1}
      >
        {titulo}
      </Text>
    </Pressable>
  );
}

function LineaDato({
  icono,
  texto,
}: {
  icono: React.ReactNode;
  texto: string;
}) {
  return (
    <View style={styles.lineaDato}>
      {icono}
      <Text style={[text.caption, { flex: 1 }]} numberOfLines={2}>
        {texto}
      </Text>
    </View>
  );
}

function tonoPedido(estado: EstadoPedido): Tono {
  if (estado === "entregado") return "success";
  if (estado === "cancelado") return "danger";
  if (estado === "pendiente") return "warning";
  return "brand";
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  centro: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  contenido: { padding: 16, gap: 12, paddingBottom: 40 },
  cargando: { marginTop: 40 },
  headerBoton: {
    height: 38,
    width: 38,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  toast: {
    marginHorizontal: 16,
    marginTop: 10,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderWidth: 1,
  },
  toastOk: {
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
  },
  toastFallo: {
    backgroundColor: colors.dangerSoft,
    borderColor: "#fecdd3",
  },
  toastTexto: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 17 },
  resumen: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  cifra: {
    flexGrow: 1,
    flexBasis: "30%",
    borderRadius: radius.lg,
    paddingHorizontal: 12,
    paddingVertical: 11,
    gap: 2,
  },
  cifraValor: {
    fontFamily: fonts.extrabold,
    fontSize: 20,
    letterSpacing: -0.5,
  },
  cifraEtiqueta: { fontFamily: fonts.semibold, fontSize: 10, lineHeight: 13 },
  accionPrincipal: {
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.brand600,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  accionPrincipalTexto: {
    fontFamily: fonts.bold,
    fontSize: 13.5,
    color: colors.white,
  },
  tituloSeccion: { color: colors.textSoft, marginTop: 6 },
  tarjeta: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.hairline,
    padding: 12,
    gap: 8,
    ...shadows.card,
  },
  tarjetaLista: {},
  negocioFila: { flexDirection: "row", alignItems: "center", gap: 10 },
  negocioImagen: {
    height: 54,
    width: 54,
    borderRadius: radius.md,
    backgroundColor: colors.line,
  },
  negocioImagenVacia: { alignItems: "center", justifyContent: "center" },
  negocioCuerpo: { flex: 1, gap: 3 },
  filaEstado: { flexDirection: "row", alignItems: "center", gap: 8 },
  motivoRechazo: {
    fontFamily: fonts.regular,
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.dangerText,
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.sm,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  filaTitulo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  filaTexto: { flex: 1, gap: 2 },
  columnaDerecha: { alignItems: "flex-end", gap: 4 },
  filaBotones: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "flex-end",
  },
  filaRoles: { flexDirection: "row", flexWrap: "wrap", gap: 4, marginTop: 2 },
  lista: { gap: 10 },
  vacioLista: { paddingVertical: 12, textAlign: "center" },
  pill: {
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: "flex-start",
  },
  pillTexto: { fontFamily: fonts.bold, fontSize: 9.5, letterSpacing: 0.2 },
  miniBoton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    height: 32,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
  },
  miniPrimario: { backgroundColor: colors.brand600 },
  miniSecundario: {
    backgroundColor: colors.brand50,
    borderWidth: 1,
    borderColor: colors.brand200,
  },
  miniPeligro: { backgroundColor: colors.dangerSoft },
  miniAncho: { flex: 1 },
  miniBotonTexto: { fontFamily: fonts.bold, fontSize: 10.5 },
  datosReparto: { gap: 4 },
  lineaDato: { flexDirection: "row", alignItems: "flex-start", gap: 5 },
  importe: { fontFamily: fonts.bold, fontSize: 12, color: colors.brand800 },
  confirmar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.brand50,
    borderRadius: radius.md,
    padding: 9,
  },
  chips: { gap: 8, paddingVertical: 2, paddingRight: 16 },
  chip: {
    height: 34,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    paddingHorizontal: 13,
    justifyContent: "center",
  },
  chipActivo: { backgroundColor: colors.brand600, borderColor: colors.brand600 },
  chipTexto: { fontFamily: fonts.semibold, fontSize: 11, color: colors.textMuted },
  chipTextoActivo: { color: colors.white },
  buscador: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 11,
  },
  buscadorTexto: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 12.5,
    color: colors.text,
  },
  etiquetaCampo: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 8,
  },
  entrada: {
    height: 42,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    paddingHorizontal: 11,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.text,
    marginTop: 4,
  },
  entradaArea: { height: 72, paddingTop: 9, textAlignVertical: "top" },
  vacio: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    gap: 8,
  },
  vacioIcono: {
    height: 64,
    width: 64,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  vacioTitulo: { textAlign: "center", marginTop: 4 },
  vacioTexto: { textAlign: "center", maxWidth: 300 },
  boton: {
    marginTop: 16,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.brand600,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  botonTexto: { fontFamily: fonts.bold, fontSize: 13, color: colors.white },
  pulsado: { opacity: 0.85 },
  modalVelo: {
    flex: 1,
    backgroundColor: colors.overlaySoft,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  modalFondo: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  modalCaja: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: colors.surface,
    borderRadius: radius.sheet,
    padding: 16,
  },
  modalCabecera: { flexDirection: "row", alignItems: "center", gap: 10 },
  modalBotones: { flexDirection: "row", gap: 8, marginTop: 14 },
});