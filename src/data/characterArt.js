// public/characters 에 실제로 있는 그림 목록.
// Character 는 이 목록에 없는 그림은 아예 요청하지 않는다 (없는 표정 그림을 먼저 요청했다가
// 실패한 뒤에야 기본 그림을 불러오느라 늦어지던 것을 막는다).
// 그림을 더하거나 빼면 이 목록도 고친다 (tests/characterArt.test.js 가 폴더와 맞는지 확인한다).

export const CHARACTER_ART = [
  "/characters/angry.png",
  "/characters/annoyed.png",
  "/characters/cry.png",
  "/characters/default.png",
  "/characters/hayoon-shy.png",
  "/characters/hayoon.png",
  "/characters/jiyeon-happy.png",
  "/characters/jiyeon.png",
  "/characters/outfits/blouse/angry.png",
  "/characters/outfits/blouse/default.png",
  "/characters/outfits/blouse/shy.png",
  "/characters/outfits/coat/angry.png",
  "/characters/outfits/coat/default.png",
  "/characters/outfits/coat/shy.png",
  "/characters/outfits/jacket/angry.png",
  "/characters/outfits/jacket/default.png",
  "/characters/outfits/jirai/angry.png",
  "/characters/outfits/jirai/default.png",
  "/characters/outfits/jirai/wardrobe.png",
  "/characters/outfits/knit/default.png",
  "/characters/outfits/knit/seated.png",
  "/characters/sad.png",
  "/characters/shy.png",
];

const ART = new Set(CHARACTER_ART);
export const hasArt = (path) => ART.has(path);

// 게임을 시작하기 전에 미리 불러 둘 소율이 기본 그림 (처음 입던 옷의 표정들)
export const SOYUL_BASE_ART = CHARACTER_ART.filter((p) => /^\/characters\/[a-z]+\.png$/.test(p) && !/jiyeon|hayoon/.test(p));

// 시작한 뒤 틈날 때 불러 둘 그림: 지연·하윤
export const CAMEO_ART = CHARACTER_ART.filter((p) => /^\/characters\/(jiyeon|hayoon)/.test(p));

// 선물한 옷을 입은 소율이 그림 (옷장 전용 그림은 빼고)
export const outfitArt = (id) =>
  CHARACTER_ART.filter((p) => p.startsWith(`/characters/outfits/${id}/`) && !p.endsWith("/wardrobe.png"));
