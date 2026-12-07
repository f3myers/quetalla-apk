import {
  Briefcase,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  GraduationCap,
  Laptop,
  MapPin,
  MessageCircle,
  Sparkles,
  Users,
  Wallet,
  X,
} from "lucide-react-native";
import {
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { etiquetaModalidad, etiquetaTipoEmpleo } from "@/types/job";
import { colors, fonts, radius, text } from "@/theme";
import type { EmpleoMock } from "@/data/jobs";

function formatoPublicado(fecha?: string) {
  if (!fecha) return null;

  const valor = new Date(fecha);
  if (Number.isNaN(valor.getTime())) return fecha;

  return valor.toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function JobDetailsModal({
  empleo,
  onClose,
}: {
  empleo: EmpleoMock | null;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();

  if (!empleo) return null;

  const whatsapp = empleo.whatsapp?.replace(/[^\d]/g, "");
  const publicado = formatoPublicado(empleo.publicado);

  return (
    <Modal
      visible
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.velo}>
        <Pressable style={styles.fondo} onPress={onClose} />

        <View style={[styles.hoja, { paddingBottom: insets.bottom + 12 }]}>
          <View style={styles.asa} />

          <View style={styles.cabecera}>
            <View style={styles.cabeceraIcono}>
              <Briefcase size={17} color="#fff" strokeWidth={2.2} />
            </View>

            <View style={styles.cabeceraTexto}>
              <View style={styles.tituloFila}>
                <Text style={[text.h2, { fontSize: 16, flexShrink: 1 }]} numberOfLines={2}>
                  {empleo.titulo}
                </Text>

                <View style={styles.tipo}>
                  <Text style={[text.eyebrow, { color: colors.brand700 }]}>
                    {etiquetaTipoEmpleo(empleo.tipo)}
                  </Text>
                </View>
              </View>

              <View style={styles.empresaFila}>
                <Building2 size={11} color={colors.brand500} />
                <Text style={text.caption} numberOfLines={1}>
                  {empleo.empresa}
                </Text>
              </View>
            </View>

            <Pressable
              onPress={onClose}
              hitSlop={8}
              style={styles.cerrar}
              accessibilityRole="button"
              accessibilityLabel="Cerrar"
            >
              <X size={15} color={colors.textMuted} strokeWidth={2.4} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.contenido}
          >
            <View style={styles.chips}>
              {empleo.salario ? (
                <Chip
                  icono={<Wallet size={11} color={colors.brand600} />}
                  etiqueta="Salario"
                  valor={empleo.salario}
                />
              ) : null}

              <Chip
                icono={<MapPin size={11} color={colors.brand600} />}
                etiqueta="Ubicación"
                valor={empleo.ubicacion}
              />

              {empleo.modalidad ? (
                <Chip
                  icono={<Laptop size={11} color={colors.brand600} />}
                  etiqueta="Modalidad"
                  valor={etiquetaModalidad(empleo.modalidad)}
                />
              ) : null}

              {empleo.experiencia ? (
                <Chip
                  icono={<GraduationCap size={11} color={colors.brand600} />}
                  etiqueta="Experiencia"
                  valor={empleo.experiencia}
                />
              ) : null}

              {empleo.vacantes != null ? (
                <Chip
                  icono={<Users size={11} color={colors.brand600} />}
                  etiqueta="Vacantes"
                  valor={String(empleo.vacantes)}
                />
              ) : null}

              {empleo.jornada ? (
                <Chip
                  icono={<Clock size={11} color={colors.brand600} />}
                  etiqueta="Jornada"
                  valor={empleo.jornada}
                />
              ) : null}
            </View>

            <Seccion titulo="Descripción">
              <Text style={text.body}>
                {empleo.descripcion ||
                  "No se proporcionó una descripción para esta oferta."}
              </Text>
            </Seccion>

            {empleo.requisitos && empleo.requisitos.length > 0 ? (
              <Seccion titulo={`Requisitos (${empleo.requisitos.length})`}>
                <View style={styles.lista}>
                  {empleo.requisitos.map((requisito) => (
                    <View key={requisito} style={styles.requisito}>
                      <CheckCircle2 size={13} color={colors.success} />
                      <Text style={[text.bodySmall, { flex: 1 }]}>{requisito}</Text>
                    </View>
                  ))}
                </View>
              </Seccion>
            ) : null}

            {empleo.beneficios && empleo.beneficios.length > 0 ? (
              <Seccion titulo="Beneficios">
                <View style={styles.etiquetas}>
                  {empleo.beneficios.map((beneficio) => (
                    <View key={beneficio} style={styles.beneficio}>
                      <Sparkles size={9} color={colors.successText} />
                      <Text style={styles.beneficioTexto}>{beneficio}</Text>
                    </View>
                  ))}
                </View>
              </Seccion>
            ) : null}

            {publicado ? (
              <Seccion titulo="Publicado">
                <View style={styles.publicado}>
                  <CalendarDays size={12} color={colors.brand500} />
                  <Text style={text.caption}>{publicado}</Text>
                </View>
              </Seccion>
            ) : null}
          </ScrollView>

          {whatsapp ? (
            <Pressable
              onPress={() =>
                Linking.openURL(
                  `https://wa.me/${whatsapp}?text=${encodeURIComponent(
                    `Hola, me interesa la oferta laboral: ${empleo.titulo}`,
                  )}`,
                )
              }
              style={styles.botonWhatsapp}
              accessibilityRole="button"
            >
              <MessageCircle size={15} color="#fff" strokeWidth={2.4} />
              <Text style={styles.botonTexto}>Contactar por WhatsApp</Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={onClose}
              style={styles.botonPrincipal}
              accessibilityRole="button"
            >
              <Text style={styles.botonTexto}>Cerrar</Text>
            </Pressable>
          )}
        </View>
      </View>
    </Modal>
  );
}

function Chip({
  icono,
  etiqueta,
  valor,
}: {
  icono: React.ReactNode;
  etiqueta: string;
  valor: string;
}) {
  return (
    <View style={styles.chip}>
      <View style={styles.chipIcono}>{icono}</View>
      <View style={styles.chipTexto}>
        <Text style={[text.eyebrow, { color: colors.textSoft }]}>{etiqueta}</Text>
        <Text style={styles.chipValor} numberOfLines={1}>
          {valor}
        </Text>
      </View>
    </View>
  );
}

function Seccion({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.seccion}>
      <Text style={[text.eyebrow, { color: colors.textSoft }]}>{titulo}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  velo: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(15,23,42,0.55)" },
  fondo: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  hoja: {
    maxHeight: "88%",
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 8,
  },
  asa: {
    alignSelf: "center",
    height: 4,
    width: 40,
    borderRadius: 2,
    backgroundColor: colors.border,
  },
  cabecera: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  cabeceraIcono: {
    height: 38,
    width: 38,
    borderRadius: 12,
    backgroundColor: colors.brand600,
    alignItems: "center",
    justifyContent: "center",
  },
  cabeceraTexto: { flex: 1, gap: 3 },
  tituloFila: { flexDirection: "row", alignItems: "center", gap: 6 },
  tipo: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.brand50,
  },
  empresaFila: { flexDirection: "row", alignItems: "center", gap: 4 },
  cerrar: {
    height: 30,
    width: 30,
    borderRadius: 15,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  contenido: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 18, gap: 16 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    flexGrow: 1,
    flexBasis: "46%",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 9,
    paddingVertical: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "#fff",
  },
  chipIcono: {
    height: 24,
    width: 24,
    borderRadius: 8,
    backgroundColor: colors.brand50,
    alignItems: "center",
    justifyContent: "center",
  },
  chipTexto: { flex: 1, gap: 1 },
  chipValor: { fontFamily: fonts.semibold, fontSize: 11.5, color: colors.text },
  seccion: { gap: 7 },
  lista: { gap: 6 },
  requisito: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.background,
  },
  etiquetas: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  beneficio: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: "#d1fae5",
    backgroundColor: colors.successSoft,
  },
  beneficioTexto: { fontFamily: fonts.semibold, fontSize: 11, color: colors.successText },
  publicado: { flexDirection: "row", alignItems: "center", gap: 5 },
  botonWhatsapp: {
    marginHorizontal: 16,
    marginTop: 10,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.success,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  botonPrincipal: {
    marginHorizontal: 16,
    marginTop: 10,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.brand600,
    alignItems: "center",
    justifyContent: "center",
  },
  botonTexto: { fontFamily: fonts.bold, fontSize: 13, color: "#fff" },
});
