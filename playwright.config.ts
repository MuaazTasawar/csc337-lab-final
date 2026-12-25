import { defineConfig } from "@playwright/test";

// Own ports, so a running dev server is left alone and every run starts with fresh stock.
const API = 4100;
const WEB = 3100;
const env = {
  API_BASE_URL: `http://localhost:${API}`,
  NEXTAUTH_URL: `http://localhost:${WEB}`,
  NEXTAUTH_SECRET: "e2e-only-secret",
};

export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  reporter: "list",
  timeout: 60_000,
  use: {
    baseURL: env.NEXTAUTH_URL,
    // Uses the installed Edge. Set PW_CHANNEL=chrome (or chromium after `npx playwright install`) elsewhere.
    channel: process.env.PW_CHANNEL ?? "msedge",
  },
  webServer: [
    {
      command: "cargo run --release --manifest-path backend/Cargo.toml",
      url: `http://localhost:${API}/health`,
      env: { PORT: String(API), JWT_SECRET: "e2e-only-secret" },
      timeout: 900_000,
    },
    {
      command: `npm run build && npm run start -- -p ${WEB}`,
      url: `http://localhost:${WEB}/api/health`,
      env,
      timeout: 600_000,
    },
  ],
});
