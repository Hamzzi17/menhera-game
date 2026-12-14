import test from "node:test";
import assert from "node:assert/strict";
import { isSleepingHour } from "../src/lib/clock.js";
import { arrivingTexts } from "../src/lib/texts.js";

test("새벽 1시~6시대에는 자고 있다 (자정 무렵은 아직 깨어 있다)", () => {
  assert.equal(isSleepingHour("03:12"), true);
  assert.equal(isSleepingHour("00:10"), false);
  assert.equal(isSleepingHour("01:00"), true);
  assert.equal(isSleepingHour("06:59"), true);
  assert.equal(isSleepingHour("07:00"), false);
  assert.equal(isSleepingHour("09:00"), false);
  assert.equal(isSleepingHour("23:48"), false);
  assert.equal(isSleepingHour(""), false);
});

const base = { line: 9, stats: { suspicion: 50, jiyeon: 50 }, flags: [], visited: new Set(), delivered: [] };

test("지연 씨와 마주 앉은 화요일 야근 중에는 지연 씨 카톡이 오지 않는다", () => {
  const ids = arrivingTexts({ ...base, eventId: "overtime_event" }).filter((t) => t.who === "jiyeon").map((t) => t.id);
  assert.deepEqual(ids, []);
});

test("소율이가 지연 씨에게 DM 한 일은 다음 날 저녁에 온다", () => {
  assert.ok(arrivingTexts({ ...base, eventId: "photo_event" }).some((t) => t.id === "j6"));
  // 지연 씨가 고백한 직후 회사 앞에서 헤어지는 장면에는 오지 않는다
  assert.ok(!arrivingTexts({ ...base, eventId: "breakup_event" }).some((t) => t.id === "j6"));
});
