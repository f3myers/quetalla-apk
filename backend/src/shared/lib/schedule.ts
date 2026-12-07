import type { DiaSemana, HorarioNegocio, Negocio } from "@/shared/types/business";

export const DIAS_SEMANA: DiaSemana[] = [
  "domingo",
  "lunes",
  "martes",
  "miercoles",
  "jueves",
  "viernes",
  "sabado",
];

export function diaSemanaDe(fecha: Date = new Date()): DiaSemana {
  return DIAS_SEMANA[fecha.getDay()];
}

function aMinutos(hora: string): number {
  const [h, m] = hora.split(":").map(Number);

  return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
}

/**
 * Comprueba si una hora cae dentro del horario.
 * Soporta horarios que cruzan la medianoche (por ejemplo 20:00–02:00), que
 * antes se mostraban siempre como "Cerrado".
 */
export function estaDentroDelHorario(
  horario: HorarioNegocio,
  fecha: Date = new Date(),
): boolean {
  const ahora = fecha.getHours() * 60 + fecha.getMinutes();
  const apertura = aMinutos(horario.apertura);
  const cierre = aMinutos(horario.cierre);

  if (apertura === cierre) return true;

  if (cierre < apertura) {
    return ahora >= apertura || ahora < cierre;
  }

  return ahora >= apertura && ahora < cierre;
}

export function estaAbiertoAhora(
  negocio: Negocio,
  fecha: Date = new Date(),
): boolean {
  const dia = diaSemanaDe(fecha);
  const horario = negocio.horarios.find((h) => h.dia === dia);

  if (!horario) return false;

  // Un horario nocturno pertenece también a la madrugada del día siguiente.
  if (estaDentroDelHorario(horario, fecha)) return true;

  const ayer = new Date(fecha);
  ayer.setDate(ayer.getDate() - 1);

  const horarioAyer = negocio.horarios.find(
    (h) => h.dia === diaSemanaDe(ayer),
  );

  return horarioAyer ? estaDentroDelHorario(horarioAyer, fecha) : false;
}

/** "09:00" → "9:00 AM" */
export function formatearHora12(hora: string): string {
  const [hStr, mStr] = hora.split(":");
  const horas = Number(hStr);
  const minutos = mStr ?? "00";

  const periodo = horas >= 12 ? "PM" : "AM";
  const horas12 = horas % 12 || 12;

  return `${horas12}:${minutos} ${periodo}`;
}
