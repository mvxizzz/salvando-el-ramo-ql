import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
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

export const collections = { modulos, ejercicios };
