import { Star } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import Campo from "@/components/ui/Campo";
import {
  Sheet,
  SheetButton,
  SheetHeader,
  SheetSection,
} from "@/components/ui/Sheet";
import { useSesion } from "@/features/auth/SessionProvider";
import { obtenerMiResena, publicarResena } from "@/features/business/api";
import { colors, radius, text } from "@/theme";

const COMENTARIO_MINIMO = 10;
const COMENTARIO_MAXIMO = 1000;

export default function ResenaModal({
  slug,
  negocio,
  onClose,
  onPublicada,
}: {
  slug: string;
  negocio: string;
  onClose: () => void;
  onPublicada: () => void;
}) {
  const { token } = useSesion();
  const router = useRouter();
  const [valoracion, setValoracion] = useState(0);
  const [comentario, setComentario] = useState("");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setCargando(false);
      return;
    }

    let activo = true;

    obtenerMiResena(token, slug)
      .then((miResena) => {
        if (!activo || !miResena) return;
        setValoracion(Math.round(miResena.valoracion));
        setComentario(miResena.comentario ?? "");
      })
      .catch(() => undefined)
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [token, slug]);

  const guardar = async () => {
    if (!token) return;

    if (valoracion < 1) {
      setError("Elige de 1 a 5 estrellas.");
      return;
    }

    const limpio = comentario.trim();

    if (limpio.length > 0 && limpio.length < COMENTARIO_MINIMO) {
      setError(`El comentario necesita al menos ${COMENTARIO_MINIMO} caracteres.`);
      return;
    }

    if (limpio.length > COMENTARIO_MAXIMO) {
      setError(`El comentario no puede pasar de ${COMENTARIO_MAXIMO} caracteres.`);
      return;
    }

    setError(null);
    setGuardando(true);

    try {
      await publicarResena(token, {
        negocio: slug,
        valoracion,
        comentario: limpio || undefined,
      });
      onPublicada();
      onClose();
    } catch (fallo) {
      setError(
        fallo instanceof Error ? fallo.message : "No se pudo publicar la reseña.",
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Sheet
      onClose={onClose}
      header={
        <SheetHeader
          icon={<Star size={17} color={colors.white} fill={colors.white} />}
          eyebrow="TU OPINIÓN"
          title={negocio}
          subtitle={
            <Text style={text.caption}>Cuéntale a la comunidad cómo fue.</Text>
          }
          onClose={onClose}
        />
      }
      footer={
        token ? (
          <SheetButton
            label={guardando ? "Publicando…" : "Publicar reseña"}
            icon={<Star size={15} color={colors.white} />}
            onPress={() => void guardar()}
            disabled={guardando || cargando}
          />
        ) : (
          <SheetButton
            label="Entrar para reseñar"
            onPress={() => {
              onClose();
              router.push({
                pathname: "/login",
                params: { next: `/negocio/${slug}` },
              });
            }}
            tone="ghost"
          />
        )
      }
    >
      <SheetSection title="VALORACIÓN">
        <View style={styles.estrellas}>
          {[1, 2, 3, 4, 5].map((estrella) => {
            const activa = valoracion >= estrella;

            return (
              <Pressable
                key={estrella}
                onPress={() => {
                  setValoracion(estrella);
                  setError(null);
                }}
                hitSlop={6}
                accessibilityRole="button"
                accessibilityLabel={`${estrella} estrellas`}
              >
                <Star
                  size={30}
                  color={activa ? colors.warning : colors.border}
                  fill={activa ? colors.warning : "transparent"}
                  strokeWidth={1.6}
                />
              </Pressable>
            );
          })}
        </View>
        <Text style={[text.caption, { marginTop: 6 }]}>
          {valoracion > 0
            ? `${valoracion} de 5 estrellas`
            : "Toca las estrellas para valorar."}
        </Text>
      </SheetSection>

      {cargando ? (
        <ActivityIndicator color={colors.brand600} />
      ) : token ? (
        <Campo
          etiqueta="Comentario (opcional)"
          valor={comentario}
          onChangeText={(valor) => {
            setComentario(valor);
            setError(null);
          }}
          placeholder="¿Qué te gustó? ¿Qué podrían mejorar?"
          multiline
          maxLength={COMENTARIO_MAXIMO}
          ayuda={`Mínimo ${COMENTARIO_MINIMO} caracteres si escribes.`}
          error={error}
        />
      ) : (
        <View style={styles.aviso}>
          <Text style={[text.bodySmall, styles.avisoTexto]}>
            Inicia sesión para dejar tu reseña. Solo se permite una por negocio y
            puedes editarla cuando quieras.
          </Text>
        </View>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  estrellas: { flexDirection: "row", gap: 8, paddingVertical: 4 },
  aviso: {
    backgroundColor: colors.brand50,
    borderRadius: radius.md,
    padding: 12,
  },
  avisoTexto: { color: colors.brand800, fontSize: 12, lineHeight: 18 },
});