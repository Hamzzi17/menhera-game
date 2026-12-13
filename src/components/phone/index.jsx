import { useState } from "react";
import { CONTACTS } from "../../data/contacts.js";
import PhoneFrame from "./PhoneFrame";
import Thread from "./Thread";
import LockScreen from "./LockScreen";
import Home from "./Home";
import CallScreen from "./CallScreen";
import { MessageList, CallLog } from "./Lists";
import { NotesList, NoteDetail } from "./Notes";
import { PhotosApp, PhotoPicker } from "./Photos";
import GiftApp from "./Gift";

// 게임에서 쓰는 네 가지 폰. 모두 같은 틀(PhoneFrame) 위에 서로 다른 화면을 올린다.
//
//   ChatPhone    채팅 사건: 메시지 스레드가 열려 있고 대화가 말풍선으로 도착한다
//   CallPhone    전화 사건: 수신 화면 → 통화 화면(자막). 거절하면 잠금 화면으로 돌아간다
//   NotifyPhone  일반 장면에서 알림이 오면 잠금 화면 위에 알림이 뜬다
//   BrowsePhone  플레이어가 직접 연 폰: 홈 → 메시지 / 전화 / 메모 / 사진
//                initial 이 "pick" 이면 사진 고르기 화면으로 바로 연다 (소율이가 사진을 보내 달라고 할 때)

// contactId: 카톡 상대 (기본 소율이)
export function ChatPhone({ clock, contactId = "soyul", items, freshIndex, onTap }) {
  return (
    <PhoneFrame layer="chat" time={clock.time}>
      <Thread contactId={contactId} items={items} freshIndex={freshIndex} date={clock.date} onTap={onTap} />
    </PhoneFrame>
  );
}

export function NotifyPhone({ clock, notif, onOpen }) {
  return (
    <PhoneFrame layer="notify" time={clock.time} light>
      <LockScreen time={clock.time} date={clock.date} notif={notif} onOpen={onOpen} />
    </PhoneFrame>
  );
}

export function CallPhone({ clock, contactId = "soyul", phase, canDecline, ringKey, onAccept, onDecline, subtitle }) {
  const contact = CONTACTS[contactId] ?? CONTACTS.soyul;

  // 거절하면 부재중 알림이 뜬 잠금 화면으로 돌아간다
  const screen = phase === "lock"
    ? (
      <LockScreen
        time={clock.time}
        date={clock.date}
        notif={{ icon: "📞", title: contact.name, text: "부재중 전화", kind: "missed" }}
      />
    )
    : (
      <CallScreen
        contact={contact}
        phase={phase}
        canDecline={canDecline}
        ringKey={ringKey}
        onAccept={onAccept}
        onDecline={onDecline}
        subtitle={subtitle}
      />
    );

  return <PhoneFrame layer="call" time={clock.time} light>{screen}</PhoneFrame>;
}

// photos: 사진첩에 보이는 사진들
// onSendPhoto(id): 소율이 대화방에서 사진을 보낼 수 있을 때만 준다 (카톡·전화 장면 중에는 없음)
// onPick(id) / onCancelPick: 사진 고르기 화면으로 열었을 때
// pending: 대화방별로 지금 답장할 수 있는 메시지 { jiyeon: 메시지, … }, onReply(who, 답장 번호)
// gifted / outfits / wearing / onGift: 「선물하기」 앱 (선물한 옷, 지금 선물할 수 있는 옷, 입고 있는 옷, 선물 보내기)
export function BrowsePhone({
  clock, initial, threads, unread, calls, photos, pending = {}, gifted = [], outfits, wearing = null,
  onReadThread, onReadCalls, onSendPhoto, onPick, onCancelPick, onReply, onGift, onClose,
}) {
  // 어느 앱을 보고 있는지: home | messages | thread:<id> | calls | notes | note | photos | pick | attach
  const [app, setApp] = useState(initial ?? "home");

  const unreadTotal = Object.values(unread).reduce((a, b) => a + b, 0);
  const missed = calls.filter((c) => c.kind === "missed" && !c.seen).length;

  let screen;
  let light = false;

  if (app === "pick") {
    // 소율이의 요청으로 연 사진 고르기: 고르면 바로 그 사진을 보낸다
    screen = <PhotoPicker photos={photos} onSend={onPick} onCancel={onCancelPick} />;
  } else if (app === "attach") {
    screen = (
      <PhotoPicker
        photos={photos}
        title="소율이에게 보내기"
        onSend={(id) => { onSendPhoto(id); setApp("thread:soyul"); }}
        onCancel={() => setApp("thread:soyul")}
      />
    );
  } else if (app === "gift") {
    screen = (
      <GiftApp
        gifted={gifted}
        items={outfits}
        wearing={wearing}
        onGift={onGift ? (id) => { onGift(id); setApp("thread:soyul"); } : undefined}
        onBack={() => setApp("home")}
      />
    );
  } else if (app === "photos") {
    screen = <PhotosApp photos={photos} onBack={() => setApp("home")} />;
  } else if (app === "messages") {
    screen = (
      <MessageList
        threads={threads}
        unread={unread}
        onBack={() => setApp("home")}
        onOpen={(id) => { onReadThread(id); setApp(`thread:${id}`); }}
      />
    );
  } else if (app.startsWith("thread:")) {
    const id = app.slice("thread:".length);
    screen = (
      <Thread
        contactId={id}
        items={threads[id] ?? []}
        onBack={() => setApp("messages")}
        onAttach={id === "soyul" && onSendPhoto ? () => setApp("attach") : undefined}
        replies={onReply ? pending[id]?.replies : undefined}
        onReply={(i) => onReply(id, i)}
      />
    );
  } else if (app === "calls") {
    screen = <CallLog calls={calls} onBack={() => setApp("home")} />;
  } else if (app === "notes") {
    screen = <NotesList onOpen={() => setApp("note")} onBack={() => setApp("home")} />;
  } else if (app === "note") {
    screen = <NoteDetail onBack={() => setApp("notes")} />;
  } else {
    light = true;
    screen = (
      <Home
        date={clock.date}
        unreadTotal={unreadTotal}
        missed={missed}
        onOpen={(key) => { if (key === "calls") onReadCalls(); setApp(key); }}
      />
    );
  }

  return (
    <PhoneFrame
      layer="browse"
      time={clock.time}
      light={light}
      onBackdropClick={app === "pick" ? onCancelPick : onClose}
      onClose={app === "pick" ? onCancelPick : onClose}
    >
      {screen}
    </PhoneFrame>
  );
}
