// 폰 「사진」 앱에 들어 있는 사진들.
// public/photos/<id>.png 가 있으면 그 그림을, 없으면 이모지와 색으로 만든 임시 그림을 보여 준다.
//
//   unlock   이 사건에 들어선 뒤부터 사진첩에 보인다 ("start" 는 처음부터)
//   reply    아무 때나 소율이에게 보냈을 때 소율이의 답장
//   delta    처음 보냈을 때 바뀌는 수치 (같은 사진을 또 보내면 바뀌지 않는다)
//   hidden   보내면 히든 루트로 간다 (event 로 이동)
//   outfitAt 이 사건에서 소율이가 선물받은 옷을 입고 있었으면 <id>-<옷 id>.png 를 먼저 쓴다
//
// 목록은 최근 사진이 위에 오도록 최신순으로 적는다.

export const PHOTOS = [
  {
    id: "photobooth",
    title: "인생네컷",
    date: "12월 10일",
    unlock: "ex_event",
    outfitAt: "photo_event",
    emoji: "📸",
    tone: ["#f7c6dd", "#b996d6"],
    reply: "우리 네컷이다! 이거 지갑에 넣고 다닐 거야 ㅎㅎ 오빠도 꼭 갖고 다녀?",
    delta: { affection: 3, anxiety: -3 },
  },
  {
    id: "movie",
    title: "영화관 데이트",
    date: "12월 6일",
    unlock: "movie_incident",
    // 영화관에 입고 간 옷에 따라 사진이 달라진다: public/photos/movie-<옷 id>.png
    outfitAt: "movie_event",
    emoji: "🍿",
    tone: ["#3b2a4f", "#c46b8f"],
    reply: "꺄 이 사진 너무 좋다ㅠㅠ 나 팝콘 먹는 거 언제 찍었어?! 바로 배경화면 했어♡",
    delta: { affection: 5, anxiety: -5 },
  },
  {
    id: "catcafe",
    title: "고양이 카페",
    date: "12월 6일",
    unlock: "cafe_incident",
    outfitAt: "cafe_event",
    emoji: "🐱",
    tone: ["#f3e1c7", "#d9a7b8"],
    reply: "고양이 카페 사진이다! 오빠가 찍어 준 사진이 제일 잘 나왔어♡",
    delta: { affection: 3, anxiety: -3 },
  },
  {
    id: "pen",
    title: "사무실 책상",
    date: "12월 4일",
    unlock: "start",
    emoji: "🖊️",
    tone: ["#d7dce4", "#8f9bb0"],
    reply: "볼펜...? 갑자기 왜 ㅋㅋㅋ 오빠 일하는 책상이야? 귀여워",
    delta: {},
  },
  {
    id: "lunch",
    title: "점심",
    date: "12월 4일",
    unlock: "start",
    emoji: "🍜",
    tone: ["#f4d6a8", "#d98b6a"],
    reply: "오빠 점심 이거 먹었어? 맛있겠다ㅠ 다음엔 소율이랑 같이 먹자!",
    delta: { affection: 1 },
  },
  {
    id: "dinner",
    title: "회식 사진",
    date: "12월 3일",
    unlock: "start",
    emoji: "🍻",
    tone: ["#e8c27a", "#a8664f"],
    reply: "...이 사진은 왜 보내? 오빠 옆에 앉은 여자 누구야?",
    delta: { obsession: 5, anxiety: 8 },
  },
  {
    id: "sky",
    title: "퇴근길 하늘",
    date: "12월 2일",
    unlock: "start",
    emoji: "🌇",
    tone: ["#f2a97f", "#7d6bb3"],
    reply: "오 하늘 예쁘다! 오빠 퇴근길이야? 소율이 생각나서 찍은 거지? ㅎㅎ",
    delta: { affection: 1 },
  },
  {
    // 사진첩 맨 아래, 2년 전 사진. 소율이에게 보내면 히든 루트
    id: "old",
    title: "바다",
    date: "2년 전",
    unlock: "start",
    emoji: "🌊",
    tone: ["#9cc7d9", "#5b6f9e"],
    hidden: true,
    event: "erased_event",
  },
];

export const photoById = (id) => PHOTOS.find((p) => p.id === id);

// 지금까지 지나온 사건들(visited)을 보고, 사진첩에 보일 사진들
export const photosAt = (visited) =>
  PHOTOS.filter((p) => p.unlock === "start" || visited.has(p.unlock));

export const SENT_FLAG = (id) => `sent:${id}`;
