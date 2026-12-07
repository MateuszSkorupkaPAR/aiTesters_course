import { defineConfig, devices } from "@playwright/test";
import "dotenv/config";

const baseURL = process.env.BASE_URL;

if (!baseURL) {
  throw new Error("BASE_URL is not set. Add it to your .env file.");
}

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
    baseURL,
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
