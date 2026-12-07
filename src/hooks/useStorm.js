import { useCallback, useEffect, useRef, useState } from "react";
import { STORM_COUNTS } from "../lib/chat.js";
import { TIMING } from "../config.js";

const IDLE = { key: "", count: 0, cover: false };

// 집착 폭주 연출: 폰에 메시지가 하나씩 올라오다가(count) 화면 전체를 덮는다(cover).
// on 이 true 가 되면 시작하고, 끝나면 onFinish 를 부른다.
export function useStorm({ on, stormKey, onCover, onFinish }) {
  const [storm, setStorm] = useState(IDLE);

  // 타이머 안에서 항상 최신 콜백을 쓰기 위해 ref 에 담아 둔다
  const callbacks = useRef({});
  callbacks.current = { onCover, onFinish };

  useEffect(() => {
    if (!on) return undefined;

    const timers = [];
    let n = 0;

    setStorm({ key: stormKey, count: 0, cover: false });

    const interval = setInterval(() => {
      n += 1;
      setStorm({ key: stormKey, count: n, cover: false });

      if (n < STORM_COUNTS.length) return;

      clearInterval(interval);

      timers.push(setTimeout(() => {
        setStorm({ key: stormKey, count: n, cover: true });
        callbacks.current.onCover();
      }, TIMING.stormPauseMs));

      timers.push(setTimeout(() => {
        setStorm({ key: stormKey, count: n, cover: false });
        callbacks.current.onFinish();
      }, TIMING.stormPauseMs + TIMING.stormCoverMs));
    }, TIMING.stormIntervalMs);

    return () => {
      clearInterval(interval);
      timers.forEach(clearTimeout);
    };
  }, [on, stormKey]);

  const current = on && storm.key === stormKey;

  return {
    count: current ? storm.count : 0,
    cover: current && storm.cover,
    reset: useCallback(() => setStorm(IDLE), []),
  };
}
