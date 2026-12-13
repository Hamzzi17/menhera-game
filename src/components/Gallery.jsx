import { useState } from "react";
import { ENDINGS } from "../data/endings";
import { TITLES, SPECIAL_TITLES, titlesOf, titleDesc } from "../data/titles";
import { BASE_OUTFIT, OUTFITS, WARDROBE_SIZE } from "../data/outfits";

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

// 소율이의 옷장: 처음 입던 옷 + 선물할 수 있는 옷 (모두 WARDROBE_SIZE 칸).
// 한 번이라도 선물한 옷만 그림이 보이고, 나머지 칸은 소율이의 검은 실루엣에 물음표로 보인다
function Wardrobe({ records }) {
  const known = [BASE_OUTFIT, ...OUTFITS];
  const list = [
    ...known,
    ...Array.from({ length: Math.max(0, WARDROBE_SIZE - known.length) }, (_, i) => ({ id: `slot${i}` })),
  ];
  const owned = (o) => o.id === BASE_OUTFIT.id || Boolean(records.outfits?.[o.id]);
  const count = list.filter(owned).length;
  return (
    <section className="wardrobe" aria-label="소율이의 옷장">
      <h2>👗 소율이의 옷장 <span>{count}/{list.length}</span></h2>
      <div className="wardrobe-grid">
        {list.map((o) => (
          owned(o) ? (
            <div key={o.id} className="wardrobe-card">
              <div className="wardrobe-thumb">
                <img
                  src={o.id === BASE_OUTFIT.id ? "/characters/default.webp" : o.thumb ? o.thumb : o.wornArt === false ? `/outfits/${o.id}.png` : `/characters/outfits/${o.id}/default.webp`}
                  alt=""
                />
              </div>
              <h3>{o.name}</h3>
              <p>{o.desc}</p>
            </div>
          ) : (
            <div key={o.id} className="wardrobe-card locked">
              <div className="wardrobe-thumb silhouette">
                <img src="/characters/default.webp" alt="" />
                <span className="wardrobe-q" aria-hidden="true">?</span>
              </div>
              <h3>???</h3>
              <p>폰의 「선물하기」 기능이나 기념일에 옷을 선물해 보세요</p>
            </div>
          )
        ))}
      </div>
    </section>
  );
}

// fromEnding: 엔딩 화면에서 열었으면 위쪽 버튼은 엔딩으로, 맨 아래에는 타이틀로 가는 버튼도 함께 둔다
function Gallery({ records, fromEnding, onBack, onTitle, onReset }) {
  const seen = ENDINGS.filter((e) => records.endings[e.id]);
  const locked = ENDINGS.filter((e) => !records.endings[e.id]);
  const rate = Math.round((seen.length / ENDINGS.length) * 100);
  const titleTotal = Object.values(TITLES).reduce((n, list) => n + list.length, 0) + SPECIAL_TITLES.length;
  // 엔딩 카드에 붙지 않는 특별 칭호 (엔딩 수집가 등): 수집률 칸에 보여 준다
  const overall = SPECIAL_TITLES.filter((t) => !t.ending && records.titles?.[t.name]).map((t) => t.name);
  const titleCount = seen.reduce((n, e) => n + titlesOf(e.id, records.endings[e.id].count, records.titles).length, 0) + overall.length;

  function handleReset() {
    if (window.confirm("엔딩 도감과 플레이 기록을 모두 지울까요?\n지운 기록은 되돌릴 수 없어요.")) {
      onReset();
    }
  }

  return (
    <div className="game gallery">

      <header className="gallery-header">
        <button className="restart" onClick={onBack}>{fromEnding ? "← 엔딩으로" : "← 타이틀로"}</button>
        <h1>엔딩 도감 <span>{seen.length}/{ENDINGS.length}</span></h1>
      </header>

      {/* 수집률: 큰 숫자 + 굵은 막대로 한눈에 */}
      <section className="gallery-rate" aria-label={`엔딩 수집률 ${rate}퍼센트`}>
        <div className="gallery-rate-top">
          <span className="gallery-rate-label">엔딩 수집률</span>
          <strong className="gallery-rate-num">{rate}<small>%</small></strong>
        </div>
        <div className="gallery-progress" aria-hidden="true">
          <div style={{ width: `${rate}%` }} />
        </div>
        <div className="gallery-rate-sub">
          <span>엔딩 {seen.length} / {ENDINGS.length}</span>
          <span>🏅 칭호 {titleCount} / {titleTotal}</span>
        </div>
        {overall.length > 0 && (
          <div className="title-list gallery-rate-titles">
            {overall.map((t) => <span key={t} className="title-chip" title={titleDesc(t) ?? undefined}>🏅 {t}</span>)}
          </div>
        )}
        {overall.map((t) => titleDesc(t) && <p key={t} className="gallery-rate-desc">{titleDesc(t)}</p>)}
      </section>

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
              {titlesOf(ending.id, record.count, records.titles).length > 0 && (
                <div className="title-list">
                  {titlesOf(ending.id, record.count, records.titles).map((t) => <span key={t} className="title-chip">🏅 {t}</span>)}
                </div>
              )}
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

      <Wardrobe records={records} />

      <h2>최근 플레이</h2>

      {records.plays.length === 0 ? (
        <p className="empty">아직 플레이 기록이 없어요.</p>
      ) : (
        <ul className="play-list">
          {records.plays.slice(0, 5).map((play) => {
            const ending = ENDINGS.find((e) => e.id === play.endingId);

            return (
              <li key={play.at}>
                <span className="play-title">{ending?.title ?? play.endingId}</span>
                <small className="play-stats">
                  <span>❤️ {play.stats.affection}</span>
                  <span>🌀 {play.stats.obsession}</span>
                  <span>💧 {play.stats.anxiety}</span>
                  <span className="play-date">{formatDate(play.at)}</span>
                </small>
              </li>
            );
          })}
        </ul>
      )}

      <div className="gallery-actions">
        <button className="restart" onClick={onBack}>{fromEnding ? "엔딩으로 돌아가기" : "타이틀로 돌아가기"}</button>
        {fromEnding && <button className="ghost" onClick={onTitle}>타이틀로</button>}
      </div>

      <div className="gallery-danger">
        <button className="text-danger" onClick={handleReset}>기록 초기화</button>
      </div>

    </div>
  );
}

export default Gallery;
