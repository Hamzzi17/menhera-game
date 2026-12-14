// 사건의 날짜·시각과 메시지 시각표 계산 (화면과 분리한 순수 함수)

// 사건 데이터의 clock: "12월 5일 금요일|15:10" → { date, time }
export function parseClock(event) {
  const [date = "", time = ""] = (event.clock ?? "").split("|");
  return { date, time };
}

// 사람들이 자고 있을 시간 (새벽 1시~6시대): 소율이 말고는 이 시간에 보낸 답장에 바로 답하지 않는다
export function isSleepingHour(hhmm) {
  const h = Number((hhmm ?? "").split(":")[0]);
  return Number.isFinite(h) && h >= 1 && h < 7 && /^\d/.test(hhmm ?? "");
}

export function addMinutes(hhmm, minutes) {
  const [h, m] = hhmm.split(":").map(Number);
  const t = (h * 60 + m + minutes) % (24 * 60);
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

// "18:05" → "오후 6:05"
export function formatTime(hhmm) {
  if (!hhmm) return "";
  const [h, m] = hhmm.split(":").map(Number);
  const ampm = h < 12 ? "오전" : "오후";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${ampm} ${hour}:${String(m).padStart(2, "0")}`;
}

// 말풍선마다 날짜·시각을 붙인다.
//  - 같은 사람이 이어서 보낸 말은 같은 시각, 말하는 사람이 바뀌면 1분 뒤
//  - 이미 오늘 대화가 있으면 그 시각부터 이어 간다
//  - item.time 이 직접 지정돼 있으면 그 시각을 쓴다
//  - 직접 지정한 시각이 사건 시각보다 앞서 있어도, 그 뒤에 새로 보내는 말은 사건 시각보다 앞서지 않는다
export function stamp(items, prevItems, clock) {
  const today = prevItems.filter((m) => m.date === clock.date);
  const last = today[today.length - 1];

  let t = last ? last.time : null;
  if (!t || clock.time > t) t = clock.time;

  let lastWho = last ? last.who : null;

  return items.map((item) => {
    if (item.time) {
      t = item.time;
    } else if (lastWho && lastWho !== item.who) {
      t = addMinutes(t, 1);
      if (clock.time > t) t = clock.time;
    }
    lastWho = item.who;
    return { ...item, time: t, date: clock.date };
  });
}
