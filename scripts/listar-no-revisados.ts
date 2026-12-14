import { fileURLToPath } from "node:url";
import { leerEjercicios } from "../src/lib/esquema/leerEjercicios";

const carpeta = fileURLToPath(new URL("../src/content/ejercicios", import.meta.url));
const { modulos, errores } = leerEjercicios(carpeta);
if (errores.length) {
  console.error(errores.join("\n"));
  process.exit(1);
}
let total = 0;
for (const { datos } of modulos) {
  for (const e of datos.ejercicios) {
    if (!e.revisado) {
      console.log(`${datos.modulo}/${e.id}`);
      total++;
    }
  }
}
console.log(`Total sin revisar: ${total}`);
