import { useEffect, useState } from "react";
import { rng } from "../art/shapes";
import { TIMING } from "../config.js";

// 집착이 폭주하는 순간: 검은 말풍선 + 흰 글씨가 플레이 화면 전체를 뒤덮는다.

const TEXTS = [
  "오빠 어디야?", "오빠 어디야?", "오빠 어디야?", "오빠 어디야?",
  "오빠 어디야?", "오빠 어디야?", "읽어줘", "오빠?", "왜 안 읽어", "오빠 어디야?",
];

// 화면을 7×8 칸으로 나누고 칸마다 말풍선을 하나씩 두어, 한쪽으로 쏠리지 않고 고르게 덮는다.
const COLS = 7;
const ROWS = 8;
const MAX = COLS * ROWS;

// texts: 이 장면의 폭주 문구 목록 (없으면 기본 "오빠 어디야?" 위주), unread: 실제로 쌓인 메시지 수
function BubbleStorm({ texts, unread }) {
  const pool = texts?.length ? texts : TEXTS;
  const [count, setCount] = useState(1);

  useEffect(() => {
    const timer = setInterval(() => {
      setCount((c) => {
        if (c >= MAX) {
          clearInterval(timer);
          return c;
        }
        return c + 1;
      });
    }, TIMING.stormPopMs);
    return () => clearInterval(timer);
  }, []);

  const r = rng(2026);

  // 칸 순서를 섞어서, 위에서부터 차례로가 아니라 여기저기서 터지듯 나타나게 한다
  const cells = Array.from({ length: MAX }, (_, i) => i);
  for (let i = cells.length - 1; i > 0; i -= 1) {
    const j = Math.floor(r() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }

  // x, y 는 말풍선의 "가운데" 위치(%). 칸 안에서 조금씩 흔들어 격자처럼 보이지 않게 한다.
  const bubbles = Array.from({ length: MAX }, (_, i) => ({
    id: i,
    x: ((cells[i] % COLS) + 0.15 + r() * 0.7) / COLS * 100,
    y: (Math.floor(cells[i] / COLS) + 0.15 + r() * 0.7) / ROWS * 100,
    rot: -12 + r() * 24,
    size: 3.4 + r() * 3.6 + (i === 0 ? 1 : 0),
    text: i === 0 ? pool[0] : pool[Math.floor(r() * pool.length)],
    tail: r() > 0.5 ? "r" : "l",
  }));

  return (
    <div className="storm full" aria-hidden="true">
      {bubbles.slice(0, count).map((b) => (
        <span
          key={b.id}
          className={`storm-bubble tail-${b.tail}`}
          style={{
            left: `${b.x}%`,
            top: `${b.y}%`,
            fontSize: `${b.size}vmin`,
            "--rot": `${b.rot}deg`,
          }}
        >
          {b.text}
        </span>
      ))}
      <div className="storm-badge">안 읽음 {unread ?? count}</div>
    </div>
  );
}

export default BubbleStorm;
