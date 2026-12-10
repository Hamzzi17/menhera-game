import test from "node:test";
import assert from "node:assert/strict";
import story from "../src/data/story.js";
import { CONTACTS } from "../src/data/contacts.js";
import { TEXTS, textById } from "../src/data/texts.js";
import { INITIAL_STATS, applyChoice, routeTo } from "../src/lib/engine.js";
import { REPLIED, answerOf, arrivingTexts, bubblesOf, pendingText, replyEffect } from "../src/lib/texts.js";

test("메시지: 보낸 사람·도착 사건·이어지는 메시지가 모두 있다", () => {
  const ids = new Set();
  for (const t of TEXTS) {
    assert.ok(!ids.has(t.id), `${t.id}: id 중복`);
    ids.add(t.id);
    assert.ok(CONTACTS[t.who], `${t.id}: 연락처에 없는 사람 ${t.who}`);
    for (const at of t.at == null ? [] : [t.at].flat()) assert.ok(story[at], `${t.id}: 없는 사건 ${at}`);
    if (t.seen) assert.ok(story[t.seen], `${t.id}: 없는 사건 ${t.seen}`);
    for (const r of t.replies) {
      assert.ok(r.text, `${t.id}: 빈 답장`);
      if (r.answer && typeof r.answer !== "string") assert.ok(textById(r.answer.text), `${t.id}: 없는 메시지 ${r.answer.text}`);
    }
  }
});

test("메시지는 정해진 사건·대사에 한 번만 도착한다", () => {
  const base = { stats: INITIAL_STATS, flags: [], visited: new Set(["start"]) };
  assert.deepEqual(arrivingTexts({ ...base, eventId: "pen_event", line: 0, delivered: [] }).map((t) => t.id), ["j1"]);
  assert.deepEqual(arrivingTexts({ ...base, eventId: "pen_event", line: 0, delivered: ["j1"] }), []);
  // 영화관 알림은 세 번째 대사에서
  assert.deepEqual(arrivingTexts({ ...base, eventId: "movie_event", line: 1, delivered: [] }), []);
  assert.deepEqual(arrivingTexts({ ...base, eventId: "movie_event", line: 3, delivered: [] }).map((t) => t.id), ["j3"]);
  // 회사 앞에서 소율이를 만난 날에만 오는 메시지
  const atDateEnd = (visited) => arrivingTexts({ ...base, visited, eventId: "date_end", line: 0, delivered: [] }).map((t) => t.id);
  assert.ok(!atDateEnd(new Set()).includes("j4"));
  assert.ok(atDateEnd(new Set(["coworker_event"])).includes("j4"));
  // 선을 그은 뒤에는 오지 않는다
  assert.deepEqual(arrivingTexts({ ...base, flags: ["jiyeon_line"], eventId: "weekend_plan", line: 0, delivered: [] }), []);
});

test("답장: 숨은 수치와 flag 가 바뀌고, 답한 메시지는 다시 답할 수 없다", () => {
  const j1 = textById("j1");
  const thread = bubblesOf(j1, { time: "16:20", date: "d" });
  assert.equal(thread.at(-1).textId, "j1");
  assert.equal(pendingText(thread, []), j1);

  const { stats, flags } = replyEffect(INITIAL_STATS, [], j1, j1.replies[0]);
  assert.equal(stats.jiyeon, 15);
  assert.equal(stats.suspicion, 10);
  assert.equal(stats.affection, INITIAL_STATS.affection);
  assert.ok(flags.includes(REPLIED("j1")) && flags.includes("j_warm1"));
  assert.equal(pendingText(thread, flags), null);
  assert.equal(pendingText([...thread, { who: "me", text: "ㅋㅋ" }], []), null);

  // h2 에 다정하게 답하면, 답장할 수 있는 h3 가 이어서 온다
  assert.equal(answerOf(textById("h2").replies[0]).id, "h3");
  assert.deepEqual(answerOf(j1.replies[0]), { text: j1.replies[0].answer });
});

test("숨은 수치도 0~100 사이에 머문다", () => {
  const s = applyChoice({ ...INITIAL_STATS, jiyeon: 95 }, { affection: 0, obsession: 0, anxiety: 0, jiyeon: 20, suspicion: -5 });
  assert.equal(s.jiyeon, 100);
  assert.equal(s.suspicion, 0);
});

test("루트 갈림길: 끼어드는 사건(detour)은 조건이 맞을 때 한 번만", () => {
  const s = { ...INITIAL_STATS, jiyeon: 45 };
  assert.equal(routeTo(story, "photo_event", s, ["overtime"]), "overtime_event");
  assert.equal(routeTo(story, "photo_event", s, ["overtime", "j_seen"]), "photo_event");
  assert.equal(routeTo(story, "photo_event", { ...s, jiyeon: 30 }, ["overtime"]), "photo_event");

  assert.equal(routeTo(story, "weekend_plan", { ...INITIAL_STATS, suspicion: 10 }, []), "peek_event");
  assert.equal(routeTo(story, "weekend_plan", { ...INITIAL_STATS, suspicion: 10 }, ["peek"]), "weekend_plan");

  // 100일: 하윤이와의 통화가 먼저, 그다음 캡처 앨범
  const hot = { ...INITIAL_STATS, suspicion: 45 };
  assert.equal(routeTo(story, "anniversary_event", hot, ["hayoon_call"]), "hayoon_call_event");
  assert.equal(routeTo(story, "anniversary_event", hot, ["hayoon_call", "h_called"]), "album_event");
  assert.equal(routeTo(story, "anniversary_event", hot, ["h_called", "album"]), "anniversary_event");
});

test("지연 루트에서 헤어지자고 하면: 집착이 높으면 히든 「약속해」, 많이 들켰으면 「전사 공지」, 아니면 「사내 연애」", () => {
  const choice = story.breakup_event.choices[1];
  assert.equal(routeTo(story, choice.next, { ...INITIAL_STATS, obsession: 75 }, []), "sos_event");
  assert.equal(routeTo(story, choice.next, { ...INITIAL_STATS, suspicion: 60 }, []), "allhands_event");
  assert.equal(routeTo(story, choice.next, INITIAL_STATS, []), "office_event");
});
