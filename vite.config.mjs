import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

import { createDialogueHandler, createStatusHandler } from "./server/dialogueHandler.mjs";

// 개발 서버(npm run dev) 안에서 /api/dialogue 를 처리한다.
function dialogueApi(env) {
  const handler = createDialogueHandler(env);
  const status = createStatusHandler(env);

  return {
    name: "dialogue-api",
    configureServer(server) {
      server.middlewares.use("/api/status", status);
      server.middlewares.use("/api/dialogue", handler);
    },
  };
}

export default defineConfig(({ mode }) => {
  // VITE_ 접두사가 없는 값도 서버에서는 읽을 수 있고, 브라우저 코드에는 노출되지 않는다.
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react(), dialogueApi(env)],
  };
});
