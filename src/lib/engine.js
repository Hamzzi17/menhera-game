// 게임 규칙 계산 (화면과 분리해서 테스트하기 쉽게 만든 파일)

export const clamp = (n) => Math.max(0, Math.min(100, n));

// 숨은 수치 (화면에는 보이지 않는다)
//   jiyeon / hayoon  지연 씨·하윤이와 가까워진 정도 (메시지 답장으로 오른다, 루트로 갈라지는 조건)
//   suspicion        두 사람과 연락하는 걸 소율이가 눈치챈 정도 (소율이의 새 장면·배드 엔딩 조건)
export const HIDDEN_STATS = ["jiyeon", "hayoon", "suspicion"];

export const INITIAL_STATS = { affection: 30, obsession: 30, anxiety: 20, jiyeon: 0, hayoon: 0, suspicion: 0 };

// 선택(또는 메시지 답장)의 수치를 더한다. 선택에 없는 수치는 그대로 둔다.
export function applyChoice(stats, choice) {
  const keys = new Set([...Object.keys(stats), ...HIDDEN_STATS.filter((k) => k in choice)]);
  const next = {};
  for (const k of keys) next[k] = clamp((stats[k] ?? 0) + (choice[k] ?? 0));
  return next;
}

// 선택에 flag 가 있으면 기록해 둔다 (엔딩 조건에 쓰인다)
// strike: 소율이를 서운하게 한 선택. 할 때마다 strike1, strike2, … 가 하나씩 쌓인다 (납치 엔딩 조건)
// flags: [...] 로 여러 개를 한꺼번에 기록할 수도 있다
export function applyFlag(flags, choice) {
  let next = flags;
  for (const f of [choice.flag, ...(choice.flags ?? [])]) {
    if (f && !next.includes(f)) next = [...next, f];
  }
  if (choice.strike) next = [...next, `strike${strikes(next) + 1}`];
  return next;
}

export const strikes = (flags) => flags.filter((f) => f.startsWith("strike")).length;

// 조건 예: { obsessionGte: 70, anxietyLte: 40, hasFlags: ["promise"], lacksFlags: ["sick"] } (모두 만족해야 true)
export function matches(cond, stats, flags = []) {
  return Object.entries(cond).every(([key, value]) => {
    if (key === "hasFlags") return value.every((f) => flags.includes(f));
    if (key === "lacksFlags") return value.every((f) => !flags.includes(f));
    const stat = key.replace(/(Gte|Lte)$/, "");
    if (key.endsWith("Gte")) return stats[stat] >= value;
    if (key.endsWith("Lte")) return stats[stat] <= value;
    return false;
  });
}

// next 가 문자열이면 그대로, 객체면 조건에 맞는 분기를 고른다
export function resolveNext(next, stats, flags = []) {
  if (typeof next === "string") return next;
  const hit = next.branches.find((b) => matches(b.if, stats, flags));
  return hit ? hit.to : next.default;
}

// 다음 사건을 정한 뒤, 그 사건에 들르기 전에 끼어드는 사건(detour)이 있으면 그쪽으로 먼저 간다.
//   예: weekend_plan 의 detour: [{ if: { suspicionGte: 10, lacksFlags: ["peek"] }, to: "peek_event" }]
//   끼어든 사건의 선택지는 원래 사건으로 돌아가고, 같은 끼어들기가 반복되지 않도록 lacksFlags 를 쓴다.
export function routeTo(story, next, stats, flags = []) {
  const id = resolveNext(next, stats, flags);
  const detour = story[id]?.detour?.find((d) => matches(d.if, stats, flags));
  return detour ? detour.to : id;
}

// 대사 한 줄의 텍스트 (집착도가 높으면 변형 대사를 쓴다)
export function lineText(line, stats) {
  if (stats.obsession >= 90 && line.high) return line.high;
  if (stats.obsession >= 70 && line.mid) return line.mid;
  return line.t;
}

// 사건의 대사 목록 (조건 if 가 맞는 줄만)
export function getLines(event, stats, flags = []) {
  return event.lines.filter((l) => !l.if || matches(l.if, stats, flags));
}

// i번째 줄 시점의 소율 표정 (나레이션 줄은 직전 표정을 유지)
export function expressionAt(lines, i) {
  for (let k = i; k >= 0; k--) {
    if (lines[k].e) return lines[k].e;
  }
  return "normal";
}

// 선택을 받은 소율의 마음 (AI 대사가 수치 변화와 반대되는 감정을 말하지 않도록 함께 보낸다)
//  hurt: 서운하게 하는 선택 / boundary: 다정하게 선을 긋는 선택 / reassured: 안심시키는 선택 / mild: 그 밖에 조금 서운한 선택
export function choiceMood(choice) {
  if (choice.strike) return "hurt";
  if (choice.anxiety < 0) return choice.obsession < 0 ? "boundary" : "reassured";
  return choice.anxiety > 0 ? "mild" : "reassured";
}

// 선택 직후 소율의 표정 (AI 대사를 기다리는 동안, 또는 AI가 표정을 안 정해 줬을 때)
// 다정한 선택(호감 +3 이상: 데이트 제안, 안아 주기, 사과 등)에는 기뻐한다.
// 호감 +1~2 는 선을 긋거나 해명하는 선택이라 평소 표정.
export function reactionExpression(choice, stats) {
  if (choice.affection >= 3) return "happy";
  if (choice.affection <= -15) return stats.anxiety >= 60 ? "cry" : "angry";
  // 다정한 선택(호감도가 오르는 선택)에는 불안도가 높아도 우는 표정을 짓지 않는다
  if (choice.affection > 0) return "normal";
  if (stats.anxiety >= 60) return "sad";
  return "normal";
}

// 소율이의 전화를 거절했을 때 (nth: 이 전화에서 몇 번째 거절인지, 1부터)
// 집착·불안은 피보나치 수열로 오른다: +2, +3, +5, +8, +13, 그 뒤로는 +13 에서 멈춘다.
// 다른 장면에서 새로 걸려 온 전화는 다시 첫 거절(+2)부터 센다.
const DECLINE_RISE_MAX = 13;

export function declineCallStats(stats, nth) {
  let rise = 2;
  for (let prev = 1, i = 1; i < nth && rise < DECLINE_RISE_MAX; i += 1) [prev, rise] = [rise, prev + rise];
  rise = Math.min(rise, DECLINE_RISE_MAX);
  return {
    ...stats,
    affection: clamp(stats.affection - (nth === 1 ? 5 : 2)),
    obsession: clamp(stats.obsession + rise),
    anxiety: clamp(stats.anxiety + rise),
  };
}

// 화면에 보여 주는 수치는 집착과 불안 두 가지.
// (호감도는 숨겨진 내부 수치로만 쓰이고, 엔딩 판정에 반영된다)
const SHOWN_STATS = ["obsession", "anxiety"];
export const shownChanged = (before, after) => SHOWN_STATS.some((k) => before[k] !== after[k]);
