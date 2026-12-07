import { useEffect, useState } from "react";

// 전화 화면: 수신 중(수락/거절) → 통화 중(경과 시간 + 소율이 말 자막)

const KEYPAD = ["음소거", "키패드", "스피커", "통화 추가", "FaceTime", "연락처"];

function useElapsed(running) {
  const [sec, setSec] = useState(0);

  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => setSec((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [running]);

  const mm = String(Math.floor(sec / 60)).padStart(2, "0");
  const ss = String(sec % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function CallScreen({ contact, phase, canDecline, ringKey, onAccept, onDecline, subtitle }) {
  const elapsed = useElapsed(phase === "active");
  const ringing = phase === "ring";

  return (
    <div className="ios-app call">
      <div className="call-top">
        <div className="call-avatar" key={ringKey} style={{ background: contact.color }}>
          {contact.initial}
          {ringing && <><i /><i /></>}
        </div>
        <div className="call-name">{contact.name}</div>
        <div className="call-sub">{ringing ? "iPhone…" : elapsed}</div>
      </div>

      {ringing ? (
        <div className="call-actions">
          <button className="ca decline" onClick={onDecline} disabled={!canDecline}>
            <span>✕</span>
            <small>거절</small>
          </button>
          <button className="ca accept" onClick={onAccept}>
            <span>✆</span>
            <small>수락</small>
          </button>
        </div>
      ) : (
        <>
          <div className="call-subtitle">{subtitle}</div>
          <div className="call-grid">
            {KEYPAD.map((label) => (
              <div key={label} className="cg"><span /><small>{label}</small></div>
            ))}
          </div>
          <div className="call-actions end">
            <button className="ca decline" disabled><span>✕</span></button>
          </div>
        </>
      )}
    </div>
  );
}

export default CallScreen;
