import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Check, Heart, Plus, ShoppingBag } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { imagenMiniatura } from "@/config/env";
import { formatearNumero, precioConDescuento } from "@/lib/money";
import { esPedible, type EstadoProducto } from "@/types/product";
import {
  colors,
  fonts,
  fontSize,
  gradients,
  radius,
  shadows,
  slateAlpha,
  text,
  whiteAlpha,
} from "@/theme";
import { useCarrito } from "@/features/cart/CartProvider";
import { useFavoritos } from "@/features/favorites/FavoritesProvider";

export type ProductoVista = {
  slug: string;
  nombre: string;
  descripcion?: string | null;
  precio: number;
  descuento?: number | null;
  moneda: string;
  imagen?: string | null;
  categoria: string;
  negocio: string;
  negocioSlug: string;
  estado: EstadoProducto;
  destacado?: boolean;
};

export default function ProductCard({
  producto,
  ancho,
  onPress,
  mostrarNegocio = true,
}: {
  producto: ProductoVista;
  ancho?: number;
  /** Sustituye la navegación por defecto (por ejemplo, abrir el modal). */
  onPress?: () => void;
  /** Dentro de la ficha del negocio el nombre sobra. */
  mostrarNegocio?: boolean;
}) {
  const router = useRouter();
  const { agregar, cantidadDe } = useCarrito();
  const { esFavorito, alternar } = useFavoritos();
  const [anadido, setAnadido] = useState(false);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (temporizador.current) clearTimeout(temporizador.current);
    },
    [],
  );

  const precioFinal = precioConDescuento(producto.precio, producto.descuento);
  const conOferta = precioFinal < producto.precio;
  const pedible = esPedible(producto.estado);
  const agotado = producto.estado === "agotado";
  const vitrina = producto.estado === "vitrina";
  const favorito = esFavorito("producto", producto.slug);
  const enCarrito = cantidadDe(producto.slug);
  const imagen = imagenMiniatura(producto.imagen);

  const sumar = () => {
    if (!pedible) return;

    agregar({
      slug: producto.slug,
      nombre: producto.nombre,
      precio: precioFinal,
      moneda: producto.moneda,
      imagen: producto.imagen ?? "",
      negocio: producto.negocio,
      negocioSlug: producto.negocioSlug,
    });

    setAnadido(true);
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setAnadido(false), 1400);
  };

  return (
    <Pressable
      onPress={onPress ?? (() => router.push(`/negocio/${producto.negocioSlug}`))}
      style={({ pressed }) => [
        styles.tarjeta,
        ancho ? { width: ancho } : null,
        shadows.card,
        pressed && styles.pulsado,
      ]}
      accessibilityLabel={producto.nombre}
    >
      <View style={styles.media}>
        {imagen ? (
          <Image
            source={{ uri: imagen }}
            style={styles.imagen}
            contentFit="cover"
            transition={180}
          />
        ) : (
          <LinearGradient
            colors={gradients.soft}
            style={[styles.imagen, styles.placeholder]}
          >
            <ShoppingBag size={22} color={colors.brand400} strokeWidth={1.6} />
          </LinearGradient>
        )}

        <View style={styles.badges}>
          {conOferta ? (
            <View style={styles.oferta}>
              <Text style={[text.eyebrow, styles.ofertaTexto]}>
                -{Math.round(producto.descuento ?? 0)}%
              </Text>
            </View>
          ) : (
            <View />
          )}

          {agotado ? (
            <View style={styles.agotado}>
              <Text style={[text.eyebrow, styles.agotadoTexto]}>Agotado</Text>
            </View>
          ) : null}
        </View>

        <Pressable
          onPress={(evento) => {
            evento.stopPropagation();
            alternar({
              tipo: "producto",
              slug: producto.slug,
              nombre: producto.nombre,
              imagen,
              detalle: producto.negocio,
              ruta: `/negocio/${producto.negocioSlug}`,
            });
          }}
          hitSlop={6}
          style={[styles.corazon, favorito && styles.corazonActivo]}
          accessibilityRole="button"
          accessibilityLabel={
            favorito
              ? `Quitar ${producto.nombre} de favoritos`
              : `Añadir ${producto.nombre} a favoritos`
          }
        >
          <Heart
            size={12}
            color={favorito ? colors.white : colors.textMuted}
            fill={favorito ? colors.white : "transparent"}
            strokeWidth={2.2}
          />
        </Pressable>
      </View>

      <View style={styles.cuerpo}>
        <Text style={[text.eyebrow, styles.categoria]} numberOfLines={1}>
          {producto.categoria}
        </Text>

        <Text style={[text.card, styles.nombre]} numberOfLines={2}>
          {producto.nombre}
        </Text>

        {mostrarNegocio ? (
          <Text style={text.caption} numberOfLines={1}>
            {producto.negocio}
          </Text>
        ) : null}

        <View style={styles.filaPrecio}>
          <View style={styles.precios}>
            <Text style={[text.price, agotado && styles.precioAgotado]}>
              {formatearNumero(precioFinal)}{" "}
              <Text style={styles.moneda}>{producto.moneda}</Text>
            </Text>
            {conOferta ? (
              <Text style={styles.precioAntes}>
                {formatearNumero(producto.precio)}
              </Text>
            ) : null}
          </View>

          {vitrina ? (
            <View style={styles.vitrina}>
              <Text style={[text.eyebrow, styles.vitrinaTexto]}>Vitrina</Text>
            </View>
          ) : (
            <Pressable
              onPress={(evento) => {
                evento.stopPropagation();
                sumar();
              }}
              disabled={agotado}
              style={[
                styles.sumar,
                agotado && styles.sumarAgotado,
                anadido && styles.sumarHecho,
              ]}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={`Añadir ${producto.nombre} al carrito`}
            >
              {anadido ? (
                <Check size={14} color={colors.white} strokeWidth={3} />
              ) : (
                <Plus
                  size={14}
                  color={agotado ? colors.textSoft : colors.white}
                  strokeWidth={3}
                />
              )}

              {enCarrito > 0 && !anadido ? (
                <View style={styles.contador}>
                  <Text style={styles.contadorTexto}>
                    {enCarrito > 9 ? "9+" : enCarrito}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
    overflow: "hidden",
  },
  pulsado: { opacity: 0.94 },
  media: { position: "relative", height: 132, width: "100%" },
  imagen: { height: "100%", width: "100%", backgroundColor: colors.line },
  placeholder: { alignItems: "center", justifyContent: "center" },
  badges: {
    position: "absolute",
    left: 8,
    right: 36,
    bottom: 8,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  oferta: {
    backgroundColor: colors.brand600,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  ofertaTexto: { color: colors.white },
  agotado: {
    backgroundColor: slateAlpha(0.85),
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  agotadoTexto: { color: colors.white },
  corazon: {
    position: "absolute",
    top: 8,
    right: 8,
    height: 26,
    width: 26,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: whiteAlpha(0.95),
  },
  corazonActivo: { backgroundColor: colors.brand600 },
  cuerpo: { padding: 14, gap: 7 },
  categoria: { color: colors.textSoft },
  nombre: { minHeight: 34 },
  filaPrecio: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 6,
    marginTop: 3,
    paddingTop: 9,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  precios: { flexShrink: 1 },
  moneda: { fontSize: fontSize.label, color: colors.textSoft },
  precioAntes: {
    fontFamily: fonts.medium,
    fontSize: fontSize.label,
    color: colors.textSoft,
    textDecorationLine: "line-through",
  },
  precioAgotado: { color: colors.textSoft },
  sumar: {
    height: 28,
    width: 28,
    borderRadius: radius.pill,
    backgroundColor: colors.brand600,
    alignItems: "center",
    justifyContent: "center",
  },
  sumarAgotado: { backgroundColor: colors.line },
  sumarHecho: { backgroundColor: colors.success },
  contador: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 15,
    height: 15,
    paddingHorizontal: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.brand200,
    alignItems: "center",
    justifyContent: "center",
  },
  contadorTexto: {
    fontFamily: fonts.bold,
    fontSize: 8.5,
    color: colors.brand700,
  },
  vitrina: {
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.line,
  },
  vitrinaTexto: { color: colors.textSoft },
});
