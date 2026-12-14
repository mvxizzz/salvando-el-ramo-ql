import { ejercicioSchema, validarIdsUnicos } from "../../src/lib/esquema/ejercicio";
const base = { id: "sel-1", enunciado: "x", pistas: ["p"], explicacion: "e", revisado: false };
test("opcion exige porque en incorrectas", () => {
  const r = ejercicioSchema.safeParse({ ...base, tipo: "opcion", multiple: false,
    opciones: [{ texto: "a", correcta: true, porque: "" }, { texto: "b", correcta: false, porque: "" }] });
  expect(r.success).toBe(false);
});
test("rechaza 3 pistas", () => {
  expect(ejercicioSchema.safeParse({ ...base, tipo: "ordenar", lineas: ["a","b","c"], porque: "x", pistas: ["1","2","3"] }).success).toBe(false);
});
test("detecta ids repetidos entre módulos", () => {
  expect(validarIdsUnicos([["sel-1","sel-2"],["sel-2"]])).toEqual(["sel-2"]);
});
