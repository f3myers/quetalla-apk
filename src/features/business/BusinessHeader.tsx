import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import {
  ArrowLeft,
  BadgeCheck,
  Heart,
  MapPin,
  MessageCircle,
  Phone,
  Star,
} from "lucide-react-native";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { CategoriaIcono } from "@/components/ui/CategoryIcon";
import { imagenUrl } from "@/config/env";
import { useFavoritos } from "@/features/favorites/FavoritesProvider";
import {
  colors,
  fonts,
  fontSize,
  gradients,
  inkAlpha,
  radius,
  text,
} from "@/theme";
import {
  categoriaPrincipalDe,
  logoDe,
  portadaDe,
  type Negocio,
} from "@/types/business";

/** Portada con el logo superpuesto y el bloque de datos del negocio. */
export default function BusinessHeader({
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
  const logo = imagenUrl(logoDe(negocio));
  const favorito = esFavorito("negocio", negocio.slug);
  const categoria = categoriaPrincipalDe(negocio);
  const telefono = negocio.telefono?.replace(/[^\d+]/g, "");
  const whatsapp = negocio.whatsapp?.replace(/[^\d]/g, "");

  return (
    <View style={styles.cabecera}>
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
          <Pressable
            onPress={alVolver}
            style={styles.botonRedondo}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Volver"
          >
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
      </View>

      <View style={styles.encabezado}>
        {/* Dentro del panel, para que se pinte encima de su fondo y del hero. */}
        <View style={styles.logoEnvoltorio} pointerEvents="none">
          <View style={styles.logoCaja}>
            <View style={styles.logo}>
              {logo ? (
                <Image source={{ uri: logo }} style={styles.logoImagen} contentFit="cover" />
              ) : (
                <CategoriaIcono slug={categoria.slug} size={30} color={colors.brand600} />
              )}
            </View>

            <View
              style={[
                styles.logoPunto,
                abierto ? styles.logoPuntoAbierto : styles.logoPuntoCerrado,
              ]}
            />
          </View>
        </View>

        <View style={styles.datos}>
          <View style={styles.chipsCabecera}>
            <View style={styles.chipCategoria}>
              <CategoriaIcono slug={categoria.slug} size={11} color={colors.brand700} />
              <Text style={styles.chipCategoriaTexto}>{categoria.nombre}</Text>
            </View>

            <View
              style={[
                styles.chipEstado,
                abierto ? styles.chipEstadoAbierto : styles.chipEstadoCerrado,
              ]}
            >
              <View
                style={[
                  styles.chipEstadoPunto,
                  abierto ? styles.chipPuntoAbierto : styles.chipPuntoCerrado,
                ]}
              />
              <Text
                style={[
                  styles.chipEstadoTexto,
                  abierto ? styles.chipEstadoTextoAbierto : styles.chipEstadoTextoCerrado,
                ]}
              >
                {abierto ? "Abierto ahora" : "Cerrado"}
              </Text>
            </View>
          </View>

          <View style={styles.nombreFila}>
            <Text style={[text.h1, styles.nombre]}>{negocio.nombre}</Text>

            {negocio.verificado ? (
              <BadgeCheck
                size={20}
                color={colors.verified}
                strokeWidth={2.2}
                accessibilityLabel="Negocio verificado"
              />
            ) : (
              <Text style={styles.noVerificado}>No verificado</Text>
            )}
          </View>

          {!negocio.repartoActivo ? (
            <View style={styles.aviso}>
              <MapPin size={12} color={colors.textMuted} />
              <Text style={styles.avisoTexto}>Solo recogida en tienda</Text>
            </View>
          ) : null}

          <View style={styles.metaFila}>
            {negocio.valoracionPromedio > 0 ? (
              <View style={styles.meta}>
                <Star size={12} color={colors.warning} fill={colors.warning} />
                <Text style={styles.metaFuerte}>
                  {negocio.valoracionPromedio.toFixed(1)}
                </Text>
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
                <MessageCircle size={15} color={colors.successText} />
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
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cabecera: { backgroundColor: colors.background },
  portadaContenedor: {
    height: 232,
    width: "100%",
    backgroundColor: colors.ink,
    overflow: "visible",
  },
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
  logoEnvoltorio: {
    position: "absolute",
    top: -38,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 3,
  },
  logoCaja: { height: 76, width: 76 },
  logo: {
    height: "100%",
    width: "100%",
    borderRadius: radius.pill,
    borderWidth: 3,
    borderColor: colors.white,
    backgroundColor: colors.white,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  logoImagen: { height: "100%", width: "100%" },
  logoPunto: {
    position: "absolute",
    right: 1,
    bottom: 1,
    height: 14,
    width: 14,
    borderRadius: radius.pill,
    borderWidth: 2.5,
    borderColor: colors.white,
  },
  logoPuntoAbierto: { backgroundColor: colors.success },
  logoPuntoCerrado: { backgroundColor: colors.textSoft },
  encabezado: {
    marginTop: -22,
    paddingTop: 50,
    paddingHorizontal: 18,
    paddingBottom: 18,
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
    backgroundColor: colors.background,
  },
  datos: { gap: 10 },
  chipsCabecera: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
  },
  chipCategoria: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.brand50,
    borderWidth: 1,
    borderColor: colors.brand100,
  },
  chipCategoriaTexto: {
    fontFamily: fonts.bold,
    fontSize: fontSize.label,
    color: colors.brand700,
  },
  chipEstado: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  chipEstadoAbierto: {
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
  },
  chipEstadoCerrado: {
    backgroundColor: colors.line,
    borderColor: colors.border,
  },
  chipEstadoPunto: { height: 6, width: 6, borderRadius: radius.pill },
  chipPuntoAbierto: { backgroundColor: colors.success },
  chipPuntoCerrado: { backgroundColor: colors.textSoft },
  chipEstadoTexto: { fontFamily: fonts.bold, fontSize: fontSize.label },
  chipEstadoTextoAbierto: { color: colors.successText },
  chipEstadoTextoCerrado: { color: colors.textMuted },
  nombreFila: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 6,
  },
  nombre: { textAlign: "center", letterSpacing: -0.6 },
  noVerificado: {
    fontFamily: fonts.bold,
    fontSize: fontSize.badge,
    color: colors.textSoft,
    backgroundColor: colors.line,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    overflow: "hidden",
  },
  aviso: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.line,
  },
  avisoTexto: {
    fontFamily: fonts.medium,
    fontSize: fontSize.label,
    color: colors.textMuted,
  },
  metaFila: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    flexWrap: "wrap",
  },
  meta: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaFuerte: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.text,
  },
  descripcionCorta: { color: colors.textMuted, textAlign: "center" },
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
  // WhatsApp en verde, como en el resto de la app.
  accionPrincipal: {
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
  },
  accionPrincipalTexto: {
    fontFamily: fonts.bold,
    fontSize: 12.5,
    color: colors.successText,
  },
  accionTexto: {
    fontFamily: fonts.bold,
    fontSize: 12.5,
    color: colors.brand700,
  },
});
