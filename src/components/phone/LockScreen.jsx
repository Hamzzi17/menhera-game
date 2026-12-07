// 잠금 화면: 시계 + (있으면) 알림 한 개

function LockScreen({ time, date, notif, onOpen }) {
  return (
    <div className="ios-app lock">
      <div className="lock-top">
        <div className="lock-date">{date}</div>
        <div className="lock-time">{time}</div>
      </div>

      {notif && (
        <button className={`lock-notif ${notif.kind ?? ""}`} onClick={onOpen} disabled={!onOpen}>
          <span className="lock-notif-icon">{notif.icon}</span>
          <span className="lock-notif-text">
            <b>{notif.title}</b>
            <small>{notif.text}</small>
          </span>
          <span className="lock-notif-now">지금</span>
        </button>
      )}

      <div className="lock-bottom">
        <span className="lock-btn">🔦</span>
        <span className="lock-btn">📷</span>
      </div>
    </div>
  );
}

export default LockScreen;
