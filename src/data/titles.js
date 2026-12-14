import { ENDINGS } from "./endings.js";

// 같은 엔딩을 여러 번 보면 받는 칭호.  [달성 횟수, 칭호]
export const TITLES = {
  kidnap:      [[3, "또 그 방이다"], [10, "그 방의 단골"]],
  addicted:    [[3, "소율이 방 세입자"], [10, "여기가 우리 집"]],
  erased:      [[3, "사진첩 정리 완료"], [10, "디지털 디톡스"]],
  office:      [[3, "사내 연애 고수"], [10, "편의점 앞 그림자"]],
  allhands:    [[3, "회사 유명 인사"], [10, "전 직원이 아는 사이"]],
  pinky:       [[3, "약속은 지켜"], [10, "새끼손가락 걸었다"]],
  sea:         [[3, "바다 다시 보기"], [10, "11시 2분의 알림"]],
  nonumber:    [[3, "없는 번호 수집가"], [10, "소율이밖에 없다"]],
  friends:     [[3, "건강한 거리두기"], [10, "연애 상담가"]],
  true:        [[3, "불안 통역사"], [10, "소율이 전문가"]],
  promise:     [[3, "네컷 수집가"], [10, "앨범이 꽉 찼다"]],
  obsession:   [[3, "소율이의 세상"], [10, "소율이 전용"]],
  captive:     [[3, "위치 공유 중"], [10, "연락처 1명"]],
  blocked:     [[3, "읽씹 장인"], [10, "차단 전문가"]],
  keyring:     [[3, "실밥 뜯는 사람"], [10, "걸어 다니는 GPS"]],
  codependent: [[3, "서로의 알람"], [10, "24시간 연결 중"]],
  cold:        [[3, "점점 멀어지는 사이"], [10, "이제는 남"]],
  counsel:     [[3, "상담 동행인"], [10, "든든한 보호자"]],
  happy:       [[3, "달달한 연인"], [10, "꿀 떨어지는 사이"]],
  normal:      [[3, "아슬아슬 줄타기"], [10, "평범함의 달인"]],
};

// 납치 엔딩을 이만큼 본 뒤 또 납치되면 히든 엔딩 「납치중독」으로 바뀐다
export const ADDICTED_AFTER = 10;

// 횟수가 아니라 그 판의 플레이 방식으로 받는 칭호.
//   ending  도감에서 이 칭호를 보여 줄 엔딩 (null 이면 도감 맨 위 수집률 칸에 보여 준다)
//   from    이 엔딩들로 끝난 판에서 받을 수 있다 (null 이면 어느 엔딩이든)
//   desc    칭호 설명 (획득 창과 도감에 보인다)
//   test    받을 조건  choices: 그 판에서 고른 선택지 수,  seen: 이번 판까지 본 엔딩들 { 엔딩 id: … }
// 납치는 서운한 선택 여섯 번이면 무조건이라, 처음부터 내리 서운하게 하면 선택 6번 만에 납치된다 (그보다 빠른 길은 없다)
export const FAST_KIDNAP_CHOICES = 6;
export const SPECIAL_TITLES = [
  // 히든 엔딩까지 모든 엔딩을 다 모으면
  { name: "엔딩 수집가", desc: "미연시의 신! 히든 엔딩까지 모든 엔딩을 모았어요.", ending: null, from: null, test: ({ seen = {} }) => ENDINGS.every((e) => seen[e.id]) },
  { name: "최단 시간 납치", ending: "kidnap", from: ["kidnap", "addicted"], test: ({ choices }) => choices <= FAST_KIDNAP_CHOICES },
];

// 칭호 설명 (설명이 있는 특별 칭호만)
export const titleDesc = (name) => SPECIAL_TITLES.find((t) => t.name === name)?.desc ?? null;

// 이번 판으로 받을 수 있는 특별 칭호 (이미 받은 것은 빼고)
export const newSpecialTitles = (endingId, play, owned = {}) =>
  SPECIAL_TITLES.filter((t) => (!t.from || t.from.includes(endingId)) && t.test(play) && !owned[t.name]).map((t) => t.name);

// 지금까지 받은 칭호들 (적은 횟수부터, 특별 칭호는 그 뒤에)
export const titlesOf = (endingId, count, owned = {}) => [
  ...(TITLES[endingId] ?? []).filter(([n]) => count >= n).map(([, name]) => name),
  ...SPECIAL_TITLES.filter((t) => t.ending === endingId && owned[t.name]).map((t) => t.name),
];

// 이번 판으로 막 받은 칭호 (딱 그 횟수가 되었을 때만)
export const newTitleAt = (endingId, count) =>
  (TITLES[endingId] ?? []).find(([n]) => n === count)?.[1] ?? null;
