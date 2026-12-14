import { defineConfig, devices } from "@playwright/test";

// La URL base termina en "/" para que page.goto("demo/x") se resuelva bajo /salvando-el-ramo-ql/.
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  reporter: "list",
  use: { baseURL: "http://localhost:4321/salvando-el-ramo-ql/" },
  webServer: {
    command: "npm run build && npm run preview",
    url: "http://localhost:4321/salvando-el-ramo-ql/",
    env: { SRQL_DEMO: "1" },
    reuseExistingServer: false,
    timeout: 180_000,
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "movil", use: { ...devices["Pixel 7"] } },
  ],
});
