import { useEffect, useLayoutEffect, useRef } from "react";

// enabled 인 동안 delay 뒤에 onAdvance 를 한 번 부른다.
// resetKey 가 바뀌면(다음 줄로 넘어가면) 타이머를 다시 시작한다.
export function useAutoAdvance({ enabled, delay, resetKey, onAdvance }) {
  const latest = useRef(onAdvance);
  useLayoutEffect(() => { latest.current = onAdvance; });

  useEffect(() => {
    if (!enabled) return undefined;
    const timer = setTimeout(() => latest.current(), delay);
    return () => clearTimeout(timer);
  }, [enabled, delay, resetKey]);
}
