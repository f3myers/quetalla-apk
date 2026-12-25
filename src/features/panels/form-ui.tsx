import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { Camera, ImagePlus } from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { imagenUrl } from "@/config/env";
import {
  subirImagenEvento,
  subirImagenProducto,
} from "@/features/panels/api";
import { prepararImagen } from "@/lib/comprimirImagen";
import { colors, fonts, radius } from "@/theme";

export function GrupoChips<T extends string>({
  etiqueta,
  opciones,
  valor,
  onChange,
  error,
}: {
  etiqueta: string;
  opciones: { clave: T; etiqueta: string }[];
  valor: T | null;
  onChange: (valor: T) => void;
  error?: string | null;
}) {
  return (
    <View style={styles.grupo}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <View style={styles.chips}>
        {opciones.map((opcion) => {
          const activo = opcion.clave === valor;

          return (
            <Pressable
              key={opcion.clave}
              onPress={() => onChange(opcion.clave)}
              style={[styles.chip, activo && styles.chipActivo]}
              accessibilityRole="button"
              accessibilityState={{ selected: activo }}
            >
              <Text
                style={[styles.chipTexto, activo && styles.chipTextoActivo]}
              >
                {opcion.etiqueta}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

export function ImagenSelector({
  token,
  tipo,
  imagen,
  onImagen,
  onError,
}: {
  token: string;
  tipo: "producto" | "evento";
  imagen: string | null;
  onImagen: (url: string) => void;
  onError: (mensaje: string) => void;
}) {
  const [subiendo, setSubiendo] = useState(false);

  async function elegir() {
    const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permiso.granted) {
      onError("Necesitamos permiso para abrir tus fotos.");
      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: tipo === "producto" ? [4, 3] : [16, 9],
      quality: 1,
    });

    if (resultado.canceled || !resultado.assets[0]) return;

    const asset = resultado.assets[0];
    setSubiendo(true);

    try {
      // Producto y evento se reducen a 1200 px y se pasan a WebP.
      const elegida = await prepararImagen(
        {
          uri: asset.uri,
          nombre: asset.fileName,
          tipo: asset.mimeType,
          tamano: asset.fileSize,
          archivo: asset.file ?? null,
        },
        tipo,
      );
      const subida =
        tipo === "producto"
          ? await subirImagenProducto(token, elegida)
          : await subirImagenEvento(token, elegida);

      onImagen(subida.url);
    } catch (fallo) {
      onError(
        fallo instanceof Error ? fallo.message : "No se pudo subir la imagen.",
      );
    } finally {
      setSubiendo(false);
    }
  }

  return (
    <Pressable onPress={elegir} disabled={subiendo} style={styles.imagen}>
      {imagenUrl(imagen ?? undefined) ? (
        <Image
          source={{ uri: imagenUrl(imagen ?? undefined) ?? undefined }}
          style={styles.imagenFoto}
        />
      ) : (
        <View style={styles.imagenVacia}>
          <ImagePlus size={24} color={colors.brand600} />
          <Text style={styles.imagenTexto}>Añadir imagen</Text>
        </View>
      )}

      <View style={styles.imagenBoton}>
        {subiendo ? (
          <ActivityIndicator size="small" color={colors.white} />
        ) : (
          <Camera size={13} color={colors.white} />
        )}
        <Text style={styles.imagenBotonTexto}>
          {imagen ? "Cambiar imagen" : "Subir imagen"}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  grupo: { gap: 7 },
  etiqueta: {
    fontFamily: fonts.semibold,
    fontSize: 11.5,
    color: colors.textMuted,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  chip: {
    minHeight: 32,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    paddingHorizontal: 13,
    justifyContent: "center",
  },
  chipActivo: {
    backgroundColor: colors.brand600,
    borderColor: colors.brand600,
  },
  chipTexto: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.textMuted,
  },
  chipTextoActivo: { color: colors.white },
  error: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.dangerText,
  },
  imagen: {
    height: 140,
    borderRadius: radius.lg,
    overflow: "hidden",
    backgroundColor: colors.brand50,
    borderWidth: 1,
    borderColor: colors.brand100,
    justifyContent: "center",
    alignItems: "center",
  },
  imagenFoto: { height: "100%", width: "100%" },
  imagenVacia: { alignItems: "center", justifyContent: "center", gap: 6 },
  imagenTexto: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.brand700,
  },
  imagenBoton: {
    position: "absolute",
    bottom: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.ink,
    borderRadius: radius.pill,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  imagenBotonTexto: {
    fontFamily: fonts.bold,
    fontSize: 10.5,
    color: colors.white,
  },
});