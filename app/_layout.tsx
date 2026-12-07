import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from "@expo-google-fonts/plus-jakarta-sans";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { SessionProvider } from "@/features/auth/SessionProvider";
import { CartProvider } from "@/features/cart/CartProvider";
import { FavoritesProvider } from "@/features/favorites/FavoritesProvider";
import "@/lib/alertaWeb";
import { colors } from "@/theme";

export default function RootLayout() {
  const [fuentesCargadas] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  if (!fuentesCargadas) return null;

  return (
    <SafeAreaProvider>
      <SessionProvider>
        <CartProvider>
          <FavoritesProvider>
            <StatusBar style="dark" />

            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
              }}
            >
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="(auth)" />
              <Stack.Screen
                name="carrito"
                options={{ presentation: "modal" }}
              />
              <Stack.Screen name="checkout" />
              <Stack.Screen name="completar-perfil" />
              <Stack.Screen name="perfil" />
              <Stack.Screen name="pedidos" />
              <Stack.Screen name="pedido/[token]" />
              <Stack.Screen name="notificaciones" />
              <Stack.Screen name="panel/[rol]" />
              <Stack.Screen name="panel/nuevo-negocio" />
              <Stack.Screen name="sobre-nosotros" />
              <Stack.Screen name="legal" />
              <Stack.Screen name="negocio/[slug]" />
            </Stack>
          </FavoritesProvider>
        </CartProvider>
      </SessionProvider>
    </SafeAreaProvider>
  );
}