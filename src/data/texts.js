// 소율이 말고 다른 사람에게서 오는 메시지 (폰의 메시지 앱에서 직접 답장할 수 있다)
//
//   id       메시지 이름 (답장하면 flag "re:<id>" 가 남는다)
//   who      보낸 사람 (contacts.js)
//   at       도착하는 사건 id (여러 곳이면 목록. 한 판에 한 번만 온다)
//   line     그 사건의 몇 번째 대사에서 오는지 (기본 0)
//   if       도착 조건 (engine.matches 형식. 숨은 수치 jiyeon / hayoon / suspicion 도 쓸 수 있다)
//   seen     이 사건을 지나왔을 때만 온다
//   unseen   이 사건을 지나왔으면 오지 않는다
//   text     메시지 (목록이면 여러 개가 연달아 온다. 소율이의 메시지처럼 답장이 없는 것도 있다)
//   replies  답장 선택지. 아무것도 안 고르고 넘어가면 '읽씹'이다 (수치 변화 없음)
//            { text, delta: { jiyeon, hayoon, suspicion, affection, … }, flag, answer }
//            answer: 상대의 답장 (글자, 또는 { text: 다른 메시지 id } 로 답장할 수 있는 메시지를 다시 보낸다)
//
// 숨은 수치
//   jiyeon / hayoon  다정하게 답할수록 오른다 → 루트로 갈라지는 조건 (story.js 의 detour)
//   suspicion        소율이가 눈치챈 정도 → 소율이가 폰을 훔쳐보거나 캡처를 모아 오는 장면, 배드 엔딩 조건
//
// 선을 긋는 답장은 jiyeon_line / hayoon_line 을 남긴다 (그 사람의 루트와 메시지가 끝난다)

const T = (id, who, at, text, replies = [], opts = {}) => ({ id, who, at, text, replies, ...opts });
const r = (text, delta = {}, opts = {}) => ({ text, delta, ...opts });

export const TEXTS = [
  // ---------------- 지연 (회사 동료) ----------------

  // 소율이가 "회사 맞지? 볼펜 사진 보내 줘"라고 하는 그 시각에 온다
  T("j1", "jiyeon", "pen_event", "대리님 아까 회의 때 조셨죠 ㅋㅋㅋ 제가 팀장님 시선 막아 드렸어요 😎", [
    r("ㅋㅋㅋ 들켰네요. 지연 씨 덕분에 살았어요ㅎㅎ", { jiyeon: 15, suspicion: 10 }, { flag: "j_warm1", answer: "고마우면 다음에 커피 한 잔 사 주세요~ ☕" }),
    r("앗 감사해요 ㅋㅋ", { jiyeon: 5, suspicion: 3 }, { answer: "ㅋㅋㅋ 별말씀을요!" }),
    r("...다음부턴 그냥 깨워 주세요.", { jiyeon: -5 }, { answer: "넵! 😅" }),
  ]),

  // 소율이와 데이트하러 만난 약속 장소에서 (회사 앞에서 지연 씨를 마주친 날은 j2c)
  T("j2", "jiyeon", "weekend_plan", "주말 잘 보내고 계세요? 저 회사 들렀다가 대리님 자리 화분에 물 주고 왔어요 🌱", [
    r("헉 감사해요 ㅎㅎ 지연 씨밖에 없네요", { jiyeon: 15, suspicion: 10 }, { flag: "j_warm2", answer: "ㅎㅎ 대리님 화분에 새잎 났더라고요 🌱 월요일에 보세요!" }),
    r("감사합니다! 좋은 주말 보내세요", { jiyeon: 5, suspicion: 3 }),
    r("주말엔 연락 안 주셔도 괜찮아요.", { jiyeon: -10 }, { flag: "jiyeon_line", answer: "아 넵! 죄송해요 😥" }),
  ], { unseen: "coworker_event", if: { lacksFlags: ["jiyeon_line"] } }),

  // 회사 앞에서 소율이와 함께 지연 씨를 마주친 날: 헤어진 뒤 바로 온다
  T("j2c", "jiyeon", "weekend_plan", "대리님 아까 여자친구분이랑 계신데 제가 눈치 없이 말 걸었죠? 😅 혹시 저 실수한 거 없죠?", [
    r("아뇨 전혀요. 오히려 제가 미안해요. 놀라셨죠?", { jiyeon: 10, suspicion: 5 }, { answer: "조금요 ㅎㅎ 근데 대리님이 미안하실 건 없죠!" }),
    r("괜찮아요 ㅎㅎ", { jiyeon: 5 }),
    r("네, 여자친구예요. 신경 쓰지 마세요.", { jiyeon: -10 }, { flag: "jiyeon_line", answer: "넵! 실례했습니다 🙇‍♀️" }),
  ], { seen: "coworker_event", if: { lacksFlags: ["jiyeon_line"] } }),

  // 영화관에서, 소율이 바로 옆에서 울린다
  T("j3", "jiyeon", "movie_event", "다음 주 팀 회식 참석 체크해야 해서요~ 오실 거죠? 🙂", [
    r("당연하죠 ㅎㅎ 지연 씨 옆자리 맡아 주세요", { jiyeon: 15, suspicion: 15 }, { flag: "j_warm3", answer: "ㅋㅋㅋ 넵 맡아 둘게요!" }),
    r("네, 참석할게요", { jiyeon: 5, suspicion: 5 }),
    r("주말이라 월요일에 답드릴게요", { jiyeon: -5 }),
  ], { line: 3, if: { lacksFlags: ["jiyeon_line"] } }),

  // 지연 루트의 갈림길: 화요일 야근 (story.js 의 photo_event detour → overtime_event)
  T("j5", "jiyeon", "date_end", "아 맞다, 팀장님이 다음 주 발표 우리 둘이 준비하래요 😅 화요일 저녁에 같이 남으실 수 있어요?", [
    r("좋아요. 끝나고 밥도 먹어요", { jiyeon: 15, suspicion: 5 }, { flag: "overtime", answer: "좋아요!! 맛집 찾아 둘게요 ㅎㅎ" }),
    r("네, 회의실 잡아 둘게요", { jiyeon: 5 }, { flag: "overtime", answer: "감사해요 대리님 🙏" }),
    r("낮에 최대한 끝내 봐요", { jiyeon: -10 }, { answer: "앗 넵 그게 낫겠네요!" }),
  ], { line: 1, if: { jiyeonGte: 20, lacksFlags: ["jiyeon_line"] } }),

  // 소율이가 지연 씨에게 몰래 연락했다 (지연 씨와 마주 앉은 화요일 야근 중에는 오지 않고, 다음 날 저녁에 온다)
  T("j6", "jiyeon", "photo_event", "대리님... 혹시 소율 씨라는 분 아세요? 저한테 인스타 DM이 왔어요. 제 사진을 하나하나 캡처해서 보내셨는데... 괜찮으신 거죠?", [
    r("정말 죄송해요. 제가 얘기해 볼게요.", { jiyeon: 5, suspicion: 5 }),
    r("신경 쓰지 마세요. 별일 아니에요.", { jiyeon: 0, suspicion: 5 }),
    r("...지연 씨, 당분간 연락하지 말아요.", { jiyeon: -20 }, { flag: "jiyeon_line", answer: "...네. 알겠어요." }),
  ], { if: { suspicionGte: 35, jiyeonGte: 15, lacksFlags: ["jiyeon_line"] } }),


  // ---------------- 하윤 (전 여자친구) ----------------

  // 인생네컷에서 마주친 뒤
  T("h1", "hayoon", ["rain_event", "friends_event"], "그날 오랜만에 봐서 반가웠어. 여자친구분... 오빠 많이 좋아하시더라.", [
    r("나도 반가웠어. 잘 지내는 것 같아서 다행이다", { hayoon: 15, suspicion: 5 }, { flag: "h_warm1", answer: "응 ㅎㅎ 오빠도." }),
    r("응 ㅎㅎ 잘 지내", { hayoon: 5 }),
    r("하윤아, 이제 연락은 안 하는 게 좋을 것 같아", { hayoon: -20 }, { flag: "hayoon_line", answer: "...응. 알겠어. 미안." }),
  ]),

  // 비 오는 밤: 소율이가 우산을 들고 기다리던 그때
  T("h2", "hayoon", "rain_event", "비 온다. 우리 예전에 우산 하나 같이 쓰다가 둘 다 홀딱 젖었던 거 기억나?", [
    r("기억나 ㅋㅋ 그때 너 감기 걸렸잖아", { hayoon: 15, suspicion: 10 }, { flag: "h_warm2", answer: { text: "h3" } }),
    r("그랬나? ㅎㅎ", { hayoon: 5 }),
    r("하윤아, 이런 얘기는 안 하는 게 좋을 것 같아", { hayoon: -15 }, { flag: "hayoon_line", answer: "...그렇지. 미안." }),
  ], { line: 2, if: { lacksFlags: ["hayoon_line"] } }),

  // 친구 모임: 예전엔 하윤이도 그 자리에 있었다
  T("h2f", "hayoon", "friends_event", "민수가 인스타에 올린 단체 사진 보니 우리 다같이 가던 단골 고깃집 갔더라? 예전엔 나도 거기 있었는데.", [
    r("ㅋㅋ 그때 재밌었지. 너도 잘 지내지?", { hayoon: 15, suspicion: 10 }, { flag: "h_warm2", answer: { text: "h3" } }),
    r("ㅋㅋ 그러게", { hayoon: 5 }),
    r("하윤아, 이런 얘기는 안 하는 게 좋을 것 같아", { hayoon: -15 }, { flag: "hayoon_line", answer: "...그렇지. 미안." }),
  ], { line: 2, if: { lacksFlags: ["hayoon_line"] } }),

  // h2 에 다정하게 답하면 이어서 온다 (at 없음)
  T("h3", "hayoon", null, "오빠... 이번 주말에 잠깐 통화돼? 그때 못 한 얘기가 있어서.", [
    r("응, 전화해", { hayoon: 10, suspicion: 5 }, { flag: "hayoon_call", answer: "고마워. 토요일 밤에 걸게." }),
    r("다음에 낮에 하자", { hayoon: 5 }),
    r("미안, 이제 연락 안 하는 게 맞을 것 같아", { hayoon: -20 }, { flag: "hayoon_line", answer: "...응. 알겠어." }),
  ]),

  // 소율이가 하윤이에게 몰래 연락했다 (100일 레스토랑에서)
  T("h4", "hayoon", "anniversary_event", "오빠... 여자친구분이 나한테 DM 보냈어. 내 폰에 남아 있는 오빠랑 찍은 예전 사진들 전부 지우고, 지운 화면 캡처해서 보내 달래. 나 이거 어떻게 해야 돼?", [
    r("미안해. 내가 얘기할게.", { hayoon: 5, suspicion: 5 }),
    r("그냥 무시해.", { suspicion: 5 }),
    r("...지워 줘. 그리고 이제 연락하지 말자.", { hayoon: -20 }, { flag: "hayoon_line", answer: "...응." }),
  ], { if: { suspicionGte: 30, hayoonGte: 15, lacksFlags: ["hayoon_line"] } }),

  // 하윤 루트의 갈림길: 100일 저녁에 온 바다 (anniversary_event 다음 → sea_choice_event)
  T("h5", "hayoon", "anniversary_event", "오늘 바다 보러 왔어... 예전에 우리 갔던 데. 혹시 생각나서.", [
    r("...나도 생각나", { hayoon: 15, suspicion: 5 }, { flag: "hayoon_sea", answer: "아직 여기 있을게. 바람 엄청 분다 ㅋㅋ" }),
    r("잘 다녀와", {}),
    r("오늘 100일이야. 연락하지 마.", { hayoon: -20 }, { flag: "hayoon_line", answer: "...미안. 축하해." }),
  ], { line: 2, if: { hayoonGte: 35, lacksFlags: ["hayoon_line"] } }),


  // ---------------- 루트 장면 중 소율이에게서 오는 카톡 (답장 없음) ----------------

  T("s_window", "soyul", "overtime_event", "오빠 아직 회사야? 불 켜진 창문 보여. 3층 맞지?", [], { line: 3 }),
  T("s_wait", "soyul", "confess_event", ["오빠?", "왜 안 나와?", "나 아직 여기 있어"], [], { line: 2 }),
  T("s_call", "soyul", "hayoon_call_event", ["오빠 통화 중이네?", "누구랑?", "새벽인데?"], [], { line: 3 }),
];

export const textById = (id) => TEXTS.find((t) => t.id === id);
