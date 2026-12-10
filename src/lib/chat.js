// 카톡(메시지) 대화 데이터를 만드는 순수 함수들

import { lineText } from "./engine.js";
import { stamp } from "./clock.js";

// 게임 시작 시점: 12월 4일 목요일 저녁 6시 20분. 폰에는 이미 메시지가 와 있다.
const START_DATE = "12월 4일 목요일";

export const initialThreads = () => ({
  soyul: [
    { who: "soyul", text: "오빠아", time: "18:05", date: START_DATE },
    { who: "soyul", text: "오빠... 15분 동안 내 카톡 안 읽네...? 잘 살아...", time: "18:20", date: START_DATE },
  ],
  jiyeon: [
    { who: "jiyeon", text: "어제 회식 사진 공유드려요~ 수고하셨어요 😊", time: "09:12", date: START_DATE },
  ],
});


// 집착 폭주: 기본은 "오빠 어디야?"가 점점 길어지며 하나씩 올라온다.
// 대사에 storm: [...] 문구 목록이 있으면 그 문구들이 차례로 올라온다.
export const STORM_COUNTS = [1, 1, 2, 2, 3, 3, 4, 4, 5, 6];

// 문구는 글자만("오빠?") 또는 보낸 시각과 함께({ t: "오빠?", time: "14:45" }) 적을 수 있다
export const stormItems = (line) =>
  Array.isArray(line?.storm)
    ? line.storm.map((m) => (typeof m === "string" ? { who: "soyul", text: m } : { who: "soyul", text: m.t, time: m.time }))
    : STORM_COUNTS.map((n) => ({ who: "soyul", text: Array(n).fill("오빠 어디야?").join(" ") }));


// 대사 한 줄 → 카톡 말풍선들 (나레이션은 카톡에 넣지 않고 대사창에서 보여 준다)
// who: 대화 상대 (보통 소율이. 지연 씨와의 카톡 장면이면 "jiyeon")
export function itemsOf(line, stats, who = "soyul") {
  if (line.s === "나레이션") return [];
  if (line.fx === "storm") return stormItems(line);
  return [{ who, text: lineText(line, stats), ...(line.time ? { time: line.time } : {}) }];
}


// 지금 화면에 그릴 말풍선 목록과, "입력 중…" 효과를 줄 마지막 말풍선의 위치
// soyulThread: 대화 상대와의 지난 대화 (who 가 소율이가 아니면 그 사람과의 대화)
export function buildChatItems({ lines, lineNo, stats, storm, sending, reaction, soyulThread, clock, who = "soyul" }) {
  const live = [];

  lines.slice(0, lineNo + 1).forEach((line, i) => {
    if (line.fx === "storm" && i === lineNo && storm.on) {
      live.push(...stormItems(line).slice(0, storm.count));
    } else {
      live.push(...itemsOf(line, stats, who));
    }
  });

  const tail = [...live];
  if (sending) tail.push(typeof sending === "string" ? { who: "me", text: sending } : { who: "me", ...sending });
  if (reaction?.chat && !reaction.loading) tail.push({ who, text: reaction.text });

  // 날짜가 바뀌면 전날 대화는 보이지 않고, 오늘 대화부터 보인다
  const today = soyulThread.filter((m) => m.date === clock.date);
  const items = [...today, ...stamp(tail, soyulThread, clock)];

  // 방금 도착한 새 말풍선만 "입력 중…" 효과를 보여 준다 (이미 와 있던 메시지는 바로 보인다)
  const freshIndex = sending || tail.length === 0 ? -1 : items.length - 1;

  return { items, freshIndex };
}


// AI 반응을 요청할 때 보낼 "소율이 마지막으로 한 말"
export function lastSoyulText(lines, stats, soyulThread) {
  const line = [...lines].reverse().find((l) => l.s !== "나레이션");
  if (line) return lineText(line, stats);
  const msg = [...soyulThread].reverse().find((m) => m.who === "soyul");
  return msg ? msg.text : "";
}
