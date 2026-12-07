// SVG 도형 도우미 (하트, 반짝이 별 등)

export const heart = (cx, cy, s) =>
  `M ${cx} ${cy + s * 0.9} C ${cx - s * 1.7} ${cy - s * 0.1} ${cx - s * 0.7} ${cy - s * 1.4} ${cx} ${cy - s * 0.45} ` +
  `C ${cx + s * 0.7} ${cy - s * 1.4} ${cx + s * 1.7} ${cy - s * 0.1} ${cx} ${cy + s * 0.9} Z`;

export const sparkle = (cx, cy, r) =>
  `M ${cx} ${cy - r} Q ${cx} ${cy} ${cx + r} ${cy} Q ${cx} ${cy} ${cx} ${cy + r} ` +
  `Q ${cx} ${cy} ${cx - r} ${cy} Q ${cx} ${cy} ${cx} ${cy - r} Z`;

// 같은 값이 나오는 간단한 난수 (배경 장식이 렌더링마다 바뀌지 않도록)
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
