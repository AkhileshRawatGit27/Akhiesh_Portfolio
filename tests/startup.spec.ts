import { test, expect } from "@playwright/test";

test("first visit greets in three languages, then opens Welcome once per session", async ({
  page,
}) => {
  await page.goto("/");
  const intro = page.locator(".boot");
  await expect(intro).toBeVisible();
  await expect(page.locator(".power-on")).toHaveCSS("opacity", "1");
  for (const language of ["en", "es", "hi"]) {
    await expect(page.locator('.greeting[lang="' + language + '"]')).toHaveCSS(
      "opacity",
      "1",
    );
  }
  await expect(intro).toHaveCount(0);
  await expect(page.locator(".welcome-win")).toBeVisible();
  await page.reload();
  await expect(page.locator(".welcome-win")).toBeVisible({ timeout: 4500 });
  await expect(intro).toHaveCount(0);
  await page.getByLabel("AR menu").click();
  await page.getByText("Restart Portfolio").click();
  await expect(intro).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(intro).toHaveCount(0);
  await expect(page.locator(".welcome-win")).toBeVisible();
});
test("reduced motion goes straight to Welcome", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".welcome-win")).toBeVisible();
  await expect(page.locator(".boot")).toHaveCount(0);
});
