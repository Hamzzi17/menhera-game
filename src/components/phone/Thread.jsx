import { useEffect, useRef, useState } from "react";
import { CONTACTS } from "../../data/contacts.js";
import { formatTime } from "../../lib/clock.js";
import { TIMING } from "../../config.js";

// 메시지 스레드 (카톡/iMessage 형태의 대화 화면)

function Bubble({ item, fresh, showTime }) {
  // 방금 도착한 상대 메시지는 잠깐 "입력 중…" 점을 보여 준다
  const [typing, setTyping] = useState(Boolean(fresh && item.who !== "me"));

  useEffect(() => {
    if (!typing) return undefined;
    const timer = setTimeout(() => setTyping(false), TIMING.typingDotsMs);
    return () => clearTimeout(timer);
  }, [typing]);

  const mine = item.who === "me";

  const time = showTime && !typing && item.time
    ? <span className="msg-time">{formatTime(item.time)}</span>
    : null;

  return (
    <div className={`msg-row ${mine ? "me" : "them"}`}>
      {mine && time}
      <div className={`msg ${mine ? "me" : "them"}`}>
        {typing ? <span className="typing"><i /><i /><i /></span> : item.text}
      </div>
      {!mine && time}
    </div>
  );
}

// 새 메시지가 오면(말풍선 높이가 변할 때도) 항상 맨 아래로 내린다
function useStickToBottom(bodyRef, innerRef) {
  useEffect(() => {
    const body = bodyRef.current;
    const inner = innerRef.current;
    if (!body || !inner) return undefined;

    const toBottom = () => { body.scrollTop = body.scrollHeight; };
    toBottom();

    const observer = new ResizeObserver(toBottom);
    observer.observe(inner);
    return () => observer.disconnect();
  }, [bodyRef, innerRef]);
}

function Thread({ contactId, items, freshIndex = -1, date, onBack, onTap }) {
  const contact = CONTACTS[contactId] ?? CONTACTS.soyul;
  const bodyRef = useRef(null);
  const innerRef = useRef(null);

  useStickToBottom(bodyRef, innerRef);

  // 날짜가 바뀌는 곳마다 날짜 구분선을 넣는다
  const rows = [];
  let lastDate = null;

  items.forEach((item, i) => {
    const d = item.date ?? date;

    if (d && d !== lastDate) {
      rows.push(<div className="msg-sys day" key={`day-${i}`}>{d}</div>);
      lastDate = d;
    }

    // 같은 사람이 같은 시각에 이어서 보낸 말은 마지막 말풍선에만 시각을 붙인다
    const next = items[i + 1];
    const showTime = !next || next.who !== item.who || next.time !== item.time || next.date !== item.date;

    rows.push(<Bubble key={i} item={item} fresh={i === freshIndex} showTime={showTime} />);
  });

  // 대화가 비어 있어도 날짜는 보여 준다
  if (items.length === 0 && date) {
    rows.push(<div className="msg-sys day" key="day-now">{date}</div>);
  }

  return (
    <div className="ios-app thread" onClick={onTap}>
      <div className="thread-head">
        <button className="back" onClick={(e) => { e.stopPropagation(); onBack?.(); }} disabled={!onBack}>
          {onBack ? "‹" : ""}
        </button>
        <div className="avatar" style={{ background: contact.color }}>{contact.initial}</div>
        <div className="who">{contact.name}</div>
      </div>

      <div className="thread-body" ref={bodyRef}>
        <div className="thread-inner" ref={innerRef}>
          {rows}
        </div>
      </div>

      <div className="thread-input">
        <span className="plus">+</span>
        <span className="field">iMessage</span>
      </div>
    </div>
  );
}

export default Thread;
