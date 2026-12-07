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
} from "lucide-react-native";
import { Linking, StyleSheet, Text, View } from "react-native";
import {
  InfoChip,
  Sheet,
  SheetButton,
  SheetHeader,
  SheetSection,
} from "@/components/ui/Sheet";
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
  if (!empleo) return null;

  const whatsapp = empleo.whatsapp?.replace(/[^\d]/g, "");
  const publicado = formatoPublicado(empleo.publicado);

  return (
    <Sheet
      onClose={onClose}
      header={
        <SheetHeader
          icon={<Briefcase size={17} color={colors.white} strokeWidth={2.2} />}
          title={empleo.titulo}
          onClose={onClose}
          subtitle={
            <View style={styles.subtitulo}>
              <Building2 size={11} color={colors.brand500} />
              <Text style={text.caption} numberOfLines={1}>
                {empleo.empresa} · {etiquetaTipoEmpleo(empleo.tipo)}
              </Text>
            </View>
          }
        />
      }
      footer={
        whatsapp ? (
          <SheetButton
            label="Contactar por WhatsApp"
            tone="success"
            icon={<MessageCircle size={15} color={colors.white} strokeWidth={2.4} />}
            onPress={() =>
              Linking.openURL(
                `https://wa.me/${whatsapp}?text=${encodeURIComponent(
                  `Hola, me interesa la oferta laboral: ${empleo.titulo}`,
                )}`,
              )
            }
          />
        ) : (
          <SheetButton label="Cerrar" tone="ghost" onPress={onClose} />
        )
      }
    >
      <View style={styles.chips}>
        {empleo.salario ? (
          <InfoChip
            icon={<Wallet size={11} color={colors.brand600} />}
            label="Salario"
            value={empleo.salario}
          />
        ) : null}

        <InfoChip
          icon={<MapPin size={11} color={colors.brand600} />}
          label="Ubicación"
          value={empleo.ubicacion}
        />

        {empleo.modalidad ? (
          <InfoChip
            icon={<Laptop size={11} color={colors.brand600} />}
            label="Modalidad"
            value={etiquetaModalidad(empleo.modalidad)}
          />
        ) : null}

        {empleo.experiencia ? (
          <InfoChip
            icon={<GraduationCap size={11} color={colors.brand600} />}
            label="Experiencia"
            value={empleo.experiencia}
          />
        ) : null}

        {empleo.vacantes != null ? (
          <InfoChip
            icon={<Users size={11} color={colors.brand600} />}
            label="Vacantes"
            value={String(empleo.vacantes)}
          />
        ) : null}

        {empleo.jornada ? (
          <InfoChip
            icon={<Clock size={11} color={colors.brand600} />}
            label="Jornada"
            value={empleo.jornada}
          />
        ) : null}
      </View>

      <SheetSection title="Descripción">
        <Text style={text.body}>
          {empleo.descripcion ||
            "No se proporcionó una descripción para esta oferta."}
        </Text>
      </SheetSection>

      {empleo.requisitos && empleo.requisitos.length > 0 ? (
        <SheetSection title={`Requisitos (${empleo.requisitos.length})`}>
          <View style={styles.lista}>
            {empleo.requisitos.map((requisito) => (
              <View key={requisito} style={styles.requisito}>
                <CheckCircle2 size={13} color={colors.success} />
                <Text style={[text.bodySmall, { flex: 1 }]}>{requisito}</Text>
              </View>
            ))}
          </View>
        </SheetSection>
      ) : null}

      {empleo.beneficios && empleo.beneficios.length > 0 ? (
        <SheetSection title="Beneficios">
          <View style={styles.chips}>
            {empleo.beneficios.map((beneficio) => (
              <View key={beneficio} style={styles.beneficio}>
                <Sparkles size={9} color={colors.successText} />
                <Text style={styles.beneficioTexto}>{beneficio}</Text>
              </View>
            ))}
          </View>
        </SheetSection>
      ) : null}

      {publicado ? (
        <SheetSection title="Publicado">
          <View style={styles.publicado}>
            <CalendarDays size={12} color={colors.brand500} />
            <Text style={text.caption}>{publicado}</Text>
          </View>
        </SheetSection>
      ) : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  subtitulo: { flexDirection: "row", alignItems: "center", gap: 4 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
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
  beneficio: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.successBorder,
    backgroundColor: colors.successSoft,
  },
  beneficioTexto: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.successText,
  },
  publicado: { flexDirection: "row", alignItems: "center", gap: 5 },
});
