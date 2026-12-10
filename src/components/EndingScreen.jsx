import { useState } from "react";
import Scene from "./Scene";
import { ENDING_LOOK, nextEndingHint } from "../data/endings.js";
import { titleDesc } from "../data/titles.js";

// 엔딩 화면: 엔딩 일러스트(또는 장면 연출) + 제목/글, 최종 수치, 다시 하기 / 도감 / 타이틀 버튼
// public/endings/<엔딩 id>.png 가 있으면 그 일러스트를 컷신처럼 보여 준다.

function EndingScreen({ ending, stats, isNew, newTitle, seenEndings = {}, onRestart, onGallery, onTitle }) {
  const look = ENDING_LOOK[ending.id] ?? ENDING_LOOK.normal;
  // 아직 못 본 엔딩 하나의 힌트 (화면이 뜰 때 한 번 고른다)
  const [next] = useState(() => nextEndingHint(seenEndings, ending.id));
  const [hasArt, setHasArt] = useState(true);
  // 새 칭호를 얻었으면 크게 알려 준다 (닫을 수 있다)
  // (칭호는 엔딩 화면이 뜬 직후에 기록되므로, 닫은 칭호만 기억해 두고 새 칭호가 오면 보여 준다)
  const [closedTitle, setClosedTitle] = useState(null);
  const titlePopup = Boolean(newTitle) && closedTitle !== newTitle;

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

      {titlePopup && (
        <div className="title-popup-layer" role="dialog" aria-modal="true" aria-label="칭호 획득">
          <div className="title-popup">
            <div className="title-popup-medal" aria-hidden="true">🏅</div>
            <p className="title-popup-head">칭호를 획득하였습니다!</p>
            <strong className="title-popup-name">「{newTitle}」</strong>
            {titleDesc(newTitle) && <p className="title-popup-desc">{titleDesc(newTitle)}</p>}
            <p className="title-popup-sub">엔딩 도감에서 모은 칭호를 다시 볼 수 있어요.</p>
            <button className="restart" onClick={() => setClosedTitle(newTitle)} autoFocus>닫기</button>
          </div>
        </div>
      )}

      <div className="panel ending-panel">
        {isNew && <span className="new-badge">NEW ENDING</span>}
        {newTitle && <span className="title-badge">🏅 칭호 획득: {newTitle}</span>}

        <h1>{ending.title}</h1>
        <p>{ending.text}</p>

        <div className="ending-status">
          <span>🌀 집착 {stats.obsession}</span>
          <span>💧 불안 {stats.anxiety}</span>
        </div>

        {next && (
          <div className="next-hint">
            <span className="next-hint-head">💡 다음엔 이런 {next.hidden ? "숨겨진 " : ""}결말도…</span>
            <span>{next.hint}</span>
          </div>
        )}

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
