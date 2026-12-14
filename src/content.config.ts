import { parse as parseYaml } from "yaml";
import { defineCollection } from "astro:content";
import { glob, file } from "astro/loaders";
import { z } from "astro/zod";
import { ejerciciosModuloSchema } from "./lib/esquema/ejercicio";

// Los archivos que empiezan con `_` son fixtures: no generan páginas.
const modulos = defineCollection({
  loader: glob({ pattern: ["**/[^_]*.md"], base: "./src/content/modulos" }),
  schema: z.object({
    numero: z.number().int().positive(),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    titulo: z.string().min(1),
    unidad: z.enum(["I", "II", "III", "IV"]),
    nota: z.string(),
  }),
});

const ejercicios = defineCollection({
  loader: glob({ pattern: ["**/[^_]*.yaml"], base: "./src/content/ejercicios" }),
  schema: ejerciciosModuloSchema,
});

const fecha = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

// calendario.yaml es un único objeto: se envuelve en una lista de una entrada con `id`.
const calendario = defineCollection({
  loader: file("./src/content/calendario.yaml", {
    parser: (texto) => {
      const datos = parseYaml(texto);
      return [{ id: "calendario", ...datos }];
    },
  }),
  schema: z.object({
    semestre: z.string(),
    provisional: z.boolean(),
    inicio: fecha,
    modulos: z.array(z.object({ slug: z.string(), abre: fecha, semana: z.number().int().positive() })),
    hitos: z.array(z.object({ nombre: z.string(), semana: z.number().int().positive(), fecha })),
  }),
});

export const collections = { modulos, ejercicios, calendario };
