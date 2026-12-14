import { matches } from "../lib/engine.js";

// 위에 있을수록 우선순위가 높다.
// forced: 수치로 판정하지 않고, 특정 사건(story 의 ending: id)에서 바로 가는 엔딩
export const ENDINGS = [
  {
    id: "kidnap",
    forced: true,
    title: "⛓️ Bad Ending: 둘만의 방",
    text: "창문 하나 없는 방. 휴대폰은 어디에도 없고, 문은 밖에서 잠겨 있다. 소율이는 매일 아침 웃으며 문을 연다. '오빠, 오늘도 소율이만 봐야 해~'",
    hint: "서운한 일이 너무 많이 쌓이면…?",
  },
  {
    // 히든 엔딩: 납치 엔딩을 여러 번(titles.js 의 ADDICTED_AFTER) 본 뒤 또 납치되면 이 엔딩이 된다
    id: "addicted",
    forced: true,
    hidden: true,
    title: "🛏️ Hidden Ending: 납치중독",
    text: "창문 없는 방이 이제는 익숙하다. 아침마다 문고리가 돌아가는 소리를 기다리게 되었다. 소율이가 웃으며 묻는다. '오빠, 오늘은 도망 안 가?' 나는 고개를 젓는다. 이상하게도, 이 방은 생각보다 안락하다.",
    hint: "같은 결말을 아주 여러 번 맞이한다면…?",
  },
  {
    // 히든 엔딩: 사진첩 맨 아래의 옛 사진을 소율이에게 보내면 (story 의 erased_event)
    id: "erased",
    forced: true,
    hidden: true,
    title: "🗑️ Hidden Ending: 지워진 사진첩",
    text: "내 사진첩에는 이제 소율이 사진만 남아 있다. 지운 기억은 없는데, 지워진 것들이 있다. 소율이는 매일 밤 내 폰을 확인하고 다정하게 말한다. '오빠 사진첩, 이제 예쁘다~'",
    hint: "보내면 안 되는 사진도 있다…?",
  },
  // ---- 지연 · 하윤 루트 (메시지 앱에서 두 사람에게 답장한 결과. story.js 의 루트 장면에서 바로 간다) ----
  {
    id: "office",
    forced: true,
    title: "💼 Bitter Ending: 사내 연애",
    text: "지연 씨와 사귀게 됐다. 지연 씨는 다정하고, 답장이 늦어도 서운해하지 않는다. 그게 가끔은 이상하게 허전하다. 그리고 가끔, 회사 앞 편의점 유리창 너머로 익숙한 양갈래 머리가 보이는 것 같다.",
    hint: "회사 동료의 카톡에 자꾸 다정하게 답한다면…?",
  },
  {
    id: "allhands",
    forced: true,
    title: "📣 Bad Ending: 전사 공지",
    text: "아침 9시 2분, 회사 전체 메일로 나와 지연 씨의 카톡 캡처 47장이 발송되었다. 보낸 사람은 내 계정. 내 비밀번호를 아는 사람은 한 명뿐이다. 소율이가 웃으며 묻는다. '오빠, 오늘 회사에서 인기 많았지?'",
    hint: "들키지 않았다고 생각했겠지만…?",
  },
  {
    // 히든: 지연 루트에서 헤어지자고 했는데, 소율이가 놓아줄 수 없을 만큼 집착했거나 서운함이 쌓였을 때
    id: "pinky",
    forced: true,
    hidden: true,
    title: "🤙 Hidden Ending: 약속해",
    text: "지연 씨는 다음 날 아무 일 없었다는 듯 출근했다. 하지만 다시는 내 눈을 마주치지 않는다. 메신저에서 그 이름은 사라졌고, 소율이는 매일 밤 새끼손가락 이모티콘을 보낸다. '오빠, 약속 잊지 않았지?'",
    hint: "새벽 2시, 도와 달라는 카톡이 온다면…?",
  },
  {
    id: "sea",
    forced: true,
    title: "🌊 Bitter Ending: 다시, 바다",
    text: "하윤이와 다시 만나기로 했다. 이번엔 연락도 잘하고, 서운하면 서운하다고 말하기로. 그런데 매일 밤 11시 2분이면 모르는 번호로 문자가 온다. '오빠 뭐해?' 하윤이의 답장이 조금만 늦어도 나는 휴대폰을 확인한다. 언제부터 내가 이렇게 됐을까.",
    hint: "전 여자친구가 옛날 얘기를 꺼낸다면…?",
  },
  {
    id: "nonumber",
    forced: true,
    title: "🥀 Bad Ending: 없는 번호입니다",
    text: "바닷가에 하윤이는 없었다. 전화를 걸자 '지금 거신 번호는 없는 번호입니다.' 등 뒤에서 소율이가 웃는다. '그 사람 이민 갔대~ 번호도 바꿨고. 이제 오빠한텐 소율이밖에 없지?' 분명 방금까지 하윤이와 연락했는데... 하윤이는 정말 이민을 간 게 맞을까? 그것도 이렇게 갑자기...?",
    hint: "소율이가 다 알고 있는데도 바다로 간다면…?",
  },
  {
    id: "friends",
    when: { affectionGte: 50, obsessionLte: 10, anxietyLte: 35 },
    title: "🌿 Ending: 적당한 거리",
    text: "서로에게 너무 매달리지도, 너무 멀어지지도 않았다. 소율이는 내가 없는 시간에 새 취미를 찾았고, 나는 그 시간 동안 푹 쉬었다. 주말에 만나면 할 얘기가 많은 사이가 되었다.",
    hint: "다정하게, 하지만 선은 분명하게.",
  },  {
    id: "true",
    // 100일 뒤 소율이의 고백에서 불안을 함께 이야기하기로 해야(talk) 볼 수 있다
    when: { affectionGte: 90, anxietyLte: 10, obsessionLte: 25, hasFlags: ["talk"] },
    title: "💌 True Ending: 불안해도 괜찮아",
    text: "소율이는 여전히 가끔 불안해한다. 하지만 이제 그럴 때면 먼저 '오늘은 좀 무서워'라고 말할 수 있게 되었다. 우리는 연락하는 시간을 정하고, 서로의 하루를 이야기하며 천천히 단단해졌다.",
    hint: "100일 뒤, 소율이의 진심에 귀 기울여 보자.",
  },
  {
    id: "promise",
    when: { affectionGte: 70, anxietyLte: 40, obsessionLte: 60, hasFlags: ["promise", "photo"] },
    title: "📸 Special Ending: 네 컷의 약속",
    text: "관람차 안에서 한 약속, 그리고 인생네컷 속에서 웃고 있는 우리 둘. 소율이는 그 사진을 지갑에 넣고 다닌다. 불안해질 때마다 사진을 꺼내 보고, 그러고는 먼저 이렇게 문자를 보낸다. '오늘은 좀 무서운데, 퇴근하고 통화할까?'",
    hint: "토요일 데이트의 추억을 빠짐없이.",
  },
  {
    id: "obsession",
    when: { obsessionGte: 78, affectionGte: 50 },
    title: "🌀 Bad Ending: 오빠만 있으면 돼",
    text: "소율이는 나를 세상에서 가장 좋아한다. 문제는 이제 그 세상에 나 말고는 아무것도 남지 않았다는 것이다.",
    hint: "무엇이든 다 받아 준다면…?",
  },  {
    id: "captive",
    when: { obsessionGte: 65, anxietyLte: 30, affectionGte: 65 },
    title: "🔒 Bad Ending: 불안하지 않은 소율이",
    text: "소율이는 이제 불안해하지 않는다. 내 위치도, 비밀번호도, 하루 일정도 전부 알고 있으니까. 내 연락처에는 어느새 소율이 한 사람만 남아 있다.",
    hint: "다 받아 주면서도 늘 다정하다면…?",
  },

  {
    id: "blocked",
    // 마음이 완전히 닫힌 경우만 (예전엔 서운한 일이 조금만 쌓여도 이 엔딩이라 혼자 너무 자주 나왔다)
    when: { affectionLte: 15 },
    alt: { anxietyGte: 70, hasFlags: ["strike5"] },
    title: "📵 Bad Ending: 읽지 않은 마지막 메시지",
    text: "마지막 메시지에는 '더 이상 나 안 사랑하지?'라는 말만 남았다. 그 뒤로 소율이의 프로필은 보이지 않았다.",
    hint: "답장 없는 밤이 이어진다면…?",
  },
  {
    // 100일 선물로 받은 인형 키링을 달고 다녔고(keyring), 집착과 불안이 함께 높을 때
    id: "keyring",
    when: { hasFlags: ["keyring"], obsessionGte: 60, anxietyGte: 35 },
    title: "🧸 Bad Ending: 소율이를 닮은 인형",
    text: "가방에 달린 인형 키링의 바늘땀 사이로 작은 초록 불빛이 깜빡였다. 실밥을 뜯자 손톱만 한 위치추적기가 나왔다. 그날 밤 소율이에게서 카톡이 왔다. '오빠, 왜 갑자기 위치가 안 떠? ...인형 아프게 하지 마.'",
    hint: "100일 선물을 늘 가방에 달고 다닌다면…?",
  },
  {
    id: "codependent",
    when: { obsessionGte: 60, anxietyGte: 25 },
    title: "💞 Ending: 서로가 서로의 불안",
    text: "우리는 서로 없이는 하루도 버티지 못한다고 믿는다. 연락은 끊기지 않았고, 대신 안부는 점점 확인으로 바뀌었다. 이 관계가 사랑인지 불안의 교환인지는 아직 아무도 모른다.",
    hint: "받아 주기도, 서운하게 하기도 했다면…?",
  },
  {
    id: "cold",
    when: { affectionLte: 38 },
    title: "🌧️ Sad Ending: 조용히 멀어진 사이",
    text: "소율이는 더 이상 서운하다고 말하지 않았다. 답장 간격이 길어지고, 대화는 짧아졌다. 어느 날 우리는 서로의 안부를 묻지 않게 되었다.",
    hint: "다정한 말이 조금 모자랐다면…?",
  },  {
    id: "counsel",
    when: { affectionGte: 39, anxietyGte: 28, obsessionLte: 59 },
    title: "🩺 Ending: 상담실 앞에서",
    text: "어느 날 소율이가 먼저 말했다. '오빠, 나 전문가한테 상담받아 보고 싶어.' 우리는 함께 상담 예약을 잡았다. 한 번에 모든 게 나아지진 않았지만, 소율이는 처음으로 불안을 혼자 끌어안지 않기로 했다.",
    hint: "선은 그었지만, 불안은 아직 남아 있다면…?",
  },
  {
    id: "happy",
    when: { affectionGte: 72, anxietyLte: 20, obsessionLte: 59 },
    title: "❤️ Happy Ending: 달콤한 연애",
    text: "소율이의 불안도 조금씩 가라앉았다. 서로를 믿는 법을 배운 우리는 오늘도 평범하지만 달콤한 하루를 보낸다.",
    hint: "서로를 믿는 평범한 연애.",
  },


  {
    id: "normal",
    when: {},
    title: "🌸 Normal Ending: 아슬아슬한 동행",
    text: "완벽하게 평온한 관계는 아니지만, 우리는 서로의 선을 조금씩 배워가고 있다. 오늘도 아슬아슬하게 연애 진행 중.",
    hint: "이것저것 섞인 평범한 하루라면…?",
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


// 엔딩 화면에 쓰는 배경 / 소율의 표정
// public/endings/<id>.png 일러스트가 있으면 엔딩 화면과 도감에서 이 연출 대신 그 그림을 쓴다.
export const ENDING_LOOK = {
  kidnap:      { bg: "darkroom",   face: "lovesick", blackout: true },
  addicted:    { bg: "darkroom",   face: "happy" },
  erased:      { bg: "night",      face: "yandere" },
  // cast: 엔딩 화면에 소율이 대신 보여 줄 사람 (그림이 없으면 배경만)
  office:      { bg: "office",     face: "normal", cast: "jiyeon" },
  allhands:    { bg: "office",     face: "happy" },
  pinky:       { bg: "night",      face: "cute" },
  sea:         { bg: "sea",        face: "normal", cast: "hayoon" },
  nonumber:    { bg: "sea",        face: "lovesick" },
  true:        { bg: "festival",   face: "happy" },
  promise:     { bg: "photo",      face: "cute" },
  captive:     { bg: "room",       face: "yandere" },
  obsession:   { bg: "night",      face: "yandere" },
  blocked:     { bg: "chat",       face: "cry" },
  keyring:     { bg: "night",      face: "yandere" },
  codependent: { bg: "rain",       face: "sad" },
  counsel:     { bg: "home",       face: "shy" },
  happy:       { bg: "park",       face: "happy" },
  friends:     { bg: "cafe",       face: "normal" },
  cold:        { bg: "rain",       face: "sad" },
  normal:      { bg: "night",      face: "normal" },
};

// 엔딩 화면의 "다음엔 이런 결말도…": 아직 못 본 엔딩 하나의 힌트.
// 일반 엔딩을 먼저 고르고, 일반 엔딩을 다 봤으면 히든 엔딩에서 고른다. 다 봤으면 null.
export function nextEndingHint(seen, currentId, rand = Math.random) {
  const unseen = ENDINGS.filter((e) => e.hint && e.id !== currentId && !seen[e.id]);
  const pool = unseen.some((e) => !e.hidden) ? unseen.filter((e) => !e.hidden) : unseen;
  if (!pool.length) return null;
  const e = pool[Math.floor(rand() * pool.length)];
  return { hint: e.hint, hidden: Boolean(e.hidden) };
}
