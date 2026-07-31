import { test, expect } from "@playwright/test";

test("landing loads and shows brand", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: /Volu/i }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: /Crear cuenta/i }).first()).toBeVisible();
});

test("privacy and terms are reachable", async ({ page }) => {
  await page.goto("/privacy");
  await expect(page.getByRole("heading", { name: /privacidad/i })).toBeVisible();
  await page.goto("/terms");
  await expect(page.getByRole("heading", { name: /términos/i })).toBeVisible();
});

test("login page renders", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: /Acceder|Crear/i })).toBeVisible();
});
