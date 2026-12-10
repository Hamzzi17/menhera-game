import test from "node:test";
import assert from "node:assert/strict";
import { TITLES, titlesOf, newTitleAt, newSpecialTitles } from "../src/data/titles.js";
import { ENDINGS } from "../src/data/endings.js";

test("칭호: 모든 엔딩에 칭호가 있다", () => {
  for (const e of ENDINGS) assert.ok(TITLES[e.id]?.length, e.id);
});

test("칭호: 횟수가 쌓인 만큼 받고, 딱 그 횟수일 때만 '새 칭호'", () => {
  assert.deepEqual(titlesOf("kidnap", 2), []);
  assert.deepEqual(titlesOf("kidnap", 3), ["또 그 방이다"]);
  assert.deepEqual(titlesOf("kidnap", 12), ["또 그 방이다", "그 방의 단골"]);
  assert.equal(newTitleAt("kidnap", 10), "그 방의 단골");
  assert.equal(newTitleAt("kidnap", 11), null);
});

test("히든 엔딩은 수치로는 나오지 않는다 (forced)", () => {
  assert.equal(ENDINGS.find((e) => e.id === "addicted")?.forced, true);
});

test("칭호 이름은 엔딩 이름과 겹치지 않는다", () => {
  const all = [...Object.values(TITLES).flat().map(([, n]) => n)];
  for (const e of ENDINGS) for (const n of all) assert.ok(!e.title.endsWith(": " + n), n);
});

test("특별 칭호: 선택 6번 만에 납치되면 「최단 시간 납치」 (한 번만 받는다)", () => {
  assert.deepEqual(newSpecialTitles("kidnap", { choices: 6 }), ["최단 시간 납치"]);
  assert.deepEqual(newSpecialTitles("kidnap", { choices: 7 }), []);
  assert.deepEqual(newSpecialTitles("addicted", { choices: 6 }), ["최단 시간 납치"]);
  assert.deepEqual(newSpecialTitles("true", { choices: 6 }), []);
  assert.deepEqual(newSpecialTitles("kidnap", { choices: 6 }, { "최단 시간 납치": "2026-12-10" }), []);
  assert.deepEqual(titlesOf("kidnap", 1, { "최단 시간 납치": "2026-12-10" }), ["최단 시간 납치"]);
});

import { nextEndingHint } from "../src/data/endings.js";
test("다음 엔딩 힌트: 못 본 일반 엔딩 먼저, 다 보면 히든, 전부 보면 없음", () => {
  const one = nextEndingHint({}, "kidnap", () => 0);
  assert.equal(one.hidden, false);
  const normalAll = Object.fromEntries(ENDINGS.filter((e) => !e.hidden).map((e) => [e.id, { count: 1 }]));
  assert.equal(nextEndingHint(normalAll, "kidnap", () => 0).hidden, true);
  const all = Object.fromEntries(ENDINGS.map((e) => [e.id, { count: 1 }]));
  assert.equal(nextEndingHint(all, "kidnap"), null);
  for (let i = 0; i < 20; i++) assert.notEqual(nextEndingHint({}, "kidnap", () => i / 20)?.hint, ENDINGS.find((e) => e.id === "kidnap").hint);
});

test("특별 칭호: 히든까지 모든 엔딩을 모으면 「엔딩 수집가」", () => {
  const all = Object.fromEntries(ENDINGS.map((e) => [e.id, { count: 1 }]));
  const { addicted, ...missingOne } = all;
  assert.ok(addicted);
  assert.ok(newSpecialTitles("true", { choices: 30, seen: all }).includes("엔딩 수집가"));
  assert.ok(!newSpecialTitles("true", { choices: 30, seen: missingOne }).includes("엔딩 수집가"));
  assert.ok(!newSpecialTitles("true", { choices: 30, seen: all }, { "엔딩 수집가": "x" }).includes("엔딩 수집가"));
  assert.ok(!titlesOf("true", 1, { "엔딩 수집가": "x" }).includes("엔딩 수집가"));
});

import { titleDesc } from "../src/data/titles.js";
test("「엔딩 수집가」 설명은 '미연시의 신!'으로 시작한다", () => {
  assert.ok(titleDesc("엔딩 수집가").startsWith("미연시의 신!"));
  assert.equal(titleDesc("그 방의 단골"), null);
});
