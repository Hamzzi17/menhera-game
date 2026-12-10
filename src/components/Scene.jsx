import Background, { labelFor } from "../art/Backgrounds";
import { rng } from "../art/shapes";
import Character from "./Character";

// 장면: 배경 그림 + 장식 + 소율.
// public/backgrounds/<배경>.png 가 있으면 그림 대신 그 이미지를 쓴다.

const DECOR_TEXT = [
  ["愛してる", "私を見て"],
  ["離れないで", "ずっと一緒"],
  ["だいすき", "ずっと一緒"],
];

const BRIGHT = ["cafe", "photo", "park", "festival"];

// 소율이가 앉아 있는 장소: 선물한 옷에 앉은 그림(seated.png)이 있으면 그 그림을 쓴다
const SEATED = ["cafe", "movie", "restaurant"];

function Particles({ seed }) {
  const r = rng(seed);
  return (
    <div className="particles" aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${r() * 100}%`,
            fontSize: `${10 + r() * 16}px`,
            animationDelay: `${-r() * 9}s`,
            animationDuration: `${7 + r() * 7}s`,
          }}
        >
          {["♡", "✦", "♥", "✧"][i % 4]}
        </span>
      ))}
    </div>
  );
}

// fx: 지금 대사의 화면 효과 (faint: 눈앞이 핑 돌며 흐려짐, zoom: 소율이 얼굴로 서서히 다가감)
// cast: 화면에 있는 사람 (기본 소율이. 지연 씨·하윤이만 있는 장면이면 그 사람, 아무도 없으면 "none")
// outfit: 소율이가 입고 있는 선물받은 옷
function Scene({ bg = "chat", time, expression, cast, outfit, incident, fx, eventKey, dim, children }) {
  const pair = BRIGHT.includes(bg) ? DECOR_TEXT[2] : DECOR_TEXT[bg.length % 2];

  return (
    <div className={`scene bg-${bg} ${dim ? "dim" : ""} ${fx ? `fx-${fx}` : ""}`}>

      <div className="bg-layer">
        <Background bg={bg} time={time} />
        <img
          key={bg}
          className="bg-image"
          src={`/backgrounds/${bg}.png`}
          alt=""
          onError={(e) => { e.currentTarget.style.display = "none"; }}
        />
      </div>

      <span className="decor-text left">{pair[0]}</span>
      <span className="decor-text right">{pair[1]}</span>

      <Particles seed={bg.length * 7 + 3} />

      <Character expression={expression} who={cast} outfit={outfit} seated={SEATED.includes(bg)} />

      {children}

      <div className="vignette" />

      <span className="scene-label">{labelFor(bg, time)}</span>

      {/* 장소가 바뀔 때만 잠깐 어두워졌다가 밝아진다 (key 가 bg 라서 같은 장소 안에서는 다시 재생되지 않는다) */}
      <div className="scene-fade" key={`fade-${bg}`} aria-hidden="true" />

      {incident && (
        <>
          <div className="incident-flash" key={`f-${eventKey}`} />
          <div className="incident-banner" key={`b-${eventKey}`}>⚡ 돌발 사건!</div>
        </>
      )}
    </div>
  );
}

export default Scene;
