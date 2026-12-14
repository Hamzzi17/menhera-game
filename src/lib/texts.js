// 다른 사람에게서 오는 메시지(data/texts.js)의 규칙. 화면과 분리해서 테스트하기 쉽게 둔다.

import { TEXTS, textById } from "../data/texts.js";
import { applyChoice, applyFlag, matches } from "./engine.js";

export const REPLIED = (id) => `re:${id}`;

const atList = (t) => (t.at == null ? [] : Array.isArray(t.at) ? t.at : [t.at]);

// 지금 사건의 이 대사까지 왔을 때 새로 도착하는 메시지
//   visited: 지나온 사건 id 들, delivered: 이미 받은 메시지 id 들
export function arrivingTexts({ eventId, line, stats, flags, visited, delivered }) {
  return TEXTS.filter((t) =>
    atList(t).includes(eventId)
    && (t.line ?? 0) <= line
    && !delivered.includes(t.id)
    && (!t.seen || visited.has(t.seen))
    && (!t.unseen || !visited.has(t.unseen))
    && (!t.if || matches(t.if, stats, flags)));
}

// 메시지 하나 → 대화방 말풍선들 (마지막 말풍선에 답장할 메시지 id 를 붙인다)
export function bubblesOf(text, at) {
  const list = Array.isArray(text.text) ? text.text : [text.text];
  return list.map((t, i) => ({
    who: text.who,
    text: t,
    ...at,
    ...(i === list.length - 1 && text.replies.length ? { textId: text.id } : {}),
  }));
}

// 대화방에서 지금 답장할 수 있는 메시지: 상대가 마지막으로 보낸 말풍선이 답장할 메시지이고, 아직 답하지 않았을 때
export function pendingText(thread = [], flags = []) {
  const last = thread[thread.length - 1];
  if (!last || last.who === "me" || !last.textId) return null;
  if (flags.includes(REPLIED(last.textId))) return null;
  return textById(last.textId) ?? null;
}

// 답장했을 때의 수치·flag
export function replyEffect(stats, flags, text, reply) {
  const delta = { affection: 0, obsession: 0, anxiety: 0, ...reply.delta };
  return {
    stats: applyChoice(stats, delta),
    flags: applyFlag(applyFlag(flags, { flag: REPLIED(text.id) }), { flag: reply.flag }),
  };
}

// 답장에 대한 상대의 답: 글자 그대로, 또는 답장할 수 있는 다른 메시지
export function answerOf(reply) {
  if (!reply.answer) return null;
  if (typeof reply.answer === "string") return { text: reply.answer };
  return textById(reply.answer.text) ?? null;
}
