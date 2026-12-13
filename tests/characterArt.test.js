import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { CHARACTER_ART, SOYUL_BASE_ART, outfitArt } from "../src/data/characterArt.js";
import { OUTFITS } from "../src/data/outfits.js";

const root = fileURLToPath(new URL("../public", import.meta.url));
const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

test("그림 목록이 public/characters 폴더와 같다", () => {
  const files = walk(join(root, "characters"))
    .filter((p) => p.endsWith(".webp"))
    .map((p) => p.slice(root.length).replaceAll("\\", "/"))
    .sort();
  assert.deepEqual([...CHARACTER_ART].sort(), files);
});

test("미리 불러올 그림: 소율이 기본 그림과, 선물할 수 있는 옷마다 입은 그림", () => {
  assert.ok(SOYUL_BASE_ART.includes("/characters/default.webp"));
  assert.ok(SOYUL_BASE_ART.every((p) => !p.includes("jiyeon") && !p.includes("hayoon") && !p.includes("/outfits/")));
  for (const o of OUTFITS.filter((x) => x.ready && x.wornArt !== false)) {
    assert.ok(outfitArt(o.id).includes(`/characters/outfits/${o.id}/default.webp`), o.id);
  }
});
