import { useEffect, useState } from "react";
import { rng } from "../art/shapes";
import { TIMING } from "../config.js";

// 집착이 폭주하는 순간: 검은 말풍선 + 흰 글씨가 플레이 화면 전체를 뒤덮는다.

const TEXTS = [
  "오빠 어디야?", "오빠 어디야?", "오빠 어디야?", "오빠 어디야?",
  "오빠 어디야?", "오빠 어디야?", "읽어줘", "오빠?", "왜 안 읽어", "오빠 어디야?",
];

const MAX = 56;

function BubbleStorm() {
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

  const bubbles = Array.from({ length: MAX }, (_, i) => ({
    id: i,
    x: -3 + r() * 78,
    y: -2 + r() * 96,
    rot: -12 + r() * 24,
    size: 3.4 + r() * 3.6 + (i === 0 ? 1 : 0),
    text: i === 0 ? "오빠 어디야?" : TEXTS[Math.floor(r() * TEXTS.length)],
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
      <div className="storm-badge">안 읽음 {count >= MAX ? "99+" : count}</div>
    </div>
  );
}

export default BubbleStorm;
