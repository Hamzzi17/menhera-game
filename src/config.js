// 타이밍 상수 모음 (ms). 연출 속도를 바꾸고 싶으면 여기만 고치면 된다.

export const TIMING = {
  // 대사 / 말풍선
  typeMs: 45,               // 대사창 글자가 한 글자씩 나오는 속도
  typingDotsMs: 520,        // 말풍선이 오기 전 "입력 중…" 점이 보이는 시간
  autoPlayBaseMs: 900,      // 폰 대화가 저절로 넘어가는 기본 대기
  autoPlayPerCharMs: 30,    // 글자 수에 따라 늘어나는 대기
  autoPlayMaxExtraMs: 1800,

  // 선택 직후
  chatSendMs: 900,          // 내 답장 말풍선이 나간 뒤 다음 사건으로 넘어가기까지
  aiReplyShowMs: 1900,      // AI 답장을 보여 준 뒤 넘어가기까지
  gaugeStartMs: 50,         // 게이지가 차오르기 시작하는 시점
  gaugeShowMs: 1900,        // 수치 게이지가 떠 있는 시간

  // 전화 / 알림
  declineRingBackMs: 800,   // 전화를 거절하면 잠금 화면 → 이 시간 뒤 다시 울림
  bannerMs: 3000,           // 알림이 폰 화면에 떠 있는 시간

  // 집착 폭주 연출
  stormIntervalMs: 496,     // 폰에 메시지가 하나씩 올라오는 간격
  stormPauseMs: 720,        // 마지막 메시지 뒤 잠깐 멈춤
  stormCoverMs: 3040,       // 화면 전체를 덮고 있는 시간
  stormPopMs: 36,           // 덮은 화면에서 말풍선이 하나씩 터지는 간격

  // 서버 통신
  aiTimeoutMs: 15000,
};
