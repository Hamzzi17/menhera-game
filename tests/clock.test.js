import test from "node:test";
import assert from "node:assert/strict";
import { parseClock, addMinutes, formatTime, stamp } from "../src/lib/clock.js";

test("parseClock", () => {
  assert.deepEqual(parseClock({ clock: "12월 5일 금요일|15:10" }), { date: "12월 5일 금요일", time: "15:10" });
  assert.deepEqual(parseClock({}), { date: "", time: "" });
});

test("addMinutes: 자정을 넘기면 다음 날 0시로", () => {
  assert.equal(addMinutes("18:59", 1), "19:00");
  assert.equal(addMinutes("23:59", 2), "00:01");
});

test("formatTime: 오전/오후 12시간제", () => {
  assert.equal(formatTime("00:05"), "오전 12:05");
  assert.equal(formatTime("12:00"), "오후 12:00");
  assert.equal(formatTime("18:05"), "오후 6:05");
  assert.equal(formatTime(undefined), "");
});

const clock = { date: "D1", time: "10:00" };

test("stamp: 같은 사람이 이어서 보내면 같은 시각, 말하는 사람이 바뀌면 +1분", () => {
  const out = stamp(
    [{ who: "soyul", text: "a" }, { who: "soyul", text: "b" }, { who: "me", text: "c" }, { who: "soyul", text: "d" }],
    [], clock,
  );
  assert.deepEqual(out.map((m) => m.time), ["10:00", "10:00", "10:01", "10:02"]);
  assert.ok(out.every((m) => m.date === "D1"));
});

test("stamp: 오늘 이미 온 대화가 있으면 그 시각부터 이어 간다", () => {
  const prev = [{ who: "soyul", text: "x", date: "D1", time: "10:30" }];
  const out = stamp([{ who: "me", text: "y" }], prev, clock);
  assert.equal(out[0].time, "10:31");
});

test("stamp: 앞선 시각에 온 메시지(폭주 등)에 답하면 사건 시각에 보낸 것으로 친다", () => {
  const clock = { date: "D", time: "15:10" };
  const out = stamp([
    { who: "soyul", text: "a", time: "14:45" },
    { who: "soyul", text: "b", time: "15:07" },
    { who: "me", text: "c" },
  ], [], clock);
  assert.deepEqual(out.map((m) => m.time), ["14:45", "15:07", "15:10"]);
});

test("stamp: 다른 날짜의 대화는 무시하고, 직접 지정한 시각이 우선", () => {
  const prev = [{ who: "soyul", text: "x", date: "D0", time: "23:00" }];
  const out = stamp([{ who: "soyul", text: "y", time: "10:20" }], prev, clock);
  assert.equal(out[0].time, "10:20");
  assert.equal(stamp([{ who: "soyul", text: "z" }], prev, clock)[0].time, "10:00");
});
