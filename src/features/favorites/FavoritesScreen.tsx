import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Heart } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import HeroCabecera from "@/components/ui/HeroCabecera";
import { colors, fonts, radius, text, whiteAlpha } from "@/theme";
import FavoriteRow from "./FavoriteRow";
import {
  useFavoritos,
  type TipoFavorito,
} from "@/features/favorites/FavoritesProvider";

const FILTROS: { tipo: TipoFavorito; label: string }[] = [
  { tipo: "negocio", label: "Negocios" },
  { tipo: "producto", label: "Productos" },
];

/** Pestaña Favoritos: cabecera con foto (fondo2) y lista de guardados. */
export default function Favoritos() {
  const router = useRouter();
  const { favoritos, quitar } = useFavoritos();
  const [filtro, setFiltro] = useState<TipoFavorito>("negocio");

  const visibles = favoritos.filter((f) => f.tipo === filtro);

  return (
    <View style={styles.pantalla}>
      <StatusBar style="light" />

      <HeroCabecera
        foto="fondo2"
        titulo="Favoritos"
        subtitulo={
          favoritos.length === 0
            ? "Todavía no guardaste nada"
            : `${favoritos.length} ${
                favoritos.length === 1 ? "guardado" : "guardados"
              }`
        }
        accion={
          <View style={styles.cabeceraIcono}>
            <Heart size={18} color={colors.white} fill={whiteAlpha(0.3)} />
          </View>
        }
      />

      <View style={styles.panel}>
        {/* Filtros por tipo de guardado. */}
        <View style={styles.filtros}>
          {FILTROS.map((opcion) => {
            const activo = filtro === opcion.tipo;
            const total = favoritos.filter((f) => f.tipo === opcion.tipo).length;

            return (
              <Pressable
                key={opcion.tipo}
                onPress={() => setFiltro(opcion.tipo)}
                style={[styles.filtro, activo && styles.filtroActivo]}
                accessibilityRole="button"
                accessibilityState={{ selected: activo }}
                accessibilityLabel={`${opcion.label} (${total})`}
              >
                <Text style={[styles.filtroTexto, activo && styles.filtroTextoActivo]}>
                  {opcion.label} ({total})
                </Text>
              </Pressable>
            );
          })}
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contenido}
        >
          {visibles.length === 0 ? (
            <View style={styles.vacio}>
              <View style={styles.vacioIcono}>
                <Heart size={24} color={colors.textSoft} strokeWidth={1.6} />
              </View>

              <Text style={[text.h2, styles.vacioTitulo]}>Nada por aquí</Text>
              <Text style={[text.caption, styles.vacioTexto]}>
                Toca el corazón de un negocio o producto para guardarlo y verlo
                aquí, incluso sin conexión.
              </Text>

              <Pressable
                onPress={() => router.push("/explorar")}
                style={styles.boton}
                accessibilityRole="button"
              >
                <Text style={styles.botonTexto}>Explorar</Text>
              </Pressable>
            </View>
          ) : (
            visibles.map((favorito) => (
              <FavoriteRow
                key={`${favorito.tipo}:${favorito.slug}`}
                favorito={favorito}
                onAbrir={() => {
                  if (favorito.ruta) router.push(favorito.ruta as never);
                }}
                onQuitar={() => quitar(favorito.tipo, favorito.slug)}
              />
            ))
          )}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  cabeceraIcono: {
    height: 42,
    width: 42,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: whiteAlpha(0.16),
    borderWidth: 1,
    borderColor: whiteAlpha(0.2),
  },
  panel: {
    flex: 1,
    marginTop: -22,
    borderTopLeftRadius: radius.panel,
    borderTopRightRadius: radius.panel,
    backgroundColor: colors.background,
    paddingTop: 16,
  },
  filtros: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  filtro: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  filtroActivo: {
    backgroundColor: colors.brand50,
    borderColor: colors.brand200,
  },
  filtroTexto: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.textMuted,
  },
  filtroTextoActivo: { color: colors.brand700 },
  contenido: {
    paddingHorizontal: 20,
    paddingBottom: 130,
    gap: 10,
  },
  vacio: { alignItems: "center", paddingTop: 40 },
  vacioIcono: {
    height: 60,
    width: 60,
    borderRadius: radius.pill,
    backgroundColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  vacioTitulo: { marginTop: 14 },
  vacioTexto: { marginTop: 5, textAlign: "center", maxWidth: 280 },
  boton: {
    marginTop: 16,
    height: 44,
    paddingHorizontal: 22,
    borderRadius: radius.md,
    backgroundColor: colors.brand600,
    alignItems: "center",
    justifyContent: "center",
  },
  botonTexto: { fontFamily: fonts.bold, fontSize: 13, color: colors.white },
});
