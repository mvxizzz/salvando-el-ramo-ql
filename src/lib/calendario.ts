export interface Calendario {
  semestre: string;
  provisional: boolean;
  inicio: string;
  modulos: { slug: string; abre: string; semana: number }[];
  hitos: { nombre: string; semana: number; fecha: string }[];
}

const ZONA = "America/Santiago";
const fmtFecha = new Intl.DateTimeFormat("en-CA", {
  timeZone: ZONA,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Fecha local de Santiago como YYYY-MM-DD. */
function fechaSantiago(ahora: Date): string {
  return fmtFecha.format(ahora);
}

function diaNumero(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
}

export function estaAbierto(abre: string, ahora: Date, vistaCompleta: boolean): boolean {
  if (vistaCompleta) return true;
  return fechaSantiago(ahora) >= abre;
}

export function semanaActual(inicio: string, ahora: Date): number {
  const dias = diaNumero(fechaSantiago(ahora)) - diaNumero(inicio);
  return dias < 0 ? 0 : Math.floor(dias / 7) + 1;
}

export function esVistaCompleta(search: string): boolean {
  return new URLSearchParams(search).get("vista") === "completa";
}

export function sinCalendario(cal: Calendario | undefined): boolean {
  return !cal || !Array.isArray(cal.modulos) || cal.modulos.length === 0;
}
