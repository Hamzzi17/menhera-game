import test from "node:test";
import assert from "node:assert/strict";
import { INITIAL_STATS } from "../src/lib/engine.js";
import { initialThreads, itemsOf, stormItems, STORM_COUNTS, buildChatItems, lastSoyulText } from "../src/lib/chat.js";

test("시작 시점에 소율이 메시지가 이미 두 개 와 있다 (18:05, 18:20)", () => {
  const t = initialThreads();
  assert.deepEqual(t.soyul.map((m) => m.time), ["18:05", "18:20"]);
});

test("itemsOf: 나레이션은 카톡에 넣지 않는다", () => {
  assert.deepEqual(itemsOf({ s: "나레이션", t: "지문" }, INITIAL_STATS), []);
  assert.equal(itemsOf({ s: "한소율", t: "안녕" }, INITIAL_STATS)[0].text, "안녕");
});

test("폭주: 기본은 메시지가 점점 길어진다", () => {
  const items = stormItems();
  assert.equal(items.length, STORM_COUNTS.length);
  assert.ok(items[items.length - 1].text.length > items[0].text.length);
});

test("폭주: 대사에 storm 문구가 있으면 그 문구들이 차례로 올라온다", () => {
  const items = stormItems({ fx: "storm", storm: ["오빠 뭐해?", "오빠 자?", "나 싫어진 거 아니지...?"] });
  assert.deepEqual(items.map((m) => m.text), ["오빠 뭐해?", "오빠 자?", "나 싫어진 거 아니지...?"]);
});

const clock = { date: "12월 5일 금요일", time: "15:10" };
const base = { stats: INITIAL_STATS, sending: null, reaction: null, clock, storm: { on: false, count: 0 } };

test("buildChatItems: 전날 대화는 숨기고 오늘 대화만 보인다", () => {
  const soyulThread = [
    { who: "soyul", text: "어제", date: "12월 4일 목요일", time: "18:20" },
    { who: "soyul", text: "오늘", date: clock.date, time: "09:00" },
  ];
  const { items } = buildChatItems({ ...base, lines: [], lineNo: 0, soyulThread });
  assert.deepEqual(items.map((m) => m.text), ["오늘"]);
});

test("buildChatItems: 새 말풍선이 있을 때만 마지막 말풍선에 '입력 중' 효과", () => {
  const lines = [{ s: "한소율", t: "새 메시지" }];
  const a = buildChatItems({ ...base, lines, lineNo: 0, soyulThread: [] });
  assert.equal(a.freshIndex, a.items.length - 1);
  const b = buildChatItems({ ...base, lines: [], lineNo: 0, soyulThread: [] });
  assert.equal(b.freshIndex, -1);
  const c = buildChatItems({ ...base, lines, lineNo: 0, soyulThread: [], sending: "답장" });
  assert.equal(c.freshIndex, -1);
  assert.equal(c.items[c.items.length - 1].who, "me");
});

test("buildChatItems: 폭주 중에는 count 개까지만 보인다", () => {
  const lines = [{ s: "한소율", t: "x", fx: "storm" }];
  const { items } = buildChatItems({ ...base, lines, lineNo: 0, soyulThread: [], storm: { on: true, count: 3 } });
  assert.equal(items.length, 3);
});

test("lastSoyulText: 대사가 없으면 마지막 소율 메시지", () => {
  assert.equal(lastSoyulText([{ s: "나레이션", t: "지문" }], INITIAL_STATS, [{ who: "soyul", text: "문자" }]), "문자");
  assert.equal(lastSoyulText([{ s: "한소율", t: "대사" }], INITIAL_STATS, []), "대사");
});
