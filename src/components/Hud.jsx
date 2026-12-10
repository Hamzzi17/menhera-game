import { useEffect, useState } from "react";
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
      {/* phoneTip: true 면 기본 안내, 글자면 그 안내 (예: 사진을 보내 달라는 요청) */}
      {phoneTip && !phoneDisabled && (
        <button className="hud-tip" onClick={onPhone}>
          {typeof phoneTip === "string" ? phoneTip : "📱 폰을 눌러 카톡·통화 기록을 확인할 수 있어요"}
        </button>
      )}
      <SoundToggle />
      <button className="hud-btn" onClick={onPhone} disabled={phoneDisabled} aria-label="휴대폰">
        📱
        {unread > 0 && <b className="badge">{unread > 999 ? "999+" : unread}</b>}
      </button>
      <button className="hud-btn" onClick={onMenu} aria-label="메뉴">☰</button>
    </div>
  );
}

export function StatMenu({ stats, onClose, onTitle }) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="menu-overlay" onClick={onClose}>
      <div className="menu-card" onClick={(e) => e.stopPropagation()}>
        <h2>소율이의 상태</h2>

        {GAUGES.map((g) => (
          <div className="gauge-row menu-gauge" key={g.key}>
            <span className="gauge-name">{g.name}</span>
            <GaugeBar gauge={g} value={stats[g.key]} />
            <span className="gauge-num">{stats[g.key]}</span>
          </div>
        ))}

        <p className="menu-note">
          소율이가 선을 넘는 행동을 받아 주면 <b className="c-obs">집착</b>이,
          서운하게 하면 <b className="c-anx">불안</b>이 올라요.
          두 수치에 따라 이야기와 엔딩이 달라집니다.
        </p>

        <div className="menu-actions">
          <button className="restart" onClick={onClose}>계속하기</button>
          <button className="ghost" onClick={() => setConfirming(true)}>타이틀로</button>
        </div>

        {/* 실수로 눌러도 바로 나가지 않도록 한 번 더 묻는다 */}
        {confirming && (
          <div className="menu-confirm">
            <p>
              게임을 중단하고 타이틀로 돌아갈까요?
              <small>지금 진행 중인 이야기는 저장되지 않아요.<br />엔딩 도감에 모은 엔딩은 그대로 남아요.</small>
            </p>
            <div className="menu-actions">
              <button className="restart" onClick={() => setConfirming(false)}>계속 플레이</button>
              <button className="ghost" onClick={onTitle}>타이틀로 돌아가기</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------
// 집착 / 불안 게이지
// ---------------------------------------

const GAUGES = [
  { key: "obsession", name: "집착", icon: "🌀", from: "#b46bff", to: "#ff4fa3" },
  { key: "anxiety", name: "불안", icon: "💧", from: "#4f8dff", to: "#7fe0ff" },
];

// from: 차오르기 전 값, go: true 가 되면 value 까지 차오른다
function GaugeBar({ gauge, value, from = value, go = true }) {
  return (
    <div className="gauge-track">
      <div
        className="gauge-fill"
        style={{
          width: `${go ? value : from}%`,
          background: `linear-gradient(90deg, ${gauge.from}, ${gauge.to})`,
          boxShadow: `0 0 12px ${gauge.from}`,
        }}
      />
    </div>
  );
}

// 선택 직후 화면 오른쪽 가운데에 잠깐 나타난다. 바뀐 수치만 제목에 보여 준다.
export function StatGauge({ before, after }) {
  const [go, setGo] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setGo(true), TIMING.gaugeStartMs);
    return () => clearTimeout(t);
  }, []);

  const changed = GAUGES.filter((g) => after[g.key] !== before[g.key]);
  if (!changed.length) return null;

  return (
    <div className="stat-gauge">
      <div className="gauge-title">
        {changed.map((g) => {
          const d = after[g.key] - before[g.key];
          return (
            <span key={g.key} className={`${g.key} ${d > 0 ? "up" : "down"}`}>
              {g.name} {d > 0 ? "+" : ""}{d}
            </span>
          );
        })}
      </div>

      {GAUGES.map((g) => (
        <div className="gauge-row" key={g.key}>
          <span className="gauge-name">{g.icon} {g.name}</span>
          <GaugeBar gauge={g} value={after[g.key]} from={before[g.key]} go={go} />
          <span className="gauge-num">{after[g.key]}</span>
        </div>
      ))}
    </div>
  );
}
