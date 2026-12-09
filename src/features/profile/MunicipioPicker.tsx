import { Check, MapPin, Search, X } from "lucide-react-native";
import { useMemo, useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { entradaBase } from "@/components/ui/entradaBase";
import { colors, fonts, radius, text } from "@/theme";
import type { MunicipioOpcion } from "@/types/user";

type Props = {
  municipios: MunicipioOpcion[];
  seleccionado: string | null;
  cargando?: boolean;
  onSeleccionar: (id: string) => void;
  onCerrar: () => void;
};

export default function MunicipioPicker({
  municipios,
  seleccionado,
  cargando,
  onSeleccionar,
  onCerrar,
}: Props) {
  const insets = useSafeAreaInsets();
  const [busqueda, setBusqueda] = useState("");

  const filtrados = useMemo(() => {
    const patron = busqueda.trim().toLowerCase();

    if (!patron) return municipios;

    return municipios.filter(
      (municipio) =>
        municipio.nombre.toLowerCase().includes(patron) ||
        municipio.provincia.toLowerCase().includes(patron),
    );
  }, [busqueda, municipios]);

  return (
    <Modal
      visible
      transparent
      animationType="slide"
      onRequestClose={onCerrar}
      statusBarTranslucent
    >
      <View style={styles.velo}>
        <Pressable style={styles.fondo} onPress={onCerrar} />

        <View style={[styles.hoja, { paddingBottom: insets.bottom + 8 }]}>
          <View style={styles.cabecera}>
            <View style={styles.cabeceraIcono}>
              <MapPin size={18} color={colors.white} />
            </View>

            <View style={styles.cabeceraTexto}>
              <Text style={[text.eyebrow, { color: colors.brand600 }]}>
                TU UBICACIÓN
              </Text>
              <Text style={[text.h2, styles.titulo]}>Elige tu municipio</Text>
            </View>

            <Pressable
              onPress={onCerrar}
              hitSlop={8}
              style={styles.cerrar}
              accessibilityRole="button"
              accessibilityLabel="Cerrar"
            >
              <X size={15} color={colors.textMuted} strokeWidth={2.4} />
            </Pressable>
          </View>

          <View style={styles.buscador}>
            <Search size={16} color={colors.textSoft} />
            <TextInput
              value={busqueda}
              onChangeText={setBusqueda}
              placeholder="Buscar municipio o provincia"
              placeholderTextColor={colors.textSoft}
              style={styles.buscadorEntrada}
              autoCapitalize="none"
            />
            {busqueda ? (
              <Pressable onPress={() => setBusqueda("")} hitSlop={8}>
                <X size={15} color={colors.textSoft} />
              </Pressable>
            ) : null}
          </View>

          <FlatList
            data={filtrados}
            keyExtractor={(item) => item.id}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.lista}
            ListEmptyComponent={
              <Text style={[text.caption, styles.vacio]}>
                {cargando
                  ? "Cargando municipios…"
                  : "No encontramos ese municipio."}
              </Text>
            }
            renderItem={({ item }) => {
              const activo = item.id === seleccionado;

              return (
                <Pressable
                  onPress={() => {
                    onSeleccionar(item.id);
                    onCerrar();
                  }}
                  style={({ pressed }) => [
                    styles.fila,
                    activo && styles.filaActiva,
                    pressed && styles.pulsado,
                  ]}
                  accessibilityRole="button"
                >
                  <View style={styles.filaTexto}>
                    <Text
                      style={[
                        styles.filaTitulo,
                        activo && styles.filaTituloActivo,
                      ]}
                    >
                      {item.nombre}
                    </Text>
                    <Text style={text.caption}>{item.provincia}</Text>
                  </View>

                  {item.repartoActivo ? (
                    <View style={styles.reparto}>
                      <Text style={styles.repartoTexto}>Reparto</Text>
                    </View>
                  ) : null}

                  {activo ? (
                    <Check
                      size={16}
                      color={colors.brand700}
                      strokeWidth={2.8}
                    />
                  ) : null}
                </Pressable>
              );
            }}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  velo: { flex: 1, justifyContent: "flex-end", backgroundColor: colors.overlaySoft },
  fondo: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  hoja: {
    height: "82%",
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
  },
  cabecera: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  cabeceraIcono: {
    height: 38,
    width: 38,
    borderRadius: radius.icon,
    backgroundColor: colors.brand600,
    alignItems: "center",
    justifyContent: "center",
  },
  cabeceraTexto: { flex: 1, gap: 3 },
  titulo: { fontSize: 17 },
  cerrar: {
    height: 30,
    width: 30,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  buscador: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 6,
    paddingHorizontal: 12,
    height: 44,
    borderRadius: radius.field,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  buscadorEntrada: {
    ...entradaBase,
    flex: 1,
    fontSize: 13.5,
  },
  lista: { paddingHorizontal: 16, paddingBottom: 24, gap: 6 },
  fila: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  filaActiva: { backgroundColor: colors.brand50, borderColor: colors.brand200 },
  pulsado: { opacity: 0.85 },
  filaTexto: { flex: 1, gap: 1 },
  filaTitulo: {
    fontFamily: fonts.semibold,
    fontSize: 13.5,
    color: colors.text,
  },
  filaTituloActivo: { color: colors.brand800 },
  reparto: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.successSoft,
  },
  repartoTexto: {
    fontFamily: fonts.bold,
    fontSize: 9,
    color: colors.successText,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  vacio: { textAlign: "center", paddingVertical: 30 },
});