import { useCallback, useRef, useState } from "react";
import { TIMING } from "../config.js";

// 전화 흐름: ring(울림) → active(통화 중). 거절하면 lock(잠금 화면) → 잠시 뒤 다시 ring.
export function useCall() {
  const [phase, setPhase] = useState("ring");
  const [ringKey, setRingKey] = useState(0);
  const declines = useRef(0);

  const reset = useCallback(() => {
    setPhase("ring");
    declines.current = 0;
  }, []);

  // 수락: 울리는 중일 때만 가능
  const accept = useCallback(() => {
    if (phase !== "ring") return false;
    setPhase("active");
    return true;
  }, [phase]);

  // 거절: 몇 번째 거절인지(1부터)를 돌려준다. 울리는 중이 아니면 0.
  const decline = useCallback(() => {
    if (phase !== "ring") return 0;

    declines.current += 1;
    setPhase("lock");
    setRingKey((k) => k + 1);
    setTimeout(() => setPhase((p) => (p === "lock" ? "ring" : p)), TIMING.declineRingBackMs);

    return declines.current;
  }, [phase]);

  return { phase, ringKey, accept, decline, reset };
}
