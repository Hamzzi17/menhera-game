import { useState } from "react";
import { sparkle } from "../art/shapes";
import { hasArt } from "../data/characterArt";

// 한소율: public/characters/<표정>.webp 일러스트를 보여 준다.
// 표정 전용 그림이 없으면 default.webp 위에 표정 효과(눈물·땀·하트 등)를 얹는다.

// 이미지 효과: 직접 그린 일러스트 위에 표정별 이펙트(눈물·땀·하트 등)를 얹는다.
function ImageFx({ expression }) {
  return (
    <svg className="image-fx" viewBox="0 0 400 560" aria-hidden="true">
      {expression === "angry" && (
        <g stroke="#e8264a" strokeWidth="5" strokeLinecap="round" fill="none">
          <path d="M 276 108 q 12 4 16 14 M 276 108 q 4 14 -6 22 M 292 122 q -14 -2 -22 8" />
        </g>
      )}
      {(expression === "cry" || expression === "sad") && (
        <g fill="#a8dcff" opacity="0.9">
          {/* 눈물: 눈 바로 아래(눈꼬리 안쪽)에서 볼을 따라 흐른다 */}
          <path d="M 160 202 Q 154 217 161 229 Q 168 217 164 202 Z" />
          <path d="M 241 184 Q 235 199 242 211 Q 249 199 245 184 Z" />
          {expression === "cry" && (
            <>
              <path d="M 163 205 Q 157 232 165 256 Q 173 232 168 205 Z" opacity="0.7" />
              <path d="M 244 187 Q 238 212 246 236 Q 254 212 249 187 Z" opacity="0.7" />
            </>
          )}
        </g>
      )}
      {expression === "shy" && (
        <path d="M 266 140 Q 257 160 266 171 Q 277 160 266 140 Z" fill="#cfeaff" stroke="#2a1230" strokeWidth="2" />
      )}
      {expression === "surprised" && (
        <g fill="#ff4fa3" stroke="#fff" strokeWidth="2">
          <path d="M 322 90 L 336 90 L 332 140 L 326 140 Z" />
          <circle cx="329" cy="152" r="6" />
        </g>
      )}
      {expression === "happy" && (
        <g fill="#fff4a8" stroke="#2a1230" strokeWidth="1.2">
          <path d={sparkle(60, 190, 16)} />
          <path d={sparkle(344, 230, 12)} />
          <path d={sparkle(332, 110, 9)} />
        </g>
      )}
      {expression === "yandere" && (
        <g>
          <ellipse cx="151" cy="198" rx="20" ry="13" fill="#ff1f7a" opacity="0.35" />
          <ellipse cx="253" cy="194" rx="20" ry="13" fill="#ff1f7a" opacity="0.35" />
        </g>
      )}
    </svg>
  );
}

// 소율이가 아닌 사람이 화면에 있을 때: public/characters/<이름>-<표정>.webp → public/characters/<이름>.webp
// (예: jiyeon-happy.webp, jiyeon.webp) 그림이 없으면 아무도 그리지 않는다 (대사창의 이름으로 누가 말하는지 알 수 있다)
function Cameo({ who, expression }) {
  const [failed, setFailed] = useState({});
  if (who === "none") return null;
  const src = [`/characters/${who}-${expression}.webp`, `/characters/${who}.webp`].find((c) => hasArt(c) && !failed[c]);
  if (!src) return null;
  return (
    <div className={`character cameo ${who}`}>
      <div className="character-face">
        <img
          key={src}
          className="character-image custom"
          src={src}
          alt=""
          onError={() => setFailed((prev) => ({ ...prev, [src]: true }))}
        />
      </div>
    </div>
  );
}

// 선물한 옷의 그림은 표정이 몇 개뿐이라, 비슷한 표정의 그림을 대신 쓴다
const OUTFIT_ALIAS = { cute: "shy", lovesick: "shy", annoyed: "angry" };

// 표정별 이미지 후보: public/characters/<표정>.webp → public/characters/default.webp
// who: 화면에 있는 사람 (기본 소율이. "none" 이면 아무도 없는 장면)
// outfit: 선물한 옷을 입고 있으면 그 옷의 그림을 먼저 쓴다 (data/outfits.js)
// seated: 앉아 있는 장면이면 그 옷의 앉은 그림(seated.webp)을 기본 그림보다 먼저 쓴다
function Character({ expression = "normal", who = "soyul", outfit, seated }) {
  const [failed, setFailed] = useState({});

  if (who !== "soyul") return <Cameo key={who} who={who} expression={expression} />;

  const candidates = [
    ...(outfit ? [
      `/characters/outfits/${outfit}/${expression}.webp`,
      ...(OUTFIT_ALIAS[expression] ? [`/characters/outfits/${outfit}/${OUTFIT_ALIAS[expression]}.webp`] : []),
      ...(seated ? [`/characters/outfits/${outfit}/seated.webp`] : []),
      `/characters/outfits/${outfit}/default.webp`,
    ] : []),
    `/characters/${expression}.webp`,
    "/characters/default.webp",
  ];
  // 실제로 있는 그림만 (없는 그림을 요청했다가 실패하는 동안 기다리지 않도록)
  const src = candidates.find((c) => hasArt(c) && !failed[c]);
  // 표정 전용 그림이 있으면 그림 자체가 표정을 담고 있으므로 효과를 덧그리지 않는다.
  const isFallback = src === "/characters/default.webp";

  return (
    <div className={`character ${expression}`}>
      <div className="character-face">
        {src && (
          <>
            <img
              key={src}
              className={`character-image${isFallback ? "" : " custom"}`}
              src={src}
              alt=""
              onError={() => setFailed((prev) => ({ ...prev, [src]: true }))}
            />
            {isFallback && <ImageFx expression={expression} />}
          </>
        )}
      </div>
    </div>
  );
}

export default Character;
