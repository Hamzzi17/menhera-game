import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { TIMING } from "../config.js";

const IDLE = { key: "", count: 0, cover: false };

// 집착 폭주 연출: 폰에 메시지가 하나씩 올라오다가(count) 화면 전체를 덮는다(cover).
// on 이 true 가 되면 시작하고, total 개가 다 올라오면 화면을 덮은 뒤 onFinish 를 부른다.
// (카톡 화면으로 보고 있는 메시지라 안 읽은 수에는 넣지 않는다)
export function useStorm({ on, stormKey, total, onFinish }) {
  const [storm, setStorm] = useState(IDLE);

  // 타이머 안에서 항상 최신 콜백을 쓰기 위해 ref 에 담아 둔다
  const callbacks = useRef({ onFinish });
  useLayoutEffect(() => { callbacks.current = { onFinish }; });
  // 건너뛴 폭주의 key: 남아 있는 타이머가 다시 다음으로 넘기지 않도록 막는다
  const skipped = useRef("");

  useEffect(() => {
    if (!on) return undefined;

    const timers = [];
    let n = 0;

    const interval = setInterval(() => {
      if (skipped.current === stormKey) return;
      n += 1;
      setStorm({ key: stormKey, count: n, cover: false });

      if (n < total) return;

      clearInterval(interval);

      timers.push(setTimeout(() => {
        if (skipped.current === stormKey) return;
        setStorm({ key: stormKey, count: n, cover: true });
      }, TIMING.stormPauseMs));

      timers.push(setTimeout(() => {
        if (skipped.current === stormKey) return;
        setStorm({ key: stormKey, count: n, cover: false });
        callbacks.current.onFinish();
      }, TIMING.stormPauseMs + TIMING.stormCoverMs));
    }, TIMING.stormIntervalMs);

    return () => {
      clearInterval(interval);
      timers.forEach(clearTimeout);
    };
  }, [on, stormKey, total]);

  const current = on && storm.key === stormKey;

  // 건너뛰기: 남은 메시지를 한 번에 다 쌓고 바로 다음으로
  const skip = useCallback(() => {
    if (!on || skipped.current === stormKey) return;
    skipped.current = stormKey;
    setStorm({ key: stormKey, count: total, cover: false });
    callbacks.current.onFinish();
  }, [on, stormKey, total]);

  return {
    count: current ? storm.count : 0,
    cover: current && storm.cover,
    reset: useCallback(() => setStorm(IDLE), []),
    skip,
  };
}
