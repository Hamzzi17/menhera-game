import test from "node:test";
import assert from "node:assert/strict";
import story from "../src/data/story.js";
import { ENDINGS, ENDING_LOOK, getEnding } from "../src/data/endings.js";
import { CONTACTS } from "../src/data/contacts.js";
import { INITIAL_STATS, applyChoice, applyFlag, resolveNext } from "../src/lib/engine.js";
import { parseClock } from "../src/lib/clock.js";

const targetsOf = (next) => (typeof next === "string" ? [next] : [...next.branches.map((b) => b.to), next.default]);

const events = Object.entries(story);
const playable = events.filter(([, e]) => !e.endingCheck);

test("모든 선택지의 다음 사건이 실제로 존재한다", () => {
  for (const [id, e] of playable) {
    for (const c of e.choices) {
      for (const t of targetsOf(c.next)) assert.ok(story[t], `${id} → ${t} 가 없음`);
    }
  }
});

test("모든 사건에 대사·선택지·시각이 있다 (막다른 길 없음)", () => {
  for (const [id, e] of playable) {
    assert.ok(e.lines.length > 0, `${id}: 대사 없음`);
    assert.ok(e.choices.length >= 2, `${id}: 선택지 부족`);
    const { date, time } = parseClock(e);
    assert.ok(date && /^\d\d:\d\d$/.test(time), `${id}: clock 이 없거나 형식이 틀림`);
    assert.ok(["chat", "call", undefined].includes(e.mode), `${id}: 알 수 없는 mode`);
  }
});

test("선택지 수치는 숫자다", () => {
  for (const [id, e] of playable) {
    for (const c of e.choices) {
      for (const k of ["affection", "obsession", "anxiety"]) assert.equal(typeof c[k], "number", `${id}: ${c.text}`);
    }
  }
});

test("대사에서 쓰는 표정/인물이 올바르다", () => {
  const faces = new Set(["normal", "happy", "cute", "sad", "angry", "annoyed", "cry", "shy", "yandere", "surprised", "lovesick"]);
  for (const [id, e] of events) {
    for (const l of e.lines) {
      if (l.e) assert.ok(faces.has(l.e), `${id}: 알 수 없는 표정 ${l.e}`);
      assert.ok(l.t && l.s, `${id}: 빈 대사`);
    }
    if (e.notify) assert.ok(CONTACTS[e.notify.who], `${id}: 알림 보낸 사람이 연락처에 없음`);
  }
});

// start 에서 가능한 모든 선택 경로를 따라가 본다 (수치·flag 까지 같은 상태는 한 번만)
function explore() {
  const seen = new Set();
  const reached = new Set();
  const endings = new Set();
  const stack = [["start", INITIAL_STATS, []]];
  while (stack.length) {
    const [id, stats, flags] = stack.pop();
    const key = `${id}|${stats.affection}|${stats.obsession}|${stats.anxiety}|${[...flags].sort()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    reached.add(id);
    const e = story[id];
    if (e.endingCheck) { endings.add(e.ending ?? getEnding(stats, flags).id); continue; }
    for (const c of e.choices) {
      const s = applyChoice(stats, c);
      const f = applyFlag(flags, c);
      stack.push([resolveNext(c.next, s, f), s, f]);
    }
  }
  return { reached, endings };
}

test("start 에서 모든 사건에 도달할 수 있고, 모든 엔딩을 볼 수 있다", () => {
  const { reached, endings } = explore();
  assert.deepEqual(Object.keys(story).filter((id) => !reached.has(id)), [], "도달 불가능한 사건");
  // 히든 엔딩(hidden)은 선택이 아니라 달성 기록으로 열리므로 제외한다
  const missing = ENDINGS.filter((e) => !e.hidden).map((e) => e.id).filter((id) => !endings.has(id));
  assert.deepEqual(missing, [], "도달 불가능한 엔딩");
});

test("납치 엔딩: 여러 사건의 선택지에서 끌려갈 수 있고, 수치 판정으로는 나오지 않는다", () => {
  const from = new Set();
  for (const [id, e] of playable) {
    for (const c of e.choices) {
      const t = targetsOf(c.next);
      if (t.includes("kidnap_event") || t.includes("kidnap_alone_event")) from.add(id);
      // 카톡·전화 중(떨어져 있을 때)에는 '잠든 사이' 버전으로, 함께 있을 때는 '정신을 잃는' 버전으로 간다
      const apart = e.mode === "chat" || e.mode === "call";
      assert.ok(!t.includes(apart ? "kidnap_event" : "kidnap_alone_event"), `${id}: 납치 장면 버전이 상황과 맞지 않음`);
    }
  }
  assert.ok(from.size >= 15, `납치로 이어지는 사건이 ${from.size}개뿐`);
  assert.equal(story.kidnap_event.ending, "kidnap");
  assert.equal(story.kidnap_alone_event.ending, "kidnap");
  assert.notEqual(getEnding({ affection: 0, obsession: 100, anxiety: 100 }).id, "kidnap");
});

test("모든 엔딩에 제목·글·힌트·화면 연출이 있다", () => {
  for (const e of ENDINGS) {
    assert.ok(e.title && e.text && e.hint, `${e.id}: 문구 누락`);
    assert.ok(ENDING_LOOK[e.id], `${e.id}: ENDING_LOOK 누락`);
  }
});
