import { useCallback, useEffect, useState } from "react";
import { initialThreads } from "../lib/chat.js";
import { TIMING } from "../config.js";

// 휴대폰 상태: 메시지 스레드 / 안 읽은 수 / 통화 기록 / 알림 배너 / 폰 열림
// lineKey: 지금 보고 있는 대사 (알림은 그 대사에서만 보이고, 다음 대사로 넘기면 바로 사라진다)
export function usePhone({ lineKey }) {
  const [threads, setThreads] = useState(initialThreads);
  const [unread, setUnread] = useState({});
  const [calls, setCalls] = useState([]);
  const [rawBanner, setBanner] = useState(null);
  const banner = rawBanner && rawBanner.key === lineKey ? rawBanner : null;
  const [isOpen, setIsOpen] = useState(false);
  const [startApp, setStartApp] = useState("home");

  // 메시지 도착: 대화방에 넣고, 안 읽은 수를 올리고, 잠금 화면 알림을 띄운다
  // (대화방을 보고 있는 중에 온 답장이면 unread: false)
  const deliver = useCallback((who, messages, { banner: showBanner = true, unread: countUnread = true } = {}) => {
    if (!messages.length) return;
    setThreads((prev) => ({ ...prev, [who]: [...(prev[who] ?? []), ...messages] }));
    if (countUnread) setUnread((prev) => ({ ...prev, [who]: (prev[who] ?? 0) + messages.length }));
    if (showBanner) setBanner({ who, text: messages[messages.length - 1].text, key: lineKey });
  }, [lineKey]);

  // 알림은 일정 시간 뒤에 사라진다
  useEffect(() => {
    if (!banner) return undefined;
    const timer = setTimeout(() => setBanner(null), TIMING.bannerMs);
    return () => clearTimeout(timer);
  }, [banner]);

  const open = useCallback((app = "home") => {
    setStartApp(app);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => setIsOpen(false), []);

  // 알림을 눌러서: 그 대화를 읽음 처리하고 폰을 연다
  const openBanner = useCallback(() => {
    if (!banner) return;
    setUnread((prev) => ({ ...prev, [banner.who]: 0 }));
    open(`thread:${banner.who}`);
    setBanner(null);
  }, [banner, open]);

  const markThreadRead = useCallback((id) => setUnread((prev) => ({ ...prev, [id]: 0 })), []);
  const markCallsSeen = useCallback(() => setCalls((prev) => prev.map((c) => ({ ...c, seen: true }))), []);
  const addCall = useCallback((kind, who = "soyul") => {
    setCalls((prev) => [...prev, { who, kind, seen: kind === "answered" }]);
  }, []);
  // 내가 보낸 메시지처럼, 안 읽은 수를 올리지 않고 대화방에 넣는다
  const addMessages = useCallback((who, messages) => {
    setThreads((prev) => ({ ...prev, [who]: [...(prev[who] ?? []), ...messages] }));
  }, []);
  const addSoyulMessages = useCallback((messages) => addMessages("soyul", messages), [addMessages]);
  const setSoyulUnread = useCallback((n) => setUnread((prev) => ({ ...prev, soyul: n })), []);

  const hideBanner = useCallback(() => setBanner(null), []);

  const reset = useCallback(() => {
    setThreads(initialThreads());
    setUnread({});
    setCalls([]);
    setBanner(null);
    setIsOpen(false);
  }, []);

  const unreadTotal = Object.values(unread).reduce((a, b) => a + b, 0);

  return {
    threads, unread, unreadTotal, calls, banner, isOpen, startApp,
    open, close, openBanner, hideBanner, reset, deliver,
    markThreadRead, markCallsSeen, addCall, addMessages, addSoyulMessages, setSoyulUnread,
  };
}
