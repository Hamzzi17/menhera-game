import { heart, sparkle, rng } from "./shapes";

// 장면 배경 (SVG, 900 x 520). 참고 이미지의 핑크·블랙 네온 분위기로 직접 그렸다.
// public/backgrounds/<이름>.png 를 넣으면 Scene 에서 이 그림 대신 그 이미지를 쓴다.

const BACKGROUNDS = {
  chat:       { label: "📱 카카오톡" },
  room:       { label: "🏠 소율의 방" },
  night:      { label: "🌙 새벽" },
  street:     { label: "🏢 회사 앞" },
  plaza:      { label: "🚇 약속 장소" },
  cafe:       { label: "🐱 고양이 카페" },
  movie:      { label: "🎬 영화관" },
  park:       { label: "🎢 놀이공원" },
  festival:   { label: "🎡 관람차 · 불꽃놀이" },
  photo:      { label: "📸 인생네컷" },
  rain:       { label: "🌧️ 비 오는 밤" },
  restaurant: { label: "🕯️ 레스토랑" },
  home:       { label: "🏠 집 앞" },
  morning:    { label: "🌅 토요일 아침" },
  darkroom:   { label: "❓ 어두운 방" },
  office:     { label: "🖥️ 사무실" },
  sea:        { label: "🌊 겨울 바다" },
};

const W = 900;
const H = 520;

/* ---------- 공용 부품 ---------- */

function Sky({ id, stops }) {
  return (
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        {stops.map(([o, c]) => (
          <stop key={o} offset={o} stopColor={c} />
        ))}
      </linearGradient>
    </defs>
  );
}

function Bokeh({ seed = 1, n = 18, colors = ["#ff4fa3", "#ff9bd2", "#b56bff"], y0 = 0, y1 = H, opacity = 0.22 }) {
  const r = rng(seed);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <circle
          key={i}
          cx={r() * W}
          cy={y0 + r() * (y1 - y0)}
          r={10 + r() * 34}
          fill={colors[i % colors.length]}
          opacity={opacity * (0.5 + r())}
        />
      ))}
    </g>
  );
}

function Stars({ seed = 3, n = 40, y1 = 300 }) {
  const r = rng(seed);
  return (
    <g fill="#fff">
      {Array.from({ length: n }, (_, i) => (
        <path key={i} d={sparkle(r() * W, r() * y1, 2 + r() * 5)} opacity={0.4 + r() * 0.6} />
      ))}
    </g>
  );
}

// 핑크 물감이 튄 듯한 얼룩
function Splat({ x, y, s = 1, color = "#ff3d98", opacity = 0.55 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={color} opacity={opacity}>
      <path d="M0 -26 C 14 -30 24 -14 34 -12 C 46 -10 44 6 32 10 C 40 24 24 36 12 28 C 2 40 -14 34 -14 20 C -30 22 -34 6 -22 -2 C -32 -14 -16 -24 0 -26 Z" />
      <circle cx="52" cy="-22" r="5" />
      <circle cx="-48" cy="14" r="6" />
      <circle cx="40" cy="40" r="3.5" />
      <circle cx="-30" cy="-40" r="4" />
      <circle cx="64" cy="8" r="2.5" />
    </g>
  );
}

function StringLights({ y = 40, sag = 26, n = 14, colors = ["#ff7ab8", "#ffe27a", "#9be7ff", "#d09bff"], x0 = 0, x1 = W }) {
  const d = `M ${x0} ${y} Q ${(x0 + x1) / 2} ${y + sag * 2} ${x1} ${y}`;
  return (
    <g>
      <path d={d} stroke="#2a1630" strokeWidth="2" fill="none" />
      {Array.from({ length: n }, (_, i) => {
        const t = (i + 0.5) / n;
        const x = x0 + t * (x1 - x0);
        const yy = y + 4 * sag * t * (1 - t);
        const c = colors[i % colors.length];
        return (
          <g key={i}>
            <circle cx={x} cy={yy + 6} r="12" fill={c} opacity="0.28" />
            <circle cx={x} cy={yy + 6} r="5" fill={c} />
          </g>
        );
      })}
    </g>
  );
}

function Neon({ x, y, w, h, text, color = "#ff4fa3", size = 26 }) {
  return (
    <g>
      <rect x={x - 6} y={y - 6} width={w + 12} height={h + 12} rx="12" fill={color} opacity="0.18" />
      <rect x={x} y={y} width={w} height={h} rx="8" fill="#14061c" stroke={color} strokeWidth="3" />
      <text x={x + w / 2} y={y + h / 2 + size * 0.35} fontSize={size} fill={color} textAnchor="middle" fontWeight="800" style={{ filter: `drop-shadow(0 0 6px ${color})` }}>
        {text}
      </text>
    </g>
  );
}

function Windows({ x, y, w, h, cols, rows, seed = 5, lit = "#ffd6a0", dark = "#241431", chance = 0.45 }) {
  const r = rng(seed);
  const cw = w / cols;
  const ch = h / rows;
  return (
    <g>
      {Array.from({ length: cols * rows }, (_, i) => {
        const c = i % cols;
        const rr = Math.floor(i / cols);
        return (
          <rect key={i} x={x + c * cw + 4} y={y + rr * ch + 4} width={cw - 8} height={ch - 8} rx="2" fill={r() < chance ? lit : dark} opacity="0.9" />
        );
      })}
    </g>
  );
}

function Skyline({ seed = 9, base = 380, color = "#170a24", lit = "#ffd6a0", chance = 0.4, minH = 90, maxH = 230 }) {
  const r = rng(seed);
  const blocks = [];
  let x = -10;
  while (x < W) {
    const w = 50 + r() * 70;
    const h = minH + r() * (maxH - minH);
    blocks.push({ x, w, h });
    x += w + 2;
  }
  return (
    <g>
      {blocks.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={base - b.h} width={b.w} height={b.h + 200} fill={color} />
          <Windows x={b.x + 6} y={base - b.h + 10} w={b.w - 12} h={Math.max(30, b.h - 20)} cols={Math.max(2, Math.floor(b.w / 20))} rows={Math.max(2, Math.floor(b.h / 24))} seed={seed + i} lit={lit} chance={chance} />
        </g>
      ))}
    </g>
  );
}

function Plaid({ x, y, w, h, a = "#ff4fa3", b = "#17101c" }) {
  const stripes = [];
  for (let i = 0; i < w / 28; i++) stripes.push(i);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={b} />
      {stripes.map((i) => (
        <rect key={`v${i}`} x={x + i * 28} y={y} width="12" height={h} fill={a} opacity="0.55" />
      ))}
      {Array.from({ length: Math.ceil(h / 28) }, (_, i) => (
        <rect key={`h${i}`} x={x} y={y + i * 28} width={w} height="12" fill={a} opacity="0.55" />
      ))}
    </g>
  );
}

function Plush({ x, y, s = 1, body = "#fff", inner = "#ffb3d3", kind = "bunny" }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {kind === "bunny" ? (
        <>
          <ellipse cx="-12" cy="-52" rx="8" ry="26" fill={body} />
          <ellipse cx="12" cy="-52" rx="8" ry="26" fill={body} />
          <ellipse cx="-12" cy="-52" rx="3.5" ry="18" fill={inner} />
          <ellipse cx="12" cy="-52" rx="3.5" ry="18" fill={inner} />
        </>
      ) : (
        <>
          <circle cx="-24" cy="-30" r="10" fill={body} />
          <circle cx="24" cy="-30" r="10" fill={body} />
        </>
      )}
      <ellipse cx="0" cy="-14" rx="30" ry="26" fill={body} />
      <ellipse cx="0" cy="26" rx="34" ry="34" fill={body} />
      <circle cx="-10" cy="-16" r="3.4" fill="#2a1230" />
      <circle cx="10" cy="-16" r="3.4" fill="#2a1230" />
      <path d="M -4 -8 L 4 -8 L 0 -3 Z" fill="#ff6fa8" />
      <ellipse cx="-20" cy="-6" rx="6" ry="3.5" fill="#ff8fb8" opacity="0.7" />
      <ellipse cx="20" cy="-6" rx="6" ry="3.5" fill="#ff8fb8" opacity="0.7" />
      <path d={heart(0, 26, 9)} fill={inner} />
    </g>
  );
}

function Frame({ x, y, w, h, children, fill = "#2a1235" }) {
  return (
    <g>
      <rect x={x - 5} y={y - 5} width={w + 10} height={h + 10} rx="4" fill="#0e0613" />
      <rect x={x} y={y} width={w} height={h} fill={fill} />
      {children}
    </g>
  );
}

/* ---------- 장면들 ---------- */

function Chat() {
  const r = rng(11);
  const words = ["왜 연락 안 봐?", "뭐해?", "읽씹하지마", "제발", "어디야?", "답장해줘", "톡톡", "愛してる", "私を見て", "보고싶어", "오빠", "안 자?", "?", "??"];
  return (
    <g>
      <Sky id="g-chat" stops={[[0, "#12041c"], [0.55, "#4a0c3c"], [1, "#c8307f"]]} />
      <rect width={W} height={H} fill="url(#g-chat)" />
      {Array.from({ length: 26 }, (_, i) => (
        <text key={i} x={r() * W} y={r() * H} fontSize={26 + r() * 46} fill="#fff" opacity={0.07 + r() * 0.12} fontWeight="800" transform={`rotate(${-20 + r() * 40} ${r() * W} ${r() * H})`}>
          {words[i % words.length]}
        </text>
      ))}
      <Splat x={130} y={110} s={1.6} />
      <Splat x={780} y={380} s={1.9} />
      <Splat x={700} y={90} s={0.9} opacity={0.4} />
      <Bokeh seed={4} n={10} y0={300} />
    </g>
  );
}

function Room({ day }) {
  return (
    <g>
      <Sky id="g-room" stops={day ? [[0, "#e7c3e6"], [1, "#c98ac4"]] : [[0, "#1d0a2c"], [1, "#4a1250"]]} />
      <rect width={W} height={H} fill="url(#g-room)" />
      {!day && <Stars seed={21} n={26} y1={380} />}
      {/* 창문 + 달 (낮에는 하늘과 해) */}
      {day ? (
        <Frame x={690} y={60} w={150} h={200} fill="#a9dcff">
          <circle cx="785" cy="115" r="40" fill="#fff4cc" opacity="0.5" />
          <circle cx="785" cy="115" r="24" fill="#fff8e0" />
          <ellipse cx="730" cy="210" rx="34" ry="12" fill="#fff" opacity="0.8" />
          <path d="M 690 160 L 840 160 M 765 60 L 765 260" stroke="#8e5a8e" strokeWidth="5" />
          <rect x="690" y="60" width="150" height="200" fill="#fff" opacity="0.15" />
        </Frame>
      ) : (
        <Frame x={690} y={60} w={150} h={200} fill="#0e0a2c">
          <circle cx="780" cy="120" r="34" fill="#fff6d0" />
          <circle cx="792" cy="110" r="30" fill="#0e0a2c" />
          <Stars seed={2} n={6} y1={0} />
          <path d="M 690 160 L 840 160 M 765 60 L 765 260" stroke="#0e0613" strokeWidth="5" />
        </Frame>
      )}
      {day && <path d="M 690 260 L 560 520 L 900 520 L 840 260 Z" fill="#fff8e0" opacity="0.18" />}
      {/* 포스터 */}
      <Frame x={90} y={80} w={110} h={150} fill="#ff4fa3">
        <path d={heart(145, 140, 30)} fill="#fff" />
        <text x="145" y="205" fontSize="16" fill="#fff" textAnchor="middle" fontWeight="800">愛してる</text>
      </Frame>
      <Frame x={240} y={110} w={90} h={120} fill="#17101c">
        <circle cx="285" cy="160" r="26" fill="#d9c2ff" />
        <circle cx="285" cy="160" r="12" fill="#17101c" />
      </Frame>
      <Frame x={370} y={70} w={130} h={80} fill="#3a1a58">
        <path d={heart(435, 100, 26)} fill="#ff9bd2" />
      </Frame>
      <StringLights y={30} sag={34} n={18} />
      {/* 책상 + 모니터 */}
      <rect x="380" y="260" width="250" height="14" rx="4" fill="#2b1636" />
      <rect x="420" y="170" width="170" height="90" rx="6" fill="#0e0613" />
      <rect x="428" y="178" width="154" height="74" rx="3" fill="#ff9bd2" opacity="0.85" />
      <path d={heart(505, 216, 18)} fill="#fff" opacity="0.8" />
      {/* 선반 + 인형 */}
      <rect x="60" y="300" width="240" height="12" rx="3" fill="#2b1636" />
      <Plush x={110} y={286} s={0.7} />
      <Plush x={190} y={290} s={0.62} body="#e7d6ff" inner="#ff8fb8" kind="bear" />
      <Plush x={260} y={290} s={0.55} body="#2b2230" inner="#ff4fa3" />
      {/* 침대 */}
      <rect x="0" y="380" width={W} height="140" fill="#1a0c24" />
      <Plaid x={0} y={410} w={W} h={120} />
      <rect x="40" y="368" width="170" height="60" rx="26" fill="#f4ecf6" />
      <rect x="230" y="378" width="120" height="50" rx="22" fill="#ffb3d3" />
      <path d={heart(290, 405, 12)} fill="#fff" />
      <Bokeh seed={8} n={8} y0={80} y1={340} opacity={0.12} />
    </g>
  );
}

function Night() {
  return (
    <g>
      <Sky id="g-night" stops={[[0, "#080616"], [0.5, "#2a0f4a"], [1, "#a3267a"]]} />
      <rect width={W} height={H} fill="url(#g-night)" />
      <Stars seed={7} n={70} y1={300} />
      <circle cx="680" cy="130" r="120" fill="#ff9bd2" opacity="0.12" />
      <circle cx="680" cy="130" r="64" fill="#fff4d6" />
      <circle cx="704" cy="112" r="56" fill="#2a0f4a" opacity="0.0" />
      <g fill="#e8d6ff" opacity="0.5">
        <circle cx="656" cy="150" r="9" />
        <circle cx="700" cy="118" r="6" />
        <circle cx="672" cy="104" r="4" />
      </g>
      <path d="M 160 40 L 120 90" stroke="#fff" strokeWidth="2" opacity="0.7" />
      <Skyline seed={13} base={430} color="#14081f" lit="#ffe08a" chance={0.3} minH={60} maxH={200} />
      <rect x="0" y="430" width={W} height="90" fill="#0c0514" />
      <Splat x={120} y={470} s={1.3} opacity={0.35} />
      <Bokeh seed={19} n={10} y0={340} y1={500} opacity={0.28} />
    </g>
  );
}

// 낮의 거리: 회사 앞(빌딩) / 약속 장소(지하철역 앞)
function StreetDay({ station }) {
  return (
    <g>
      <Sky id="g-street-day" stops={[[0, "#8fcaff"], [0.6, "#cfe4ff"], [1, "#ffd9ec"]]} />
      <rect width={W} height={H} fill="url(#g-street-day)" />
      <circle cx="140" cy="90" r="70" fill="#fff8d8" opacity="0.4" />
      <circle cx="140" cy="90" r="38" fill="#fffbe8" />
      {[[300, 80, 60], [620, 60, 80], [820, 110, 50]].map(([x, y, w]) => (
        <ellipse key={x} cx={x} cy={y} rx={w} ry={w * 0.32} fill="#fff" opacity="0.85" />
      ))}
      <Skyline seed={17} base={400} color="#b9a6cf" lit="#e8f4ff" chance={0.6} minH={140} maxH={330} />
      {station ? (
        <g>
          {/* 지하철역 입구 */}
          <rect x="300" y="280" width="300" height="120" rx="6" fill="#6b5a86" />
          <rect x="320" y="300" width="260" height="100" fill="#2e2440" />
          {Array.from({ length: 6 }, (_, i) => (
            <rect key={i} x="330" y={310 + i * 15} width="240" height="6" fill="#4a3d63" />
          ))}
          <rect x="370" y="236" width="160" height="40" rx="8" fill="#2f8f5b" />
          <text x="450" y="263" fontSize="20" fill="#fff" textAnchor="middle" fontWeight="800">🚇 지하철역</text>
        </g>
      ) : (
        <g>
          <rect x="560" y="196" width="160" height="36" rx="6" fill="#ffffff" opacity="0.85" />
          <text x="640" y="220" fontSize="16" fill="#6b5a86" textAnchor="middle" fontWeight="800">OFFICE ♡ TOWER</text>
        </g>
      )}
      {/* 보도 + 횡단보도 */}
      <rect x="0" y="400" width={W} height="120" fill="#d9cde0" />
      <rect x="0" y="400" width={W} height="8" fill="#b7a6c4" />
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={20 + i * 104} y="450" width="62" height="14" rx="3" fill="#fff" opacity="0.8" />
      ))}
      {/* 가로수 (12월이라 잎이 다 진 나무) */}
      {[90, 800].map((x) => (
        <g key={x} stroke="#7a5a6a" strokeLinecap="round" fill="none">
          <path d={`M ${x} 410 L ${x} 300`} strokeWidth="9" />
          <path d={`M ${x} 350 L ${x - 34} 300 M ${x} 335 L ${x + 30} 290 M ${x} 310 L ${x - 18} 266 M ${x} 305 L ${x + 14} 262`} strokeWidth="5" />
          <path d={`M ${x - 34} 300 L ${x - 50} 288 M ${x - 34} 300 L ${x - 38} 278 M ${x + 30} 290 L ${x + 46} 280 M ${x + 30} 290 L ${x + 30} 270`} strokeWidth="3" />
        </g>
      ))}
      <Bokeh seed={23} n={10} y0={100} y1={460} opacity={0.18} colors={["#fff", "#ffd1e8"]} />
    </g>
  );
}

function Street() {
  return (
    <g>
      <Sky id="g-street" stops={[[0, "#14051f"], [0.55, "#4a0f4a"], [1, "#c23a86"]]} />
      <rect width={W} height={H} fill="url(#g-street)" />
      <Skyline seed={17} base={400} color="#190a26" lit="#ffc6e8" chance={0.5} minH={140} maxH={330} />
      <Neon x={70} y={170} w={110} h={42} text="BAR ♡" />
      <Neon x={300} y={120} w={90} h={40} text="24H" color="#6fe0ff" />
      <Neon x={560} y={190} w={150} h={44} text="ラーメン" color="#ffe27a" size={24} />
      <Neon x={760} y={110} w={100} h={40} text="♡ KARAOKE" color="#c38cff" size={16} />
      {/* 횡단보도 + 젖은 길 */}
      <rect x="0" y="400" width={W} height="120" fill="#120816" />
      <rect x="0" y="400" width={W} height="120" fill="url(#g-street)" opacity="0.28" />
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={20 + i * 104} y="450" width="62" height="14" rx="3" fill="#fff" opacity="0.5" />
      ))}
      <Bokeh seed={23} n={22} y0={100} y1={460} opacity={0.26} colors={["#ff4fa3", "#6fe0ff", "#ffe27a"]} />
      {/* 가로등 */}
      {[210, 520, 830].map((x) => (
        <g key={x}>
          <rect x={x} y="250" width="6" height="170" fill="#0e0613" />
          <circle cx={x + 3} cy="248" r="30" fill="#ffe9a8" opacity="0.25" />
          <circle cx={x + 3} cy="248" r="10" fill="#fff4cc" />
        </g>
      ))}
      <Splat x={820} y={330} s={1.2} opacity={0.3} />
    </g>
  );
}

function Cafe() {
  return (
    <g>
      <Sky id="g-cafe" stops={[[0, "#ffd4e8"], [1, "#e88fbd"]]} />
      <rect width={W} height={H} fill="url(#g-cafe)" />
      {/* 벽 줄무늬 */}
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={i * 80} y="0" width="40" height="400" fill="#fff" opacity="0.18" />
      ))}
      {/* 창 + 네온 */}
      <Frame x={80} y={70} w={260} h={190} fill="#ffb8d8">
        <path d="M 210 70 L 210 260 M 80 165 L 340 165" stroke="#fff" strokeWidth="6" />
        <path d={heart(145, 120, 14)} fill="#fff" opacity="0.8" />
        <path d={heart(275, 215, 10)} fill="#fff" opacity="0.8" />
      </Frame>
      <Neon x={400} y={74} w={190} h={56} text="CAT CAFE ♡" size={28} />
      {/* 선반 + 컵 */}
      <rect x="640" y="150" width="220" height="10" rx="3" fill="#8a4a6a" />
      <rect x="640" y="230" width="220" height="10" rx="3" fill="#8a4a6a" />
      {[660, 710, 760, 810].map((x, i) => (
        <g key={x}>
          <rect x={x} y="116" width="30" height="34" rx="6" fill={i % 2 ? "#fff" : "#ff7ab8"} />
          <rect x={x + 2} y="196" width="30" height="34" rx="6" fill={i % 2 ? "#ff7ab8" : "#fff"} />
        </g>
      ))}
      {/* 고양이 실루엣 */}
      <g fill="#3a1f4a">
        <ellipse cx="760" cy="215" rx="30" ry="20" />
        <circle cx="788" cy="198" r="15" />
        <path d="M 776 188 L 780 172 L 790 186 Z M 792 186 L 800 172 L 804 190 Z" />
        <path d="M 730 214 Q 700 200 710 180" stroke="#3a1f4a" strokeWidth="8" fill="none" strokeLinecap="round" />
      </g>
      {/* 조명 */}
      {[200, 450, 700].map((x) => (
        <g key={x}>
          <path d={`M ${x} 0 L ${x} 40`} stroke="#8a4a6a" strokeWidth="3" />
          <path d={`M ${x - 26} 78 Q ${x} 36 ${x + 26} 78 Z`} fill="#ff7ab8" />
          <circle cx={x} cy="84" r="46" fill="#fff4b0" opacity="0.28" />
        </g>
      ))}
      {/* 케이크 진열대 */}
      <rect x="0" y="360" width={W} height="160" fill="#7a2f5a" />
      <rect x="0" y="360" width={W} height="14" fill="#ffd4e8" />
      {[90, 230, 370].map((x, i) => (
        <g key={x}>
          <rect x={x} y="394" width="100" height="40" rx="6" fill={i % 2 ? "#fff" : "#ffd4e8"} />
          <path d={heart(x + 50, 394, 14)} fill="#ff4fa3" />
        </g>
      ))}
      <Bokeh seed={40} n={10} y0={0} y1={400} colors={["#fff", "#ffe0f0"]} opacity={0.3} />
    </g>
  );
}

function Movie() {
  return (
    <g>
      <Sky id="g-movie" stops={[[0, "#0a0210"], [1, "#3a0a30"]]} />
      <rect width={W} height={H} fill="url(#g-movie)" />
      {/* 스크린 빛 */}
      <path d="M 300 90 L 600 90 L 900 520 L 0 520 Z" fill="#ff9bd2" opacity="0.1" />
      <rect x="250" y="60" width="400" height="220" rx="6" fill="#2a1230" />
      <rect x="262" y="72" width="376" height="196" rx="3" fill="#ffc6e4" />
      <path d={heart(450, 170, 52)} fill="#ff4fa3" />
      <text x="450" y="260" fontSize="20" fill="#7a1050" textAnchor="middle" fontWeight="800">♡ LOVE STORY ♡</text>
      {/* 좌석 */}
      {[0, 1].map((row) => (
        <g key={row}>
          {Array.from({ length: 10 }, (_, i) => {
            const x = 20 + i * 90 + (row ? 40 : 0);
            const y = 410 + row * 64;
            return (
              <g key={i}>
                <rect x={x} y={y} width="64" height="70" rx="20" fill={row ? "#2a0a24" : "#4a1038"} />
                <rect x={x + 6} y={y + 6} width="52" height="20" rx="10" fill="#ff4fa3" opacity="0.2" />
              </g>
            );
          })}
        </g>
      ))}
      <Bokeh seed={50} n={10} y0={280} y1={420} colors={["#ff9bd2"]} opacity={0.15} />
    </g>
  );
}

function Wheel({ cx, cy, r, neon }) {
  const spokes = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6);
  const col = neon ? "#ff7ac0" : "#3a1f4a";
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={col} strokeWidth="5" />
      <circle cx={cx} cy={cy} r={r * 0.62} fill="none" stroke={col} strokeWidth="3" />
      {spokes.map((a, i) => (
        <g key={i}>
          <path d={`M ${cx} ${cy} L ${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r}`} stroke={col} strokeWidth="3" />
          <circle cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r} r="11" fill={["#ff4fa3", "#ffe27a", "#6fe0ff", "#c38cff"][i % 4]} />
        </g>
      ))}
      <path d={`M ${cx} ${cy} L ${cx - r * 0.5} ${cy + r * 1.35} M ${cx} ${cy} L ${cx + r * 0.5} ${cy + r * 1.35}`} stroke={col} strokeWidth="8" />
      {neon && <circle cx={cx} cy={cy} r={r + 12} fill="none" stroke="#ff7ac0" strokeWidth="14" opacity="0.2" />}
    </g>
  );
}

function Park({ day }) {
  return (
    <g>
      <Sky id="g-park" stops={day ? [[0, "#7cc4ff"], [0.55, "#c9e3ff"], [1, "#ffd3e6"]] : [[0, "#3a1465"], [0.45, "#c2308a"], [1, "#ffb08a"]]} />
      <rect width={W} height={H} fill="url(#g-park)" />
      {day ? (
        <g>
          <circle cx="170" cy="110" r="44" fill="#fffbe8" />
          <circle cx="170" cy="110" r="80" fill="#fff8d8" opacity="0.35" />
          <ellipse cx="380" cy="90" rx="70" ry="22" fill="#fff" opacity="0.85" />
          <ellipse cx="820" cy="70" rx="60" ry="18" fill="#fff" opacity="0.8" />
        </g>
      ) : (
        <g>
          <circle cx="170" cy="330" r="90" fill="#ffe3a0" opacity="0.5" />
          <Stars seed={6} n={18} y1={150} />
        </g>
      )}
      <Wheel cx={640} cy={230} r={150} />
      {/* 롤러코스터 레일 */}
      <path d="M 0 360 Q 90 180 180 360 T 360 340 T 480 400" stroke="#2a1038" strokeWidth="8" fill="none" />
      {Array.from({ length: 18 }, (_, i) => (
        <path key={i} d={`M ${i * 26} ${380 - ((i * 37) % 60)} L ${i * 26} 440`} stroke="#2a1038" strokeWidth="3" opacity="0.8" />
      ))}
      {/* 회전목마 천막 */}
      <path d="M 40 400 L 150 330 L 260 400 Z" fill="#ff4fa3" />
      <path d="M 40 400 L 260 400 L 260 410 L 40 410 Z" fill="#fff" />
      <rect x="60" y="410" width="8" height="40" fill="#fff" opacity="0.7" />
      <rect x="230" y="410" width="8" height="40" fill="#fff" opacity="0.7" />
      <StringLights y={20} sag={30} n={16} />
      <rect x="0" y="450" width={W} height="70" fill="#2a1038" />
      {[220, 330, 800, 840].map((x, i) => (
        <g key={x}>
          <path d={`M ${x} 440 Q ${x - 6} 400 ${x} 380`} stroke="#fff" strokeWidth="2" fill="none" />
          <ellipse cx={x} cy="360" rx="22" ry="28" fill={["#ff7ab8", "#ffe27a", "#6fe0ff", "#c38cff"][i]} />
        </g>
      ))}
    </g>
  );
}

function Festival() {
  const bursts = [
    [200, 150, 90, "#ff7ac0"],
    [470, 100, 110, "#ffe27a"],
    [730, 170, 90, "#7ad7ff"],
  ];
  return (
    <g>
      <Sky id="g-fest" stops={[[0, "#05040f"], [0.6, "#2a0f4a"], [1, "#8a1f72"]]} />
      <rect width={W} height={H} fill="url(#g-fest)" />
      <Stars seed={5} n={40} y1={200} />
      {bursts.map(([x, y, r, c]) => (
        <g key={x} stroke={c} strokeLinecap="round">
          {Array.from({ length: 24 }, (_, i) => {
            const a = (i * Math.PI * 2) / 24;
            return (
              <g key={i}>
                <path d={`M ${x + Math.cos(a) * r * 0.35} ${y + Math.sin(a) * r * 0.35} L ${x + Math.cos(a) * r} ${y + Math.sin(a) * r}`} strokeWidth="4" opacity="0.8" />
                <circle cx={x + Math.cos(a) * r * 1.08} cy={y + Math.sin(a) * r * 1.08} r="3.4" fill={c} stroke="none" />
              </g>
            );
          })}
          <circle cx={x} cy={y} r={r * 1.3} fill={c} opacity="0.08" stroke="none" />
        </g>
      ))}
      <Wheel cx={450} cy={330} r={130} neon />
      {/* 강물 반사 */}
      <rect x="0" y="440" width={W} height="80" fill="#12062a" />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={20 + i * 76} y={456 + (i % 3) * 14} width="44" height="4" rx="2" fill={["#ff7ac0", "#ffe27a", "#7ad7ff"][i % 3]} opacity="0.55" />
      ))}
      <Bokeh seed={61} n={14} y0={300} y1={520} opacity={0.18} />
    </g>
  );
}

function Photo() {
  return (
    <g>
      <Sky id="g-photo" stops={[[0, "#ffb3d6"], [1, "#e0589f"]]} />
      <rect width={W} height={H} fill="url(#g-photo)" />
      {/* 커튼 주름 */}
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={i * 90} y="0" width="46" height="400" fill="#c2307f" opacity="0.25" />
      ))}
      {/* 링라이트 */}
      <circle cx="450" cy="120" r="76" fill="#fff" opacity="0.25" />
      <circle cx="450" cy="120" r="62" fill="none" stroke="#fff" strokeWidth="18" />
      <circle cx="450" cy="120" r="34" fill="#2a1230" />
      <circle cx="450" cy="120" r="14" fill="#6fe0ff" opacity="0.8" />
      {/* 사진 스트립 */}
      {[90, 190, 650, 750].map((x, i) => (
        <g key={x} transform={`rotate(${i % 2 ? 6 : -6} ${x + 30} 220)`}>
          <rect x={x} y="60" width="64" height="240" fill="#fff" />
          {[0, 1, 2, 3].map((j) => (
            <rect key={j} x={x + 6} y={68 + j * 58} width="52" height="50" fill={["#ff9bd2", "#2a1230", "#ffe0f0", "#b56bff"][(i + j) % 4]} />
          ))}
          <path d={heart(x + 32, 90, 8)} fill="#fff" />
        </g>
      ))}
      <Neon x={330} y={300} w={240} h={54} text="PHOTO ♡ BOOTH" size={26} />
      {/* 체커 바닥 */}
      {Array.from({ length: 24 }, (_, i) =>
        Array.from({ length: 3 }, (_, j) => (
          <rect key={`${i}${j}`} x={i * 40} y={420 + j * 40} width="40" height="40" fill={(i + j) % 2 ? "#17101c" : "#fff"} opacity="0.9" />
        ))
      )}
      <Bokeh seed={71} n={12} colors={["#fff"]} opacity={0.25} />
    </g>
  );
}

function Rain() {
  const r = rng(77);
  return (
    <g>
      <Sky id="g-rain" stops={[[0, "#060a1c"], [0.6, "#1c1a48"], [1, "#6a2a78"]]} />
      <rect width={W} height={H} fill="url(#g-rain)" />
      <Skyline seed={29} base={380} color="#0c0a1c" lit="#ffb0d8" chance={0.35} minH={120} maxH={300} />
      <Neon x={600} y={160} w={130} h={42} text="OPEN ♡" color="#6fe0ff" size={24} />
      {/* 우산 실루엣 */}
      {[110, 310].map((x) => (
        <g key={x}>
          <path d={`M ${x - 60} 410 Q ${x} 340 ${x + 60} 410 Z`} fill="#ff4fa3" opacity="0.85" />
          <path d={`M ${x} 410 L ${x} 470`} stroke="#0c0a1c" strokeWidth="5" />
        </g>
      ))}
      <rect x="0" y="440" width={W} height="80" fill="#0a0818" />
      {[200, 450, 700].map((x) => (
        <ellipse key={x} cx={x} cy="478" rx="80" ry="12" fill="#ff7ac0" opacity="0.25" />
      ))}
      {Array.from({ length: 90 }, (_, i) => {
        const x = r() * (W + 120);
        const y = r() * H;
        return <path key={i} d={`M ${x} ${y} l -14 36`} stroke="#cfe0ff" strokeWidth="1.6" opacity={0.25 + r() * 0.35} />;
      })}
      <Bokeh seed={81} n={12} y0={250} y1={470} colors={["#ff4fa3", "#6fe0ff"]} opacity={0.22} />
    </g>
  );
}

function Restaurant() {
  return (
    <g>
      <Sky id="g-rest" stops={[[0, "#1a0818"], [1, "#4a1030"]]} />
      <rect width={W} height={H} fill="url(#g-rest)" />
      <Frame x={80} y={60} w={740} h={230} fill="#150a24">
        <Bokeh seed={91} n={22} y0={70} y1={280} colors={["#ffb86f", "#ff7ab8", "#ffe27a"]} opacity={0.45} />
        <Skyline seed={33} base={290} color="#0a0512" lit="#ffd08a" chance={0.5} minH={40} maxH={120} />
      </Frame>
      <StringLights y={30} sag={20} n={16} colors={["#ffe27a", "#ffb86f"]} />
      {/* 테이블 */}
      <rect x="0" y="360" width={W} height="160" fill="#f6e8ee" />
      <rect x="0" y="360" width={W} height="12" fill="#c2307f" opacity="0.6" />
      {/* 촛불 */}
      <g>
        <circle cx="450" cy="330" r="80" fill="#ffd27a" opacity="0.28" />
        <rect x="438" y="360" width="24" height="56" rx="4" fill="#fff" />
        <path d="M 450 316 Q 438 338 450 350 Q 462 338 450 316 Z" fill="#ffb02a" />
      </g>
      {/* 케이크 + 하트 */}
      <ellipse cx="230" cy="420" rx="90" ry="22" fill="#e9c6d6" />
      <rect x="170" y="370" width="120" height="48" rx="10" fill="#fff" />
      <path d={heart(230, 384, 16)} fill="#ff4fa3" />
      <g>
        <rect x="660" y="340" width="10" height="70" fill="#fff" opacity="0.8" />
        <path d="M 640 340 Q 665 290 690 340 Z" fill="#c2307f" opacity="0.8" />
      </g>
    </g>
  );
}

function Home() {
  return (
    <g>
      <Sky id="g-home" stops={[[0, "#080616"], [0.6, "#2a104a"], [1, "#8a2a7a"]]} />
      <rect width={W} height={H} fill="url(#g-home)" />
      <Stars seed={15} n={30} y1={200} />
      {/* 건물 벽 + 현관 */}
      <rect x="140" y="110" width="440" height="330" fill="#241030" />
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x="140" y={130 + i * 56} width="440" height="3" fill="#150a1f" />
      ))}
      <rect x="300" y="210" width="110" height="230" rx="8" fill="#150a1f" />
      <rect x="316" y="226" width="78" height="206" rx="4" fill="#4a1f5a" />
      <circle cx="382" cy="330" r="5" fill="#ffd27a" />
      <Windows x={160} y={140} w={110} h={120} cols={2} rows={2} seed={3} lit="#ffd6a0" />
      <Windows x={440} y={140} w={110} h={120} cols={2} rows={2} seed={8} lit="#ffd6a0" />
      {/* 가로등 */}
      <rect x="690" y="130" width="8" height="310" fill="#0e0613" />
      <circle cx="694" cy="128" r="90" fill="#ffe9a8" opacity="0.22" />
      <circle cx="694" cy="128" r="14" fill="#fff4cc" />
      <rect x="0" y="440" width={W} height="80" fill="#12081a" />
      <rect x="260" y="436" width="190" height="14" fill="#3a2048" />
      <rect x="276" y="450" width="158" height="14" fill="#2c1838" />
      {/* 고양이 */}
      <g fill="#0a0510">
        <ellipse cx="560" cy="452" rx="26" ry="14" />
        <circle cx="584" cy="438" r="11" />
        <path d="M 576 430 L 578 418 L 586 428 Z M 588 428 L 596 418 L 596 432 Z" />
      </g>
      <Bokeh seed={90} n={10} y0={260} y1={460} opacity={0.18} />
    </g>
  );
}

function Morning() {
  return (
    <g>
      <Sky id="g-morning" stops={[[0, "#ffd6e8"], [0.55, "#ffc4dc"], [1, "#ffe8cf"]]} />
      <rect width={W} height={H} fill="url(#g-morning)" />
      <circle cx="170" cy="120" r="46" fill="#fff4cc" opacity="0.9" />
      <circle cx="170" cy="120" r="84" fill="#fff4cc" opacity="0.25" />
      {/* 건물 벽 + 현관 */}
      <rect x="140" y="110" width="440" height="330" fill="#c9a6c8" />
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x="140" y={130 + i * 56} width="440" height="3" fill="#b48fb4" />
      ))}
      <rect x="300" y="210" width="110" height="230" rx="8" fill="#8e6a92" />
      <rect x="316" y="226" width="78" height="206" rx="4" fill="#d9a7c9" />
      <circle cx="382" cy="330" r="5" fill="#ffd27a" />
      <rect x="160" y="140" width="110" height="120" rx="4" fill="#bfe3ff" opacity="0.75" />
      <rect x="440" y="140" width="110" height="120" rx="4" fill="#bfe3ff" opacity="0.75" />
      {/* 가로등 (꺼진 상태) */}
      <rect x="690" y="130" width="8" height="310" fill="#7a5a80" />
      <circle cx="694" cy="128" r="12" fill="#e9d6c8" />
      <rect x="0" y="440" width={W} height="80" fill="#d7b4c6" />
      <rect x="260" y="436" width="190" height="14" fill="#c19ab2" />
      <rect x="276" y="450" width="158" height="14" fill="#b58aa6" />
      {/* 고양이 */}
      <g fill="#6b4a6f">
        <ellipse cx="560" cy="452" rx="26" ry="14" />
        <circle cx="584" cy="438" r="11" />
        <path d="M 576 430 L 578 418 L 586 428 Z M 588 428 L 596 418 L 596 432 Z" />
      </g>
    </g>
  );
}

// 밤 사무실: 창밖 야경, 몇 자리만 모니터와 스탠드가 켜져 있다
function Office() {
  return (
    <g>
      <Sky id="g-office" stops={[[0, "#0a0c22"], [0.6, "#1d2350"], [1, "#3a2a66"]]} />
      <rect width={W} height={H} fill="url(#g-office)" />
      {/* 큰 창문과 야경 */}
      <rect x="40" y="40" width="820" height="250" fill="#0c0f2a" />
      <Skyline seed={41} base={290} color="#141838" lit="#9fc4ff" chance={0.35} minH={60} maxH={200} />
      {[40, 245, 450, 655, 860].map((x) => (
        <rect key={x} x={x - 4} y="36" width="8" height="258" fill="#262a4a" />
      ))}
      <rect x="36" y="290" width="828" height="10" fill="#262a4a" />
      {/* 천장 조명 (꺼져 있다) */}
      {[150, 450, 750].map((x) => (
        <rect key={x} x={x - 70} y="8" width="140" height="10" rx="4" fill="#2c3058" />
      ))}
      {/* 책상 줄 */}
      <rect x="0" y="360" width={W} height="160" fill="#14152c" />
      {[60, 290, 520, 750].map((x, i) => (
        <g key={x}>
          <rect x={x} y="330" width="150" height="14" fill="#2a2c4e" />
          <rect x={x + 40} y="280" width="70" height="46" rx="3" fill={i === 1 || i === 2 ? "#cfe4ff" : "#1c1e3a"} opacity={i === 1 || i === 2 ? 0.85 : 1} />
          <rect x={x + 70} y="326" width="10" height="6" fill="#2a2c4e" />
          {(i === 1 || i === 2) && <ellipse cx={x + 75} cy="340" rx="90" ry="22" fill="#9fc4ff" opacity="0.12" />}
        </g>
      ))}
      {/* 켜진 스탠드 하나 */}
      <path d="M 640 330 L 650 290 L 676 280" stroke="#3a3c60" strokeWidth="4" fill="none" />
      <path d="M 668 272 L 694 284 L 680 296 Z" fill="#ffe08a" />
      <ellipse cx="690" cy="330" rx="60" ry="16" fill="#ffe08a" opacity="0.18" />
      <rect x="0" y="440" width={W} height="80" fill="#0e0f22" />
      <Bokeh seed={47} n={10} y0={60} y1={280} colors={["#9fc4ff", "#ff9bd2"]} opacity={0.2} />
    </g>
  );
}

// 겨울 바다: 해 진 뒤의 보랏빛 하늘, 잔잔한 파도, 나무 데크
function Sea() {
  return (
    <g>
      <Sky id="g-sea" stops={[[0, "#14123a"], [0.45, "#5a3a7a"], [0.75, "#d98aa8"], [1, "#f3c3c0"]]} />
      <rect width={W} height={H} fill="url(#g-sea)" />
      <Stars seed={53} n={30} y1={160} />
      <circle cx="640" cy="250" r="90" fill="#ffd9e6" opacity="0.18" />
      {/* 바다 */}
      <rect x="0" y="270" width={W} height="140" fill="#2a2a5e" />
      {[290, 315, 345, 380].map((y, i) => (
        <path key={y} d={`M 0 ${y} Q 112 ${y - 6} 225 ${y} T 450 ${y} T 675 ${y} T 900 ${y}`} stroke="#c9b6ff" strokeWidth={1.5 + i * 0.4} fill="none" opacity={0.25 + i * 0.1} />
      ))}
      <path d="M 560 270 L 720 270 L 700 400 L 580 400 Z" fill="#ffd9e6" opacity="0.1" />
      {/* 모래사장과 데크 */}
      <path d={`M 0 400 Q 450 380 900 410 L 900 ${H} L 0 ${H} Z`} fill="#3b2c48" />
      <path d="M 80 520 L 240 400 L 290 400 L 170 520 Z" fill="#5a3f4c" />
      {[430, 450, 470, 490, 510].map((y, i) => (
        <path key={y} d={`M ${220 - i * 26} ${y} L ${272 - i * 26} ${y}`} stroke="#3b2c48" strokeWidth="3" />
      ))}
      <Bokeh seed={59} n={8} y0={300} y1={420} colors={["#ffd9e6", "#c9b6ff"]} opacity={0.18} />
    </g>
  );
}

const SCENES = {
  chat: Chat, room: Room, night: Night, street: Street, plaza: Street, cafe: Cafe, movie: Movie,
  park: Park, festival: Festival, photo: Photo, rain: Rain, restaurant: Restaurant, home: Home, morning: Morning,
  darkroom: Room, // 소율의 방 그림을 아주 어둡게 (base-scene.css 의 .bg-darkroom)
  office: Office, sea: Sea,
};

// "14:00" → 낮인지 (12월이라 해가 일찍 진다: 7시~17시 전까지를 낮으로 본다)
function isDaytime(time) {
  const h = Number(String(time ?? "").split(":")[0]);
  return Number.isFinite(h) && String(time ?? "").includes(":") && h >= 7 && h < 17;
}

// 같은 장소라도 시각에 맞는 그림을 고른다 (time 이 없으면 원래 그림)
function sceneFor(bg, time) {
  if (!isDaytime(time)) return { Comp: SCENES[bg] ?? Chat, props: {} };
  switch (bg) {
    case "street": return { Comp: StreetDay, props: {} };
    case "plaza": return { Comp: StreetDay, props: { station: true } };
    case "room": return { Comp: Room, props: { day: true } };
    case "park":
    case "festival": return { Comp: Park, props: { day: true } };
    case "home":
    case "night": return { Comp: Morning, props: {} };
    default: return { Comp: SCENES[bg] ?? Chat, props: {} };
  }
}

// 장소 이름도 시각에 맞춘다 (밤 11시를 '새벽'이라고 하지 않도록)
export function labelFor(bg, time) {
  const info = BACKGROUNDS[bg] ?? BACKGROUNDS.chat;
  const h = Number(String(time ?? "").split(":")[0]);
  if (bg === "night" && Number.isFinite(h) && h >= 18) return "🌙 밤";
  if (bg === "festival" && isDaytime(time)) return BACKGROUNDS.park.label;
  return info.label;
}

export default function Background({ bg, time }) {
  const { Comp, props } = sceneFor(bg, time);
  return (
    <svg className="bg-art" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <Comp {...props} />
    </svg>
  );
}
