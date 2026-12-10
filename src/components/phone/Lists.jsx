import { CONTACTS } from "../../data/contacts.js";

// 목록 화면: 메시지 목록 / 최근 통화

export function MessageList({ threads, unread, onOpen, onBack }) {
  const ids = Object.keys(threads).filter((id) => threads[id].length > 0);

  return (
    <div className="ios-app list">
      <div className="list-head">
        <button className="back" onClick={onBack}>‹ 홈</button>
        <h2>메시지</h2>
      </div>

      {ids.length === 0 && <p className="list-empty">메시지가 없습니다.</p>}

      {ids.map((id) => {
        const contact = CONTACTS[id];
        const last = threads[id][threads[id].length - 1];

        return (
          <button key={id} className="row" onClick={() => onOpen(id)}>
            <span className="avatar" style={{ background: contact.color }}>{contact.initial}</span>
            <span className="row-main">
              <b>{contact.name}</b>
              <small>{last?.photo ? (last.who === "me" ? "사진을 보냈습니다." : "사진") : (last?.text ?? "")}</small>
            </span>
            {unread[id] > 0 && <span className="dot" />}
          </button>
        );
      })}
    </div>
  );
}

export function CallLog({ calls, onBack }) {
  return (
    <div className="ios-app list">
      <div className="list-head">
        <button className="back" onClick={onBack}>‹ 홈</button>
        <h2>최근 통화</h2>
      </div>

      {calls.length === 0 && <p className="list-empty">통화 기록이 없습니다.</p>}

      {[...calls].reverse().map((call, i) => {
        const contact = CONTACTS[call.who];
        const missed = call.kind === "missed";

        return (
          <div key={i} className="row static">
            <span className="avatar" style={{ background: contact?.color }}>{contact?.initial}</span>
            <span className="row-main">
              <b className={missed ? "missed" : ""}>{contact?.name}</b>
              <small>{missed ? "부재중 전화" : "수신 전화"}</small>
            </span>
          </div>
        );
      })}
    </div>
  );
}
