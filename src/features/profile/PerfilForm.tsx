import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import {
  AlertCircle,
  Briefcase,
  Camera,
  Check,
  ChevronRight,
  Loader,
  MapPin,
  Phone,
  User,
} from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Boton from "@/components/ui/Boton";
import Campo from "@/components/ui/Campo";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { useSesion } from "@/features/auth/SessionProvider";
import { prepararImagen } from "@/lib/comprimirImagen";
import {
  guardarPerfil,
  obtenerMunicipios,
  subirAvatar,
} from "@/features/profile/api";
import MunicipioPicker from "@/features/profile/MunicipioPicker";
import { imagenUrl } from "@/config/env";
import { useRemote } from "@/services/useRemote";
import { colors, fonts, radius, text } from "@/theme";
import {
  ETIQUETAS_ESTADO_ROL,
  type RolEstado,
  type RolSolicitable,
} from "@/types/user";

type Props = {
  modo: "alta" | "edicion";
  onGuardado: () => void;
};

const PATRON_TELEFONO = /^[0-9+\- ]+$/;

export default function PerfilForm({ modo, onGuardado }: Props) {
  const router = useRouter();
  const { usuario, token, refrescarPerfil } = useSesion();
  const municipios = useRemote(
    (signal) => obtenerMunicipios(signal),
    [],
  );

  const [inicializado, setInicializado] = useState(false);
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [municipioId, setMunicipioId] = useState<string | null>(null);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [roles, setRoles] = useState<RolSolicitable[]>([]);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [eligiendoFoto, setEligiendoFoto] = useState(false);
  const [verMunicipios, setVerMunicipios] = useState(false);

  useEffect(() => {
    if (!usuario || inicializado) return;

    setNombre(usuario.nombre ?? "");
    setTelefono(usuario.telefono ?? "");
    setMunicipioId(usuario.municipio?.id ?? null);
    setAvatar(usuario.avatar ?? null);
    setInicializado(true);
  }, [usuario, inicializado]);

  const municipio = useMemo(
    () =>
      municipios.datos?.find((item) => item.id === municipioId) ?? null,
    [municipios.datos, municipioId],
  );

  function limpiarError(campo: string) {
    setErrores((actual) => {
      if (!actual[campo]) return actual;
      const siguiente = { ...actual };
      delete siguiente[campo];
      return siguiente;
    });
  }

  function validar() {
    const nuevos: Record<string, string> = {};
    const limpioNombre = nombre.trim();
    const limpioTelefono = telefono.trim();

    if (limpioNombre.length < 3) {
      nuevos.nombre = "Tu nombre necesita al menos 3 caracteres.";
    } else if (limpioNombre.length > 120) {
      nuevos.nombre = "Tu nombre no puede pasar de 120 caracteres.";
    }

    if (!limpioTelefono) {
      nuevos.telefono = "El teléfono es obligatorio.";
    } else if (!PATRON_TELEFONO.test(limpioTelefono)) {
      nuevos.telefono = "Solo admite números, espacios, «+» y «-».";
    } else if (limpioTelefono.length < 8) {
      nuevos.telefono = "El teléfono necesita al menos 8 caracteres.";
    } else if (limpioTelefono.length > 30) {
      nuevos.telefono = "El teléfono no puede pasar de 30 caracteres.";
    }

    if (!municipioId) nuevos.municipio = "Elige tu municipio.";

    return nuevos;
  }

  async function elegirFoto() {
    if (!token) return;

    setError(null);

    const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permiso.granted) {
      setError("Necesitamos permiso para abrir tus fotos.");
      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (resultado.canceled || !resultado.assets[0]) return;

    const asset = resultado.assets[0];
    setEligiendoFoto(true);

    try {
      // Se recorta a 400 px y se pasa a WebP antes de subir.
      const preparada = await prepararImagen(
        {
          uri: asset.uri,
          nombre: asset.fileName,
          tipo: asset.mimeType,
          tamano: asset.fileSize,
          archivo: asset.file ?? null,
        },
        "avatar",
      );
      const { url } = await subirAvatar(token, preparada);

      setAvatar(url);
    } catch (fallo) {
      setError(
        fallo instanceof Error
          ? fallo.message
          : "No se pudo subir la foto de perfil.",
      );
    } finally {
      setEligiendoFoto(false);
    }
  }

  async function guardar() {
    if (!token) return;

    const encontrados = validar();

    if (Object.keys(encontrados).length > 0) {
      setErrores(encontrados);
      setError("Revisa los campos marcados antes de guardar.");
      return;
    }

    setErrores({});
    setError(null);
    setGuardando(true);

    try {
      await guardarPerfil(token, {
        nombre: nombre.trim().replace(/\s+/g, " "),
        telefono: telefono.trim(),
        avatar,
        municipioId,
        roles,
      });

      await refrescarPerfil();
      onGuardado();
    } catch (fallo) {
      const mensaje =
        fallo instanceof Error
          ? fallo.message
          : "No se pudo guardar el perfil.";

      if (mensaje.toLowerCase().includes("mensajero")) {
        setError(
          "Tu solicitud de mensajero fue suspendida y no puedes volver a pedirla.",
        );
      } else {
        setError(mensaje);
      }
    } finally {
      setGuardando(false);
    }
  }

  const rolEmpresario = usuario?.roles.empresario;
  const rolMensajero = usuario?.roles.mensajero;

  function estadoRol(
    rol: RolSolicitable,
    estado: RolEstado | undefined,
  ): string | null {
    if (!estado) return null;
    if (estado === "activo" || estado === "pendiente") {
      return ETIQUETAS_ESTADO_ROL[estado];
    }
    return null;
  }

  function alternarRol(rol: RolSolicitable) {
    setRoles((actuales) =>
      actuales.includes(rol)
        ? actuales.filter((item) => item !== rol)
        : [...actuales, rol],
    );
  }

  const avatarMostrado = imagenUrl(avatar);
  const inicial = (usuario?.nombre || nombre || "Q").charAt(0).toUpperCase();

  return (
    <View style={styles.pantalla}>
      <ScreenHeader
        titulo={modo === "alta" ? "Completa tu perfil" : "Mi perfil"}
        subtitulo={
          modo === "alta"
            ? "Solo faltan tus datos de contacto"
            : "Actualiza tus datos y tus roles"
        }
      />

      <KeyboardAvoidingView
        style={styles.cuerpo}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={8}
      >
        <ScrollView
          contentContainerStyle={styles.contenido}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {modo === "alta" ? (
            <View style={styles.bienvenida}>
              <View style={styles.bienvenidaIcono}>
                <Check size={17} color={colors.successText} strokeWidth={2.6} />
              </View>
              <View style={styles.bienvenidaTexto}>
                <Text style={styles.bienvenidaTitulo}>
                  Tu cuenta ya está creada
                </Text>
                <Text style={text.caption}>
                  Completa estos datos para comprar, vender o repartir en
                  QuéTalla.
                </Text>
              </View>
            </View>
          ) : null}

          <View style={[styles.tarjeta, styles.tarjetaFoto]}>
            <Pressable
              onPress={elegirFoto}
              style={styles.fotoEnvoltorio}
              accessibilityRole="button"
              accessibilityLabel="Cambiar foto de perfil"
            >
              {avatarMostrado ? (
                <Image
                  source={{ uri: avatarMostrado }}
                  style={styles.foto}
                  contentFit="cover"
                />
              ) : (
                <View style={[styles.foto, styles.fotoVacia]}>
                  <Text style={styles.fotoInicial}>{inicial}</Text>
                </View>
              )}

              <View style={styles.fotoBoton}>
                {eligiendoFoto ? (
                  <ActivityIndicator size="small" color={colors.white} />
                ) : (
                  <Camera size={14} color={colors.white} strokeWidth={2.4} />
                )}
              </View>
            </Pressable>

            <View style={styles.fotoTexto}>
              <Text style={styles.fotoTitulo}>Foto de perfil</Text>
              <Text style={text.caption}>
                Toca la foto para cambiarla. Es opcional.
              </Text>
            </View>
          </View>

          <View style={styles.tarjeta}>
            <View style={styles.tarjetaCabecera}>
              <View style={styles.tarjetaIcono}>
                <User size={16} color={colors.brand700} />
              </View>
              <Text style={styles.tarjetaTitulo}>Datos personales</Text>
            </View>

            <Campo
              etiqueta="Nombre y apellidos"
              valor={nombre}
              onChangeText={(valor) => {
                setNombre(valor);
                limpiarError("nombre");
              }}
              placeholder="Nombre y apellidos"
              icono={<User size={16} color={colors.textSoft} />}
              autoCapitalize="words"
              autoComplete="name"
              textContentType="name"
              error={errores.nombre}
              editable={!guardando}
            />

            <Campo
              etiqueta="Teléfono"
              valor={telefono}
              onChangeText={(valor) => {
                setTelefono(valor);
                limpiarError("telefono");
              }}
              placeholder="+53 55555555"
              icono={<Phone size={16} color={colors.textSoft} />}
              keyboardType="phone-pad"
              autoComplete="tel"
              textContentType="telephoneNumber"
              error={errores.telefono}
              editable={!guardando}
            />

            <View style={styles.municipioCampo}>
              <Text style={styles.etiqueta}>Municipio</Text>

              <Pressable
                onPress={() => setVerMunicipios(true)}
                style={({ pressed }) => [
                  styles.municipioBoton,
                  errores.municipio && styles.municipioBotonError,
                  pressed && styles.pulsado,
                ]}
                accessibilityRole="button"
              >
                <MapPin size={16} color={colors.textSoft} />

                <View style={styles.municipioTexto}>
                  <Text
                    style={[
                      styles.municipioValor,
                      !municipio && styles.municipioPlaceholder,
                    ]}
                  >
                    {municipio
                      ? `${municipio.nombre}, ${municipio.provincia}`
                      : municipios.cargando
                        ? "Cargando municipios…"
                        : "Elige tu municipio"}
                  </Text>
                </View>

                <ChevronRight size={16} color={colors.textSoft} />
              </Pressable>

              {errores.municipio ? (
                <Text style={styles.errorCampo}>{errores.municipio}</Text>
              ) : null}

              {municipios.error ? (
                <Pressable onPress={municipios.recargar} hitSlop={6}>
                  <Text style={styles.reintentar}>
                    No cargaron los municipios. Reintentar.
                  </Text>
                </Pressable>
              ) : null}
            </View>
          </View>

          <View style={styles.tarjeta}>
            <View style={styles.tarjetaCabecera}>
              <View style={styles.tarjetaIcono}>
                <Briefcase size={16} color={colors.brand700} />
              </View>
              <Text style={styles.tarjetaTitulo}>¿Qué quieres hacer?</Text>
            </View>

            <Text style={[text.caption, styles.rolesAyuda]}>
              Comprar no necesita rol. Puedes pedir ser empresario (se activa al
              instante) o mensajero (lo aprueba un administrador).
            </Text>

            {(
              [
                {
                  clave: "empresario" as const,
                  titulo: "Soy empresario",
                  detalle: "Publica tu negocio, productos y servicios.",
                  estado: rolEmpresario,
                },
                {
                  clave: "mensajero" as const,
                  titulo: "Quiero repartir",
                  detalle: "Recibe pedidos y entrégalos en tu municipio.",
                  estado: rolMensajero,
                },
              ]
            ).map((opcion) => {
              const estado = estadoRol(opcion.clave, opcion.estado);
              const bloqueado = Boolean(estado) || opcion.estado === "suspendido";
              const seleccionado = roles.includes(opcion.clave);

              return (
                <Pressable
                  key={opcion.clave}
                  onPress={() => !bloqueado && alternarRol(opcion.clave)}
                  style={[
                    styles.rol,
                    seleccionado && styles.rolSeleccionado,
                    bloqueado && styles.rolBloqueado,
                  ]}
                  accessibilityRole="checkbox"
                  accessibilityState={{
                    checked: seleccionado || Boolean(estado),
                    disabled: bloqueado,
                  }}
                >
                  <View
                    style={[
                      styles.rolMarca,
                      (seleccionado || estado) && styles.rolMarcaActiva,
                    ]}
                  >
                    {seleccionado || estado ? (
                      <Check size={12} color={colors.white} strokeWidth={3} />
                    ) : null}
                  </View>

                  <View style={styles.rolTexto}>
                    <Text style={styles.rolTitulo}>{opcion.titulo}</Text>
                    <Text style={text.caption}>{opcion.detalle}</Text>
                  </View>

                  {estado ? (
                    <View style={styles.rolEstado}>
                      <Text style={styles.rolEstadoTexto}>{estado}</Text>
                    </View>
                  ) : opcion.estado === "suspendido" ? (
                    <View style={[styles.rolEstado, styles.rolEstadoMal]}>
                      <Text
                        style={[styles.rolEstadoTexto, styles.rolEstadoMalTexto]}
                      >
                        Suspendido
                      </Text>
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </View>

          {error ? (
            <View style={styles.errorCaja}>
              <AlertCircle size={15} color={colors.dangerText} />
              <Text style={styles.errorTexto}>{error}</Text>
            </View>
          ) : null}

          {modo === "alta" ? (
            <Pressable
              onPress={() =>
                router.replace(
                  "/cuenta" as never,
                )
              }
              hitSlop={8}
            >
              <Text style={styles.omitir}>Completar más tarde</Text>
            </Pressable>
          ) : null}
        </ScrollView>

        <View style={styles.pie}>
          <Boton
            titulo={
              guardando
                ? "Guardando…"
                : modo === "alta"
                  ? "Guardar y continuar"
                  : "Guardar cambios"
            }
            onPress={guardar}
            cargando={guardando}
            desactivado={eligiendoFoto}
            icono={
              guardando || eligiendoFoto ? (
                <Loader size={16} color={colors.white} />
              ) : undefined
            }
          />
        </View>
      </KeyboardAvoidingView>

      {verMunicipios ? (
        <MunicipioPicker
          municipios={municipios.datos ?? []}
          seleccionado={municipioId}
          cargando={municipios.cargando}
          onSeleccionar={(id) => {
            setMunicipioId(id);
            limpiarError("municipio");
          }}
          onCerrar={() => setVerMunicipios(false)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  cuerpo: { flex: 1 },
  contenido: { padding: 16, paddingBottom: 130, gap: 14 },
  bienvenida: {
    flexDirection: "row",
    gap: 10,
    padding: 13,
    borderRadius: radius.md,
    backgroundColor: colors.successSoft,
    borderWidth: 1,
    borderColor: colors.successBorder,
  },
  bienvenidaIcono: {
    height: 30,
    width: 30,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  bienvenidaTexto: { flex: 1, gap: 2 },
  bienvenidaTitulo: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.successText,
  },
  tarjeta: {
    padding: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
    gap: 12,
  },
  tarjetaFoto: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  fotoEnvoltorio: { position: "relative" },
  foto: {
    height: 74,
    width: 74,
    borderRadius: radius.pill,
    backgroundColor: colors.brand50,
  },
  fotoVacia: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.brand200,
  },
  fotoInicial: {
    fontFamily: fonts.extrabold,
    fontSize: 27,
    color: colors.brand700,
  },
  fotoBoton: {
    position: "absolute",
    right: -2,
    bottom: -2,
    height: 26,
    width: 26,
    borderRadius: radius.pill,
    backgroundColor: colors.brand700,
    borderWidth: 2,
    borderColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  fotoTexto: { flex: 1, gap: 2 },
  fotoTitulo: {
    fontFamily: fonts.bold,
    fontSize: 13.5,
    color: colors.text,
  },
  tarjetaCabecera: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  tarjetaIcono: {
    height: 30,
    width: 30,
    borderRadius: radius.xs,
    backgroundColor: colors.brand50,
    alignItems: "center",
    justifyContent: "center",
  },
  tarjetaTitulo: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.text,
  },
  municipioCampo: { gap: 6 },
  etiqueta: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.text,
  },
  municipioBoton: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: radius.field,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  municipioBotonError: {
    borderColor: colors.danger,
    backgroundColor: colors.dangerSoft,
  },
  municipioTexto: { flex: 1 },
  municipioValor: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.text,
  },
  municipioPlaceholder: { color: colors.textSoft },
  pulsado: { opacity: 0.85 },
  errorCampo: {
    fontFamily: fonts.medium,
    fontSize: 11.5,
    color: colors.dangerText,
  },
  reintentar: {
    fontFamily: fonts.semibold,
    fontSize: 11.5,
    color: colors.brand700,
  },
  rolesAyuda: { lineHeight: 17 },
  rol: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 11,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  rolSeleccionado: {
    borderColor: colors.brand300,
    backgroundColor: colors.brand50,
  },
  rolBloqueado: { backgroundColor: colors.background },
  rolMarca: {
    height: 20,
    width: 20,
    borderRadius: radius.xs,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  rolMarcaActiva: {
    backgroundColor: colors.brand700,
    borderColor: colors.brand700,
  },
  rolTexto: { flex: 1, gap: 1 },
  rolTitulo: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.text,
  },
  rolEstado: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.successSoft,
  },
  rolEstadoTexto: {
    fontFamily: fonts.bold,
    fontSize: 9,
    letterSpacing: 0.3,
    textTransform: "uppercase",
    color: colors.successText,
  },
  rolEstadoMal: { backgroundColor: colors.dangerSoft },
  rolEstadoMalTexto: { color: colors.dangerText },
  errorCaja: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 11,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: "#fecdd3",
  },
  errorTexto: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 17,
    color: colors.dangerText,
  },
  omitir: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    color: colors.textMuted,
    textAlign: "center",
  },
  pie: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 20,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
});