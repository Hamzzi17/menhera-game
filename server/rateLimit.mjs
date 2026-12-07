// 호출 횟수 제한. 접속자(IP)별 분당 제한과, 서버 전체의 하루 호출 상한(비용 보호)을 둔다.
// 메모리에만 저장하므로 서버를 다시 켜면 초기화된다.

export function createRateLimiter({ perMinute = 20, perDay = 500, now = Date.now } = {}) {
  const hits = new Map(); // key -> 최근 1분 안의 호출 시각 목록
  let day = new Date(now()).toDateString();
  let dayCount = 0;

  return function check(key) {
    const t = now();
    const today = new Date(t).toDateString();
    if (today !== day) {
      day = today;
      dayCount = 0;
    }

    if (dayCount >= perDay) return { ok: false, reason: "daily" };

    const recent = (hits.get(key) ?? []).filter((time) => t - time < 60_000);
    if (recent.length >= perMinute) {
      hits.set(key, recent);
      return { ok: false, reason: "minute" };
    }

    recent.push(t);
    hits.set(key, recent);
    dayCount += 1;
    return { ok: true };
  };
}
