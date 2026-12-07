import { useEffect, useRef } from "react";
import { Animated, Platform, type ViewStyle } from "react-native";

/** Aparición suave (opacidad + deslizamiento) al montar el bloque. */
export default function Aparecer({
  children,
  delay = 0,
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  style?: ViewStyle;
}) {
  const opacidad = useRef(new Animated.Value(0)).current;
  const desplazamiento = useRef(new Animated.Value(14)).current;

  useEffect(() => {
    const animacion = Animated.parallel([
      Animated.timing(opacidad, {
        toValue: 1,
        duration: 340,
        delay,
        useNativeDriver: Platform.OS !== "web",
      }),
      Animated.timing(desplazamiento, {
        toValue: 0,
        duration: 340,
        delay,
        useNativeDriver: Platform.OS !== "web",
      }),
    ]);

    animacion.start();

    return () => animacion.stop();
  }, [delay, desplazamiento, opacidad]);

  return (
    <Animated.View
      style={[
        { opacity: opacidad, transform: [{ translateY: desplazamiento }] },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}