import { test, expect } from "@playwright/test";
test.use({ reducedMotion: "reduce" });
test("persistent icon drag, arrange and restart", async ({ page }) => {
  await page.goto("/");
  const icon = page.locator(".shortcut").first();
  const box = await icon.boundingBox();
  await page.mouse.move(box!.x + 50, box!.y + 25);
  await page.mouse.down();
  await page.mouse.move(175, 96, { steps: 10 });
  await page.mouse.up();
  await expect
    .poll(async () => (await icon.boundingBox())!.x)
    .toBeLessThan(200);
  await page.reload();
  await expect
    .poll(async () => (await icon.boundingBox())!.x)
    .toBeLessThan(200);
  await page.mouse.click(45, 200, { button: "right" });
  await page.getByText("Arrange Icons").click();
  await expect
    .poll(async () => (await icon.boundingBox())!.x)
    .toBeGreaterThan(1000);
  await page.getByLabel("AR menu").click();
  await page.getByText("Restart Portfolio").click();
  await expect(page.locator(".welcome")).toBeVisible();
});
test("small phone, tablet and large screens", async ({ page }) => {
  await page.goto("/");
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [699, 840],
    [700, 820],
    [820, 1180],
    [1024, 768],
    [1280, 720],
    [3840, 2160],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(550);
    for (const sel of [".menubar", ".front", ".welcome", ".actions", ".dock"]) {
      const el = page.locator(sel);
      if ((await el.count()) === 0) continue;
      const bounds = await el.boundingBox();
      expect(bounds!.x, sel + " at " + width).toBeGreaterThanOrEqual(-1);
      expect(
        bounds!.x + bounds!.width,
        sel + " at " + width,
      ).toBeLessThanOrEqual(width + 1);
      expect(
        await el.evaluate((e) => e.scrollWidth - e.clientWidth),
        sel + " overflow at " + width,
      ).toBeLessThan(3);
    }
    await expect(page.getByText("Explore Projects")).toBeInViewport();
  }
});
test("standalone profile, metadata, documents and assets", async ({
  page,
  request,
}) => {
  await page.goto("/portfolio");
  await expect(page.locator("h1")).toHaveText("Akhilesh Rawat");
  for (const path of [
    "/robots.txt",
    "/sitemap.xml",
    "/og.jpg",
    "/icon.svg",
    "/akhilesh.jpeg",
    "/sunset.webp",
    "/himalaya.webp",
    "/Akhilesh_Rawat_Resume.pdf",
  ]) {
    const r = await request.get(path);
    expect(r.status(), path).toBe(200);
  }
});
test("server failure and acceptance are distinct", async ({ page }) => {
  await page.goto("/");
  await page.locator(".actions").getByText("Contact Me").click();
  const form = page.locator(".compose");
  for (const [key, v] of Object.entries({
    name: "Test",
    email: "test@example.org",
    subject: "Test only",
    message: "Testing",
  }))
    await form.locator("[name=" + key + "]").fill(v);
  await page.route("**/api/contact", (route) =>
    route.fulfill({ status: 502, json: { error: "Service unavailable" } }),
  );
  await form.getByText("Send", { exact: true }).click();
  await expect(form.getByRole("status")).toContainText("Service unavailable");
  await page.route("**/api/contact", (route) =>
    route.fulfill({ json: { accepted: true } }),
  );
  await form.getByText("Send", { exact: true }).click();
  await expect(form.getByRole("status")).toContainText("accepted");
});
