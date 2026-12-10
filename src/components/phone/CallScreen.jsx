import { useEffect, useState } from "react";

// 전화 화면: 수신 중(수락/거절) → 통화 중(경과 시간 + 소율이 말 자막)

// 통화 버튼 아이콘: Feather Icons (https://feathericons.com, MIT) 의 선 아이콘을 그대로 옮겨 왔다
const PHONE = <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />;

const ICONS = {
  mic: (
    <>
      <line x1="1" y1="1" x2="23" y2="23" />
      <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6" />
      <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23" />
      <line x1="12" y1="19" x2="12" y2="23" />
      <line x1="8" y1="23" x2="16" y2="23" />
    </>
  ),
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
    </>
  ),
  speaker: (
    <>
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
    </>
  ),
  plus: (
    <>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </>
  ),
  video: (
    <>
      <polygon points="23 7 16 12 23 17 23 7" />
      <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
    </>
  ),
  user: (
    <>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </>
  ),
  phone: PHONE,
};

function Icon({ name, size = 22 }) {
  return (
    <svg
      className="call-icon"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

const KEYPAD = [
  ["mic", "음소거"], ["grid", "키패드"], ["speaker", "스피커"],
  ["plus", "통화 추가"], ["video", "FaceTime"], ["user", "연락처"],
];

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
            <span className="hangup"><Icon name="phone" size={24} /></span>
            <small>거절</small>
          </button>
          <button className="ca accept" onClick={onAccept}>
            <span><Icon name="phone" size={24} /></span>
            <small>수락</small>
          </button>
        </div>
      ) : (
        <>
          <div className="call-subtitle">{subtitle}</div>
          <div className="call-grid">
            {KEYPAD.map(([icon, label]) => (
              <div key={label} className="cg"><span><Icon name={icon} /></span><small>{label}</small></div>
            ))}
          </div>
          <div className="call-actions end">
            <button className="ca decline" disabled><span className="hangup"><Icon name="phone" size={24} /></span></button>
          </div>
        </>
      )}
    </div>
  );
}

export default CallScreen;
