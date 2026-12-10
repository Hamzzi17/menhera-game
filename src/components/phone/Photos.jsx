import { useContext, useState } from "react";
import { photoById } from "../../data/photos.js";
import { PhotoArt } from "./photoArt.js";

// 사진 한 장: public/photos/<그림>.png → public/photos/<id>.png, 둘 다 없으면 이모지와 색으로 만든 임시 그림
export function PhotoImage({ id, className = "" }) {
  const photo = photoById(id);
  const art = useContext(PhotoArt)[id];
  const [failed, setFailed] = useState({});
  if (!photo) return null;

  const src = [...(art ? [art] : []), photo.id].map((f) => `/photos/${f}.png`).find((f) => !failed[f]);

  if (!src) {
    const [a, b] = photo.tone ?? ["#c9c3d6", "#8d86a3"];
    return (
      <span className={`photo-img placeholder ${className}`} style={{ background: `linear-gradient(160deg, ${a}, ${b})` }}>
        <span className="photo-emoji">{photo.emoji}</span>
      </span>
    );
  }

  return (
    <img
      className={`photo-img ${className}`}
      key={src}
      src={src}
      alt={photo.title}
      onError={() => setFailed((prev) => ({ ...prev, [src]: true }))}
    />
  );
}

// 사진 격자: 날짜별로 묶어서 보여 준다
function PhotoGrid({ photos, onPick }) {
  const groups = [];
  for (const p of photos) {
    const last = groups[groups.length - 1];
    if (last && last.date === p.date) last.items.push(p);
    else groups.push({ date: p.date, items: [p] });
  }

  return (
    <div className="photo-scroll">
      {groups.map((g) => (
        <section key={g.date}>
          <h4 className="photo-date">{g.date}</h4>
          <div className="photo-grid">
            {g.items.map((p) => (
              <button key={p.id} className="photo-cell" onClick={() => onPick(p.id)} aria-label={p.title}>
                <PhotoImage id={p.id} />
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

// 「사진」 앱: 격자 → 눌러서 크게 보기
export function PhotosApp({ photos, onBack }) {
  const [open, setOpen] = useState(null);

  if (open) {
    const photo = photoById(open);
    return (
      <div className="ios-app photos viewer">
        <div className="list-head dark">
          <button className="back" onClick={() => setOpen(null)}>‹ 사진</button>
          <span className="photo-viewer-title">{photo.title}</span>
        </div>
        <div className="photo-viewer">
          <PhotoImage id={open} className="large" />
        </div>
        <p className="photo-viewer-date">{photo.date}</p>
      </div>
    );
  }

  return (
    <div className="ios-app photos">
      <div className="list-head">
        <button className="back" onClick={onBack}>‹ 홈</button>
        <h2>사진</h2>
      </div>
      <PhotoGrid photos={photos} onPick={setOpen} />
    </div>
  );
}

// 사진 고르기 (카톡에서 사진을 보낼 때): 하나 골라서 크게 본 뒤 「보내기」
export function PhotoPicker({ photos, title = "보낼 사진 고르기", onSend, onCancel }) {
  const [picked, setPicked] = useState(null);

  return (
    <div className="ios-app photos picker">
      <div className="list-head">
        <button className="back" onClick={onCancel}>취소</button>
        <span className="picker-title">{title}</span>
        <button className="send" disabled={!picked} onClick={() => picked && onSend(picked)}>보내기</button>
      </div>
      {picked && (
        <div className="picker-preview">
          <PhotoImage id={picked} className="large" />
          <span>{photoById(picked).title}</span>
        </div>
      )}
      <PhotoGrid photos={photos} onPick={setPicked} />
    </div>
  );
}
