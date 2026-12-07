// 홈 화면: 앱 아이콘 격자 + 하단 독

// [이름, 아이콘, 색, 열리는 앱 키]  키가 없으면 눌러도 열리지 않는 장식 아이콘
const APPS = [
  ["메시지", "💬", "#34c759", "messages"],
  ["전화", "📞", "#30d158", "calls"],
  ["사진", "🌸", "#ff9bd2"],
  ["카메라", "📷", "#8e8e93"],
  ["메모", "🗒️", "#ffd60a", "notes"],
  ["날씨", "⛅", "#5ac8fa"],
  ["지도", "🗺️", "#64d2ff"],
  ["설정", "⚙️", "#98989d"],
];

const DOCK_COUNT = 4;

const capBadge = (n) => (n >= 99 ? "99+" : String(n));

function AppIcon({ icon, color, badge }) {
  return (
    <span className="app-icon" style={{ background: color }}>
      <span className="app-glyph">{icon}</span>
      {badge && <b className="app-badge">{badge}</b>}
    </span>
  );
}

function Home({ onOpen, unreadTotal, missed, date }) {
  const badgeOf = (key) => {
    if (key === "messages" && unreadTotal > 0) return capBadge(unreadTotal);
    if (key === "calls" && missed > 0) return capBadge(missed);
    return null;
  };

  return (
    <div className="ios-app home">
      <div className="home-clock">
        <div className="home-date">{date}</div>
      </div>

      <div className="app-grid">
        {APPS.map(([name, icon, color, key]) => (
          <button key={name} className={`app ${key ? "" : "dead"}`} onClick={() => key && onOpen(key)}>
            <AppIcon icon={icon} color={color} badge={badgeOf(key)} />
            <span className="app-name">{name}</span>
          </button>
        ))}
      </div>

      <div className="dock">
        {APPS.slice(0, DOCK_COUNT).map(([name, icon, color, key]) => (
          <button key={name} className="dock-app" onClick={() => key && onOpen(key)}>
            <AppIcon icon={icon} color={color} badge={badgeOf(key)} />
          </button>
        ))}
      </div>
    </div>
  );
}

export default Home;
