import { useEffect, useRef, useState } from "react";

// 아이폰 모양 틀: 상태바 + 화면 + 홈 바. 폰이 놓일 자리(부모)에 맞춰 크기를 조절한다.
// 각 모드의 폰(ChatPhone, CallPhone, …)이 이 틀 안에 자기 화면을 끼워 넣는다.

const DESIGN_W = 308;
const DESIGN_H = 636;
const MIN_SCALE = 0.4;
const MAX_SCALE = 2.8;

function useFitToParent(ref) {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const parent = ref.current?.parentElement;
    if (!parent) return undefined;

    const update = () => {
      const s = Math.min((parent.clientHeight - 16) / DESIGN_H, (parent.clientWidth - 16) / DESIGN_W);
      setScale(Math.min(MAX_SCALE, Math.max(MIN_SCALE, s)));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(parent);
    return () => observer.disconnect();
  }, [ref]);

  return scale;
}

function IosStatusBar({ time, light }) {
  return (
    <div className={`ios-status ${light ? "light" : ""}`}>
      <span className="ios-time">{time}</span>
      <span className="ios-island" />
      <span className="ios-sys">
        <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor"><rect x="0" y="7" width="3" height="4" rx="1" /><rect x="4.5" y="5" width="3" height="6" rx="1" /><rect x="9" y="2.5" width="3" height="8.5" rx="1" /><rect x="13.5" y="0" width="3" height="11" rx="1" /></svg>
        <svg width="16" height="11" viewBox="0 0 16 11" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M1.5 4a9 9 0 0 1 13 0M4 6.6a5.5 5.5 0 0 1 8 0" /><circle cx="8" cy="9" r="1" fill="currentColor" stroke="none" /></svg>
        <svg width="25" height="12" viewBox="0 0 25 12"><rect x="0.5" y="0.5" width="21" height="11" rx="3.2" fill="none" stroke="currentColor" opacity="0.5" /><rect x="2" y="2" width="15" height="8" rx="2" fill="currentColor" /><rect x="22.5" y="4" width="1.8" height="4" rx="0.9" fill="currentColor" opacity="0.5" /></svg>
      </span>
    </div>
  );
}

// layer: CSS 클래스에 쓰는 모드 이름 (browse / chat / call / notify)
// light: 어두운 배경 위의 화면이면 true (상태바·홈 바를 밝게)
function PhoneFrame({ layer, time, light = false, onBackdropClick, onClose, children }) {
  const ref = useRef(null);
  const scale = useFitToParent(ref);

  return (
    <div
      className={`phone-layer ${layer}`}
      onClick={(e) => { if (onBackdropClick && e.target === e.currentTarget) onBackdropClick(); }}
    >
      <div className="phone-wrap" ref={ref} style={{ transform: `translate(-50%, -50%) scale(${scale})` }}>
        <div className="iphone">
          <div className="iphone-screen">
            <IosStatusBar time={time} light={light} />
            {children}
            <div className={`home-bar ${light ? "light" : ""}`} />
          </div>
        </div>
      </div>

      {onClose && <button className="phone-close" onClick={onClose}>폰 닫기 ✕</button>}
    </div>
  );
}

export default PhoneFrame;
