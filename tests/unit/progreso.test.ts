import { crearAlmacen, dominio, errores } from "../../src/lib/progreso";
const mem = () => { const m = new Map<string,string>(); return { getItem:(k:string)=>m.get(k)??null, setItem:(k:string,v:string)=>{m.set(k,v)}, removeItem:(k:string)=>{m.delete(k)} } as unknown as Storage; };
test("primer intento correcto cuenta para dominio", () => {
  const a = crearAlmacen(mem()); a.registrarIntento("x", true);
  expect(a.leer().ejercicios.x).toMatchObject({ intentos: 1, resuelto: true, acertadoPrimerIntento: true });
});
test("acierto en segundo intento no cuenta como primer intento", () => {
  const a = crearAlmacen(mem()); a.registrarIntento("x", false); a.registrarIntento("x", true);
  expect(a.leer().ejercicios.x.acertadoPrimerIntento).toBe(false);
});
test("dominado con 80%", () => {
  const a = crearAlmacen(mem()); ["a","b","c","d"].forEach(i=>a.registrarIntento(i,true)); a.registrarIntento("e",false);
  expect(dominio(a.leer(), ["a","b","c","d","e"]).dominado).toBe(true);
});
test("importar corrupto no toca el progreso actual", () => {
  const a = crearAlmacen(mem()); a.registrarIntento("x", true);
  expect(a.importar("{no es json").ok).toBe(false);
  expect(a.importar(JSON.stringify({ version: 2, ejercicios: {} })).ok).toBe(false);
  expect(a.leer().ejercicios.x.resuelto).toBe(true);
});
test("exportar e importar ida y vuelta", () => {
  const a = crearAlmacen(mem()); a.registrarIntento("x", true);
  const b = crearAlmacen(mem()); expect(b.importar(a.exportar()).ok).toBe(true);
  expect(b.leer()).toEqual(a.leer());
});
test("sin storage funciona en memoria", () => {
  const a = crearAlmacen(null); expect(a.disponible).toBe(false);
  a.registrarIntento("x", true); expect(a.leer().ejercicios.x.resuelto).toBe(true);
});
test("storage que lanza excepción se trata como no disponible", () => {
  const roto = { getItem(){ throw new Error("SecurityError"); }, setItem(){ throw new Error("SecurityError"); }, removeItem(){ throw new Error("SecurityError"); } } as unknown as Storage;
  expect(crearAlmacen(roto).disponible).toBe(false);
});
test("errores ignora ids eliminados", () => {
  const a = crearAlmacen(mem()); a.registrarIntento("viejo", false); a.registrarIntento("x", false);
  expect(errores(a.leer(), new Set(["x"]))).toEqual(["x"]);
});

test("intentos posteriores a la resolución suman pero no cambian el primer intento", () => {
  const a = crearAlmacen(mem()); a.registrarIntento("x", true); a.registrarIntento("x", false);
  expect(a.leer().ejercicios.x).toMatchObject({ intentos: 2, resuelto: true, acertadoPrimerIntento: true });
});
test("puntaje se guarda con el último valor dado", () => {
  const a = crearAlmacen(mem()); a.registrarIntento("x", false, 0.5); a.registrarIntento("x", true, 0.9);
  expect(a.leer().ejercicios.x.puntaje).toBe(0.9);
});
test("marcarAbierto no duplica slugs", () => {
  const a = crearAlmacen(mem()); a.marcarAbierto("m1"); a.marcarAbierto("m1");
  expect(a.leer().abiertos).toEqual(["m1"]);
});
test("dominio cuenta ids sin intento en el total e ignora ids ajenos", () => {
  const a = crearAlmacen(mem()); a.registrarIntento("a", true); a.registrarIntento("otro", true);
  expect(dominio(a.leer(), ["a", "b"])).toEqual({ aciertos: 1, total: 2, dominado: false });
  expect(dominio(a.leer(), [])).toEqual({ aciertos: 0, total: 0, dominado: false });
});
test("valor corrupto en storage no rompe leer y se ignora", () => {
  const s = mem(); s.setItem("srql-progreso", "{basura");
  const a = crearAlmacen(s);
  expect(a.leer()).toEqual({ version: 1, ejercicios: {}, abiertos: [] });
  expect(s.getItem("srql-progreso")).toBe("{basura");
});
test("importar valida forma y entrega motivo en español", () => {
  const a = crearAlmacen(mem()); a.registrarIntento("x", true);
  const r1 = a.importar(JSON.stringify({ version: 2, ejercicios: {}, abiertos: [] }));
  expect(r1).toEqual({ ok: false, motivo: "Este archivo es de otra versión." });
  const r2 = a.importar(JSON.stringify({ version: 1, ejercicios: { y: { intentos: "no" } }, abiertos: [] }));
  expect(r2).toEqual({ ok: false, motivo: "El archivo no es un progreso válido de este sitio." });
  expect(a.leer().ejercicios.x.resuelto).toBe(true);
});
test("importar reemplaza el progreso, sin mezclar", () => {
  const a = crearAlmacen(mem()); a.registrarIntento("x", true);
  const b = crearAlmacen(mem()); b.registrarIntento("z", true);
  expect(a.importar(b.exportar()).ok).toBe(true);
  expect(Object.keys(a.leer().ejercicios)).toEqual(["z"]);
});
test("borrar deja el progreso vacío y persiste", () => {
  const s = mem(); const a = crearAlmacen(s); a.registrarIntento("x", true); a.borrar();
  expect(crearAlmacen(s).leer().ejercicios).toEqual({});
});
test("el progreso persiste entre almacenes con el mismo storage", () => {
  const s = mem(); crearAlmacen(s).registrarIntento("x", true);
  expect(crearAlmacen(s).leer().ejercicios.x.resuelto).toBe(true);
});

const fallaAlEscribir = () => {
  const m = new Map<string, string>(); let falla = false;
  const s = { getItem:(k:string)=>m.get(k)??null, setItem:(k:string,v:string)=>{ if (falla && k === "srql-progreso") throw new Error("QuotaExceeded"); m.set(k,v); }, removeItem:(k:string)=>{ if (falla && k === "srql-progreso") throw new Error("x"); m.delete(k); } } as unknown as Storage;
  return { s, romper: () => { falla = true; } };
};
test("escritura que falla tras la sonda pasa a modo degradado y acumula en memoria", () => {
  const { s, romper } = fallaAlEscribir(); const a = crearAlmacen(s);
  a.registrarIntento("x", false); romper();
  a.registrarIntento("x", true); a.registrarIntento("y", true);
  expect(a.disponible).toBe(true); expect(a.guardadoFallido).toBe(true);
  expect(a.leer().ejercicios.x).toMatchObject({ intentos: 2, resuelto: true, acertadoPrimerIntento: false });
  expect(a.leer().ejercicios.y.resuelto).toBe(true);
});
test("importar con escritura fallida devuelve error y no cambia nada", () => {
  const { s, romper } = fallaAlEscribir(); const a = crearAlmacen(s);
  a.registrarIntento("x", true); romper();
  const b = crearAlmacen(mem()); b.registrarIntento("z", true);
  expect(a.importar(b.exportar())).toEqual({ ok: false, motivo: "No se pudo guardar el progreso en este navegador." });
  expect(Object.keys(a.leer().ejercicios)).toEqual(["x"]);
});
test("borrar con removeItem fallido deja leer vacío", () => {
  const { s, romper } = fallaAlEscribir(); const a = crearAlmacen(s);
  a.registrarIntento("x", true); romper(); a.borrar();
  expect(a.guardadoFallido).toBe(true); expect(a.leer().ejercicios).toEqual({});
});
