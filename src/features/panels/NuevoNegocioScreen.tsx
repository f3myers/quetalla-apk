import { useRouter } from "expo-router";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import Boton from "@/components/ui/Boton";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { useSesion } from "@/features/auth/SessionProvider";
import NegocioForm from "@/features/panels/NegocioForm";
import { colors, text } from "@/theme";

export default function NuevoNegocioScreen() {
  const router = useRouter();
  const { usuario, token, cargando } = useSesion();

  if (cargando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator color={colors.brand600} />
      </View>
    );
  }

  if (!usuario || !token) {
    return (
      <View style={styles.centro}>
        <Text style={[text.h3, { textAlign: "center" }]}>
          Inicia sesión para publicar un negocio.
        </Text>
        <Boton
          titulo="Entrar"
          onPress={() =>
            router.replace({
              pathname: "/login",
              params: { next: "/panel/nuevo-negocio" },
            })
          }
        />
      </View>
    );
  }

  if (usuario.roles.empresario !== "activo") {
    return (
      <View style={styles.centro}>
        <Text style={[text.h3, { textAlign: "center" }]}>
          Necesitas el rol de empresario activo para publicar negocios.
        </Text>
        <Boton titulo="Ir a mi perfil" onPress={() => router.replace("/perfil")} />
      </View>
    );
  }

  return (
    <View style={styles.pantalla}>
      <ScreenHeader
        titulo="Publicar negocio"
        subtitulo="Quedará en revisión antes de publicarse"
      />
      <NegocioForm />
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