import { useEffect, useRef, useState } from "react";

import story from "./data/story.js";
import { endingById, getEnding } from "./data/endings.js";
import { ADDICTED_AFTER, newTitleAt, newSpecialTitles } from "./data/titles.js";
import { SENT_FLAG, photoById, photosAt } from "./data/photos.js";
import { lateOutfitsOpen, outfitById, shopOutfits } from "./data/outfits.js";
import { CONTACTS } from "./data/contacts.js";
import { answerOf, arrivingTexts, bubblesOf, pendingText, replyEffect } from "./lib/texts.js";

import {
  INITIAL_STATS, applyChoice, applyFlag, choiceMood, declineCallStats, expressionAt, getLines,
  lineText, matches, reactionExpression, routeTo,
} from "./lib/engine.js";
import { formatTime, parseClock, stamp, isSleepingHour } from "./lib/clock.js";
import { labelFor } from "./art/Backgrounds";
import { buildChatItems, itemsOf, lastSoyulText, stormItems } from "./lib/chat.js";
import { fetchReaction } from "./lib/ai.js";
import { loadRecords, recordOutfit, recordPlay, resetRecords, saveSettings } from "./lib/storage.js";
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
import { PhotoArt } from "./components/phone/photoArt.js";
import { outfitArt } from "./data/characterArt.js";
import { preloadImages } from "./lib/preload.js";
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
  const [sending, setSending] = useState(null);             // 채팅에서 방금 보낸 내 답장 (글자, 또는 { text, photo })
  const [pendingPick, setPendingPick] = useState(null);     // 사진 선택지를 눌러 사진을 고르는 중 { choice, index }
  const [delivered, setDelivered] = useState([]);           // 이번 판에 받은 지연 씨·하윤이 등의 메시지 id (data/texts.js)
  const [giftTipSeen, setGiftTipSeen] = useState(false);  // 「옷을 선물할 수 있어요」 안내를 보고 폰을 열었는지
  const [sleepy, setSleepy] = useState([]);                 // 새벽에 보낸 답장에 대한 지연 씨·하윤이의 답 (아침이 되면 온다)
  const [later, setLater] = useState([]);                   // 마주 보고 있을 때 보낸 사진·선물에 대한 소율이의 답장 (헤어진 뒤에 온다)
  const [gifted, setGifted] = useState([]);                 // 이번 판에 소율이에게 선물한 옷 id
  const [outfit, setOutfit] = useState(null);               // 입어 달라고 한 옷 { id, since: 그때까지 지나온 사건 수, date: 선물한 날 }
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
  const playRef = useRef(0);       // 늦게 도착한 답장이 새 판에 끼어들지 않도록 (판 번호)
  const recordedRef = useRef(-1);  // 같은 판의 엔딩을 두 번 기록하지 않기 위한 표시


  // ---------- 지금 사건에서 파생되는 값 ----------

  const current = story[currentId];
  const clock = parseClock(current);

  const mode = current.mode ?? "scene"; // scene | chat | call
  const isChat = mode === "chat";
  const isCall = mode === "call";
  const withPhone = isChat || isCall;
  // 카톡·전화 상대 (지연 씨와의 카톡, 하윤이와의 통화도 있다)
  const partner = current.with ?? "soyul";
  // 소율이가 없는 장면(다른 사람과의 카톡·통화, 소율이가 화면에 없는 장면)에서는 AI 가 소율이 대사를 만들지 않는다
  // noAi: 반응 대사가 어색해지기 쉬운 사건 (예: 카톡 폭주 직후. 바로 다음 장면에서 소율이가 반응한다)
  const aiOn = aiMode && partner === "soyul" && (!current.cast || current.cast === "soyul") && !current.noAi;
  // 소율이와 마주 보고 있는 장면 (카톡·전화가 아니고, 소율이가 화면에 있는 장면)
  const inPerson = !withPhone && (!current.cast || current.cast === "soyul") && current.bg !== "darkroom" && !current.endingCheck;

  // 선물하기 앱에 있는 옷 (영화관·고양이 카페를 지나면 나머지 옷도 들어온다)
  const shopList = shopOutfits(lateOutfitsOpen(history.map((h) => h.event), clock.date));

  // 소율이가 지금 입고 있는 선물받은 옷: 선물한 뒤 외출 준비를 하고 나오는 장면(dressUp)이나 다음 날부터 입는다
  // (선택지에 대한 반응이 떠 있는 동안은 아직 그 사건 안이다: 100일 선물을 받은 그 자리에서 갈아입지 않도록)
  const afterGift = outfit && history.length > outfit.since
    ? [...history.slice(outfit.since + 1).map((h) => h.event), ...(reaction ? [] : [currentId])]
    : [];
  // 새 옷을 아직 입기 전에는 그때까지 입던 선물받은 옷(prev)을 그대로 입고 있다
  const worn = afterGift.some((id) => story[id].dressUp || parseClock(story[id]).date !== outfit.date)
    ? outfit.id
    : outfit?.prev ?? null;

  // 대사·선택지 조건에 쓰는 옷 표시: wearing(선물한 옷을 입고 있다), wearing:<옷 id>,
  // gifted(한 번이라도 선물했다), gift:all(선물할 수 있는 옷을 다 선물했다)
  const viewFlags = [
    ...flags,
    ...(worn ? ["wearing", `wearing:${worn}`] : []),
    ...(gifted.length ? ["gifted"] : []),
    ...(shopList.every((o) => gifted.includes(o.id)) ? ["gift:all"] : []),
  ];
  // 선물한 옷을 처음 입고 나온 장면: 옷 이야기를 첫 줄 뒤에 덧붙인다 (사건이 직접 다루면 outfitIntro: false)
  //  - 마주 보는 장면: 나레이션 + 소율이의 말, 소율이와의 카톡(폭주 장면 제외): 소율이의 카톡
  const baseLines = getLines(current, stats, viewFlags);
  const soyulChat = isChat && partner === "soyul" && !baseLines.some((l) => l.fx === "storm");
  const showsOutfit = inPerson || soyulChat;
  const intro = worn && showsOutfit && current.outfitIntro !== false && !history.some((h) => h.outfit === worn)
    ? outfitById(worn)?.intro
    : null;
  const introLines = !intro ? []
    : inPerson ? [{ s: "나레이션", t: intro.note }, { s: "한소율", e: intro.line[0], t: intro.line[1] }]
    : [{ s: "한소율", e: intro.chat[0], t: intro.chat[1] }];
  // 소율이의 첫 대사가 장면의 마지막 대사(선택지가 답하는 말)면, 옷 이야기는 그 앞에 넣는다
  // (예: 인생네컷 "첫 번째 포즈는 어떻게 하지?" 뒤에 옷 이야기가 오면 선택지가 엉뚱해 보인다)
  const firstSoyul = inPerson ? baseLines.findIndex((l) => l.s === "한소율") : 0;
  const introAt = firstSoyul < 0 ? 0
    : firstSoyul === baseLines.length - 1 && firstSoyul > 0 ? firstSoyul
    : firstSoyul + 1;
  const lines = introLines.length && introAt > 0
    ? [...baseLines.slice(0, introAt), ...introLines, ...baseLines.slice(introAt)]
    : baseLines;
  // 조건(if)이 맞는 선택지만 보여 준다 (고른 선택지의 번호는 원래 목록의 번호)
  const shownChoices = (current.choices ?? [])
    .map((choice, index) => ({ choice, index }))
    .filter(({ choice }) => !choice.if || matches(choice.if, stats, viewFlags));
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
  const phone = usePhone({ lineKey: `${playId}-${currentId}-${lineIndex}` });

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


  // ---------- 다른 사람에게서 오는 메시지 (data/texts.js) ----------

  // 정해진 사건·대사에 도착하면 대화방에 넣고 알림을 띄운다. 답장으로 수치가 바뀌어 조건이 맞게 되면 그때 온다.
  const deliver = phone.deliver;
  useEffect(() => {
    if (screen !== "play" || ending) return;
    const visitedIds = new Set([...history.map((h) => h.event), currentId]);
    const list = arrivingTexts({ eventId: currentId, line: lineNo, stats, flags, visited: visitedIds, delivered });
    if (!list.length) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDelivered((prev) => [...prev, ...list.map((t) => t.id)]);
    for (const t of list) {
      deliver(t.who, bubblesOf(t, { time: clock.time, date: clock.date }), { banner: !withPhone });
    }
  }, [screen, ending, history, currentId, lineNo, stats, flags, delivered, deliver, clock.time, clock.date, withPhone]);

  // 마주 보고 있을 때 보낸 사진·선물의 답장: 마주 보는 장면이 끝나면(또는 날짜가 바뀌면) 카톡으로 온다
  useEffect(() => {
    if (!later.length || ending) return;
    if (inPerson && later.every((l) => l.date === clock.date)) return;
    deliver("soyul", later.map((l) => ({ who: "soyul", text: l.text, date: clock.date, time: clock.time })), {
      banner: !(withPhone && partner === "soyul"),
      // 소율이와 카톡 중이면 바로 읽은 메시지
      unread: !(isChat && partner === "soyul"),
    });
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLater([]);
  }, [later, inPerson, clock.date, clock.time, deliver, ending, withPhone, partner, isChat]);


  // 새벽에 보낸 답장에 대한 답: 날이 밝은 장면에서 그 시각으로 온다
  useEffect(() => {
    if (!sleepy.length || ending || !clock.time || isSleepingHour(clock.time)) return;
    for (const { who, answer } of sleepy) {
      const at = { time: clock.time, date: clock.date };
      if (answer.id) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setDelivered((prev) => [...prev, answer.id]);
        deliver(who, bubblesOf(answer, at), { banner: !withPhone });
      } else {
        deliver(who, [{ who, text: answer.text, ...at }], { banner: !withPhone });
      }
    }
    setSleepy([]);
  }, [sleepy, ending, clock.time, clock.date, deliver, withPhone]);

  useEffect(() => { playRef.current = playId; }, [playId]);

  // 메시지 앱에서 답장했다: 숨은 수치가 바뀌고, 잠시 뒤 상대가 답한다
  function replyText(who, index) {
    const text = pendingText(phone.threads[who], flags);
    const reply = text?.replies[index];
    if (!reply) return;

    const at = { time: clock.time, date: clock.date };
    phone.addMessages(who, [{ who: "me", text: reply.text, ...at }]);

    const effect = replyEffect(stats, flags, text, reply);
    showGauge(stats, effect.stats);
    setStats(effect.stats);
    setFlags(effect.flags);

    const answer = answerOf(reply);
    if (!answer) return;

    // 새벽에 보낸 답장: 상대는 자고 있다. 아침(7시 이후)이 되어 다음 장면으로 넘어가면 답이 온다
    if (who !== "soyul" && isSleepingHour(clock.time)) {
      setSleepy((prev) => [...prev, { who, answer }]);
      return;
    }

    const play = playId;
    setTimeout(() => {
      if (playRef.current !== play) return;
      if (answer.id) {
        // 답장할 수 있는 메시지가 이어서 온다
        setDelivered((prev) => [...prev, answer.id]);
        phone.deliver(who, bubblesOf(answer, at), { banner: false, unread: false });
      } else {
        phone.deliver(who, [{ who, text: answer.text, ...at }], { banner: false, unread: false });
      }
    }, TIMING.chatSendMs);
  }


  // ---------- 엔딩에 도착하면 기록 저장 ----------

  useEffect(() => {
    if (!ending || recordedRef.current === playId) return;

    recordedRef.current = playId;

    const seen = { ...records.endings, [ending.id]: true };
    const special = newSpecialTitles(ending.id, { choices: history.length, seen }, records.titles);
    const result = recordPlay(records, {
      endingId: ending.id,
      stats,
      choices: history.map((h) => `${h.event}:${h.index + 1}`),
      titles: special,
    });

    setRecords(result.records);
    setIsNewEnding(result.isNew);
    setNewTitle(special[0] ?? newTitleAt(ending.id, result.records.endings[ending.id].count));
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
    setPendingPick(null);
    setDelivered([]);
    setSleepy([]);
    setGifted([]);
    setOutfit(null);
    setLater([]);
    setGiftTipSeen(false);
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
    // 사진을 보내는 선택지: 폰의 사진 고르기를 먼저 연다 (고르면 pickPhoto 에서 이어진다)
    if (choice.photo) {
      setPendingPick({ choice, index });
      phone.open("pick");
      return;
    }

    const newStats = applyChoice(stats, choice);
    const newFlags = applyFlag(flags, choice);
    // 옷을 선물하는 선택지 (100일 선물): 아직 선물하지 않은 옷 하나를 건넨다. 다음 날부터 입는다
    if (choice.gift) {
      const item = shopList.find((o) => !gifted.includes(o.id));
      if (item) {
        preloadImages(outfitArt(item.id));
        setGifted((prev) => [...prev, item.id]);
        setOutfit({ id: item.id, since: history.length, date: clock.date, prev: worn });
        setRecords((prev) => recordOutfit(prev, item.id));
      }
    }
    // 다음 사건 (끼어드는 사건이 있으면 그쪽이 먼저: engine.routeTo)
    const nextId = routeTo(story, choice.next, newStats, newFlags);
    const newHistory = [...history, { event: currentId, index, text: choice.text, ...(worn && showsOutfit ? { outfit: worn } : {}) }];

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
    const mine = { who: "me", text: choice.text, ...(choice.photoId ? { photo: choice.photoId } : {}) };
    const items = [...lines.flatMap((l) => itemsOf(l, stats, partner)), mine];
    // AI 가 답하지 못할 때(또는 AI 를 끈 상태) 쓰는 소율이의 정해 둔 답장 (사진 선택지)
    const fixed = choice.reply ? { who: partner, text: choice.reply } : null;

    const commit = (extra) => {
      if (requestRef.current !== ticket) return;

      const thread = phone.threads[partner] ?? [];
      phone.addMessages(partner, stamp([...items, ...(extra ? [extra] : [])], thread, clock));

      setSending(null);
      setReaction(null);
      goTo(nextId);
    };

    setSending(choice.photoId ? { text: choice.text, photo: choice.photoId } : choice.text);

    // 정해 둔 답장을 잠깐 보여 준 뒤 다음으로
    const showFixed = () => {
      if (requestRef.current !== ticket) return;
      setReaction({ chat: true, loading: false, text: fixed.text, nextId });
      setTimeout(() => commit(fixed), TIMING.aiReplyShowMs);
    };

    if (!aiOn) {
      setTimeout(() => (fixed ? showFixed() : commit()), TIMING.chatSendMs);
      return;
    }

    askAI().then((result) => {
      if (requestRef.current !== ticket) return;

      if (!result) {
        if (fixed) showFixed();
        else commit();
        return;
      }

      const { text } = result;
      setReaction({ chat: true, loading: false, text, nextId });
      setTimeout(() => commit({ who: "soyul", text }), TIMING.aiReplyShowMs);
    });
  }

  // 그 밖의 장면: 바로 다음 사건으로 (AI 모드면 소율의 반응을 먼저 보여 준다)
  function replyInScene({ choice, newStats, nextId, ticket, askAI }) {
    // say: [표정, 대사] 정해 둔 소율이의 반응 (AI 를 끈 상태이거나 AI 가 답하지 못할 때)
    const fixed = choice.say ? { loading: false, expression: choice.say[0], text: choice.say[1], nextId } : null;

    if (!aiOn) {
      if (fixed) setReaction(fixed);
      else goTo(nextId);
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
      } else if (fixed) {
        setReaction(fixed);
      } else {
        // 실패하면 기본 대사로 계속 진행
        setReaction(null);
        goTo(nextId);
      }
    });
  }

  // 사진 선택지에서 사진을 골랐다: 고른 사진에 맞는 결과로 선택을 이어 간다
  function pickPhoto(id) {
    if (!pendingPick) return;
    const { choice, index } = pendingPick;
    const result = choice.photo[id] ?? choice.photo.other;
    setPendingPick(null);
    phone.close();
    handleChoice({ ...result, photoId: id }, index);
  }

  function cancelPick() {
    setPendingPick(null);
    phone.close();
  }

  // 폰으로 보낸 사진·선물에 대한 소율이의 답장: 떨어져 있으면 바로, 마주 보고 있으면 헤어진 뒤에
  function replySoyul(text, at) {
    if (inPerson) setLater((prev) => [...prev, { text, date: at.date }]);
    else setTimeout(() => phone.addSoyulMessages([{ who: "soyul", text, ...at }]), TIMING.chatSendMs);
  }

  // 폰에서 아무 때나 소율이에게 사진을 보낸다 (카톡·전화 장면이 아닐 때)
  function sendPhoto(id) {
    const photo = photoById(id);
    if (!photo) return;
    const at = { time: clock.time, date: clock.date };
    phone.addSoyulMessages([{ who: "me", text: photo.title, photo: id, ...at }]);

    // 히든 루트: 보내면 안 되는 사진
    if (photo.hidden) {
      requestRef.current += 1;
      phone.close();
      setReaction(null);
      setHistory((prev) => [...prev, { event: currentId, index: -1, text: `(사진 「${photo.title}」을 보냈다)` }]);
      setDialogueFinished(false);
      goTo(photo.event);
      return;
    }

    const sentBefore = flags.includes(SENT_FLAG(id));
    const text = sentBefore ? "ㅋㅋ 이 사진 아까 보내 줬잖아~ 오빠 사진 보내는 거 재밌어?" : photo.reply;
    replySoyul(text, at);

    if (sentBefore) return;
    setFlags((prev) => [...prev, SENT_FLAG(id)]);
    const delta = photo.delta ?? {};
    if (Object.keys(delta).length) {
      const next = applyChoice(stats, { affection: 0, obsession: 0, anxiety: 0, ...delta });
      showGauge(stats, next);
      setStats(next);
    }
  }

  // 「선물하기」: 소율이에게 옷을 보낸다. 다음 장면부터 그 옷을 입고 나온다
  function giftOutfit(id) {
    const item = outfitById(id);
    if (!item) return;
    preloadImages(outfitArt(id)); // 다음 장면에서 입고 나올 그림을 미리 불러 둔다
    const at = { time: clock.time, date: clock.date };
    const first = !gifted.includes(id);
    phone.addSoyulMessages([{ who: "me", text: first ? `🎁 「${item.name}」 선물을 보냈어요` : `오늘은 「${item.name}」 입어 줄래?`, ...at }]);
    const reply = first ? item.reply : "오빠가 골라 준 옷이니까 당연하지~ 다음에 만날 때 입고 갈게♡";
    replySoyul(reply, at);
    setOutfit({ id, since: history.length, date: clock.date, prev: worn });

    if (!first) return;
    setGifted((prev) => [...prev, id]);
    setFlags((prev) => (prev.includes("gifted") ? prev : [...prev, "gifted"]));
    setRecords((prev) => recordOutfit(prev, id));
    const next = applyChoice(stats, { affection: 0, obsession: 0, anxiety: 0, ...item.delta });
    showGauge(stats, next);
    setStats(next);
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

    phone.addCall("answered", partner);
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
        fromEnding={galleryFrom === "play"}
        onBack={galleryFrom === "play" ? () => setScreen("play") : goTitle}
        onTitle={goTitle}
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
        seenEndings={records.endings}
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
        soyulThread: phone.threads[partner] ?? [],
        who: partner,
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

  // 사진첩: 지금까지 지나온 사건에 따라 사진이 늘어난다
  const visited = new Set([...history.map((h) => h.event), currentId]);
  const photos = photosAt(visited);
  // 아무 때나 사진을 보낼 수 있는 때: 카톡·전화 장면이 아니고, 답장을 기다리는 중이 아닐 때
  const canSendPhoto = !withPhone && !reaction && !sending && !ending;

  // 폰을 열었을 때의 소율이 대화방: 카톡 장면 중이면 지금 주고받는 중인 메시지까지 보여 준다
  // (지금 장면의 메시지는 장면이 끝나야 대화 기록에 저장되므로, 화면에 보이는 대화로 오늘 부분을 바꿔 끼운다)
  const browseThreads = chat
    ? { ...phone.threads, [partner]: [...(phone.threads[partner] ?? []).filter((m) => m.date !== clock.date), ...chat.items] }
    : phone.threads;

  // 지연 씨·하윤이의 메시지 중 지금 답장할 수 있는 것 (답장 중에 다른 일이 진행되지 않도록, 반응·전송 중에는 막는다)
  const pending = Object.fromEntries(
    Object.keys(phone.threads).filter((id) => id !== "soyul").map((id) => [id, pendingText(phone.threads[id], flags)]),
  );
  const canReply = !reaction && !sending;
  // 답장을 기다리는 메시지가 아직 안 읽은 채로 있으면 폰 버튼 옆에 알려 준다
  const waiting = Object.keys(pending).find((id) => pending[id] && phone.unread[id] > 0) ?? null;

  // 소율이에게 옷을 골라 주기로 했으면, 선물할 때까지(또는 폰을 열어 볼 때까지) 폰 버튼 옆에 알려 준다
  const giftTip = flags.includes("gift_hint") && !gifted.length && !giftTipSeen && canSendPhoto;

  // 폰 버튼을 한 번도 안 눌러 봤으면 옆에 말풍선으로 알려 준다
  function openPhone() {
    if (waiting) { phone.markThreadRead(waiting); phone.open(`thread:${waiting}`); }
    else if (giftTip) { setGiftTipSeen(true); phone.open("gift"); }
    else phone.open("home");
    if (phoneTip) {
      setPhoneTip(false);
      try { localStorage.setItem(PHONE_TIP_KEY, "1"); } catch { /* 저장 못 해도 괜찮다 */ }
    }
  }

  // 소율이가 입고 있던 옷에 따라 달라지는 사진 (photos.js 의 outfitAt)
  const photoArt = Object.fromEntries(photos.flatMap((p) => {
    const wore = p.outfitAt && history.find((h) => h.event === p.outfitAt)?.outfit;
    return wore ? [[p.id, `${p.id}-${wore}`]] : [];
  }));

  return (
    <PhotoArt.Provider value={photoArt}>
    <div className={`stage ${withPhone ? "with-phone" : ""} ${showChoices ? "choosing" : ""} ${ringing ? "ringing" : ""}`}>

      <HudButtons
        unread={phone.unreadTotal}
        onPhone={openPhone}
        onMenu={() => setMenuOpen(true)}
        // 폰은 언제든 열 수 있다. 다만 카톡 폭주가 쏟아지는 동안에는 닫아 둔다
        phoneDisabled={stormOn}
        phoneTip={
          waiting ? `💬 ${CONTACTS[waiting].name}에게서 메시지가 왔어요`
          : giftTip ? "🎁 소율이에게 옷을 선물할 수 있어요"
          : phoneTip
        }
      />

      <Scene
        bg={sceneBg}
        time={sceneTime}
        expression={reaction && !reaction.chat ? reaction.expression : lineExpression}
        cast={line?.cast ?? current.cast}
        // 선물한 옷은 다음 장면부터 입는다 (감금 장면에서는 원래 옷)
        outfit={worn && sceneBg !== "darkroom" && outfitById(worn)?.wornArt !== false ? worn : null}
        incident={current.incident}
        fx={reaction ? null : line?.fx}
        eventKey={`${playId}-${currentId}`}
        dim={phone.isOpen}
      >
        {isChat && (
          <ChatPhone clock={clock} contactId={partner} items={chat.items} freshIndex={chat.freshIndex} onTap={advanceNow} />
        )}

        {isCall && (
          <CallPhone
            clock={clock}
            contactId={partner}
            phase={call.phase}
            // 소율이가 아닌 사람의 전화는 받기로 약속한 전화라 거절하지 않는다
            canDecline={call.phase === "ring" && partner === "soyul"}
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
            photos={photos}
            pending={pending}
            gifted={gifted}
            outfits={shopList}
            wearing={outfit?.id ?? null}
            onGift={canSendPhoto ? giftOutfit : undefined}
            onReply={canReply ? replyText : undefined}
            onReadThread={phone.markThreadRead}
            onReadCalls={phone.markCallsSeen}
            onSendPhoto={canSendPhoto ? sendPhoto : undefined}
            onPick={pickPhoto}
            onCancelPick={cancelPick}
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
        // 소율이가 아닌 사람의 전화면 그 이름으로 알려 준다 (거절은 할 수 없다)
        caller={partner === "soyul" ? null : CONTACTS[partner].name}
        onContinue={advanceNow}
      />

      {/* 선택지: 반투명, 화면 중앙에서 조금 아래 */}
      {showChoices && (
        <div className="choice-layer">
          <Choices choices={shownChoices} onChoice={handleChoice} />
        </div>
      )}

      {/* 수치 게이지: 화면 오른쪽 가운데 */}
      {gauge && !showChoices && (
        <div className="gauge-layer">
          <StatGauge key={gauge.id} before={gauge.before} after={gauge.after} />
        </div>
      )}

      {/* 집착 폭주: 플레이 화면 전체를 덮는다 */}
      {storm.cover && <BubbleStorm texts={curLine?.cover ?? curLine?.storm} unread={stormTotal} />}
      {stormOn && (
        <button className="storm-skip" onClick={storm.skip} aria-label="건너뛰기">SKIP ▸</button>
      )}

      {menuOpen && (
        <StatMenu stats={stats} onClose={() => setMenuOpen(false)} onTitle={goTitle} />
      )}

    </div>
    </PhotoArt.Provider>
  );
}

export default App;
