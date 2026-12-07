// 게임 규칙 계산 (화면과 분리해서 테스트하기 쉽게 만든 파일)

export const clamp = (n) => Math.max(0, Math.min(100, n));

export const INITIAL_STATS = { affection: 50, obsession: 30, anxiety: 20 };

export function applyChoice(stats, choice) {
  return {
    affection: clamp(stats.affection + choice.affection),
    obsession: clamp(stats.obsession + choice.obsession),
    anxiety: clamp(stats.anxiety + choice.anxiety),
  };
}

// 선택에 flag 가 있으면 기록해 둔다 (엔딩 조건에 쓰인다)
export function applyFlag(flags, choice) {
  if (!choice.flag || flags.includes(choice.flag)) return flags;
  return [...flags, choice.flag];
}

// 조건 예: { obsessionGte: 70, anxietyLte: 40, hasFlags: ["promise"] } (모두 만족해야 true)
export function matches(cond, stats, flags = []) {
  return Object.entries(cond).every(([key, value]) => {
    if (key === "hasFlags") return value.every((f) => flags.includes(f));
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

// 선택 직후 소율의 표정 (AI 반응 대사용)
export function reactionExpression(choice, stats) {
  if (choice.affection >= 10) return "happy";
  if (choice.affection <= -15) return stats.anxiety >= 60 ? "cry" : "angry";
  // 다정한 선택(호감도가 오르는 선택)에는 불안도가 높아도 우는 표정을 짓지 않는다
  if (choice.affection > 0) return "normal";
  if (stats.anxiety >= 60) return "sad";
  return "normal";
}

// 화면에 보여 주는 단 하나의 수치: 집착과 불안을 합친 "집착·불안" 게이지.
// (호감도는 숨겨진 내부 수치로만 쓰이고, 엔딩 판정에 반영된다)
export const mania = (stats) => Math.round((stats.obsession + stats.anxiety) / 2);
