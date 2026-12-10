import test from "node:test";
import assert from "node:assert/strict";
import { TITLES, titlesOf, newTitleAt } from "../src/data/titles.js";
import { ENDINGS } from "../src/data/endings.js";

test("칭호: 모든 엔딩에 칭호가 있다", () => {
  for (const e of ENDINGS) assert.ok(TITLES[e.id]?.length, e.id);
});

test("칭호: 횟수가 쌓인 만큼 받고, 딱 그 횟수일 때만 '새 칭호'", () => {
  assert.deepEqual(titlesOf("kidnap", 2), []);
  assert.deepEqual(titlesOf("kidnap", 3), ["또 그 방이다"]);
  assert.deepEqual(titlesOf("kidnap", 12), ["또 그 방이다", "납치중독"]);
  assert.equal(newTitleAt("kidnap", 10), "납치중독");
  assert.equal(newTitleAt("kidnap", 11), null);
});

test("히든 엔딩은 수치로는 나오지 않는다 (forced)", () => {
  assert.equal(ENDINGS.find((e) => e.id === "addicted")?.forced, true);
});
