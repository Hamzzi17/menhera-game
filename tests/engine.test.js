import test from "node:test";
import assert from "node:assert/strict";
import {
  INITIAL_STATS, clamp, applyChoice, applyFlag, matches, resolveNext,
  lineText, getLines, expressionAt, reactionExpression, shownChanged, strikes, declineCallStats, choiceMood,
} from "../src/lib/engine.js";

test("choiceMood: 선택 수치로 소율의 마음을 정한다 (AI 대사가 수치와 어긋나지 않도록)", () => {
  // 영화관: 손을 잡고 "끝나고 다 얘기해 줄게" (불안 -5) → 안심
  assert.equal(choiceMood({ affection: 5, obsession: 0, anxiety: -5 }), "reassured");
  assert.equal(choiceMood({ affection: 2, obsession: -10, anxiety: -3 }), "boundary");
  assert.equal(choiceMood({ affection: 0, obsession: -15, anxiety: 5 }), "mild");
  assert.equal(choiceMood({ affection: -15, obsession: 5, anxiety: 20, strike: true }), "hurt");
});

test("clamp: 0~100 범위로 자른다", () => {
  assert.equal(clamp(-5), 0);
  assert.equal(clamp(130), 100);
  assert.equal(clamp(42), 42);
});

test("applyChoice: 수치를 더하되 0~100을 넘지 않는다", () => {
  const next = applyChoice({ affection: 95, obsession: 5, anxiety: 50 }, { affection: 10, obsession: -10, anxiety: 3 });
  assert.deepEqual(next, { affection: 100, obsession: 0, anxiety: 53 });
});

test("applyFlag: flag 는 한 번만 기록한다", () => {
  assert.deepEqual(applyFlag([], { flag: "promise" }), ["promise"]);
  assert.deepEqual(applyFlag(["promise"], { flag: "promise" }), ["promise"]);
  assert.deepEqual(applyFlag(["a"], {}), ["a"]);
});

test("matches: Gte / Lte / hasFlags 를 모두 만족해야 true", () => {
  const stats = { affection: 80, obsession: 40, anxiety: 30 };
  assert.ok(matches({ affectionGte: 80, anxietyLte: 30 }, stats));
  assert.ok(!matches({ affectionGte: 81 }, stats));
  assert.ok(matches({ hasFlags: ["a"] }, stats, ["a", "b"]));
  assert.ok(!matches({ hasFlags: ["a", "c"] }, stats, ["a"]));
  assert.ok(matches({ lacksFlags: ["sick"] }, stats, ["a"]));
  assert.ok(!matches({ lacksFlags: ["sick"] }, stats, ["sick"]));
  assert.ok(matches({}, stats)); // 조건이 없으면 항상 true (기본 엔딩용)
});

test("resolveNext: 문자열은 그대로, 분기는 조건에 맞는 곳으로", () => {
  assert.equal(resolveNext("cafe", INITIAL_STATS), "cafe");
  const next = { branches: [{ if: { obsessionGte: 70 }, to: "high" }], default: "low" };
  assert.equal(resolveNext(next, { ...INITIAL_STATS, obsession: 70 }), "high");
  assert.equal(resolveNext(next, { ...INITIAL_STATS, obsession: 69 }), "low");
});

test("lineText: 집착도에 따라 변형 대사를 쓴다 (경계값 70, 90)", () => {
  const line = { t: "기본", mid: "중간", high: "높음" };
  assert.equal(lineText(line, { obsession: 69 }), "기본");
  assert.equal(lineText(line, { obsession: 70 }), "중간");
  assert.equal(lineText(line, { obsession: 90 }), "높음");
  assert.equal(lineText({ t: "기본" }, { obsession: 99 }), "기본"); // 변형이 없으면 기본
});

test("getLines: if 조건이 맞는 줄만 남긴다", () => {
  const event = { lines: [{ t: "a" }, { t: "b", if: { hasFlags: ["x"] } }] };
  assert.equal(getLines(event, INITIAL_STATS, []).length, 1);
  assert.equal(getLines(event, INITIAL_STATS, ["x"]).length, 2);
});

test("expressionAt: 나레이션 줄은 직전 표정을 유지한다", () => {
  const lines = [{ e: "sad" }, {}, {}];
  assert.equal(expressionAt(lines, 2), "sad");
  assert.equal(expressionAt([{}], 0), "normal");
});

test("reactionExpression", () => {
  assert.equal(reactionExpression({ affection: 10 }, { anxiety: 0 }), "happy");
  assert.equal(reactionExpression({ affection: -15 }, { anxiety: 60 }), "cry");
  assert.equal(reactionExpression({ affection: -15 }, { anxiety: 10 }), "angry");
  assert.equal(reactionExpression({ affection: 0 }, { anxiety: 10 }), "normal");
  // 다정한 선택(호감 +3 이상)은 불안이 높아도 기뻐한다
  assert.equal(reactionExpression({ affection: 5 }, { anxiety: 70 }), "happy");
  assert.equal(reactionExpression({ affection: 3 }, { anxiety: 0 }), "happy");
  // 선 긋기·해명(호감 +1~2)은 평소 표정
  assert.equal(reactionExpression({ affection: 2 }, { anxiety: 70 }), "normal");
  assert.equal(reactionExpression({ affection: 0 }, { anxiety: 70 }), "sad");
});

test("화면 게이지(집착·불안)가 바뀌었을 때만 보여 준다 (호감도만 바뀌면 숨김)", () => {
  const base = { affection: 30, obsession: 30, anxiety: 20 };
  assert.equal(shownChanged(base, { ...base, affection: 40 }), false);
  assert.equal(shownChanged(base, { ...base, obsession: 40 }), true);
  assert.equal(shownChanged(base, { ...base, anxiety: 10 }), true);
});

test("서운한 선택(strike)은 할 때마다 strike1, strike2… 로 쌓인다", () => {
  let flags = applyFlag([], { strike: true });
  flags = applyFlag(flags, { text: "보통 선택" });
  flags = applyFlag(flags, { strike: true, flag: "sick" });
  assert.deepEqual(flags, ["strike1", "sick", "strike2"]);
  assert.equal(strikes(flags), 2);
});

test("전화 거절: 집착·불안이 피보나치 수열(+2, +3, +5, +8, +13)로 오르고 +13 에서 멈춘다", () => {
  const base = { affection: 50, obsession: 30, anxiety: 20 };
  assert.deepEqual(declineCallStats(base, 1), { affection: 45, obsession: 32, anxiety: 22 });
  assert.deepEqual(declineCallStats(base, 2), { affection: 48, obsession: 33, anxiety: 23 });
  const rises = [1, 2, 3, 4, 5, 6, 7, 20].map((n) => declineCallStats(base, n).obsession - base.obsession);
  assert.deepEqual(rises, [2, 3, 5, 8, 13, 13, 13, 13]);
  assert.equal(declineCallStats({ affection: 0, obsession: 99, anxiety: 99 }, 3).obsession, 100);
});
