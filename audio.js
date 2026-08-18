/* =========================================================
   audio.js — synthesized "cha-ching" via Web Audio API.
   No audio files needed; everything is generated at runtime.
   Exposes: window.OKOAudio.chaChing() and .setEnabled(bool)
   ========================================================= */
(function () {
  let ctx = null;
  let enabled = true;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    }
    // Browsers suspend audio until a user gesture; resume on demand.
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  // A short bell-like "ding" — one FM-ish tone with quick decay.
  function ding(freq, startAt, gainPeak, dur) {
    const c = ctx;
    const osc = c.createOscillator();
    const mod = c.createOscillator();
    const modGain = c.createGain();
    const gain = c.createGain();

    osc.type = "triangle";
    osc.frequency.value = freq;

    // slight metallic shimmer
    mod.type = "sine";
    mod.frequency.value = freq * 2.01;
    modGain.gain.value = freq * 0.6;
    mod.connect(modGain).connect(osc.frequency);

    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(gainPeak, startAt + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);

    osc.connect(gain).connect(c.destination);
    osc.start(startAt);
    mod.start(startAt);
    osc.stop(startAt + dur + 0.02);
    mod.stop(startAt + dur + 0.02);
  }

  // Two quick bright dings = the classic cash-register "cha-ching".
  function chaChing() {
    if (!enabled) return;
    const c = ensureCtx();
    const t = c.currentTime;
    ding(1318.5, t, 0.25, 0.18);        // E6
    ding(1760.0, t + 0.09, 0.28, 0.4);  // A6 (higher, longer tail)
  }

  // A pitch-sliding tone, e.g. an engine blip or a rising shimmer.
  function slide(freqStart, freqEnd, startAt, dur, gainPeak, type) {
    const c = ctx;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || "sawtooth";
    osc.frequency.setValueAtTime(freqStart, startAt);
    osc.frequency.exponentialRampToValueAtTime(Math.max(freqEnd, 1), startAt + dur);
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(gainPeak, startAt + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);
    osc.connect(gain).connect(c.destination);
    osc.start(startAt);
    osc.stop(startAt + dur + 0.02);
  }

  // A short percussive hit — a clink or a thump.
  function thud(freq, startAt, gainPeak, dur) {
    const c = ctx;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = "square";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainPeak, startAt);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);
    osc.connect(gain).connect(c.destination);
    osc.start(startAt);
    osc.stop(startAt + dur + 0.02);
  }

  // One distinct little sound per bill category — picked to match the vibe
  // of the icon (doorbell for rent, engine blip for the car, etc).
  const BILL_SOUNDS = {
    rent(t) { ding(783.99, t, 0.22, 0.22); ding(523.25, t + 0.14, 0.24, 0.32); },       // G5 -> C5 doorbell
    car(t) { slide(320, 90, t, 0.22, 0.3, "sawtooth"); },                                // revving blip
    insurance(t) { thud(180, t, 0.3, 0.12); ding(1975.5, t + 0.05, 0.16, 0.16); },       // shield thunk + tick
    phone(t) { ding(1567.98, t, 0.22, 0.1); ding(1567.98, t + 0.13, 0.24, 0.14); },      // bright ping-ping
    icloud(t) { slide(600, 1500, t, 0.35, 0.18, "sine"); },                              // airy upward shimmer
    spotify(t) { ding(523.25, t, 0.2, 0.1); ding(659.25, t + 0.09, 0.2, 0.1); ding(783.99, t + 0.18, 0.26, 0.24); }, // C-E-G riff
    chatgpt(t) { ding(880, t, 0.18, 0.09); ding(660, t + 0.08, 0.22, 0.16); },           // soft digital blip
    claude(t) { ding(440, t, 0.22, 0.55); },                                             // one warm sustained tone
    internet(t) { ding(1200, t, 0.16, 0.06); ding(900, t + 0.07, 0.16, 0.06); ding(1400, t + 0.14, 0.2, 0.12); }, // modem-ish connect blip
    gym(t) { thud(140, t, 0.32, 0.15); thud(90, t + 0.08, 0.24, 0.22); },                // weight-drop clank
  };

  function playBillSound(category) {
    if (!enabled) return;
    const c = ensureCtx();
    const t = c.currentTime;
    const fn = BILL_SOUNDS[category];
    if (fn) fn(t);
    else chaChing();
  }

  window.OKOAudio = {
    chaChing,
    playBillSound,
    setEnabled(v) { enabled = !!v; },
    isEnabled() { return enabled; },
  };
})();
