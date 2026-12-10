import { addMinutes } from "../lib/clock.js";

// 스토리 데이터
//
// 한 사건(event)은 여러 줄의 대사(lines)를 차례로 보여 준 뒤 선택지(choices)를 띄운다.
//
//   ev(챕터, 배경, 대사들, 선택지들, 옵션)
//
// 대사 도우미
//   N("지문")                      나레이션
//   S("표정", "소율의 대사", {mid, high, if})   한소율의 대사 (mid/high: 집착도가 높을 때의 변형)
//   X("이름", "소율의 표정", "대사")   다른 인물의 대사 (표정은 그 순간 소율의 반응)
//
// 선택지 도우미
//   C("선택지", 다음사건, 호감, 집착, 불안, flag)
//   다음사건이 br([{ if: {...}, to: "..." }], "기본") 이면 수치에 따라 갈라진다.
//   AI 반응이 엇나가기 쉬운 선택지에는 { ...C(...), aiHint: "소율이 이 말을 어떻게 받아들이는지" } 를 붙인다.
//
// 옵션
//   incident  돌발 사건 연출
//   mode      "chat"(카톡 화면) / "call"(전화 화면). 없으면 일반 장면
//   clock     "날짜|시각" — 폰 화면과 말풍선 시각에 쓴다 (모든 사건에 필요)
//   detour    이 사건에 오기 전에 끼어드는 사건: [{ if: 조건, to: 사건 id }] (engine.routeTo)
//   cast      화면에 있는 사람: 기본은 소율이. "jiyeon" / "hayoon" / "none"(아무도 없음)
//   with      카톡·전화 상대 (기본 소율이). 소율이가 아닌 사람과의 장면은 AI 반응을 쓰지 않는다
//
// 다른 사람(지연 씨·하윤이)에게서 오는 메시지와 답장은 data/texts.js 에 있다.
// 선택지에 숨은 수치(jiyeon / hayoon / suspicion)나 flags: [...] 를 더할 때는 H(선택지, { … }) 를 쓴다.

const N = (t, o = {}) => ({ s: "나레이션", t, ...o });
const S = (e, t, o = {}) => ({ s: "한소율", e, t, ...o });
const X = (s, e, t, o = {}) => ({ s, e, t, ...o });

const C = (text, next, affection, obsession, anxiety, flag) => ({
  text, next, affection, obsession, anxiety, ...(flag ? { flag } : {}),
});

const br = (branches, def) => ({ branches, default: def });

// 폭주 메시지에 보낸 시각을 붙인다: timeline("14:45", [분 간격 …], [문구 …]) → [{ t, time }, …]
const timeline = (from, gaps, texts) => {
  let time = from;
  return texts.map((t, i) => {
    if (i > 0) time = addMinutes(time, gaps[i - 1] ?? 0);
    return { t, time };
  });
};

const ev = (chapter, bg, lines, choices, opts = {}) => ({ chapter, bg, lines, choices, ...opts });

// 소율이를 서운하게 하는 선택(R): 할 때마다 strike 가 하나씩 쌓이고, 쌓인 만큼 납치·감금 엔딩으로 끌려가기 쉬워진다.
// 여섯 번째 서운함은 무조건, 그 전이라도 집착이 높으면 납치 (5번째: 집착 70+, 4번째: 집착 85+).
// (예전에는 5번째·4번째·3번째였는데, 무작위로 골라도 열에 여덟은 납치로 끝나서 다른 엔딩을 보기 어려웠다)
// 괜찮은 선택은 집착·불안을 거의 올리지 않는다. 집착이 오르는 건 소율이의 선 넘는 행동을 그대로 받아 줄 때뿐이다.
const KIDNAP_IF = [
  { hasFlags: ["strike6"] },
  { hasFlags: ["strike5"], obsessionGte: 70 },
  { hasFlags: ["strike4"], obsessionGte: 85 },
];
const risky = (next, conds = KIDNAP_IF) => {
  const kidnap = conds.map((cond) => ({ if: cond, to: "kidnap_event" }));
  return typeof next === "string"
    ? br(kidnap, next)
    : br([...kidnap, ...next.branches], next.default);
};
const R = (text, next, affection, obsession, anxiety, flag) => ({ ...C(text, next, affection, obsession, anxiety, flag), strike: true });

// 사진을 보내는 선택지: 누르면 폰의 사진 고르기가 열리고, 고른 사진에 따라 결과가 달라진다.
//   options: { <사진 id>: 결과 선택지, other: 그 밖의 사진 }  (결과 선택지에는 reply: 소율이의 답장을 적는다)
// 선택지 자체의 수치·다음 사건은 "알맞은 사진"(첫 번째 결과)을 보냈을 때와 같다 (시뮬레이션·테스트용)
const P = (text, options) => {
  const [first] = Object.values(options);
  return { ...first, text, photo: options };
};

// 선택지에 숨은 수치·여러 flag 를 더한다: H(C(...), { jiyeon: 10, suspicion: -5, flags: ["a", "b"] })
const H = (choice, extra) => ({ ...choice, ...extra });

// 100일 저녁 다음: 하윤이가 보낸 바다에 마음이 흔들렸으면 먼저 그 장면으로
const ANNIV_AFTER = br([
  { if: { affectionGte: 85, anxietyLte: 25 }, to: "confession_event" },
  { if: { obsessionGte: 60 }, to: "sick_event" },
], "late_night_event");
const ANNIV_NEXT = br([
  { if: { hasFlags: ["hayoon_sea"], hayoonGte: 50, lacksFlags: ["hayoon_line"] }, to: "sea_choice_event" },
  ...ANNIV_AFTER.branches,
], ANNIV_AFTER.default);

// 지연 루트에서 소율이에게 헤어지자고 한 뒤:
// 집착이 아주 높거나 서운함이 많이 쌓였으면 히든 「약속해」, 소율이가 많이 눈치챘으면 「전사 공지」, 아니면 「사내 연애」
const BREAKUP_NEXT = br([
  { if: { obsessionGte: 70 }, to: "sos_event" },
  { if: { hasFlags: ["strike3"] }, to: "sos_event" },
  { if: { suspicionGte: 50 }, to: "allhands_event" },
], "office_event");

// 카톡 폭주 문구 (말풍선이 하나씩 쌓이다가 화면을 뒤덮는다)
const WHERE_STORM = [
  "오빠 뭐해?", "오빠 어디야?", "오빠 왜 내 카톡 안 읽어?", "오빠 바빠?",
  "원랜 이 시간에 대답 잘 해줬잖아...", "오빠 나 싫어졌어?", "오빠...?", "읽어줘.",
  "무시하지마.", "왜 연락 안 봐?", "오빠 회사 맞아?", "오빠...",
];
// 이어서 "오빠 어디야?"가 점점 길어지며 올라온다
const WHERE_GROW = [1, 2, 4, 6, 8].map((n) => Array(n).fill("오빠 어디야?").join(" "));
// 메시지마다 보낸 시각: 처음엔 10분, 5분, 3분, 1분 간격으로 띄엄띄엄 오다가, 같은 분에 연달아 쏟아지고, 1분 뒤 또 쏟아진다
// (회의가 끝나는 15:10 전에 다 온다)
const WHERE_GAPS = [10, 5, 3, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0];
const WHERE_TIMED = timeline("14:45", WHERE_GAPS, [...WHERE_STORM, ...WHERE_GROW]);

// 화면을 뒤덮을 때의 말풍선 문구
const WHERE_COVER = [...WHERE_STORM, ...Array(8).fill("오빠 어디야?")];

// 밤 폭주: 샤워하는 동안(22:41~23:01) 같은 리듬으로 쌓인다
const NIGHT_GAPS = [10, 5, 3, 1, 0, 0, 1, 0, 0];

const NIGHT_STORM = [
  "오빠 뭐해?", "오빠 자?", "오빠 나 심심해...", "뭐해...?", "오빠?",
  "왜 내 연락 안 봐...?", "어디야?", "답장해 줘", "아니야 미안해...", "나 싫어진 거 아니지...?",
];
// 지연 씨·하윤이와의 연락을 눈치챈 밤
const SUSPECT_NIGHT_STORM = [
  "오빠 뭐해?", "오빠 자?", "지금 누구랑 카톡해?", "지연 씨?", "아니면 하윤 씨?",
  "왜 나한테만 답장이 늦어...?", "어디야?", "내가 다 보고 있는 거 알지?", "아니야 미안해...", "나 싫어진 거 아니지...?",
];
const SICK_NIGHT_STORM = [
  "오빠 뭐해?", "오빠 자?", "많이 아파?", "약은 먹었어?", "뭐해...?",
  "오빠 아프다고 해놓고 다른 사람 만나러 간 거 아니지...?", "왜 내 연락 안 봐...?", "어디야?",
  "아니야 미안해... 많이 아파?", "나 싫어진 거 아니지...?",
];

const story = {

  // =========================================================
  // CH.1  목요일 저녁 — 카톡
  // =========================================================

  // 소율의 카톡 두 개("오빠아" 18:05, "오빠... 15분 동안…" 18:20)는 이미 와 있고,
  // 플레이어는 그걸 읽은 뒤 답장을 고른다 (App.jsx 의 initialThreads 참고)
  start: ev("THU · 목요일 저녁", "chat", [
    N("목요일 저녁 6시 20분. 퇴근길 지하철에서 카톡을 열어 보니 소율이의 메시지가 와 있었다.", { e: "normal" }),
  ], [
    C("미안, 퇴근하고 지하철 타느라 못 봤어!", "sns_event", 2, -5, -5),
    R("15분 갖고 왜 그래? 바빴어.", risky("sns_event"), -15, 5, 20),
    R("내가 너 말고 다른 여자랑 있기라도 하겠냐ㅋㅋ", risky("sns_event"), 0, 10, 10),
  ], { clock: "12월 4일 목요일|18:20", mode: "chat" }),

  sns_event: ev("THU · 목요일 저녁", "chat", [
    S("angry", "인스타에 올라온 어제 회식 사진 봤어. 오빠 옆에 앉은 여자 누구야? 왜 그렇게 가까워?", {
      mid: "인스타 회식 사진 봤어. 오빠 옆에 여자 있던데... 왜 나한테 말 안 했어?",
      high: "오빠 인스타 봤어. 그 여자 누구야? 나한테 숨긴 거 아니지?",
    }),
  ], [
    C("그냥 회사 동기야. 아무 사이도 아니야.", "location_event", 3, 0, -4),
    C("사진 찍을 때만 잠시 옆에 선 거야. 걱정하지 마.", "location_event", 5, 5, -5),
    R("너 또 시작이다... 제발 적당히 해.", risky("location_event"), -20, 5, 20),
  ], { clock: "12월 4일 목요일|18:30", mode: "chat" }),

  location_event: ev("THU · 목요일 저녁", "street", [
    S("sad", "오빠... 지금 어디야? 집 가는 거 맞아? 지금 있는 곳 사진 찍어서 보내줘.", {
      mid: "오빠 지금 진짜 집에 가는 거 맞아...? 있는 곳 사진 한 장만 보내주면 안 돼?",
      high: "오빠 지금 어디야? 사진 찍어서 보내. 나 직접 확인할래.",
    }),
  ], [
    C("지하철이야. 사진 찍어서 보내줄게 ㅎㅎ", "unread_event", 5, 10, -5),
    R("퇴근길이라 정신없어... 집 도착하면 연락할게.", risky("unread_event"), -15, 5, 25),
    C("못 믿겠으면 이따 우리 집으로 올래?", "unread_event", 10, 20, -5),
  ], { clock: "12월 4일 목요일|18:42", mode: "chat" }),

  // 오빠가 카톡을 읽지 않는 상황 — 소율의 "오빠 어디야?"가 말풍선으로 폭주한다
  unread_event: ev("FRI · 금요일 낮", "chat", [
    N("다음날, 나는 급하게 회의에 들어가느라 휴대폰을 가방에 넣어 두었다."),
    // 폰에 메시지가 하나씩 쌓이다가(storm), 마지막엔 cover 문구가 화면 전체를 뒤덮는다 (App.jsx 의 storm 처리)
    S("yandere", "오빠 어디야?", { fx: "storm", storm: WHERE_TIMED, cover: WHERE_COVER }),
    N("회의가 끝나고 꺼낸 휴대폰에는 소율이의 안 읽은 카톡이 잔뜩 쌓여 있었다."),
  ], [
    C("미안, 회의 중이라 폰을 못 봤어. 지금 확인했어!", "unread_call_event", 5, 0, -5),
    R("답장이 좀 늦었다고 이렇게 연달아 보내면 어떡해...", risky("unread_call_event"), -10, 5, 15),
    C("걱정했구나. 하나하나 다 읽었어. 금방 퇴근하고 갈게.", "unread_call_event", 2, -3, -5),
  ], { clock: "12월 5일 금요일|15:10", mode: "chat", noAi: true }),

  // 답장을 보내자마자 소율이 전화를 건다
  unread_call_event: ev("FRI · 금요일 오후", "chat", [
    N("답장을 보내자마자 휴대폰이 울렸다. 화면에는 '소율♡'."),
    S("normal", "...오빠, 이제야 받네. 나 오빠한테 무슨 일 생긴 줄 알았어."),
    S("normal", "그냥 목소리만 들으면 돼. 잠깐만 이렇게 있어 줘."),
  ], [
    C("걱정시켜서 미안해. 목소리 들으니까 좀 괜찮아?", "pen_event", 4, 0, -6),
    R("지금 이동 중이라 오래는 못 받아.", risky("pen_event"), -8, 3, 15),
    R("내가 사라지기라도 한 줄 알았어? ㅋㅋ", risky("pen_event"), -5, 5, 12),
  ], { incident: true, clock: "12월 5일 금요일|15:11", mode: "call" }),

  // 통화를 끊고 나서: 진짜 사무실인지 볼펜 사진으로 확인하려 한다 (사진 고르기)
  pen_event: ev("FRI · 금요일 오후", "chat", [
    N("통화를 끊고 한 시간쯤 지났을 때, 다시 카톡이 왔다."),
    S("normal", "오빠 근데... 진짜 회사 맞지?"),
    S("yandere", "사무실이면 지금 책상 위에 있는 볼펜 사진 찍어서 보내 줘. 그럼 믿을게."),
  ], [
    P("📷 사진을 찍어 보낸다", {
      pen: { ...C("(사무실 책상 위 볼펜 사진을 보낸다)", "jealous_event", 4, 8, -6), reply: "진짜 사무실이네 ㅎㅎ 의심해서 미안... 일 열심히 해 오빠♡" },
      dinner: {
        ...R("(회식 사진을 보낸다)", risky("jealous_event"), -10, 8, 15),
        reply: "...내가 언제 회식 사진 달랬어? 오빠 옆에 앉은 여자 누구야?",
        aiHint: "볼펜 사진 대신 회식 사진이 와서, 사진 속 오빠 옆의 다른 여자를 보고 질투하고 의심한다.",
      },
      old: { ...C("(2년 전 바다 사진을 보낸다)", "erased_event", -10, 20, 30), reply: "......오빠. 이 사람 누구야?" },
      other: {
        ...C("(볼펜이 아닌 다른 사진을 보낸다)", "jealous_event", -3, 3, 6),
        reply: "오빠 이거 볼펜 아니잖아... 지금 찍은 거 맞아?",
        aiHint: "볼펜 사진이 아니라 엉뚱한 사진이 와서 서운해하고 조금 의심한다.",
      },
    }),
    C("지금 보고서 쓰는 중이야. 퇴근하면 바로 연락할게.", "jealous_event", 2, -3, -3),
    // 서운하긴 하지만 정당한 거절이라 납치 조건(strike)에는 넣지 않는다 (넣으면 납치가 너무 잦아진다)
    C("볼펜까지 찍어서 보내야 돼? 나 좀 믿어 줘.", "jealous_event", -6, 0, 8),
  ], { clock: "12월 5일 금요일|16:20", mode: "chat" }),

  // 여기서 수치에 따라 이야기가 갈라진다
  jealous_event: ev("FRI · 금요일 밤", "chat", [
    S("annoyed", "근데 오빠... 요즘 나한테 예전만큼 관심 없는 것 같아.", {
      mid: "근데 오빠... 요즘 나보다 다른 사람들이랑 있는 게 더 재밌어?",
      high: "오빠 요즘 왜 이래? 나 말고 다른 사람 생긴 거 아니지?",
    }),
  ], (() => {
    const to = br([
      { if: { anxietyGte: 40 }, to: "midnight_call_event" },
      { if: { obsessionGte: 70 }, to: "company_event" },
    ], "calm_morning_event");
    return [
      C("그런 거 아니야. 그냥 요즘 좀 바빴던 거야.", to, 5, 0, -5),
      C("내가 요즘 표현을 잘 못했나 봐. 미안해.", to, 8, 0, -8),
      R("안 좋아하면 널 왜 만나겠냐ㅋㅋ 왜 자꾸 의심해?", risky(to), -8, 5, 20),
    ];
  })(), { clock: "12월 5일 금요일|23:02", mode: "chat" }),


  // =========================================================
  // CH.1-B  갈림길 — 새벽 전화 / 회사 앞 / 평온한 아침
  // =========================================================

  midnight_call_event: ev("SAT · 새벽 3시", "night", [
    N("새벽 3시. 휴대폰이 울렸다. 화면에는 '소율♡'."),
    S("normal", "오빠... 자? 그냥... 오빠 목소리 듣고 싶어서. 꿈에서 오빠가 없었어."),
  ], [
    C("여기 있어. 네가 잠들 때까지 얘기하자.", "morning_visit_event", 5, 0, -8),
    C("무서운 꿈이었구나. 나 어디 안 가. 내일 아침에 같이 밥 먹자.", "morning_visit_event", 8, 0, -8),
    R("새벽 3시야... 내일 얘기하면 안 돼?", risky("morning_visit_event"), -15, 5, 20),
  ], { clock: "12월 6일 토요일|03:12", mode: "call" }),

  morning_visit_event: ev("SAT · 토요일 아침", "morning", [
    N("토요일 아침 9시. 초인종이 울렸다. 문 앞에는 편의점 봉투를 든 소율이가 서 있었다."),
    S("shy", "오빠 보고 싶어서... 샌드위치만 주고 갈게. 진짜야."),
    N("눈이 퉁퉁 부은 걸 보니 밤새 잠을 못 잔 모양이다."),
  ], [
    C("들어와서 같이 먹자. 커피도 내려 줄게.", "weekend_plan", 5, 10, -5),
    C("고마워. 근데 다음엔 미리 연락해 줘. 나도 준비하고 싶어.", "weekend_plan", 2, -10, -3),
    R("우리 집 위치... 어떻게 알았어?", risky("weekend_plan"), -10, 5, 15),
  ], { clock: "12월 6일 토요일|09:00" }),

  company_event: ev("SAT · 토요일 오전", "street", [
    N("토요일 오전, 급한 일로 잠깐 출근했다가 나오는 길. 회사 건물 앞에 낯익은 양갈래 머리가 서 있었다."),
    S("happy", "오빠! 놀랐지? 일 끝나는 시간에 맞춰서 회사 앞에서 기다렸어. 오늘은 같이 있자.", {
      high: "오빠 일 끝나는 시간 알고 있었어. 한 시간 전부터 기다렸는데, 오늘은 어디도 안 가고 나랑 같이 가는 거지?",
    }),
  ], [
    C("와, 진짜 놀랐다. 추워 보이는데 얼른 들어가자.", "coworker_event", 5, 10, -5),
    R("미리 말해줬으면 좋았을 텐데... 오늘은 약속 있어.", risky("coworker_event"), -15, 5, 20),
    C("다음부터는 연락하고 와줘. 나도 준비하고 싶어.", "coworker_event", 2, -10, -3),
  ], { clock: "12월 6일 토요일|11:00" }),

  coworker_event: ev("SAT · 토요일 오전", "street", [
    N("그때 뒤에서 누가 내 어깨를 두드렸다."),
    X("동료 지연", "normal", "어, 아직 퇴근 안 하셨네요? ...어? 혹시 여자친구분이세요? 반가워요, 같은 팀 지연이에요~"),
    S("yandere", "...안녕하세요. 소율이에요."),
    N("소율이는 웃고 있었다. 하지만 내 팔을 잡은 손에 점점 힘이 들어갔다.", { e: "yandere" }),
  ], [
    C("소율이 어깨를 감싸며 \"내 여자친구야. 소율아, 인사해.\"", "weekend_plan", 5, 0, -8),
    C("\"지연 씨, 먼저 가볼게요.\" 하고 소율이를 데리고 자리를 뜬다.", "weekend_plan", 3, 0, -3),
    R("지연과 웃으며 회사 얘기를 이어간다.", risky("weekend_plan"), -20, 10, 25),
  ], { incident: true, clock: "12월 6일 토요일|11:10" }),

  calm_morning_event: ev("SAT · 토요일 아침", "chat", [
    N("토요일 아침. 오랜만에 늦잠을 잤는데 카톡이 와 있었다."),
    S("happy", "오빠 일어났어? 오늘 날씨 너무 좋아. 우리 놀러 가자!"),
  ], [
    // 소율이에게 장소를 맡기면 소율이가 고양이 카페를 고른다 (다음 장면들이 이 약속을 기억한다)
    {
      ...H(C("좋아, 어디 갈래? 금방 준비할게.", "weekend_plan", 5, 0, -3), { flags: ["soyul_pick"] }),
      reply: "고양이 카페 가고 싶어! 오빠랑 고양이 보러 가는 거 진짜 해 보고 싶었어ㅎㅎ",
      aiHint: "오빠가 어디 가고 싶은지 물어봐서, 고양이 카페에 가고 싶다고 들떠서 말한다. 다른 장소는 말하지 않는다.",
    },
    R("졸려... 한 시간만 더 자고 나갈게.", risky("weekend_plan"), -5, 5, 5),
    C("나도 가고 싶은 데 생각해 뒀어.", "weekend_plan", 2, -3, -2),
  ], { clock: "12월 6일 토요일|09:00", mode: "chat" }),


  // =========================================================
  // CH.2  토요일 데이트 — 장소 고르기 (카페 / 영화관 / 놀이공원)
  // =========================================================

  weekend_plan: ev("SAT · 토요일 데이트", "plaza", [
    N("토요일 오후 2시, 약속 장소인 지하철역 앞. 소율이는 핑크색 블라우스에 검은 점퍼스커트를 입고 있었다. 평소와 달리 머리도 곱게 묶었다.", { if: { lacksFlags: ["wearing:knit", "peek"] } }),
    S("shy", "오, 오늘 어때? 오빠 보려고 어제 새벽까지 옷 골랐어.", { if: { lacksFlags: ["wearing:knit", "peek"] } }),
    // 약속 장소에서 소율이가 내 폰을 본 뒤(peek_event): 이미 만나 있으니 만나는 장면 없이 이어 간다
    N("소율이에게서 휴대폰을 돌려받고, 우리는 역 앞 광장으로 걸어 나왔다.", { if: { hasFlags: ["peek"] } }),
    S("shy", "...그리고 오빠가 사 준 옷 입고 온 건 봤어? 오늘 보여 주려고 기다렸단 말이야.", { if: { hasFlags: ["peek", "wearing:knit"] } }),
    // 데이트 전에 니트 세트를 선물했으면 그 옷을 입고 온다 (wearing:<옷 id> 는 App 이 붙여 주는 표시)
    N("토요일 오후 2시, 약속 장소인 지하철역 앞. 소율이는 내가 선물한 크림색 니트에 연분홍 플리츠 스커트를 입고 있었다.", { if: { hasFlags: ["wearing:knit"], lacksFlags: ["peek"] } }),
    S("shy", "오빠가 준 옷 입고 왔어! 어때? 거울 앞에서 백 번은 돌아봤어.", { if: { hasFlags: ["wearing:knit"], lacksFlags: ["peek"] } }),
    S("happy", "그래서 오늘 어디 갈 거야? 오빠가 정해줘도 돼!", { if: { lacksFlags: ["soyul_pick", "peek"] } }),
    S("normal", "...아무튼! 오늘은 데이트니까 기분 풀래. 어디 갈 거야? 오빠가 정해 줘.", { if: { hasFlags: ["peek"], lacksFlags: ["soyul_pick"] } }),
    S("happy", "오늘 고양이 카페 가기로 했지? 아침부터 엄청 기대했어! ...근데 오빠가 딴 데 가고 싶으면 말해 줘.", { if: { hasFlags: ["soyul_pick"] } }),
  ], [
    C("🐱 고양이 카페에 가자.", "cafe_event", 4, 0, -3),
    C("🎬 영화 보러 가자.", "movie_event", 3, 0, 0, "movie"),
    C("🎢 놀이공원에 가자.", "park_event", 5, 0, 0),
  ], {
    clock: "12월 6일 토요일|14:00",
    places: ["고양이 카페", "영화관", "놀이공원"],
    // 지연 씨에게 다정하게 답한 걸 소율이가 봤다
    detour: [{ if: { suspicionGte: 10, lacksFlags: ["peek"] }, to: "peek_event" }],
  }),

  // ---- 고양이 카페 ----
  cafe_event: ev("SAT · 고양이 카페", "cafe", [
    N("고양이 카페는 주말이라 사람이 많았다. 소율이는 입구에서부터 눈을 반짝였다."),
    S("happy", "오빠가 내가 가고 싶다는 데 와 줬다! 오늘 진짜 최고야♡", { if: { hasFlags: ["soyul_pick"] } }),
    S("cute", "오빠 봐봐, 저 고양이 눈 오빠 닮았어. 도도해서 말도 안 들을 것 같은 눈."),
    N("소율이가 간식 스틱을 들고 고양이 앞에 앉았다. 그런데 고양이는 소율이 대신 내 무릎 위로 올라왔다."),
    S("sad", "...왜 오빠한테만 가? 나 고양이한테 질투나..."),
  ], [
    C("고양이를 소율이 무릎에 올려 주고 사진을 찍어 준다.", "cafe_incident", 5, 0, -5),
    C("\"나는 소율이 쪽이 더 좋은데?\"", "cafe_incident", 4, 0, -4),
    R("\"고양이도 내 매력을 아는구나ㅋㅋ\"", risky("cafe_incident"), -8, 5, 10),
  ], { clock: "12월 6일 토요일|15:00" }),

  cafe_incident: ev("SAT · 고양이 카페", "cafe", [
    N("계산을 하려고 일어났을 때, 카운터 직원이 달려왔다."),
    X("직원", "normal", "저기요, 지갑 떨어뜨리셨어요!"),
    X("직원", "annoyed", "다음에도 또 오세요. 단골되시면 좋겠다ㅎㅎ"),
    N("직원이 웃으며 내 손에 지갑을 직접 쥐여주었다. 뒤에서 소율이의 작은 숨소리가 떨려왔다."),
    S("yandere", "...오빠, 방금 그 사람 되게 오래 쳐다봤다? 고양이한테도 뺏기고, 직원한테도 뺏기는 거야?"),
  ], [
    C("\"지갑 찾아 줘서 고마웠을 뿐이야. 나가서 산책할까?\"", "date_end", 2, -3, -4),
    R("\"질투하는 거야? 귀엽네ㅋㅋ\"", risky("date_end"), 0, 10, 10),
    R("\"소율아, 직원분께 그런 눈빛은 실례야.\"", risky("date_end"), -12, 5, 15),
  ], { incident: true, clock: "12월 6일 토요일|15:20" }),

  // ---- 영화관 ----
  movie_event: ev("SAT · 영화관", "movie", [
    S("sad", "고양이 카페 가고 싶었는데... 아냐, 오빠랑 영화 보는 것도 좋아. 고양이는 다음에 꼭 가자?", { if: { hasFlags: ["soyul_pick"] } }),
    N("개봉한 지 얼마 안 된 로맨스 영화. 극장 안은 어두웠고, 팝콘 냄새가 가득했다."),
    S("happy", "팝콘 같이 먹자! 가운데 놓고 먹으면 되겠다."),
    S("shy", "근데 손이 닿으면... 아, 아냐. 아무것도 아냐."),
    N("영화가 시작되고 30분쯤 지났을 때, 내 주머니에서 휴대폰이 진동했다."),
  ], [
    C("무음으로 바꾸고 주머니에 넣는다.", "movie_incident", 2, 0, 3),
    R("화면을 확인한다.", risky("movie_incident"), -5, 5, 12),
    C("\"회사 단톡이야.\" 소율이에게 먼저 보여 준다.", "movie_incident", 4, 8, -5),
  ], { clock: "12월 6일 토요일|15:00" }), // 3번째 대사(진동)에서 지연 씨의 카톡이 온다 (texts.js 의 j3)

  movie_incident: ev("SAT · 영화관", "movie", [
    N("영화는 클라이맥스였다. 그런데 소율이가 내 소매를 꼭 잡았다."),
    S("sad", "...오빠, 아까 진동 울린 거 누구야? 영화 끝나고 말해 줄 거지?", { if: { obsessionLte: 44 } }),
    S("yandere", "아까 화면에 뜬 이름 봤어. 회식 사진 속 그 사람이랑 같은 이름이더라.", { if: { obsessionGte: 45 } }),
    N("스크린에서는 주인공이 이별을 고하는 장면이 흘러나왔다."),
  ], [
    C("소율이 손을 꼭 잡고 속삭인다. \"끝나고 다 얘기해 줄게. 지금은 같이 보자.\"", "date_end", 5, 0, -5),
    C("휴대폰을 건넨다. \"보고 싶으면 봐도 돼. 숨길 거 없어.\"", "date_end", 5, 12, -5),
    R("\"영화관에서 이러지 마. 나중에 얘기해.\"", risky("date_end"), -15, 5, 20),
  ], { incident: true, clock: "12월 6일 토요일|15:20" }),

  // ---- 놀이공원 ----
  park_event: ev("SAT · 놀이공원", "park", [
    S("sad", "고양이 카페는 다음에 가는 거다? ...그래도 놀이공원도 좋아. 오빠가 데려와 준 거니까.", { if: { hasFlags: ["soyul_pick"] } }),
    N("놀이공원은 주말답게 사람들로 가득했다. 소율이는 입구에서부터 내 팔을 꼭 붙잡았다."),
    S("happy", "오빠, 나 롤러코스터 처음이야. 무섭긴 한데... 오빠가 옆에 있으면 괜찮을 것 같아!"),
    N("한 시간 줄을 서고 롤러코스터에서 내렸을 때, 소율이의 얼굴이 새파랗게 질려 있었다."),
  ], [
    C("벤치에 앉히고 물을 사 온다.", "park_incident", 5, 0, -3),
    C("\"업어 줄까?\" 하고 장난을 친다.", "park_incident", 3, 0, -3),
    R("\"그러게 왜 탄다고 했어ㅋㅋ\"", risky("park_incident"), -8, 5, 8),
  ], { clock: "12월 6일 토요일|15:00" }),

  park_incident: ev("SAT · 놀이공원", "park", [
    N("물을 사 와 보니 벤치가 비어 있었다. 전화를 걸자 '전원이 꺼져 있어…'라는 안내가 흘러나왔다."),
    N("아까 소율이가 폰 배터리가 얼마 안 남았다고 했었다. 사람이 가득한 놀이공원 한복판에서, 소율이가 사라졌다.", { e: "surprised" }),
  ], [
    C("안내 데스크에 가서 방송을 부탁한다.", "park_found", 3, 0, 0),
    C("소율이가 좋아하는 솜사탕 가게 앞에서 기다려 본다.", "park_found", 5, 0, -3),
    C("소율이 이름을 부르며 사방으로 찾아다닌다.", "park_found", 4, 0, -4),
  ], { incident: true, clock: "12월 6일 토요일|15:20" }),

  park_found: ev("SAT · 놀이공원", "park", [
    N("한참 뒤, 관람차 앞에서 낯익은 양갈래 머리가 보였다. 소율이는 쪼그려 앉아 있었다."),
    S("cry", "오빠...! 나 계속 여기 있었어... 폰도 꺼지고, 오빠도 안 보여서... 이제 나 두고 간 줄 알았어."),
  ], [
    C("소율이를 꼭 안는다. \"내가 어떻게 널 두고 가.\"", "ferris_event", 6, 0, -10),
    C("보조배터리로 폰을 충전해 주며 \"다음엔 서로 위치를 공유하자.\"", "ferris_event", 2, -10, -8),
    R("\"왜 가만히 있지 않았어? 나 얼마나 찾았는데.\"", risky("ferris_event"), -12, 5, 15),
  ], { clock: "12월 6일 토요일|16:00" }),

  ferris_event: ev("SAT · 관람차", "festival", [
    N("관람차가 천천히 올라가자 놀이공원의 불빛이 하나둘 켜졌다. 멀리서 불꽃놀이가 시작됐다."),
    S("shy", "...예쁘다. 오빠, 나 오늘 하루가 너무 길고 너무 좋았어."),
    S("sad", "있잖아, 나 가끔 이렇게 좋을 때 더 무서워. 끝나 버릴까 봐."),
  ], [
    C("\"끝나지 않아. 다음 주에도 그다음 주에도 같이 올 거야.\"", "date_end", 6, 0, -6, "promise"),
    C("\"무서울 때는 말해 줘. 그때마다 이렇게 손잡아 줄게.\"", "date_end", 2, -5, -8, "promise"),
    R("\"야경 봐봐ㅋㅋ 분위기 깨지 말고.\"", risky("date_end"), -5, 0, 5),
  ], { clock: "12월 6일 토요일|18:30" }),

  // ---- 데이트 끝 ----
  date_end: ev("SAT · 밤", "home", [
    N("소율이네 집 앞. 가로등 아래에서 소율이의 걸음이 느려졌다.", { if: { lacksFlags: ["outfit_asked"] } }),
    S("shy", "벌써 다 왔네... 오늘 진짜 좋았어. 근데 있잖아, 아직 들어가기 싫어.", { if: { lacksFlags: ["outfit_asked"] } }),
    // 데이트 전에 옷을 선물했으면
    S("happy", "오빠가 사 준 옷 입고 다니니까 오늘 하루 종일 기분 좋았어. 다들 나만 보는 것 같았다니까?", { if: { hasFlags: ["wearing"] } }),
    // 옷 이야기(outfit_ask_event)를 하고 왔으면
    N("문득 휴대폰의 「선물하기」 기능이 떠올랐다.", { if: { hasFlags: ["gift_hint"] } }),
    S("happy", "오빠가 골라 주는 옷이라니... 벌써 설레. 근데 있잖아, 그래서 아직 들어가기 싫어.", { if: { hasFlags: ["gift_hint"] } }),
    S("shy", "...오빠는 진짜 말을 예쁘게 해. 그래서 더 들어가기 싫어졌잖아.", { if: { hasFlags: ["outfit_asked"], lacksFlags: ["gift_hint"] } }),
  ], [
    {
      ...C("\"10분만 더 얘기하다 들어가자.\"", "photo_event", 4, 0, -4),
      aiHint: "아직 들어가기 싫다고 한 건 소율이고, 오빠가 그 마음을 알아주고 10분 더 같이 있어 주겠다고 해서 기쁘다. 시간을 정하거나 약속을 받아 내는 말은 하지 않는다.",
    },
    C("\"들어가서 씻고 톡해. 푹 자고.\"", "photo_event", 2, -5, -2),
    R("\"나도 피곤해서... 오늘은 들어가자.\"", risky("photo_event"), -8, 5, 10),
  ], {
    clock: "12월 6일 토요일|23:02",
    // 아직 옷을 선물한 적이 없으면 헤어지기 전에 소율이가 옷 이야기를 꺼낸다
    detour: [{ if: { lacksFlags: ["gifted", "outfit_asked"] }, to: "outfit_ask_event" }],
  }),

  // 데이트 끝, 헤어지기 전: 소율이가 옷 이야기를 꺼낸다 (엔딩에는 영향 없이 호감만 조금 오른다)
  outfit_ask_event: ev("SAT · 밤", "home", [
    N("소율이네 집 앞. 가로등 아래에서 소율이의 걸음이 느려졌다."),
    S("shy", "벌써 다 왔네... 오늘 진짜 좋았어."),
    S("shy", "있잖아... 나 맨날 비슷한 옷만 입잖아. 오빠한테 더 잘 보이고 싶은데, 오빠는 내가 어떤 옷 입어 줬으면 좋겠어?"),
  ], [
    H(C("\"내가 좋아하는 스타일로 골라서 선물해 줄게.\"", "date_end", 3, 0, 0), { flags: ["outfit_asked", "gift_hint"] }),
    H(C("\"나는 네가 뭘 입든 다 좋아ㅋㅋ 지금 옷도 잘 어울려!\"", "date_end", 3, 0, 0), { flags: ["outfit_asked"] }),
  ], { clock: "12월 6일 토요일|22:58", noAi: true }),


  // 영화관에 갔으면: 집에 들어간 뒤 소율이가 카톡으로 그때 찍은 사진을 보내 달라고 한다 (photo_event 의 detour)
  date_night_event: ev("SAT · 밤", "chat", [
    N("집에 들어와 씻고 나오자, 소율이에게서 카톡이 와 있었다."),
    S("happy", "오빠 잘 들어갔어? 오늘 진짜 재밌었어♡"),
    S("happy", "아 맞다! 아까 영화관에서 찍은 사진 보내 줘~ 나 팝콘 먹는 거 찍었지?"),
  ], [
    P("📷 사진을 골라 보낸다", {
      movie: {
        ...H(C("(영화관에서 찍은 사진을 보낸다)", "photo_event", 3, 0, -2), { flags: ["date_night", "sent:movie"] }),
        reply: "꺄 이 사진 너무 좋다ㅠㅠ 나 팝콘 먹는 거 언제 찍었어?! 바로 배경화면 했어♡",
      },
      old: { ...H(C("(2년 전 바다 사진을 보낸다)", "erased_event", -10, 20, 30), { flags: ["date_night"] }), reply: "......오빠. 이 사람 누구야?" },
      other: {
        ...H(C("(영화관 사진이 아닌 다른 사진을 보낸다)", "photo_event", -3, 3, 6), { flags: ["date_night"] }),
        reply: "오빠 이거 영화관 사진 아니잖아ㅋㅋ 팝콘 먹는 거 찍은 거 보내 줘!",
      },
    }),
    H(C("내일 보내 줄게. 오늘은 푹 자♡", "photo_event", 0, 0, 5), { flags: ["date_night"] }),
  ], { clock: "12월 6일 토요일|23:48", mode: "chat" }),

  // =========================================================
  // CH.3  수요일 — 인생네컷, 그리고 전 여자친구
  // =========================================================

  photo_event: ev("WED · 수요일 퇴근 후", "photo", [
    N("오늘은 소율이와의 평일 데이트. 수요일 퇴근 후, 소율이가 인생네컷 가게 앞에서 기다리고 있었다."),
    S("happy", "오빠, 오늘 컨셉은 뭘로 할까? 네 컷 다 다른 포즈로 찍을 거야. 첫 번째 포즈는 어떻게 하지?"),
  ], [
    C("둘이 손으로 하트를 만든다.", "ex_event", 5, 0, -3, "photo"),
    C("소율이 볼에 살짝 뽀뽀한다.", "ex_event", 8, 0, -4, "photo"),
    C("서로 얼굴을 가리고 장난을 친다.", "ex_event", 2, -3, -2),
  ], {
    clock: "12월 10일 수요일|18:40",
    // 지연 루트: 화요일 야근을 약속했고 충분히 가까워졌으면, 수요일 전에 야근 장면이 끼어든다
    detour: [
      { if: { hasFlags: ["movie"], lacksFlags: ["date_night"] }, to: "date_night_event" },
      { if: { hasFlags: ["overtime"], jiyeonGte: 40, lacksFlags: ["jiyeon_line", "j_seen"] }, to: "overtime_event" },
    ],
  }),

  ex_event: ev("WED · 수요일 퇴근 후", "photo", [
    N("촬영이 끝나고 사진이 나오기를 기다리는데, 부스 옆에서 익숙한 목소리가 들렸다."),
    X("하윤", "surprised", "...어? 오빠? 오랜만이다. 잘 지냈어?", { cast: "hayoon" }),
    N("소율이의 손이 천천히 내 팔을 감았다. 웃고 있었지만 눈은 웃지 않았다.", { e: "yandere" }),
    S("yandere", "안녕하세요. 오빠 여자친구 한소율이에요. ...하윤 씨, 맞죠?"),
    S("yandere", "오빠가 말 안 해줬는데 어떻게 아냐고요? 오빠 옛날 사진도, SNS도 다 찾아봤어요. 궁금해서요."),
  ], [
    C("\"응, 지금 사귀는 사람이야. 잘 지내.\" 소율이 손을 잡고 자리를 뜬다.", br([{ if: { anxietyGte: 55 }, to: "rain_event" }], "friends_event"), 5, 0, -5),
    C("가볍게 인사하고 소율이에게 \"사진 나왔다, 보자!\"", br([{ if: { anxietyGte: 55 }, to: "rain_event" }], "friends_event"), 2, -3, -3),
    // 전 여자친구와 반갑게 이야기하는 건 특히 위험하다 (문턱이 더 낮다)
    // 전 여자친구 앞이라 소율이는 그 자리에선 참는다 (서운함은 쌓이지만 바로 납치하지는 않는다)
    H(R("하윤과 반갑게 근황을 묻는다.", br([{ if: { anxietyGte: 55 }, to: "rain_event" }], "friends_event"), -20, 10, 25), { hayoon: 10 }),
  ], { incident: true, clock: "12월 10일 수요일|19:10" }),

  // 불안이 높을 때: 비 오는 밤
  rain_event: ev("THU · 비 오는 밤", "rain", [
    N("그날 밤부터 비가 쏟아졌다. 퇴근하고 나오자 회사 앞에 우산 하나를 든 소율이가 서 있었다."),
    S("sad", "오빠... 그날 이후로 계속 오빠 전 여자친구가 생각났어. 오빠 아직 그 사람 생각해? 나 하루 종일 그 생각만 했어."),
    N("우산을 내 쪽으로만 기울인 탓에 소율이의 어깨가 흠뻑 젖어 있었다."),
  ], [
    C("우산을 소율이 쪽으로 기울인다. \"지금 내 옆에 있는 사람은 너야.\"", "anniversary_event", 6, 0, -9),
    C("\"먼저 몸부터 말리자. 카페 들어가서 얘기해.\"", "anniversary_event", 2, -5, -5),
    {
      ...R("\"그만해. 전 여자친구 얘기 하루에 몇 번째야.\"", risky("anniversary_event"), -15, 5, 20),
      aiHint: "오빠가 짜증 내는 걸, 아직 전 여자친구를 못 잊어서 예민하게 구는 거라고 받아들이고 의심한다. 예: \"오빠 아직도 그 사람 못 잊은 거 아냐?\"",
    },
  ], { clock: "12월 11일 목요일|19:30" }),

  // 불안이 낮을 때: 친구 모임
  friends_event: ev("SAT · 친구 모임", "restaurant", [
    N("토요일 저녁. 친구들이 소율이를 소개해 달라고 해서 고깃집 모임에 데려왔다."),
    X("친구 민수", "shy", "와, 형 여친 진짜 예쁘시다. 주말에 불러도 형이 우리랑 안 놀아주는 이유가 다 있었네ㅋㅋ"),
    X("친구 민수", "normal", "근데 형, 예전엔 연락 잘 안 되기로 유명했잖아ㅋㅋ 전 여친들 엄청 힘들어했을걸?"),
    N("소율이의 손이 테이블 아래에서 내 소매를 꽉 쥐었다.", { e: "sad" }),
  ], [
    C("\"그건 옛날 얘기야. 지금은 소율이한테 제일 먼저 답장해.\"", "anniversary_event", 4, 8, -5),
    C("소율이 손을 잡고 \"야, 그런 얘기는 그만해.\"", "anniversary_event", 2, -3, -6),
    R("\"맞아ㅋㅋ 근데 그게 뭐.\" 하고 같이 웃는다.", risky("anniversary_event"), -10, 5, 15),
  ], { incident: true, clock: "12월 13일 토요일|18:30" }),


  // =========================================================
  // CH.4  100일
  // =========================================================

  anniversary_event: ev("SUN · 100일", "restaurant", [
    N("100일째 되는 날. 소율이가 예약한 레스토랑에는 작은 촛불이 켜져 있었다."),
    S("shy", "오빠, 우리 오늘 100일이야. 이거... 내가 만든 거야. 별로여도 버리지 마.", {
      mid: "오빠, 오늘 100일이야. 이거 내가 만든 건데... 오빠 가방에 항상 달고 다녀줄 거지?",
    }),
    N("작은 상자 안에는 소율이를 닮은 손바느질 인형 키링이 들어 있었다."),
  ], (() => {
    const to = ANNIV_NEXT;
    return [
      C("고마워. 가방에 달고 다닐게.", to, 8, 0, -5),
      // 아직 선물하지 않은 옷이 있으면: 100일 선물로 옷을 건넨다 (App 이 다음 옷을 골라 선물한다)
      {
        ...H(C("고마워. 사실 나도 준비했어. (포장한 옷 상자를 건넨다)", to, 8, 0, -5), { flags: ["gifted"] }),
        if: { lacksFlags: ["gift:all"] },
        gift: true,
        say: ["cry", "...옷이야? 오빠가 나 생각하면서 고른 거지? 나 내일부터 이거 매일 입을래. 진짜 고마워♡"],
        aiHint: "100일 선물로 오빠가 직접 고른 옷을 받아서 감동했다. 오빠 취향대로 입어 주겠다고 한다.",
      },
      // 선물을 은근히 거절하는 선택이라 소율이를 서운하게 한다
      R("음... 이런 인형은 내 가방에 안 어울리는데...", risky(to), -10, 3, 15),
      // 100일까지 잊을 만큼 마음이 식었으면(호감 35 미만) 붙잡지 않고 놓아 버린다
      R("...100일이었구나. 미안, 깜빡했어.", risky(to, KIDNAP_IF.map((c) => ({ ...c, affectionGte: 35 }))), -20, 5, 25),
    ];
  })(), {
    clock: "12월 14일 일요일|18:00",
    detour: [
      // 하윤이와 통화하기로 했으면 100일 전날 밤의 통화가 먼저
      { if: { hasFlags: ["hayoon_call"], lacksFlags: ["h_called", "hayoon_line"] }, to: "hayoon_call_event" },
      // 소율이가 많이 눈치챘으면, 100일 선물 대신 캡처 앨범
      { if: { suspicionGte: 40, lacksFlags: ["album"] }, to: "album_event" },
    ],
  }),

  // 호감도가 높고 불안이 낮을 때만 등장
  confession_event: ev("SUN · 100일", "restaurant", [
    S("sad", "오빠... 나 사실 오빠한테 연락이 없으면 무서워. 버려질까 봐. 이상한 거 알아."),
    S("shy", "그래도 오빠가 곁에 있어 줘서 조금씩 괜찮아지고 있어."),
  ], [
    C("무서울 때는 말해 줘. 같이 방법을 찾아보자.", "late_night_event", 5, -15, -10, "talk"),
    C("나도 불안할 때가 있어. 서로 연락하는 시간을 정해 볼까?", "late_night_event", 5, -10, -5, "talk"),
    C("그럴 때마다 내가 다 받아 줄게. 걱정하지 마.", "late_night_event", 4, 15, -5),
  ], { clock: "12월 14일 일요일|19:30" }),

  // 집착도가 높을 때: 도어락
  sick_event: ev("MON · 감기", "room", [
    N("100일 데이트를 마치고 돌아온 밤, 으슬으슬 춥더니 열이 39도까지 올랐다."),
    N("소율이에게 '나 감기 심하게 걸린 것 같아… 약 먹고 먼저 잘게'라고 카톡을 보내 놓고, 그대로 잠이 들었다."),
    N("다음 날 아침, 이불 속에서 끙끙 앓고 있는데 현관에서 도어락 소리가 났다."),
    S("happy", "오빠 아프다길래 죽 사 왔어! 아, 비밀번호는 지난번에 오빠가 누르는 거 봤어. 놀라지 마."),
  ], [
    C("\"고마워. 근데 비밀번호는 바꿀게. 이건 서로 지켜야 할 선이야.\"", "late_night_event", 0, -15, 5, "sick"),
    C("\"정말 고마워. 죽 잘 먹을게.\"", "late_night_event", 5, 15, -5, "sick"),
    R("\"남의 집에 어떻게 그냥 들어와?!\"", risky("late_night_event"), -15, 5, 20, "sick"),
  ], { incident: true, clock: "12월 15일 월요일|08:30" }),

  late_night_event: ev("MON · 밤", "night", [
    N("샤워를 마치고 나오니 휴대폰 화면에 카톡 알림이 가득 쌓여 있었다.", { if: { anxietyGte: 30 } }),
    // 아픈 날(감기 사건을 겪은 날)에는 걱정과 의심이 섞인다
    S("sad", "오빠 뭐해?", { fx: "storm", storm: timeline("22:41", NIGHT_GAPS, SICK_NIGHT_STORM), cover: SICK_NIGHT_STORM, if: { anxietyGte: 30, suspicionLte: 39, hasFlags: ["sick"] } }),
    S("sad", "오빠 뭐해?", { fx: "storm", storm: timeline("22:41", NIGHT_GAPS, NIGHT_STORM), cover: NIGHT_STORM, if: { anxietyGte: 30, suspicionLte: 39, lacksFlags: ["sick"] } }),
    S("yandere", "오빠 뭐해?", { fx: "storm", storm: timeline("22:41", NIGHT_GAPS, SUSPECT_NIGHT_STORM), cover: SUSPECT_NIGHT_STORM, if: { anxietyGte: 30, suspicionGte: 40 } }),
    N("하루가 끝나가는 밤. 휴대폰이 짧게 울렸다.", { if: { anxietyLte: 29 } }),
    S("cute", "오빠... 자?"),
    S("cute", "나는 아직 안 자...", {
      mid: "나는 아직 안 자... 오빠도 안 자고 있지?",
      high: "아직 안 자지? 나 두고 먼저 자면 안 돼.",
    }),
  ], [
    C("왜 안 자고 있어? 무슨 일 있어?", "check_ending", 5, 0, -5),
    C("나도 아직 안 잤어. 조금 더 얘기할까?", "check_ending", 8, 0, -4),
    R("이제 자자. 내일 얘기하면 안 될까?", risky("check_ending"), -8, 5, 20),
  ], { clock: "12월 15일 월요일|23:02", mode: "chat" }),


  // =========================================================
  // 지연 · 하윤 루트 (메시지 앱에서 두 사람에게 직접 답장한 결과)
  // 메시지와 답장: data/texts.js. 여기는 그 결과로 끼어드는 장면들이다.
  // =========================================================

  // ---- 소율이가 내 폰을 봤다 (weekend_plan 의 detour) ----
  peek_event: ev("SAT · 토요일 데이트", "plaza", [
    N("약속 장소. 잠깐 화장실에 다녀오니, 벤치에 두고 간 내 휴대폰을 소율이가 들고 있었다.", { e: "normal" }),
    S("happy", "오빠 폰 계속 울리길래~ 내가 대신 봐 줬어."),
    S("yandere", "근데 오빠, '지연 씨 덕분에 살았어요ㅎㅎ'... 이건 뭐야? 'ㅎㅎ'는 왜 붙여? 나한테는 'ㅇㅇ'만 보내면서.", { if: { hasFlags: ["j_warm1"] } }),
    S("yandere", "회의 시간에 졸았던 것도 지연 씨는 알고, 나는 몰랐네?", { if: { hasFlags: ["j_warm1"] } }),
    S("sad", "...지연 씨랑은 카톡 자주 해?", { if: { lacksFlags: ["j_warm1"] } }),
  ], [
    H(C("\"같은 팀 동료야. 회사 얘기한 거야.\"", "weekend_plan", 0, 5, 5), { suspicion: -5, flags: ["peek"] }),
    H(R("\"내 폰을 왜 마음대로 봐? 그건 선 넘은 거야.\"", risky("weekend_plan"), -10, 5, 15), { suspicion: 10, flags: ["peek"] }),
    H(C("\"신경 쓰였구나. 앞으로 지연 씨랑은 회사에서만 얘기할게.\"", "weekend_plan", 3, 10, -8), { suspicion: -15, jiyeon: -10, flags: ["peek"] }),
  ], { clock: "12월 6일 토요일|13:50" }),

  // ---- 지연 루트: 화요일 야근 (photo_event 의 detour) ----
  overtime_event: ev("TUE · 화요일 야근", "office", [
    N("화요일 밤. 발표 준비를 마치고 나니 사무실에는 지연 씨와 나 둘만 남아 있었다."),
    X("지연", "happy", "다 끝났다~ 대리님 덕분에 생각보다 일찍 끝났어요."),
    X("지연", "shy", "...저, 근데요. 이런 말 해도 될지 모르겠는데요."),
    N("그때 휴대폰 화면이 켜졌다. 소율이였다."),
    N("「오빠 아직 회사야? 불 켜진 창문 보여. 3층 맞지?」"),
  ], [
    H(C("지연 씨의 말을 끝까지 듣는다.", "confess_event", -3, 0, 10), { jiyeon: 15, suspicion: 15, flags: ["j_seen"] }),
    H(C("\"잠깐만요.\" 소율이에게 답장한다. \"응, 이제 나가.\"", "photo_event", 3, 5, -5), { suspicion: 5, flags: ["j_seen"] }),
    H(C("\"지연 씨, 늦었어요. 내일 얘기해요.\" 하고 먼저 나간다.", "photo_event", 2, 0, -3), { jiyeon: -10, flags: ["j_seen", "jiyeon_line"] }),
  ], { clock: "12월 9일 화요일|21:40", cast: "jiyeon" }),

  confess_event: ev("TUE · 화요일 야근", "office", [
    X("지연", "shy", "대리님 좋아해요. 여자친구 있으신 거 알아요. 그래서 그냥... 말만 하고 싶었어요."),
    X("지연", "sad", "대답 안 하셔도 돼요. 내일부터는 원래대로 할게요."),
    N("휴대폰이 다시 울렸다. 이번에는 멈추지 않았다."),
  ], [
    H(C("\"...저도 지연 씨가 좋아요. 소율이랑은 정리할게요.\"", "breakup_event", -10, 0, 10), { jiyeon: 20, flags: ["jiyeon_route"] }),
    H(C("\"고마워요. 그래도 저는 여자친구가 있어요.\"", "photo_event", 3, 0, 0), { jiyeon: -20, flags: ["jiyeon_line"] }),
    H(C("대답 대신 소율이의 전화를 받는다.", "photo_event", 2, 5, 0), { suspicion: 10, flags: ["jiyeon_line"] }),
  ], { clock: "12월 9일 화요일|21:50", cast: "jiyeon" }),

  breakup_event: ev("WED · 수요일 밤", "home", [
    N("다음 날 저녁. 소율이를 집 앞으로 불러냈다."),
    S("happy", "오빠가 먼저 보자고 한 거 처음이다~ 무슨 일이야?"),
    N("헤어지자는 말을 꺼내자, 소율이의 얼굴에서 웃음이 천천히 사라졌다.", { e: "normal" }),
    S("yandere", "...지연 씨 때문이지?"),
    S("yandere", "어제 3층 창문. 불 꺼질 때까지 다 봤어.", { if: { suspicionGte: 30 } }),
  ], [
    H(C("\"응. 미안해. 거짓말은 하기 싫어.\"", BREAKUP_NEXT, -10, 0, 10), { suspicion: 10 }),
    C("\"지연 씨 때문이 아니야. 우리 둘 문제야.\"", BREAKUP_NEXT, -5, 5, 5),
    R("\"그런 거 아니라니까. 그만 좀 의심해.\"", risky(BREAKUP_NEXT), -15, 10, 20),
  ], { clock: "12월 10일 수요일|20:00" }),

  // 히든 「약속해」: 지연 씨가 몰래 도움을 청한다 (지연 씨와의 카톡)
  sos_event: ev("THU · 새벽", "chat", [
    N("헤어지자고 말한 다음 날 새벽 2시. 잠결에 휴대폰이 울렸다. 지연 씨였다."),
    X("지연", "sad", "대리님 주무세요...?"),
    X("지연", "sad", "저 지금 소율 씨 집이에요. 할 얘기가 있다고 하셔서 퇴근길에 왔는데"),
    X("지연", "sad", "문이 안 열려요. 밖에서 잠겨 있어요"),
    X("지연", "sad", "도와주세요"),
    X("지연", "sad", "소율 씨한테는 제가 연락한 거 말하지 마세요 제발"),
  ], [
    C("알겠어요. 제가 소율이한테 연락해 볼게요.", "promise_call_event", 0, 0, 0),
    H(C("지금 갈게요. 조금만 버텨요.", "promise_call_event", 0, 0, 0), { flags: ["rush"] }),
    H(C("112에 신고할게요.", "promise_call_event", 0, 0, 0), { flags: ["police"] }),
  ], { clock: "12월 11일 목요일|02:14", mode: "chat", with: "jiyeon", cast: "jiyeon" }),

  promise_call_event: ev("THU · 새벽", "night", [
    N("소율이에게 전화를 걸려는 순간, 소율이에게서 먼저 전화가 왔다.", { if: { lacksFlags: ["rush", "police"] } }),
    N("택시를 잡으려고 현관을 나서는데, 소율이에게서 전화가 왔다.", { if: { hasFlags: ["rush"] } }),
    N("112를 누르려는 순간 화면이 바뀌었다. 소율이에게서 전화가 왔다.", { if: { hasFlags: ["police"] } }),
    S("happy", "응~ 오빠? 이 시간에 안 자고 뭐 해?"),
    S("cute", "아, 지연 씨? 지금 우리 집에 있어~ 같이 얘기 좀 하고 있었어."),
    S("normal", "오빠가 날 놔두고 자꾸 지연씨한테 관심을 보이는 것 같아서~"),
    S("yandere", "이제 지연씨랑 대화 안한다고 약속해."),
    S("yandere", "안 그럼 소율이가 어떻게 할 지 몰라..."),
  ], [
    C("...약속할게. 그러니까 지연 씨 보내 줘.", "pinky_event", 0, 10, -10),
    C("지금 당장 문 열어. 안 그러면 경찰 부를 거야.", "pinky_event", -5, 10, 10, "threat"),
  ], { clock: "12월 11일 목요일|02:17", mode: "call" }),

  // ---- 하윤 루트: 토요일 밤의 통화 (anniversary_event 의 detour) ----
  hayoon_call_event: ev("SAT · 토요일 밤", "night", [
    N("토요일 밤 11시 50분. 하윤이에게서 전화가 왔다."),
    X("하윤", "normal", "오빠... 늦었는데 받아 줘서 고마워."),
    X("하윤", "sad", "나 그때 오빠가 연락 안 돼서 헤어진 거... 사실 오빠 탓만은 아니었어. 나도 서운하다고 말을 안 했으니까."),
    N("통화하는 동안 카톡 알림이 연달아 떴다."),
    X("하윤", "shy", "...오빠, 우리 그때 바다 갔던 거 기억나? 나 요즘 그 생각을 자주 해."),
  ], [
    H(C("\"...나도 가끔 생각했어.\"", "anniversary_event", -5, 0, 10), { hayoon: 20, suspicion: 15, flags: ["h_called"] }),
    H(C("\"말해 줘서 고마워. 이제 각자 잘 지내자.\"", "anniversary_event", 2, 0, 0), { hayoon: -20, flags: ["h_called", "hayoon_line"] }),
    H(C("\"소율이한테 연락이 와서... 끊을게.\"", "anniversary_event", 3, 5, -3), { suspicion: 5, flags: ["h_called"] }),
  ], { clock: "12월 13일 토요일|23:50", mode: "call", with: "hayoon", cast: "hayoon" }),

  // ---- 소율이의 100일 선물: 캡처 앨범 (anniversary_event 의 detour) ----
  album_event: ev("SUN · 100일", "restaurant", [
    N("100일 레스토랑. 자리에 앉자마자 소율이가 휴대폰을 내밀었다."),
    S("happy", "오빠, 100일 선물 먼저 보여 줄게. 짠~"),
    N("사진첩 앨범 하나. 제목은 「오빠 정리할 것」. 안에는 내 카톡 캡처가 빼곡했다.", { e: "yandere" }),
    S("yandere", "지연 씨랑 한 카톡, 전부 다 있어. 'ㅎㅎ'도, 이모티콘도.", { if: { jiyeonGte: 15 } }),
    S("yandere", "하윤 씨랑 토요일 밤에 통화한 것도. 23시 50분부터 31분 12초.", { if: { hasFlags: ["h_called"], lacksFlags: ["hayoon_line"] } }),
    S("yandere", "하윤 씨 카톡도 있어. '나도 반가웠어'... 오빠, 나한텐 그런 말 잘 안 하잖아.", { if: { hasFlags: ["h_warm1"], lacksFlags: ["h_called"] } }),
    S("lovesick", "오빠, 100일 선물로 이거 같이 지우자. 오빠가 직접, 하나씩."),
  ], [
    H(C("소율이가 보는 앞에서 하나씩 지운다.", "anniversary_event", 3, 15, -10), { suspicion: -25, jiyeon: -15, hayoon: -15, flags: ["album", "jiyeon_line", "hayoon_line"] }),
    H(R("\"이걸... 언제 다 캡처했어?\"", risky("anniversary_event"), -10, 10, 15), { flags: ["album"] }),
    H(C("\"지우는 건 내가 정할게. 대신 솔직하게 다 얘기할게.\"", "anniversary_event", 2, -5, 5), { suspicion: -10, flags: ["album"] }),
  ], { clock: "12월 14일 일요일|17:55" }),

  // ---- 하윤 루트: 100일 저녁의 바다 ----
  sea_choice_event: ev("SUN · 100일", "restaurant", [
    N("디저트가 나오기 전, 잠깐 화장실에 들렀다. 하윤이에게서 사진이 한 장 와 있었다. 밤바다였다."),
    N("2년 전 그 데크. 그때도 바람이 많이 불었다."),
    N("자리로 돌아가면, 소율이가 100일 케이크에 초를 꽂고 기다리고 있을 것이다."),
  ], [
    H(C("그대로 레스토랑을 나와 택시를 잡는다.", br([{ if: { suspicionGte: 50 }, to: "nonumber_event" }], "sea_event"), -30, 0, 30), { flags: ["hayoon_route"] }),
    H(C("휴대폰을 주머니에 넣고 자리로 돌아간다.", ANNIV_AFTER, 3, 0, -3), { hayoon: -15, flags: ["hayoon_line"] }),
  ], { clock: "12월 14일 일요일|19:40", cast: "none" }),


  // ---- 두 사람의 루트 엔딩: 대사를 다 보면 엔딩으로 ----

  office_event: {
    chapter: "몇 달 뒤", bg: "office", clock: "몇 달 뒤|08:50", ending: "office", endingCheck: true, cast: "jiyeon",
    lines: [
      N("소율이는 생각보다 담담했다. 마지막 카톡은 「응. 잘 지내, 오빠」 한 줄이었다."),
      N("몇 달 뒤, 나는 지연 씨와 사귀게 됐다. 팀 사람들은 아직 모른다."),
      N("지연 씨는 다정하다. 답장이 늦어도 서운해하지 않는다. ...그게 가끔은 이상하게 허전하다."),
      N("그리고 가끔, 회사 앞 편의점 유리창 너머로 익숙한 양갈래 머리가 보이는 것 같다."),
    ],
  },

  allhands_event: {
    chapter: "THU · 목요일 아침", bg: "office", clock: "12월 11일 목요일|09:02", ending: "allhands", endingCheck: true, cast: "none",
    lines: [
      N("다음 날 아침 9시 2분. 회사 전체 메일이 한 통 왔다."),
      N("제목: 「[공유] 기획팀 김지연 님과 나눈 대화」. 보낸 사람은 내 계정이었다."),
      N("첨부 파일은 캡처 47장. 'ㅎㅎ' 하나까지 빠짐없이."),
      N("내 메일 비밀번호를 아는 사람은 한 명뿐이다."),
      S("happy", "오빠~ 출근 잘 했어? 오늘 회사 사람들이 오빠한테 관심 엄청 많겠다♡", { cast: "soyul" }),
    ],
  },

  pinky_event: {
    chapter: "THU · 목요일", bg: "office", clock: "12월 11일 목요일|09:00", ending: "pinky", endingCheck: true, cast: "none",
    lines: [
      N("30분 뒤, 지연 씨에게서 카톡이 왔다. 「집에 왔어요. 아무 일도 없었어요. 정말이에요.」"),
      N("경찰은 오지 않았다. 신고는 접수되지 않은 걸로 되어 있었다.", { if: { hasFlags: ["police"] } }),
      N("다음 날 지연 씨는 아무 일 없었다는 듯 출근했다."),
      N("하지만 다시는 내 눈을 마주치지 않았다. 메신저 친구 목록에서 「김지연 (회사)」는 사라져 있었다."),
      S("cute", "오빠~ 약속 지켜 줘서 고마워♡ 새끼손가락 걸었다?", { cast: "soyul" }),
    ],
  },

  sea_event: {
    chapter: "SUN · 밤바다", bg: "sea", clock: "12월 14일 일요일|22:10", ending: "sea", endingCheck: true, cast: "hayoon",
    lines: [
      N("밤바다. 하윤이는 2년 전 그 자리에 서 있었다."),
      X("하윤", "shy", "...진짜 왔네. 오빠 원래 이런 거 못 하는 사람이잖아."),
      X("하윤", "normal", "우리 이번엔 연락 잘하자. 서운하면 서운하다고 말하고."),
      N("그날 밤, 소율이의 번호를 차단했다."),
      N("그런데 그 뒤로 매일 밤 11시 2분이면, 모르는 번호로 문자가 한 통 온다. 「오빠 뭐해?」"),
      N("하윤이의 답장이 조금만 늦어도, 나는 자꾸 휴대폰을 확인하게 됐다."),
    ],
  },

  nonumber_event: {
    chapter: "SUN · 밤바다", bg: "sea", clock: "12월 14일 일요일|22:10", ending: "nonumber", endingCheck: true,
    lines: [
      N("택시에서 내렸을 때, 바닷가에는 아무도 없었다.", { cast: "none" }),
      N("하윤이에게 전화를 걸었다. 「지금 거신 번호는 없는 번호입니다.」", { cast: "none" }),
      N("등 뒤에서 모래 밟는 소리가 났다.", { e: "normal" }),
      S("happy", "오빠, 케이크도 안 먹고 어디 갔나 했잖아~"),
      S("cute", "그 사람 이민 갔대~ 번호도 바꿨고."),
      S("lovesick", "이제 오빠한텐 소율이밖에 없지?", { fx: "zoom" }),
    ],
  },


  // =========================================================
  // 납치·감금 엔딩: 소율이를 서운하게 하는 선택(risky)에서 수치가 높으면 어디서든 끌려온다
  // 대사를 다 보면 선택지 없이 바로 엔딩으로 간다 (ending: 엔딩 id)
  // =========================================================

  // 함께 있을 때: 눈앞이 핑 돌며 정신을 잃는다
  kidnap_event: {
    chapter: "???",
    bg: "darkroom",
    clock: "날짜 모름|03:33",
    endingCheck: true,
    ending: "kidnap",
    lines: [
      // 정신을 잃는 순간에는 함께 있던 장소가 그대로 흔들리며 흐려진다
      N("어...? 갑자기 눈앞이 핑 돌더니 시야가 흐려졌다.", { fx: "faint", e: "yandere", bg: "prev" }),
      N("정신을 차려 보니 어느 어두컴컴한 방 안이었다.", { fx: "wake", e: "yandere" }),
      S("yandere", "오빠, 일어났어?"),
      S("sad", "오빠가 자꾸 다른 사람들만 신경 쓰길래... 소율이도 어쩔 수 없었어ㅠ"),
      S("lovesick", "우리 앞으로는 평생 둘이서만 함께 하는 거야~", { fx: "zoom" }),
    ],
  },

  // 떨어져 있을 때(카톡·전화 중): 그날 밤 잠들었다가 깨어 보니 끌려와 있다
  kidnap_alone_event: {
    chapter: "???",
    bg: "darkroom",
    clock: "날짜 모름|03:33",
    endingCheck: true,
    ending: "kidnap",
    lines: [
      N("그날 밤, 휴대폰을 내려놓고 그대로 잠이 들었다.", { fx: "faint", e: "yandere", bg: "night" }),
      N("눈을 떠 보니 내 방이 아니었다. 어느 어두컴컴한 방 안이었다.", { fx: "wake", e: "yandere" }),
      S("yandere", "오빠, 일어났어?"),
      S("sad", "오빠가 자꾸 다른 사람들만 신경 쓰길래... 소율이도 어쩔 수 없었어ㅠ"),
      S("lovesick", "우리 앞으로는 평생 둘이서만 함께 하는 거야~", { fx: "zoom" }),
    ],
  },


  // 히든 루트: 사진첩 맨 아래의 2년 전 사진(하윤이와 바다)을 소율이에게 보내 버렸다
  erased_event: {
    chapter: "???",
    bg: "night",
    clock: "날짜 모름|23:40",
    ending: "erased",
    endingCheck: true,
    lines: [
      N("보내기를 누르고 나서야 알았다. 내가 보낸 건 2년 전, 하윤이와 바다에서 찍은 사진이었다."),
      S("normal", "......"),
      S("yandere", "오빠. 이 사람 누구야? 왜 아직도 이런 사진을 갖고 있어?"),
      N("그날 밤, 소율이는 아무 말 없이 우리 집에 찾아왔다. 그리고 내 휴대폰을 가져갔다."),
      S("lovesick", "오빠 폰은 소율이가 정리해 줄게. 필요 없는 건 전부 지우자~"),
      N("다음 날 아침. 사진첩에는 소율이와 찍은 사진만 남아 있었다. 연락처도, 메시지도 전부."),
    ],
  },


  // =========================================================
  // 엔딩 판정 (data/endings.js 에서 결정한다)
  // =========================================================

  check_ending: {
    chapter: "",
    bg: "night",
    lines: [],
    endingCheck: true,
  },

};

// 소율이가 외출 준비를 하고 나오는 장면: 선물받은 옷은 이런 장면이나 다음 날부터 입고 나온다
// (데이트 도중에 선물하면 그 자리에서 갈아입지 않는다)
for (const id of [
  "morning_visit_event", "company_event", "weekend_plan", "photo_event", "rain_event",
  "friends_event", "album_event", "anniversary_event", "breakup_event",
]) story[id].dressUp = true;

// 선물한 옷을 처음 입고 나오는 장면의 대사를 직접 쓴 사건 (App 이 옷 소개 대사를 덧붙이지 않는다)
for (const id of ["weekend_plan", "date_end", "peek_event"]) story[id].outfitIntro = false;

// 카톡·전화 중(소율이와 떨어져 있을 때)의 선택에서 납치로 이어지면, 그 자리에서 정신을 잃는 대신
// 그날 밤 잠들었다가 깨어 보니 끌려와 있는 장면으로 보낸다.
for (const event of Object.values(story)) {
  if (event.mode !== "chat" && event.mode !== "call") continue;
  for (const choice of event.choices ?? []) {
    if (typeof choice.next === "string") continue;
    for (const b of choice.next.branches) if (b.to === "kidnap_event") b.to = "kidnap_alone_event";
  }
}


export default story;
