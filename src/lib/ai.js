// 소율의 반응 대사를 서버(/api/dialogue)에서 받아온다.
// API 키는 브라우저가 아니라 서버(.env)에만 둔다.

import { TIMING } from "../config.js";

export async function fetchReaction({ speakerLine, choiceText, stats, history }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMING.aiTimeoutMs);

  try {
    const res = await fetch("/api/dialogue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ speakerLine, choiceText, stats, history }),
      signal: controller.signal,
    });

    if (!res.ok) return null;

    const data = await res.json();
    return typeof data.text === "string" && data.text.trim() ? data.text.trim() : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
