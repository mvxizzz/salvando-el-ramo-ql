import { z } from "astro/zod";

const CLAVE = "srql-progreso";
const CLAVE_PRUEBA = "srql-prueba";

const registroSchema = z
  .object({
    intentos: z.number().int().min(0),
    resuelto: z.boolean(),
    acertadoPrimerIntento: z.boolean(),
    ultimaFecha: z.string(),
    puntaje: z.number().optional(),
  })
  .strict();

const progresoSchema = z
  .object({
    version: z.literal(1),
    ejercicios: z.record(z.string(), registroSchema),
    abiertos: z.array(z.string()),
  })
  .strict();

export type RegistroEjercicio = z.infer<typeof registroSchema>;
export type Progreso = z.infer<typeof progresoSchema>;

export type Almacen = {
  leer(): Progreso;
  registrarIntento(id: string, correcto: boolean, puntaje?: number): RegistroEjercicio;
  marcarAbierto(slug: string): void;
  exportar(): string;
  importar(texto: string): { ok: true } | { ok: false; motivo: string };
  borrar(): void;
  disponible: boolean;
  readonly guardadoFallido: boolean;
};

const vacio = (): Progreso => ({ version: 1, ejercicios: {}, abiertos: [] });

function probar(storage: Storage | null): boolean {
  if (!storage) return false;
  try {
    storage.setItem(CLAVE_PRUEBA, "1");
    storage.removeItem(CLAVE_PRUEBA);
    return true;
  } catch {
    return false;
  }
}

export function crearAlmacen(storage: Storage | null): Almacen {
  const disponible = probar(storage);
  let memoria: Progreso = vacio();
  let degradado = false;

  const leer = (): Progreso => {
    if (!disponible || !storage || degradado) return structuredClone(memoria);
    try {
      const crudo = storage.getItem(CLAVE);
      if (crudo === null) return vacio();
      const r = progresoSchema.safeParse(JSON.parse(crudo));
      return r.success ? r.data : vacio();
    } catch {
      return vacio();
    }
  };

  const guardar = (p: Progreso): boolean => {
    memoria = structuredClone(p);
    if (!disponible || !storage || degradado) return true;
    try {
      storage.setItem(CLAVE, JSON.stringify(p));
      return true;
    } catch {
      // Cuota llena o bloqueo posterior: seguimos en memoria.
      degradado = true;
      return false;
    }
  };

  return {
    disponible,
    get guardadoFallido() {
      return degradado;
    },
    leer,
    registrarIntento(id, correcto, puntaje) {
      const p = leer();
      const previo = p.ejercicios[id];
      const registro: RegistroEjercicio = {
        intentos: (previo?.intentos ?? 0) + 1,
        resuelto: (previo?.resuelto ?? false) || correcto,
        acertadoPrimerIntento: previo ? previo.acertadoPrimerIntento : correcto,
        ultimaFecha: new Date().toISOString(),
      };
      const nuevoPuntaje = puntaje ?? previo?.puntaje;
      if (nuevoPuntaje !== undefined) registro.puntaje = nuevoPuntaje;
      p.ejercicios[id] = registro;
      guardar(p);
      return registro;
    },
    marcarAbierto(slug) {
      const p = leer();
      if (p.abiertos.includes(slug)) return;
      p.abiertos.push(slug);
      guardar(p);
    },
    exportar() {
      return JSON.stringify(leer(), null, 2);
    },
    importar(texto) {
      let datos: unknown;
      try {
        datos = JSON.parse(texto);
      } catch {
        return { ok: false, motivo: "El archivo no es un progreso válido de este sitio." };
      }
      if (
        datos !== null &&
        typeof datos === "object" &&
        "version" in datos &&
        typeof (datos as { version: unknown }).version === "number" &&
        (datos as { version: number }).version !== 1
      ) {
        return { ok: false, motivo: "Este archivo es de otra versión." };
      }
      const r = progresoSchema.safeParse(datos);
      if (!r.success) {
        return { ok: false, motivo: "El archivo no es un progreso válido de este sitio." };
      }
      const previo = leer();
      if (!guardar(r.data)) {
        memoria = previo;
        return { ok: false, motivo: "No se pudo guardar el progreso en este navegador." };
      }
      return { ok: true };
    },
    borrar() {
      memoria = vacio();
      if (!disponible || !storage) return;
      if (degradado) return;
      try {
        storage.removeItem(CLAVE);
      } catch {
        degradado = true;
      }
    },
  };
}

export function dominio(
  progreso: Progreso,
  ids: string[],
): { aciertos: number; total: number; dominado: boolean } {
  const total = ids.length;
  const aciertos = ids.filter((id) => progreso.ejercicios[id]?.acertadoPrimerIntento).length;
  return { aciertos, total, dominado: total > 0 && aciertos / total >= 0.8 };
}

export function errores(progreso: Progreso, idsValidos: Set<string>): string[] {
  return Object.entries(progreso.ejercicios)
    .filter(([id, r]) => idsValidos.has(id) && r.intentos > 0 && !r.acertadoPrimerIntento)
    .map(([id]) => id);
}
