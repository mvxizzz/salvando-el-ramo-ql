import { test, expect, type Page } from "@playwright/test";

async function abrir(page: Page, id: string) {
  await page.goto(`demo/${id}`);
  // Espera a que la isla se hidrate.
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
}
const comprobar = (page: Page) => page.getByRole("button", { name: "Comprobar" });

test("dos fallos muestran la solución y bloquean", async ({ page }) => {
  await abrir(page, "fixture-opcion");
  await expect(comprobar(page)).toBeDisabled();
  await page.getByLabel(/^B/).check();
  await comprobar(page).click();
  await expect(page.getByRole("status")).toContainText("Confunde");
  await expect(page.getByRole("status")).toBeFocused();
  await expect(page.getByLabel(/^B/)).toBeDisabled();
  await page.getByLabel(/^C/).check();
  await comprobar(page).click();
  await expect(page.getByText("Respuesta correcta")).toBeVisible();
  await expect(comprobar(page)).toBeDisabled();
});

test("acierto muestra la explicación y bloquea", async ({ page }) => {
  await abrir(page, "fixture-opcion");
  await page.getByLabel(/^A/).check();
  await comprobar(page).click();
  await expect(page.getByRole("status")).toContainText("descarta filas antes de agrupar");
  await expect(comprobar(page)).toBeDisabled();
});

test("pistas en orden y se agotan", async ({ page }) => {
  await abrir(page, "fixture-opcion");
  const boton = page.getByRole("button", { name: /Ver pista|Sin más pistas/ });
  await expect(boton).toHaveText("Ver pista 1 de 2");
  await boton.click();
  await expect(page.getByText("Actúa fila por fila")).toBeVisible();
  await expect(page.getByText("justo después de FROM")).toHaveCount(0);
  await boton.click();
  await expect(page.getByText("justo después de FROM")).toBeVisible();
  await expect(boton).toBeDisabled();
  await expect(boton).toHaveText("Sin más pistas");
});

test("opción múltiple: subconjunto avisa que faltan opciones", async ({ page }) => {
  await abrir(page, "fixture-multiple");
  await page.getByLabel(/^A/).check();
  await comprobar(page).click();
  await expect(page.getByRole("status")).toContainText("Te faltan opciones correctas");
  // No se puede gastar el segundo intento reenviando lo mismo.
  await expect(comprobar(page)).toBeDisabled();
  await page.getByLabel(/^B/).check();
  await expect(comprobar(page)).toBeEnabled();
});

test("completar: marca incorrecta y sigue editable", async ({ page }) => {
  await abrir(page, "fixture-completar");
  const campo = page.getByRole("textbox");
  await campo.fill("= NULL");
  await comprobar(page).click();
  await expect(page.getByRole("status")).toContainText("nunca es verdadero");
  await expect(page.getByRole("status")).toContainText("Incorrecta");
  await expect(page.locator(".hueco")).toContainText("Incorrecta");
  await expect(campo).toBeEnabled();
  await campo.fill("is  null;");
  await comprobar(page).click();
  await expect(page.getByRole("status")).toContainText("Correcta");
  await expect(campo).toBeDisabled();
});

test("predecir: acierta con tabla visible", async ({ page }) => {
  await abrir(page, "fixture-predecir");
  await expect(page.getByRole("table")).toBeVisible();
  await page.getByLabel(/^A/).check();
  await comprobar(page).click();
  await expect(page.getByRole("status")).toContainText("Solo una fila");
});

test("pasos: falla un paso y sigue editable", async ({ page }) => {
  await abrir(page, "fixture-pasos");
  await expect(comprobar(page)).toBeDisabled();
  await page.getByLabel("Una tabla intermedia").check();
  await expect(comprobar(page)).toBeDisabled();
  await page.getByLabel("Solo la del socio").check();
  await comprobar(page).click();
  await expect(page.getByRole("status")).toContainText("Impediría");
  await page.getByLabel("Las dos claves foráneas juntas").check();
  await comprobar(page).click();
  await expect(page.getByRole("status")).toContainText("tabla intermedia lleva");
});

test("ordenar con teclado", async ({ page }) => {
  await abrir(page, "fixture-ordenar");
  const lineas = page.getByRole("listitem").filter({ has: page.getByRole("button", { name: /Bajar/ }) });
  const primero = (await lineas.nth(0).locator("[data-texto]").textContent())!.trim();
  await expect(comprobar(page)).toBeDisabled();
  // Tab hasta "Bajar" de la línea 1 (Subir está desactivado en la primera).
  const bajar = lineas.nth(0).getByRole("button", { name: /Bajar/ });
  await page.getByRole("button", { name: /Ver pista/ }).focus();
  for (let i = 0; i < 5 && !(await bajar.evaluate((e) => e === document.activeElement)); i++) {
    await page.keyboard.press("Tab");
  }
  await expect(bajar).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(lineas.nth(1).locator("[data-texto]")).toHaveText(primero);
  await expect(comprobar(page)).toBeEnabled();
  await comprobar(page).click();
  await expect(page.getByRole("status")).toContainText("Incorrecta");
  await expect(lineas.nth(0).getByRole("button", { name: /Bajar/ })).toBeEnabled();
});

test("sin localStorage avisa y sigue funcionando", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("SecurityError");
      },
    }),
  );
  await abrir(page, "fixture-opcion");
  await expect(page.getByText(/no deja guardar/)).toBeVisible();
  await page.getByLabel(/^A/).check();
  await comprobar(page).click();
  await expect(page.getByRole("status")).toContainText("descarta filas");
});

test("progreso sobrevive a recargar", async ({ page }) => {
  await abrir(page, "fixture-opcion");
  await page.getByLabel(/^A/).check();
  await comprobar(page).click();
  await expect(page.getByText("Resuelto")).toBeVisible();
  await page.reload();
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
  await expect(page.getByText("Resuelto")).toBeVisible();
  await expect(comprobar(page)).toBeDisabled();
});

test("un fallo sobrevive a recargar: el segundo fallo revela", async ({ page }) => {
  await abrir(page, "fixture-opcion");
  await page.getByLabel(/^B/).check();
  await comprobar(page).click();
  await expect(page.getByRole("status")).toContainText("Confunde");
  await page.reload();
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
  await expect(page.getByText("Respuesta correcta")).toHaveCount(0);
  await page.getByLabel(/^C/).check();
  await comprobar(page).click();
  await expect(page.getByText("Respuesta correcta")).toBeVisible();
  await expect(comprobar(page)).toBeDisabled();
});

test("solución vista sobrevive a recargar y no se marca resuelto", async ({ page }) => {
  await abrir(page, "fixture-opcion");
  await page.getByLabel(/^B/).check();
  await comprobar(page).click();
  await page.getByLabel(/^C/).check();
  await comprobar(page).click();
  await page.reload();
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
  await expect(page.getByText("Respuesta correcta")).toBeVisible();
  await expect(page.getByText("Ya viste la solución")).toBeVisible();
  await expect(comprobar(page)).toBeDisabled();
  await expect(page.getByText("Resuelto")).toHaveCount(0);
});

test("la solución lista cada distractor con su porqué", async ({ page }) => {
  await abrir(page, "fixture-opcion");
  await page.getByLabel(/^A/).check();
  await comprobar(page).click();
  await expect(page.getByRole("status")).toContainText("Solo ordena el resultado");
});

test("bloque de código conserva las líneas", async ({ page }) => {
  await abrir(page, "fixture-bloque");
  await expect(page.locator(".enunciado pre")).toHaveText("SELECT socio\nFROM prestamo;");
});
