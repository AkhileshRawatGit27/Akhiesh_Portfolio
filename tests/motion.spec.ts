import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Skip startup" }).click();
  await expect(page.locator(".boot")).toHaveCount(0);
  await expect(page.locator(".welcome-win")).toHaveCSS("opacity", "1");
  await page.locator(".welcome-win").evaluate(async (el) => {
    await Promise.all(
      el.getAnimations().map((animation) => animation.finished),
    );
  });
});

test("Genie tapers toward the dock on launch and after maximizing", async ({
  page,
}) => {
  const app = page.locator('[data-app="finder"]');
  for (const opening of [true, false]) {
    // Inspect the actual animated transform endpoints instead of sampling at a fixed time.
    const result = await page.evaluate(async (opening) => {
      const icon = document.querySelector<HTMLButtonElement>(
        '[data-launch="dock-finder"]',
      )!;
      const slot = icon.getBoundingClientRect();
      const close = document.querySelector<HTMLButtonElement>(
        '[data-app="finder"] [aria-label="Close"]',
      );
      (opening ? icon : close!).click();
      const deadline = performance.now() + 2000;
      do {
        await new Promise(requestAnimationFrame);
        const windowEl = document.querySelector('[data-app="finder"]');
        if (!windowEl) continue;
        const frame = windowEl.parentElement!.getBoundingClientRect();
        for (const animation of windowEl.getAnimations()) {
          const frames = (animation.effect as KeyframeEffect).getKeyframes();
          const transform = frames.at(opening ? 0 : -1)?.transform;
          if (typeof transform !== "string") continue;
          const matrix = new DOMMatrix(transform);
          const middle = frames[Math.floor(frames.length / 2)];
          return {
            distance: Math.hypot(
              frame.x + frame.width / 2 + matrix.m41 - slot.x - slot.width / 2,
              frame.y +
                frame.height / 2 +
                matrix.m42 -
                slot.y -
                slot.height / 2,
            ),
            perspective: new DOMMatrix(String(middle.transform)).m24,
            clip: middle.clipPath,
          };
        }
      } while (performance.now() < deadline);
      throw new Error("Missing app transition");
    }, opening);
    expect(result.distance).toBeLessThan(2);
    expect(result.perspective).toBeGreaterThan(0);
    expect(result.clip).toMatch(/^polygon\(/);
    if (opening) {
      await app.getByLabel("Maximize").click();
      await expect(app).toHaveCSS("width", "1366px");
    }
  }
  await expect(app).toHaveCount(0);
});

test("reopening during a Genie close leaves one usable window", async ({
  page,
}) => {
  const icon = page.locator('[data-launch="dock-terminal"]');
  const app = page.locator(".terminal-win");
  await icon.click();
  await app.getByLabel("Close").click();
  await page.evaluate(() => {
    const el = document.querySelector(".terminal-win")!;
    const animation = el
      .getAnimations()
      .find((a) => (a.effect as KeyframeEffect).getKeyframes()[0].transform)!;
    animation.currentTime = Number(animation.effect!.getTiming().duration) / 2;
    document
      .querySelector<HTMLButtonElement>('[data-launch="dock-terminal"]')!
      .click();
  });
  await expect(app).toHaveCount(1);
  await expect(app).toHaveCSS("clip-path", "none");
  await expect(app).toHaveCSS("opacity", "1");
  await app.getByLabel("Close").click();
  await expect(app).toHaveCount(0);
});

test("window travels to its dock preview and restores to the original size", async ({
  page,
}) => {
  const welcome = page.locator('[data-app="welcome"]');
  const before = await welcome.boundingBox();
  await welcome.getByLabel("Minimize").click();
  const mini = page.locator('[data-mini="welcome"]');
  await expect(welcome).toHaveCSS("opacity", "0");
  await expect
    .poll(async () => {
      const a = await welcome.boundingBox(),
        b = await mini.boundingBox();
      return Math.hypot(
        a!.x + a!.width / 2 - b!.x - b!.width / 2,
        a!.y + a!.height / 2 - b!.y - b!.height / 2,
      );
    })
    .toBeLessThan(3);
  await mini.click();
  await expect(welcome).toHaveCSS("opacity", "1");
  await expect
    .poll(async () => (await welcome.boundingBox())!.width)
    .toBeCloseTo(before!.width, 0);
});

test("dock magnifies neighboring icons and wheel steps accumulate smoothly", async ({
  page,
}) => {
  const dock = page.locator(".dock");
  const terminal = dock.getByLabel("Terminal");
  const notes = dock.getByLabel("Notes");
  const width = (await terminal.boundingBox())!.width;
  await terminal.hover();
  await expect
    .poll(async () => (await terminal.boundingBox())!.width)
    .toBeGreaterThan(width * 1.25);
  await expect
    .poll(async () => (await notes.boundingBox())!.width)
    .toBeGreaterThan(width * 1.08);
  await page.locator(".quick-link").click();
  const pane = page.locator(".quick-win .content");
  await pane.hover();
  await page.mouse.wheel(0, 120);
  await page.mouse.wheel(0, 120);
  await expect.poll(() => pane.evaluate((e) => e.scrollTop)).toBe(240);
  await page.mouse.wheel(0, -120);
  await expect.poll(() => pane.evaluate((e) => e.scrollTop)).toBe(120);
  await expect
    .poll(async () => (await terminal.boundingBox())!.width)
    .toBeCloseTo(width, 0);
});

test("system reduced motion leaves wheel and hover native", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("main")).toHaveClass(/reduced/);
  const finder = page.locator(".dock").getByLabel("Finder");
  const width = (await finder.boundingBox())!.width;
  await finder.hover();
  await page.waitForTimeout(250);
  expect((await finder.boundingBox())!.width).toBeCloseTo(width, 0);
  await page.locator(".quick-link").click();
  const pane = page.locator(".quick-win .content");
  await expect(pane).toHaveCSS("scroll-behavior", "auto");
  expect(
    await page
      .locator(".quick-win")
      .evaluate((el) => el.getAnimations().length),
  ).toBe(0);
  expect(
    await pane.evaluate((el) =>
      el.dispatchEvent(
        new WheelEvent("wheel", {
          deltaY: 120,
          bubbles: true,
          cancelable: true,
        }),
      ),
    ),
  ).toBeTruthy();
  await page.locator(".quick-win").getByLabel("Close").click();
  await expect(page.locator(".quick-win")).toHaveCount(0);
});
