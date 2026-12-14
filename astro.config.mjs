import { defineConfig } from "astro/config";
import { fileURLToPath } from "node:url";
import preact from "@astrojs/preact";
import { leerEjercicios } from "./src/lib/esquema/leerEjercicios.ts";

// Falla la compilación si algún ejercicio es inválido o repite un id.
const validarEjercicios = {
  name: "validar-ejercicios",
  hooks: {
    "astro:build:start": () => {
      const carpeta = fileURLToPath(new URL("./src/content/ejercicios", import.meta.url));
      const { errores } = leerEjercicios(carpeta);
      if (errores.length) {
        throw new Error("Ejercicios inválidos:\n" + errores.map((e) => "  - " + e).join("\n"));
      }
    },
  },
};

export default defineConfig({
  site: "https://mvxizzz.github.io",
  base: "/salvando-el-ramo-ql",
  integrations: [preact(), validarEjercicios],
});
