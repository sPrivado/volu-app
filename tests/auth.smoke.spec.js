import { test, expect } from "@playwright/test";

const email = process.env.PLAYWRIGHT_TEST_EMAIL;
const password = process.env.PLAYWRIGHT_TEST_PASSWORD;
const hasCreds = Boolean(email && password);

test.describe("smoke autenticado", () => {
  test.describe.configure({ mode: "serial" });
  test.skip(!hasCreds, "Define PLAYWRIGHT_TEST_EMAIL y PLAYWRIGHT_TEST_PASSWORD");

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("volu_onboarding_dismissed", "1");
      localStorage.setItem("volu_beta_banner_dismissed", "1");
      localStorage.setItem("volu_pwa_install_dismissed", "1");
    });
    await page.goto("/login");
    await page.getByLabel(/^Email$/i).fill(email);
    await page.getByLabel(/^Contraseña$/i).fill(password);
    await page.getByRole("button", { name: /^Ingresar$/i }).click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 20_000 });
    // Espera a que termine el bootstrap (spinner); "Resumen" puede no estar en viewport móvil.
    await expect(page.getByRole("button", { name: /CSV \d{4}|CSV del mes/i })).toBeVisible({
      timeout: 30_000,
    });
  });

  test("dashboard muestra resumen tras login", async ({ page }) => {
    await expect(
      page.getByText(/Disponible|Resultado del mes|Ingresos|Gastos/i).first(),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /CSV \d{4}|CSV del mes/i }),
    ).toBeVisible();
  });

  test("crear movimiento y verlo en el mes", async ({ page }) => {
    const stamp = `E2E ${Date.now()}`;
    await page.goto("/add");
    await expect(page.getByRole("heading", { name: /Nuevo movimiento/i })).toBeVisible();

    const chips = page.locator("div.grid.grid-cols-3 > button");
    const loadDefaults = page.getByRole("button", { name: /Cargar predeterminadas/i });

    await expect(chips.first().or(loadDefaults)).toBeVisible({ timeout: 15_000 });

    if ((await chips.count()) === 0) {
      await loadDefaults.click({ force: true });
      await expect(chips.first()).toBeVisible({ timeout: 15_000 });
    }

    await page.getByPlaceholder("0").fill("12345");
    await page.getByPlaceholder(/¿En qué gastaste|¿De dónde viene/i).fill(stamp);
    await chips.first().click();
    await page.getByRole("button", { name: /Guardar gasto|Guardar ingreso/i }).click();

    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15_000 });
    // Puede haber dos listas (móvil/desktop); una puede estar CSS-hidden.
    await expect
      .poll(async () => page.getByText(stamp).count(), { timeout: 15_000 })
      .toBeGreaterThan(0);
  });

  test("CSV del período dispara descarga", async ({ page }) => {
    const downloadPromise = page.waitForEvent("download", { timeout: 10_000 });
    await page.getByRole("button", { name: /CSV \d{4}|CSV del mes/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.csv$/i);
  });

  test("filtro por categoría está en el dashboard", async ({ page }) => {
    await expect(
      page.getByLabel(/Filtrar por categoría/i),
    ).toBeVisible();
  });

  test("resumen del año y CSV anual", async ({ page }) => {
    const year = String(new Date().getFullYear());
    await page.getByRole("button", { name: new RegExp(`Año ${year}`, "i") }).click();
    await expect(page.getByRole("heading", { name: new RegExp(`Resumen ${year}`, "i") })).toBeVisible();
    const downloadPromise = page.waitForEvent("download", { timeout: 10_000 });
    await page.getByRole("button", { name: /CSV del año/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(new RegExp(`volu-${year}\\.csv`, "i"));
  });

  test("crear con nota y duplicar movimiento", async ({ page }) => {
    const stamp = `E2E note ${Date.now()}`;
    const note = `nota-${Date.now()}`;
    await page.goto("/add");
    await expect(page.getByRole("heading", { name: /Nuevo movimiento/i })).toBeVisible();

    const chips = page.locator("div.grid.grid-cols-3 > button");
    const loadDefaults = page.getByRole("button", { name: /Cargar predeterminadas/i });
    await expect(chips.first().or(loadDefaults)).toBeVisible({ timeout: 15_000 });
    if ((await chips.count()) === 0) {
      await loadDefaults.click({ force: true });
      await expect(chips.first()).toBeVisible({ timeout: 15_000 });
    }

    await page.getByPlaceholder("0").fill("42");
    await page.getByPlaceholder(/¿En qué gastaste|¿De dónde viene/i).fill(stamp);
    await page.getByPlaceholder(/Detalle extra que quieras recordar/i).fill(note);
    await chips.first().click();
    await page.getByRole("button", { name: /Guardar gasto|Guardar ingreso/i }).click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15_000 });
    await expect
      .poll(async () => page.getByText(stamp).count(), { timeout: 15_000 })
      .toBeGreaterThan(0);

    const row = page
      .locator("li, tr")
      .filter({ hasText: stamp })
      .filter({ visible: true })
      .first();
    await row.getByRole("button", { name: /^Duplicar$/i }).click();
    await expect
      .poll(async () => page.getByText(`${stamp} (copia)`).count(), { timeout: 15_000 })
      .toBeGreaterThan(0);
  });

  test("página de recurrentes carga", async ({ page }) => {
    await page.goto("/recurring");
    await expect(page.getByText(/Recurrentes/i).first()).toBeVisible({ timeout: 10_000 });
  });
});
