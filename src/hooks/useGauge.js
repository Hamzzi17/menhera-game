import { useCallback, useRef, useState } from "react";
import { shownChanged } from "../lib/engine.js";
import { TIMING } from "../config.js";

// 선택 직후 화면 오른쪽 가운데에 잠깐 나타나는 수치 게이지의 상태
export function useGauge() {
  const [gauge, setGauge] = useState(null);
  const timer = useRef(null);

  const clearGauge = useCallback(() => {
    clearTimeout(timer.current);
    setGauge(null);
  }, []);

  // 화면에 보이는 수치(집착·불안)가 실제로 바뀐 경우에만 보여 준다
  const showGauge = useCallback((before, after) => {
    clearTimeout(timer.current);

    if (!shownChanged(before, after)) {
      setGauge(null);
      return;
    }

    setGauge({ id: Date.now(), before, after });
    timer.current = setTimeout(() => setGauge(null), TIMING.gaugeShowMs);
  }, []);

  return { gauge, showGauge, clearGauge };
}
