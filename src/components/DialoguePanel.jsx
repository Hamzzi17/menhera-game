import Dialogue from "./Dialogue";

// 화면 아래 대사 영역: AI 반응 / 일반 대사창 / 안내 문구

function DialoguePanel({
  locked,
  reaction,        // AI 반응 { loading, text, chat } 또는 null
  reactionKey,
  onReactionDone,
  line,            // 대사창에 보여 줄 줄 { speaker, text, key } 또는 null
  onLineComplete,
  foldable,        // 선택지를 고르는 중: 대사창을 눌러 접을 수 있다
  folded,          // 접혀 있으면 작은 "대사 다시 보기" 버튼만 보인다
  onUnfold,
  hint,            // 'continue' | 'sending' | 'ring' | null
  caller,          // 전화한 사람이 소율이가 아니면 그 이름
  onContinue,
}) {
  const sceneReaction = reaction && !reaction.chat ? reaction : null;

  return (
    <div className={`panel ${locked ? "locked" : ""}`}>

      {sceneReaction?.loading && (
        <div className="dialogue">
          <div className="speaker">한소율</div>
          <div className="dialogue-text loading">…</div>
        </div>
      )}

      {sceneReaction && !sceneReaction.loading && (
        <Dialogue speaker="한소율" text={sceneReaction.text} onComplete={onReactionDone} key={`${reactionKey}|${sceneReaction.text}`} />
      )}

      {line && folded && (
        <button className="dialogue-unfold" onClick={onUnfold}>💬 대사 다시 보기</button>
      )}

      {line && !folded && (
        <Dialogue
          speaker={line.speaker}
          text={line.text}
          onComplete={onLineComplete}
          doneMark={foldable ? "눌러서 접기 ▾" : undefined}
          key={`${line.key}|${line.text}`}
        />
      )}

      {hint === "continue" && (
        <button className="chat-hint" onClick={onContinue}>▼ 눌러서 계속</button>
      )}
      {hint === "sending" && <div className="chat-hint static">전송 중…</div>}
      {hint === "ring" && <div className="chat-hint static">📞 {caller ?? "소율이"}에게서 전화가 왔다. (폰에서 버튼을 눌러 전화를 {caller ? "받아" : "수락/거절해"}주세요.)</div>}
    </div>
  );
}

export default DialoguePanel;
