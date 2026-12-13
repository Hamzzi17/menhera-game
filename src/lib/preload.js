// 그림을 미리 내려받고 디코딩해 둔다. 화면에 나올 때 바로 보이도록.
// 내려받은 Image 는 여기 붙잡아 두어 브라우저가 버리지 않게 한다.
const kept = new Map();

function loadOne(src) {
  if (kept.has(src)) return kept.get(src).done;
  const img = new Image();
  img.decoding = "async";
  const done = new Promise((resolve) => {
    img.onload = () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(resolve);
    img.onerror = () => resolve(); // 실패해도 게임은 이어진다 (화면에 나올 때 다시 불러온다)
  });
  img.src = src;
  kept.set(src, { img, done });
  return done;
}

// onProgress(불러온 개수, 전체 개수)
export function preloadImages(srcs, onProgress) {
  const list = [...new Set(srcs)];
  let n = 0;
  onProgress?.(0, list.length);
  return Promise.all(list.map((s) => loadOne(s).then(() => onProgress?.(++n, list.length))));
}
