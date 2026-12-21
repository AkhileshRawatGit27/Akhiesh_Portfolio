import { test as base, expect } from "@playwright/test";
const test = base.extend<{ check: void }>({
  check: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto("/");
      await page.getByRole("button", { name: "Skip startup" }).click();
      await expect(page.locator(".boot")).toHaveCount(0);
      await expect(page.locator(".welcome")).toBeVisible();
      await page.locator(".welcome-win").evaluate(async (el) => {
        await Promise.all(
          el.getAnimations().map((animation) => animation.finished),
        );
      });
      await use();
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});
test.beforeEach(({ page }) => page.setDefaultTimeout(5500));
test("Finder, navigation and all projects", async ({ page: p }) => {
  await p.getByText("Explore Projects").click();
  const f = p.locator(".finder-win");
  await expect(f.locator(".folders button")).toHaveCount(3);
  await f.getByText("Active Projects").click();
  await expect(f.locator(".folders button")).toHaveCount(2);
  await f.getByText("Completed Projects").click();
  await f.getByText("Coding Contest Platform").click();
  await expect(f.getByText("Architecture")).toBeVisible();
  await f.getByLabel("Back").click();
  await f.getByLabel("Forward").click();
  await f.getByText("Backend Development").click();
  await f.getByLabel("List view").click();
  await f.locator("select").selectOption("Name");
  await f.locator("input").fill("Razorpay");
  await expect(f.locator(".rows button")).toHaveCount(1);
  await f.getByText("MediConnect").click();
  await expect(f.getByRole("link", { name: /repository/ })).toHaveAttribute(
    "href",
    /MedAccess$/,
  );
  await f.getByText("All Projects").click();
  await f.getByText("HiddenUkWeb").click();
  await expect(f.locator("article")).toContainText("MinIO");
});
test("window controls, drag, resize, snap, overview", async ({ page: p }) => {
  const w = p.locator(".welcome-win");
  const bar = w.locator(".bar"),
    rect = (await bar.boundingBox())!;
  const x = rect.x + rect.width / 2,
    y = rect.y + 22;
  await p.mouse.move(x, y);
  await p.mouse.down();
  await p.mouse.move(x - 80, y + 65, { steps: 8 });
  await p.mouse.up();
  await expect
    .poll(async () => Math.round((await bar.boundingBox())!.x))
    .toBeCloseTo(Math.round(rect.x - 80), -1);
  const frame = (await w.boundingBox())!;
  await p.mouse.move(frame.x + frame.width - 1, frame.y + frame.height - 1);
  await p.mouse.down();
  await p.mouse.move(frame.x + frame.width + 41, frame.y + frame.height + 31, {
    steps: 6,
  });
  await p.mouse.up();
  await expect
    .poll(async () => (await w.boundingBox())!.width)
    .toBeGreaterThan(frame.width + 10);
  await bar.dblclick();
  await expect(w).toHaveCSS("width", "1366px");
  await w.getByLabel("Restore").click();
  await expect
    .poll(async () => (await w.boundingBox())!.width)
    .toBeLessThan(1000);
  await p.waitForTimeout(300);
  const b = (await bar.boundingBox())!;
  await p.mouse.move(b.x + b.width / 2, b.y + 20);
  await p.mouse.down();
  await p.mouse.move(5, 250, { steps: 8 });
  await p.mouse.up();
  await expect(w).toHaveCSS("width", "683px");
  await w.getByLabel("Minimize").click();
  await expect(p.locator(".minis button")).toHaveCount(1);
  await p.locator(".minis button").click();
  await p.locator(".dock").getByLabel("About Me").click();
  await p.locator(".dock").getByLabel("About Me").click();
  await expect(p.locator(".about-win")).toHaveCount(1);
  await p.keyboard.press("Control+/");
  await p
    .locator(".overview")
    .getByRole("button", { name: /Welcome/ })
    .click();
  await w.getByLabel("Close").click();
  await expect(w).toHaveCount(0);
});
test("Preview renders and zooms original PDF", async ({ page: p }) => {
  await p.getByText("View Resume").click();
  const pdf = p.locator(".pdf");
  await expect(pdf.locator("canvas")).toBeVisible({ timeout: 12000 });
  await pdf.getByTitle("Zoom in").click();
  await expect(pdf).toContainText("125%");
  await pdf.getByTitle("Zoom out").click();
  await pdf.getByTitle("Full screen").click();
  await expect(pdf.getByTitle("Download PDF")).toHaveAttribute("download", "");
  await expect(pdf.getByTitle("Print")).toBeEnabled();
  const output = await p.pdf({ format: "A4" });
  expect(output.toString("latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
  expect(output.length).toBeGreaterThan(30000);
  const download = p.waitForEvent("download");
  await pdf.getByTitle("Download PDF").click();
  expect((await download).suggestedFilename()).toBe(
    "Akhilesh_Rawat_Resume.pdf",
  );
});
test("Spotlight and preferences persist", async ({ page: p }) => {
  await p.keyboard.press("Control+k");
  await p.locator(".spotlight input").fill("Hibernate");
  await p.keyboard.press("Enter");
  await expect(p.locator(".settings .group")).toContainText("Hibernate");
  await p.getByText("Appearance", { exact: true }).click();
  await p.getByText("dark", { exact: true }).click();
  await p.getByText("himalaya", { exact: false }).last().click();
  await p.getByLabel("Purple").click();
  await p.getByLabel("Reduce motion").check();
  await p.reload();
  await expect(p.locator("main")).toHaveClass(/dark.*reduced/);
  await expect(p.locator(".wallpaper")).toHaveAttribute(
    "src",
    "/himalaya.webp",
  );
  await p.locator(".menubar").getByLabel("Search").click();
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("Enter");
  await expect(p.locator(".finder")).toBeVisible();
  await p.keyboard.press("Control+k");
  await p.keyboard.press("Escape");
  await expect(p.locator(".spotlight")).toHaveCount(0);
});
test("terminal safe commands and history", async ({ page: p }) => {
  await p.locator(".dock").getByLabel("Terminal").click();
  const input = p.getByLabel("Terminal command");
  for (const cmd of [
    "help",
    "whoami",
    "about",
    "skills",
    "projects",
    "experience",
    "education",
    "achievements",
    "contact",
    "date",
    "neofetch",
    "ls",
    "cd projects",
    "cat about.txt",
    "coffee",
    "echo hello",
  ]) {
    await input.fill(cmd);
    await input.press("Enter");
  }
  await expect(p.locator(".terminal")).toContainText("Command not found");
  await input.press("ArrowUp");
  await expect(input).toHaveValue("echo hello");
  await input.fill("open med");
  await input.press("Tab");
  await expect(input).toHaveValue("open mediconnect");
  await input.press("Enter");
  await expect(p.locator(".finder article")).toContainText("Razorpay");
  await p.locator(".dock").getByLabel("Terminal").click();
  await input.fill("clear");
  await input.press("Enter");
  await input.fill("exit");
  await input.press("Enter");
  await expect(input).toHaveCount(0);
});
test("Mail validation and fallback without credentials", async ({
  page: p,
  request,
}) => {
  const bad = await request.post("/api/contact", { data: { website: "bot" } });
  expect(bad.status()).toBe(400);
  await p.getByText("Contact Me", { exact: true }).last().click();
  const form = p.locator(".compose");
  await form.getByText("Send", { exact: true }).click();
  await expect(form.locator("input:invalid").first()).toBeVisible();
  for (const [key, v] of Object.entries({
    name: "Test",
    email: "test@example.org",
    subject: "Test only",
    message: "Testing",
  }))
    await form.locator("[name=" + key + "]").fill(v);
  await p.route("**/api/contact", async (route) => {
    if (!process.env.TEST_MAIL_FALLBACK)
      return route.fulfill({ json: { fallback: true } });
    await route.continue();
  });
  await form.getByText("Send", { exact: true }).click();
  await expect(form.getByRole("status")).toContainText("No email was sent");
  await expect(form.getByText("Open email app")).toHaveAttribute(
    "href",
    /^mailto:akhileshrawat242/,
  );
});
test("Notes Photos Safari Trash", async ({ page: p }) => {
  const launch = (name: string) => p.locator(".dock").getByLabel(name).click();
  await launch("Notes");
  await p.locator(".notes").getByText("Education").click();
  await p.getByText("Intermediate").click();
  await expect(p.locator(".notes .pane")).toContainText("91%");
  await launch("Photos");
  await p.locator(".award").first().click();
  await p.getByLabel("Next").click();
  await p.getByLabel("Zoom in").click();
  await p.getByLabel("Previous").click();
  await p.getByText("Gallery").click();
  await launch("Safari");
  await p.getByPlaceholder("Search favorites").fill("GitHub");
  await expect(p.locator(".favorites a")).toHaveCount(4);
  await launch("Trash");
  await p.getByText("Empty Trash").click();
  await expect(p.getByText("Trash is empty")).toBeVisible();
});
test("desktop shortcuts, menu actions and calendar", async ({ page: p }) => {
  await p.locator(".quick-link").click();
  await expect(p.locator(".quick")).toContainText("Featured projects");
  await p.locator(".quick").getByText("Desktop Mode").click();
  await p.getByLabel("Calendar").click();
  await p.getByLabel("Next month").click();
  await p.getByLabel("Previous month").click();
  await p.getByLabel("Control Center").click();
  await p.locator(".cc").getByText("Dark Mode").click();
  await p.mouse.click(55, 88, { button: "right" });
  await p.getByText("Show Desktop").click();
  const icons = p.locator(".shortcut");
  await icons.first().click();
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("Enter");
  await expect(p.locator(".finder")).toBeVisible();
  await p.locator(".finder-win").getByLabel("Close").click();
  await icons.nth(3).dblclick();
  await expect(p.locator(".notes")).toBeVisible();
  await icons.nth(2).click({ button: "right" });
  await p.getByText("Open Resume").click();
  await expect(p.locator(".pdf")).toBeVisible();
});
test("mobile home and applications", async ({ page: p }) => {
  await p.setViewportSize({ width: 375, height: 800 });
  await p.getByLabel("Show home screen").click();
  await p.locator(".app-grid").getByText("Projects").click();
  await p.getByText("MediConnect").click();
  await expect(p.locator(".finder")).toContainText("Architecture");
  await p.locator(".front").getByLabel("Home", { exact: true }).click();
  await p.locator(".app-grid").getByText("Contact Me").click();
  await expect(p.locator(".compose")).toBeVisible();
  await p.setViewportSize({ width: 320, height: 568 });
  await p.locator(".front").getByLabel("Close").click();
  await p.locator(".menubar").getByText("Quick View").click();
  await expect(p.locator(".quick")).toContainText("Education");
});
