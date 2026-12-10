import { useState } from "react";
import Scene from "./Scene";
import { ENDING_LOOK } from "../data/endings.js";

// 엔딩 화면: 엔딩 일러스트(또는 장면 연출) + 제목/글, 최종 수치, 다시 하기 / 도감 / 타이틀 버튼
// public/endings/<엔딩 id>.png 가 있으면 그 일러스트를 컷신처럼 보여 준다.

function EndingScreen({ ending, stats, isNew, newTitle, onRestart, onGallery, onTitle }) {
  const look = ENDING_LOOK[ending.id] ?? ENDING_LOOK.normal;
  const [hasArt, setHasArt] = useState(true);

  return (
    <div className="game ending-screen">
      <Scene bg={look.bg} expression={look.face} cast={look.cast}>
        {hasArt && (
          <img
            className="ending-art"
            src={`/endings/${ending.id}.png`}
            alt=""
            onError={() => setHasArt(false)}
          />
        )}
      </Scene>

      <div className="panel ending-panel">
        {isNew && <span className="new-badge">NEW ENDING</span>}
        {newTitle && <span className="title-badge">🏅 칭호 획득: {newTitle}</span>}

        <h1>{ending.title}</h1>
        <p>{ending.text}</p>

        <div className="ending-status">
          <span>🌀 집착 {stats.obsession}</span>
          <span>💧 불안 {stats.anxiety}</span>
        </div>

        <div className="ending-actions">
          <button className="restart" onClick={onRestart}>다시 플레이</button>
          <button className="ghost" onClick={onGallery}>엔딩 도감</button>
          <button className="ghost" onClick={onTitle}>타이틀로</button>
        </div>
      </div>

      {/* 암전 후 엔딩 멘트 */}
      {look.blackout && <div className="ending-blackout" aria-hidden="true" />}
    </div>
  );
}

export default EndingScreen;
