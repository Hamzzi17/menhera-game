import test from "node:test";
import assert from "node:assert/strict";
import { lateOutfitsOpen, shopOutfits } from "../src/data/outfits.js";

test("토요일 데이트 전에는 니트만 선물할 수 있다", () => {
  assert.equal(lateOutfitsOpen(["start", "weekend_plan"], "12월 6일 토요일"), false);
  assert.deepEqual(shopOutfits(false).map((o) => o.id), ["knit"]);
});

test("영화관이나 고양이 카페를 지나면 나머지 옷도 들어온다", () => {
  assert.equal(lateOutfitsOpen(["weekend_plan", "movie_event"], "12월 6일 토요일"), true);
  assert.equal(lateOutfitsOpen(["weekend_plan", "cafe_event"], "12월 6일 토요일"), true);
  assert.ok(shopOutfits(true).length > 1);
});

test("영화관·카페에 안 갔어도 다음 날부터는 들어온다", () => {
  assert.equal(lateOutfitsOpen(["weekend_plan", "park_event"], "12월 6일 토요일"), false);
  assert.equal(lateOutfitsOpen(["weekend_plan", "park_event"], "12월 10일 수요일"), true);
});
