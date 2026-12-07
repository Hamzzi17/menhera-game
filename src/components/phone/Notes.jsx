// 메모 앱 (이스터에그): 소율이가 좋아하는 것 / 싫어하는 것

const NOTE = [
  ["소율이가 좋아하는 것", [
    "꾸덕한 초코케이크", "머랭쿠키", "마라탕", "라멘",
    "소금빵", "버터바", "자몽에이드", "민트초코",
  ]],
  ["소율이가 싫어하는 것", [
    "비린거(회는 괜찮은데 생선구이는 X)", "루꼴라(써서 싫어함)", "내장류", "번데기",
    "콩국수", "생굴", "녹차맛 무언가(그냥 마시는 일반 녹차는 괜찮음)",
  ]],
];

const PREVIEW = `${NOTE[0][1].slice(0, 4).join(" ")}…`;

export function NotesList({ onOpen, onBack }) {
  return (
    <div className="ios-app list notes">
      <div className="list-head">
        <button className="back" onClick={onBack}>‹ 홈</button>
        <h2>메모</h2>
      </div>

      <button className="row note-row" onClick={onOpen}>
        <span className="row-main">
          <b>{NOTE[0][0]}</b>
          <small>{PREVIEW}</small>
        </span>
      </button>
    </div>
  );
}

export function NoteDetail({ onBack }) {
  return (
    <div className="ios-app note-detail">
      <div className="list-head">
        <button className="back" onClick={onBack}>‹ 메모</button>
      </div>

      <div className="note-body">
        {NOTE.map(([title, rows]) => (
          <div key={title} className="note-block">
            <h3>{title}</h3>
            {rows.map((row) => <p key={row}>{row}</p>)}
          </div>
        ))}
      </div>
    </div>
  );
}
