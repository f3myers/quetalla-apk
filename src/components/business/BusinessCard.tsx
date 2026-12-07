import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Heart, MapPin, Sparkles, Star } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { CategoriaIcono } from "@/components/ui/CategoryIcon";
import { imagenUrl } from "@/config/env";
import { estaAbiertoAhora } from "@/lib/schedule";
import {
  blackAlpha,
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
  const portada = imagenUrl(portadaDe(negocio));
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
      <CategoriaIcono slug={categoria.slug} size={esTile ? 30 : 24} />
    </LinearGradient>
  );

  const insignias = (
    <View style={styles.insignias}>
      {negocio.destacado ? (
        <View style={styles.badgeDestacado}>
          <Sparkles size={9} color={colors.brand700} />
          <Text style={[text.eyebrow, { color: colors.brand700 }]}>
            Destacado
          </Text>
        </View>
      ) : null}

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
    </View>
  );

  const valoracionBadge =
    negocio.valoracionPromedio > 0 ? (
      <View style={styles.valoracion}>
        <Star
          size={10}
          color={colors.warning}
          fill={colors.warning}
          strokeWidth={1}
        />
        <Text style={styles.valoracionTexto}>{valoracion}</Text>
        {negocio.totalResenas > 0 ? (
          <Text style={styles.valoracionTotal}>({negocio.totalResenas})</Text>
        ) : null}
      </View>
    ) : null;

  const direccion = negocio.direccion ? (
    <View style={styles.direccion}>
      <MapPin size={10} color={colors.brand500} />
      <Text style={styles.direccionTexto} numberOfLines={1}>
        {negocio.direccion}
      </Text>
    </View>
  ) : null;

  if (esTile) {
    return (
      <Pressable
        onPress={abrir}
        style={({ pressed }) => [
          styles.tile,
          shadows.card,
          pressed && styles.pulsado,
        ]}
        accessibilityRole="button"
        accessibilityLabel={negocio.nombre}
      >
        <View style={styles.tileMedia}>
          {imagen}
          <View style={styles.tileSombra} />
          {insignias}
          {corazon}
          {valoracionBadge}
        </View>

        <View style={styles.tileCuerpo}>
          <View style={styles.categoriaPill}>
            <CategoriaIcono slug={categoria.slug} size={9} />
            <Text style={[text.eyebrow, styles.categoriaTexto]}>
              {categoria.nombre}
            </Text>
          </View>

          <Text style={[text.card, styles.tileTitulo]} numberOfLines={2}>
            {negocio.nombre}
          </Text>

          {negocio.descripcionCorta ? (
            <Text style={text.caption} numberOfLines={2}>
              {negocio.descripcionCorta}
            </Text>
          ) : null}

          {direccion}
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
      accessibilityRole="button"
      accessibilityLabel={negocio.nombre}
    >
      <View style={styles.rowMedia}>
        {imagen}
        {corazon}
      </View>

      <View style={styles.rowCuerpo}>
        <View style={styles.rowSuperior}>
          <View style={styles.categoriaPill}>
            <CategoriaIcono slug={categoria.slug} size={9} />
            <Text style={[text.eyebrow, styles.categoriaTexto]}>
              {categoria.nombre}
            </Text>
          </View>
          {valoracionBadge}
        </View>

        <Text style={[text.h3, styles.rowTitulo]} numberOfLines={2}>
          {negocio.nombre}
        </Text>

        <View style={styles.rowPie}>
          {insignias}
          {direccion}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pulsado: { opacity: 0.92, transform: [{ scale: 0.995 }] },
  row: {
    flexDirection: "row",
    gap: 12,
    padding: 10,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  rowMedia: { position: "relative" },
  imagenRow: {
    width: 96,
    height: 96,
    borderRadius: radius.md,
    backgroundColor: colors.line,
  },
  rowCuerpo: { flex: 1, justifyContent: "space-between", paddingVertical: 2 },
  rowSuperior: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  rowTitulo: { marginTop: 6 },
  rowPie: { gap: 6, marginTop: 6 },
  categoriaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.brand50,
    borderWidth: 1,
    borderColor: colors.brand100,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.pill,
    alignSelf: "flex-start",
    maxWidth: "70%",
  },
  categoriaTexto: { color: colors.brand700, flexShrink: 1 },
  tile: {
    width: 232,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
    overflow: "hidden",
  },
  tileMedia: { position: "relative", height: 136, width: "100%" },
  imagenTile: { height: 136, width: "100%", backgroundColor: colors.line },
  placeholder: { alignItems: "center", justifyContent: "center" },
  tileSombra: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 44,
    backgroundColor: blackAlpha(0.18),
  },
  tileCuerpo: { padding: 10, gap: 5 },
  tileTitulo: { fontSize: 15.5 },
  insignias: { flexDirection: "row", gap: 5, flexWrap: "wrap" },
  badgeDestacado: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: whiteAlpha(0.95),
  },
  estado: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  punto: { height: 5, width: 5, borderRadius: radius.pill },
  corazon: {
    position: "absolute",
    top: 8,
    right: 8,
    height: 27,
    width: 27,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: whiteAlpha(0.95),
  },
  corazonActivo: { backgroundColor: colors.brand600 },
  valoracion: {
    position: "absolute",
    bottom: 8,
    right: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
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
  direccion: { flexDirection: "row", alignItems: "center", gap: 4 },
  direccionTexto: {
    ...text.caption,
    flexShrink: 1,
    fontFamily: fonts.semibold,
    color: colors.textMuted,
  },
});
