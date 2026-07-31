import { test, expect } from "@playwright/test";

test.describe("smoke público", () => {
  test("landing carga marca y CTAs", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Volu/i);
    await expect(page.getByRole("link", { name: /Volu/i }).first()).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /hoja de cálculo/i }).first(),
    ).toBeVisible({ timeout: 10_000 });
    await expect(page.getByRole("link", { name: /Crear cuenta/i }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Iniciar sesión/i }).first()).toBeVisible();
  });

  test("footer llega a FAQ, privacidad y términos", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /^FAQ$/i }).click();
    await expect(page.getByRole("heading", { name: /preguntas frecuentes/i })).toBeVisible();
    await expect(
      page.getByRole("link", { name: /gerenciavolu@gmail\.com/i }).first(),
    ).toBeVisible();

    await page.goto("/");
    await page.getByRole("link", { name: /Privacidad/i }).click();
    await expect(page.getByRole("heading", { name: /privacidad/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /Terceros/i })).toBeVisible();

    await page.goto("/");
    await page.getByRole("link", { name: /Términos/i }).click();
    await expect(page.getByRole("heading", { name: /términos/i })).toBeVisible();
  });

  test("login y recuperación de contraseña", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: /Acceder|Crear/i })).toBeVisible();
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /Ingresar|Crear cuenta/i })).toBeVisible();

    await page.getByRole("button", { name: /Olvidaste tu contraseña/i }).click();
    await expect(page.getByRole("heading", { name: /Restablecer/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Enviar enlace/i })).toBeVisible();
  });

  test("registro desde query mode=register", async ({ page }) => {
    await page.goto("/login?mode=register");
    await expect(page.getByRole("heading", { name: /Crear cuenta/i })).toBeVisible();
  });

  test("signup y register redirigen a crear cuenta", async ({ page }) => {
    await page.goto("/signup");
    await expect(page).toHaveURL(/\/login\?mode=register/);
    await expect(page.getByRole("heading", { name: /Crear cuenta/i })).toBeVisible();

    await page.goto("/register");
    await expect(page).toHaveURL(/\/login\?mode=register/);
    await expect(page.getByRole("heading", { name: /Crear cuenta/i })).toBeVisible();
  });

  test("login tiene mostrar contraseña y Google", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("button", { name: /Continuar con Google/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Mostrar contraseña/i })).toBeVisible();
    await page.getByLabel(/^Contraseña$/i).fill("Secret123");
    await page.getByRole("button", { name: /Mostrar contraseña/i }).click();
    await expect(page.getByLabel(/^Contraseña$/i)).toHaveAttribute("type", "text");
  });

  test("Google visible en móvil al crear cuenta", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 700 });
    await page.goto("/login?mode=register");
    const google = page.getByRole("button", { name: /Continuar con Google/i });
    await expect(google).toBeVisible();
    await expect(google).toBeInViewport();
  });

  test("SEO head, JSON-LD home y FAQ", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://volu-app.vercel.app/",
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image",
    );
    await expect
      .poll(async () => page.locator('script#volu-home-jsonld').count())
      .toBe(1);

    await page.goto("/faq");
    await expect
      .poll(async () => page.locator('script#volu-faq-jsonld').count())
      .toBe(1);
  });

  test("rutas legales directas y mailto de soporte", async ({ page }) => {
    await page.goto("/privacy");
    await expect(page.getByRole("heading", { name: /privacidad/i })).toBeVisible();
    await expect(
      page.getByRole("link", { name: /gerenciavolu@gmail\.com/i }).first(),
    ).toHaveAttribute("href", "mailto:gerenciavolu@gmail.com");

    await page.goto("/terms");
    await expect(page.getByRole("heading", { name: /términos/i })).toBeVisible();
    await expect(
      page.getByRole("link", { name: /privacidad/i }).first(),
    ).toBeVisible();

    await page.goto("/faq");
    await expect(page.getByRole("heading", { name: /preguntas frecuentes/i })).toBeVisible();

    await page.goto("/beta");
    await expect(page.getByRole("heading", { name: /guía de la beta/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Crear cuenta/i }).first()).toBeVisible();
    await expect(page.getByRole("heading", { name: /Checklist de invite/i })).toBeVisible();
  });
});
