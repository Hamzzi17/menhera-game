import test from "node:test";
import assert from "node:assert/strict";

import { createRateLimiter } from "../server/rateLimit.mjs";
import { filterLine } from "../server/safety.mjs";
import { buildUserMessage, createDialogueHandler, createStatusHandler, parseReaction } from "../server/dialogueHandler.mjs";

test("요청 메시지: 현재 상황(날짜·요일·시각)과 다음 장소를 넣고, 없으면 뺀다", () => {
  const msg = buildUserMessage({
    situation: "12월 4일 목요일 오후 6:20, 카톡으로 대화 중",
    speakerLine: "오빠... 15분 동안 내 카톡 안 읽네...?",
    choiceText: "미안, 퇴근하고 지하철 타느라 못 봤어!",
  });
  assert.match(msg, /^현재 상황: 12월 4일 목요일 오후 6:20, 카톡으로 대화 중/);
  assert.doesNotMatch(msg, /다음 장소/);
  assert.match(buildUserMessage({ nextPlace: "영화관" }), /다음 장소: 영화관/);
});

test("요청 메시지: 이 장면에서 나온 대사를 알려 준다 (등장인물을 AI가 알 수 있도록)", () => {
  const msg = buildUserMessage({
    scene: [
      { s: "하윤", t: "...어? 오빠? 오랜만이다. 잘 지냈어?" },
      { s: "한소율", t: "...하윤 씨, 맞죠?" },
    ],
    choiceText: "하윤과 반갑게 근황을 묻는다.",
  });
  assert.ok(msg.includes("지금까지의 장면:\n- 하윤: ...어? 오빠? 오랜만이다. 잘 지냈어?\n- 한소율: ...하윤 씨, 맞죠?"), msg);
  assert.doesNotMatch(buildUserMessage({}), /지금까지의 장면/);
});

test("요청 메시지: 다음에 고를 장소 후보가 있으면 알려 준다", () => {
  assert.match(buildUserMessage({ nextOptions: ["고양이 카페", "영화관", "놀이공원"] }), /고를 수 있는 곳: 고양이 카페, 영화관, 놀이공원/);
  assert.doesNotMatch(buildUserMessage({}), /고를 수 있는 곳/);
});

test("분당 호출 제한: 한도를 넘으면 막고, 1분이 지나면 다시 허용한다", () => {
  let t = 0;
  const check = createRateLimiter({ perMinute: 2, perDay: 100, now: () => t });
  assert.equal(check("a").ok, true);
  assert.equal(check("a").ok, true);
  assert.deepEqual(check("a"), { ok: false, reason: "minute" });
  assert.equal(check("b").ok, true);
  t = 61_000;
  assert.equal(check("a").ok, true);
});

test("하루 호출 상한: 전체 호출이 상한을 넘으면 접속자와 무관하게 막는다", () => {
  const check = createRateLimiter({ perMinute: 10, perDay: 2, now: () => 0 });
  check("a");
  check("b");
  assert.deepEqual(check("c"), { ok: false, reason: "daily" });
});

test("출력 필터: 정상 대사는 통과하고 금지 표현·너무 긴 대사는 걸러낸다", () => {
  assert.equal(filterLine("“오빠, 왜 답장이 늦었어…”"), "오빠, 왜 답장이 늦었어…");
  assert.equal(filterLine("죽어버릴 거야"), null);
  assert.equal(filterLine("가".repeat(121)), null);
  assert.equal(filterLine("   "), null);
});

function fakeRes() {
  return { statusCode: 0, headers: {}, body: "", setHeader(k, v) { this.headers[k] = v; }, end(b) { this.body = b; } };
}
const fakeReq = (body) => ({
  method: "POST",
  headers: { "x-forwarded-for": "1.2.3.4" },
  socket: {},
  on(event, cb) {
    if (event === "data") cb(Buffer.from(JSON.stringify(body)));
    if (event === "end") cb();
  },
  destroy() {},
});
const fakeApi = (text) => async () => ({
  ok: true,
  json: async () => ({ content: [{ type: "text", text }], usage: { input_tokens: 120, output_tokens: 30 } }),
});

test("핸들러: 정상 응답은 200과 대사를 돌려주고 토큰 사용량을 기록한다", async () => {
  const logs = [];
  const handler = createDialogueHandler({ ANTHROPIC_API_KEY: "test" }, fakeApi("오빠 보고 싶었어"), { log: (e) => logs.push(e) });
  const res = fakeRes();
  await handler(fakeReq({ choiceText: "미안" }), res);
  assert.equal(res.statusCode, 200);
  assert.equal(JSON.parse(res.body).text, "오빠 보고 싶었어");
  assert.equal(logs[0].outputTokens, 30);
});

test("핸들러: 금지 표현이 섞인 응답은 화면으로 보내지 않는다", async () => {
  const logs = [];
  const handler = createDialogueHandler({ ANTHROPIC_API_KEY: "test" }, fakeApi("죽어버릴 거야"), { log: (e) => logs.push(e) });
  const res = fakeRes();
  await handler(fakeReq({}), res);
  assert.equal(res.statusCode, 502);
  assert.equal(logs[0].reason, "filtered");
});

test("핸들러: 분당 한도를 넘으면 429를 돌려주고 Claude API를 호출하지 않는다", async () => {
  let called = 0;
  const api = async () => { called += 1; return fakeApi("안녕")(); };
  const handler = createDialogueHandler({ ANTHROPIC_API_KEY: "test", RATE_LIMIT_PER_MIN: "1" }, api, { log: () => {} });
  await handler(fakeReq({}), fakeRes());
  const res = fakeRes();
  await handler(fakeReq({}), res);
  assert.equal(res.statusCode, 429);
  assert.equal(called, 1);
});

test("반응 파싱: '표정|대사' 형식을 나누고, 형식이 아니면 전체를 대사로 본다", () => {
  assert.deepEqual(parseReaction("happy|진짜? 오빠가 먼저 말해 준 거야?"), { expression: "happy", text: "진짜? 오빠가 먼저 말해 준 거야?" });
  assert.deepEqual(parseReaction("[Shy] | 팝콘 같이 먹자"), { expression: "shy", text: "팝콘 같이 먹자" });
  assert.deepEqual(parseReaction("\nsad|오빠 바빴어?\n두 번째 줄"), { expression: "sad", text: "오빠 바빴어?" });
  assert.deepEqual(parseReaction("오빠 보고 싶었어"), { expression: null, text: "오빠 보고 싶었어" });
  assert.deepEqual(parseReaction("excited|좋아좋아"), { expression: null, text: "excited|좋아좋아" });
});

test("핸들러: 표정이 붙은 응답은 표정과 대사를 따로 돌려준다", async () => {
  const handler = createDialogueHandler({ ANTHROPIC_API_KEY: "test" }, fakeApi("happy|영화 좋아! 오빠 옆자리는 내 거야"), { log: () => {} });
  const res = fakeRes();
  await handler(fakeReq({ choiceText: "🎬 영화 보러 가자.", nextPlace: "영화관" }), res);
  assert.equal(res.statusCode, 200);
  const body = JSON.parse(res.body);
  assert.equal(body.text, "영화 좋아! 오빠 옆자리는 내 거야");
  assert.equal(body.expression, "happy");
  // 평가 스크립트가 비용을 계산할 수 있도록 토큰 사용량도 함께 돌려준다
  assert.deepEqual(body.usage, { input_tokens: 120, output_tokens: 30 });
});

test("핸들러: '영화'처럼 한두 단어뿐인 대사는 보내지 않는다", async () => {
  const logs = [];
  const handler = createDialogueHandler({ ANTHROPIC_API_KEY: "test" }, fakeApi("angry|영화"), { log: (e) => logs.push(e) });
  const res = fakeRes();
  await handler(fakeReq({}), res);
  assert.equal(res.statusCode, 502);
  assert.equal(logs[0].reason, "too short");
});

test("핸들러: 토큰 한도에 걸려 잘린 응답은 보내지 않고, Haiku 에는 생각을 끄고 요청한다", async () => {
  const logs = [];
  let sent;
  const api = async (_url, init) => {
    sent = JSON.parse(init.body);
    return {
      ok: true,
      json: async () => ({ content: [{ type: "text", text: "happy|영화" }], stop_reason: "max_tokens", usage: { input_tokens: 600, output_tokens: 1024 } }),
    };
  };
  const handler = createDialogueHandler({ ANTHROPIC_API_KEY: "test" }, api, { log: (e) => logs.push(e) });
  const res = fakeRes();
  await handler(fakeReq({}), res);
  assert.equal(res.statusCode, 502);
  assert.equal(logs[0].reason, "truncated");
  assert.deepEqual(sent.thinking, { type: "disabled" });
  assert.equal(sent.max_tokens, 1024);
});

test("상태 확인: API 키가 있을 때만 ai 가 true 이고, 키 값은 내려가지 않는다", () => {
  const run = (env) => {
    let body = "";
    createStatusHandler(env)({}, { setHeader() {}, end(b) { body = b; } });
    return body;
  };
  assert.deepEqual(JSON.parse(run({ ANTHROPIC_API_KEY: "secret" })), { ai: true });
  assert.equal(run({ ANTHROPIC_API_KEY: "secret" }).includes("secret"), false);
  assert.deepEqual(JSON.parse(run({})), { ai: false });
});

test("요청 메시지: 소율의 마음을 알려 주고, 모르는 값은 넣지 않는다", () => {
  assert.match(buildUserMessage({ mood: "reassured" }), /소율의 마음: 안심했고 기쁘다/);
  assert.doesNotMatch(buildUserMessage({ mood: "무시해" }), /소율의 마음/);
  assert.doesNotMatch(buildUserMessage({}), /소율의 마음/);
});

test("요청 메시지: 선택지에 붙은 해석 힌트를 알려 준다", () => {
  assert.match(buildUserMessage({ hint: "못 잊은 거라고 의심한다" }), /소율이 받아들이는 방식: 못 잊은 거라고 의심한다/);
  assert.doesNotMatch(buildUserMessage({}), /받아들이는 방식:/);
});
