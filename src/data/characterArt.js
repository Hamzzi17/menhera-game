// public/characters 에 실제로 있는 그림 목록.
// Character 는 이 목록에 없는 그림은 아예 요청하지 않는다 (없는 표정 그림을 먼저 요청했다가
// 실패한 뒤에야 기본 그림을 불러오느라 늦어지던 것을 막는다).
// 그림을 더하거나 빼면 이 목록도 고친다 (tests/characterArt.test.js 가 폴더와 맞는지 확인한다).

export const CHARACTER_ART = [
  "/characters/angry.webp",
  "/characters/annoyed.webp",
  "/characters/cry.webp",
  "/characters/default.webp",
  "/characters/hayoon-shy.webp",
  "/characters/hayoon.webp",
  "/characters/jiyeon-happy.webp",
  "/characters/jiyeon.webp",
  "/characters/outfits/blouse/angry.webp",
  "/characters/outfits/blouse/default.webp",
  "/characters/outfits/blouse/shy.webp",
  "/characters/outfits/coat/angry.webp",
  "/characters/outfits/coat/default.webp",
  "/characters/outfits/coat/shy.webp",
  "/characters/outfits/jacket/angry.webp",
  "/characters/outfits/jacket/default.webp",
  "/characters/outfits/jacket/shy.webp",
  "/characters/outfits/jirai/angry.webp",
  "/characters/outfits/jirai/annoyed.webp",
  "/characters/outfits/jirai/cute.webp",
  "/characters/outfits/jirai/default.webp",
  "/characters/outfits/jirai/happy.webp",
  "/characters/outfits/knit/default.webp",
  "/characters/outfits/knit/seated.webp",
  "/characters/sad.webp",
  "/characters/shy.webp",
];

const ART = new Set(CHARACTER_ART);
export const hasArt = (path) => ART.has(path);

// 게임을 시작하기 전에 미리 불러 둘 소율이 기본 그림 (처음 입던 옷의 표정들)
export const SOYUL_BASE_ART = CHARACTER_ART.filter((p) => /^\/characters\/[a-z]+\.webp$/.test(p) && !/jiyeon|hayoon/.test(p));

// 지연·하윤 그림 (시작 화면에서 소율이 그림과 함께 불러 둔다)
export const CAMEO_ART = CHARACTER_ART.filter((p) => /^\/characters\/(jiyeon|hayoon)/.test(p));

// 선물한 옷을 입은 소율이 그림 (옷장 전용 그림은 빼고)
export const outfitArt = (id) =>
  CHARACTER_ART.filter((p) => p.startsWith(`/characters/outfits/${id}/`) && !p.endsWith("/wardrobe.webp"));
