# Salvando el ramo Q L: plan de implementación, Tanda 1

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publicar en GitHub Pages el esqueleto completo del sitio con el motor de ejercicios, el ejercicio estrella "Del enunciado al modelo" y los módulos 1 a 3 revisados.

**Architecture:** Sitio estático Astro. La teoría es Markdown y los ejercicios son YAML validados con zod en la compilación. La lógica (calendario, progreso, calificación, comparación de modelos ER) vive en módulos TypeScript puros con pruebas unitarias. La interactividad son islas Preact que llaman a esa lógica. CI verifica el SQL de los ejercicios contra MySQL 8 real.

**Tech Stack:** Astro 7.5, @astrojs/preact 6.1, TypeScript, zod (vía `astro/zod`), Vitest 5.1, Playwright 1.66, mysql2 3.26, GitHub Actions, GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-14-salvando-el-ramo-ql-design.md`

**Alcance:** Este plan cubre la Tanda 1 (mes 1). Las Tandas 2 (módulos 4 a 9) y 3 (módulos 10 a 12, modo certamen y pulido) tendrán sus propios planes. Esos reutilizan el motor construido aquí.

## Global Constraints

- 100 % estático. Sin servidor, cuentas ni analítica. Ninguna petición a terceros en tiempo de ejecución, salvo las fuentes tipográficas.
- Todo el texto visible en español. Trato: mezcla de tú y ustedes, un poco de humor, sin chilenismos.
- Todo el SQL en sintaxis MySQL 8. No se menciona T-SQL.
- Notación ER: pata de gallo con tablas PK/FK. Una N:M se dibuja como tabla intermedia. Herencia fuera de v1.
- Repositorio `mvxizzz/salvando-el-ramo-ql`; `site: "https://mvxizzz.github.io"`, `base: "/salvando-el-ramo-ql"`. El prefijo vive solo en `astro.config.mjs`; ningún enlace lo escribe a mano.
- Progreso solo en `localStorage`, clave `srql-progreso`, objeto con `version: 1`.
- Desbloqueo: zona `America/Santiago`, apertura a las 00:00 del día indicado. `?vista=completa` abre todo. Un módulo abierto no se vuelve a cerrar.
- Ayuda: máximo 2 pistas; solución visible tras 2 intentos fallidos; explicación siempre; cada distractor con su propia explicación.
- Dominado: 80 % de aciertos al primer intento en el módulo. En "Del enunciado al modelo", un caso cuenta como acertado con ≥ 80 % de los elementos.
- Accesibilidad WCAG 2.2 AA: teclado completo, lector de pantalla, modo oscuro, nunca solo color para correcto/incorrecto, objetivos táctiles ≥ 44 px.
- Diseño: baseline anti-vibecode de `~/.claude/CLAUDE.md` (color 70/20/10, sin íconos en cajitas, sin emojis como íconos, sin serif por defecto, sin glassmorphism, degradados ni sombras decorativas, sin tarjetas anidadas, animación solo con propósito).
- Contenido 100 % original. No se copia nada de `C:\UDD\Weas X\BD`.
- Licencias: código MIT; contenido CC BY-NC-SA 4.0, autoría de Maximiliano Mella.
- Cada módulo de contenido se entrega solo y espera la aprobación de Maximiliano antes de empezar el siguiente.

## Review Focus

1. **Importar un archivo de progreso corrupto, de otra versión o de otro sitio:** se rechaza con un mensaje claro y el progreso actual queda intacto. Prueba en Task 4.
2. **`localStorage` bloqueado (modo privado estricto, iframe):** la página funciona, los ejercicios se califican y aparece un aviso de que no se guardará. Prueba en Task 4 y en el e2e de Task 6.
3. **Cambio de fecha alrededor de medianoche en Chile, incluido el cambio de horario:** un módulo con fecha `2027-04-05` se abre exactamente a las 00:00 de Santiago, no a las 00:00 UTC. Prueba en Task 3.
4. **Respuestas de "completar" con mayúsculas, espacios extra o punto y coma final:** `select  *  from libro;` vale igual que `SELECT * FROM libro`. Prueba en Task 5.
5. **Un ejercicio eliminado o con `id` cambiado después de que alguien lo respondió:** el mapa y "Mis errores" ignoran ids desconocidos sin romperse. Prueba en Task 4 y Task 13.

---

## Estructura de archivos

```
astro.config.mjs                 # site, base, integración preact
src/content.config.ts            # colecciones: modulos, ejercicios, casosEr, calendario
src/content/
  calendario.yaml
  modulos/<slug>.md              # teoría + frontmatter (numero, titulo, unidad, nota)
  ejercicios/<slug>.yaml         # lista de ejercicios de un módulo
  casos-er/<id>.yaml             # casos de "Del enunciado al modelo"
  bd-ejemplo/esquema.sql, datos.sql
src/lib/
  esquema/ejercicio.ts           # zod: unión discriminada por `tipo`
  esquema/casoEr.ts              # zod: caso ER, solución y alternativas
  calendario.ts                  # apertura por fecha
  progreso.ts                    # almacén en localStorage
  calificar.ts                   # calificadores puros por tipo
  sqlNormalizar.ts               # normalización de SQL para "completar"
  er/comparar.ts                 # comparación de modelos por contenido
  er/layout.ts                   # posiciones de tablas
  url.ts                         # rutas con base
src/components/
  islas/Ejercicio.tsx            # isla genérica: pistas, intentos, feedback
  islas/tipos/*.tsx              # una vista por tipo
  islas/EnunciadoAModelo.tsx     # ejercicio estrella
  er/DiagramaER.tsx              # SVG pata de gallo
  islas/EstadoMapa.tsx           # avance y candados en el mapa
src/layouts/Base.astro
src/pages/index.astro            # mapa del semestre
src/pages/[modulo]/index.astro   # teoría + lista de ejercicios
src/pages/[modulo]/[ejercicio].astro
src/pages/errores.astro
src/pages/progreso.astro         # exportar, importar, borrar
public/sw.js                     # modo sin conexión
scripts/verificar-sql.ts
scripts/listar-no-revisados.ts
tests/unit/*.test.ts
tests/e2e/*.spec.ts
.github/workflows/ci.yml, deploy.yml
```

---

### Task 1: Repositorio, esqueleto Astro y despliegue

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `.gitignore`, `LICENSE` (MIT), `LICENSE-CONTENIDO.md` (CC BY-NC-SA 4.0), `README.md`, `src/pages/index.astro`, `src/lib/url.ts`, `.github/workflows/deploy.yml`, `tests/unit/url.test.ts`, `vitest.config.ts`

**Interfaces:**
- Produces: `rutaCon(base: string, path: string): string` y `ruta(path: string): string` en `src/lib/url.ts`; `ruta` antepone `import.meta.env.BASE_URL` sin duplicar barras.

- [ ] **Step 1:** `git init` en `C:\Personal\Proyecto 1`. `.gitignore` incluye `node_modules/`, `dist/`, `.astro/`, `.superpowers/`, `.hallmark/`, `diseno/`, `cuestionario.html`.
- [ ] **Step 2:** Crear el proyecto Astro (plantilla mínima, TypeScript estricto) en la raíz, agregar `@astrojs/preact`, `vitest`, `@playwright/test`. Configurar `site` y `base` según Global Constraints.
- [ ] **Step 3: Write the failing test**

```ts
// tests/unit/url.test.ts
import { rutaCon } from "../../src/lib/url";
test("antepone base sin barras dobles", () => {
  expect(rutaCon("/salvando-el-ramo-ql/", "/sql/1")).toBe("/salvando-el-ramo-ql/sql/1");
  expect(rutaCon("/salvando-el-ramo-ql", "sql/1")).toBe("/salvando-el-ramo-ql/sql/1");
  expect(rutaCon("/", "/")).toBe("/");
});
```

- [ ] **Step 4:** Run `npx vitest run tests/unit/url.test.ts`. Expected: FAIL (módulo no existe).
- [ ] **Step 5:** Implementar `rutaCon(base: string, path: string): string` y `ruta(path) = rutaCon(import.meta.env.BASE_URL, path)`.
- [ ] **Step 6:** Run `npx vitest run`. Expected: PASS.
- [ ] **Step 7:** `deploy.yml`: en push a `main`, `npm ci`, `npm run build`, publicar `dist/` con `actions/upload-pages-artifact` y `actions/deploy-pages`.
- [ ] **Step 8:** Crear el repositorio con `gh repo create mvxizzz/salvando-el-ramo-ql --public --source . --push`. **Antes de ejecutarlo, confirmar con Maximiliano** (publica contenido). Activar Pages con fuente "GitHub Actions".
- [ ] **Step 9:** Verificar que `https://mvxizzz.github.io/salvando-el-ramo-ql/` responde 200 con la página mínima.
- [ ] **Step 10:** Commit `"esqueleto astro y despliegue a pages"`.

### Task 2: Esquema de contenido y validación en la compilación

**Files:**
- Create: `src/lib/esquema/ejercicio.ts`, `src/content.config.ts`, `scripts/listar-no-revisados.ts`, `tests/unit/esquema.test.ts`, `src/content/ejercicios/_ejemplo.yaml` (fixture, excluido de las páginas)

**Interfaces:**
- Produces (en `ejercicio.ts`):
  - `Ejercicio` = unión discriminada por `tipo` de: `opcion`, `completar`, `ordenar`, `predecir`, `pasos`.
  - Campos comunes: `id: string` (regex `^[a-z0-9-]+$`, único global), `tipo`, `enunciado: string` (Markdown), `pistas: string[]` (1 a 2), `explicacion: string`, `revisado: boolean`, `sql?: { preparar?: string; accion?: string; esperado?: string; despues?: string }` (`esperado`: consulta cuyo resultado debe igualar al de la sentencia completada; `despues`: consulta que muestra la tabla tras `accion`).
  - `opcion`: `multiple: boolean`, `opciones: { texto: string; correcta: boolean; porque: string }[]` (2 a 6, al menos una correcta; `porque` obligatorio en las incorrectas).
  - `completar`: `plantilla: string` con huecos `{{1}}`, `huecos: { id: string; aceptadas: string[]; opciones?: string[]; porque: Record<string, string> }[]`.
  - `ordenar`: `lineas: string[]` (en orden correcto, 3 a 10), `porque: string`.
  - `predecir`: `tablas: TablaMostrada[]`, `opciones` como en `opcion`; `TablaMostrada = { nombre: string; columnas: string[]; filas: (string|number|null)[][] }`.
  - `pasos`: `pasos: { pregunta: string; opciones: OpcionConPorque[] }[]` (para normalización).
  - `EjerciciosModulo = { modulo: string; ejercicios: Ejercicio[] }`.
- Produces (colecciones): `modulos` (Markdown con frontmatter `numero: number, slug: string, titulo: string, unidad: "I"|"II"|"III"|"IV", nota: string`), `ejercicios`, `casosEr` (esquema en Task 9), `calendario` (Task 3).

- [ ] **Step 1: Write the failing tests**

```ts
// tests/unit/esquema.test.ts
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
```

- [ ] **Step 2:** Run `npx vitest run tests/unit/esquema.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implementar `ejercicioSchema` (zod de `astro/zod`) y `validarIdsUnicos(listas: string[][]): string[]`. Registrar colecciones en `src/content.config.ts` con el loader `glob`.
- [ ] **Step 4:** Run tests. Expected: PASS.
- [ ] **Step 5:** `scripts/listar-no-revisados.ts` imprime `modulo/id` de cada ejercicio con `revisado: false` y el total. Añadir `"revisar": "tsx scripts/listar-no-revisados.ts"` a `package.json`. Un hook de integración en `astro.config.mjs` falla la compilación si hay ids repetidos.
- [ ] **Step 6:** Run `npm run build` con el fixture válido (PASS) y con un fixture inválido temporal (FAIL con el `id` en el mensaje).
- [ ] **Step 7:** Commit `"esquema de ejercicios validado en build"`.

### Task 3: Calendario y desbloqueo por fecha

**Files:**
- Create: `src/lib/calendario.ts`, `src/content/calendario.yaml`, `tests/unit/calendario.test.ts`

**Interfaces:**
- Produces:
  - `calendario.yaml`: `{ semestre: string, provisional: boolean, inicio: "YYYY-MM-DD", modulos: { slug: string, abre: "YYYY-MM-DD", semana: number }[], hitos: { nombre: string, semana: number, fecha: "YYYY-MM-DD" }[] }`. Provisional: `semestre: "2027-1"`, `inicio: "2027-03-08"`, semanas del plan del ramo (spec §6.1).
  - `estaAbierto(abre: string, ahora: Date, vistaCompleta: boolean): boolean`
  - `semanaActual(inicio: string, ahora: Date): number` (1 desde el lunes de inicio; 0 antes del inicio).
  - `esVistaCompleta(search: string): boolean` (lee `vista=completa`).
  - `sinCalendario(cal: Calendario | undefined): boolean`: `true` si falta el archivo o no tiene `modulos`; en ese caso todo queda abierto y el mapa avisa "No hay calendario cargado: todo está abierto".

- [ ] **Step 1: Write the failing tests**

```ts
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
```

- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implementar con `Intl.DateTimeFormat("en-CA", { timeZone: "America/Santiago" })` para obtener la fecha local de Santiago y compararla como texto `YYYY-MM-DD` (sin librerías). "No se vuelve a cerrar" se cumple porque la fecha solo avanza; además, la isla del mapa guarda en el progreso los módulos ya vistos abiertos (Task 4, `marcarAbierto`).
- [ ] **Step 4:** Run. Expected: PASS. Verificar antes las fechas del cambio de horario de Chile 2027 y ajustar los casos si difieren.
- [ ] **Step 5:** Commit `"calendario y desbloqueo por fecha en zona de santiago"`.

### Task 4: Almacén de progreso

**Files:**
- Create: `src/lib/progreso.ts`, `tests/unit/progreso.test.ts`

**Interfaces:**
- Produces:
  - `type Progreso = { version: 1; ejercicios: Record<string, RegistroEjercicio>; abiertos: string[] }`
  - `type RegistroEjercicio = { intentos: number; resuelto: boolean; acertadoPrimerIntento: boolean; ultimaFecha: string; puntaje?: number }`
  - `crearAlmacen(storage: Storage | null): Almacen`
  - `Almacen`: `leer(): Progreso`, `registrarIntento(id: string, correcto: boolean, puntaje?: number): RegistroEjercicio`, `marcarAbierto(slug: string): void`, `exportar(): string`, `importar(texto: string): { ok: true } | { ok: false; motivo: string }`, `borrar(): void`, `disponible: boolean`
  - `dominio(progreso: Progreso, ids: string[]): { aciertos: number; total: number; dominado: boolean }` (ignora ids que no están en `ids`; dominado si `aciertos / total >= 0.8`).
  - `errores(progreso: Progreso, idsValidos: Set<string>): string[]` (intentados sin acierto al primer intento, solo ids válidos).

- [ ] **Step 1: Write the failing tests**

```ts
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
  const roto = { getItem(){ throw new Error("SecurityError"); }, setItem(){ throw new Error("SecurityError"); } } as unknown as Storage;
  expect(crearAlmacen(roto).disponible).toBe(false);
});
test("errores ignora ids eliminados", () => {
  const a = crearAlmacen(mem()); a.registrarIntento("viejo", false); a.registrarIntento("x", false);
  expect(errores(a.leer(), new Set(["x"]))).toEqual(["x"]);
});
```

- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implementar. Clave `srql-progreso`. `importar` valida con zod (`version: 1` literal) antes de escribir. Un `storage` que lanza en el primer `getItem`/`setItem` de prueba marca `disponible: false`.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit `"almacen de progreso con exportar e importar"`.

### Task 5: Calificadores puros

**Files:**
- Create: `src/lib/calificar.ts`, `src/lib/sqlNormalizar.ts`, `tests/unit/calificar.test.ts`

**Interfaces:**
- Consumes: tipos de `Ejercicio` (Task 2).
- Produces:
  - `type Resultado = { correcto: boolean; detalles: { clave: string; correcto: boolean; porque?: string }[] }`
  - `calificarOpcion(ej: EjOpcion | EjPredecir, elegidas: number[]): Resultado` (un detalle por opción elegida, con su `porque` si es incorrecta)
  - `calificarCompletar(ej: EjCompletar, respuestas: Record<string,string>): Resultado`
  - `calificarOrdenar(ej: EjOrdenar, orden: number[]): Resultado` (detalle por posición)
  - `calificarPasos(ej: EjPasos, elegidas: number[]): Resultado` (detalle por paso)
  - `normalizarSql(s: string): string` (minúsculas fuera de comillas, espacios colapsados, sin `;` final, espacios alrededor de `,()=<>` normalizados)

- [ ] **Step 1: Write the failing tests**

```ts
import { normalizarSql } from "../../src/lib/sqlNormalizar";
import { calificarCompletar, calificarOpcion, calificarOrdenar } from "../../src/lib/calificar";
test("normaliza mayúsculas, espacios y punto y coma", () => {
  expect(normalizarSql("select  *  from libro;")).toBe(normalizarSql("SELECT * FROM libro"));
});
test("respeta literales entre comillas", () => {
  expect(normalizarSql("WHERE autor = 'Rulfo'")).not.toBe(normalizarSql("WHERE autor = 'rulfo'"));
});
test("completar acepta variantes", () => {
  const ej = { tipo: "completar", plantilla: "SELECT {{1}} FROM libro", huecos: [{ id: "1", aceptadas: ["titulo, anio"], porque: {} }] } as any;
  expect(calificarCompletar(ej, { "1": "TITULO ,anio" }).correcto).toBe(true);
});
test("opción incorrecta devuelve su porque", () => {
  const ej = { tipo: "opcion", multiple: false, opciones: [{ texto:"a", correcta:true, porque:"" }, { texto:"b", correcta:false, porque:"Confunde < con <=" }] } as any;
  expect(calificarOpcion(ej, [1]).detalles[0].porque).toBe("Confunde < con <=");
});
test("múltiple exige el conjunto exacto", () => {
  const ej = { tipo:"opcion", multiple:true, opciones:[{texto:"a",correcta:true,porque:""},{texto:"b",correcta:true,porque:""},{texto:"c",correcta:false,porque:"no"}] } as any;
  expect(calificarOpcion(ej,[0]).correcto).toBe(false);
  expect(calificarOpcion(ej,[0,1]).correcto).toBe(true);
});
test("ordenar marca posiciones", () => {
  const ej = { tipo:"ordenar", lineas:["SELECT","FROM","WHERE"], porque:"" } as any;
  const r = calificarOrdenar(ej, [0,2,1]);
  expect(r.correcto).toBe(false); expect(r.detalles.map(d=>d.correcto)).toEqual([true,false,false]);
});
```

- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implementar. `normalizarSql` recorre caracteres respetando literales `'...'` y `` `...` ``.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit `"calificadores puros por tipo de ejercicio"`.

### Task 6: Isla de ejercicio (pistas, intentos y feedback)

**Files:**
- Create: `src/components/islas/Ejercicio.tsx`, `src/components/islas/tipos/{Opcion,Completar,Ordenar,Predecir,Pasos}.tsx`, `tests/e2e/ejercicio.spec.ts`, `playwright.config.ts`, `src/pages/demo/[id].astro` (solo en desarrollo, para los e2e)

**Interfaces:**
- Consumes: `Ejercicio` (Task 2), calificadores (Task 5), `crearAlmacen` (Task 4).
- Produces: `<Ejercicio ej={Ejercicio} />`, isla Preact con `client:visible`. Cada vista de tipo implementa `{ ej, bloqueado: boolean, resultado?: Resultado, onRespuesta(r: unknown) }`.

Comportamiento fijo:
- Botón "Comprobar" desactivado hasta que haya respuesta.
- Fallo 1: muestra el `porque` de lo elegido, marca la opción como incorrecta (texto "Incorrecta" además del color) y la deshabilita.
- Fallo 2: muestra la solución y la `explicacion`, y bloquea el ejercicio.
- Acierto: muestra la `explicacion` y bloquea.
- "Ver pista n de N" revela pistas en orden; se desactiva al agotarlas.
- Feedback en una región `aria-live="polite"`. Al comprobar, el foco va al feedback.
- `ordenar`: botones "Subir" y "Bajar" por línea (≥ 44 px), arrastre opcional.
- Si `almacen.disponible` es `false`, muestra una vez: "Tu navegador no deja guardar el avance aquí. Los ejercicios funcionan igual."

- [ ] **Step 1: Write the failing e2e tests** (contra `/demo/<id>` con fixtures de cada tipo)

```ts
test("dos fallos muestran la solución y bloquean", async ({ page }) => {
  await page.goto("demo/fixture-opcion");
  await page.getByLabel(/^B/).check(); await page.getByRole("button", { name: "Comprobar" }).click();
  await expect(page.getByRole("status")).toContainText("Confunde");
  await page.getByLabel(/^C/).check(); await page.getByRole("button", { name: "Comprobar" }).click();
  await expect(page.getByText("Respuesta correcta")).toBeVisible();
  await expect(page.getByRole("button", { name: "Comprobar" })).toBeDisabled();
});
test("ordenar con teclado", async ({ page }) => { /* Tab hasta "Bajar" de la línea 1, Enter, comprobar orden */ });
test("sin localStorage avisa y sigue funcionando", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, "localStorage", { get() { throw new Error("SecurityError"); } }));
  await page.goto("demo/fixture-opcion");
  await expect(page.getByText(/no deja guardar/)).toBeVisible();
});
test("progreso sobrevive a recargar", async ({ page }) => { /* acierta, recarga, ve "Resuelto" */ });
```

- [ ] **Step 2:** Run `npx playwright test tests/e2e/ejercicio.spec.ts`. Expected: FAIL.
- [ ] **Step 3:** Implementar la isla y las vistas. Estilos con los tokens provisionales; Task 7 los reemplaza.
- [ ] **Step 4:** Run. Expected: PASS en Chromium y en emulación móvil (Pixel 7).
- [ ] **Step 5:** Commit `"isla de ejercicio con pistas, intentos y feedback"`.

### Task 7: Rediseño visual con Hallmark e Impeccable (puerta de aprobación)

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/base.css`, `src/styles/app.css`, `src/layouts/Base.astro`, `src/components/Marca.astro`
- Reference: `diseno/` (solo estructura; el estilo fue rechazado)

**Interfaces:**
- Produces: `Base.astro` con props `{ titulo: string; descripcion: string }`: barra superior con "Salvando el ramo Q L" y los destinos Mapa, Mis errores y Progreso, enlace "Saltar al contenido", modo claro y oscuro con `prefers-color-scheme`.

- [ ] **Step 1:** Correr `/hallmark` en modo app screen sobre el mapa y la pantalla de ejercicio. Brief: voz de Maximiliano, notas al margen, cariño sin adornos, dirección "mapa del semestre", baseline anti-vibecode. Descartar Almanac y cualquier serif sin razón explícita.
- [ ] **Step 2:** Correr `/impeccable` (auditoría) sobre el resultado. Corregir todo hallazgo crítico.
- [ ] **Step 3:** Mostrar a Maximiliano las dos pantallas en escritorio y a 360 px. **Esperar su aprobación antes de seguir.** Si la rechaza, iterar Steps 1 y 2.
- [ ] **Step 4:** Aplicar los estilos aprobados a `Base.astro` y a las vistas de Task 6. Run `npx playwright test`. Expected: PASS.
- [ ] **Step 5:** Commit `"sistema visual aprobado"`.

### Task 8: Páginas del mapa, del módulo y del ejercicio

**Files:**
- Create: `src/pages/index.astro`, `src/pages/[modulo]/index.astro`, `src/pages/[modulo]/[ejercicio].astro`, `src/components/islas/EstadoMapa.tsx`, `tests/e2e/navegacion.spec.ts`

**Interfaces:**
- Consumes: colecciones (Task 2), `estaAbierto`, `semanaActual`, `esVistaCompleta` (Task 3), `crearAlmacen`, `dominio` (Task 4), `<Ejercicio>` (Task 6), `Base.astro` (Task 7).
- Produces: rutas `/<slug>/` y `/<slug>/<id>/`.

Reglas:
- Todas las páginas se generan siempre (el sitio es estático). El bloqueo lo aplica `EstadoMapa` y un guardia en las páginas de módulo y ejercicio: si el módulo no está abierto, muestran "Este módulo se abre el <día dd-mm>" y un enlace al mapa. Sin JS, el contenido queda visible (aceptado: el candado es visual).
- El mapa agrupa por unidad, muestra semana, título, fecha de apertura, aciertos `n/10` y estado en texto ("Dominado", "En curso", "Esta semana", "Se abre el lun 10-05"). Los certámenes de `hitos` aparecen como filas sin enlace.
- `?vista=completa` se propaga en los enlaces internos mientras esté activa.
- Si `calendario.provisional` es `true`, el mapa dice "Fechas provisionales".

- [ ] **Step 1: Write the failing e2e tests**: con la fecha simulada (`page.clock.setFixedTime`) en la semana 2, el módulo 3 aparece bloqueado con su fecha; con `?vista=completa` se abre; al visitar un módulo abierto y luego retroceder la fecha, sigue abierto; navegar del mapa al ejercicio y volver conserva el estado.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit `"mapa del semestre, paginas de modulo y ejercicio"`.

### Task 9: Modelo ER y comparación por contenido

**Files:**
- Create: `src/lib/esquema/casoEr.ts`, `src/lib/er/comparar.ts`, `tests/unit/er-comparar.test.ts`

**Interfaces:**
- Produces:
  - `type Modelo = { tablas: { nombre: string; columnas: { nombre: string; pk?: boolean; fk?: { tabla: string; columna: string } }[] }[]; relaciones: { desde: string; hacia: string; card: "1:1" | "1:N" | "N:M" }[] }`
  - `casoErSchema`: `{ id, titulo, texto: string, marcas: { frase: string; tipo: "entidad"|"atributo"|"relacion"; de?: string; porque: string }[], solucion: Modelo, alternativas: { modelo: Modelo; porque: string }[], pistas: string[], explicacion: string, revisado: boolean, posiciones?: Record<string, { x: number; y: number }> }`. Validación extra: cada `frase` aparece literal en `texto`.
  - `compararModelo(esperado: Modelo, alumno: Modelo): { puntaje: number; aciertos: Elemento[]; faltan: Elemento[]; sobran: Elemento[] }`. `Elemento` es una tabla, una columna (`tabla.col`), una PK, una FK o una relación. Nombres comparados sin mayúsculas, tildes, espacios ni guiones bajos.
  - `mejorCoincidencia(caso: CasoEr, alumno: Modelo): { puntaje: number; alternativa?: string; ... }`: compara contra la solución y cada alternativa y devuelve la mejor, con su `porque`.
  - `normalizarNM(m: Modelo): Modelo`: convierte una relación `N:M` en tabla intermedia con PK compuesta de las dos FK.

- [ ] **Step 1: Write the failing tests**

```ts
test("compara por contenido, no por orden", () => { /* mismas tablas en distinto orden → puntaje 1 */ });
test("ignora mayúsculas, tildes y guiones bajos en nombres", () => { /* "Préstamo.fecha_inicio" == "prestamo.fechainicio" */ });
test("reporta faltan y sobran", () => { /* alumno sin FK y con tabla extra */ });
test("N:M equivale a tabla intermedia", () => { /* N:M vs tabla con PK compuesta → puntaje 1 */ });
test("elige la alternativa aceptada si coincide mejor", () => { /* devuelve alternativa con su porque */ });
test("80% de elementos cuenta como acertado", () => { /* puntaje 0.8 → acertado */ });
```

- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implementar. Puntaje = aciertos / (aciertos + faltan + sobran).
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit `"modelo er y comparacion por contenido"`.

### Task 10: Diagrama de pata de gallo en SVG

**Files:**
- Create: `src/lib/er/layout.ts`, `src/components/er/DiagramaER.tsx`, `tests/unit/er-layout.test.ts`, `tests/e2e/diagrama.spec.ts`

**Interfaces:**
- Consumes: `Modelo` (Task 9).
- Produces:
  - `layoutModelo(m: Modelo, posiciones?: Record<string,{x:number;y:number}>): { tablas: { nombre: string; x: number; y: number; ancho: number; alto: number }[]; lineas: { desde: string; hacia: string; card: string; puntos: [number,number][] }[] }`. Sin `posiciones`: cuadrícula por grado de conexión, sin solapes.
  - `<DiagramaER modelo={Modelo} posiciones? titulo: string />`: SVG con cada tabla como caja con encabezado, filas `PK`/`FK` en texto, líneas ortogonales y terminaciones de pata de gallo (uno, muchos, cero o uno). `role="img"` con `aria-label` y una tabla HTML equivalente oculta visualmente para lectores de pantalla.

- [ ] **Step 1: Write the failing tests**: `layoutModelo` sin solapes para 6 tablas; respeta las posiciones dadas; e2e: el SVG tiene una caja por tabla y el texto alternativo lista tablas y relaciones.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implementar. Los colores van solo por tokens; el diagrama funciona en modo oscuro.
- [ ] **Step 4:** Run. Expected: PASS. Revisar visualmente a 360 px: el SVG se desplaza en horizontal dentro de su contenedor, no la página.
- [ ] **Step 5:** Commit `"diagrama er de pata de gallo en svg"`.

### Task 11: Ejercicio estrella "Del enunciado al modelo"

**Files:**
- Create: `src/components/islas/EnunciadoAModelo.tsx`, `src/pages/modelamiento/caso/[id].astro`, `tests/e2e/enunciado-modelo.spec.ts`, `src/content/casos-er/_fixture.yaml`

**Interfaces:**
- Consumes: `CasoEr`, `mejorCoincidencia`, `normalizarNM` (Task 9), `<DiagramaER>` (Task 10), `crearAlmacen` (Task 4), estilos de Task 7.
- Produces: `<EnunciadoAModelo caso={CasoEr} />`; registra el intento con `registrarIntento(caso.id, puntaje >= 0.8, puntaje)`.

Flujo (spec §6.3.5), en cuatro pasos con indicador "Paso n de 4":
1. **Marcar:** el texto se muestra en fragmentos tocables (palabras; arrastrar o mayúscula+clic extiende a frase). Al tocar, un menú pide entidad, atributo (y de qué entidad) o relación. Funciona con teclado: flechas para moverse por las palabras, Enter para marcar.
2. **Comparar marcas:** lista lo acertado, lo que faltó y lo que sobró, cada uno con el `porque` del caso.
3. **PK y cardinalidades:** para cada entidad marcada, elegir la PK entre sus atributos o agregar un id; para cada relación, elegir 1:1, 1:N o N:M.
4. **Diagrama:** el modelo del alumno y el esperado lado a lado (uno sobre otro bajo 60 rem), con el puntaje y la explicación. Si coincide con una alternativa, se muestra su `porque`.

Pistas (máximo 2) disponibles en los pasos 1 y 3. El avance de los pasos se guarda en `sessionStorage` para sobrevivir a una recarga.

- [ ] **Step 1: Write the failing e2e tests**: completar el fixture marcando todo correctamente da puntaje 1 y "Dominado"; omitir una entidad la lista en "faltó"; el flujo completo es posible solo con teclado; a 360 px no hay desplazamiento horizontal de la página.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit `"ejercicio del enunciado al modelo"`.

### Task 12: Verificación de SQL contra MySQL 8 en CI

**Files:**
- Create: `scripts/verificar-sql.ts`, `src/content/bd-ejemplo/esquema.sql`, `src/content/bd-ejemplo/datos.sql`, `.github/workflows/ci.yml`, `docker-compose.yml` (uso local opcional)

**Interfaces:**
- Consumes: `ejercicioSchema` (Task 2).
- Produces: `npm run verificar-sql`, que lee `MYSQL_URL` (por defecto `mysql://root:root@127.0.0.1:3306`) y por cada ejercicio con `sql`:
  - crea una BD temporal, carga `esquema.sql` y `datos.sql`, ejecuta `sql.preparar`;
  - `predecir`: ejecuta `sql.accion` y compara el resultado con la opción correcta (columnas y filas en orden);
  - `completar`: arma la sentencia con la primera respuesta aceptada de cada hueco y comprueba que ejecuta y da el resultado esperado (`sql.esperado`, campo opcional en el esquema);
  - para triggers y procedimientos: ejecuta `sql.accion` y compara la tabla consultada en `sql.despues` con la opción correcta.
  - Sale con código 1 y lista `modulo/id: motivo` si algo falla.

- [ ] **Step 1:** Escribir dos fixtures: uno correcto y uno con la opción correcta mal marcada.
- [ ] **Step 2:** Run localmente con `docker compose up -d` y `npm run verificar-sql`. Expected: FAIL que nombra solo el fixture malo.
- [ ] **Step 3:** Implementar con `mysql2/promise` y `multipleStatements: true` para cargar archivos con `DELIMITER` (el script divide por `DELIMITER` antes de enviar).
- [ ] **Step 4:** Run. Expected: PASS al corregir el fixture.
- [ ] **Step 5:** `ci.yml`: en cada push y PR, servicio `mysql:8.4` con healthcheck; pasos `npm ci`, `npx vitest run`, `npm run build`, `npm run verificar-sql`, `npx playwright test`, `sloplint` de Hallmark sobre `dist/`.
- [ ] **Step 6:** Commit `"verificacion de sql contra mysql 8 en ci"`.

### Task 13: Mis errores, progreso y modo sin conexión

**Files:**
- Create: `src/pages/errores.astro`, `src/pages/progreso.astro`, `src/components/islas/{ListaErrores,PanelProgreso}.tsx`, `public/sw.js`, `tests/e2e/progreso.spec.ts`

**Interfaces:**
- Consumes: `crearAlmacen`, `errores`, `dominio` (Task 4); colecciones (Task 2).
- Produces: páginas `/errores/` y `/progreso/`; registro del service worker en `Base.astro`.

Reglas:
- Mis errores: ejercicios con fallo al primer intento, agrupados por módulo, con enlace para reintentar. Vacío: "Todavía no tienes errores guardados. Cuando falles uno, aparece aquí para repasarlo."
- Progreso: avance por módulo; "Descargar mi progreso" (archivo `salvando-el-ramo-ql-progreso.json`); "Cargar progreso" (input de archivo; muestra el `motivo` si falla); "Borrar todo" con confirmación escrita.
- Service worker: guarda la página y sus recursos al visitarla (estrategia "red primero, caché de respaldo" para HTML; "caché primero" para recursos con hash). Versión de caché ligada al hash de la compilación.

- [ ] **Step 1: Write the failing e2e tests**: un id desconocido en el progreso importado no rompe Mis errores; exportar en un contexto e importar en otro deja el mismo avance; con `context.setOffline(true)` tras una visita, el módulo visitado carga.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit `"mis errores, panel de progreso y modo sin conexion"`.

### Task 14: Contenido, Módulo 1 (puerta de revisión)

**Files:**
- Create: `src/content/modulos/introduccion.md`, `src/content/ejercicios/introduccion.yaml`

- [ ] **Step 1:** Redactar la teoría (lectura de 5 a 8 minutos): qué es una BD, SGBD, relacional vs no relacional. Abre con una nota de Maximiliano en primera persona, en su voz, que incluye su tesis de la semana 1: el 70 % del ramo es comprensión lectora y lógica. Al menos 2 notas al margen.
- [ ] **Step 2:** Redactar 10 ejercicios originales, mezclando tipos `opcion`, `ordenar` y `pasos`. Todos con `revisado: false`.
- [ ] **Step 3:** Run `npm run build && npm run revisar`. Expected: build PASS; lista los 10 ejercicios.
- [ ] **Step 4:** Publicar y enviar a Maximiliano el enlace del módulo. **Esperar su revisión** (máximo una semana). Aplicar sus cambios y marcar `revisado: true` solo en lo que él aprobó.
- [ ] **Step 5:** Commit `"modulo 1 revisado"`.

### Task 15: Contenido, Módulo 2 Modelamiento ER (puerta de revisión)

**Files:**
- Create: `src/content/modulos/modelo-er.md`, `src/content/ejercicios/modelo-er.yaml`, `src/content/casos-er/*.yaml` (≥ 8)

- [ ] **Step 1:** Teoría: entidad, atributo, relación, PK, FK, cardinalidad y la pata de gallo, con diagramas `<DiagramaER>`. Una sección "Cómo leer un enunciado" con el método que a Maximiliano le habría servido. Nota en primera persona sobre lo que le costó.
- [ ] **Step 2:** Al menos 8 casos originales, de menor a mayor dificultad (de 3 a 7 entidades), en dominios variados. Al menos 3 con una alternativa aceptada y al menos 2 con N:M.
- [ ] **Step 3:** 10 ejercicios cortos (`opcion` y `pasos`): elegir PK, leer cardinalidades en un diagrama dado, detectar atributos que en realidad son entidades.
- [ ] **Step 4:** Run `npm run build && npm run revisar && npx playwright test`. Expected: PASS.
- [ ] **Step 5:** Publicar, enviar y **esperar la revisión de Maximiliano**. Marcar `revisado: true` solo en lo aprobado.
- [ ] **Step 6:** Commit `"modulo 2 modelamiento revisado"`.

### Task 16: Contenido, Módulo 3 Normalización (puerta de revisión)

**Files:**
- Create: `src/content/modulos/normalizacion.md`, `src/content/ejercicios/normalizacion.yaml`

- [ ] **Step 1:** Teoría: dependencias funcionales, 1FN, 2FN, 3FN, FNBC, 4FN y 5FN, como "receta" paso a paso, sobre un ejemplo propio que avanza forma por forma (como su ejercicio de ayudantía, pero con datos originales).
- [ ] **Step 2:** 10 ejercicios, con al menos 5 de tipo `pasos` (identificar dependencias y luego elegir la descomposición).
- [ ] **Step 3:** Run `npm run build && npm run revisar`. Expected: PASS.
- [ ] **Step 4:** Publicar, enviar y **esperar la revisión**. Marcar `revisado: true` solo en lo aprobado.
- [ ] **Step 5:** Commit `"modulo 3 normalizacion revisado"`.

### Task 17: Cierre de la Tanda 1

- [ ] **Step 1:** Lighthouse móvil sobre el mapa, un ejercicio y un caso ER. Expected: accesibilidad ≥ 95, rendimiento ≥ 90.
- [ ] **Step 2:** Revisión a 360 px de todas las páginas: sin desplazamiento horizontal de la página.
- [ ] **Step 3:** `/impeccable` auditoría final. Expected: sin hallazgos críticos.
- [ ] **Step 4:** CI en verde en `main` y despliegue publicado.
- [ ] **Step 5:** Enviar a Maximiliano el enlace con `?vista=completa` para mostrar avances.
