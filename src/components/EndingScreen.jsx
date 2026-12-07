import Scene from "./Scene";
import { mania } from "../lib/engine.js";
import { ENDING_LOOK } from "../data/endings.js";

// 엔딩 화면: 엔딩 제목/글, 최종 수치, 다시 하기 / 도감 / 타이틀 버튼

function EndingScreen({ ending, stats, isNew, onRestart, onGallery, onTitle }) {
  const look = ENDING_LOOK[ending.id] ?? ENDING_LOOK.normal;

  return (
    <div className="game">
      <Scene bg={look.bg} expression={look.face} outfit={look.outfit} />

      <div className="panel ending-panel">
        {isNew && <span className="new-badge">NEW ENDING</span>}

        <h1>{ending.title}</h1>
        <p>{ending.text}</p>

        <div className="ending-status">
          <span>🌀 집착·불안 {mania(stats)}</span>
        </div>

        <div className="ending-actions">
          <button className="restart" onClick={onRestart}>다시 플레이</button>
          <button className="ghost" onClick={onGallery}>엔딩 도감</button>
          <button className="ghost" onClick={onTitle}>타이틀로</button>
        </div>
      </div>
    </div>
  );
}

export default EndingScreen;
