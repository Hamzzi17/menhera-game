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

function Gallery({ records, onBack, onReset }) {
  const unlocked = Object.keys(records.endings).length;

  function handleReset() {
    if (window.confirm("엔딩 도감과 플레이 기록을 모두 지울까요?")) {
      onReset();
    }
  }

  return (
    <div className="game gallery">

      <h1>엔딩 도감 {unlocked}/{ENDINGS.length}</h1>

      <div className="gallery-grid">

        {ENDINGS.map((ending) => {
          const record = records.endings[ending.id];

          return (
            <div
              key={ending.id}
              className={`gallery-card ${record ? "" : "locked"}`}
            >
              {record ? (
                <>
                  <h3>{ending.title}</h3>
                  <p>{ending.text}</p>
                  <small>{record.count}회 달성 · 처음 {formatDate(record.firstAt)}</small>
                </>
              ) : (
                <>
                  <h3>???</h3>
                  <p>{ending.hint}</p>
                </>
              )}
            </div>
          );
        })}

      </div>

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
        <button className="ghost" onClick={handleReset}>기록 초기화</button>
      </div>

    </div>
  );
}

export default Gallery;
