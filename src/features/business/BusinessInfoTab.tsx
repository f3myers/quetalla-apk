import { StyleSheet, View } from "react-native";
import { InfoComodidades } from "@/features/business/info/InfoComodidades";
import { InfoContacto } from "@/features/business/info/InfoContacto";
import { InfoHorarios } from "@/features/business/info/InfoHorarios";
import { InfoPagos } from "@/features/business/info/InfoPagos";
import { InfoUbicacion } from "@/features/business/info/InfoUbicacion";
import { SobreNegocio } from "@/features/business/info/SobreNegocio";
import type { Negocio } from "@/types/business";

/**
 * Pestaña «Info» de la ficha pública del negocio.
 * Cada tema vive en su propio bloque y en su propio archivo:
 * sobre el negocio, horarios, comodidades, pagos, ubicación y contacto.
 * Así se puede cambiar un bloque sin tocar los demás.
 */
export default function BusinessInfoTab({ negocio }: { negocio: Negocio }) {
  return (
    <View style={styles.contenido}>
      <SobreNegocio descripcion={negocio.descripcion} />
      <InfoHorarios horarios={negocio.horarios} />
      <InfoComodidades
        etiquetas={negocio.etiquetas}
        amenidades={negocio.amenidades}
      />
      <InfoPagos metodos={negocio.metodosPago} />
      <InfoUbicacion negocio={negocio} />
      <InfoContacto negocio={negocio} />
    </View>
  );
}

const styles = StyleSheet.create({
  // Separación uniforme entre bloques.
  contenido: { gap: 12 },
});
