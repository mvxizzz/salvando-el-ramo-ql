import { estaAbierto, semanaActual, esVistaCompleta, sinCalendario } from "../../src/lib/calendario";
test("abre a las 00:00 de Santiago, no UTC", () => {
  // 2027-04-05 00:00 en Santiago (UTC-4 en abril) = 04:00 UTC
  expect(estaAbierto("2027-04-05", new Date("2027-04-05T03:59:00Z"), false)).toBe(false);
  expect(estaAbierto("2027-04-05", new Date("2027-04-05T04:00:00Z"), false)).toBe(true);
});
test("respeta horario de verano (UTC-3 en marzo)", () => {
  expect(estaAbierto("2027-03-08", new Date("2027-03-08T02:59:00Z"), false)).toBe(false);
  expect(estaAbierto("2027-03-08", new Date("2027-03-08T03:00:00Z"), false)).toBe(true);
});
test("cambio de horario: el sábado 2027-04-03 aún es UTC-3, el domingo ya UTC-4", () => {
  expect(estaAbierto("2027-04-04", new Date("2027-04-04T02:59:00Z"), false)).toBe(false);
  expect(estaAbierto("2027-04-04", new Date("2027-04-04T03:00:00Z"), false)).toBe(false); // 23:00 del sábado
  expect(estaAbierto("2027-04-04", new Date("2027-04-04T04:00:00Z"), false)).toBe(true);
});
test("vista completa abre todo", () => {
  expect(estaAbierto("2099-01-01", new Date("2027-01-01T00:00:00Z"), true)).toBe(true);
  expect(esVistaCompleta("?vista=completa")).toBe(true);
  expect(esVistaCompleta("?vista=otra")).toBe(false);
});
test("sin calendario todo abierto", () => {
  expect(sinCalendario(undefined)).toBe(true);
  expect(sinCalendario({ modulos: [] } as any)).toBe(true);
});
test("semana actual", () => {
  expect(semanaActual("2027-03-08", new Date("2027-03-07T12:00:00Z"))).toBe(0);
  expect(semanaActual("2027-03-08", new Date("2027-03-10T12:00:00Z"))).toBe(1);
  expect(semanaActual("2027-03-08", new Date("2027-03-15T12:00:00Z"))).toBe(2);
});
