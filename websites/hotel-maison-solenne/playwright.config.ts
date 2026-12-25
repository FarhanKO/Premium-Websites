import { defineConfig, devices } from "@playwright/test";

// Tests run against the production build (npm run build first) with their own database.
// Locally, PW_CHANNEL=msedge uses the installed Edge instead of downloading Chromium.
const port = 4323;
const channel = process.env.PW_CHANNEL;

export default defineConfig({
  testDir: "e2e",
  globalSetup: "./e2e/setup.ts",
  timeout: 90_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  // Each worker renders WebGL in software, so keep the pool small to avoid timeouts.
  workers: process.env.CI ? 2 : 3,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: `http://localhost:${port}/`,
    trace: "retain-on-failure",
    launchOptions: { args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"] },
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, channel }, testIgnore: /mobile\.spec\.ts/ },
    { name: "mobile", use: { ...devices["Pixel 7"], channel }, testMatch: /mobile\.spec\.ts/ },
  ],
  webServer: {
    command: `node scripts/test-server.mjs ${port}`,
    url: `http://localhost:${port}/`,
    reuseExistingServer: false,
  },
});
