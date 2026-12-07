import { useRouter } from "expo-router";
import {
  AlertCircle,
  Home,
  Info,
  Mail,
  Phone,
  Store,
  Truck,
  User,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Boton from "@/components/ui/Boton";
import Campo from "@/components/ui/Campo";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { EmptyState } from "@/components/ui/States";
import { useSesion } from "@/features/auth/SessionProvider";
import { useCarrito } from "@/features/cart/CartProvider";
import { crearPedido } from "@/features/orders/api";
import { formatearDinero, formatearNumero } from "@/lib/money";
import { ApiError } from "@/services/api";
import { colors, fonts, radius, shadows, text } from "@/theme";
import type { TipoEntrega } from "@/types/order";

const PATRON_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PATRON_TELEFONO = /^[0-9+\- ]+$/;

export default function CheckoutScreen() {
  const router = useRouter();
  const { items, total, unidades, vaciar } = useCarrito();
  const { usuario, token, session } = useSesion();

  const [tipoEntrega, setTipoEntrega] = useState<TipoEntrega>("domicilio");
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [telefono, setTelefono] = useState("");
  const [direccion, setDireccion] = useState("");
  const [referencia, setReferencia] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!usuario && !session?.user.email) return;

    setNombre((actual) => actual || usuario?.nombre || "");
    setCorreo(
      (actual) => actual || usuario?.correo || session?.user.email || "",
    );
    setTelefono((actual) => actual || usuario?.telefono || "");
  }, [usuario, session]);

  const monedas = new Set(items.map((item) => item.moneda));
  const moneda = items[0]?.moneda ?? "CUP";
  const mezclaMonedas = monedas.size > 1;

  function limpiarError(campo: string) {
    setErrores((actual) => {
      if (!actual[campo]) return actual;
      const siguiente = { ...actual };
      delete siguiente[campo];
      return siguiente;
    });
  }

  function validar() {
    const nuevos: Record<string, string> = {};
    const limpioNombre = nombre.trim();
    const limpioCorreo = correo.trim();
    const limpioTelefono = telefono.trim();

    if (limpioNombre.length < 3) {
      nuevos.nombre = "Escribe el nombre de quien recibe.";
    }

    if (!PATRON_CORREO.test(limpioCorreo)) {
      nuevos.correo = "Escribe un correo válido para avisarte.";
    }

    if (!limpioTelefono) {
      nuevos.telefono = "El teléfono es obligatorio.";
    } else if (!PATRON_TELEFONO.test(limpioTelefono)) {
      nuevos.telefono = "Solo números, espacios, «+» y «-».";
    } else if (limpioTelefono.length < 8) {
      nuevos.telefono = "El teléfono necesita al menos 8 caracteres.";
    }

    if (tipoEntrega === "domicilio" && direccion.trim().length < 10) {
      nuevos.direccion = "Escribe una dirección con calle y número.";
    }

    if (referencia.trim() && referencia.trim().length < 3) {
      nuevos.referencia = "La referencia es muy corta o déjala vacía.";
    }

    return nuevos;
  }

  async function confirmar() {
    if (mezclaMonedas) {
      setError(
        "Tu carrito mezcla monedas. Quita los productos de una moneda para poder pedir.",
      );
      return;
    }

    const encontrados = validar();

    if (Object.keys(encontrados).length > 0) {
      setErrores(encontrados);
      setError("Revisa los campos marcados antes de confirmar.");
      return;
    }

    setErrores({});
    setError(null);
    setEnviando(true);

    try {
      const creado = await crearPedido(
        {
          items: items.map((item) => ({
            productoId: item.slug,
            cantidad: item.cantidad,
          })),
          tipoEntrega,
          contacto: {
            nombre: nombre.trim().replace(/\s+/g, " "),
            correo: correo.trim().toLowerCase(),
            telefono: telefono.trim(),
          },
          direccion: tipoEntrega === "domicilio" ? direccion.trim() : null,
          referencia: referencia.trim() || null,
          observaciones: observaciones.trim() || null,
        },
        token,
      );

      vaciar();
      router.replace(`/pedido/${creado.token}` as never);
    } catch (fallo) {
      if (fallo instanceof ApiError) {
        if (fallo.codigo === "perfil_incompleto") {
          router.push(
            `/completar-perfil?next=${encodeURIComponent("/carrito")}` as never,
          );
          return;
        }

        setError(fallo.message);
      } else {
        setError("No se pudo crear el pedido. Vuelve a intentarlo.");
      }
    } finally {
      setEnviando(false);
    }
  }

  if (items.length === 0) {
    return (
      <View style={styles.pantalla}>
        <ScreenHeader titulo="Confirmar pedido" />
        <EmptyState
          titulo="Tu carrito está vacío"
          mensaje="Añade productos de un negocio para crear un pedido."
          onReintentar={() => router.push("/explorar")}
        />
      </View>
    );
  }

  return (
    <View style={styles.pantalla}>
      <ScreenHeader
        titulo="Confirmar pedido"
        subtitulo={`${unidades} ${unidades === 1 ? "artículo" : "artículos"} · ${formatearDinero(total, moneda)}`}
      />

      <KeyboardAvoidingView
        style={styles.cuerpo}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.contenido}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {!token ? (
            <View style={styles.avisoSesion}>
              <Info size={15} color={colors.brand800} />
              <Text style={styles.avisoSesionTexto}>
                Estás comprando como invitado. Si entras a tu cuenta, guardamos
                el pedido en tu historial.
              </Text>
              <Pressable
                onPress={() =>
                  router.push(
                    `/login?next=${encodeURIComponent("/carrito")}` as never,
                  )
                }
                hitSlop={6}
              >
                <Text style={styles.avisoEnlace}>Entrar</Text>
              </Pressable>
            </View>
          ) : null}

          <View style={[styles.tarjeta, shadows.card]}>
            <Text style={styles.tarjetaTitulo}>Entrega</Text>

            <View style={styles.entregaOpciones}>
              <OpcionEntrega
                activo={tipoEntrega === "domicilio"}
                icono={<Home size={17} color={colors.brand700} />}
                titulo="A domicilio"
                detalle="Un mensajero lo lleva"
                onPress={() => setTipoEntrega("domicilio")}
              />

              <OpcionEntrega
                activo={tipoEntrega === "recogida"}
                icono={<Store size={17} color={colors.brand700} />}
                titulo="Recoger"
                detalle="En el negocio"
                onPress={() => setTipoEntrega("recogida")}
              />
            </View>

            {tipoEntrega === "domicilio" ? (
              <>
                <Campo
                  etiqueta="Dirección de entrega"
                  valor={direccion}
                  onChangeText={(valor) => {
                    setDireccion(valor);
                    limpiarError("direccion");
                  }}
                  placeholder="Calle, número, entre calles…"
                  icono={<Home size={16} color={colors.textSoft} />}
                  multiline
                  error={errores.direccion}
                  editable={!enviando}
                />

                <Campo
                  etiqueta="Referencia (opcional)"
                  valor={referencia}
                  onChangeText={(valor) => {
                    setReferencia(valor);
                    limpiarError("referencia");
                  }}
                  placeholder="Color de la casa, punto conocido…"
                  icono={<Info size={16} color={colors.textSoft} />}
                  error={errores.referencia}
                  editable={!enviando}
                />
              </>
            ) : (
              <View style={styles.recogida}>
                <Truck size={16} color={colors.brand700} />
                <Text style={[text.caption, styles.recogidaTexto]}>
                  Recoges en {items[0]?.negocio ?? "el negocio"}. Te avisamos
                  cuando esté listo.
                </Text>
              </View>
            )}
          </View>

          <View style={[styles.tarjeta, shadows.card]}>
            <Text style={styles.tarjetaTitulo}>Datos de contacto</Text>

            <Campo
              etiqueta="Nombre de quien recibe"
              valor={nombre}
              onChangeText={(valor) => {
                setNombre(valor);
                limpiarError("nombre");
              }}
              placeholder="Nombre y apellidos"
              icono={<User size={16} color={colors.textSoft} />}
              autoCapitalize="words"
              autoComplete="name"
              error={errores.nombre}
              editable={!enviando}
            />

            <Campo
              etiqueta="Correo electrónico"
              valor={correo}
              onChangeText={(valor) => {
                setCorreo(valor);
                limpiarError("correo");
              }}
              placeholder="tucorreo@ejemplo.com"
              icono={<Mail size={16} color={colors.textSoft} />}
              keyboardType="email-address"
              autoComplete="email"
              error={errores.correo}
              editable={!enviando}
            />

            <Campo
              etiqueta="Teléfono"
              valor={telefono}
              onChangeText={(valor) => {
                setTelefono(valor);
                limpiarError("telefono");
              }}
              placeholder="+53 55555555"
              icono={<Phone size={16} color={colors.textSoft} />}
              keyboardType="phone-pad"
              autoComplete="tel"
              error={errores.telefono}
              editable={!enviando}
            />

            <Campo
              etiqueta="Observaciones (opcional)"
              valor={observaciones}
              onChangeText={setObservaciones}
              placeholder="Algo que deba saber el mensajero"
              multiline
              maxLength={1000}
              ayuda="No incluyas datos sensibles."
              editable={!enviando}
            />
          </View>

          <View style={[styles.tarjeta, shadows.card]}>
            <Text style={styles.tarjetaTitulo}>Resumen</Text>

            {items.map((item) => (
              <View key={item.slug} style={styles.linea}>
                <Text style={styles.lineaTexto} numberOfLines={1}>
                  {item.cantidad} × {item.nombre}
                </Text>
                <Text style={styles.lineaValor}>
                  {formatearNumero(item.precio * item.cantidad)}
                </Text>
              </View>
            ))}

            <View style={styles.separador} />

            <View style={styles.linea}>
              <Text style={styles.subtotalEtiqueta}>Subtotal</Text>
              <Text style={styles.subtotalValor}>
                {formatearDinero(total, moneda)}
              </Text>
            </View>

            <Text style={[text.caption, styles.notaEnvio]}>
              El envío y el impuesto se calculan al confirmar según tu municipio
              y el negocio.
            </Text>
          </View>

          {mezclaMonedas ? (
            <View style={styles.errorCaja}>
              <AlertCircle size={15} color={colors.dangerText} />
              <Text style={styles.errorTexto}>
                Tu carrito mezcla monedas ({[...monedas].join(", ")}). Quita los
                productos de una de ellas para poder pedir.
              </Text>
            </View>
          ) : null}

          {error ? (
            <View style={styles.errorCaja}>
              <AlertCircle size={15} color={colors.dangerText} />
              <Text style={styles.errorTexto}>{error}</Text>
            </View>
          ) : null}
        </ScrollView>

        <View style={styles.pie}>
          <Boton
            titulo={enviando ? "Creando pedido…" : "Confirmar pedido"}
            onPress={confirmar}
            cargando={enviando}
            desactivado={mezclaMonedas}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

function OpcionEntrega({
  activo,
  icono,
  titulo,
  detalle,
  onPress,
}: {
  activo: boolean;
  icono: React.ReactNode;
  titulo: string;
  detalle: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.opcion, activo && styles.opcionActiva]}
      accessibilityRole="radio"
      accessibilityState={{ checked: activo }}
    >
      <View style={[styles.opcionIcono, activo && styles.opcionIconoActiva]}>
        {icono}
      </View>
      <Text style={[styles.opcionTitulo, activo && styles.opcionTituloActiva]}>
        {titulo}
      </Text>
      <Text style={text.caption}>{detalle}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  cuerpo: { flex: 1 },
  contenido: { padding: 16, gap: 12, paddingBottom: 120 },
  avisoSesion: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 11,
    borderRadius: radius.md,
    backgroundColor: colors.brand50,
    borderWidth: 1,
    borderColor: colors.brand200,
  },
  avisoSesionTexto: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.brand800,
  },
  avisoEnlace: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.brand700,
  },
  tarjeta: {
    padding: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
    gap: 12,
  },
  tarjetaTitulo: {
    fontFamily: fonts.extrabold,
    fontSize: 14,
    color: colors.text,
  },
  entregaOpciones: { flexDirection: "row", gap: 10 },
  opcion: {
    flex: 1,
    padding: 11,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: 4,
  },
  opcionActiva: {
    borderColor: colors.brand400,
    backgroundColor: colors.brand50,
  },
  opcionIcono: {
    height: 32,
    width: 32,
    borderRadius: radius.xs,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  opcionIconoActiva: { backgroundColor: colors.surface },
  opcionTitulo: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    color: colors.text,
  },
  opcionTituloActiva: { color: colors.brand800 },
  recogida: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 11,
    borderRadius: radius.md,
    backgroundColor: colors.brand50,
  },
  recogidaTexto: { flex: 1, color: colors.brand800, lineHeight: 17 },
  linea: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  lineaTexto: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.textMuted,
  },
  lineaValor: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.text,
  },
  separador: { height: 1, backgroundColor: colors.line },
  subtotalEtiqueta: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.text,
  },
  subtotalValor: {
    fontFamily: fonts.extrabold,
    fontSize: 16,
    color: colors.text,
  },
  notaEnvio: { lineHeight: 16, fontSize: 11 },
  errorCaja: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 11,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: "#fecdd3",
  },
  errorTexto: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 17,
    color: colors.dangerText,
  },
  pie: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 20,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
});