// 홈 화면: 앱 아이콘 격자 + 하단 독

// [이름, 아이콘, 색, 열리는 앱 키]  키가 없으면 눌러도 열리지 않는 장식 아이콘
// 색은 게임 분위기에 맞춰 채도를 낮춘 쿨톤(푸른 회색·라벤더 계열)으로 통일한다
const APPS = [
  ["메시지", "💬", "#6f86b3", "messages"],
  ["전화", "📞", "#5f9aa3", "calls"],
  ["사진", "🌸", "#9d88c2", "photos"],
  ["카메라", "📷", "#66708a"],
  ["메모", "🗒️", "#8a8fbf", "notes"],
  ["선물하기", "🎁", "#a58bb8", "gift"],
  ["지도", "🗺️", "#6b9db0"],
  ["설정", "⚙️", "#737a90"],
];

const DOCK_COUNT = 4;

// 온 메시지 수를 그대로 보여 준다 (너무 크면 999+)
const capBadge = (n) => (n > 999 ? "999+" : String(n));

function AppIcon({ icon, color, badge }) {
  return (
    <span className="app-icon" style={{ backgroundColor: color }}>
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
