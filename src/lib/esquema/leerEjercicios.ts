import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { ejerciciosModuloSchema, validarIdsUnicos, type EjerciciosModulo } from "./ejercicio";

export type ResultadoLectura = {
  modulos: { archivo: string; datos: EjerciciosModulo }[];
  errores: string[];
};

/** Lee y valida TODOS los .yaml de la carpeta (incluidos los fixtures `_*`). */
export function leerEjercicios(carpeta: string): ResultadoLectura {
  const modulos: ResultadoLectura["modulos"] = [];
  const errores: string[] = [];
  const archivos = readdirSync(carpeta).filter((f) => f.endsWith(".yaml")).sort();
  for (const archivo of archivos) {
    let crudo: unknown;
    try {
      crudo = parse(readFileSync(join(carpeta, archivo), "utf8"));
    } catch (e) {
      errores.push(`${archivo}: YAML inválido (${(e as Error).message})`);
      continue;
    }
    const r = ejerciciosModuloSchema.safeParse(crudo);
    if (r.success) {
      modulos.push({ archivo, datos: r.data });
      continue;
    }
    const lista = Array.isArray((crudo as { ejercicios?: unknown })?.ejercicios)
      ? ((crudo as { ejercicios: { id?: string }[] }).ejercicios)
      : [];
    for (const issue of r.error.issues) {
      const [campo, indice] = issue.path;
      const idEj = campo === "ejercicios" && typeof indice === "number" ? lista[indice]?.id : undefined;
      const donde = idEj ? `ejercicio "${idEj}"` : "archivo";
      errores.push(`${archivo}: ${donde}: ${issue.path.join(".")}: ${issue.message}`);
    }
  }
  const repetidos = validarIdsUnicos(modulos.map((m) => m.datos.ejercicios.map((e) => e.id)));
  for (const rep of repetidos) errores.push(`id repetido: "${rep}"`);
  return { modulos, errores };
}
