import Constants from "expo-constants";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  AlertCircle,
  BarChart3,
  Bell,
  Briefcase,
  ChevronRight,
  FileText,
  Heart,
  Info,
  LogIn,
  LogOut,
  MapPin,
  Package,
  RefreshCw,
  Settings,
  Shield,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Store,
  Truck,
  User,
  UserPlus,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSesion } from "@/features/auth/SessionProvider";
import { useCarrito } from "@/features/cart/CartProvider";
import { useFavoritos } from "@/features/favorites/FavoritesProvider";
import { listarNotificaciones } from "@/features/notifications/api";
import { imagenUrl } from "@/config/env";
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
import {
  ETIQUETAS_ESTADO_ROL,
  type RolClave,
  type RolEstado,
} from "@/types/user";

const VERSION = Constants.expoConfig?.version ?? "0.1.0";

export default function AccountScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { unidades } = useCarrito();
  const { favoritos } = useFavoritos();
  const {
    configurado,
    session,
    token,
    usuario,
    cargando,
    cargandoPerfil,
    errorPerfil,
    refrescarPerfil,
    cerrarSesion,
  } = useSesion();

  const [sinLeer, setSinLeer] = useState(0);
  const [refrescando, setRefrescando] = useState(false);

  useEffect(() => {
    if (!token) {
      setSinLeer(0);
      return;
    }

    let activo = true;

    listarNotificaciones(token)
      .then((datos) => {
        if (activo) {
          setSinLeer(datos.filter((item) => !item.leida).length);
        }
      })
      .catch(() => undefined);

    return () => {
      activo = false;
    };
  }, [token]);

  async function refrescar() {
    setRefrescando(true);
    await refrescarPerfil();

    if (token) {
      await listarNotificaciones(token)
        .then((datos) =>
          setSinLeer(datos.filter((item) => !item.leida).length),
        )
        .catch(() => undefined);
    }

    setRefrescando(false);
  }

  function salir() {
    Alert.alert(
      "Cerrar sesión",
      "Tu carrito y tus favoritos de este dispositivo se quedan guardados.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Cerrar sesión",
          style: "destructive",
          onPress: () => void cerrarSesion(),
        },
      ],
    );
  }

  const avatar = imagenUrl(usuario?.avatar ?? null);
  const inicial = (usuario?.nombre ?? "Q").charAt(0).toUpperCase();
  const roles = Object.entries(usuario?.roles ?? {}) as [
    RolClave,
    RolEstado,
  ][];

  if (!usuario && !session) {
    return (
      <View style={styles.pantalla}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.contenido,
            { paddingTop: insets.top + 14, paddingBottom: 140 },
          ]}
        >
          <Text style={text.h1}>Mi cuenta</Text>

          <LinearGradient
            colors={gradients.hero}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.invitadoCard}
          >
            <View style={styles.invitadoBurbuja} />

            <View style={styles.invitadoIcono}>
              <User size={24} color={colors.white} strokeWidth={1.9} />
            </View>

            <Text style={styles.invitadoTitulo}>
              Entra y lleva todo contigo
            </Text>
            <Text style={styles.invitadoTexto}>
              Sigue tus pedidos, sincroniza favoritos, publica tu negocio y
              solicita ser mensajero.
            </Text>

            {!configurado ? (
              <View style={styles.configAviso}>
                <AlertCircle size={14} color="#fecdd3" />
                <Text style={styles.configAvisoTexto}>
                  Falta configurar Supabase en `.env.local`.
                </Text>
              </View>
            ) : null}

            <View style={styles.invitadoBotones}>
              <Pressable
                onPress={() => router.push("/login" as never)}
                style={styles.botonBlanco}
                accessibilityRole="button"
              >
                <LogIn size={16} color={colors.brand800} />
                <Text style={styles.botonBlancoTexto}>Iniciar sesión</Text>
              </Pressable>

              <Pressable
                onPress={() => router.push("/registro" as never)}
                style={styles.botonCristal}
                accessibilityRole="button"
              >
                <UserPlus size={16} color={colors.white} />
                <Text style={styles.botonCristalTexto}>Crear cuenta</Text>
              </Pressable>
            </View>
          </LinearGradient>

          <View style={styles.accesos}>
            <Acceso
              icono={<ShoppingCart size={17} color={colors.brand700} />}
              titulo="Tu carrito"
              detalle={
                unidades > 0
                  ? `${unidades} ${unidades === 1 ? "artículo" : "artículos"}`
                  : "Vacío"
              }
              onPress={() => router.push("/carrito")}
            />

            <Acceso
              icono={<Heart size={17} color={colors.brand700} />}
              titulo="Favoritos"
              detalle={`${favoritos.length} guardados en este dispositivo`}
              onPress={() => router.push("/favoritos")}
            />

            <Acceso
              icono={<Store size={17} color={colors.brand700} />}
              titulo="Explorar negocios"
              detalle="Productos, servicios, empleos y eventos"
              onPress={() => router.push("/explorar")}
            />
          </View>

          <View style={styles.carta}>
            <Text style={text.h2}>Qué puedes hacer al entrar</Text>

            <Beneficio
              icono={<Package size={15} color={colors.brand700} />}
              titulo="Seguir tus pedidos"
              detalle="Estado del reparto y cancelación mientras esté pendiente."
            />
            <Beneficio
              icono={<Briefcase size={15} color={colors.brand700} />}
              titulo="Vender y repartir"
              detalle="Publica tu negocio o solicita el rol de mensajero."
            />
            <Beneficio
              icono={<Heart size={15} color={colors.brand700} />}
              titulo="Favoritos en la nube"
              detalle="Lo que guardes en la web aparece también aquí."
            />
          </View>

          <Text style={[text.caption, styles.pie]}>
            QuéTalla · Directorio de negocios de Cuba
          </Text>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.pantalla}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 140 }}
        refreshControl={
          <RefreshControl
            refreshing={refrescando}
            onRefresh={refrescar}
            tintColor={colors.white}
          />
        }
      >
        <LinearGradient
          colors={gradients.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.hero, { paddingTop: insets.top + 16 }]}
        >
          <View style={styles.heroBurbujaA} />
          <View style={styles.heroBurbujaB} />

          <View style={styles.heroBarra}>
            <Text style={styles.heroEyebrow}>MI CUENTA</Text>

            <Pressable
              onPress={() => router.push("/perfil" as never)}
              style={styles.heroEngranaje}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Editar perfil"
            >
              <Settings size={18} color={colors.white} strokeWidth={2} />
            </Pressable>
          </View>

          <View style={styles.perfilFila}>
            {avatar ? (
              <Image source={{ uri: avatar }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarVacio]}>
                <Text style={styles.avatarInicial}>{inicial}</Text>
              </View>
            )}

            <View style={styles.perfilTexto}>
              <Text style={styles.perfilNombre} numberOfLines={1}>
                {usuario?.nombre ?? "Tu cuenta"}
              </Text>
              <Text style={styles.perfilCorreo} numberOfLines={1}>
                {usuario?.correo ?? session?.user.email ?? ""}
              </Text>

              {usuario?.municipio ? (
                <View style={styles.perfilUbicacion}>
                  <MapPin size={11} color={whiteAlpha(0.75)} />
                  <Text style={styles.perfilUbicacionTexto}>
                    {usuario.municipio.nombre},{" "}
                    {usuario.municipio.provincia.nombre}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

          {roles.length > 0 ? (
            <View style={styles.rolesFila}>
              {roles.map(([clave, estado]) => (
                <View
                  key={clave}
                  style={[
                    styles.rolChip,
                    estado === "activo" && styles.rolChipActivo,
                    (estado === "rechazado" || estado === "suspendido") &&
                      styles.rolChipMal,
                  ]}
                >
                  <Text
                    style={[
                      styles.rolChipTexto,
                      estado === "activo" && styles.rolChipTextoActivo,
                    ]}
                  >
                    {clave === "empresario"
                      ? "Empresario"
                      : clave === "mensajero"
                        ? "Mensajero"
                        : "Administrador"}
                    {estado !== "activo"
                      ? ` · ${ETIQUETAS_ESTADO_ROL[estado]}`
                      : ""}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.rolChip}>
              <Text style={styles.rolChipTexto}>Cuenta de comprador</Text>
            </View>
          )}
        </LinearGradient>

        <View style={styles.panel}>
          {errorPerfil ? (
            <Pressable
              onPress={() => void refrescarPerfil()}
              style={styles.errorPerfil}
              accessibilityRole="button"
            >
              <AlertCircle size={15} color={colors.dangerText} />
              <Text style={styles.errorPerfilTexto}>{errorPerfil}</Text>
              <RefreshCw size={14} color={colors.dangerText} />
            </Pressable>
          ) : null}

          {usuario && !usuario.perfilCompleto ? (
            <Pressable
              onPress={() => router.push("/completar-perfil" as never)}
              style={styles.perfilIncompleto}
              accessibilityRole="button"
            >
              <View style={styles.perfilIncompletoIcono}>
                <Sparkles size={16} color={colors.brand700} />
              </View>
              <View style={styles.perfilIncompletoTexto}>
                <Text style={styles.perfilIncompletoTitulo}>
                  Completa tu perfil
                </Text>
                <Text style={text.caption}>
                  Municipio y teléfono son necesarios para pedir o vender.
                </Text>
              </View>
              <ChevronRight size={16} color={colors.brand700} />
            </Pressable>
          ) : null}

          {cargandoPerfil && !usuario ? (
            <View style={styles.cargandoPerfil}>
              <Text style={[text.caption, styles.cargandoPerfilTexto]}>
                Cargando tu cuenta…
              </Text>
            </View>
          ) : null}

          <View style={styles.rapidos}>
            <AccesoRapido
              icono={<Package size={20} color={colors.brand700} />}
              titulo="Pedidos"
              onPress={() => router.push("/pedidos" as never)}
            />
            <AccesoRapido
              icono={<Heart size={20} color={colors.brand700} />}
              titulo="Favoritos"
              badge={favoritos.length || undefined}
              onPress={() => router.push("/favoritos")}
            />
            <AccesoRapido
              icono={<ShoppingCart size={20} color={colors.brand700} />}
              titulo="Carrito"
              badge={unidades || undefined}
              onPress={() => router.push("/carrito")}
            />
            <AccesoRapido
              icono={<Bell size={20} color={colors.brand700} />}
              titulo="Avisos"
              badge={sinLeer || undefined}
              onPress={() => router.push("/notificaciones" as never)}
            />
          </View>

          {usuario?.roles.empresario === "activo" ||
          usuario?.roles.mensajero === "activo" ||
          usuario?.roles.administrador === "activo" ? (
            <View style={styles.seccion}>
              <Text style={[text.eyebrow, styles.seccionTitulo]}>
                TUS PANELES
              </Text>

              {usuario.roles.empresario === "activo" ? (
                <Acceso
                  icono={<Briefcase size={17} color={colors.brand700} />}
                  titulo="Panel de empresario"
                  detalle="Negocios, productos, servicios, empleos y eventos"
                  onPress={() => router.push("/panel/empresario" as never)}
                />
              ) : null}

              {usuario.roles.mensajero === "activo" ? (
                <Acceso
                  icono={<Truck size={17} color={colors.brand700} />}
                  titulo="Panel de mensajero"
                  detalle="Pedidos disponibles y repartos asignados"
                  onPress={() => router.push("/panel/mensajero" as never)}
                />
              ) : null}

              {usuario.roles.administrador === "activo" ? (
                <Acceso
                  icono={<ShieldCheck size={17} color={colors.brand700} />}
                  titulo="Administración"
                  detalle="Solicitudes de rol, negocios y pedidos"
                  onPress={() =>
                    router.push("/panel/administrador" as never)
                  }
                />
              ) : null}
            </View>
          ) : null}

          <View style={styles.seccion}>
            <Text style={[text.eyebrow, styles.seccionTitulo]}>CUENTA</Text>

            <Acceso
              icono={<Settings size={17} color={colors.brand700} />}
              titulo="Editar mi perfil"
              detalle="Nombre, teléfono, foto y municipio"
              onPress={() => router.push("/perfil" as never)}
            />

            <Acceso
              icono={<Package size={17} color={colors.brand700} />}
              titulo="Mis pedidos"
              detalle="Historial y seguimiento"
              onPress={() => router.push("/pedidos" as never)}
            />

            <Acceso
              icono={<BarChart3 size={17} color={colors.brand700} />}
              titulo="Estadísticas"
              detalle="Compras, ventas y repartos"
              onPress={() => router.push("/estadisticas" as never)}
            />

            <Acceso
              icono={<Bell size={17} color={colors.brand700} />}
              titulo="Notificaciones"
              detalle={
                sinLeer > 0 ? `${sinLeer} sin leer` : "Todo al día"
              }
              onPress={() => router.push("/notificaciones" as never)}
            />

            {usuario && !usuario.roles.empresario && !usuario.roles.mensajero ? (
              <Acceso
                icono={<Shield size={17} color={colors.brand700} />}
                titulo="Solicitar rol"
                detalle="Empresario o mensajero"
                onPress={() => router.push("/perfil" as never)}
              />
            ) : null}
          </View>

          <View style={styles.seccion}>
            <Text style={[text.eyebrow, styles.seccionTitulo]}>
              INFORMACIÓN
            </Text>

            <Acceso
              icono={<Info size={17} color={colors.brand700} />}
              titulo="Sobre QuéTalla"
              onPress={() => router.push("/sobre-nosotros" as never)}
            />

            <Acceso
              icono={<FileText size={17} color={colors.brand700} />}
              titulo="Términos y privacidad"
              onPress={() => router.push("/legal" as never)}
            />
          </View>

          <Pressable
            onPress={salir}
            style={({ pressed }) => [
              styles.salir,
              pressed && styles.pulsado,
            ]}
            accessibilityRole="button"
          >
            <LogOut size={17} color={colors.dangerText} />
            <Text style={styles.salirTexto}>Cerrar sesión</Text>
          </Pressable>

          <Text style={[text.caption, styles.pie]}>
            QuéTalla · versión {VERSION}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

function Acceso({
  icono,
  titulo,
  detalle,
  onPress,
}: {
  icono: React.ReactNode;
  titulo: string;
  detalle?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.acceso,
        shadows.card,
        pressed && styles.pulsado,
      ]}
      accessibilityRole="button"
    >
      <View style={styles.accesoIcono}>{icono}</View>

      <View style={styles.accesoTexto}>
        <Text style={styles.accesoTitulo}>{titulo}</Text>
        {detalle ? (
          <Text style={text.caption} numberOfLines={1}>
            {detalle}
          </Text>
        ) : null}
      </View>

      <ChevronRight size={16} color={colors.textSoft} />
    </Pressable>
  );
}

function AccesoRapido({
  icono,
  titulo,
  badge,
  onPress,
}: {
  icono: React.ReactNode;
  titulo: string;
  badge?: number;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.rapido,
        shadows.card,
        pressed && styles.pulsado,
      ]}
      accessibilityRole="button"
    >
      <View style={styles.rapidoIcono}>
        {icono}
        {badge ? (
          <View style={styles.rapidoBadge}>
            <Text style={styles.rapidoBadgeTexto}>
              {badge > 9 ? "9+" : badge}
            </Text>
          </View>
        ) : null}
      </View>
      <Text style={styles.rapidoTitulo}>{titulo}</Text>
    </Pressable>
  );
}

function Beneficio({
  icono,
  titulo,
  detalle,
}: {
  icono: React.ReactNode;
  titulo: string;
  detalle: string;
}) {
  return (
    <View style={styles.beneficio}>
      <View style={styles.beneficioIcono}>{icono}</View>
      <View style={styles.beneficioTexto}>
        <Text style={styles.beneficioTitulo}>{titulo}</Text>
        <Text style={text.caption}>{detalle}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  contenido: { paddingHorizontal: 20, gap: 16 },
  invitadoCard: {
    padding: 20,
    borderRadius: radius.card,
    overflow: "hidden",
    gap: 8,
  },
  invitadoBurbuja: {
    position: "absolute",
    right: -60,
    top: -60,
    height: 170,
    width: 170,
    borderRadius: radius.pill,
    backgroundColor: whiteAlpha(0.06),
  },
  invitadoIcono: {
    height: 50,
    width: 50,
    borderRadius: radius.pill,
    backgroundColor: whiteAlpha(0.14),
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  invitadoTitulo: {
    fontFamily: fonts.extrabold,
    fontSize: 20,
    letterSpacing: -0.4,
    color: colors.white,
  },
  invitadoTexto: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: whiteAlpha(0.78),
    maxWidth: 300,
  },
  configAviso: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 8,
    borderRadius: radius.xs,
    backgroundColor: "rgba(225,29,72,0.24)",
  },
  configAvisoTexto: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 10.5,
    color: "#ffe4e6",
  },
  invitadoBotones: { flexDirection: "row", gap: 8, marginTop: 8 },
  botonBlanco: {
    flex: 1,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  botonBlancoTexto: {
    fontFamily: fonts.bold,
    fontSize: 12.5,
    color: colors.brand800,
  },
  botonCristal: {
    flex: 1,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: whiteAlpha(0.14),
    borderWidth: 1,
    borderColor: whiteAlpha(0.2),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  botonCristalTexto: {
    fontFamily: fonts.bold,
    fontSize: 12.5,
    color: colors.white,
  },
  accesos: { gap: 9 },
  acceso: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    padding: 13,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  pulsado: { opacity: 0.93 },
  accesoIcono: {
    height: 36,
    width: 36,
    borderRadius: radius.icon,
    backgroundColor: colors.brand50,
    alignItems: "center",
    justifyContent: "center",
  },
  accesoTexto: { flex: 1, gap: 2 },
  accesoTitulo: {
    fontFamily: fonts.bold,
    fontSize: 13.5,
    color: colors.text,
  },
  carta: {
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
    gap: 12,
  },
  beneficio: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  beneficioIcono: {
    height: 30,
    width: 30,
    borderRadius: radius.xs,
    backgroundColor: colors.brand50,
    alignItems: "center",
    justifyContent: "center",
  },
  beneficioTexto: { flex: 1, gap: 1 },
  beneficioTitulo: {
    fontFamily: fonts.bold,
    fontSize: 12.5,
    color: colors.text,
  },
  pie: { textAlign: "center", marginTop: 6, fontSize: 10.5 },
  hero: {
    paddingHorizontal: 20,
    paddingBottom: 46,
    borderBottomLeftRadius: radius.hero,
    borderBottomRightRadius: radius.hero,
    overflow: "hidden",
  },
  heroBurbujaA: {
    position: "absolute",
    top: -70,
    right: -50,
    height: 180,
    width: 180,
    borderRadius: radius.pill,
    backgroundColor: whiteAlpha(0.06),
  },
  heroBurbujaB: {
    position: "absolute",
    bottom: -90,
    left: -50,
    height: 190,
    width: 190,
    borderRadius: radius.pill,
    backgroundColor: whiteAlpha(0.04),
  },
  heroBarra: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  heroEyebrow: {
    fontFamily: fonts.bold,
    fontSize: 9.5,
    letterSpacing: 1.2,
    color: whiteAlpha(0.6),
  },
  heroEngranaje: {
    height: 34,
    width: 34,
    borderRadius: radius.pill,
    backgroundColor: whiteAlpha(0.12),
    alignItems: "center",
    justifyContent: "center",
  },
  perfilFila: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    marginTop: 14,
  },
  avatar: {
    height: 64,
    width: 64,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: whiteAlpha(0.3),
  },
  avatarVacio: {
    backgroundColor: whiteAlpha(0.16),
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInicial: {
    fontFamily: fonts.extrabold,
    fontSize: 25,
    color: colors.white,
  },
  perfilTexto: { flex: 1, gap: 2 },
  perfilNombre: {
    fontFamily: fonts.extrabold,
    fontSize: 19,
    letterSpacing: -0.4,
    color: colors.white,
  },
  perfilCorreo: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: whiteAlpha(0.72),
  },
  perfilUbicacion: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  perfilUbicacionTexto: {
    fontFamily: fonts.medium,
    fontSize: 10.5,
    color: whiteAlpha(0.75),
  },
  rolesFila: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 14,
  },
  rolChip: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: whiteAlpha(0.12),
    borderWidth: 1,
    borderColor: whiteAlpha(0.14),
  },
  rolChipActivo: { backgroundColor: colors.success },
  rolChipMal: { backgroundColor: colors.danger },
  rolChipTexto: {
    fontFamily: fonts.bold,
    fontSize: 9.5,
    letterSpacing: 0.3,
    color: whiteAlpha(0.86),
  },
  rolChipTextoActivo: { color: colors.white },
  panel: {
    marginTop: -28,
    paddingHorizontal: 16,
    gap: 14,
  },
  errorPerfil: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 11,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: "#fecdd3",
  },
  errorPerfilTexto: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.dangerText,
  },
  perfilIncompleto: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 13,
    borderRadius: radius.lg,
    backgroundColor: colors.brand50,
    borderWidth: 1,
    borderColor: colors.brand200,
  },
  perfilIncompletoIcono: {
    height: 34,
    width: 34,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  perfilIncompletoTexto: { flex: 1, gap: 1 },
  perfilIncompletoTitulo: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.brand900,
  },
  cargandoPerfil: {
    padding: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  cargandoPerfilTexto: { textAlign: "center" },
  rapidos: { flexDirection: "row", gap: 9 },
  rapido: {
    flex: 1,
    alignItems: "center",
    gap: 7,
    paddingVertical: 13,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  rapidoIcono: {
    height: 40,
    width: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.brand50,
    alignItems: "center",
    justifyContent: "center",
  },
  rapidoBadge: {
    position: "absolute",
    top: -3,
    right: -3,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.counter,
    alignItems: "center",
    justifyContent: "center",
  },
  rapidoBadgeTexto: {
    fontFamily: fonts.bold,
    fontSize: fontSize.micro,
    color: colors.white,
  },
  rapidoTitulo: {
    fontFamily: fonts.semibold,
    fontSize: 10.5,
    color: colors.text,
  },
  seccion: { gap: 9 },
  seccionTitulo: {
    color: colors.textSoft,
    marginLeft: 2,
  },
  salir: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: "#fecdd3",
  },
  salirTexto: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.dangerText,
  },
});