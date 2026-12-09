import { ApiError } from "@/server/http";
import {
  actualizarOferta,
  cambiarActivaOferta,
  crearOferta,
  eliminarOferta,
  listarOfertasDeUsuario,
  type DatosOferta,
  type OfertaEmpleo,
} from "@/server/repositories/jobs-owner";
import {
  MODALIDADES_EMPLEO,
  TIPOS_EMPLEO,
  type ModalidadEmpleo,
  type TipoEmpleo,
} from "@/shared/types/job";
import { falloTexto } from "@/shared/lib/validation";
import { verificarLimitePlan } from "@/server/services/plan-limits";
import type { UsuarioSesion } from "@/shared/types/roles";

const PUESTO_MAXIMO = 100;
const DESCRIPCION_MAXIMA = 1500;
const LISTA_MAXIMA = 10;

const TIPOS = TIPOS_EMPLEO.map((tipo) => tipo.valor);
const MODALIDADES = MODALIDADES_EMPLEO.map((modalidad) => modalidad.valor);

function texto(valor: unknown): string {
  return typeof valor === "string" ? valor.trim() : "";
}

function numero(valor: unknown): number | null {
  const limpio = texto(valor).replace(",", ".");
  if (!limpio) return null;

  const cifra = Number(limpio);
  return Number.isFinite(cifra) ? Math.round(cifra * 100) / 100 : Number.NaN;
}

/** El formulario manda una línea por requisito o beneficio. */
function lineas(valor: unknown): string[] {
  const bruto = Array.isArray(valor)
    ? valor
    : typeof valor === "string"
      ? valor.split(/\r?\n/)
      : [];

  return bruto.map((linea) => String(linea).trim()).filter(Boolean);
}

function listaValida(
  valores: string[],
  etiqueta: string,
  minimo: number,
): string | null {
  if (valores.length > LISTA_MAXIMA) {
    return `Como mucho ${LISTA_MAXIMA} ${etiqueta}.`;
  }

  const corto = valores.find((valor) => valor.length < minimo);
  if (corto) {
    return `Cada ${etiqueta.slice(0, -1)} necesita al menos ${minimo} caracteres.`;
  }

  const largo = valores.find((valor) => valor.length > 255);
  if (largo) return `Cada ${etiqueta.slice(0, -1)} no puede pasar de 255 caracteres.`;

  return null;
}

function limpiarOferta(datos: Record<string, unknown>): DatosOferta {
  const negocioId = texto(datos.negocioId);
  const puesto = texto(datos.puesto);
  const tipo = texto(datos.tipo) as TipoEmpleo;
  const modalidad = texto(datos.modalidad) as ModalidadEmpleo;
  const descripcion = texto(datos.descripcion);
  const monedaId = texto(datos.monedaId);
  const salarioMinimo = numero(datos.salarioMinimo);
  const salarioMaximo = numero(datos.salarioMaximo);
  const vacantes = numero(datos.vacantes);
  const experiencia = texto(datos.experiencia);
  const horario = texto(datos.horario);
  const fechaLimite = texto(datos.fechaLimite);
  const requisitos = lineas(datos.requisitos);
  const beneficios = lineas(datos.beneficios);

  const salarioInvalido =
    (salarioMinimo !== null && (!Number.isFinite(salarioMinimo) || salarioMinimo < 0)) ||
    (salarioMaximo !== null && (!Number.isFinite(salarioMaximo) || salarioMaximo < 0));

  const error = [
    negocioId ? null : "Elige el negocio que publica la oferta.",
    falloTexto(puesto, "El puesto", 5, PUESTO_MAXIMO),
    falloTexto(descripcion, "La descripción", 30, DESCRIPCION_MAXIMA),
    TIPOS.includes(tipo) ? null : "Elige el tipo de jornada.",
    !modalidad || MODALIDADES.includes(modalidad)
      ? null
      : "Elige una modalidad válida.",
    monedaId ? null : "Elige la moneda del salario.",
    salarioInvalido
      ? "El salario no puede ser negativo."
      : salarioMinimo !== null &&
          salarioMaximo !== null &&
          salarioMaximo < salarioMinimo
        ? "El salario máximo no puede ser menor que el mínimo."
        : null,
    vacantes === null || (Number.isInteger(vacantes) && vacantes > 0)
      ? null
      : "Las vacantes tienen que ser un número entero mayor que cero.",
    experiencia.length > 50
      ? "La experiencia no puede pasar de 50 caracteres."
      : null,
    horario.length > 80 ? "El horario no puede pasar de 80 caracteres." : null,
    !fechaLimite || /^\d{4}-\d{2}-\d{2}$/.test(fechaLimite)
      ? null
      : "La fecha límite no es válida.",
    !fechaLimite || fechaLimite >= new Date().toISOString().slice(0, 10)
      ? null
      : "La fecha límite no puede estar en el pasado.",
    listaValida(requisitos, "requisitos", 5),
    listaValida(beneficios, "beneficios", 3),
  ].find(Boolean);

  if (error) {
    throw new ApiError(400, "datos_invalidos", error);
  }

  return {
    negocioId,
    puesto,
    tipo,
    modalidad: modalidad || null,
    descripcion,
    salarioMinimo,
    salarioMaximo,
    monedaId,
    vacantes,
    experiencia: experiencia || null,
    horario: horario || null,
    fechaLimite: fechaLimite || null,
    requisitos,
    beneficios,
  };
}

/** La moneda puede dejar de existir entre que se carga el formulario y se guarda. */
function errorDeReferencia(fallo: unknown): ApiError | null {
  return (fallo as { code?: string } | null)?.code === "23503"
    ? new ApiError(400, "datos_invalidos", "La moneda elegida no existe.")
    : null;
}

const SIN_NEGOCIO = new ApiError(
  404,
  "negocio_no_encontrado",
  "Ese negocio no existe, ya estaba eliminado o no es tuyo.",
);

export async function listarMisOfertas(
  usuarioId: string,
): Promise<OfertaEmpleo[]> {
  return listarOfertasDeUsuario(usuarioId);
}

export async function crearMiOferta(
  usuario: UsuarioSesion,
  datos: Record<string, unknown>,
): Promise<OfertaEmpleo> {
  const limpios = limpiarOferta(datos);

  // Los empleos se cuentan por mes en toda la cuenta.
  await verificarLimitePlan(usuario.id, "empleos");

  let oferta: OfertaEmpleo | null;

  try {
    oferta = await crearOferta(usuario.id, limpios);
  } catch (fallo) {
    throw errorDeReferencia(fallo) ?? fallo;
  }

  if (!oferta) throw SIN_NEGOCIO;

  return oferta;
}

export async function actualizarMiOferta(
  usuario: UsuarioSesion,
  ofertaId: string,
  datos: Record<string, unknown>,
): Promise<OfertaEmpleo> {
  const limpios = limpiarOferta(datos);

  let oferta: OfertaEmpleo | null;

  try {
    oferta = await actualizarOferta(usuario.id, ofertaId, limpios);
  } catch (fallo) {
    throw errorDeReferencia(fallo) ?? fallo;
  }

  if (!oferta) {
    throw new ApiError(404, "oferta_no_encontrada", "Esa oferta no existe o no es tuya.");
  }

  return oferta;
}

export async function cambiarEstadoMiOferta(
  usuario: UsuarioSesion,
  ofertaId: string,
  activa: unknown,
): Promise<boolean> {
  if (typeof activa !== "boolean") {
    throw new ApiError(400, "datos_invalidos", "Indica si la oferta sigue abierta.");
  }

  const actualizada = await cambiarActivaOferta(usuario.id, ofertaId, activa);

  if (!actualizada) {
    throw new ApiError(404, "oferta_no_encontrada", "Esa oferta no existe o no es tuya.");
  }

  return activa;
}

export async function eliminarMiOferta(
  usuario: UsuarioSesion,
  ofertaId: string,
): Promise<void> {
  const eliminada = await eliminarOferta(usuario.id, ofertaId);

  if (!eliminada) {
    throw new ApiError(404, "oferta_no_encontrada", "Esa oferta no existe o no es tuya.");
  }
}
