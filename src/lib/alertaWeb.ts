import { Alert, Platform } from "react-native";

type BotonAlerta = {
  text?: string;
  style?: "default" | "cancel" | "destructive";
  onPress?: () => void;
};

// react-native-web no implementa Alert: sin este shim los diálogos de
// confirmación (cerrar sesión, vaciar carrito…) no hacen nada en la web.
if (Platform.OS === "web" && typeof window !== "undefined") {
  Alert.alert = ((
    titulo: string,
    mensaje?: string,
    botones?: BotonAlerta[],
  ) => {
    const aceptado = window.confirm([titulo, mensaje].filter(Boolean).join("\n\n"));
    if (!aceptado) return;

    const elegido =
      botones?.find((boton) => boton.style === "destructive") ??
      botones?.find((boton) => boton.style !== "cancel");
    elegido?.onPress?.();
  }) as typeof Alert.alert;
}

export {};