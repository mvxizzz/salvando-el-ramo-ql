import type { Ejercicio } from "./esquema/ejercicio";
import { normalizarSql } from "./sqlNormalizar";

export type EjOpcion = Extract<Ejercicio, { tipo: "opcion" }>;
export type EjCompletar = Extract<Ejercicio, { tipo: "completar" }>;
export type EjOrdenar = Extract<Ejercicio, { tipo: "ordenar" }>;
export type EjPredecir = Extract<Ejercicio, { tipo: "predecir" }>;
export type EjPasos = Extract<Ejercicio, { tipo: "pasos" }>;

export type Detalle = { clave: string; correcto: boolean; porque?: string };
export type Resultado = { correcto: boolean; detalles: Detalle[] };

function buscar(m: Record<string, string>, k: string): string | undefined {
  return Object.hasOwn(m, k) ? m[k] : undefined;
}

export function calificarOpcion(ej: EjOpcion | EjPredecir, elegidas: number[]): Resultado {
  const unicas = [...new Set(elegidas)];
  const correctas = new Set(
    ej.opciones.flatMap((o, i) => (o.correcta ? [i] : [])),
  );
  const correcto =
    unicas.length === correctas.size && unicas.every((i) => correctas.has(i));
  const detalles = unicas.map((i): Detalle => {
    const o = ej.opciones[i];
    const ok = !!o?.correcta;
    return ok
      ? { clave: String(i), correcto: true }
      : { clave: String(i), correcto: false, porque: o?.porque };
  });
  return { correcto, detalles };
}

export function calificarCompletar(
  ej: EjCompletar,
  respuestas: Record<string, string>,
): Resultado {
  const detalles = ej.huecos.map((h): Detalle => {
    const original = respuestas[h.id];
    if (original === undefined || original.trim() === "") {
      return { clave: h.id, correcto: false, porque: undefined };
    }
    const norm = normalizarSql(original);
    if (h.aceptadas.some((a) => normalizarSql(a) === norm)) {
      return { clave: h.id, correcto: true };
    }
    return {
      clave: h.id,
      correcto: false,
      porque: buscar(h.porque, original.trim()) ?? buscar(h.porque, norm),
    };
  });
  return { correcto: detalles.every((d) => d.correcto), detalles };
}

export function calificarOrdenar(ej: EjOrdenar, orden: number[]): Resultado {
  const detalles = ej.lineas.map(
    (_, i): Detalle => ({ clave: String(i), correcto: orden[i] === i }),
  );
  return { correcto: detalles.every((d) => d.correcto), detalles };
}

export function calificarPasos(ej: EjPasos, elegidas: number[]): Resultado {
  const detalles = ej.pasos.map((p, k): Detalle => {
    const e = elegidas[k];
    const o = e === undefined ? undefined : p.opciones[e];
    if (o?.correcta) return { clave: String(k), correcto: true };
    return { clave: String(k), correcto: false, porque: o?.porque };
  });
  return { correcto: detalles.every((d) => d.correcto), detalles };
}
