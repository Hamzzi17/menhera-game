import { useState } from "react";
import { heart, sparkle } from "../art/shapes";

// 한소율 (지뢰계 스타일). 표정 × 의상 조합을 SVG로 그린다.
// public/characters/<표정>.png 가 있으면 그 이미지가 우선 표시된다.

const INK = "#2a1230";
const SKIN = "#fde7df";
const SKIN_SHADE = "#f3c3c3";
const PINK = "#ff4fa3";
const PINK_DEEP = "#d6247f";

const FACES = {
  normal:    { eye: "open",  brow: "soft",  mouth: "smile",  blush: 0.4, hatch: 1 },
  happy:     { eye: "happy", brow: "up",    mouth: "grin",   blush: 0.7, hatch: 2, stars: true, hands: 386 },
  cute:      { eye: "heart", brow: "up",    mouth: "cat",    blush: 0.75, hatch: 2, hearts: true, hands: 378 },
  sad:       { eye: "wet",   brow: "worry", mouth: "frown",  blush: 0.25, tear: 1 },
  annoyed:   { eye: "angry", brow: "angry", mouth: "pout",   blush: 0.5, vein: true },
  angry:     { eye: "angry", brow: "angry", mouth: "grit",   blush: 0.15, vein: true },
  cry:       { eye: "wet",   brow: "worry", mouth: "wobble", blush: 0.5, tear: 2 },
  shy:       { eye: "side",  brow: "soft",  mouth: "pout",   blush: 1, hatch: 3, sweat: true, hands: 338 },
  yandere:   { eye: "dark",  brow: "flat",  mouth: "creep",  blush: 0.2, aura: true },
  lovesick:  { eye: "dark",  brow: "soft",  mouth: "creep",  blush: 1, hatch: 3, aura: true },
  surprised: { eye: "tiny",  brow: "up",    mouth: "o",      blush: 0.3, sweat: true },
};

/* ---------------- 눈 ---------------- */

function Eye({ type, cx, cy, dir }) {
  // dir: 왼쪽 눈 -1, 오른쪽 눈 +1 (바깥쪽 방향)
  const flick = (
    <path
      d={`M ${cx - dir * 27} ${cy - 8} Q ${cx} ${cy - 40} ${cx + dir * 28} ${cy - 10} L ${cx + dir * 38} ${cy - 18}`}
      stroke={INK} strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round"
    />
  );
  const shadow = <ellipse cx={cx} cy={cy - 22} rx="31" ry="11" fill={PINK} opacity="0.32" />;
  const crease = (
    <g stroke={INK} strokeLinecap="round" fill="none">
      <path d={`M ${cx - 22} ${cy - 24} Q ${cx} ${cy - 40} ${cx + 22} ${cy - 24}`} strokeWidth="2" opacity="0.55" />
      <path d={`M ${cx + dir * 30} ${cy - 14} l ${dir * 10} -5 M ${cx + dir * 28} ${cy - 6} l ${dir * 11} -1`} strokeWidth="3" />
    </g>
  );
  const lowerLash = (
    <path
      d={`M ${cx - 20} ${cy + 27} Q ${cx} ${cy + 33} ${cx + 20} ${cy + 27}`}
      stroke={INK} strokeWidth="2" fill="none" opacity="0.55" strokeLinecap="round"
    />
  );

  const sclera = (ry = 30) => (
    <ellipse cx={cx} cy={cy} rx="27" ry={ry} fill="#fff" stroke={INK} strokeWidth="1.5" />
  );

  const iris = ({ rx = 20, ry = 25, dx = 0, dy = 0, fill = "url(#irisG)", pr = 9, pry = 13 }) => (
    <>
      <ellipse cx={cx + dx} cy={cy + dy} rx={rx} ry={ry} fill={fill} stroke="#4a1244" strokeWidth="1.5" />
      <ellipse cx={cx + dx} cy={cy + dy + 1} rx={pr} ry={pry} fill="#26082e" />
    </>
  );

  const shine = (dx = 0, dy = 0) => (
    <>
      <ellipse cx={cx - 7 + dx} cy={cy - 10 + dy} rx="7.5" ry="8.5" fill="#fff" />
      <circle cx={cx + 8 + dx} cy={cy + 10 + dy} r="3.6" fill="#fff" />
      <circle cx={cx + 10 + dx} cy={cy - 2 + dy} r="2" fill="#ffd6ec" />
    </>
  );

  switch (type) {
    case "happy":
      return (
        <g className="eye">
          <path
            d={`M ${cx - 26} ${cy + 10} Q ${cx} ${cy - 28} ${cx + 26} ${cy + 10}`}
            stroke={INK} strokeWidth="8" fill="none" strokeLinecap="round"
          />
          <path
            d={`M ${cx + dir * 24} ${cy + 4} L ${cx + dir * 36} ${cy - 4}`}
            stroke={INK} strokeWidth="5" strokeLinecap="round"
          />
        </g>
      );

    case "heart":
      return (
        <g className="eye">
          {shadow}
          {sclera()}
          <ellipse cx={cx} cy={cy + 1} rx="21" ry="26" fill="url(#irisG)" stroke="#4a1244" strokeWidth="1.5" />
          <path d={heart(cx, cy + 2, 11)} fill="#fff4fa" />
          <path d={heart(cx, cy + 2, 7)} fill="#ff7ab8" />
          <circle cx={cx - 9} cy={cy - 12} r="5" fill="#fff" />
          {flick}
          {lowerLash}
        </g>
      );

    case "angry":
      return (
        <g className="eye">
          {sclera(27)}
          {iris({ rx: 19, ry: 22, dy: 2, pr: 6.5, pry: 11 })}
          <ellipse cx={cx - 6} cy={cy - 4} rx="5" ry="5.5" fill="#fff" />
          {/* 위 눈꺼풀을 사선으로 덮는다 */}
          <path
            d={`M ${cx + dir * 36} ${cy - 44} L ${cx - dir * 36} ${cy - 44} L ${cx - dir * 36} ${cy + 2} L ${cx + dir * 36} ${cy - 20} Z`}
            fill={SKIN}
          />
          <path
            d={`M ${cx + dir * 34} ${cy - 20} L ${cx - dir * 30} ${cy + 1}`}
            stroke={INK} strokeWidth="7" strokeLinecap="round"
          />
        </g>
      );

    case "wet":
      return (
        <g className="eye">
          {shadow}
          {sclera(31)}
          {iris({ rx: 21, ry: 27, dy: 3, pr: 8, pry: 12 })}
          <ellipse cx={cx - 6} cy={cy - 6} rx="10" ry="11" fill="#fff" />
          <circle cx={cx + 9} cy={cy + 12} r="4.5" fill="#fff" />
          <path
            d={`M ${cx - 20} ${cy + 20} Q ${cx} ${cy + 36} ${cx + 20} ${cy + 20}`}
            stroke="#bfe6ff" strokeWidth="4" fill="none" opacity="0.9" strokeLinecap="round"
          />
          {flick}
        </g>
      );

    case "side":
      return (
        <g className="eye">
          {shadow}
          {sclera(28)}
          {iris({ rx: 18, ry: 24, dx: -dir * 0 + 7, dy: 4, pr: 8, pry: 12 })}
          <ellipse cx={cx + 1} cy={cy - 6} rx="6" ry="7" fill="#fff" />
          <circle cx={cx + 14} cy={cy + 12} r="3" fill="#fff" />
          {flick}
          {lowerLash}
        </g>
      );

    case "dark":
      return (
        <g className="eye">
          <ellipse cx={cx} cy={cy + 30} rx="26" ry="8" fill="#5a1d55" opacity="0.55" />
          {sclera(29)}
          <ellipse cx={cx} cy={cy + 1} rx="17" ry="25" fill="#b5106f" stroke="#2a0a30" strokeWidth="1.5" />
          <ellipse cx={cx} cy={cy + 1} rx="13" ry="21" fill="#2a0a30" />
          <circle cx={cx} cy={cy + 1} r="4" fill="#ff2a95" opacity="0.8" />
          {flick}
        </g>
      );

    case "tiny":
      return (
        <g className="eye">
          {sclera(31)}
          <ellipse cx={cx} cy={cy} rx="9" ry="12" fill="url(#irisG)" stroke="#4a1244" strokeWidth="1.2" />
          <ellipse cx={cx} cy={cy} rx="4" ry="6" fill="#26082e" />
          <circle cx={cx - 3} cy={cy - 4} r="2.5" fill="#fff" />
          {flick}
        </g>
      );

    default: // open
      return (
        <g className="eye">
          {shadow}
          {sclera()}
          {iris({})}
          {shine()}
          {flick}
          {crease}
          {lowerLash}
        </g>
      );
  }
}

/* ---------------- 눈썹 / 입 ---------------- */

function Brows({ type }) {
  const d = {
    soft:  ["M 124 212 Q 150 200 176 210", "M 224 210 Q 250 200 276 212"],
    up:    ["M 124 206 Q 150 190 176 204", "M 224 204 Q 250 190 276 206"],
    worry: ["M 124 214 L 176 198", "M 224 198 L 276 214"],
    angry: ["M 124 196 L 178 214", "M 222 214 L 276 196"],
    flat:  ["M 124 206 L 176 206", "M 224 206 L 276 206"],
  }[type];
  return d.map((p) => (
    <path key={p} d={p} stroke="#3a2150" strokeWidth="4.5" strokeLinecap="round" fill="none" />
  ));
}

function Mouth({ type }) {
  const s = { stroke: INK, strokeWidth: 3.5, fill: "none", strokeLinecap: "round", strokeLinejoin: "round" };
  switch (type) {
    case "grin":
      return (
        <g>
          <path d="M 176 312 Q 200 346 224 312 Z" fill="#c2234f" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M 187 325 Q 200 335 213 325 Q 200 318 187 325 Z" fill="#ff8aa8" />
          <path d="M 178 313 L 222 313" stroke="#fff" strokeWidth="4" opacity="0.9" />
        </g>
      );
    case "cat":
      return <path d="M 182 316 Q 191 328 200 316 Q 209 328 218 316" {...s} />;
    case "frown":
      return <path d="M 186 328 Q 200 314 214 328" {...s} />;
    case "grit":
      return (
        <g>
          <path d="M 180 322 Q 200 314 220 322 L 216 334 Q 200 328 184 334 Z" fill="#fff" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M 190 320 L 190 332 M 200 318 L 200 330 M 210 320 L 210 332" stroke={INK} strokeWidth="1.6" />
        </g>
      );
    case "wobble":
      return <path d="M 182 330 Q 191 318 200 328 Q 209 338 218 326" {...s} />;
    case "pout":
      return <path d="M 190 322 Q 200 328 210 322" {...s} />;
    case "o":
      return <ellipse cx="200" cy="326" rx="9" ry="12" fill="#8a1b3d" stroke={INK} strokeWidth="3" />;
    case "creep":
      return (
        <g>
          <path d="M 160 308 Q 200 352 240 308 Q 200 322 160 308 Z" fill="#fff" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M 175 313 L 177 322 M 190 318 L 191 330 M 205 319 L 205 331 M 220 318 L 219 330 M 232 313 L 229 322" stroke={INK} strokeWidth="1.8" />
        </g>
      );
    default:
      return <path d="M 186 318 Q 200 330 214 318" {...s} />;
  }
}

/* ---------------- 의상 ---------------- */

function Outfit({ type }) {
  switch (type) {
    case "date":
      return (
        <g>
          {/* 핑크 블라우스 */}
          <path d="M40 560 C 50 450 120 408 200 404 C 280 408 350 450 360 560 Z" fill="#f6b8d0" />
          <path d="M40 560 C 44 500 70 470 96 452 L 96 560 Z" fill="#ee9fc0" opacity="0.6" />
          {/* 검은 멜빵 점퍼스커트 */}
          <path d="M150 410 L 168 420 L 160 560 L 120 560 Z" fill="#17101c" />
          <path d="M250 410 L 232 420 L 240 560 L 280 560 Z" fill="#17101c" />
          <path d="M138 480 Q 200 500 262 480 L 280 560 L 120 560 Z" fill="#17101c" />
          {/* 레이스업 리본 */}
          {[500, 520, 540].map((y, i) => (
            <path key={y} d={i % 2 ? `M 170 ${y} L 230 ${y + 18}` : `M 230 ${y} L 170 ${y + 18}`} stroke="#ff8cc2" strokeWidth="3" strokeLinecap="round" />
          ))}
          {/* 동그란 흰 칼라 + 리본 */}
          <path d="M146 404 Q 200 446 254 404 Q 264 424 246 438 Q 200 466 154 438 Q 136 424 146 404 Z" fill="#fff" />
          <path d="M200 436 L 168 420 L 170 454 Z M200 436 L 232 420 L 230 454 Z" fill="#17101c" />
          <circle cx="200" cy="437" r="7" fill="#17101c" />
          <circle cx="200" cy="437" r="3.5" fill="#fff" />
          {/* 어깨 프릴 */}
          <path d="M60 470 Q 80 430 118 424 L 112 470 Z" fill="#fff" opacity="0.92" />
          <path d="M340 470 Q 320 430 282 424 L 288 470 Z" fill="#fff" opacity="0.92" />
        </g>
      );

    case "street":
      return (
        <g>
          {/* 검은 레이스 이너 */}
          <path d="M120 412 Q 200 400 280 412 L 300 560 L 100 560 Z" fill="#16101a" />
          <path d="M150 430 Q 200 470 250 430" stroke="#6a4a7a" strokeWidth="3" fill="none" strokeDasharray="4 3" />
          {/* 봄버 재킷 */}
          <path d="M30 560 C 36 450 100 410 148 404 L 176 560 Z" fill="#221a28" />
          <path d="M370 560 C 364 450 300 410 252 404 L 224 560 Z" fill="#221a28" />
          <path d="M148 404 L 176 560 M 252 404 L 224 560" stroke="#3b2f45" strokeWidth="6" />
          <path d="M120 404 L 150 400 L 164 440 L 130 436 Z" fill="#2c2233" />
          <path d="M280 404 L 250 400 L 236 440 L 270 436 Z" fill="#2c2233" />
          <rect x="60" y="470" width="12" height="40" rx="3" fill="#8a8494" />
          {/* 체인 */}
          <path d="M70 520 Q 130 470 190 540" stroke="#d9d4e2" strokeWidth="4" fill="none" strokeDasharray="7 3" />
          <path d="M330 520 Q 270 470 210 540" stroke="#d9d4e2" strokeWidth="4" fill="none" strokeDasharray="7 3" />
          <path d={heart(200, 548, 11)} fill="#ff4fa3" stroke="#fff" strokeWidth="2" />
          {/* 핑크 스트랩 */}
          <path d="M110 420 L 90 560" stroke="#ff4fa3" strokeWidth="5" />
        </g>
      );

    case "pajama":
      return (
        <g>
          {/* 큼직한 라벤더 티셔츠 (한쪽 어깨가 흘러내림) */}
          <path d="M20 560 C 30 450 100 414 168 406 L 232 406 C 300 414 372 450 382 560 Z" fill="#d3c8e6" />
          <path d="M232 406 C 300 414 372 450 382 560 L 330 560 C 330 480 300 440 250 424 Z" fill="#c0b2da" />
          <path d="M150 406 Q 200 448 262 410 L 300 426 Q 210 480 130 430 Z" fill="#f5eef9" opacity="0.9" />
          {/* 토끼 프린트 */}
          <circle cx="200" cy="506" r="26" fill="#fff" />
          <ellipse cx="188" cy="470" rx="7" ry="20" fill="#fff" />
          <ellipse cx="212" cy="470" rx="7" ry="20" fill="#fff" />
          <ellipse cx="188" cy="472" rx="3.4" ry="13" fill="#ffb3d3" />
          <ellipse cx="212" cy="472" rx="3.4" ry="13" fill="#ffb3d3" />
          <circle cx="192" cy="504" r="2.6" fill={INK} />
          <circle cx="208" cy="504" r="2.6" fill={INK} />
          <path d="M197 512 L 203 512 L 200 516 Z" fill="#ff6fa8" />
          <text x="318" y="470" fontSize="20" fill="#7a5ea8" fontWeight="700">z Z</text>
        </g>
      );

    default: // jirai
      return (
        <g>
          <path d="M40 560 C 50 450 120 408 200 404 C 280 408 350 450 360 560 Z" fill="#1a121f" />
          <path d="M40 560 C 44 500 70 470 96 452 L 96 560 Z" fill="#2a1d30" opacity="0.7" />
          {/* 어깨 프릴 */}
          <path d="M44 480 Q 70 428 124 420 L 116 476 Q 80 470 44 480 Z" fill="#f4ecf6" />
          <path d="M356 480 Q 330 428 276 420 L 284 476 Q 320 470 356 480 Z" fill="#f4ecf6" />
          {/* 프릴 칼라 */}
          <path d="M138 404 Q 200 448 262 404 L 276 432 Q 200 482 124 432 Z" fill="#fff" />
          {Array.from({ length: 9 }, (_, i) => {
            const t = i / 8;
            const x = 130 + t * 140;
            const y = 436 + Math.sin(t * Math.PI) * 30;
            return <circle key={i} cx={x} cy={y} r="11" fill="#fff" stroke="#e8d6ea" strokeWidth="1.5" />;
          })}
          {/* 리본 */}
          <path d="M200 458 L 160 438 L 162 482 Z M200 458 L 240 438 L 238 482 Z" fill="#17101c" stroke={PINK} strokeWidth="3" strokeLinejoin="round" />
          <circle cx="200" cy="459" r="9" fill={PINK} />
          <path d={heart(200, 459, 4)} fill="#fff" />
          {/* 장식 단추 */}
          {[500, 530].map((y) => (
            <path key={y} d={heart(200, y, 6)} fill={PINK} />
          ))}
          <path d="M 70 540 Q 200 570 330 540" stroke={PINK} strokeWidth="3" fill="none" strokeDasharray="2 6" strokeLinecap="round" />
        </g>
      );
  }
}

/* ---------------- 머리 장식 ---------------- */

function Bunny({ x, y, rot = -14, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <ellipse cx="-8" cy="-22" rx="5" ry="15" fill="#fff" stroke="#e7cde0" strokeWidth="1.2" />
      <ellipse cx="8" cy="-22" rx="5" ry="15" fill="#fff" stroke="#e7cde0" strokeWidth="1.2" />
      <ellipse cx="-8" cy="-22" rx="2.2" ry="10" fill="#ffb3d3" />
      <ellipse cx="8" cy="-22" rx="2.2" ry="10" fill="#ffb3d3" />
      <ellipse cx="0" cy="0" rx="14" ry="12" fill="#fff" stroke="#e7cde0" strokeWidth="1.2" />
      <circle cx="-5" cy="-1" r="1.8" fill={INK} />
      <circle cx="5" cy="-1" r="1.8" fill={INK} />
      <path d="M -2 4 L 2 4 L 0 6.5 Z" fill="#ff6fa8" />
    </g>
  );
}

function XPin({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-20" y="-4.5" width="40" height="9" rx="4.5" fill="#fff" stroke="#e1c6e0" strokeWidth="1" transform="rotate(32)" />
      <rect x="-20" y="-4.5" width="40" height="9" rx="4.5" fill={PINK} transform="rotate(-32)" />
      <circle cx="0" cy="0" r="3" fill="#fff" />
    </g>
  );
}

function Bow({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 L -38 -24 Q -46 0 -38 26 Z" fill={PINK} stroke={PINK_DEEP} strokeWidth="2" strokeLinejoin="round" />
      <path d="M0 0 L 38 -24 Q 46 0 38 26 Z" fill={PINK} stroke={PINK_DEEP} strokeWidth="2" strokeLinejoin="round" />
      <path d="M-30 -10 L -8 -2 M 30 -10 L 8 -2" stroke="#ff9bc9" strokeWidth="3" strokeLinecap="round" />
      <circle cx="0" cy="0" r="9" fill={PINK_DEEP} />
      <path d={heart(0, 0, 4)} fill="#fff" />
    </g>
  );
}

/* ---------------- 폰 소품 ---------------- */

function Phone() {
  return (
    <g transform="translate(284 404) rotate(-12)">
      <rect x="0" y="0" width="76" height="128" rx="13" fill="#ff7ab8" stroke="#d6247f" strokeWidth="2.5" />
      <rect x="7" y="9" width="62" height="104" rx="7" fill="#1c1030" />
      <rect x="14" y="20" width="36" height="13" rx="6" fill="#ffe2f0" />
      <rect x="26" y="40" width="36" height="13" rx="6" fill="#ff7ab8" />
      <rect x="14" y="60" width="44" height="13" rx="6" fill="#ffe2f0" />
      <rect x="26" y="80" width="30" height="13" rx="6" fill="#ff7ab8" />
      <circle cx="38" cy="122" r="3" fill="#fff" opacity="0.8" />
      <path d={heart(64, 12, 6)} fill="#fff" opacity="0.85" />
      {/* 손가락 */}
      {[18, 40, 62, 84].map((y) => (
        <rect key={y} x="-14" y={y} width="26" height="15" rx="7.5" fill={SKIN} stroke={SKIN_SHADE} strokeWidth="1.5" />
      ))}
      <ellipse cx="66" cy="104" rx="14" ry="10" fill={SKIN} stroke={SKIN_SHADE} strokeWidth="1.5" transform="rotate(-20 66 104)" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={-12 + i * 0.1} y={22 + i * 22} width="9" height="9" rx="4" fill="#ff8cc2" opacity="0.9" />
      ))}
    </g>
  );
}

/* ---------------- 손 (입가/턱 아래로 모은 포즈) ---------------- */

function Hands({ y }) {
  // 턱 밑에 모은 두 손 (고양이 앞발처럼 동글동글)
  return (
    <g stroke={INK} strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round">
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(${200 + d * 23} ${y}) rotate(${d * 14})`}>
          {[-13, 0, 13].map((x) => (
            <circle key={x} cx={x} cy="-15" r="8.5" fill={SKIN} />
          ))}
          <ellipse cx="0" cy="0" rx="24" ry="19" fill={SKIN} />
          <path d="M -7 -10 L -7 -3 M 7 -10 L 7 -3" fill="none" strokeWidth="2" />
          <ellipse cx="0" cy="8" rx="9" ry="5" fill="#ff8fb8" opacity="0.45" stroke="none" />
        </g>
      ))}
    </g>
  );
}


/* ---------------- 본체 ---------------- */

const TONE = "url(#tone)";

function FaceSvg({ expression, outfit, phone }) {
  const f = FACES[expression] ?? FACES.normal;
  const cry = f.tear === 2;
  const lineArt = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round" };

  return (
    <svg viewBox="0 0 400 560" role="img" aria-label={`소율 (${expression})`} className="soyul-svg">
      <defs>
        <linearGradient id="irisG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff8ac4" />
          <stop offset="0.55" stopColor="#c0309a" />
          <stop offset="1" stopColor="#5b1a8a" />
        </linearGradient>
        <linearGradient id="hairG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2e1c3e" />
          <stop offset="1" stopColor="#170d20" />
        </linearGradient>
        <radialGradient id="aura" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.35" stopColor="#1a0414" stopOpacity="0" />
          <stop offset="0.8" stopColor="#000" stopOpacity="0.5" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        {/* 만화 스크린톤 (망점) */}
        <pattern id="tone" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
          <circle cx="3.5" cy="3.5" r="1.5" fill="#d9c6f2" />
        </pattern>
        <pattern id="toneSkin" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
          <circle cx="3" cy="3" r="1" fill="#e9a6b0" />
        </pattern>
      </defs>

      {f.aura && <ellipse cx="200" cy="270" rx="200" ry="270" fill="url(#aura)" />}

      {/* 단발 뒷머리 */}
      <path d="M86 250 C 66 90 334 90 314 250 C 322 320 312 372 296 404 L 104 404 C 88 372 78 320 86 250 Z" fill="url(#hairG)" {...lineArt} />
      <path d="M96 330 C 100 360 104 380 112 398 L 140 398 C 128 370 118 344 112 318 Z" fill={TONE} opacity="0.5" />
      <path d="M304 330 C 300 360 296 380 288 398 L 260 398 C 272 370 282 344 288 318 Z" fill={TONE} opacity="0.5" />

      {/* 몸 + 의상 (잉크 선) */}
      <g stroke={INK} strokeWidth="2.2" strokeLinejoin="round">
        <Outfit type={outfit} />
      </g>

      {/* 목 */}
      <path d="M178 336 L 178 410 Q 200 428 222 410 L 222 336 Z" fill={SKIN_SHADE} {...lineArt} strokeWidth="2.4" />

      {/* 초커 */}
      <path d="M172 372 Q 200 394 228 372 L 228 386 Q 200 408 172 386 Z" fill="#14101a" {...lineArt} strokeWidth="2" />
      {outfit === "street" ? (
        <path d="M200 394 L 200 418 M 192 402 L 208 402" stroke="#e6e2ee" strokeWidth="4" strokeLinecap="round" />
      ) : (
        <path d={heart(200, 402, 8)} fill={PINK} stroke={INK} strokeWidth="2" />
      )}

      {/* 얼굴 (둥글고 볼이 통통한 만화체) */}
      <path d="M102 240 C 98 146 302 146 298 240 C 300 304 258 354 200 360 C 142 354 100 304 102 240 Z" fill={SKIN} {...lineArt} />
      <path d="M112 280 C 126 326 160 352 200 358 C 166 344 140 318 128 270 Z" fill="url(#toneSkin)" opacity="0.5" />

      {/* 볼터치 + 빗금 */}
      <ellipse cx="128" cy="296" rx="27" ry="12" fill="#ff6fa8" opacity={f.blush} />
      <ellipse cx="272" cy="296" rx="27" ry="12" fill="#ff6fa8" opacity={f.blush} />
      {f.hatch &&
        Array.from({ length: f.hatch + 2 }, (_, i) => (
          <g key={i} stroke="#ff3f8a" strokeWidth="2.4" strokeLinecap="round" opacity="0.75">
            <path d={`M ${112 + i * 11} 288 l 6 14`} />
            <path d={`M ${252 + i * 11} 288 l 6 14`} />
          </g>
        ))}

      {/* 눈물 줄기 */}
      {cry && (
        <g>
          <path d="M 136 288 Q 126 332 140 374 Q 152 332 150 288 Z" fill="#a8dcff" opacity="0.85" />
          <path d="M 264 288 Q 274 332 260 374 Q 248 332 250 288 Z" fill="#a8dcff" opacity="0.85" />
          <path d="M 130 286 Q 124 332 134 368" stroke="#5a2a60" strokeWidth="3" fill="none" opacity="0.6" />
          <path d="M 270 286 Q 276 332 266 368" stroke="#5a2a60" strokeWidth="3" fill="none" opacity="0.6" />
        </g>
      )}
      {f.tear === 1 && (
        <path d="M 130 292 Q 122 312 132 326 Q 142 312 134 292 Z" fill="#a8dcff" opacity="0.85" />
      )}

      {/* 코 */}
      <path d="M 197 304 Q 200 307 203 304" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.6" />

      {/* 눈 (몸 아래쪽으로 조금 내려서 어려 보이게) */}
      <g className="blink">
        <Eye type={f.eye} cx={150} cy={258} dir={-1} />
        <Eye type={f.eye} cx={250} cy={258} dir={1} />
      </g>

      <Brows type={f.brow} />
      <Mouth type={f.mouth} />

      {/* 앞머리: 중간 가르마 + 부드러운 곡선 */}
      <path
        d="M98 246 C 92 100 308 100 302 246 C 296 204 286 190 266 190 C 258 212 240 222 222 214 C 214 204 206 188 192 184 C 184 206 168 220 148 220 C 130 218 112 222 98 240 Z"
        fill="url(#hairG)"
        {...lineArt}
      />
      <path d="M 120 150 C 136 124 180 112 220 118" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.35" />
      <path d="M 232 130 C 262 140 284 164 290 196" fill="none" stroke={TONE} strokeWidth="16" opacity="0.5" />
      {/* 옆머리 (얼굴을 감싸는 단발) */}
      <path d="M98 230 C 86 290 90 350 104 392 C 122 378 126 306 120 236 Z" fill="url(#hairG)" {...lineArt} />
      <path d="M302 230 C 314 290 310 350 296 392 C 278 378 274 306 280 236 Z" fill="url(#hairG)" {...lineArt} />
      {/* 포인트 컬러 */}
      <path d="M 150 150 Q 160 184 152 222" stroke={PINK} strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M 112 300 C 108 330 112 360 118 380" stroke={PINK} strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M 288 300 C 292 330 288 360 282 380" stroke={PINK} strokeWidth="6" fill="none" strokeLinecap="round" />

      {/* 머리띠 + 장식 */}
      <path d="M 108 176 Q 200 84 292 176" stroke={INK} strokeWidth="19" fill="none" strokeLinecap="round" />
      <path d="M 108 176 Q 200 84 292 176" stroke="#4a2a66" strokeWidth="13" fill="none" strokeLinecap="round" />
      <path d="M 130 150 Q 190 110 250 128" stroke="#8a62b8" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.7" />
      <Bow x={286} y={160} s={0.62} />
      <Bunny x={126} y={176} s={0.9} />
      <XPin x={236} y={128} />

      {/* 손 (입가/턱 아래) */}
      {f.hands && !phone && <Hands y={f.hands} />}

      {/* 소품 */}
      {phone && <Phone />}

      {/* 표정 효과 */}
      {f.vein && (
        <g stroke="#e8264a" strokeWidth="5" strokeLinecap="round" fill="none">
          <path d="M 292 120 q 12 4 16 14 M 292 120 q 4 14 -6 22 M 308 134 q -14 -2 -22 8" />
        </g>
      )}
      {f.sweat && (
        <path d="M 306 196 Q 296 220 306 230 Q 318 220 306 196 Z" fill="#cfeaff" stroke={INK} strokeWidth="2" />
      )}
      {f.stars && (
        <g fill="#fff4a8" stroke={INK} strokeWidth="1.2">
          <path d={sparkle(80, 262, 16)} />
          <path d={sparkle(324, 290, 12)} />
          <path d={sparkle(346, 220, 8)} />
        </g>
      )}
      {f.hearts && (
        <g fill={PINK} stroke={INK} strokeWidth="1.4">
          <path d={heart(70, 262, 9)} />
          <path d={heart(334, 280, 12)} />
          <path d={heart(352, 224, 7)} />
        </g>
      )}
    </svg>
  );
}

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
      {expression === "cute" && (
        <g fill="#ff4fa3" stroke="#fff" strokeWidth="1.6">
          <path d={heart(58, 200, 10)} />
          <path d={heart(346, 240, 13)} />
          <path d={heart(336, 120, 8)} />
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

// 표정별 이미지 후보: public/characters/<표정>.png → public/characters/default.png → 내장 SVG
function Character({ expression = "normal", outfit = "jirai", phone = false }) {
  const [failed, setFailed] = useState({});

  const candidates = [`/characters/${expression}.png`, "/characters/default.png"];
  const src = candidates.find((c) => !failed[c]);
  // 표정 전용 그림이 있으면 그림 자체가 표정을 담고 있으므로 효과를 덧그리지 않는다.
  const isFallback = src === "/characters/default.png";

  return (
    <div className={`character ${expression}`}>
      <div className="character-face">
        {src ? (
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
        ) : (
          <FaceSvg expression={expression} outfit={outfit} phone={phone} />
        )}
      </div>
    </div>
  );
}

export default Character;
