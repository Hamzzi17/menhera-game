import { matches } from "../lib/engine.js";

// 위에 있을수록 우선순위가 높다.
// forced: 수치로 판정하지 않고, 특정 사건(story 의 ending: id)에서 바로 가는 엔딩
export const ENDINGS = [
  {
    id: "kidnap",
    forced: true,
    title: "⛓️ Bad Ending: 둘만의 방",
    text: "창문 하나 없는 방. 휴대폰은 어디에도 없고, 문은 밖에서 잠겨 있다. 소율이는 매일 아침 웃으며 문을 연다. '오빠, 오늘도 소율이만 봐야 해~'",
    hint: "소율이를 너무 자주 서운하게 했다. 집착이 높을 때라면 더 빨리… 정신을 차려 보니…",
  },
  {
    id: "friends",
    when: { affectionGte: 50, obsessionLte: 10, anxietyLte: 35 },
    title: "🌿 Ending: 적당한 거리",
    text: "서로에게 너무 매달리지도, 너무 멀어지지도 않았다. 소율이는 내가 없는 시간에 새 취미를 찾았고, 나는 그 시간 동안 푹 쉬었다. 주말에 만나면 할 얘기가 많은 사이가 되었다.",
    hint: "선을 분명히 그어서 집착이 거의 없다. 각자의 시간도 소중한 사이.",
  },  {
    id: "true",
    // 100일 뒤 소율이의 고백에서 불안을 함께 이야기하기로 해야(talk) 볼 수 있다
    when: { affectionGte: 90, anxietyLte: 10, obsessionLte: 25, hasFlags: ["talk"] },
    title: "💌 True Ending: 불안해도 괜찮아",
    text: "소율이는 여전히 가끔 불안해한다. 하지만 이제 그럴 때면 먼저 '오늘은 좀 무서워'라고 말할 수 있게 되었다. 우리는 연락하는 시간을 정하고, 서로의 하루를 이야기하며 천천히 단단해졌다.",
    hint: "집착도 불안도 낮게. 소율이가 용기 내어 털어놓은 불안을 함께 이야기하기로 했다.",
  },
  {
    id: "promise",
    when: { affectionGte: 80, anxietyLte: 40, obsessionLte: 60, hasFlags: ["promise", "photo"] },
    title: "📸 Special Ending: 네 컷의 약속",
    text: "관람차 안에서 한 약속, 그리고 인생네컷 속에서 웃고 있는 우리 둘. 소율이는 그 사진을 지갑에 넣고 다닌다. 불안해질 때마다 사진을 꺼내 보고, 그러고는 먼저 이렇게 문자를 보낸다. '오늘은 좀 무서운데, 퇴근하고 통화할까?'",
    hint: "관람차의 약속과 네 컷 사진을 모두 남겼다.",
  },
  {
    id: "obsession",
    when: { obsessionGte: 80, affectionGte: 50 },
    title: "🌀 Bad Ending: 오빠만 있으면 돼",
    text: "소율이는 나를 세상에서 가장 좋아한다. 문제는 이제 그 세상에 나 말고는 아무것도 남지 않았다는 것이다.",
    hint: "선 넘는 행동을 계속 받아 줘서 집착이 아주 높아졌다. 소율이의 세상이 너무 좁아졌다.",
  },  {
    id: "captive",
    when: { obsessionGte: 70, anxietyLte: 30, affectionGte: 70 },
    title: "🔒 Bad Ending: 불안하지 않은 소율이",
    text: "소율이는 이제 불안해하지 않는다. 내 위치도, 비밀번호도, 하루 일정도 전부 알고 있으니까. 내 연락처에는 어느새 소율이 한 사람만 남아 있다.",
    hint: "집착은 높은데 불안은 낮다. 소율이가 더는 불안하지 않은 이유가 이상하다.",
  },

  {
    id: "blocked",
    when: { affectionLte: 25 },
    alt: { anxietyGte: 45, hasFlags: ["strike4"] },
    title: "📵 Bad Ending: 읽지 않은 마지막 메시지",
    text: "마지막 메시지에는 '더 이상 나 안 사랑하지?'라는 말만 남았다. 그 뒤로 소율이의 프로필은 보이지 않았다.",
    hint: "서운한 일이 쌓여 불안이 높아졌다. 소율이의 마음이 완전히 닫혔다.",
  },
  {
    id: "codependent",
    when: { obsessionGte: 60, anxietyGte: 20 },
    title: "💞 Ending: 서로가 서로의 불안",
    text: "우리는 서로 없이는 하루도 버티지 못한다고 믿는다. 연락은 끊기지 않았고, 대신 안부는 점점 확인으로 바뀌었다. 이 관계가 사랑인지 불안의 교환인지는 아직 아무도 모른다.",
    hint: "집착도 불안도 높은 채로, 서로를 확인하는 일이 일상이 되었다.",
  },
  {
    id: "cold",
    when: { affectionLte: 45 },
    title: "🌧️ Sad Ending: 조용히 멀어진 사이",
    text: "소율이는 더 이상 서운하다고 말하지 않았다. 답장 간격이 길어지고, 대화는 짧아졌다. 어느 날 우리는 서로의 안부를 묻지 않게 되었다.",
    hint: "다정함이 모자랐다. 서운하다는 말조차 하지 않게 되었다.",
  },  {
    id: "counsel",
    when: { affectionGte: 45, anxietyGte: 20, obsessionLte: 59 },
    title: "🩺 Ending: 상담실 앞에서",
    text: "어느 날 소율이가 먼저 말했다. '오빠, 나 전문가한테 상담받아 보고 싶어.' 우리는 함께 상담 예약을 잡았다. 한 번에 모든 게 나아지진 않았지만, 소율이는 처음으로 불안을 혼자 끌어안지 않기로 했다.",
    hint: "집착은 낮지만 불안이 남아 있다. 불안을 혼자 안고 있지 않기로 했다.",
  },
  {
    id: "happy",
    when: { affectionGte: 80, anxietyLte: 25, obsessionLte: 59 },
    title: "❤️ Happy Ending: 달콤한 연애",
    text: "소율이의 불안도 조금씩 가라앉았다. 서로를 믿는 법을 배운 우리는 오늘도 평범하지만 달콤한 하루를 보낸다.",
    hint: "집착도 불안도 낮은, 서로를 믿는 평범한 연애.",
  },


  {
    id: "normal",
    when: {},
    title: "🌸 Normal Ending: 아슬아슬한 동행",
    text: "완벽하게 평온한 관계는 아니지만, 우리는 서로의 선을 조금씩 배워가고 있다. 오늘도 아슬아슬하게 연애 진행 중.",
    hint: "아슬아슬하지만 계속되는 연애.",
  },
];

export function getEnding(stats, flags = []) {
  return (
    ENDINGS.find(
      (e) => !e.forced && (matches(e.when, stats, flags) || (e.alt && matches(e.alt, stats, flags)))
    ) ?? ENDINGS[ENDINGS.length - 1]
  );
}

export const endingById = (id) => ENDINGS.find((e) => e.id === id);


// 엔딩 화면에 쓰는 배경 / 소율의 표정 / 옷
// public/endings/<id>.png 일러스트가 있으면 엔딩 화면과 도감에서 이 연출 대신 그 그림을 쓴다.
export const ENDING_LOOK = {
  kidnap:      { bg: "darkroom",   face: "lovesick", outfit: "jirai", blackout: true },
  true:        { bg: "festival",   face: "happy",   outfit: "date" },
  promise:     { bg: "photo",      face: "cute",    outfit: "date" },
  captive:     { bg: "room",       face: "yandere", outfit: "pajama" },
  obsession:   { bg: "night",      face: "yandere", outfit: "jirai" },
  blocked:     { bg: "chat",       face: "cry",     outfit: "pajama" },
  codependent: { bg: "rain",       face: "sad",     outfit: "street" },
  counsel:     { bg: "home",       face: "shy",     outfit: "jirai" },
  happy:       { bg: "park",       face: "happy",   outfit: "date" },
  friends:     { bg: "cafe",       face: "normal",  outfit: "date" },
  cold:        { bg: "rain",       face: "sad",     outfit: "jirai" },
  normal:      { bg: "night",      face: "normal",  outfit: "jirai" },
};
