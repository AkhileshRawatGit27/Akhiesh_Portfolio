import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  workers: 2,
  timeout: 55000,
  expect: { timeout: 5500 },
  use: {
    channel: process.env.PW_CHANNEL || "chrome",
    baseURL: "http://127.0.0.1:3100",
    screenshot: "only-on-failure",
    viewport: { width: 1366, height: 830 },
  },
  webServer: {
    command: "node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3100",
    url: "http://127.0.0.1:3100",
    reuseExistingServer: true,
  },
});
