import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import type { LucideIcon } from "lucide-react-native";
import {
  BadgeCheck,
  Bike,
  Check,
  CreditCard,
  MessageCircle,
  ShoppingBag,
  Store,
  Wallet,
  X,
} from "lucide-react-native";
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useState } from "react";
import { WHATSAPP_ADMIN } from "@/config/env";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { PLANES } from "@/data/planes";
import { formatearNumero } from "@/lib/money";
import {
  accents,
  colors,
  fonts,
  gradients,
  radius,
  shadows,
  text,
  type Tono,
} from "@/theme";
import {
  PERIODOS_PAGO,
  type ClavePlan,
  type PeriodoPago,
  type Plan,
} from "@/types/plan";
import {
  ahorroDelPeriodo,
  precioDelPeriodo,
  precioMensualEquivalente,
  SUFIJO_PERIODO,
} from "@/features/plans/precios";

const ESTILO_PLAN: Record<
  ClavePlan,
  { icono: LucideIcon; tono: Tono; publico: string }
> = {
  comprador: { icono: ShoppingBag, tono: "violet", publico: "Para compradores" },
  negocio: { icono: Store, tono: "green", publico: "Para negocios" },
  "negocio-pro": { icono: BadgeCheck, tono: "amber", publico: "Para negocios" },
  mensajero: { icono: Bike, tono: "sky", publico: "Para mensajeros" },
};

const ETIQUETA_PERIODO: Record<PeriodoPago, string> = {
  mensual: "Mensual",
  semestral: "Semestral",
  anual: "Anual",
};

const PASOS_COBRO = [
  {
    titulo: "Eliges el plan",
    detalle: "Desde esta página o desde tu cuenta.",
  },
  {
    titulo: "Pagas el periodo",
    detalle: "Mensual, semestral o anual, en la moneda que acordemos.",
  },
  {
    titulo: "Se activa en tu cuenta",
    detalle: "Los beneficios aparecen al momento en tu panel.",
  },
];

export default function PlanesScreen() {
  const router = useRouter();
  const [periodo, setPeriodo] = useState<PeriodoPago>("mensual");

  return (
    <View style={styles.pantalla}>
      <ScreenHeader titulo="Planes de suscripción" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contenido}
      >
        <LinearGradient
          colors={gradients.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.portada}
        >
          <View style={styles.burbuja} />
          <Text style={styles.eyebrow}>PLANES DE QUÉTALLA</Text>
          <Text style={styles.titulo}>Elige cómo usar la app.</Text>
          <Text style={styles.entrada}>
            Comprar es gratis siempre. Los planes de pago son para negocios que
            quieren publicar más y salir primero.
          </Text>
        </LinearGradient>

        <View style={[styles.bloque, shadows.card]}>
          <Text style={styles.tituloBloque}>Periodo de pago</Text>
          <Text style={text.caption}>
            Los planes de negocio cuestan menos por mes cuando pagas varios
            meses de una vez.
          </Text>

          <View style={styles.periodos}>
            {PERIODOS_PAGO.map((opcion) => {
              const activo = opcion === periodo;

              return (
                <Pressable
                  key={opcion}
                  onPress={() => setPeriodo(opcion)}
                  style={({ pressed }) => [
                    styles.periodoBoton,
                    activo && styles.periodoBotonActivo,
                    pressed && styles.pulsado,
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: activo }}
                >
                  <Text
                    style={[
                      styles.periodoTexto,
                      activo && styles.periodoTextoActivo,
                    ]}
                  >
                    {ETIQUETA_PERIODO[opcion]}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {PLANES.map((plan) => (
          <TarjetaPlan
            key={plan.clave}
            plan={plan}
            periodo={periodo}
            onElegir={() => router.push(plan.accion.ruta as never)}
          />
        ))}

        <View style={[styles.bloque, shadows.card]}>
          <View style={styles.cabeceraBloque}>
            <CreditCard size={17} color={colors.brand700} strokeWidth={2.1} />
            <Text style={styles.tituloBloque}>Cómo funciona el cobro</Text>
          </View>

          {PASOS_COBRO.map((paso, indice) => (
            <View key={paso.titulo} style={styles.paso}>
              <View style={styles.pasoNumero}>
                <Text style={styles.pasoNumeroTexto}>{indice + 1}</Text>
              </View>
              <View style={styles.pasoTexto}>
                <Text style={styles.pasoTitulo}>{paso.titulo}</Text>
                <Text style={text.caption}>{paso.detalle}</Text>
              </View>
            </View>
          ))}

          <View style={styles.nota}>
            <Wallet size={15} color={colors.textMuted} strokeWidth={2} />
            <Text style={[text.caption, styles.notaTexto]}>
              El cobro automático todavía no está activo. Mientras tanto, un
              administrador revisa el pago y activa el plan en tu cuenta.
            </Text>
          </View>
        </View>

        <Text style={[text.caption, styles.pie]}>
          Los precios son de referencia y pueden cambiar. QuéTalla · Cuba
        </Text>
      </ScrollView>
    </View>
  );
}

function TarjetaPlan({
  plan,
  periodo,
  onElegir,
}: {
  plan: Plan;
  periodo: PeriodoPago;
  onElegir: () => void;
}) {
  const { icono: Icono, tono, publico } = ESTILO_PLAN[plan.clave];
  const acento = accents[tono];
  const precio = precioDelPeriodo(plan, periodo);

  return (
    <View
      style={[
        styles.tarjeta,
        shadows.card,
        plan.destacado && { borderColor: acento.strong, borderWidth: 1.5 },
      ]}
    >
      <View style={styles.tarjetaCabecera}>
        <View
          style={[styles.tarjetaIcono, { backgroundColor: acento.soft }]}
        >
          <Icono size={18} color={acento.strong} strokeWidth={2.1} />
        </View>

        <View style={styles.tarjetaTexto}>
          <Text style={[styles.publico, { color: acento.strong }]}>
            {publico}
          </Text>
          <Text style={styles.nombre}>{plan.nombre}</Text>
        </View>

        {plan.destacado ? (
          <View style={[styles.etiqueta, { backgroundColor: acento.soft }]}>
            <Text style={[styles.etiquetaTexto, { color: acento.strong }]}>
              Recomendado
            </Text>
          </View>
        ) : null}
      </View>

      <Precio plan={plan} tono={tono} periodo={periodo} />

      <Text style={[text.bodySmall, { color: colors.textMuted }]}>
        {plan.resumen}
      </Text>

      {limitesDelPlan(plan).length > 0 ? (
        <View style={styles.limites}>
          {limitesDelPlan(plan).map((limite) => (
            <View key={limite} style={styles.limite}>
              <Text style={styles.limiteTexto}>{limite}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.beneficios}>
        {plan.beneficios.map((beneficio) => (
          <View key={beneficio.texto} style={styles.beneficio}>
            {beneficio.incluido ? (
              <Check
                size={14}
                color={colors.successText}
                strokeWidth={2.6}
              />
            ) : (
              <X size={14} color={colors.textSoft} strokeWidth={2.4} />
            )}
            <Text
              style={[
                text.bodySmall,
                styles.beneficioTexto,
                !beneficio.incluido && styles.beneficioNoIncluido,
              ]}
            >
              {beneficio.texto}
            </Text>
          </View>
        ))}
      </View>

      <Pressable
        onPress={onElegir}
        style={({ pressed }) => [
          styles.boton,
          { backgroundColor: plan.destacado ? acento.strong : colors.brand50 },
          pressed && styles.pulsado,
        ]}
        accessibilityRole="button"
      >
        <Text
          style={[
            styles.botonTexto,
            { color: plan.destacado ? colors.white : colors.brand800 },
          ]}
        >
          {plan.accion.etiqueta}
        </Text>
      </Pressable>

      {plan.pago ? (
        <Pressable
          onPress={() =>
            Linking.openURL(
              `https://wa.me/${WHATSAPP_ADMIN}?text=${encodeURIComponent(
                `Hola, quiero el plan ${plan.nombre} de QuéTalla, pago ${
                  ETIQUETA_PERIODO[periodo].toLowerCase()
                }${
                  precio !== null ? ` (${formatearNumero(precio)} ${plan.moneda})` : ""
                }.`,
              )}`,
            )
          }
          style={({ pressed }) => [
            styles.botonWhatsapp,
            pressed && styles.pulsado,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Pagar el plan ${plan.nombre} por WhatsApp`}
        >
          <MessageCircle size={15} color={colors.successText} />
          <Text style={styles.botonWhatsappTexto}>Pagar por WhatsApp</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function Precio({
  plan,
  tono,
  periodo,
}: {
  plan: Plan;
  tono: Tono;
  periodo: PeriodoPago;
}) {
  const acento = accents[tono];
  const precio = precioDelPeriodo(plan, periodo);
  const mensual = precioMensualEquivalente(plan, periodo);
  const ahorro = ahorroDelPeriodo(plan, periodo);

  if (precio === null) {
    return (
      <Text style={[styles.importe, { color: acento.strong }]}>
        {plan.precioTexto ?? "Sin costo"}
      </Text>
    );
  }

  return (
    <View style={styles.precioBloque}>
      <View style={styles.precio}>
        <Text style={[styles.importe, { color: acento.strong }]}>
          {formatearNumero(precio)} {plan.moneda}
        </Text>
        <Text style={styles.periodo}>/{SUFIJO_PERIODO[periodo]}</Text>
      </View>

      {periodo !== "mensual" && mensual !== null ? (
        <View style={styles.precioDetalle}>
          <Text style={styles.equivalente}>
            Sale a {formatearNumero(mensual)} {plan.moneda}/mes
          </Text>
          {ahorro > 0 ? (
            <View style={[styles.ahorro, { backgroundColor: acento.soft }]}>
              <Text style={[styles.ahorroTexto, { color: acento.strong }]}>
                Ahorras {formatearNumero(ahorro)} {plan.moneda}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

/** Límites de publicación del plan, en frases cortas. */
function limitesDelPlan(plan: Plan): string[] {
  const frases: string[] = [];
  const { limites } = plan;

  // Los planes de comprador y mensajero no publican catálogo.
  if (plan.publico !== "empresario") return frases;

  if (limites.negocios !== null) {
    frases.push(
      limites.negocios === 1 ? "1 negocio" : `${limites.negocios} negocios`,
    );
  }

  if (limites.productos === null) {
    frases.push("Productos sin límite");
  } else {
    frases.push(`${limites.productos} productos`);
  }

  if (limites.empleos !== null) frases.push(`${limites.empleos} empleos/mes`);
  if (limites.eventos !== null) frases.push(`${limites.eventos} eventos/mes`);

  return frases;
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  contenido: { padding: 16, gap: 12, paddingBottom: 40 },
  portada: {
    borderRadius: radius.xl,
    padding: 18,
    overflow: "hidden",
    gap: 8,
  },
  burbuja: {
    position: "absolute",
    right: -50,
    top: -60,
    height: 170,
    width: 170,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  eyebrow: {
    fontFamily: fonts.bold,
    fontSize: 9.5,
    letterSpacing: 1.2,
    color: "rgba(255,255,255,0.6)",
  },
  titulo: {
    fontFamily: fonts.extrabold,
    fontSize: 23,
    lineHeight: 28,
    letterSpacing: -0.6,
    color: colors.white,
    maxWidth: 280,
  },
  entrada: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: "rgba(255,255,255,0.76)",
  },
  tarjeta: {
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
    gap: 10,
  },
  tarjetaCabecera: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  tarjetaIcono: {
    height: 38,
    width: 38,
    borderRadius: radius.icon,
    alignItems: "center",
    justifyContent: "center",
  },
  tarjetaTexto: { flex: 1, gap: 1 },
  publico: {
    fontFamily: fonts.bold,
    fontSize: 9.5,
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  nombre: {
    fontFamily: fonts.extrabold,
    fontSize: 18,
    letterSpacing: -0.3,
    color: colors.text,
  },
  etiqueta: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  etiquetaTexto: {
    fontFamily: fonts.bold,
    fontSize: 9.5,
    letterSpacing: 0.3,
  },
  precioBloque: { gap: 5 },
  precio: { flexDirection: "row", alignItems: "baseline", gap: 3 },
  precioDetalle: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
  },
  equivalente: {
    fontFamily: fonts.medium,
    fontSize: 11.5,
    color: colors.textMuted,
  },
  ahorro: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  ahorroTexto: { fontFamily: fonts.bold, fontSize: 10 },
  importe: {
    fontFamily: fonts.extrabold,
    fontSize: 20,
    letterSpacing: -0.4,
  },
  periodo: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.textSoft,
  },
  limites: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  limite: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  limiteTexto: {
    fontFamily: fonts.semibold,
    fontSize: 10.5,
    color: colors.textMuted,
  },
  beneficios: { gap: 7 },
  beneficio: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  beneficioTexto: { flex: 1 },
  beneficioNoIncluido: { color: colors.textSoft },
  boton: {
    height: 44,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  botonTexto: { fontFamily: fonts.bold, fontSize: 13 },
  botonWhatsapp: {
    height: 42,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.successText,
    backgroundColor: colors.surface,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  botonWhatsappTexto: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.successText,
  },
  pulsado: { opacity: 0.9 },
  bloque: {
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
    gap: 10,
  },
  periodos: { flexDirection: "row", gap: 6 },
  periodoBoton: {
    flex: 1,
    height: 38,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.hairline,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  periodoBotonActivo: {
    borderColor: colors.brand600,
    backgroundColor: colors.brand50,
  },
  periodoTexto: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.textMuted,
  },
  periodoTextoActivo: { color: colors.brand700, fontFamily: fonts.bold },
  cabeceraBloque: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  tituloBloque: {
    fontFamily: fonts.extrabold,
    fontSize: 16,
    letterSpacing: -0.3,
    color: colors.text,
  },
  paso: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  pasoNumero: {
    height: 24,
    width: 24,
    borderRadius: radius.pill,
    backgroundColor: colors.brand100,
    alignItems: "center",
    justifyContent: "center",
  },
  pasoNumeroTexto: {
    fontFamily: fonts.extrabold,
    fontSize: 11.5,
    color: colors.brand700,
  },
  pasoTexto: { flex: 1, gap: 1 },
  pasoTitulo: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.text,
  },
  nota: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 10,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  notaTexto: { flex: 1 },
  pie: { textAlign: "center", marginTop: 4, fontSize: 10.5 },
});
