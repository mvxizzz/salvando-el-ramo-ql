import { normalizarSql } from "../../src/lib/sqlNormalizar";
import {
  calificarCompletar,
  calificarOpcion,
  calificarOrdenar,
  calificarPasos,
} from "../../src/lib/calificar";

test("normaliza mayúsculas, espacios y punto y coma", () => {
  expect(normalizarSql("select  *  from libro;")).toBe(normalizarSql("SELECT * FROM libro"));
});
test("respeta literales entre comillas", () => {
  expect(normalizarSql("WHERE autor = 'Rulfo'")).not.toBe(normalizarSql("WHERE autor = 'rulfo'"));
});
test("conserva espacios dentro de literales y comilla escapada", () => {
  expect(normalizarSql("x = 'A  B'")).toBe("x='A  B'");
  expect(normalizarSql("x = 'It''s  Ok' ;")).toBe("x='It''s  Ok'");
  expect(normalizarSql("SELECT `Mi  Col` FROM T")).toBe("select `Mi  Col` from t");
});
test("espacios alrededor de , ( ) = < >", () => {
  expect(normalizarSql("a , b")).toBe("a,b");
  expect(normalizarSql("WHERE x >= 1")).toBe("where x>=1");
  expect(normalizarSql("count ( * )")).toBe("count(*)");
});

test("completar acepta variantes", () => {
  const ej = { tipo: "completar", plantilla: "SELECT {{1}} FROM libro", huecos: [{ id: "1", aceptadas: ["titulo, anio"], porque: {} }] } as any;
  expect(calificarCompletar(ej, { "1": "TITULO ,anio" }).correcto).toBe(true);
});
test("completar: porque por respuesta y respuesta faltante", () => {
  const ej = { tipo: "completar", plantilla: "{{1}} {{2}}", huecos: [
    { id: "1", aceptadas: ["select"], porque: { "from": "Eso es otra cláusula" } },
    { id: "2", aceptadas: ["*"], porque: {} },
  ] } as any;
  const r = calificarCompletar(ej, { "1": " from " });
  expect(r.correcto).toBe(false);
  expect(r.detalles).toEqual([
    { clave: "1", correcto: false, porque: "Eso es otra cláusula" },
    { clave: "2", correcto: false, porque: undefined },
  ]);
});
test("opción incorrecta devuelve su porque", () => {
  const ej = { tipo: "opcion", multiple: false, opciones: [{ texto:"a", correcta:true, porque:"" }, { texto:"b", correcta:false, porque:"Confunde < con <=" }] } as any;
  expect(calificarOpcion(ej, [1]).detalles[0].porque).toBe("Confunde < con <=");
});
test("múltiple exige el conjunto exacto", () => {
  const ej = { tipo:"opcion", multiple:true, opciones:[{texto:"a",correcta:true,porque:""},{texto:"b",correcta:true,porque:""},{texto:"c",correcta:false,porque:"no"}] } as any;
  expect(calificarOpcion(ej,[0]).correcto).toBe(false);
  expect(calificarOpcion(ej,[0,1]).correcto).toBe(true);
  expect(calificarOpcion(ej,[0,1,2]).correcto).toBe(false);
});
test("ordenar marca posiciones", () => {
  const ej = { tipo:"ordenar", lineas:["SELECT","FROM","WHERE"], porque:"" } as any;
  const r = calificarOrdenar(ej, [0,2,1]);
  expect(r.correcto).toBe(false); expect(r.detalles.map(d=>d.correcto)).toEqual([true,false,false]);
  expect(calificarOrdenar(ej, [0,1,2]).correcto).toBe(true);
  expect(calificarOrdenar(ej, [0]).detalles.map(d=>d.correcto)).toEqual([true,false,false]);
});
test("pasos: cada paso y total", () => {
  const op = (c: boolean) => [{ texto:"x", correcta:c, porque:c?"":"mal" }, { texto:"y", correcta:!c, porque:!c?"":"mal" }];
  const ej = { tipo:"pasos", pasos:[{ pregunta:"p1", opciones: op(true) }, { pregunta:"p2", opciones: op(true) }] } as any;
  const r = calificarPasos(ej, [0, 1]);
  expect(r.correcto).toBe(false);
  expect(r.detalles).toEqual([{ clave:"0", correcto:true }, { clave:"1", correcto:false, porque:"mal" }]);
  expect(calificarPasos(ej, [0, 0]).correcto).toBe(true);
  expect(calificarPasos(ej, [0]).correcto).toBe(false);
});

test("comillas dobles son literales", () => {
  expect(normalizarSql('WHERE a = "Rulfo"')).not.toBe(normalizarSql('WHERE a = "rulfo"'));
  expect(normalizarSql('x = "A  ""B"" C" ;')).toBe('x="A  ""B"" C"');
});
test("escape con barra invertida no cierra el literal", () => {
  expect(normalizarSql("x = 'It\\'s' AND Y")).toBe(normalizarSql("X = 'It\\'s' and y"));
  expect(normalizarSql("x = 'It\\'s' AND Y")).toBe("x='It\\'s' and y");
});
test("comilla sin cerrar no lanza", () => {
  expect(() => normalizarSql("x = 'abc")).not.toThrow();
  expect(() => normalizarSql("x = 'abc\\")).not.toThrow();
});
test("completar: constructor no devuelve función", () => {
  const ej = { tipo: "completar", plantilla: "{{1}}", huecos: [{ id: "1", aceptadas: ["select"], porque: {} }] } as any;
  expect(calificarCompletar(ej, { "1": "constructor" }).detalles[0].porque).toBeUndefined();
});
test("índices duplicados cuentan una vez", () => {
  const ej = { tipo: "opcion", multiple: false, opciones: [{ texto: "a", correcta: true, porque: "" }, { texto: "b", correcta: false, porque: "x" }] } as any;
  const r = calificarOpcion(ej, [0, 0]);
  expect(r).toEqual(calificarOpcion(ej, [0]));
  expect(r.correcto).toBe(true);
});
