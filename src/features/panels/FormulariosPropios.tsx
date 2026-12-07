import {
  Briefcase,
  CalendarDays,
  Package,
  Wrench,
} from "lucide-react-native";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Boton from "@/components/ui/Boton";
import Campo from "@/components/ui/Campo";
import { Sheet, SheetHeader } from "@/components/ui/Sheet";
import { useSesion } from "@/features/auth/SessionProvider";
import { GrupoChips, ImagenSelector } from "@/features/panels/form-ui";
import {
  actualizarEmpleoPropio,
  actualizarEventoPropio,
  actualizarProductoPropio,
  actualizarServicioPropio,
  crearEmpleoPropio,
  crearEventoPropio,
  crearProductoPropio,
  crearServicioPropio,
  type CatalogosEmpresario,
  type DatosEventoPropio,
  type DatosOfertaPropia,
  type DatosProductoPropio,
  type DatosServicioPropio,
  type EstadoProducto,
  type EventoPropio,
  type OfertaPropia,
  type ProductoPropio,
  type ServicioPropio,
} from "@/features/panels/api";
import { colors, fonts, radius } from "@/theme";

type Comun = {
  negocioId: string;
  catalogos: CatalogosEmpresario;
  onClose: () => void;
  onSaved: () => void;
};

function Aviso({ mensaje }: { mensaje: string | null }) {
  if (!mensaje) return null;

  return (
    <View style={styles.aviso}>
      <Text style={styles.avisoTexto}>{mensaje}</Text>
    </View>
  );
}

const ESTADOS: { clave: EstadoProducto; etiqueta: string }[] = [
  { clave: "disponible", etiqueta: "Disponible" },
  { clave: "encargo", etiqueta: "Por encargo" },
  { clave: "vitrina", etiqueta: "Solo vitrina" },
  { clave: "agotado", etiqueta: "Agotado" },
];

export function ProductoForm({
  negocioId,
  catalogos,
  inicial,
  onClose,
  onSaved,
}: Comun & { inicial: ProductoPropio | null }) {
  const { token } = useSesion();
  const [nombre, setNombre] = useState(inicial?.nombre ?? "");
  const [descripcion, setDescripcion] = useState(inicial?.descripcion ?? "");
  const [precio, setPrecio] = useState(
    inicial ? String(inicial.precio) : "",
  );
  const [descuento, setDescuento] = useState(
    inicial?.descuento != null ? String(inicial.descuento) : "",
  );
  const [categoriaId, setCategoriaId] = useState(inicial?.categoriaId ?? "");
  const [monedaId, setMonedaId] = useState(inicial?.monedaId ?? "");
  const [estado, setEstado] = useState<EstadoProducto>(
    inicial?.estado ?? "disponible",
  );
  const [imagen, setImagen] = useState<string | null>(inicial?.imagen ?? null);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  async function guardar() {
    if (!token) return;

    if (!nombre.trim() || !descripcion.trim() || !precio.trim()) {
      setError("Completa el nombre, la descripción y el precio.");
      return;
    }

    if (!categoriaId || !monedaId) {
      setError("Elige la categoría y la moneda del producto.");
      return;
    }

    setError(null);
    setGuardando(true);

    const datos: DatosProductoPropio = {
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      precio: precio.trim(),
      descuento: descuento.trim(),
      categoriaId,
      monedaId,
      estado,
      imagen,
    };

    try {
      if (inicial) {
        await actualizarProductoPropio(token, inicial.id, datos);
      } else {
        await crearProductoPropio(token, negocioId, datos);
      }

      onSaved();
      onClose();
    } catch (fallo) {
      setError(
        fallo instanceof Error ? fallo.message : "No se pudo guardar el producto.",
      );
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Sheet
      onClose={onClose}
      header={
        <SheetHeader
          icon={<Package size={18} color={colors.brand700} />}
          eyebrow="CATÁLOGO"
          title={inicial ? "Editar producto" : "Nuevo producto"}
          onClose={onClose}
        />
      }
    >
      <ImagenSelector
        token={token ?? ""}
        tipo="producto"
        imagen={imagen}
        onImagen={setImagen}
        onError={setError}
      />

      <Campo
        etiqueta="Nombre"
        valor={nombre}
        onChangeText={setNombre}
        placeholder="Ej. Caja de bombones"
        maxLength={140}
      />
      <Campo
        etiqueta="Descripción"
        valor={descripcion}
        onChangeText={setDescripcion}
        placeholder="Qué incluye, tamaño, materiales…"
        multiline
        maxLength={1500}
      />
      <Campo
        etiqueta="Precio"
        valor={precio}
        onChangeText={setPrecio}
        placeholder="0.00"
        keyboardType="decimal-pad"
      />
      <Campo
        etiqueta="Descuento (%, opcional)"
        valor={descuento}
        onChangeText={setDescuento}
        placeholder="0"
        keyboardType="number-pad"
        ayuda="Se aplica como oferta sobre el precio."
      />

      <GrupoChips
        etiqueta="Estado"
        opciones={ESTADOS}
        valor={estado}
        onChange={setEstado}
      />
      <GrupoChips
        etiqueta="Categoría"
        opciones={catalogos.categoriasProducto.map((item) => ({
          clave: item.id,
          etiqueta: item.nombre,
        }))}
        valor={categoriaId}
        onChange={setCategoriaId}
      />
      <GrupoChips
        etiqueta="Moneda"
        opciones={catalogos.monedas.map((item) => ({
          clave: item.id,
          etiqueta: item.codigo,
        }))}
        valor={monedaId}
        onChange={setMonedaId}
      />

      <Aviso mensaje={error} />

      <Boton
        titulo={inicial ? "Guardar producto" : "Publicar producto"}
        onPress={() => void guardar()}
        cargando={guardando}
      />
    </Sheet>
  );
}

export function ServicioForm({
  negocioId,
  catalogos,
  inicial,
  onClose,
  onSaved,
}: Comun & { inicial: ServicioPropio | null }) {
  const { token } = useSesion();
  const [nombre, setNombre] = useState(inicial?.nombre ?? "");
  const [descripcion, setDescripcion] = useState(inicial?.descripcion ?? "");
  const [precio, setPrecio] = useState(
    inicial?.precio != null ? String(inicial.precio) : "",
  );
  const [duracion, setDuracion] = useState(
    inicial?.duracionMinutos != null ? String(inicial.duracionMinutos) : "",
  );
  const [descuento, setDescuento] = useState(
    inicial?.descuento != null ? String(inicial.descuento) : "",
  );
  const [categoriaId, setCategoriaId] = useState(inicial?.categoriaId ?? "");
  const [monedaId, setMonedaId] = useState(inicial?.monedaId ?? "");
  const [disponible, setDisponible] = useState(inicial?.disponible ?? true);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  async function guardar() {
    if (!token) return;

    if (!nombre.trim()) {
      setError("El nombre del servicio es obligatorio.");
      return;
    }

    if (!categoriaId || !monedaId) {
      setError("Elige la categoría y la moneda del servicio.");
      return;
    }

    setError(null);
    setGuardando(true);

    const datos: DatosServicioPropio = {
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      precio: precio.trim(),
      duracionMinutos: duracion.trim(),
      descuento: descuento.trim(),
      categoriaId,
      monedaId,
      disponible,
    };

    try {
      if (inicial) {
        await actualizarServicioPropio(token, inicial.id, datos);
      } else {
        await crearServicioPropio(token, negocioId, datos);
      }

      onSaved();
      onClose();
    } catch (fallo) {
      setError(
        fallo instanceof Error ? fallo.message : "No se pudo guardar el servicio.",
      );
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Sheet
      onClose={onClose}
      header={
        <SheetHeader
          icon={<Wrench size={18} color={colors.brand700} />}
          eyebrow="SERVICIOS"
          title={inicial ? "Editar servicio" : "Nuevo servicio"}
          onClose={onClose}
        />
      }
    >
      <Campo
        etiqueta="Nombre"
        valor={nombre}
        onChangeText={setNombre}
        placeholder="Ej. Corte y peinado"
        maxLength={120}
      />
      <Campo
        etiqueta="Descripción (opcional)"
        valor={descripcion}
        onChangeText={setDescripcion}
        placeholder="En qué consiste el servicio"
        multiline
        maxLength={255}
      />
      <Campo
        etiqueta="Precio (opcional)"
        valor={precio}
        onChangeText={setPrecio}
        placeholder="0.00"
        keyboardType="decimal-pad"
      />
      <Campo
        etiqueta="Duración en minutos (opcional)"
        valor={duracion}
        onChangeText={setDuracion}
        placeholder="60"
        keyboardType="number-pad"
      />
      <Campo
        etiqueta="Descuento (%, opcional)"
        valor={descuento}
        onChangeText={setDescuento}
        placeholder="0"
        keyboardType="number-pad"
      />

      <GrupoChips
        etiqueta="Categoría"
        opciones={catalogos.categoriasServicio.map((item) => ({
          clave: item.id,
          etiqueta: item.nombre,
        }))}
        valor={categoriaId}
        onChange={setCategoriaId}
      />
      <GrupoChips
        etiqueta="Moneda"
        opciones={catalogos.monedas.map((item) => ({
          clave: item.id,
          etiqueta: item.codigo,
        }))}
        valor={monedaId}
        onChange={setMonedaId}
      />
      <GrupoChips
        etiqueta="Disponibilidad"
        opciones={[
          { clave: "si", etiqueta: "Disponible" },
          { clave: "no", etiqueta: "Pausado" },
        ]}
        valor={disponible ? "si" : "no"}
        onChange={(valor) => setDisponible(valor === "si")}
      />

      <Aviso mensaje={error} />

      <Boton
        titulo={inicial ? "Guardar servicio" : "Publicar servicio"}
        onPress={() => void guardar()}
        cargando={guardando}
      />
    </Sheet>
  );
}

const TIPOS_EMPLEO = [
  { clave: "tiempo_completo", etiqueta: "Tiempo completo" },
  { clave: "medio_tiempo", etiqueta: "Medio tiempo" },
  { clave: "temporal", etiqueta: "Temporal" },
  { clave: "practicas", etiqueta: "Prácticas" },
];

const MODALIDADES = [
  { clave: "presencial", etiqueta: "Presencial" },
  { clave: "remoto", etiqueta: "Remoto" },
  { clave: "hibrido", etiqueta: "Híbrido" },
  { clave: "cualquiera", etiqueta: "Sin especificar" },
];

export function EmpleoForm({
  negocioId,
  catalogos,
  inicial,
  onClose,
  onSaved,
}: Comun & { inicial: OfertaPropia | null }) {
  const { token } = useSesion();
  const [puesto, setPuesto] = useState(inicial?.puesto ?? "");
  const [tipo, setTipo] = useState(inicial?.tipo ?? "tiempo_completo");
  const [modalidad, setModalidad] = useState(
    inicial?.modalidad ?? "cualquiera",
  );
  const [descripcion, setDescripcion] = useState(inicial?.descripcion ?? "");
  const [salarioMinimo, setSalarioMinimo] = useState(
    inicial?.salarioMinimo != null ? String(inicial.salarioMinimo) : "",
  );
  const [salarioMaximo, setSalarioMaximo] = useState(
    inicial?.salarioMaximo != null ? String(inicial.salarioMaximo) : "",
  );
  const [monedaId, setMonedaId] = useState(inicial?.monedaId ?? "");
  const [vacantes, setVacantes] = useState(
    inicial?.vacantes != null ? String(inicial.vacantes) : "1",
  );
  const [experiencia, setExperiencia] = useState(inicial?.experiencia ?? "");
  const [horario, setHorario] = useState(inicial?.horario ?? "");
  const [fechaLimite, setFechaLimite] = useState(inicial?.fechaLimite ?? "");
  const [requisitos, setRequisitos] = useState(
    inicial?.requisitos.join("\n") ?? "",
  );
  const [beneficios, setBeneficios] = useState(
    inicial?.beneficios.join("\n") ?? "",
  );
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  async function guardar() {
    if (!token) return;

    if (!puesto.trim() || !descripcion.trim()) {
      setError("El puesto y la descripción son obligatorios.");
      return;
    }

    if (!monedaId) {
      setError("Elige la moneda del salario.");
      return;
    }

    setError(null);
    setGuardando(true);

    const datos: DatosOfertaPropia = {
      negocioId,
      puesto: puesto.trim(),
      tipo,
      modalidad: modalidad === "cualquiera" ? "" : modalidad,
      descripcion: descripcion.trim(),
      salarioMinimo: salarioMinimo.trim(),
      salarioMaximo: salarioMaximo.trim(),
      monedaId,
      vacantes: vacantes.trim(),
      experiencia: experiencia.trim(),
      horario: horario.trim(),
      fechaLimite: fechaLimite.trim(),
      requisitos: requisitos.trim(),
      beneficios: beneficios.trim(),
    };

    try {
      if (inicial) {
        await actualizarEmpleoPropio(token, inicial.id, datos);
      } else {
        await crearEmpleoPropio(token, datos);
      }

      onSaved();
      onClose();
    } catch (fallo) {
      setError(
        fallo instanceof Error ? fallo.message : "No se pudo guardar la oferta.",
      );
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Sheet
      onClose={onClose}
      header={
        <SheetHeader
          icon={<Briefcase size={18} color={colors.brand700} />}
          eyebrow="EMPLEOS"
          title={inicial ? "Editar oferta" : "Nueva oferta de empleo"}
          onClose={onClose}
        />
      }
    >
      <Campo
        etiqueta="Puesto"
        valor={puesto}
        onChangeText={setPuesto}
        placeholder="Ej. Dependiente de tienda"
        maxLength={100}
      />
      <GrupoChips
        etiqueta="Tipo de jornada"
        opciones={TIPOS_EMPLEO}
        valor={tipo}
        onChange={setTipo}
      />
      <GrupoChips
        etiqueta="Modalidad"
        opciones={MODALIDADES}
        valor={modalidad}
        onChange={setModalidad}
      />
      <Campo
        etiqueta="Descripción"
        valor={descripcion}
        onChangeText={setDescripcion}
        placeholder="Funciones, equipo, condiciones…"
        multiline
        maxLength={1500}
      />
      <View style={styles.fila}>
        <View style={styles.mitad}>
          <Campo
            etiqueta="Salario mínimo"
            valor={salarioMinimo}
            onChangeText={setSalarioMinimo}
            placeholder="0"
            keyboardType="decimal-pad"
          />
        </View>
        <View style={styles.mitad}>
          <Campo
            etiqueta="Salario máximo"
            valor={salarioMaximo}
            onChangeText={setSalarioMaximo}
            placeholder="0"
            keyboardType="decimal-pad"
          />
        </View>
      </View>
      <GrupoChips
        etiqueta="Moneda del salario"
        opciones={catalogos.monedas.map((item) => ({
          clave: item.id,
          etiqueta: item.codigo,
        }))}
        valor={monedaId}
        onChange={setMonedaId}
      />
      <Campo
        etiqueta="Vacantes"
        valor={vacantes}
        onChangeText={setVacantes}
        placeholder="1"
        keyboardType="number-pad"
      />
      <Campo
        etiqueta="Experiencia (opcional)"
        valor={experiencia}
        onChangeText={setExperiencia}
        placeholder="Ej. 1 año en atención al cliente"
        maxLength={50}
      />
      <Campo
        etiqueta="Horario (opcional)"
        valor={horario}
        onChangeText={setHorario}
        placeholder="Ej. L-V 9:00-17:00"
        maxLength={80}
      />
      <Campo
        etiqueta="Fecha límite (opcional)"
        valor={fechaLimite}
        onChangeText={setFechaLimite}
        placeholder="AAAA-MM-DD"
        ayuda="Formato 2026-12-31."
      />
      <Campo
        etiqueta="Requisitos (uno por línea)"
        valor={requisitos}
        onChangeText={setRequisitos}
        placeholder={"Ej. Secundaria terminada\nBuena comunicación"}
        multiline
      />
      <Campo
        etiqueta="Beneficios (uno por línea)"
        valor={beneficios}
        onChangeText={setBeneficios}
        placeholder={"Ej. Comida incluida\nTransporte"}
        multiline
      />

      <Aviso mensaje={error} />

      <Boton
        titulo={inicial ? "Guardar oferta" : "Publicar oferta"}
        onPress={() => void guardar()}
        cargando={guardando}
      />
    </Sheet>
  );
}

export function EventoForm({
  negocioId,
  catalogos,
  inicial,
  onClose,
  onSaved,
}: Comun & { inicial: EventoPropio | null }) {
  const { token } = useSesion();
  const [titulo, setTitulo] = useState(inicial?.titulo ?? "");
  const [descripcion, setDescripcion] = useState(inicial?.descripcion ?? "");
  const [fecha, setFecha] = useState(inicial?.fecha ?? "");
  const [hora, setHora] = useState(inicial?.hora ?? "");
  const [ubicacion, setUbicacion] = useState(inicial?.ubicacion ?? "");
  const [precio, setPrecio] = useState(
    inicial?.precio != null ? String(inicial.precio) : "",
  );
  const [descuento, setDescuento] = useState(
    inicial?.descuento != null ? String(inicial.descuento) : "",
  );
  const [monedaId, setMonedaId] = useState(inicial?.monedaId ?? "");
  const [imagen, setImagen] = useState<string | null>(inicial?.imagen ?? null);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  async function guardar() {
    if (!token) return;

    if (!titulo.trim() || !descripcion.trim() || !fecha.trim()) {
      setError("El título, la descripción y la fecha son obligatorios.");
      return;
    }

    if (!monedaId) {
      setError("Elige la moneda del evento.");
      return;
    }

    setError(null);
    setGuardando(true);

    const datos: DatosEventoPropio = {
      negocioId,
      titulo: titulo.trim(),
      descripcion: descripcion.trim(),
      fecha: fecha.trim(),
      hora: hora.trim(),
      ubicacion: ubicacion.trim(),
      precio: precio.trim(),
      descuento: descuento.trim(),
      monedaId,
      imagen,
    };

    try {
      if (inicial) {
        await actualizarEventoPropio(token, inicial.id, datos);
      } else {
        await crearEventoPropio(token, datos);
      }

      onSaved();
      onClose();
    } catch (fallo) {
      setError(
        fallo instanceof Error ? fallo.message : "No se pudo guardar el evento.",
      );
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Sheet
      onClose={onClose}
      header={
        <SheetHeader
          icon={<CalendarDays size={18} color={colors.brand700} />}
          eyebrow="EVENTOS"
          title={inicial ? "Editar evento" : "Nuevo evento"}
          onClose={onClose}
        />
      }
    >
      <ImagenSelector
        token={token ?? ""}
        tipo="evento"
        imagen={imagen}
        onImagen={setImagen}
        onError={setError}
      />
      <Campo
        etiqueta="Título"
        valor={titulo}
        onChangeText={setTitulo}
        placeholder="Ej. Noche de jazz"
        maxLength={150}
      />
      <Campo
        etiqueta="Descripción"
        valor={descripcion}
        onChangeText={setDescripcion}
        placeholder="Qué pasará, artistas, dinámica…"
        multiline
        maxLength={2000}
      />
      <View style={styles.fila}>
        <View style={styles.mitad}>
          <Campo
            etiqueta="Fecha"
            valor={fecha}
            onChangeText={setFecha}
            placeholder="AAAA-MM-DD"
          />
        </View>
        <View style={styles.mitad}>
          <Campo
            etiqueta="Hora (opcional)"
            valor={hora}
            onChangeText={setHora}
            placeholder="HH:MM"
          />
        </View>
      </View>
      <Campo
        etiqueta="Ubicación"
        valor={ubicacion}
        onChangeText={setUbicacion}
        placeholder="Dirección o lugar del evento"
        maxLength={500}
      />
      <View style={styles.fila}>
        <View style={styles.mitad}>
          <Campo
            etiqueta="Precio (vacío = gratis)"
            valor={precio}
            onChangeText={setPrecio}
            placeholder="0.00"
            keyboardType="decimal-pad"
          />
        </View>
        <View style={styles.mitad}>
          <Campo
            etiqueta="Descuento (%)"
            valor={descuento}
            onChangeText={setDescuento}
            placeholder="0"
            keyboardType="number-pad"
          />
        </View>
      </View>
      <GrupoChips
        etiqueta="Moneda"
        opciones={catalogos.monedas.map((item) => ({
          clave: item.id,
          etiqueta: item.codigo,
        }))}
        valor={monedaId}
        onChange={setMonedaId}
      />

      <Aviso mensaje={error} />

      <Boton
        titulo={inicial ? "Guardar evento" : "Publicar evento"}
        onPress={() => void guardar()}
        cargando={guardando}
      />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  aviso: {
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: "#fecdd3",
    borderRadius: radius.md,
    padding: 10,
  },
  avisoTexto: {
    fontFamily: fonts.semibold,
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.dangerText,
  },
  fila: { flexDirection: "row", gap: 10 },
  mitad: { flex: 1 },
});