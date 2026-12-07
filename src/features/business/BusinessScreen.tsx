import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  Check,
  Clock,
  AtSign,
  Clock3,
  Globe,
  Heart,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Send,
  ShoppingBag,
  Sparkles,
  Star,
  ThumbsUp,
  Wallet,
} from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getDetalleNegocio, type ProductoApi } from "@/services/catalogo";
import { CategoriaIcono } from "@/components/ui/CategoryIcon";
import Stars from "@/components/ui/Stars";
import ProductoModal from "@/components/business/ProductoModal";
import ResenaModal from "@/features/business/ResenaModal";
import { ErrorState } from "@/components/ui/States";
import { imagenUrl } from "@/config/env";
import { useRemote } from "@/services/useRemote";
import { formatearDinero, formatearNumero, precioConDescuento } from "@/lib/money";
import { diaSemanaDe, estaAbiertoAhora, formatearHora12 } from "@/lib/schedule";
import { carritoDesdeProducto } from "@/lib/carrito";
import { esPedible } from "@/types/product";
import {
  colors,
  fonts,
  fontSize,
  gradients,
  inkAlpha,
  radius,
  shadows,
  text,
} from "@/theme";
import { useCarrito } from "@/features/cart/CartProvider";
import { useFavoritos } from "@/features/favorites/FavoritesProvider";
import {
  categoriaPrincipalDe,
  portadaDe,
  type DiaSemana,
  type Negocio,
} from "@/types/business";

export default function NegocioDetalle() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [productoAbierto, setProductoAbierto] = useState<ProductoApi | null>(null);
  const [resenaAbierta, setResenaAbierta] = useState(false);

  const detalle = useRemote(
    (signal) => getDetalleNegocio(slug, signal),
    [slug],
  );

  const negocio = detalle.datos?.negocio;

  if (detalle.cargando && !negocio) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator color={colors.brand600} size="large" />
      </View>
    );
  }

  if (!negocio) {
    return (
      <View style={[styles.centrado, { paddingTop: insets.top }]}>
        <ErrorState
          mensaje={detalle.error ?? "Este negocio no está disponible."}
          onReintentar={detalle.recargar}
        />
        <Pressable onPress={() => router.back()} style={styles.volverTexto}>
          <Text style={styles.volverTextoLabel}>Volver</Text>
        </Pressable>
      </View>
    );
  }

  const abierto = estaAbiertoAhora(negocio);

  return (
    <View style={styles.pantalla}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <Cabecera
          negocio={negocio}
          abierto={abierto}
          inset={insets.top}
          alVolver={() => (router.canGoBack() ? router.back() : router.replace("/"))}
        />

        <View style={styles.panel}>
          <Datos negocio={negocio} abierto={abierto} />

          {detalle.datos && detalle.datos.productos.length > 0 ? (
            <Seccion titulo="Productos">
              {detalle.datos.productos.map((producto, indice) => (
                <FilaProducto
                  key={producto.id}
                  producto={producto}
                  negocio={negocio}
                  ultimo={indice === detalle.datos!.productos.length - 1}
                  onPress={() => setProductoAbierto(producto)}
                />
              ))}
            </Seccion>
          ) : null}

          {detalle.datos && detalle.datos.servicios.length > 0 ? (
            <Seccion titulo="Servicios">
              {detalle.datos.servicios.map((servicio, indice) => (
                <View
                  key={servicio.id}
                  style={[
                    styles.filaServicio,
                    indice === detalle.datos!.servicios.length - 1 &&
                      styles.sinBorde,
                  ]}
                >
                  <View style={styles.servicioIcono}>
                    <Clock size={14} color={colors.brand600} />
                  </View>

                  <View style={styles.filaTexto}>
                    <Text style={[text.h3, { fontSize: 14 }]} numberOfLines={2}>
                      {servicio.nombre}
                    </Text>
                    {servicio.descripcion ? (
                      <Text style={text.caption} numberOfLines={2}>
                        {servicio.descripcion}
                      </Text>
                    ) : null}
                    {servicio.duracionMinutos ? (
                      <Text style={styles.servicioDuracion}>
                        {servicio.duracionMinutos} min
                      </Text>
                    ) : null}
                  </View>

                  <Text style={[text.price, { fontSize: 14 }]}>
                    {servicio.precio === null
                      ? "A convenir"
                      : formatearNumero(servicio.precio)}{" "}
                    {servicio.precio !== null ? (
                      <Text style={styles.moneda}>{servicio.moneda}</Text>
                    ) : null}
                  </Text>
                </View>
              ))}
            </Seccion>
          ) : null}

          {detalle.datos ? (
            <Seccion
              titulo={`Reseñas (${detalle.datos.resumen.total})`}
              subtitulo={
                detalle.datos.resumen.total > 0
                  ? `${detalle.datos.resumen.promedio.toFixed(1)} de 5`
                  : "Sé la primera persona en opinar"
              }
            >
              <Pressable
                onPress={() => setResenaAbierta(true)}
                style={styles.resenaBoton}
              >
                <Star size={14} color={colors.warning} fill={colors.warning} />
                <Text style={styles.resenaBotonTexto}>Escribir mi reseña</Text>
              </Pressable>

              {detalle.datos.resenas.length === 0 ? (
                <Text style={[text.caption, styles.resenaVacia]}>
                  Este negocio todavía no tiene reseñas. Tu opinión ayuda a toda
                  la comunidad.
                </Text>
              ) : null}

              {detalle.datos.resenas.slice(0, 8).map((resena, indice) => (
                <View
                  key={resena.id}
                  style={[
                    styles.resena,
                    indice ===
                      Math.min(detalle.datos!.resenas.length, 8) - 1 &&
                      styles.sinBorde,
                  ]}
                >
                  <View style={styles.resenaCabecera}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarTexto}>
                        {resena.autor.nombre.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.resenaAutor} numberOfLines={1}>
                        {resena.autor.nombre}
                      </Text>
                      <Stars valor={resena.valoracion} size={10} />
                    </View>
                    <Text style={text.caption}>{resena.fecha}</Text>
                  </View>

                  {resena.comentario ? (
                    <Text style={[text.bodySmall, styles.resenaTexto]}>
                      {resena.comentario}
                    </Text>
                  ) : null}
                </View>
              ))}
            </Seccion>
          ) : null}

          <Informacion negocio={negocio} />
        </View>
      </ScrollView>

      <ProductoModal
        producto={productoAbierto}
        negocio={negocio}
        onClose={() => setProductoAbierto(null)}
      />

      {resenaAbierta ? (
        <ResenaModal
          slug={negocio.slug}
          negocio={negocio.nombre}
          onClose={() => setResenaAbierta(false)}
          onPublicada={detalle.recargar}
        />
      ) : null}
    </View>
  );
}

function Cabecera({
  negocio,
  abierto,
  inset,
  alVolver,
}: {
  negocio: Negocio;
  abierto: boolean;
  inset: number;
  alVolver: () => void;
}) {
  const { esFavorito, alternar } = useFavoritos();
  const portada = imagenUrl(portadaDe(negocio));
  const favorito = esFavorito("negocio", negocio.slug);
  const categoria = categoriaPrincipalDe(negocio);

  return (
    <View style={styles.portadaContenedor}>
      {portada ? (
        <Image
          source={{ uri: portada }}
          style={styles.portada}
          contentFit="cover"
          transition={200}
        />
      ) : (
        <LinearGradient
          colors={gradients.cover}
          style={[styles.portada, styles.portadaVacia]}
        >
          <CategoriaIcono slug={categoria.slug} size={44} color={colors.white} />
        </LinearGradient>
      )}

      <View style={styles.portadaVeladura} />

      <View style={[styles.botonesCabecera, { top: inset + 10 }]}>
        <Pressable onPress={alVolver} style={styles.botonRedondo} hitSlop={8}>
          <ArrowLeft size={19} color={colors.white} strokeWidth={2.4} />
        </Pressable>

        <Pressable
          onPress={() =>
            alternar({
              tipo: "negocio",
              slug: negocio.slug,
              nombre: negocio.nombre,
              imagen: portada,
              detalle: `${negocio.municipio.nombre}, ${negocio.municipio.provincia.nombre}`,
            })
          }
          style={[styles.botonRedondo, favorito && styles.botonFavorito]}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={
            favorito ? "Quitar de favoritos" : "Añadir a favoritos"
          }
        >
          <Heart
            size={18}
            color={colors.white}
            fill={favorito ? colors.white : "transparent"}
            strokeWidth={2.2}
          />
        </Pressable>
      </View>

      <View style={styles.portadaPie}>
        <View style={styles.portadaCategoria}>
          <CategoriaIcono slug={categoria.slug} size={10} color={colors.white} />
          <Text style={styles.portadaCategoriaTexto}>{categoria.nombre}</Text>
        </View>

        <View
          style={[
            styles.portadaEstado,
            { backgroundColor: abierto ? colors.success : colors.danger },
          ]}
        >
          <Text style={styles.portadaEstadoTexto}>
            {abierto ? "Abierto ahora" : "Cerrado"}
          </Text>
        </View>
      </View>
    </View>
  );
}

function Datos({ negocio, abierto }: { negocio: Negocio; abierto: boolean }) {
  const telefono = negocio.telefono?.replace(/[^\d+]/g, "");
  const whatsapp = negocio.whatsapp?.replace(/[^\d]/g, "");
  const valoracion = negocio.valoracionPromedio;

  return (
    <View style={styles.datos}>
      <Text style={[text.h1, { letterSpacing: -0.6 }]}>{negocio.nombre}</Text>

      <View style={styles.metaFila}>
        {valoracion > 0 ? (
          <View style={styles.meta}>
            <Star size={12} color={colors.warning} fill={colors.warning} />
            <Text style={styles.metaFuerte}>{valoracion.toFixed(1)}</Text>
            <Text style={text.caption}>({negocio.totalResenas})</Text>
          </View>
        ) : null}

        <View style={styles.meta}>
          <MapPin size={12} color={colors.brand500} />
          <Text style={text.caption} numberOfLines={1}>
            {negocio.municipio.nombre}, {negocio.municipio.provincia.nombre}
          </Text>
        </View>
      </View>

      {negocio.descripcionCorta ? (
        <Text style={[text.body, styles.descripcionCorta]}>
          {negocio.descripcionCorta}
        </Text>
      ) : null}

      {negocio.direccion ? (
        <View style={styles.direccion}>
          <MapPin size={13} color={colors.brand600} />
          <Text style={styles.direccionTexto}>{negocio.direccion}</Text>
        </View>
      ) : null}

      <View style={styles.acciones}>
        {whatsapp ? (
          <Pressable
            onPress={() => Linking.openURL(`https://wa.me/${whatsapp}`)}
            style={[styles.accion, styles.accionPrincipal]}
            accessibilityRole="button"
          >
            <MessageCircle size={15} color={colors.white} />
            <Text style={styles.accionPrincipalTexto}>WhatsApp</Text>
          </Pressable>
        ) : null}

        {telefono ? (
          <Pressable
            onPress={() => Linking.openURL(`tel:${telefono}`)}
            style={styles.accion}
            accessibilityRole="button"
          >
            <Phone size={15} color={colors.brand700} />
            <Text style={styles.accionTexto}>Llamar</Text>
          </Pressable>
        ) : null}
      </View>

      {negocio.descripcion ? (
        <View style={styles.bloque}>
          <Text style={[text.eyebrow, styles.bloqueTitulo]}>Sobre el negocio</Text>
          <Text style={text.body}>{negocio.descripcion}</Text>
        </View>
      ) : null}
    </View>
  );
}

function Seccion({
  titulo,
  subtitulo,
  children,
}: {
  titulo: string;
  subtitulo?: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.seccion}>
      <View style={styles.seccionCabecera}>
        <Text style={text.h2}>{titulo}</Text>
        {subtitulo ? <Text style={text.caption}>{subtitulo}</Text> : null}
      </View>
      <View style={[styles.tarjeta, shadows.card]}>{children}</View>
    </View>
  );
}

function FilaProducto({
  producto,
  negocio,
  ultimo,
  onPress,
}: {
  producto: ProductoApi;
  negocio: Negocio;
  ultimo: boolean;
  onPress?: () => void;
}) {
  const { agregar, cantidadDe } = useCarrito();
  const [anadido, setAnadido] = useState(false);

  const pedible = esPedible(producto.estado);
  const precio = precioConDescuento(producto.precio, producto.descuento);
  const enCarrito = cantidadDe(producto.id);
  const imagen = imagenUrl(producto.imagen);

  return (
    <Pressable
      onPress={onPress}
      style={[styles.filaProducto, ultimo && styles.sinBorde]}
      accessibilityRole="button"
      accessibilityLabel={`Ver ${producto.nombre}`}
    >
      {imagen ? (
        <Image source={{ uri: imagen }} style={styles.productoImagen} contentFit="cover" />
      ) : (
        <View style={[styles.productoImagen, styles.productoVacio]}>
          <ShoppingBag size={18} color={colors.brand400} />
        </View>
      )}

      <View style={styles.filaTexto}>
        <Text style={[text.card, { fontSize: 14 }]} numberOfLines={2}>
          {producto.nombre}
        </Text>
        <Text style={text.caption} numberOfLines={1}>
          {producto.categoria}
        </Text>
        <Text style={[text.price, { fontSize: 14 }]}>
          {formatearDinero(precio, producto.moneda)}
        </Text>
      </View>

      {pedible ? (
        <Pressable
          onPress={() => {
            agregar(carritoDesdeProducto(producto, negocio, precio));
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setAnadido(true);
            setTimeout(() => setAnadido(false), 1400);
          }}
          style={[styles.agregar, anadido && styles.agregarHecho]}
          accessibilityRole="button"
          accessibilityLabel={`Añadir ${producto.nombre} al carrito`}
        >
          <View style={styles.agregarIcono}>
            {anadido ? (
              <Check size={16} color={colors.white} strokeWidth={3} />
            ) : (
              <Plus size={16} color={colors.white} strokeWidth={3} />
            )}
          </View>

          {enCarrito > 0 ? (
            <View style={styles.agregarContador}>
              <Text style={styles.agregarContadorTexto}>{enCarrito}</Text>
            </View>
          ) : null}
        </Pressable>
      ) : (
        <Text style={styles.noPedible}>
          {producto.estado === "vitrina" ? "Vitrina" : "Agotado"}
        </Text>
      )}
    </Pressable>
  );
}

const DIAS_ORDEN: { key: DiaSemana; label: string }[] = [
  { key: "lunes", label: "Lunes" },
  { key: "martes", label: "Martes" },
  { key: "miercoles", label: "Miércoles" },
  { key: "jueves", label: "Jueves" },
  { key: "viernes", label: "Viernes" },
  { key: "sabado", label: "Sábado" },
  { key: "domingo", label: "Domingo" },
];

/** Bloque de información de la ficha: horarios, características y contacto. */
function Informacion({ negocio }: { negocio: Negocio }) {
  const hoy = diaSemanaDe();
  const redes = [
    negocio.instagram
      ? {
          icono: AtSign,
          etiqueta: "Instagram",
          url: `https://instagram.com/${negocio.instagram}`,
        }
      : null,
    negocio.facebook
      ? {
          icono: ThumbsUp,
          etiqueta: "Facebook",
          url: `https://facebook.com/${negocio.facebook}`,
        }
      : null,
    negocio.telegram
      ? {
          icono: Send,
          etiqueta: "Telegram",
          url: `https://t.me/${negocio.telegram}`,
        }
      : null,
  ].filter((red): red is NonNullable<typeof red> => red !== null);

  return (
    <View style={styles.seccion}>
      <Text style={text.h2}>Información</Text>

      <View style={[styles.tarjeta, shadows.card, styles.infoTarjeta]}>
        <View style={styles.infoCabecera}>
          <Clock3 size={13} color={colors.brand600} />
          <Text style={[text.eyebrow, styles.infoTitulo]}>Horarios</Text>
        </View>

        {DIAS_ORDEN.map(({ key, label }) => {
          const horario = negocio.horarios.find((h) => h.dia === key);
          const esHoy = hoy === key;

          return (
            <View
              key={key}
              style={[styles.horarioFila, esHoy && styles.horarioHoy]}
            >
              <View style={styles.horarioDia}>
                <View
                  style={[
                    styles.horarioPunto,
                    esHoy && styles.horarioPuntoHoy,
                  ]}
                />
                <Text
                  style={[
                    text.caption,
                    esHoy && styles.horarioTextoHoy,
                  ]}
                >
                  {label}
                </Text>
              </View>

              <Text
                style={[
                  text.caption,
                  !horario && styles.horarioCerrado,
                  esHoy && horario && styles.horarioTextoHoy,
                ]}
              >
                {horario
                  ? `${formatearHora12(horario.apertura)} – ${formatearHora12(
                      horario.cierre,
                    )}`
                  : "Cerrado"}
              </Text>
            </View>
          );
        })}

        {negocio.etiquetas.length > 0 || negocio.amenidades.length > 0 ? (
          <View style={styles.infoBloque}>
            <View style={styles.infoCabecera}>
              <Sparkles size={13} color={colors.brand600} />
              <Text style={[text.eyebrow, styles.infoTitulo]}>
                Etiquetas y servicios
              </Text>
            </View>

            <View style={styles.chips}>
              {negocio.etiquetas.map((etiqueta) => (
                <View key={etiqueta} style={styles.chip}>
                  <Text style={styles.chipTexto}>{etiqueta}</Text>
                </View>
              ))}

              {negocio.amenidades.map((amenidad) => (
                <View key={amenidad} style={[styles.chip, styles.chipVerde]}>
                  <View style={styles.chipPunto} />
                  <Text style={[styles.chipTexto, styles.chipTextoVerde]}>
                    {amenidad}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {negocio.metodosPago.length > 0 ? (
          <View style={styles.infoBloque}>
            <View style={styles.infoCabecera}>
              <Wallet size={13} color={colors.brand600} />
              <Text style={[text.eyebrow, styles.infoTitulo]}>
                Métodos de pago
              </Text>
            </View>

            <View style={styles.chips}>
              {negocio.metodosPago.map((metodo) => (
                <View key={metodo} style={[styles.chip, styles.chipVerde]}>
                  <Text style={[styles.chipTexto, styles.chipTextoVerde]}>
                    {metodo}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        <View style={styles.infoBloque}>
          <View style={styles.infoCabecera}>
            <Phone size={13} color={colors.brand600} />
            <Text style={[text.eyebrow, styles.infoTitulo]}>Contacto</Text>
          </View>

          <View style={styles.chips}>
            {negocio.sitioWeb ? (
              <Pressable
                onPress={() => Linking.openURL(negocio.sitioWeb as string)}
                style={styles.chipAccion}
                accessibilityRole="link"
              >
                <Globe size={11} color={colors.brand700} />
                <Text style={styles.chipAccionTexto}>Sitio web</Text>
              </Pressable>
            ) : null}

            {negocio.correo ? (
              <Pressable
                onPress={() => Linking.openURL(`mailto:${negocio.correo}`)}
                style={styles.chipAccion}
                accessibilityRole="link"
              >
                <Mail size={11} color={colors.brand700} />
                <Text style={styles.chipAccionTexto}>Correo</Text>
              </Pressable>
            ) : null}

            {redes.map(({ icono: Icono, etiqueta, url }) => (
              <Pressable
                key={etiqueta}
                onPress={() => Linking.openURL(url)}
                style={styles.chipAccion}
                accessibilityRole="link"
              >
                <Icono size={11} color={colors.brand700} />
                <Text style={styles.chipAccionTexto}>{etiqueta}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  centrado: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  volverTexto: { padding: 12 },
  volverTextoLabel: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.brand700,
  },
  portadaContenedor: { height: 232, width: "100%", backgroundColor: colors.ink },
  portada: { height: "100%", width: "100%" },
  portadaVacia: { alignItems: "center", justifyContent: "center" },
  portadaVeladura: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.overlayVeil,
  },
  botonesCabecera: {
    position: "absolute",
    left: 16,
    right: 16,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  botonRedondo: {
    height: 40,
    width: 40,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: inkAlpha(0.42),
  },
  botonFavorito: { backgroundColor: colors.brand600 },
  portadaPie: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  portadaCategoria: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: inkAlpha(0.55),
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  portadaCategoriaTexto: {
    fontFamily: fonts.bold,
    fontSize: 9.5,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    color: colors.white,
  },
  portadaEstado: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  portadaEstadoTexto: {
    fontFamily: fonts.bold,
    fontSize: 9.5,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    color: colors.white,
  },
  panel: {
    marginTop: -22,
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
    backgroundColor: colors.background,
    paddingTop: 20,
    paddingHorizontal: 18,
    gap: 22,
  },
  datos: { gap: 10 },
  metaFila: { flexDirection: "row", alignItems: "center", gap: 12, flexWrap: "wrap" },
  meta: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaFuerte: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.text,
  },
  descripcionCorta: { color: colors.textMuted },
  direccion: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.white,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
  },
  direccionTexto: {
    flex: 1,
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    color: colors.text,
  },
  acciones: { flexDirection: "row", gap: 8, marginTop: 2 },
  accion: {
    flex: 1,
    height: 44,
    borderRadius: radius.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.brand200,
  },
  accionPrincipal: {
    backgroundColor: colors.brand600,
    borderColor: colors.brand600,
  },
  accionPrincipalTexto: {
    fontFamily: fonts.bold,
    fontSize: 12.5,
    color: colors.white,
  },
  accionTexto: {
    fontFamily: fonts.bold,
    fontSize: 12.5,
    color: colors.brand700,
  },
  bloque: { gap: 5, marginTop: 4 },
  bloqueTitulo: { color: colors.textSoft },
  seccion: { gap: 10 },
  seccionCabecera: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 8,
  },
  tarjeta: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.hairline,
    overflow: "hidden",
  },
  filaProducto: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    padding: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  sinBorde: { borderBottomWidth: 0 },
  productoImagen: {
    height: 54,
    width: 54,
    borderRadius: radius.md,
    backgroundColor: colors.line,
  },
  productoVacio: { alignItems: "center", justifyContent: "center" },
  filaTexto: { flex: 1, gap: 2 },
  agregar: {
    height: 36,
    width: 36,
    borderRadius: radius.lg,
    backgroundColor: colors.brand600,
    alignItems: "center",
    justifyContent: "center",
  },
  agregarHecho: { backgroundColor: colors.success },
  agregarIcono: { alignItems: "center", justifyContent: "center" },
  agregarContador: {
    position: "absolute",
    top: -3,
    right: -3,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.brand200,
    alignItems: "center",
    justifyContent: "center",
  },
  agregarContadorTexto: {
    fontFamily: fonts.bold,
    fontSize: 9,
    color: colors.brand700,
  },
  noPedible: {
    fontFamily: fonts.bold,
    fontSize: 9,
    letterSpacing: 0.4,
    textTransform: "uppercase",
    color: colors.textSoft,
    maxWidth: 52,
    textAlign: "right",
  },
  filaServicio: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    padding: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  servicioIcono: {
    height: 32,
    width: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.brand50,
    alignItems: "center",
    justifyContent: "center",
  },
  servicioDuracion: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.label,
    color: colors.brand700,
  },
  moneda: { fontSize: fontSize.label, color: colors.textSoft },
  resenaBoton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    margin: 12,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.brand50,
    borderWidth: 1,
    borderColor: colors.brand200,
  },
  resenaBotonTexto: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.brand800,
  },
  resenaVacia: {
    paddingHorizontal: 12,
    paddingBottom: 12,
    textAlign: "center",
  },
  resena: {
    padding: 12,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  resenaCabecera: { flexDirection: "row", alignItems: "center", gap: 9 },
  avatar: {
    height: 32,
    width: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.brand100,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarTexto: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.brand700,
  },
  resenaAutor: {
    fontFamily: fonts.bold,
    fontSize: 12.5,
    color: colors.text,
    marginBottom: 2,
  },
  resenaTexto: { color: colors.textMuted },
  infoTarjeta: { padding: 12, gap: 3 },
  infoCabecera: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 5,
  },
  infoTitulo: { color: colors.textSoft },
  infoBloque: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  horarioFila: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderRadius: radius.sm,
  },
  horarioHoy: { backgroundColor: colors.brand50 },
  horarioDia: { flexDirection: "row", alignItems: "center", gap: 7 },
  horarioPunto: {
    height: 5,
    width: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
  },
  horarioPuntoHoy: { backgroundColor: colors.brand500 },
  horarioTextoHoy: {
    fontFamily: fonts.bold,
    color: colors.brand800,
  },
  horarioCerrado: { color: colors.textSoft },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.brand50,
    borderWidth: 1,
    borderColor: colors.brand100,
  },
  chipTexto: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.brand700,
  },
  chipVerde: {
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
  },
  chipTextoVerde: { color: colors.successText },
  chipPunto: {
    height: 5,
    width: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.success,
  },
  chipAccion: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.brand200,
  },
  chipAccionTexto: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.brand700,
  },
});
