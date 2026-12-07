// Browser tests for the whole site: npm test (starts a local server on :8765 unless one is running).
const { defineConfig, devices } = require("@playwright/test");
module.exports = defineConfig({
  testDir: "tests",
  timeout: 90000,
  expect: { timeout: 15000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  retries: 0,   // a failure is a bug to fix, not a flake to retry
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  use: { baseURL: "http://localhost:8765/", trace: "off", ...devices["Desktop Chrome"], viewport: { width: 1440, height: 1000 } },
  webServer: { command: "python3 -m http.server 8765", url: "http://localhost:8765/index.html", reuseExistingServer: true, timeout: 30000 }
});
