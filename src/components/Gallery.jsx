import { useState } from "react";
import { ENDINGS } from "../data/endings";

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString("ko-KR", {
      month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit",
    });
  } catch {
    return "";
  }
}

// 제목 맨 앞의 이모지를 일러스트가 없을 때의 대체 그림으로 쓴다
const emojiOf = (title) => title.split(" ")[0];

function Thumb({ ending }) {
  const [broken, setBroken] = useState(false);
  return (
    <div className="gallery-thumb">
      {broken ? (
        <span className="gallery-thumb-emoji">{emojiOf(ending.title)}</span>
      ) : (
        <img src={`/endings/${ending.id}.png`} alt="" onError={() => setBroken(true)} />
      )}
    </div>
  );
}

function Gallery({ records, onBack, onReset }) {
  const seen = ENDINGS.filter((e) => records.endings[e.id]);
  const locked = ENDINGS.filter((e) => !records.endings[e.id]);

  function handleReset() {
    if (window.confirm("엔딩 도감과 플레이 기록을 모두 지울까요?\n지운 기록은 되돌릴 수 없어요.")) {
      onReset();
    }
  }

  return (
    <div className="game gallery">

      <header className="gallery-header">
        <button className="restart" onClick={onBack}>← 돌아가기</button>
        <h1>엔딩 도감 <span>{seen.length}/{ENDINGS.length}</span></h1>
      </header>

      <div className="gallery-progress" aria-hidden="true">
        <div style={{ width: `${(seen.length / ENDINGS.length) * 100}%` }} />
      </div>

      {seen.length === 0 && (
        <p className="empty">아직 본 엔딩이 없어요. 소율이와의 일주일을 시작해 보세요!</p>
      )}

      <div className="gallery-grid">
        {seen.map((ending) => {
          const record = records.endings[ending.id];
          return (
            <div key={ending.id} className="gallery-card">
              <Thumb ending={ending} />
              <h3>{ending.title}</h3>
              <p>{ending.text}</p>
              <small>{record.count}회 달성 · 처음 {formatDate(record.firstAt)}</small>
            </div>
          );
        })}
      </div>

      {locked.length > 0 && (
        <>
          <p className="gallery-teaser">
            아직 <strong>{locked.length}개</strong>의 엔딩이 남아 있어요 ↓
          </p>
          <div className="gallery-grid">
            {locked.map((ending) => (
              <div key={ending.id} className="gallery-card locked">
                <div className="gallery-thumb"><span className="gallery-thumb-emoji">🔒</span></div>
                <h3>???</h3>
                <p>{ending.hint}</p>
              </div>
            ))}
          </div>
        </>
      )}

      <h2>최근 플레이</h2>

      {records.plays.length === 0 ? (
        <p className="empty">아직 플레이 기록이 없어요.</p>
      ) : (
        <ul className="play-list">
          {records.plays.slice(0, 5).map((play) => {
            const ending = ENDINGS.find((e) => e.id === play.endingId);

            return (
              <li key={play.at}>
                <span>{ending?.title ?? play.endingId}</span>
                <small>
                  ❤️ {play.stats.affection} · 🌀 {play.stats.obsession} · 💔 {play.stats.anxiety} · {formatDate(play.at)}
                </small>
              </li>
            );
          })}
        </ul>
      )}

      <div className="gallery-actions">
        <button className="restart" onClick={onBack}>돌아가기</button>
      </div>

      <div className="gallery-danger">
        <button className="text-danger" onClick={handleReset}>기록 초기화</button>
      </div>

    </div>
  );
}

export default Gallery;
