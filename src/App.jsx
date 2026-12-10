import { useEffect, useRef, useState } from "react";

import story from "./data/story.js";
import { endingById, getEnding } from "./data/endings.js";
import { ADDICTED_AFTER, newTitleAt } from "./data/titles.js";
import { CONTACTS } from "./data/contacts.js";

import {
  INITIAL_STATS, applyChoice, applyFlag, choiceMood, declineCallStats, expressionAt, getLines,
  lineText, reactionExpression, resolveNext,
} from "./lib/engine.js";
import { formatTime, parseClock, stamp } from "./lib/clock.js";
import { labelFor } from "./art/Backgrounds";
import { buildChatItems, itemsOf, lastSoyulText, stormItems } from "./lib/chat.js";
import { fetchReaction } from "./lib/ai.js";
import { loadRecords, recordPlay, resetRecords, saveSettings } from "./lib/storage.js";
import { TIMING } from "./config.js";
import { setDarkMood } from "./lib/sound.js";

import { useGauge } from "./hooks/useGauge";
import { useStorm } from "./hooks/useStorm";
import { useCall } from "./hooks/useCall";
import { usePhone } from "./hooks/usePhone";
import { useAutoAdvance } from "./hooks/useAutoAdvance";
import { useMediaQuery } from "./hooks/useMediaQuery";

import Scene from "./components/Scene";
import DialoguePanel from "./components/DialoguePanel";
import EndingScreen from "./components/EndingScreen";
import Choices from "./components/Choices";
import Title from "./components/Title";
import Gallery from "./components/Gallery";
import BubbleStorm from "./components/BubbleStorm";
import { ChatPhone, CallPhone, BrowsePhone, NotifyPhone } from "./components/phone/index.jsx";
import { HudButtons, StatMenu, StatGauge } from "./components/Hud";

// 스타일은 아래 순서대로 쌓인다 (뒤 파일이 앞 파일의 규칙을 덮어쓴다)
import "./styles/base-scene.css";
import "./styles/dialogue-buttons.css";
import "./styles/screens.css";
import "./styles/effects-hud.css";
import "./styles/phone.css";
import "./styles/stage-layout.css";


// App 은 "어느 화면인지"와 "한 판의 진행 상태"만 들고 있다.
// 휴대폰·전화·폭주 연출·게이지처럼 따로 떼어 낼 수 있는 상태는 hooks/ 에,
// 화면 계산(시각, 말풍선 만들기)은 lib/ 에 있다.

const lastIndex = (list) => list.length - 1;

// "🎬 영화관" → "영화관"
const placeName = (bg, time) => labelFor(bg, time).replace(/^\S+\s+/, "");

const PHONE_TIP_KEY = "menhera.phoneTipSeen"; // 폰 버튼 안내를 본 적 있는지

// AI에게 알려 줄 "지금 상황": 날짜·요일·시각과, 카톡인지 통화인지 함께 있는지
function describeSituation(event, clock) {
  const mode = event.mode ?? "scene";
  const how =
    mode === "chat" ? "카톡으로 대화 중"
    : mode === "call" ? "전화 통화 중"
    : `${placeName(event.bg, clock.time)}에서 함께 있는 중`;
  return `${clock.date} ${formatTime(clock.time)}, ${how}`;
}

// 둘이 함께 다른 장소로 옮겨 가는 경우에만 다음 장소를 알려 준다 (카톡·통화·다른 날로 넘어갈 때는 알려 주지 않는다)
function nextPlaceOf(event, next) {
  if (!next || (event.mode ?? "scene") !== "scene" || (next.mode ?? "scene") !== "scene") return undefined;
  if (next.bg === event.bg) return undefined;
  if (parseClock(next).date !== parseClock(event).date) return undefined;
  return placeName(next.bg, parseClock(next).time) || undefined;
}

function App() {

  // ---------- 화면 / 저장 기록 ----------

  const [screen, setScreen] = useState("title"); // title | play | gallery
  // 도감을 연 화면 (엔딩 화면에서 열었으면 돌아가기를 눌렀을 때 엔딩 화면으로 돌아간다)
  const [galleryFrom, setGalleryFrom] = useState("title");
  const openGallery = (from) => { setGalleryFrom(from); setScreen("gallery"); };
  const [records, setRecords] = useState(loadRecords);
  const aiMode = records.settings.aiMode;


  // ---------- 한 판의 진행 상태 ----------

  const [currentId, setCurrentId] = useState("start");
  const [stats, setStats] = useState(INITIAL_STATS);
  const [history, setHistory] = useState([]);
  const [flags, setFlags] = useState([]);
  const [lineIndex, setLineIndex] = useState(0);            // 지금 사건에서 몇 번째 대사인지
  const [dialogueFinished, setDialogueFinished] = useState(false); // 대사를 다 봤으면 선택지를 띄운다
  const [reaction, setReaction] = useState(null);           // AI 반응 대사 { loading, text, expression, nextId, chat }
  const [sending, setSending] = useState(null);             // 채팅에서 방금 보낸 내 답장
  const [playId, setPlayId] = useState(0);
  const [isNewEnding, setIsNewEnding] = useState(false);
  const [newTitle, setNewTitle] = useState(null);       // 이번 판으로 받은 칭호
  // 이번 판을 시작할 때까지 본 납치 엔딩 수 (판 도중에 기록이 늘어도 엔딩이 바뀌지 않도록 시작할 때 정해 둔다)
  const [kidnapsBefore, setKidnapsBefore] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  // 선택지를 고르는 동안 대사창을 접었는지 (대사 key 별로 기억한다)
  const [fold, setFold] = useState({ key: null, folded: false });
  // 휴대폰처럼 좁은 화면(세로 화면, 또는 가로로 눕힌 낮은 화면)인지: 폰 장면에서는 자리가 좁아서 선택지가 나오면 대사창을 먼저 접어 둔다
  const compact = useMediaQuery("(max-aspect-ratio: 1/1), (max-height: 560px)");
  const [phoneTip, setPhoneTip] = useState(() => {
    try { return !localStorage.getItem(PHONE_TIP_KEY); } catch { return true; }
  });

  const requestRef = useRef(0);    // 늦게 도착한 AI 응답을 무시하기 위한 번호표
  const recordedRef = useRef(-1);  // 같은 판의 엔딩을 두 번 기록하지 않기 위한 표시


  // ---------- 지금 사건에서 파생되는 값 ----------

  const current = story[currentId];
  const clock = parseClock(current);

  const mode = current.mode ?? "scene"; // scene | chat | call
  const isChat = mode === "chat";
  const isCall = mode === "call";
  const withPhone = isChat || isCall;

  const lines = getLines(current, stats, flags);
  // 엔딩 사건: 대사가 있으면(납치 엔딩 등) 다 본 뒤에, 없으면 바로 엔딩 화면으로
  const endingReady = current.endingCheck && (lines.length === 0 || dialogueFinished);
  const baseEnding = endingReady
    ? (current.ending ? endingById(current.ending) : getEnding(stats, flags))
    : null;
  // 납치를 여러 번 당한 뒤에는 히든 엔딩 「납치중독」
  const ending = baseEnding?.id === "kidnap" && kidnapsBefore >= ADDICTED_AFTER ? endingById("addicted") : baseEnding;


  // 전화: 맨 앞의 나레이션은 '수신 중' 화면에서 보여 준다
  const firstSpoken = lines.findIndex((l) => l.s !== "나레이션");
  const ringCount = isCall ? (firstSpoken === -1 ? lines.length : firstSpoken) : 0;


  // ---------- 상태 훅 ----------

  const { gauge, showGauge, clearGauge } = useGauge();
  const call = useCall();
  const phone = usePhone({
    notify: current.notify,
    active: withPhone,
    lineIndex,
    clock,
    eventKey: `${playId}-${currentId}`,
  });

  const ringing = isCall && (call.phase === "ring" || call.phase === "lock");

  const lineNo = Math.min(lineIndex, Math.max(lines.length - 1, 0));
  const shownNo = ringing ? Math.min(lineNo, Math.max(ringCount - 1, 0)) : lineNo;
  const line = lines[shownNo];
  const lineExpression = line ? expressionAt(lines, shownNo) : "normal";

  // 배경: 대사에 bg 가 있으면 그 대사 동안만 바꾼다.
  // bg: "prev" 는 직전 사건의 배경 (예: 납치 직전, 보고 있던 장소가 그대로 흔들리며 흐려진다)
  const prevEvent = history.length ? story[history[history.length - 1].event] : null;
  const usePrev = line?.bg === "prev" && prevEvent;
  const sceneBg = usePrev ? prevEvent.bg : (line?.bg && line.bg !== "prev" ? line.bg : current.bg);
  const sceneTime = usePrev ? parseClock(prevEvent).time : clock.time;

  // 감금 장면·납치 엔딩에서는 잔잔한 배경음악 대신 음산한 음악을 튼다
  const darkMood = screen === "play" && (ending ? ending.id === "kidnap" || ending.id === "addicted" : sceneBg === "darkroom");
  useEffect(() => { setDarkMood(darkMood); }, [darkMood]);

  const curLine = lines[lineNo];
  const curIsNarr = curLine?.s === "나레이션";
  const curIsStorm = isChat && curLine?.fx === "storm";
  const isLastLine = lineNo >= lastIndex(lines);

  const locked = menuOpen || phone.isOpen;

  // 대사 한 줄이 끝났을 때: 남은 줄이 있으면 다음 줄, 없으면 선택지
  const advanceLine = () => {
    // 전화가 울리는 동안에는 받거나 거절해야 이어진다
    if (ringing && lineNo >= ringCount - 1) return;
    if (isLastLine) setDialogueFinished(true);
    else setLineIndex(lineNo + 1);
  };

  const stormOn = curIsStorm && !sending && !reaction && !dialogueFinished;

  const stormTotal = curIsStorm ? stormItems(curLine).length : 0;

  const storm = useStorm({
    on: stormOn,
    stormKey: `${playId}-${currentId}-${lineNo}`,
    total: stormTotal,
    onCover: () => phone.setSoyulUnread(99),
    onFinish: advanceLine,
  });

  // 나레이션은 대사창으로, 소율의 말은 폰으로 (폰 쪽은 저절로 이어진다)
  const autoPlay = ((isChat && !curIsNarr) || (isCall && call.phase === "active" && !curIsNarr)) && !ending;

  useAutoAdvance({
    enabled: autoPlay && !curIsStorm && !reaction && !sending && !locked && !dialogueFinished && Boolean(curLine),
    delay: curLine
      ? TIMING.autoPlayBaseMs + Math.min(TIMING.autoPlayMaxExtraMs, lineText(curLine, stats).length * TIMING.autoPlayPerCharMs)
      : 0,
    resetKey: `${playId}-${currentId}-${lineNo}-${call.phase}`,
    onAdvance: advanceLine,
  });


  // ---------- 엔딩에 도착하면 기록 저장 ----------

  useEffect(() => {
    if (!ending || recordedRef.current === playId) return;

    recordedRef.current = playId;

    const result = recordPlay(records, {
      endingId: ending.id,
      stats,
      choices: history.map((h) => `${h.event}:${h.index + 1}`),
    });

    setRecords(result.records);
    setIsNewEnding(result.isNew);
    setNewTitle(newTitleAt(ending.id, result.records.endings[ending.id].count));
  }, [ending, playId, records, stats, history]);


  // ---------- 게임 시작 / 타이틀 ----------

  function resetPlayUi() {
    phone.reset();
    call.reset();
    storm.reset();
    clearGauge();
    setSending(null);
    setMenuOpen(false);
  }

  function startGame() {
    requestRef.current += 1;

    setStats(INITIAL_STATS);
    setHistory([]);
    setFlags([]);
    setLineIndex(0);
    setCurrentId("start");
    setDialogueFinished(false);
    setReaction(null);
    setIsNewEnding(false);
    setNewTitle(null);
    setKidnapsBefore(records.endings.kidnap?.count ?? 0);
    resetPlayUi();
    setPlayId((id) => id + 1);
    setScreen("play");
  }

  function goTitle() {
    requestRef.current += 1;

    setReaction(null);
    resetPlayUi();
    setScreen("title");
  }

  const toggleAiMode = (value) => setRecords((prev) => saveSettings(prev, { aiMode: value }));

  // 다음 사건으로 이동 (대사 위치는 처음으로)
  function goTo(id) {
    setLineIndex(0);
    setCurrentId(id);
    call.reset();
    phone.hideBanner();
  }


  // ---------- 선택지 ----------

  function handleChoice(choice, index) {
    const newStats = applyChoice(stats, choice);
    const newFlags = applyFlag(flags, choice);
    const nextId = resolveNext(choice.next, newStats, newFlags);
    const newHistory = [...history, { event: currentId, index, text: choice.text }];

    showGauge(stats, newStats);
    setStats(newStats);
    setFlags(newFlags);
    setHistory(newHistory);
    setDialogueFinished(false);

    const ticket = ++requestRef.current;

    // AI 모드: 소율의 반응 대사를 서버에 요청한다 (실패하면 null)
    const askAI = () => fetchReaction({
      speakerLine: lastSoyulText(lines, stats, phone.threads.soyul),
      // 이 장면에서 방금까지 나온 대사 (누가 등장했고 무슨 일이 있었는지 AI가 알 수 있도록)
      scene: lines.slice(-6).map((l) => ({ s: l.s, t: lineText(l, stats) })),
      choiceText: choice.text,
      stats: newStats,
      history: newHistory.slice(-4).map((h) => h.text),
      situation: describeSituation(current, clock),
      nextPlace: nextPlaceOf(current, story[nextId]),
      // 다음 사건에서 장소를 고르게 되면 그 후보를 알려 준다 (없는 장소를 지어내지 않도록)
      nextOptions: story[nextId]?.places,
      // 이 선택으로 소율이 안심했는지 서운했는지 (대사가 수치 변화와 어긋나지 않도록)
      mood: choiceMood(choice),
      hint: choice.aiHint,
    });

    if (isChat) replyInChat({ choice, nextId, ticket, askAI });
    else replyInScene({ choice, newStats, nextId, ticket, askAI });
  }

  // 채팅: 내 답장이 말풍선으로 나가고, 대화 기록에 남는다
  function replyInChat({ choice, nextId, ticket, askAI }) {
    const items = [
      ...lines.flatMap((l) => itemsOf(l, stats)),
      { who: "me", text: choice.text },
    ];

    const commit = (extra) => {
      if (requestRef.current !== ticket) return;

      const soyulThread = phone.threads.soyul;
      phone.addSoyulMessages(stamp([...items, ...(extra ? [extra] : [])], soyulThread, clock));

      setSending(null);
      setReaction(null);
      goTo(nextId);
    };

    setSending(choice.text);

    if (!aiMode) {
      setTimeout(() => commit(), TIMING.chatSendMs);
      return;
    }

    askAI().then((result) => {
      if (requestRef.current !== ticket) return;

      if (!result) {
        commit();
        return;
      }

      const { text } = result;
      setReaction({ chat: true, loading: false, text, nextId });
      setTimeout(() => commit({ who: "soyul", text }), TIMING.aiReplyShowMs);
    });
  }

  // 그 밖의 장면: 바로 다음 사건으로 (AI 모드면 소율의 반응을 먼저 보여 준다)
  function replyInScene({ choice, newStats, nextId, ticket, askAI }) {
    if (!aiMode) {
      goTo(nextId);
      return;
    }

    setReaction({
      loading: true,
      text: "",
      expression: reactionExpression(choice, newStats),
      nextId,
    });

    askAI().then((result) => {
      if (requestRef.current !== ticket) return;

      if (result) {
        // 표정은 AI가 대사에 맞춰 고른 것을 쓰고, 없으면 수치로 정한 표정을 그대로 둔다
        setReaction((prev) => prev && {
          ...prev,
          loading: false,
          text: result.text,
          expression: result.expression ?? prev.expression,
        });
      } else {
        // 실패하면 기본 대사로 계속 진행
        setReaction(null);
        goTo(nextId);
      }
    });
  }

  function finishReaction() {
    goTo(reaction.nextId);
    setReaction(null);
    setDialogueFinished(false);
  }


  // ---------- 대사 진행 ----------

  // 채팅/통화에서 화면을 눌러 바로 다음으로
  function advanceNow() {
    if (reaction || sending || locked || stormOn) return;
    advanceLine();
  }


  // ---------- 전화 ----------

  function acceptCall() {
    if (!call.accept()) return;

    phone.addCall("answered");
    setLineIndex(ringCount);
    setDialogueFinished(false);
  }

  // 거절하면 잠금 화면으로 돌아갔다가 다시 전화가 온다. 거절할수록 집착·불안이 더 오른다 (engine.js)
  // 몇 번째 거절인지는 useCall 이 세고, 다른 사건으로 넘어가면(goTo → call.reset) 다시 1부터 센다.
  function declineCall() {
    const nth = call.decline();
    if (!nth) return;

    phone.addCall("missed");

    const next = declineCallStats(stats, nth);

    showGauge(stats, next);
    setStats(next);
  }


  // ---------- 타이틀 / 도감 / 엔딩 ----------

  if (screen === "title") {
    return (
      <Title
        records={records}
        aiMode={aiMode}
        onToggleAi={toggleAiMode}
        onStart={startGame}
        onGallery={() => openGallery("title")}
      />
    );
  }

  if (screen === "gallery") {
    return (
      <Gallery
        records={records}
        onBack={galleryFrom === "play" ? () => setScreen("play") : goTitle}
        onReset={() => setRecords((prev) => resetRecords(prev))}
      />
    );
  }

  if (ending) {
    return (
      <EndingScreen
        ending={ending}
        stats={stats}
        isNew={isNewEnding}
        newTitle={newTitle}
        onRestart={startGame}
        onGallery={() => openGallery("play")}
        onTitle={goTitle}
      />
    );
  }


  // ---------- 일반 게임 화면 ----------

  const chat = isChat
    ? buildChatItems({
        lines, lineNo, stats, sending, reaction, clock,
        storm: { on: stormOn, count: storm.count },
        soyulThread: phone.threads.soyul,
      })
    : null;

  // 통화 자막: 가장 최근 소율의 말
  let callSubtitle = null;
  if (isCall && call.phase === "active") {
    for (let i = lineNo; i >= 0; i -= 1) {
      if (lines[i] && lines[i].s !== "나레이션") {
        callSubtitle = <>“{lineText(lines[i], stats)}”</>;
        break;
      }
    }
  }

  const showChoices = !reaction && dialogueFinished && current.choices && !sending && !ringing;

  // 대사창에 보여 줄 줄: 일반 장면 / 폰 장면의 나레이션 / 전화가 울리는 동안
  const lineKey = `${playId}-${currentId}-${shownNo}`;
  const showLineBox = !reaction && line && (!withPhone || curIsNarr || ringing);

  let hint = null;
  if (sending) hint = "sending";
  else if (ringing && lineNo >= ringCount - 1) hint = "ring";
  else if (autoPlay && !reaction && !dialogueFinished && !curIsStorm) hint = "continue";

  const banner = phone.banner;

  // 폰을 열었을 때의 소율이 대화방: 카톡 장면 중이면 지금 주고받는 중인 메시지까지 보여 준다
  // (지금 장면의 메시지는 장면이 끝나야 대화 기록에 저장되므로, 화면에 보이는 대화로 오늘 부분을 바꿔 끼운다)
  const browseThreads = chat
    ? { ...phone.threads, soyul: [...phone.threads.soyul.filter((m) => m.date !== clock.date), ...chat.items] }
    : phone.threads;

  // 폰 버튼을 한 번도 안 눌러 봤으면 옆에 말풍선으로 알려 준다
  function openPhone() {
    phone.open("home");
    if (phoneTip) {
      setPhoneTip(false);
      try { localStorage.setItem(PHONE_TIP_KEY, "1"); } catch { /* 저장 못 해도 괜찮다 */ }
    }
  }

  return (

    <div className={`stage ${withPhone ? "with-phone" : ""} ${showChoices ? "choosing" : ""} ${ringing ? "ringing" : ""}`}>

      <HudButtons
        unread={phone.unreadTotal}
        onPhone={openPhone}
        onMenu={() => setMenuOpen(true)}
        // 폰은 언제든 열 수 있다. 다만 카톡 폭주가 쏟아지는 동안에는 닫아 둔다
        phoneDisabled={stormOn}
        phoneTip={phoneTip}
      />

      <Scene
        bg={sceneBg}
        time={sceneTime}
        expression={reaction && !reaction.chat ? reaction.expression : lineExpression}
        incident={current.incident}
        fx={reaction ? null : line?.fx}
        eventKey={`${playId}-${currentId}`}
        dim={phone.isOpen}
      >
        {isChat && (
          <ChatPhone clock={clock} items={chat.items} freshIndex={chat.freshIndex} onTap={advanceNow} />
        )}

        {isCall && (
          <CallPhone
            clock={clock}
            phase={call.phase}
            canDecline={call.phase === "ring"}
            ringKey={call.ringKey}
            onAccept={acceptCall}
            onDecline={declineCall}
            subtitle={callSubtitle}
          />
        )}

        {phone.isOpen && (
          <BrowsePhone
            key={phone.startApp}
            clock={clock}
            initial={phone.startApp}
            threads={browseThreads}
            unread={phone.unread}
            calls={phone.calls}
            onReadThread={phone.markThreadRead}
            onReadCalls={phone.markCallsSeen}
            onClose={phone.close}
          />
        )}

        {banner && !phone.isOpen && !withPhone && (
          <NotifyPhone
            key={`notify-${banner.who}-${banner.text}`}
            clock={clock}
            notif={{ icon: "💬", title: CONTACTS[banner.who].name, text: banner.text }}
            onOpen={phone.openBanner}
          />
        )}
      </Scene>

      <DialoguePanel
        locked={locked}
        reaction={reaction}
        reactionKey={`reaction-${playId}-${history.length}`}
        onReactionDone={finishReaction}
        line={showLineBox ? { speaker: line.s, text: lineText(line, stats), key: lineKey } : null}
        // 선택지를 고르는 중이면 대사창을 눌러 접을 수 있다 (선택지를 가리지 않도록)
        foldable={Boolean(showChoices)}
        folded={Boolean(showChoices) && (fold.key === lineKey ? fold.folded : compact && withPhone)}
        onLineComplete={showChoices ? () => setFold({ key: lineKey, folded: true }) : advanceLine}
        onUnfold={() => setFold({ key: lineKey, folded: false })}
        hint={hint}
        onContinue={advanceNow}
      />

      {/* 선택지: 반투명, 화면 중앙에서 조금 아래 */}
      {showChoices && (
        <div className="choice-layer">
          <Choices choices={current.choices} onChoice={handleChoice} />
        </div>
      )}

      {/* 수치 게이지: 화면 오른쪽 가운데 */}
      {gauge && !showChoices && (
        <div className="gauge-layer">
          <StatGauge key={gauge.id} before={gauge.before} after={gauge.after} />
        </div>
      )}

      {/* 집착 폭주: 플레이 화면 전체를 덮는다 */}
      {storm.cover && <BubbleStorm texts={curLine?.cover ?? curLine?.storm} />}

      {menuOpen && (
        <StatMenu stats={stats} onClose={() => setMenuOpen(false)} onTitle={goTitle} />
      )}

    </div>
  );
}

export default App;
