/* Journey to Jannah – AudioManager.
   Every sound is synthesised in the browser (no audio files, so nothing to license or download).
   Sound effects, music and voice each have their own switch.
   To use recorded clips later, replace a function in `sfx` with one that plays a file. */
(function () {
  const MJ = window.MJ;
  const S = () => MJ.Save.data.settings;
  let AC = null, noiseBuf = null;

  function ac() {
    if (!AC) {
      try {
        AC = new (window.AudioContext || window.webkitAudioContext)();
        const n = AC.sampleRate; noiseBuf = AC.createBuffer(1, n, n);
        const d = noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      } catch (e) { AC = null; }
    }
    if (AC && AC.state === 'suspended') { try { AC.resume(); } catch (e) {} }
    return AC;
  }
  function tone(f, dur, type, vol, when, slide) {
    const a = ac(); if (!a || !S().sound) return;
    const t0 = a.currentTime + (when || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol || 0.15, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g).connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function noise(freq, dur, vol, when, type, q) {
    const a = ac(); if (!a || !S().sound) return;
    const t0 = a.currentTime + (when || 0), s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noiseBuf; f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q || 1.2;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.005);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    s.connect(f).connect(g).connect(a.destination); s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.05);
  }
  const PENT = [0, 2, 4, 7, 9];
  const pnote = (i) => 440 * Math.pow(2, (72 + PENT[i % 5] + 12 * Math.floor(i / 5) - 69) / 12);

  const sfx = {
    tap() { tone(660, 0.08, 'triangle', 0.12); },
    jump() { tone(330, 0.16, 'sine', 0.11, 0, 620); },
    djump() { tone(440, 0.14, 'sine', 0.1, 0, 880); tone(880, 0.1, 'triangle', 0.04, 0.05); },
    land() { noise(260, 0.07, 0.05, 0, 'lowpass', 0.7); },
    boing() { tone(220, 0.3, 'sine', 0.13, 0, 760); tone(440, 0.2, 'triangle', 0.05, 0.04, 1100); },
    bump() { tone(300, 0.12, 'sine', 0.1, 0, 200); tone(520, 0.1, 'triangle', 0.06, 0.08); },
    dash() { noise(1800, 0.2, 0.06, 0, 'bandpass', 0.8); tone(520, 0.18, 'triangle', 0.08, 0, 1040); },
    smash() { noise(900, 0.22, 0.1, 0, 'lowpass', 0.8); [784, 988, 1319].forEach((f, i) => tone(f, 0.16, 'triangle', 0.08, 0.04 + i * 0.04)); },
    moon() { [659, 880, 1175, 1568].forEach((f, i) => { tone(f, 0.7, 'sine', 0.08, i * 0.09); tone(f * 2, 0.4, 'sine', 0.02, i * 0.09); }); },
    glide() { noise(900, 0.3, 0.02, 0, 'bandpass', 0.6); },
    token(k) { const f = pnote(Math.min(k || 0, 9)); tone(f, 0.16, 'triangle', 0.11); tone(f * 2, 0.22, 'sine', 0.05, 0.04); },
    /* the rainbow shield is running out (a tick that climbs as time gets short), then it is gone (a soft slide down) */
    shieldTick(k) { tone(880 + k * 180, 0.09, 'square', 0.09); tone(1760 + k * 360, 0.06, 'sine', 0.05, 0.02); },
    shieldEnd() { [988, 784, 659, 523, 392].forEach((f, i) => tone(f, 0.16, 'triangle', 0.13, i * 0.07)); noise(900, 0.35, 0.05, 0.05, 'lowpass'); },
    star() { [988, 1319, 1976].forEach((f, i) => tone(f, 0.3, 'triangle', 0.11, i * 0.07)); },
    cres() { [880, 1109, 1661].forEach((f, i) => tone(f, 0.45, 'sine', 0.11, i * 0.08)); },
    fruit() { tone(520, 0.1, 'triangle', 0.12, 0, 700); tone(784, 0.14, 'sine', 0.07, 0.07); },
    sw() { tone(587, 0.09, 'triangle', 0.1); tone(880, 0.12, 'triangle', 0.1, 0.07); },
    plate() { tone(392, 0.2, 'triangle', 0.12); tone(587, 0.3, 'sine', 0.08, 0.06); },
    gate() { noise(300, 0.7, 0.07, 0, 'lowpass', 0.6); [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, 'triangle', 0.11, 0.1 + i * 0.1)); },
    check() { [523, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, i * 0.08)); },
    deed() { [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, 0.45, 'triangle', 0.12, i * 0.08); tone(f * 2, 0.2, 'sine', 0.035, i * 0.08); }); },
    hello() { tone(784, 0.12, 'sine', 0.1); tone(988, 0.16, 'sine', 0.1, 0.09); },
    oops() { tone(280, 0.14, 'sine', 0.11, 0, 210); tone(210, 0.16, 'sine', 0.09, 0.1, 180); },
    bubble() { const f = 380 + Math.random() * 380; tone(f, 0.11, 'sine', 0.09, 0, f * 2.2); },
    pop() { tone(900, 0.07, 'sine', 0.1, 0, 300); },
    grow() { [392, 494, 587, 784].forEach((f, i) => tone(f, 0.5, 'sine', 0.1, i * 0.12)); noise(5000, 0.5, 0.03, 0.2, 'highpass'); },
    sparkle() { [1760, 2093, 2637].forEach((f, i) => tone(f, 0.14, 'sine', 0.06, i * 0.05)); },
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'triangle', 0.14, i * 0.11)); tone(1568, 0.6, 'sine', 0.08, 0.45); },
    bism() { [392, 523, 659].forEach((f, i) => tone(f, 0.4, 'sine', 0.12, i * 0.09)); },
    hint() { [880, 1100].forEach((f, i) => tone(f, 0.16, 'sine', 0.09, i * 0.1)); },
    unlock() { [659, 784, 988, 1319, 1568].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, i * 0.09)); noise(6000, 0.5, 0.05, 0.2, 'highpass'); },
    place() { tone(520, 0.08, 'triangle', 0.1); tone(390, 0.1, 'sine', 0.08, 0.05); },
    bell() { [[1046, 0], [784, 0.35], [1046, 0.7]].forEach(([f, w]) => { tone(f, 1.6, 'sine', 0.16, w); tone(f * 2.01, 0.8, 'sine', 0.04, w); }); },
  };

  /* Background music: an original, gentle walking tune written for this game and played by the
     game itself. 92 bpm, C – Am – F – G, soft bell melody over a warm pad. No recorded audio. */
  const MUS = { bpm: 92, on: false, t0: 0, step: 0, timer: 0, gain: null };
  const MN = (n) => 440 * Math.pow(2, (n - 69) / 12);
  const MEL = [
    72, 0, 76, 0, 79, 0, 76, 0,   84, 0, 0, 79, 0, 0, 76, 0,
    69, 0, 72, 0, 76, 0, 72, 0,   81, 0, 0, 76, 0, 0, 72, 0,
    65, 0, 69, 0, 72, 0, 69, 0,   77, 0, 0, 72, 0, 0, 69, 0,
    67, 0, 71, 0, 74, 0, 71, 0,   79, 0, 0, 74, 76, 0, 74, 0];
  const MCH = [[48, [60, 64, 67]], [45, [57, 60, 64]], [41, [57, 60, 65]], [43, [55, 59, 62]]];
  /* "Rainbow Rush": the tune that plays while the rainbow shield lasts. E major, 176 bpm, E – B – C#m – A. */
  const RMEL = [
    76, 0, 76, 80, 83, 0, 80, 76,   75, 0, 75, 78, 83, 0, 78, 75,
    73, 0, 73, 76, 80, 0, 76, 73,   73, 76, 81, 0, 80, 0, 78, 0,
    83, 0, 80, 83, 88, 0, 83, 80,   87, 0, 83, 87, 90, 0, 87, 83,
    85, 0, 80, 85, 88, 0, 85, 80,   81, 85, 88, 0, 87, 83, 78, 75];
  const RUSH_VOL = 0.6;          // how loud the rush tune is (the walking tune plays at 0.12 during a level)
  const RCH = [[40, [64, 68, 71]], [35, [63, 66, 71]], [37, [64, 68, 73]], [33, [64, 69, 73]]];
  function mOsc(f, t, d, v, type) {
    const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(MUS.gain); o.start(t); o.stop(t + d + 0.05);
  }
  function mMarimba(n, t) { const f = MN(n); mOsc(f, t, 1.1, 0.1, 'sine'); mOsc(f * 2, t, 0.5, 0.02, 'sine'); }
  function mPad(ns, t, d) {
    ns.forEach((n) => {
      const o = AC.createOscillator(), g = AC.createGain(), lp = AC.createBiquadFilter();
      o.type = 'triangle'; o.frequency.value = MN(n); lp.type = 'lowpass'; lp.frequency.value = 1000;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.014, t + 0.25);
      g.gain.setValueAtTime(0.014, t + d - 0.3); g.gain.linearRampToValueAtTime(0.0001, t + d);
      o.connect(lp); lp.connect(g); g.connect(MUS.gain); o.start(t); o.stop(t + d + 0.05);
    });
  }
  function mHit(t, freq, v, d) {
    const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = freq;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f); f.connect(g); g.connect(MUS.gain); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.02);
  }
  function schedule() {
    if (!AC || AC.state !== 'running' || !MUS.on) return;
    const e = 60 / (MUS.rush ? 176 : MUS.bpm) / 2;
    if (MUS.t0 < AC.currentTime) MUS.t0 = AC.currentTime + 0.05;
    while (MUS.t0 < AC.currentTime + 0.35) {
      const s = MUS.step % 64, tt = MUS.t0, bar = Math.floor(s / 8), beat = s % 8;
      if (MUS.rush) {                                   // the rainbow-shield tune: its own fast melody in a new key, with drums
        const [rb, rc] = RCH[bar % 4];
        if (RMEL[s]) { const n = MN(RMEL[s]); mOsc(n, tt, 0.2, 0.075, 'square'); mOsc(n * 2, tt, 0.12, 0.02, 'triangle'); }
        mOsc(MN(rb + (beat % 2 ? 12 : 0)), tt, 0.13, 0.16, 'sawtooth');                  // bouncing bass on every step
        if (beat === 2 || beat === 6) rc.forEach((c2) => mOsc(MN(c2), tt, 0.1, 0.022, 'square'));   // chord stabs off the beat
        if (beat % 4 === 0) { mOsc(120, tt, 0.05, 0.3, 'sine'); mOsc(60, tt + 0.03, 0.12, 0.28, 'sine'); }   // kick
        if (beat === 2 || beat === 6) mHit(tt, 1500, 0.06, 0.14);                      // snare
        mHit(tt, 8000, beat % 2 ? 0.01 : 0.018, 0.04);                                  // hi-hat
        MUS.t0 += e; MUS.step++; continue;
      }
      if (MEL[s]) mMarimba(MEL[s], tt);
      const [bass, ch] = MCH[Math.floor(bar / 2) % 4];
      if (beat === 0 || beat === 4) mOsc(MN(beat === 4 ? bass + 7 : bass), tt, 0.3, 0.1, 'triangle');
      if (beat === 0 && bar % 2 === 0) mPad(ch, tt, e * 16);
      if (beat === 6) mHit(tt, 5000, 0.006, 0.3);
      MUS.t0 += e; MUS.step++;
    }
  }
  const quiet = () => document.hidden || window.praying;
  const musVol = () => (MJ.scene === 'play' ? 0.12 : 0.2);
  function musicOn() {
    const a = ac(); if (!a || !S().music || MUS.on || quiet()) return;
    MUS.on = true; MUS.gain = a.createGain();
    MUS.gain.gain.setValueAtTime(0.0001, a.currentTime); MUS.gain.gain.exponentialRampToValueAtTime(musVol(), a.currentTime + 1.2);
    MUS.gain.connect(a.destination); MUS.t0 = a.currentTime + 0.1; MUS.step = 0; schedule(); MUS.timer = setInterval(schedule, 90);
  }
  function musicOff() {
    if (!MUS.on) return; MUS.on = false; clearInterval(MUS.timer); const g = MUS.gain;
    try { g.gain.cancelScheduledValues(AC.currentTime); g.gain.setValueAtTime(g.gain.value, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + 0.5); } catch (e) {}
    setTimeout(() => { try { g.disconnect(); } catch (e) {} }, 700);
  }
  function musicLevel() {
    if (!MUS.on || !MUS.gain) return; const g = MUS.gain.gain;
    g.cancelScheduledValues(AC.currentTime); g.setValueAtTime(Math.max(0.0001, g.value), AC.currentTime); g.exponentialRampToValueAtTime(MUS.rush ? RUSH_VOL : musVol(), AC.currentTime + 0.6);
  }
  /* Browsers only allow sound after a touch, so wake the audio on the first one. */
  ['pointerdown', 'touchend', 'keydown'].forEach((ev) => document.addEventListener(ev, () => {
    const a = ac(); if (!a) return; const p = a.resume && a.resume();
    if (p && p.then) p.then(musicOn).catch(() => {}); musicOn();
  }, true));
  document.addEventListener('visibilitychange', () => { if (document.hidden) musicOff(); else if (S().music) setTimeout(musicOn, 300); });
  setInterval(() => {
    if (!AC || !S().music || quiet()) return;
    if (AC.state !== 'running') { try { AC.resume(); } catch (e) {} }
    if (!MUS.on && AC.state === 'running') musicOn();
  }, 1500);

  /* Voice: the device's own text-to-speech reads short instructions and cheers aloud,
     so children who cannot read yet still know what to do. */
  const TTS = 'speechSynthesis' in window; let voices = [];
  const loadVoices = () => { try { voices = speechSynthesis.getVoices() || []; } catch (e) {} };
  if (TTS) { loadVoices(); try { speechSynthesis.addEventListener('voiceschanged', loadVoices); } catch (e) {} }
  function say(text, force) {
    if (!TTS || !S().voice || !text || (window.praying && !force)) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text), L = MJ.i18n.lang === 'id' ? 'id' : 'en';
      u.lang = L === 'id' ? 'id-ID' : 'en-US';
      const v = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(L)); if (v) u.voice = v;
      u.rate = 0.95; u.pitch = 1.2; speechSynthesis.speak(u);
    } catch (e) {}
  }
  const hush = () => { try { speechSynthesis.cancel(); } catch (e) {} };

  /* switch the hurry-up tune on or off (while the rainbow shield lasts) */
  function rush(on) {
    on = !!on; if (MUS.rush === on) return; MUS.rush = on; MUS.step = 0; if (!AC) return;
    if (on && MUS.on) { [64, 68, 71, 76, 80, 83, 88].forEach((n, i) => mOsc(MN(n), AC.currentTime + i * 0.035, 0.18, 0.07, 'square')); MUS.t0 = AC.currentTime + 0.3; }   // a quick run up, then the tune
    else MUS.t0 = AC.currentTime + 0.06;
    if (MUS.gain) { const g = MUS.gain.gain; g.cancelScheduledValues(AC.currentTime); g.setValueAtTime(Math.max(0.0001, g.value), AC.currentTime); g.linearRampToValueAtTime(on ? RUSH_VOL : musVol(), AC.currentTime + 0.25); }
  }
  MJ.Audio = { sfx, tone, say, hush, musicOn, musicOff, musicLevel, rush };
})();
