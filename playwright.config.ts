// Browser tests: Playwright opens a real Chromium, clicks through the app,
// and checks what's on screen. Run with: npm run test:e2e
import { defineConfig, devices } from "@playwright/test";

const PORT = 3100; // not 3000, so it never clashes with your own running copy

export default defineConfig({
  testDir: "./e2e",
  testMatch: "*.e2e.ts", // not *.test.ts, so Vitest doesn't try to run these
  globalSetup: "./e2e/global-setup.ts", // backs up data/quotes.json and restores it afterwards
  workers: 1, // the tests share one data file, so run them one at a time
  fullyParallel: false,
  reporter: [["list"], ["html", { outputFolder: "e2e-report", open: "never" }]],
  outputDir: "e2e-results",
  use: {
    baseURL: `http://localhost:${PORT}`,
    screenshot: "on",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        permissions: ["clipboard-read", "clipboard-write"],
      },
    },
  ],
  webServer: {
    command: `npx next build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    timeout: 180_000,
    reuseExistingServer: false,
  },
});
