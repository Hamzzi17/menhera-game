import { useEffect, useState } from "react";
import { ENDINGS } from "../data/endings";
import Background from "../art/Backgrounds";
import Character from "./Character";
import { SoundToggle } from "./Hud";

function Title({ records, aiMode, onToggleAi, onStart, onGallery }) {
  const unlocked = Object.keys(records.endings).length;

  // 서버에 API 키가 있을 때만 AI 대사 모드를 보여 준다. (정적 호스팅이나 키가 없는 환경에서는 숨김)
  const [aiAvailable, setAiAvailable] = useState(false);
  useEffect(() => {
    let alive = true;
    fetch("/api/status")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => alive && setAiAvailable(Boolean(d?.ai)))
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  return (
    <div className="game title-screen">

      <div className="hud-buttons title-sound"><SoundToggle /></div>

      <div className="title-art">
        <Background bg="chat" />
        <div className="title-char">
          <Character expression="cute" />
        </div>
        <span className="decor-text left">愛してる</span>
        <span className="decor-text right">私を見て</span>
        <div className="vignette" />
      </div>

      <div className="title-body">

        <p className="title-sub">♡ 멘헤라 여자친구 연애 시뮬레이션 ♡</p>

        <h1>불안형여친 한소율과의 하루</h1>

        <div className="title-actions">

          <button className="restart" onClick={onStart}>
            시작하기
          </button>

          <button className="ghost" onClick={onGallery}>
            엔딩 도감 ({unlocked}/{ENDINGS.length})
          </button>

        </div>

        {aiAvailable && (
        <label className="ai-toggle">

          <input
            type="checkbox"
            checked={aiMode}
            onChange={(e) => onToggleAi(e.target.checked)}
          />

          <span>AI 대사 모드 (Claude가 내 선택에 반응하는 소율의 대사를 만들어요)</span>

        </label>
        )}

        {/* 한 문장씩 따로 두어야 줄이 바뀔 때 두 줄 길이를 고르게 맞출 수 있다 */}
        <div className="title-note">
          <p>소율이가 선을 넘는 행동을 받아 주면 🌀 집착이, 서운하게 하면 💧 불안이 올라요.</p>
          <p>플레이 중 오른쪽 위 📱 버튼을 누르면 카톡과 통화 기록을 다시 볼 수 있어요.</p>
          {aiAvailable && <p>AI 대사가 늦거나 실패하면 준비된 기본 대사로 이어집니다.</p>}
          <p>소율이를 자꾸 서운하게 하면… 무슨 일이 생길지 몰라요.</p>
        </div>

      </div>

    </div>
  );
}

export default Title;
