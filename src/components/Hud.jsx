import { useEffect, useState } from "react";
import { mania } from "../lib/engine.js";
import { TIMING } from "../config.js";
import { isSoundOn, onSoundChange, setSoundOn } from "../lib/sound.js";

// 화면 구석의 버튼 (소리 / 폰 / 메뉴)과 상태 확인 메뉴

// 배경음악·효과음 켜기/끄기
export function SoundToggle() {
  const [on, setOn] = useState(isSoundOn);
  useEffect(() => onSoundChange(setOn), []);
  return (
    <button
      className="hud-btn"
      onClick={() => setSoundOn(!on)}
      aria-label={on ? "소리 끄기" : "소리 켜기"}
      title={on ? "소리 끄기" : "소리 켜기"}
    >
      {on ? "🔊" : "🔇"}
    </button>
  );
}

export function HudButtons({ unread, onPhone, onMenu, phoneDisabled, phoneTip }) {
  return (
    <div className="hud-buttons">
      {phoneTip && !phoneDisabled && (
        <button className="hud-tip" onClick={onPhone}>📱 폰을 눌러 카톡·통화 기록을 확인할 수 있어요</button>
      )}
      <SoundToggle />
      <button className="hud-btn" onClick={onPhone} disabled={phoneDisabled} aria-label="휴대폰">
        📱
        {unread > 0 && <b className="badge">{unread >= 99 ? "99+" : unread}</b>}
      </button>
      <button className="hud-btn" onClick={onMenu} aria-label="메뉴">☰</button>
    </div>
  );
}

export function StatMenu({ stats, onClose, onTitle }) {
  return (
    <div className="menu-overlay" onClick={onClose}>
      <div className="menu-card" onClick={(e) => e.stopPropagation()}>
        <h2>소율이의 상태</h2>

        <div className="gauge-row menu-gauge">
          <span className="gauge-name">집착·불안</span>
          <GaugeBar value={mania(stats)} />
          <span className="gauge-num">{mania(stats)}</span>
        </div>

        <p className="menu-note">
          선택에 따라 수치가 바뀌고, 수치에 따라 이야기와 엔딩이 달라집니다.
        </p>

        <div className="menu-actions">
          <button className="restart" onClick={onClose}>계속하기</button>
          <button className="ghost" onClick={onTitle}>타이틀로</button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------
// 집착·불안 게이지 (호감·집착·불안을 하나로 합친 수치)
// ---------------------------------------

const GAUGE_COLOR = "#b46bff";

// from: 차오르기 전 값, go: true 가 되면 value 까지 차오른다
function GaugeBar({ value, from = value, go = true }) {
  return (
    <div className="gauge-track">
      <div
        className="gauge-fill"
        style={{
          width: `${go ? value : from}%`,
          background: `linear-gradient(90deg, ${GAUGE_COLOR}99, #ff4fa3)`,
          boxShadow: `0 0 12px ${GAUGE_COLOR}`,
        }}
      />
    </div>
  );
}

// 선택 직후 선택지 아래 중앙에 잠깐 나타난다
export function StatGauge({ before, after }) {
  const [go, setGo] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setGo(true), TIMING.gaugeStartMs);
    return () => clearTimeout(t);
  }, []);

  const b = mania(before);
  const a = mania(after);
  const d = a - b;

  if (!d) return null;

  return (
    <div className="stat-gauge">
      <div className="gauge-title">
        <span className={d > 0 ? "up" : "down"}>
          집착·불안 {d > 0 ? "+" : ""}{d}
        </span>
      </div>

      <div className="gauge-row">
        <span className="gauge-name">집착·불안</span>
        <GaugeBar value={a} from={b} go={go} />
        <span className="gauge-num">{a}</span>
      </div>
    </div>
  );
}
