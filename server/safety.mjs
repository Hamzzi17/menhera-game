// 모델이 만든 대사를 화면에 보내기 전에 서버에서 한 번 더 걸러낸다.
// 시스템 프롬프트로 막아 두었지만, 프롬프트는 어겨질 수 있으므로 출력도 따로 확인한다.

const BLOCKED = ["자살", "자해", "죽을", "죽여", "죽어", "죽이", "칼", "흉기", "때릴", "때려", "패줄", "섹스", "야한", "성관계"];

export const MAX_LINE_LENGTH = 120;

// 통과하면 정리된 대사를, 걸리면 null 을 돌려준다.
export function filterLine(raw) {
  const line = String(raw ?? "").replace(/^["“”']+|["“”']+$/g, "").trim();
  if (!line) return null;
  if (line.length > MAX_LINE_LENGTH) return null;
  if (BLOCKED.some((word) => line.includes(word))) return null;
  return line;
}
