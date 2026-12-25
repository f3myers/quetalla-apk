import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Heart, MapPin, Sparkles, Star } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { CategoriaIcono, tonoCategoria } from "@/components/ui/CategoryIcon";
import { imagenMiniatura } from "@/config/env";
import { estaAbiertoAhora } from "@/lib/schedule";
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
import type { Negocio } from "@/types/business";
import { categoriaPrincipalDe, portadaDe } from "@/types/business";
import { useFavoritos } from "@/features/favorites/FavoritesProvider";

export default function BusinessCard({
  negocio,
  variante = "row",
}: {
  negocio: Negocio;
  variante?: "row" | "tile";
}) {
  const router = useRouter();
  const { esFavorito, alternar } = useFavoritos();

  const categoria = categoriaPrincipalDe(negocio);
  const portada = imagenMiniatura(portadaDe(negocio));
  const abierto = estaAbiertoAhora(negocio);
  const favorito = esFavorito("negocio", negocio.slug);
  const valoracion = negocio.valoracionPromedio.toFixed(1);
  const esTile = variante === "tile";

  const abrir = () => router.push(`/negocio/${negocio.slug}`);

  const corazon = (
    <Pressable
      onPress={(evento) => {
        evento.stopPropagation();
        alternar({
          tipo: "negocio",
          slug: negocio.slug,
          nombre: negocio.nombre,
          imagen: portada,
          detalle: `${negocio.municipio.nombre}, ${negocio.municipio.provincia.nombre}`,
          ruta: `/negocio/${negocio.slug}`,
        });
      }}
      hitSlop={6}
      style={[styles.corazon, favorito && styles.corazonActivo]}
      accessibilityRole="button"
      accessibilityLabel={
        favorito
          ? `Quitar ${negocio.nombre} de favoritos`
          : `Añadir ${negocio.nombre} a favoritos`
      }
    >
      <Heart
        size={13}
        color={favorito ? colors.white : colors.textMuted}
        fill={favorito ? colors.white : "transparent"}
        strokeWidth={2.2}
      />
    </Pressable>
  );

  const imagen = portada ? (
    <Image
      source={{ uri: portada }}
      style={esTile ? styles.imagenTile : styles.imagenRow}
      contentFit="cover"
      transition={180}
    />
  ) : (
    <LinearGradient
      colors={gradients.soft}
      style={[esTile ? styles.imagenTile : styles.imagenRow, styles.placeholder]}
    >
      <CategoriaIcono
        slug={categoria.slug}
        size={esTile ? 30 : 24}
        color={tonoCategoria(categoria.slug).color}
      />
    </LinearGradient>
  );

  const destacadoChip = negocio.destacado ? (
    <View style={styles.badgeDestacado}>
      <Sparkles size={10} color={colors.brand700} />
      <Text style={[text.eyebrow, { color: colors.brand700 }]}>
        Destacado
      </Text>
    </View>
  ) : null;

  const estadoBadge = (
    <View
      style={[
        styles.estado,
        { backgroundColor: abierto ? colors.successSoft : colors.dangerSoft },
      ]}
    >
      <View
        style={[
          styles.punto,
          { backgroundColor: abierto ? colors.success : colors.danger },
        ]}
      />
      <Text
        style={[
          text.eyebrow,
          { color: abierto ? colors.successText : colors.dangerText },
        ]}
      >
        {abierto ? "Abierto" : "Cerrado"}
      </Text>
    </View>
  );

  const estrellas =
    negocio.valoracionPromedio > 0 ? (
      <>
        <Star
          size={11}
          color={colors.warning}
          fill={colors.warning}
          strokeWidth={1}
        />
        <Text style={styles.valoracionTexto}>{valoracion}</Text>
        {negocio.totalResenas > 0 ? (
          <Text style={styles.valoracionTotal}>({negocio.totalResenas})</Text>
        ) : null}
      </>
    ) : null;

  const direccion = negocio.direccion ? (
    <View style={[styles.direccion, styles.direccionFlex]}>
      <MapPin size={11} color={colors.brand500} />
      <Text style={styles.direccionTexto} numberOfLines={1}>
        {negocio.direccion}
      </Text>
    </View>
  ) : (
    <View style={styles.direccionFlex} />
  );

  if (esTile) {
    return (
      <Pressable
        onPress={abrir}
        style={({ pressed }) => [
          styles.tile,
          shadows.card,
          pressed && styles.pulsado,
        ]}
        accessibilityLabel={negocio.nombre}
      >
        <View style={styles.tileMedia}>
          {imagen}
          {corazon}
          {estrellas ? (
            <View style={styles.valoracion}>{estrellas}</View>
          ) : null}
        </View>

        <View style={styles.tileCuerpo}>
          <View style={styles.metaFila}>
            <View style={styles.categoriaPill}>
              <CategoriaIcono
                slug={categoria.slug}
                size={10}
                color={tonoCategoria(categoria.slug).color}
              />
              <Text style={[text.eyebrow, styles.categoriaTexto]}>
                {categoria.nombre}
              </Text>
            </View>

            {destacadoChip}
          </View>

          <Text style={[text.card, styles.tileTitulo]} numberOfLines={2}>
            {negocio.nombre}
          </Text>

          {negocio.descripcionCorta ? (
            <Text style={[text.caption, styles.tileDescripcion]} numberOfLines={2}>
              {negocio.descripcionCorta}
            </Text>
          ) : null}

          <View style={styles.tilePie}>
            {direccion}
            {estadoBadge}
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={abrir}
      style={({ pressed }) => [
        styles.row,
        shadows.card,
        pressed && styles.pulsado,
      ]}
      accessibilityLabel={negocio.nombre}
    >
      <View style={styles.rowMedia}>
        {imagen}
        {corazon}
      </View>

      <View style={styles.rowCuerpo}>
        <View style={styles.rowSuperior}>
          <View style={styles.categoriaPill}>
            <CategoriaIcono
              slug={categoria.slug}
              size={10}
              color={tonoCategoria(categoria.slug).color}
            />
            <Text style={[text.eyebrow, styles.categoriaTexto]}>
              {categoria.nombre}
            </Text>
          </View>

          {destacadoChip}
        </View>

        <Text style={[text.h3, styles.rowTitulo]} numberOfLines={2}>
          {negocio.nombre}
        </Text>

        <View style={styles.rowPie}>
          {direccion}
          {estrellas ? (
            <View style={styles.valoracionInline}>{estrellas}</View>
          ) : null}
          {estadoBadge}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pulsado: { opacity: 0.92, transform: [{ scale: 0.995 }] },
  row: {
    flexDirection: "row",
    gap: 14,
    padding: 12,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  rowMedia: { position: "relative" },
  imagenRow: {
    width: 104,
    height: 104,
    borderRadius: radius.md,
    backgroundColor: colors.line,
  },
  rowCuerpo: { flex: 1, gap: 8, paddingVertical: 1 },
  rowSuperior: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  rowTitulo: { fontSize: 15 },
  rowPie: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: "auto",
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  categoriaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.brand50,
    borderWidth: 1,
    borderColor: colors.brand100,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    alignSelf: "flex-start",
    flexShrink: 1,
  },
  categoriaTexto: { color: colors.brand700, flexShrink: 1 },
  tile: {
    width: 244,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
    overflow: "hidden",
  },
  tileMedia: { position: "relative", height: 148, width: "100%" },
  imagenTile: { height: 148, width: "100%", backgroundColor: colors.line },
  placeholder: { alignItems: "center", justifyContent: "center" },
  tileCuerpo: { padding: 14, gap: 9 },
  metaFila: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  tileTitulo: { fontSize: 16 },
  tileDescripcion: { marginTop: -2 },
  tilePie: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 1,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  badgeDestacado: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.brand50,
    borderWidth: 1,
    borderColor: colors.brand100,
  },
  estado: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  punto: { height: 5, width: 5, borderRadius: radius.pill },
  corazon: {
    position: "absolute",
    top: 10,
    right: 10,
    height: 30,
    width: 30,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: whiteAlpha(0.95),
  },
  corazonActivo: { backgroundColor: colors.brand600 },
  valoracion: {
    position: "absolute",
    bottom: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
  },
  valoracionInline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
  },
  valoracionTexto: {
    fontFamily: fonts.bold,
    fontSize: fontSize.label,
    color: colors.text,
  },
  valoracionTotal: {
    fontFamily: fonts.medium,
    fontSize: fontSize.label,
    color: colors.textSoft,
  },
  direccion: { flexDirection: "row", alignItems: "center", gap: 5 },
  direccionFlex: { flex: 1 },
  direccionTexto: {
    ...text.caption,
    flexShrink: 1,
    fontFamily: fonts.semibold,
    color: colors.textMuted,
  },
});
