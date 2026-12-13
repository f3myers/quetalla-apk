import { useRouter, usePathname } from "expo-router";
import type { LucideIcon } from "lucide-react-native";
import {
  ArrowRight,
  BadgeCheck,
  Store,
  UserRound,
  Wallet,
  X,
} from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSesion } from "@/features/auth/SessionProvider";
import {
  accents,
  colors,
  fonts,
  radius,
  shadows,
  type Tono,
} from "@/theme";

type Promo = {
  titulo: string;
  texto: string;
  ruta: string;
  Icono: LucideIcon;
  tono: Tono;
};

/** Avisos pequeños, al estilo de una tienda que anima a comprar o publicar. */
const PROMOS: Promo[] = [
  {
    titulo: "Publica tu negocio",
    texto: "Llega a más clientes de tu municipio. Crear la ficha es gratis.",
    ruta: "/panel/nuevo-negocio",
    Icono: Store,
    tono: "green",
  },
  {
    titulo: "Plan Negocio Pro",
    texto: "Más productos, más empleos y prioridad en tu municipio.",
    ruta: "/planes",
    Icono: BadgeCheck,
    tono: "amber",
  },
  {
    titulo: "Ahorra pagando el año",
    texto: "El plan anual cuesta un 20 % menos por mes.",
    ruta: "/planes",
    Icono: Wallet,
    tono: "violet",
  },
  {
    titulo: "Completa tu perfil",
    texto: "Con teléfono y municipio tus pedidos llegan mejor.",
    ruta: "/perfil",
    Icono: UserRound,
    tono: "sky",
  },
];

const PRIMERA_ESPERA_MS = 18_000;
const INTERVALO_MS = 80_000;
const DURACION_MS = 8_000;

export default function PromocionesToast() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { session } = useSesion();

  const [indice, setIndice] = useState(0);
  const [visible, setVisible] = useState(false);
  const opacidad = useRef(new Animated.Value(0)).current;
  const ocultarRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rutaRef = useRef(pathname);
  const indiceRef = useRef(0);
  const haySesion = Boolean(session);

  rutaRef.current = pathname;

  useEffect(() => {
    Animated.timing(opacidad, {
      toValue: visible ? 1 : 0,
      duration: 220,
      useNativeDriver: Platform.OS !== "web",
    }).start();
  }, [visible, opacidad]);

  useEffect(() => {
    if (!haySesion) return;

    function mostrar() {
      let siguiente = indiceRef.current;

      // No promocionar la pantalla en la que ya está el usuario.
      for (let paso = 0; paso < PROMOS.length; paso += 1) {
        const candidato = (indiceRef.current + paso) % PROMOS.length;

        if (!rutaRef.current.startsWith(PROMOS[candidato].ruta)) {
          siguiente = candidato;
          break;
        }
      }

      indiceRef.current = siguiente;
      setIndice(siguiente);
      setVisible(true);

      if (ocultarRef.current) clearTimeout(ocultarRef.current);
      ocultarRef.current = setTimeout(() => setVisible(false), DURACION_MS);
    }

    const primera = setTimeout(mostrar, PRIMERA_ESPERA_MS);
    const ciclo = setInterval(mostrar, INTERVALO_MS);

    return () => {
      clearTimeout(primera);
      clearInterval(ciclo);

      if (ocultarRef.current) clearTimeout(ocultarRef.current);
    };
  }, [haySesion]);

  const promo = PROMOS[indice];
  const acento = accents[promo.tono];
  const Icono = promo.Icono;

  function abrir() {
    setVisible(false);
    router.push(promo.ruta as never);
  }

  return (
    <View
      pointerEvents="box-none"
      style={[styles.capa, { bottom: insets.bottom + 84 }]}
    >
      <Animated.View
        pointerEvents={visible ? "auto" : "none"}
        accessibilityElementsHidden={!visible}
        importantForAccessibility={visible ? "auto" : "no-hide-descendants"}
        style={[
          styles.tarjeta,
          shadows.floating,
          {
            opacity: opacidad,
            transform: [
              {
                translateY: opacidad.interpolate({
                  inputRange: [0, 1],
                  outputRange: [12, 0],
                }),
              },
            ],
          },
        ]}
      >
        <View
          style={[styles.icono, { backgroundColor: acento.soft }]}
        >
          <Icono size={19} color={acento.strong} strokeWidth={2.1} />
        </View>

        <View style={styles.texto}>
          <Text style={[styles.etiqueta, { color: acento.strong }]}>
            PARA VENDER MÁS
          </Text>
          <Text style={styles.titulo}>{promo.titulo}</Text>
          <Text style={styles.detalle} numberOfLines={2}>
            {promo.texto}
          </Text>

          <Pressable
            onPress={abrir}
            hitSlop={6}
            style={({ pressed }) => [
              styles.accion,
              pressed && styles.pulsado,
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Ver ${promo.titulo}`}
          >
            <Text style={styles.accionTexto}>Ver</Text>
            <ArrowRight size={12} color={colors.brand700} strokeWidth={2.4} />
          </Pressable>
        </View>

        <Pressable
          onPress={() => setVisible(false)}
          hitSlop={8}
          style={styles.cerrar}
          accessibilityRole="button"
          accessibilityLabel="Cerrar promoción"
        >
          <X size={14} color={colors.textSoft} strokeWidth={2.3} />
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  capa: {
    position: "absolute",
    left: 16,
    right: 16,
    alignItems: "center",
  },
  tarjeta: {
    width: "100%",
    maxWidth: 380,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 13,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.brandHairline,
  },
  icono: {
    height: 38,
    width: 38,
    borderRadius: radius.icon,
    alignItems: "center",
    justifyContent: "center",
  },
  texto: { flex: 1, gap: 1 },
  etiqueta: {
    fontFamily: fonts.bold,
    fontSize: 8.5,
    letterSpacing: 0.8,
  },
  titulo: {
    fontFamily: fonts.extrabold,
    fontSize: 13,
    letterSpacing: -0.2,
    color: colors.text,
  },
  detalle: {
    fontFamily: fonts.regular,
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.textMuted,
  },
  accion: {
    marginTop: 5,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.brand50,
  },
  accionTexto: {
    fontFamily: fonts.bold,
    fontSize: 11,
    color: colors.brand700,
  },
  cerrar: {
    height: 24,
    width: 24,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  pulsado: { opacity: 0.7 },
});
