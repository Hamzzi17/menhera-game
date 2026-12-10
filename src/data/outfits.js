// 소율이에게 선물할 수 있는 옷 (폰의 「선물하기」 앱)
//
//   public/outfits/<id>.png                       선물하기 앱에 보이는 옷 그림
//   public/characters/outfits/<id>/default.png    그 옷을 입은 소율이 (소율이 기본 그림과 같은 714×1000)
//   public/characters/outfits/<id>/<표정>.png      (있으면) 표정별 그림
//
//   ready    입은 그림이 준비된 옷만 앱에 보인다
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
    // 입은 그림이 아직 없다 (준비되면 ready: true)
    id: "jirai",
    name: "리본 블라우스 & 프릴 스커트",
    desc: "핑크 블라우스에 검은 프릴 스커트",
    ready: false,
    intro: {
      note: "소율이는 내가 선물한 핑크 블라우스에 검은 프릴 스커트를 입고 있었다.",
      line: ["shy", "오빠가 선물해 준 옷 입고 왔어! 리본도 맞춰 달았다? 오빠 눈에 제일 예뻐 보였으면 좋겠어."],
      chat: ["happy", "오빠 나 오늘 오빠가 사 준 블라우스 입었다? 리본도 맞춰 달았어♡"],
    },
    reply: "오빠... 이거 내가 저번에 장바구니에 넣어 둔 거잖아. 어떻게 알았어? ...내 폰 봤어? ㅎㅎ 고마워♡",
    delta: { affection: 5, obsession: 3, anxiety: -3 },
  },
];

// 처음부터 입고 있는 옷 (옷장에 늘 있다)
export const BASE_OUTFIT = { id: "base", name: "리본 블라우스 & 점퍼스커트", desc: "소율이가 늘 고집하는 그 옷" };

// 「소율이의 옷장」 칸 수: 처음 입던 옷까지 모두 5벌 (아직 그림이 없는 옷도 자리를 차지한다)
export const WARDROBE_SIZE = 5;

export const outfitById = (id) => OUTFITS.find((o) => o.id === id);
export const shopOutfits = () => OUTFITS.filter((o) => o.ready);
