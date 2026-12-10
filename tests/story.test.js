import test from "node:test";
import assert from "node:assert/strict";
import story from "../src/data/story.js";
import { ENDINGS, ENDING_LOOK, getEnding } from "../src/data/endings.js";
import { CONTACTS } from "../src/data/contacts.js";
import { INITIAL_STATS, applyChoice, applyFlag, routeTo } from "../src/lib/engine.js";
import { answerOf, arrivingTexts, replyEffect } from "../src/lib/texts.js";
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
  for (const [id, e] of events) {
    for (const d of e.detour ?? []) assert.ok(story[d.to], `${id} 의 detour → ${d.to} 가 없음`);
    if (e.with) assert.ok(CONTACTS[e.with], `${id}: 연락처에 없는 상대 ${e.with}`);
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
    for (const who of [e.cast, ...e.lines.map((l) => l.cast)]) {
      if (who) assert.ok(who === "none" || who === "soyul" || CONTACTS[who], `${id}: 알 수 없는 cast ${who}`);
    }
  }
});

// 여러 플레이 성향으로 무작위 플레이를 많이 돌려 본다 (같은 결과가 나오도록 시드를 고정한 난수).
// 모든 경로를 다 따라가는 방식은 사건이 늘수록 경우의 수가 수천만 개로 불어나서, 시뮬레이션으로 확인한다.
function mulberry32(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const kindOf = (c) => (c.strike ? "hurt" : c.obsession > 0 ? "enable" : c.obsession < 0 ? "boundary" : "kind");

// 성향: 서운한 선택을 할 확률(p)과, 나머지 선택 종류별 가중치
const STYLES = [
  { p: 0, kind: 1, boundary: 0.4 },
  { p: 0, boundary: 1, kind: 0.4 },
  { p: 0, enable: 1, kind: 0.3 },
  { p: 0.1, kind: 1, boundary: 0.3 },
  { p: 0.2, enable: 1, kind: 0.3 },
  { p: 0.25, kind: 1, boundary: 1, enable: 1 },
  { p: 0.6, kind: 1, boundary: 1, enable: 1 },
  // 지연 씨·하윤이에게 거의 다 답장하는 성향
  { p: 0.1, kind: 1, enable: 1, boundary: 0.3, reply: 0.95 },
  { p: 0.3, kind: 1, enable: 1, boundary: 1, reply: 0.95 },
];

function explore(runsPerStyle = 4000) {
  const rand = mulberry32(20261210);
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const reached = new Set();
  const endings = new Set();

  for (const w of STYLES) {
    for (let i = 0; i < runsPerStyle; i++) {
      let id = "start", stats = INITIAL_STATS, flags = [];
      const visited = new Set();
      const delivered = [];
      for (;;) {
        reached.add(id);
        visited.add(id);
        const e = story[id];
        if (e.endingCheck) { endings.add(e.ending ?? getEnding(stats, flags).id); break; }

        // 지연 씨·하윤이의 메시지: 성향에 따라 답장하거나(아무 답장이나) 읽씹한다
        let inbox = arrivingTexts({ eventId: id, line: Infinity, stats, flags, visited, delivered });
        while (inbox.length) {
          const t = inbox.shift();
          delivered.push(t.id);
          if (!t.replies.length || rand() >= (w.reply ?? 0.5)) continue;
          const reply = pick(t.replies);
          ({ stats, flags } = replyEffect(stats, flags, t, reply));
          const answer = answerOf(reply);
          if (answer?.id) inbox.push(answer);
          inbox = [...inbox, ...arrivingTexts({ eventId: id, line: Infinity, stats, flags, visited, delivered: [...delivered, ...inbox.map((x) => x.id)] })];
        }

        const byKind = {};
        for (const c of e.choices) (byKind[kindOf(c)] ??= []).push(c);
        const kinds = byKind.hurt && rand() < w.p ? ["hurt"] : Object.keys(byKind).filter((k) => k !== "hurt");
        const weights = kinds.map((k) => w[k] ?? 0.05);
        let r = rand() * weights.reduce((a, b) => a + b, 0);
        let k = 0;
        while (k < kinds.length - 1 && r > weights[k]) { r -= weights[k]; k++; }
        let c = pick(byKind[kinds[k]] ?? e.choices);
        // 사진 선택지면 고를 수 있는 사진 결과 중 하나
        if (c.photo) c = pick(Object.values(c.photo));

        stats = applyChoice(stats, c);
        flags = applyFlag(flags, c);
        id = routeTo(story, c.next, stats, flags);
      }
    }
  }
  return { reached, endings };
}

test("start 에서 모든 사건에 도달할 수 있고, 모든 엔딩을 볼 수 있다", () => {
  const { reached, endings } = explore();
  assert.deepEqual(Object.keys(story).filter((id) => !reached.has(id)), [], "도달 불가능한 사건");
  // 「납치중독」은 선택이 아니라 달성 기록으로 열리므로 제외한다
  const missing = ENDINGS.map((e) => e.id).filter((id) => id !== "addicted" && !endings.has(id));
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
