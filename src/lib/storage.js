// 플레이 기록 저장 (브라우저 localStorage)

const KEY = "menheragame:v1";

const EMPTY = { plays: [], endings: {}, settings: { aiMode: false } };

export function loadRecords() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(EMPTY);
    const data = JSON.parse(raw);
    return {
      plays: Array.isArray(data.plays) ? data.plays : [],
      endings: data.endings && typeof data.endings === "object" ? data.endings : {},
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

export function recordPlay(records, { endingId, stats, choices }) {
  const now = new Date().toISOString();
  const prev = records.endings[endingId];
  const next = {
    ...records,
    plays: [{ endingId, stats, choices, at: now }, ...records.plays].slice(0, 50),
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
