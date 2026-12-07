// 배포용 서버: 빌드된 화면(dist)을 내려주고 /api/dialogue 를 처리한다.
// 실행: npm run build 후 npm start  (환경변수 ANTHROPIC_API_KEY 필요, PORT 선택)

import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { createDialogueHandler, createStatusHandler } from "./dialogueHandler.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "dist");
const port = Number(process.env.PORT) || 3000;
const dialogue = createDialogueHandler(process.env);
const status = createStatusHandler(process.env);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");

  if (url.pathname === "/healthz") {
    res.end("ok");
    return;
  }

  if (url.pathname === "/api/status") {
    return status(req, res);
  }

  if (url.pathname === "/api/dialogue") {
    return dialogue(req, res);
  }

  // dist 밖의 파일은 읽지 않는다.
  const file = path.join(root, url.pathname === "/" ? "index.html" : url.pathname);
  if (!file.startsWith(root)) {
    res.statusCode = 403;
    res.end("forbidden");
    return;
  }

  try {
    const body = await readFile(file);
    res.setHeader("Content-Type", TYPES[path.extname(file)] ?? "application/octet-stream");
    // index.html 은 매번 새로 확인하게 해서, 배포 후 새로고침하면 바로 새 버전을 받게 한다.
    // assets/ 파일은 이름에 내용 해시가 붙어 있어서 오래 저장해도 안전하다.
    res.setHeader(
      "Cache-Control",
      url.pathname.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "no-cache",
    );
    res.end(body);
  } catch {
    res.statusCode = 404;
    res.end("not found");
  }
});

server.listen(port, () => console.log(`listening on ${port}`));
