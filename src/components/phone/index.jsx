import { useState } from "react";
import { CONTACTS } from "../../data/contacts.js";
import PhoneFrame from "./PhoneFrame";
import Thread from "./Thread";
import LockScreen from "./LockScreen";
import Home from "./Home";
import CallScreen from "./CallScreen";
import { MessageList, CallLog } from "./Lists";
import { NotesList, NoteDetail } from "./Notes";

// 게임에서 쓰는 네 가지 폰. 모두 같은 틀(PhoneFrame) 위에 서로 다른 화면을 올린다.
//
//   ChatPhone    채팅 사건: 메시지 스레드가 열려 있고 대화가 말풍선으로 도착한다
//   CallPhone    전화 사건: 수신 화면 → 통화 화면(자막). 거절하면 잠금 화면으로 돌아간다
//   NotifyPhone  일반 장면에서 알림이 오면 잠금 화면 위에 알림이 뜬다
//   BrowsePhone  플레이어가 직접 연 폰: 홈 → 메시지 / 전화 / 메모

export function ChatPhone({ clock, items, freshIndex, onTap }) {
  return (
    <PhoneFrame layer="chat" time={clock.time}>
      <Thread contactId="soyul" items={items} freshIndex={freshIndex} date={clock.date} onTap={onTap} />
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

export function CallPhone({ clock, phase, canDecline, ringKey, onAccept, onDecline, subtitle }) {
  const contact = CONTACTS.soyul;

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

export function BrowsePhone({ clock, initial, threads, unread, calls, onReadThread, onReadCalls, onClose }) {
  // 어느 앱을 보고 있는지: home | messages | thread:<id> | calls | notes | note
  const [app, setApp] = useState(initial ?? "home");

  const unreadTotal = Object.values(unread).reduce((a, b) => a + b, 0);
  const missed = calls.filter((c) => c.kind === "missed" && !c.seen).length;

  let screen;
  let light = false;

  if (app === "messages") {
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
    screen = <Thread contactId={id} items={threads[id] ?? []} onBack={() => setApp("messages")} />;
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
    <PhoneFrame layer="browse" time={clock.time} light={light} onBackdropClick={onClose} onClose={onClose}>
      {screen}
    </PhoneFrame>
  );
}
