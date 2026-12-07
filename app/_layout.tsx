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
import { CartProvider } from "@/store/cart";
import { FavoritesProvider } from "@/store/favorites";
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
            <Stack.Screen
              name="carrito"
              options={{ presentation: "modal" }}
            />
            <Stack.Screen name="negocio/[slug]" />
          </Stack>
        </FavoritesProvider>
      </CartProvider>
    </SafeAreaProvider>
  );
}
