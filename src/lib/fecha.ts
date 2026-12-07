const MESES = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

export function fechaCorta(iso: string): string {
  const fecha = new Date(iso);

  if (Number.isNaN(fecha.getTime())) return "";

  return `${fecha.getDate()} ${MESES[fecha.getMonth()]} ${fecha.getFullYear()}`;
}

export function fechaHora(iso: string): string {
  const fecha = new Date(iso);

  if (Number.isNaN(fecha.getTime())) return "";

  const hora = fecha.toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return `${fechaCorta(iso)} · ${hora}`;
}

/** «Hace 5 min», «Hace 3 h», «Hace 2 d»; a partir de 7 días, fecha corta. */
export function haceCuanto(iso: string): string {
  const fecha = new Date(iso);

  if (Number.isNaN(fecha.getTime())) return "";

  const minutos = Math.floor((Date.now() - fecha.getTime()) / 60000);

  if (minutos < 1) return "Ahora mismo";
  if (minutos < 60) return `Hace ${minutos} min`;

  const horas = Math.floor(minutos / 60);

  if (horas < 24) return `Hace ${horas} h`;

  const dias = Math.floor(horas / 24);

  if (dias < 7) return `Hace ${dias} d`;

  return fechaCorta(iso);
}