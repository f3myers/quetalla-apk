import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import {
  AtSign,
  Camera,
  ChevronRight,
  Globe,
  ImagePlus,
  Link2,
  Mail,
  MapPin,
  Phone,
  Store,
  Tag,
  Trash2,
} from "lucide-react-native";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Boton from "@/components/ui/Boton";
import { prepararImagen } from "@/lib/comprimirImagen";
import Campo from "@/components/ui/Campo";
import { useSesion } from "@/features/auth/SessionProvider";
import { obtenerMunicipios } from "@/features/profile/api";
import MunicipioPicker from "@/features/profile/MunicipioPicker";
import {
  actualizarNegocioAdmin,
  actualizarNegocioPropio,
  crearNegocioPropio,
  eliminarNegocioPropio,
  subirPortadaNegocio,
  type NegocioEditable,
  type NuevoNegocio,
} from "@/features/panels/api";
import { imagenUrl } from "@/config/env";
import { useRemote } from "@/services/useRemote";
import { colors, fonts, radius, text } from "@/theme";

const TIPOS: { clave: NuevoNegocio["tipo"]; etiqueta: string }[] = [
  { clave: "local", etiqueta: "Local" },
  { clave: "servicio", etiqueta: "Servicio" },
  { clave: "tienda", etiqueta: "Tienda" },
  { clave: "empresa", etiqueta: "Empresa" },
];

const PATRON_TELEFONO = /^[0-9+\- ]+$/;
const PATRON_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Props = {
  /** Negocio existente para editar; sin él el formulario publica uno nuevo. */
  negocioInicial?: NegocioEditable | null;
  /** Edición desde el panel de administrador. */
  modoAdmin?: boolean;
};

export default function NegocioForm({ negocioInicial, modoAdmin }: Props) {
  const admin = Boolean(modoAdmin);
  const router = useRouter();
  const { usuario, token } = useSesion();
  const municipios = useRemote((signal) => obtenerMunicipios(signal), []);
  const editando = Boolean(negocioInicial);
  // El dueño no puede guardar mientras el negocio esté suspendido.
  const bloqueado = !admin && Boolean(negocioInicial?.suspendido);

  const [nombre, setNombre] = useState(negocioInicial?.nombre ?? "");
  const [tipo, setTipo] = useState<NuevoNegocio["tipo"]>(
    negocioInicial?.tipo ?? "local",
  );
  const [descripcionCorta, setDescripcionCorta] = useState(
    negocioInicial?.descripcionCorta ?? "",
  );
  const [descripcion, setDescripcion] = useState(
    negocioInicial?.descripcion ?? "",
  );
  const [direccion, setDireccion] = useState(negocioInicial?.direccion ?? "");
  const [telefono, setTelefono] = useState(negocioInicial?.telefono ?? "");
  const [whatsapp, setWhatsapp] = useState(negocioInicial?.whatsapp ?? "");
  const [correo, setCorreo] = useState(negocioInicial?.correo ?? "");
  const [sitioWeb, setSitioWeb] = useState(negocioInicial?.sitioWeb ?? "");
  const [instagram, setInstagram] = useState(negocioInicial?.instagram ?? "");
  const [facebook, setFacebook] = useState(negocioInicial?.facebook ?? "");
  const [municipioId, setMunicipioId] = useState<string | null>(
    negocioInicial?.municipioId ?? usuario?.municipio?.id ?? null,
  );
  const [portada, setPortada] = useState<string | null>(
    negocioInicial?.portada ?? null,
  );
  const [subiendoPortada, setSubiendoPortada] = useState(false);
  const [verMunicipios, setVerMunicipios] = useState(false);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(false);

  const municipio = useMemo(
    () => municipios.datos?.find((item) => item.id === municipioId) ?? null,
    [municipios.datos, municipioId],
  );

  const imagenPortada = imagenUrl(portada ?? undefined);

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
    const limpioCorta = descripcionCorta.trim();
    const limpiaDescripcion = descripcion.trim();
    const limpiaDireccion = direccion.trim();
    const limpioTelefono = telefono.trim();
    const limpioWhatsapp = whatsapp.trim();
    const limpioCorreo = correo.trim();

    if (limpioNombre.length < 3) {
      nuevos.nombre = "El nombre necesita al menos 3 caracteres.";
    } else if (limpioNombre.length > 150) {
      nuevos.nombre = "El nombre no puede pasar de 150 caracteres.";
    }

    if (limpioCorta.length < 10) {
      nuevos.descripcionCorta = "Escribe al menos 10 caracteres.";
    } else if (limpioCorta.length > 200) {
      nuevos.descripcionCorta = "No puede pasar de 200 caracteres.";
    }

    if (limpiaDescripcion.length < 30) {
      nuevos.descripcion = "Cuéntanos un poco más (mínimo 30 caracteres).";
    } else if (limpiaDescripcion.length > 4000) {
      nuevos.descripcion = "No puede pasar de 4000 caracteres.";
    }

    if (limpiaDireccion.length < 10) {
      nuevos.direccion = "Indica una dirección completa (mínimo 10).";
    } else if (limpiaDireccion.length > 255) {
      nuevos.direccion = "No puede pasar de 255 caracteres.";
    }

    if (!limpioTelefono) {
      nuevos.telefono = "El teléfono es obligatorio.";
    } else if (
      !PATRON_TELEFONO.test(limpioTelefono) ||
      limpioTelefono.length < 8 ||
      limpioTelefono.length > 40
    ) {
      nuevos.telefono = "Escribe un teléfono válido (mínimo 8 dígitos).";
    }

    if (!limpioWhatsapp) {
      nuevos.whatsapp = "El WhatsApp es obligatorio.";
    } else if (
      !PATRON_TELEFONO.test(limpioWhatsapp) ||
      limpioWhatsapp.length < 8 ||
      limpioWhatsapp.length > 40
    ) {
      nuevos.whatsapp = "Escribe un WhatsApp válido.";
    }

    if (!PATRON_CORREO.test(limpioCorreo) || limpioCorreo.length > 120) {
      nuevos.correo = "Escribe un correo válido.";
    }

    if (!municipioId) nuevos.municipio = "Elige el municipio del negocio.";

    if (sitioWeb && !/^https?:\/\/.+/i.test(sitioWeb.trim())) {
      nuevos.sitioWeb = "Empieza por http:// o https://";
    }

    return nuevos;
  }

  async function elegirPortada() {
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
      aspect: [16, 9],
      quality: 1,
    });

    if (resultado.canceled || !resultado.assets[0]) return;

    const asset = resultado.assets[0];
    setSubiendoPortada(true);

    try {
      // La portada se reduce a 1600 px y se pasa a WebP antes de subir.
      const preparada = await prepararImagen(
        {
          uri: asset.uri,
          nombre: asset.fileName,
          tipo: asset.mimeType,
          tamano: asset.fileSize,
          archivo: asset.file ?? null,
        },
        "negocio",
      );
      const { url } = await subirPortadaNegocio(token, preparada);

      setPortada(url);
    } catch (fallo) {
      setError(
        fallo instanceof Error ? fallo.message : "No se pudo subir la portada.",
      );
    } finally {
      setSubiendoPortada(false);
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

    const datos: NuevoNegocio = {
      nombre: nombre.trim(),
      tipo,
      descripcionCorta: descripcionCorta.trim(),
      descripcion: descripcion.trim(),
      direccion: direccion.trim(),
      telefono: telefono.trim(),
      whatsapp: whatsapp.trim(),
      correo: correo.trim().toLowerCase(),
      municipioId: municipioId as string,
      sitioWeb: sitioWeb.trim() || "",
      instagram: instagram.trim() || "",
      facebook: facebook.trim() || "",
      portada: portada ?? undefined,
    };

    try {
      if (negocioInicial) {
        if (admin) {
          await actualizarNegocioAdmin(token, negocioInicial.id, datos);
          router.replace("/panel/administrador");
        } else {
          await actualizarNegocioPropio(token, negocioInicial.id, datos);
          router.replace(`/panel/negocio/${negocioInicial.id}`);
        }
      } else {
        await crearNegocioPropio(token, datos);
        router.replace("/panel/empresario");
      }
    } catch (fallo) {
      setError(
        fallo instanceof Error
          ? fallo.message
          : "No se pudo guardar el negocio.",
      );
    } finally {
      setGuardando(false);
    }
  }

  function eliminar() {
    if (!token || !negocioInicial) return;

    Alert.alert(
      "Eliminar negocio",
      "Se ocultará del catálogo y perderás acceso a sus productos. Esta acción no se puede deshacer.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => {
            void (async () => {
              setEliminando(true);

              try {
                await eliminarNegocioPropio(token, negocioInicial.id);
                router.replace("/panel/empresario");
              } catch (fallo) {
                setError(
                  fallo instanceof Error
                    ? fallo.message
                    : "No se pudo eliminar el negocio.",
                );
              } finally {
                setEliminando(false);
              }
            })();
          },
        },
      ],
    );
  }

  return (
    <View style={styles.pantalla}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.contenido}
        >
          {bloqueado ? (
            <View style={styles.avisoSuspension}>
              <Text style={styles.avisoSuspensionTitulo}>
                Negocio suspendido
              </Text>
              <Text style={styles.avisoSuspensionTexto}>
                {negocioInicial?.motivoSuspension ??
                  "Un administrador suspendió este negocio."}{" "}
                No puedes editarlo hasta que lo restauren.
              </Text>
            </View>
          ) : null}

          {/* La administración cambia datos; la portada la gestiona el dueño. */}
          {admin || bloqueado ? null : (
          <Pressable
            onPress={elegirPortada}
            disabled={subiendoPortada}
            style={styles.portada}
          >
            {imagenPortada ? (
              <Image source={{ uri: imagenPortada }} style={styles.portadaImagen} />
            ) : (
              <View style={styles.portadaVacia}>
                <ImagePlus size={26} color={colors.brand600} />
              </View>
            )}

            <View style={styles.portadaBoton}>
              {subiendoPortada ? (
                <ActivityIndicator size="small" color={colors.white} />
              ) : (
                <Camera size={14} color={colors.white} />
              )}
              <Text style={styles.portadaBotonTexto}>
                {portada ? "Cambiar portada" : "Añadir portada"}
              </Text>
            </View>
          </Pressable>
          )}

          <Campo
            etiqueta="Nombre del negocio"
            valor={nombre}
            editable={!bloqueado}
            onChangeText={(valor) => {
              setNombre(valor);
              limpiarError("nombre");
            }}
            placeholder="Ej. Panadería La Espiga"
            icono={<Store size={16} color={colors.textSoft} />}
            error={errores.nombre}
            autoCapitalize="words"
            maxLength={150}
          />

          <View style={styles.tipos}>
            <Text style={styles.etiqueta}>Tipo de negocio</Text>
            <View style={styles.tiposFila}>
              {TIPOS.map((opcion) => {
                const activo = opcion.clave === tipo;

                return (
                  <Pressable
                    key={opcion.clave}
                    disabled={bloqueado}
                    onPress={() => setTipo(opcion.clave)}
                    style={[styles.tipo, activo && styles.tipoActivo]}
                  >
                    <Text
                      style={[styles.tipoTexto, activo && styles.tipoTextoActivo]}
                    >
                      {opcion.etiqueta}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Campo
            etiqueta="Descripción corta"
            valor={descripcionCorta}
            editable={!bloqueado}
            onChangeText={(valor) => {
              setDescripcionCorta(valor);
              limpiarError("descripcionCorta");
            }}
            placeholder="Lo que te hace especial, en una línea"
            icono={<Tag size={16} color={colors.textSoft} />}
            error={errores.descripcionCorta}
            maxLength={200}
          />

          <Campo
            etiqueta="Descripción completa"
            valor={descripcion}
            editable={!bloqueado}
            onChangeText={(valor) => {
              setDescripcion(valor);
              limpiarError("descripcion");
            }}
            placeholder="Historia, productos, horarios, servicios…"
            error={errores.descripcion}
            multiline
            maxLength={4000}
          />

          <Campo
            etiqueta="Dirección"
            valor={direccion}
            editable={!bloqueado}
            onChangeText={(valor) => {
              setDireccion(valor);
              limpiarError("direccion");
            }}
            placeholder="Calle, número, reparto"
            icono={<MapPin size={16} color={colors.textSoft} />}
            error={errores.direccion}
            maxLength={255}
          />

          <Pressable
            disabled={bloqueado}
            onPress={() => setVerMunicipios(true)}
            style={styles.selector}
          >
            <MapPin size={16} color={colors.textSoft} />
            <View style={{ flex: 1 }}>
              <Text style={styles.etiqueta}>Municipio</Text>
              <Text
                style={[
                  styles.selectorValor,
                  !municipio && { color: colors.textSoft },
                ]}
              >
                {municipio
                  ? `${municipio.nombre}, ${municipio.provincia}`
                  : "Elige el municipio"}
              </Text>
            </View>
            <ChevronRight size={16} color={colors.textSoft} />
          </Pressable>
          {errores.municipio ? (
            <Text style={styles.errorTexto}>{errores.municipio}</Text>
          ) : null}

          <Campo
            etiqueta="Teléfono"
            valor={telefono}
            editable={!bloqueado}
            onChangeText={(valor) => {
              setTelefono(valor);
              limpiarError("telefono");
            }}
            placeholder="+53 5 000 0000"
            icono={<Phone size={16} color={colors.textSoft} />}
            error={errores.telefono}
            keyboardType="phone-pad"
            maxLength={40}
          />

          <Campo
            etiqueta="WhatsApp"
            valor={whatsapp}
            editable={!bloqueado}
            onChangeText={(valor) => {
              setWhatsapp(valor);
              limpiarError("whatsapp");
            }}
            placeholder="+53 5 000 0000"
            icono={<Phone size={16} color={colors.textSoft} />}
            error={errores.whatsapp}
            keyboardType="phone-pad"
            maxLength={40}
          />

          <Campo
            etiqueta="Correo del negocio"
            valor={correo}
            editable={!bloqueado}
            onChangeText={(valor) => {
              setCorreo(valor);
              limpiarError("correo");
            }}
            placeholder="hola@minegocio.cu"
            icono={<Mail size={16} color={colors.textSoft} />}
            error={errores.correo}
            keyboardType="email-address"
            autoComplete="email"
            maxLength={120}
          />

          <Text style={[text.eyebrow, styles.tituloSeccion]}>
            PRESENCIA EN LÍNEA
          </Text>

          <Campo
            etiqueta="Sitio web (opcional)"
            valor={sitioWeb}
            editable={!bloqueado}
            onChangeText={(valor) => {
              setSitioWeb(valor);
              limpiarError("sitioWeb");
            }}
            placeholder="https://minegocio.cu"
            icono={<Globe size={16} color={colors.textSoft} />}
            error={errores.sitioWeb}
            keyboardType="url"
            maxLength={255}
          />

          <Campo
            etiqueta="Instagram (opcional)"
            valor={instagram}
            editable={!bloqueado}
            onChangeText={setInstagram}
            placeholder="minegocio"
            icono={<AtSign size={16} color={colors.textSoft} />}
            maxLength={50}
          />

          <Campo
            etiqueta="Facebook (opcional)"
            valor={facebook}
            editable={!bloqueado}
            onChangeText={setFacebook}
            placeholder="minegocio"
            icono={<Link2 size={16} color={colors.textSoft} />}
            maxLength={50}
          />

          {error ? (
            <View style={styles.errorCaja}>
              <Text style={styles.errorCajaTexto}>{error}</Text>
            </View>
          ) : null}

          <Boton
            titulo={editando ? "Guardar cambios" : "Publicar negocio"}
            onPress={() => void guardar()}
            cargando={guardando}
            desactivado={subiendoPortada || bloqueado}
          />

          {admin ? (
            <Text style={[text.caption, styles.nota]}>
              Los cambios se guardan de inmediato. Para ocultar o restaurar el
              negocio usa su tarjeta en el panel.
            </Text>
          ) : bloqueado ? null : editando ? (
            <Boton
              titulo="Eliminar negocio"
              variante="peligro"
              icono={<Trash2 size={15} color={colors.dangerText} />}
              onPress={eliminar}
              cargando={eliminando}
            />
          ) : (
            <Text style={[text.caption, styles.nota]}>
              Un administrador revisará la información. Mientras tanto podrás
              seguir editando los datos desde tu panel.
            </Text>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {verMunicipios && (
        <MunicipioPicker
          municipios={municipios.datos ?? []}
          seleccionado={municipioId}
          cargando={municipios.cargando}
          onCerrar={() => setVerMunicipios(false)}
          onSeleccionar={(id) => {
            setMunicipioId(id);
            limpiarError("municipio");
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  avisoSuspension: {
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.dangerText,
    padding: 14,
    gap: 4,
  },
  avisoSuspensionTitulo: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.dangerText,
  },
  avisoSuspensionTexto: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 17,
    color: colors.dangerText,
  },
  contenido: { padding: 16, gap: 14, paddingBottom: 40 },
  portada: {
    height: 150,
    borderRadius: radius.lg,
    overflow: "hidden",
    backgroundColor: colors.brand50,
    borderWidth: 1,
    borderColor: colors.brand100,
    justifyContent: "center",
    alignItems: "center",
  },
  portadaImagen: { height: "100%", width: "100%" },
  portadaVacia: { alignItems: "center", justifyContent: "center", gap: 6 },
  portadaBoton: {
    position: "absolute",
    bottom: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.ink,
    borderRadius: radius.pill,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  portadaBotonTexto: {
    fontFamily: fonts.bold,
    fontSize: 10.5,
    color: colors.white,
  },
  etiqueta: {
    fontFamily: fonts.semibold,
    fontSize: 11.5,
    color: colors.textMuted,
  },
  tipos: { gap: 7 },
  tiposFila: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  tipo: {
    height: 34,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    paddingHorizontal: 15,
    justifyContent: "center",
  },
  tipoActivo: { backgroundColor: colors.brand600, borderColor: colors.brand600 },
  tipoTexto: { fontFamily: fonts.semibold, fontSize: 11.5, color: colors.textMuted },
  tipoTextoActivo: { color: colors.white },
  selector: {
    minHeight: 56,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  selectorValor: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.text,
    marginTop: 2,
  },
  errorTexto: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.dangerText,
    marginTop: -8,
  },
  tituloSeccion: { color: colors.textSoft, marginTop: 8 },
  errorCaja: {
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: "#fecdd3",
    borderRadius: radius.md,
    padding: 10,
  },
  errorCajaTexto: {
    fontFamily: fonts.semibold,
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.dangerText,
  },
  nota: { textAlign: "center" },
});