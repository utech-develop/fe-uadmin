/** `pnpm dev:mock`: the app on port 3001 with the stand-in backend on port 4010. */
import { spawn } from "node:child_process";

import { startMockApi } from "./server.mjs";

const PORT = 4010;
const server = startMockApi(PORT);
const next = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "-p", "3001"], {
  stdio: "inherit",
  env: {
    ...process.env,
    // These win over .env.local.
    AUTH_MODE: "mock",
    API_BASE_URL: `http://localhost:${PORT}/api/v1`,
    BACKEND_COMPANY_ID: "1",
    BACKEND_USER_IDS: "",
    BACKEND_SETTLEMENT_KEY: "mock-settlement-key",
  },
});
const stop = () => next.kill();
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
next.on("exit", (code) => {
  server.close();
  process.exit(code ?? 0);
});
