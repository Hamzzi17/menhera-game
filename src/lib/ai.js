// 소율의 반응 대사를 서버(/api/dialogue)에서 받아온다.
// API 키는 브라우저가 아니라 서버(.env)에만 둔다.

import { TIMING } from "../config.js";

// 성공하면 { text, expression } (expression 은 없을 수 있다), 실패하면 null
export async function fetchReaction({ speakerLine, scene, choiceText, mood, hint, stats, history, situation, nextPlace, nextOptions }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMING.aiTimeoutMs);

  try {
    const res = await fetch("/api/dialogue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ speakerLine, scene, choiceText, mood, hint, stats, history, situation, nextPlace, nextOptions }),
      signal: controller.signal,
    });

    if (!res.ok) return null;

    const data = await res.json();
    if (typeof data.text !== "string" || !data.text.trim()) return null;

    return {
      text: data.text.trim(),
      expression: typeof data.expression === "string" ? data.expression : null,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
