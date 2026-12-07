import Background, { BACKGROUNDS } from "../art/Backgrounds";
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

function Scene({ bg = "chat", expression, outfit, phone, incident, eventKey, dim, children }) {
  const info = BACKGROUNDS[bg] ?? BACKGROUNDS.chat;
  const pair = BRIGHT.includes(bg) ? DECOR_TEXT[2] : DECOR_TEXT[bg.length % 2];

  return (
    <div className={`scene bg-${bg} ${dim ? "dim" : ""}`}>

      <div className="bg-layer">
        <Background bg={bg} />
        <img
          key={bg}
          className="bg-photo"
          src={`/backgrounds/${bg}.png`}
          alt=""
          onError={(e) => { e.currentTarget.style.display = "none"; }}
        />
      </div>

      <span className="decor-text left">{pair[0]}</span>
      <span className="decor-text right">{pair[1]}</span>

      <Particles seed={bg.length * 7 + 3} />

      <Character expression={expression} outfit={outfit} phone={phone} />

      {children}

      <div className="vignette" />

      <span className="scene-label">{info.label}</span>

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
