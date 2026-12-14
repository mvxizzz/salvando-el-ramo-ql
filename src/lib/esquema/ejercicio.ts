import { z } from "astro/zod";

const id = z.string().regex(/^[a-z0-9-]+$/, "id: solo a-z, 0-9 y guiones");

const sqlSchema = z.object({
  preparar: z.string().optional(),
  accion: z.string().optional(),
  esperado: z.string().optional(),
  despues: z.string().optional(),
});

const comunes = {
  id,
  enunciado: z.string().min(1),
  pistas: z.array(z.string().min(1)).min(1).max(2),
  explicacion: z.string().min(1),
  revisado: z.boolean(),
  sql: sqlSchema.optional(),
};

const opcionConPorque = z
  .object({
    texto: z.string().min(1),
    correcta: z.boolean(),
    porque: z.string(),
  })
  .refine((o) => o.correcta || o.porque.trim().length > 0, {
    message: "porque es obligatorio en las opciones incorrectas",
    path: ["porque"],
  });

const listaOpciones = z
  .array(opcionConPorque)
  .min(2)
  .max(6)
  .refine((l) => l.some((o) => o.correcta), {
    message: "debe haber al menos una opción correcta",
  });

const tablaMostrada = z.object({
  nombre: z.string().min(1),
  columnas: z.array(z.string()).min(1),
  filas: z.array(z.array(z.union([z.string(), z.number(), z.null()]))),
});

export const ejercicioSchema = z.discriminatedUnion("tipo", [
  z.object({
    ...comunes,
    tipo: z.literal("opcion"),
    multiple: z.boolean(),
    opciones: listaOpciones,
  }),
  z.object({
    ...comunes,
    tipo: z.literal("completar"),
    plantilla: z.string().min(1),
    huecos: z
      .array(
        z.object({
          id: z.string().min(1),
          aceptadas: z.array(z.string()).min(1),
          opciones: z.array(z.string()).optional(),
          porque: z.record(z.string(), z.string()),
        }),
      )
      .min(1),
  }),
  z.object({
    ...comunes,
    tipo: z.literal("ordenar"),
    lineas: z.array(z.string().min(1)).min(3).max(10),
    porque: z.string().min(1),
  }),
  z.object({
    ...comunes,
    tipo: z.literal("predecir"),
    tablas: z.array(tablaMostrada).min(1),
    opciones: listaOpciones,
  }),
  z.object({
    ...comunes,
    tipo: z.literal("pasos"),
    pasos: z
      .array(z.object({ pregunta: z.string().min(1), opciones: listaOpciones }))
      .min(1),
  }),
]);

export type Ejercicio = z.infer<typeof ejercicioSchema>;
export type TablaMostrada = z.infer<typeof tablaMostrada>;

export const ejerciciosModuloSchema = z.object({
  modulo: z.string().min(1),
  ejercicios: z.array(ejercicioSchema),
});
export type EjerciciosModulo = z.infer<typeof ejerciciosModuloSchema>;

/** Devuelve los ids que aparecen más de una vez entre todas las listas. */
export function validarIdsUnicos(listas: string[][]): string[] {
  const vistos = new Set<string>();
  const repetidos: string[] = [];
  for (const lista of listas) {
    for (const x of lista) {
      if (vistos.has(x)) {
        if (!repetidos.includes(x)) repetidos.push(x);
      } else vistos.add(x);
    }
  }
  return repetidos;
}
