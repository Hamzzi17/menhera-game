// 플레이 기록 저장 (브라우저 localStorage)

const KEY = "menheragame:v1";

// titles: 플레이 방식으로 받은 특별 칭호 { 이름: 처음 받은 때 } (data/titles.js 의 SPECIAL_TITLES)
const EMPTY = { plays: [], endings: {}, outfits: {}, titles: {}, settings: { aiMode: false } };

export function loadRecords() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(EMPTY);
    const data = JSON.parse(raw);
    return {
      plays: Array.isArray(data.plays) ? data.plays : [],
      endings: data.endings && typeof data.endings === "object" ? data.endings : {},
      outfits: data.outfits && typeof data.outfits === "object" ? data.outfits : {},
      titles: data.titles && typeof data.titles === "object" ? data.titles : {},
      settings: { ...EMPTY.settings, ...(data.settings || {}) },
    };
  } catch {
    return structuredClone(EMPTY);
  }
}

function save(records) {
  try {
    localStorage.setItem(KEY, JSON.stringify(records));
  } catch {
    // 저장 공간이 없거나 막혀 있으면 기록만 포기하고 게임은 계속한다.
  }
}

export function recordPlay(records, { endingId, stats, choices, titles = [] }) {
  const now = new Date().toISOString();
  const prev = records.endings[endingId];
  const next = {
    ...records,
    plays: [{ endingId, stats, choices, at: now }, ...records.plays].slice(0, 50),
    titles: { ...records.titles, ...Object.fromEntries(titles.map((t) => [t, now])) },
    endings: {
      ...records.endings,
      [endingId]: {
        count: (prev?.count ?? 0) + 1,
        firstAt: prev?.firstAt ?? now,
        lastAt: now,
      },
    },
  };
  save(next);
  return { records: next, isNew: !prev };
}

// 소율이의 옷장: 한 번이라도 선물한 옷 (처음 선물한 때)
export function recordOutfit(records, id) {
  if (records.outfits?.[id]) return records;
  const next = { ...records, outfits: { ...records.outfits, [id]: { firstAt: new Date().toISOString() } } };
  save(next);
  return next;
}

export function saveSettings(records, settings) {
  const next = { ...records, settings: { ...records.settings, ...settings } };
  save(next);
  return next;
}

export function resetRecords(records) {
  const next = { ...structuredClone(EMPTY), settings: records.settings };
  save(next);
  return next;
}
