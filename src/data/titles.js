// 같은 엔딩을 여러 번 보면 받는 칭호.  [달성 횟수, 칭호]
export const TITLES = {
  kidnap:      [[3, "또 그 방이다"], [10, "납치중독"]],
  addicted:    [[3, "소율이 방 세입자"], [10, "여기가 우리 집"]],
  erased:      [[3, "사진첩 정리 완료"], [10, "디지털 디톡스"]],
  friends:     [[3, "건강한 거리두기"], [10, "연애 상담가"]],
  true:        [[3, "불안 통역사"], [10, "소율이 전문가"]],
  promise:     [[3, "네컷 수집가"], [10, "앨범이 꽉 찼다"]],
  obsession:   [[3, "소율이의 세상"], [10, "소율이 전용"]],
  captive:     [[3, "위치 공유 중"], [10, "연락처 1명"]],
  blocked:     [[3, "읽씹 장인"], [10, "차단 전문가"]],
  codependent: [[3, "서로의 알람"], [10, "24시간 연결 중"]],
  cold:        [[3, "점점 멀어지는 사이"], [10, "이제는 남"]],
  counsel:     [[3, "상담 동행인"], [10, "든든한 보호자"]],
  happy:       [[3, "달달한 연인"], [10, "꿀 떨어지는 사이"]],
  normal:      [[3, "아슬아슬 줄타기"], [10, "평범함의 달인"]],
};

// 납치 엔딩을 이만큼 본 뒤 또 납치되면 히든 엔딩 「납치중독」으로 바뀐다
export const ADDICTED_AFTER = 10;

// 지금까지 받은 칭호들 (적은 횟수부터)
export const titlesOf = (endingId, count) =>
  (TITLES[endingId] ?? []).filter(([n]) => count >= n).map(([, name]) => name);

// 이번 판으로 막 받은 칭호 (딱 그 횟수가 되었을 때만)
export const newTitleAt = (endingId, count) =>
  (TITLES[endingId] ?? []).find(([n]) => n === count)?.[1] ?? null;
