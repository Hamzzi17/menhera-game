// 소율이에게 선물할 수 있는 옷 (폰의 「선물하기」 앱)
//
//   public/outfits/<id>.png                       선물하기 앱에 보이는 옷 그림
//   public/characters/outfits/<id>/default.webp    그 옷을 입은 소율이 (소율이 기본 그림과 같은 714×1000)
//   public/characters/outfits/<id>/<표정>.webp      (있으면) 표정별 그림 (shy·angry 가 있으면 cute·lovesick·annoyed 도 그것을 쓴다)
//
//   ready    준비된 옷만 앱에 보인다
//   late     토요일 데이트의 영화관·고양이 카페를 지난 뒤(또는 그다음 날부터) 앱에 나온다.
//            그 두 곳의 사진은 처음 입던 옷과 니트 사진만 있어서, 그 전에는 니트만 선물할 수 있다.
//   thumb    (있으면) 「소율이의 옷장」에 보일 그림
//   wornArt  false 면 입은 그림이 아직 없다: 입어도 소율이 기본 그림으로 보이고, 옷장에는 선물하기 앱의 옷 그림이 보인다
//   reply    선물을 받은 소율이의 답장, delta: 처음 선물했을 때 바뀌는 수치
//
// 선물하면 외출 준비를 하고 나오는 장면이나 다음 날부터 그 옷을 입고 나온다.
// 한 번 선물한 옷은 기록(엔딩 도감의 「소율이의 옷장」)에 남는다.

export const OUTFITS = [
  {
    id: "knit",
    name: "케이블 니트 & 플리츠 스커트",
    desc: "포근한 니트에 연분홍 스커트",
    // 선물한 옷을 처음 입고 나온 장면에서 덧붙는 대사
    intro: {
      note: "소율이는 내가 선물한 크림색 니트에 연분홍 플리츠 스커트를 입고 있었다.",
      line: ["shy", "오늘 오빠가 선물해 준 옷 입고 왔어. ...어때? 잘 어울려?"],
      chat: ["happy", "오빠! 나 오늘 오빠가 선물해 준 니트 입었어ㅎㅎ 거울 볼 때마다 오빠 생각나♡"],
    },
    ready: true,
    reply: "헐 오빠 이거 나 주는 거야?! 완전 내 스타일이야ㅠㅠ 다음에 만날 때 바로 입고 갈게♡",
    delta: { affection: 5, anxiety: -5 },
  },
  {
    id: "jirai",
    name: "리본 블라우스 & 프릴 스커트",
    desc: "핑크 블라우스에 검은 프릴 스커트",
    ready: true,
    late: true,
    thumb: "/characters/outfits/jirai/wardrobe.webp", // 옷장에서는 옷이 잘 보이는 그림으로
    intro: {
      note: "소율이는 내가 선물한 핑크 블라우스에 검은 프릴 스커트를 입고 있었다.",
      line: ["shy", "오빠가 선물해 준 옷 입고 왔어! 리본도 맞춰 달았다? 오빠 눈에 제일 예뻐 보였으면 좋겠어."],
      chat: ["happy", "오빠 나 오늘 오빠가 사 준 블라우스 입었다? 리본도 맞춰 달았어♡"],
    },
    reply: "오빠... 이거 내가 저번에 장바구니에 넣어 둔 거잖아. 어떻게 알았어? ...내 폰 봤어? ㅎㅎ 고마워♡",
    delta: { affection: 5, obsession: 3, anxiety: -3 },
  },
  {
    id: "jacket",
    name: "오버핏 집업 & 플리츠 스커트",
    desc: "보라색 줄무늬가 들어간 검은 집업",
    ready: true,
    late: true,
    intro: {
      note: "소율이는 내가 선물한 검은 오버핏 집업을 어깨에 걸치고 있었다.",
      line: ["shy", "오빠가 사 준 집업 입고 왔어. 소매가 길어서 손이 쏙 숨어ㅎㅎ ...오빠가 잡아 줘야 꺼내 줄 거야."],
      chat: ["happy", "오빠 나 오늘 오빠가 준 집업 입었어! 입고 있으면 오빠가 안아 주는 것 같아♡"],
    },
    reply: "오빠 이거 완전 내 취향이야... 크게 입으면 오빠 옷 뺏어 입은 것 같잖아ㅎㅎ 아껴 입을게♡",
    delta: { affection: 5, anxiety: -4 },
  },
  {
    id: "coat",
    name: "크림 코트 & 퍼 머플러",
    desc: "크림색 코트에 분홍 퍼 머플러",
    ready: true,
    late: true,
    intro: {
      note: "소율이는 내가 선물한 크림색 코트에 분홍 퍼 머플러를 두르고 있었다.",
      line: ["shy", "오빠가 선물해 준 코트 입고 왔어. 머플러가 너무 포근해서... 오빠한테 안겨 있는 것 같아."],
      chat: ["happy", "오빠 나 오늘 오빠가 준 코트랑 머플러 했어! 하나도 안 추워ㅎㅎ 다 오빠 덕분이야♡"],
    },
    reply: "헐 오빠... 나 추울까 봐 산 거야? 이런 거 받으면 나 진짜 오빠 없으면 안 되는 사람 돼 버린단 말이야ㅠㅠ♡",
    delta: { affection: 6, anxiety: -6 },
  },
  {
    id: "blouse",
    name: "보우 블라우스 & 롱스커트",
    desc: "하늘색 리본 블라우스에 검은 롱스커트",
    ready: true,
    late: true,
    intro: {
      note: "소율이는 내가 선물한 하늘색 리본 블라우스에 검은 롱스커트를 입고 있었다. 평소보다 조금 어른스러워 보였다.",
      line: ["shy", "오빠가 사 준 블라우스 입었어. ...나 오늘 좀 어른스러워 보여? 오빠 회사 사람들보다 예뻐?"],
      chat: ["happy", "오빠 나 오늘 오빠가 준 블라우스 입었다? 단정하게 입으니까 오빠 옆에 서도 안 꿀릴 것 같아ㅎㅎ"],
    },
    reply: "오빠 이런 단정한 스타일 좋아해...? 혹시 회사에 이렇게 입는 사람 있어? ...아니야, 오빠가 골라 준 거니까 예쁘게 입을게♡",
    delta: { affection: 4, obsession: 2, anxiety: -2 },
  },
];

// 처음부터 입고 있는 옷 (옷장에 늘 있다)
export const BASE_OUTFIT = { id: "base", name: "리본 블라우스 & 점퍼스커트", desc: "소율이가 늘 고집하는 그 옷" };

// 「소율이의 옷장」 칸 수: 처음 입던 옷까지 모두 6벌 (아직 그림이 없는 옷도 자리를 차지한다)
export const WARDROBE_SIZE = 6;

export const outfitById = (id) => OUTFITS.find((o) => o.id === id);
// lateOpen: 영화관·고양이 카페를 지났는지 (App 의 lateOutfitsOpen)
export const shopOutfits = (lateOpen = true) => OUTFITS.filter((o) => o.ready && (!o.late || lateOpen));

// 늦게 나오는 옷이 앱에 들어오는 때: 이 사건을 지났거나, 토요일 데이트(12월 6일) 다음 날부터
export const LATE_AFTER = ["movie_event", "cafe_event"];
const LATE_DAY = 1206;
const dayKey = (date) => { const m = /(\d+)월 (\d+)일/.exec(date ?? ""); return m ? Number(m[1]) * 100 + Number(m[2]) : 0; };
export const lateOutfitsOpen = (passedEvents, date) => passedEvents.some((id) => LATE_AFTER.includes(id)) || dayKey(date) > LATE_DAY;
