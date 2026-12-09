import { Text } from "react-native";
import { TarjetaInfo } from "@/features/business/info/TarjetaInfo";
import { text } from "@/theme";

/**
 * Bloque «Sobre el negocio».
 * Solo se muestra cuando el dueño escribió una descripción larga.
 */
export function SobreNegocio({ descripcion }: { descripcion: string }) {
  if (!descripcion) return null;

  return (
    <TarjetaInfo titulo="Sobre el negocio">
      <Text style={text.body}>{descripcion}</Text>
    </TarjetaInfo>
  );
}
