import { defineConfig, devices } from "@playwright/test";
import "dotenv/config";

export default defineConfig({
  testDir: "./tests",
  reporter: "list",
  // In CI only, a failing test is run once more before it counts as failed.
  // On 11 Dec 2026 the first API request from each CI worker got no response
  // at all (30 s timeout), while the same tests passed locally and later
  // requests in the same run passed. That is the shared API and the CI
  // network, not the product. A test that passes on the retry is reported as
  // "flaky", so the problem stays visible. Locally there are no retries.
  retries: process.env.CI ? 1 : 0,
  // Keep a trace of the retry, so a CI-only failure can be inspected.
  use: {
    baseURL: process.env.TOOLSHOP_URL ?? "https://practicesoftwaretesting.com",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
