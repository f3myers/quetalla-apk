import { useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import Boton from "@/components/ui/Boton";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { useSesion } from "@/features/auth/SessionProvider";
import NegocioForm from "@/features/panels/NegocioForm";
import {
  obtenerNegocioAdmin,
  obtenerNegocioPropio,
} from "@/features/panels/api";
import { useRemote } from "@/services/useRemote";
import { colors, text } from "@/theme";

export default function EditarNegocioScreen() {
  const { id, admin } = useLocalSearchParams<{ id?: string; admin?: string }>();
  const router = useRouter();
  const { token, cargando } = useSesion();
  // El mismo formulario sirve al dueño y a la administración.
  const modoAdmin = admin === "1";

  const negocio = useRemote(
    (signal) =>
      token && id
        ? modoAdmin
          ? obtenerNegocioAdmin(token, id, signal)
          : obtenerNegocioPropio(token, id, signal)
        : Promise.resolve(null),
    [token, id, modoAdmin],
  );

  const volver = modoAdmin ? "/panel/administrador" : "/panel/empresario";

  if (cargando || (token && id && negocio.cargando)) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator color={colors.brand600} />
      </View>
    );
  }

  if (!token || !id) {
    return (
      <View style={styles.centro}>
        <Text style={[text.h3, { textAlign: "center" }]}>
          Inicia sesión para editar el negocio.
        </Text>
        <Boton titulo="Entrar" onPress={() => router.replace("/login")} />
      </View>
    );
  }

  if (negocio.error || !negocio.datos) {
    return (
      <View style={styles.centro}>
        <Text style={[text.h3, { textAlign: "center" }]}>
          {negocio.error ?? "No encontramos ese negocio."}
        </Text>
        <Boton
          titulo="Volver al panel"
          onPress={() => router.replace(volver)}
        />
      </View>
    );
  }

  return (
    <View style={styles.pantalla}>
      <ScreenHeader
        titulo={modoAdmin ? "Editar negocio (admin)" : "Editar negocio"}
        subtitulo={negocio.datos.nombre}
      />
      <NegocioForm negocioInicial={negocio.datos} modoAdmin={modoAdmin} />
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  centro: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    padding: 24,
    backgroundColor: colors.background,
  },
});
