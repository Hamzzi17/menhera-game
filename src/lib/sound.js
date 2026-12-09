// 배경음악과 버튼 효과음 (Web Audio API 로 직접 합성한다 — 음원 파일 없음)
//
// 브라우저는 사용자가 한 번 눌러 주기 전에는 소리를 못 내게 막는다.
// 그래서 첫 클릭 때 오디오를 깨우고, 그때부터 배경음악을 튼다.

const KEY = "menhera.sound"; // "off" 이면 음소거

const BGM_VOLUME = 0.11;
const SFX_VOLUME = 0.16;
const BEAT = 60 / 70; // 70 BPM, 한 박자 길이(초)
const BAR = BEAT * 4;

// 잔잔한 4마디 진행 (Fmaj7 - Em7 - Dm7 - Cmaj7), 미디 노트 번호
const CHORDS = [
  { root: 41, notes: [57, 60, 64, 69] },
  { root: 40, notes: [55, 59, 62, 67] },
  { root: 38, notes: [53, 57, 60, 65] },
  { root: 36, notes: [55, 59, 64, 67] },
];
// 오르골 멜로디에 쓰는 음 (C 장조 펜타토닉)
const BELL = [72, 74, 76, 79, 81, 84];

const midiHz = (m) => 440 * 2 ** ((m - 69) / 12);

let ctx = null;
let master, bgmBus, sfxBus;
let enabled = readEnabled();
let dark = false;
let timer = null;
let nextBar = 0;
let barIndex = 0;
let lastBell = 2;
const listeners = new Set();

function readEnabled() {
  try { return localStorage.getItem(KEY) !== "off"; } catch { return true; }
}

function ensureContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;

  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = enabled ? 1 : 0;
  master.connect(ctx.destination);

  // 배경음악은 고음을 깎아서 멀리서 들리는 듯 부드럽게
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.frequency.value = dark ? 600 : 2200;
  lowpass.connect(master);
  bgmBus = ctx.createGain();
  bgmBus.gain.value = dark ? BGM_VOLUME * 0.15 : BGM_VOLUME;
  bgmBus.connect(lowpass);
  bgmBus.filter = lowpass;

  sfxBus = ctx.createGain();
  sfxBus.gain.value = SFX_VOLUME;
  sfxBus.connect(master);
  return ctx;
}

// ---------- 배경음악 ----------

function tone(freq, start, dur, { type = "sine", peak = 0.2, attack = 0.02, bus = bgmBus, detune = 0 } = {}) {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  osc.detune.value = detune;
  env.gain.setValueAtTime(0, start);
  env.gain.linearRampToValueAtTime(peak, start + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(env).connect(bus);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

function pad(freq, start, dur) {
  // 살짝 어긋난 두 음을 겹쳐 따뜻한 패드 소리를 만든다
  for (const detune of [-6, 6]) {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = freq;
    osc.detune.value = detune;
    env.gain.setValueAtTime(0, start);
    env.gain.linearRampToValueAtTime(0.06, start + 1.4);
    env.gain.setValueAtTime(0.06, start + dur - 1.2);
    env.gain.linearRampToValueAtTime(0, start + dur + 0.6);
    osc.connect(env).connect(bgmBus);
    osc.start(start);
    osc.stop(start + dur + 0.7);
  }
}

function scheduleBar(start) {
  // 코드 하나가 두 마디 동안 이어진다
  const chord = CHORDS[Math.floor(barIndex / 2) % CHORDS.length];

  if (barIndex % 2 === 0) {
    for (const n of chord.notes) pad(midiHz(n), start, BAR * 2);
    tone(midiHz(chord.root), start, BAR * 2, { peak: 0.22, attack: 0.3 });
  }

  // 오르골: 8분음표 자리마다 가끔, 바로 옆 음으로 이어지게
  for (let i = 0; i < 8; i += 1) {
    const chance = i % 2 === 0 ? 0.45 : 0.18;
    if (Math.random() > chance) continue;
    const step = Math.floor(Math.random() * 3) - 1;
    lastBell = Math.min(BELL.length - 1, Math.max(0, lastBell + step));
    const t = start + i * (BEAT / 2) + Math.random() * 0.02;
    const f = midiHz(BELL[lastBell]);
    tone(f, t, 1.6, { peak: 0.13, attack: 0.005 });
    tone(f * 2, t, 0.6, { peak: 0.03, attack: 0.005 }); // 맑게 울리는 배음
  }

  barIndex += 1;
}

function tick() {
  // 1.5초 앞까지 미리 예약해 둔다
  while (nextBar < ctx.currentTime + 1.5) {
    scheduleBar(nextBar);
    nextBar += BAR;
  }
}

function startBgm() {
  if (!ctx || timer) return;
  nextBar = ctx.currentTime + 0.1;
  barIndex = 0;
  tick();
  timer = setInterval(tick, 300);
}

function stopBgm() {
  clearInterval(timer);
  timer = null;
}

// ---------- 효과음: 뾱 ----------

export function playPop(pitch = 1) {
  if (!enabled || !ctx || ctx.state !== "running") return;
  const t = ctx.currentTime;
  const base = (520 + Math.random() * 80) * pitch;

  // 아래에서 위로 휙 올라가는 짧은 사인파 = "뾱"
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(base, t);
  osc.frequency.exponentialRampToValueAtTime(base * 2.4, t + 0.06);
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(0.9, t + 0.008);
  env.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
  osc.connect(env).connect(sfxBus);
  osc.start(t);
  osc.stop(t + 0.15);
}

// ---------- 바깥에서 쓰는 함수 ----------

function wake() {
  if (!enabled) return;
  if (!ensureContext()) return;
  if (ctx.state === "suspended") ctx.resume();
  startBgm();
}

export function isSoundOn() {
  return enabled;
}

export function setSoundOn(on) {
  enabled = on;
  try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* 저장 못 해도 괜찮다 */ }
  if (on) {
    wake();
    master?.gain.setTargetAtTime(1, ctx.currentTime, 0.1);
  } else if (ctx) {
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
    stopBgm();
  }
  listeners.forEach((fn) => fn(on));
}

export function onSoundChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// 어두운 장면(감금 등)에서는 배경음악을 거의 안 들리게 낮춘다
export function setDarkMood(on) {
  if (dark === on) return;
  dark = on;
  if (!ctx) return;
  bgmBus.gain.setTargetAtTime(on ? BGM_VOLUME * 0.15 : BGM_VOLUME, ctx.currentTime, 0.8);
  bgmBus.filter.frequency.setTargetAtTime(on ? 600 : 2200, ctx.currentTime, 0.8);
}

let installed = false;

// 앱 시작 때 한 번: 첫 클릭에 오디오를 깨우고, 버튼을 누를 때마다 뾱
export function installSound() {
  if (installed || typeof window === "undefined") return;
  installed = true;

  document.addEventListener("click", (e) => {
    wake();
    const btn = e.target.closest?.("button, [role='button'], label.ai-toggle");
    if (btn && !btn.disabled) playPop(btn.classList.contains("choice") ? 1.15 : 1);
  }, true);

  // 다른 탭으로 가면 멈추고, 돌아오면 다시
  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend();
    else if (enabled) ctx.resume();
  });
}
