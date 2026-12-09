import { useCallback, useEffect, useState } from "react";
import { initialThreads } from "../lib/chat.js";
import { TIMING } from "../config.js";

// 휴대폰 상태: 메시지 스레드 / 안 읽은 수 / 통화 기록 / 알림 배너 / 폰 열림
export function usePhone({ notify, active, lineIndex, clock, eventKey }) {
  const [threads, setThreads] = useState(initialThreads);
  const [unread, setUnread] = useState({});
  const [calls, setCalls] = useState([]);
  const [rawBanner, setBanner] = useState(null);
  // 다음 대사로 넘기면 알림은 바로 사라진다 (대사를 가리지 않도록)
  const banner = rawBanner && notify && lineIndex === notify.at ? rawBanner : null;
  const [isOpen, setIsOpen] = useState(false);
  const [startApp, setStartApp] = useState("home");

  // 일반 장면에서 도착하는 알림 (예: 영화관에서 울린 문자)
  // 특정 대사에 도착했을 때 한 번 일어나는 일이라 effect 에서 상태를 바꾼다
  useEffect(() => {
    if (!notify || active || lineIndex !== notify.at) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setThreads((prev) => ({
      ...prev,
      [notify.who]: [
        ...(prev[notify.who] ?? []),
        { who: notify.who, text: notify.text, time: clock.time, date: clock.date },
      ],
    }));
    setUnread((prev) => ({ ...prev, [notify.who]: (prev[notify.who] ?? 0) + 1 }));
    setBanner({ who: notify.who, text: notify.text });
  }, [notify, active, lineIndex, clock.time, clock.date, eventKey]);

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
  const addCall = useCallback((kind) => {
    setCalls((prev) => [...prev, { who: "soyul", kind, seen: kind === "answered" }]);
  }, []);
  const addSoyulMessages = useCallback((messages) => {
    setThreads((prev) => ({ ...prev, soyul: [...prev.soyul, ...messages] }));
  }, []);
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
    open, close, openBanner, hideBanner, reset,
    markThreadRead, markCallsSeen, addCall, addSoyulMessages, setSoyulUnread,
  };
}
