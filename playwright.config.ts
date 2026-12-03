import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  timeout: 10 * 1000,
  reporter: process.env.CI
    ? [
        ["html", { outputFolder: "playwright-report-ci", open: "never" }],
        ["github"],
      ]
    : [["html", { open: "never" }]],
  use: {
    trace: "on",
    baseURL: "http://localhost:3000",
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
