/* Mo Ocean Explorer – AudioManager.
   Every sound is synthesised in the browser (no audio files, so nothing to license or download).
   Sound effects, music and voice each have their own switch.
   To use recorded clips later, replace a function in `sfx` with one that plays a file. */
(function () {
  const OX = window.OX;
  const S = () => OX.Save.data.settings;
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
    /* a single bubble: a quick rising blip */
    bubble() { const f = 380 + Math.random() * 380; tone(f, 0.11, 'sine', 0.09, 0, f * 2.2); },
    bubbles() { for (let i = 0; i < 5; i++) { const f = 320 + Math.random() * 500; tone(f, 0.1, 'sine', 0.07, i * 0.07 + Math.random() * 0.03, f * 2.1); } },
    swim() { noise(500, 0.25, 0.03, 0, 'lowpass', 0.7); },
    /* meeting a creature again */
    hello() { tone(784, 0.12, 'sine', 0.1); tone(988, 0.16, 'sine', 0.1, 0.09); },
    /* a new discovery: a rising harp-like run */
    discover() { [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, 0.45, 'triangle', 0.12, i * 0.08); tone(f * 2, 0.2, 'sine', 0.035, i * 0.08); }); },
    good(k) { const b = Math.min(k || 0, 7); for (let i = 0; i < 3; i++) { const f = pnote(b + i); tone(f, 0.24, 'triangle', 0.13, i * 0.06); tone(f * 2, 0.1, 'sine', 0.04, i * 0.06); } },
    /* not quite: a soft, low "boop", never a buzzer */
    oops() { tone(280, 0.14, 'sine', 0.11, 0, 210); tone(210, 0.16, 'sine', 0.09, 0.1, 180); },
    pick() { tone(420, 0.09, 'triangle', 0.13, 0, 640); },
    drop() { tone(300, 0.08, 'sine', 0.1, 0, 220); },
    open() { noise(400, 0.18, 0.07, 0, 'lowpass'); tone(196, 0.2, 'triangle', 0.1, 0.04, 294); },
    treasure() { [1319, 1568, 2093].forEach((f, i) => tone(f, 0.3, 'triangle', 0.1, i * 0.07)); noise(7000, 0.4, 0.04, 0.1, 'highpass'); },
    sparkle() { [1760, 2093, 2637].forEach((f, i) => tone(f, 0.14, 'sine', 0.06, i * 0.05)); },
    snip() { noise(2600, 0.06, 0.07, 0, 'bandpass', 2); tone(520, 0.08, 'triangle', 0.08, 0.02, 700); },
    star(k) { tone(880 + (k || 0) * 220, 0.28, 'triangle', 0.12); tone(1760 + (k || 0) * 440, 0.2, 'sine', 0.05, 0.03); },
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'triangle', 0.14, i * 0.11)); tone(1568, 0.6, 'sine', 0.08, 0.45); },
    bism() { [392, 523, 659].forEach((f, i) => tone(f, 0.4, 'sine', 0.12, i * 0.09)); },
    hint() { [880, 1100].forEach((f, i) => tone(f, 0.16, 'sine', 0.09, i * 0.1)); },
    unlock() { [659, 784, 988, 1319, 1568].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, i * 0.09)); noise(6000, 0.5, 0.05, 0.2, 'highpass'); },
    place() { tone(520, 0.08, 'triangle', 0.1); tone(390, 0.1, 'sine', 0.08, 0.05); },
    bell() { [[1046, 0], [784, 0.35], [1046, 0.7]].forEach(([f, w]) => { tone(f, 1.6, 'sine', 0.16, w); tone(f * 2.01, 0.8, 'sine', 0.04, w); }); },
  };

  /* Background music: an original, slow tune written for Mo Ocean Explorer and played by the game
     itself. 72 bpm, F – Dm – Bb – C, soft bell melody over a warm pad, like drifting with the current. */
  const MUS = { bpm: 72, on: false, t0: 0, step: 0, timer: 0, gain: null };
  const MN = (n) => 440 * Math.pow(2, (n - 69) / 12);
  const MEL = [
    77, 0, 0, 81, 0, 0, 84, 0,   0, 0, 81, 0, 79, 0, 0, 0,
    74, 0, 0, 77, 0, 0, 81, 0,   0, 0, 79, 0, 77, 0, 0, 0,
    74, 0, 0, 77, 0, 0, 82, 0,   0, 0, 81, 0, 77, 0, 0, 0,
    76, 0, 0, 79, 0, 0, 84, 0,   0, 0, 82, 0, 79, 0, 0, 0];
  const MCH = [[41, [57, 60, 65]], [38, [57, 62, 65]], [46, [58, 62, 65]], [48, [55, 60, 64]]];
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
    const e = 60 / MUS.bpm / 2;
    if (MUS.t0 < AC.currentTime) MUS.t0 = AC.currentTime + 0.05;
    while (MUS.t0 < AC.currentTime + 0.35) {
      const s = MUS.step % 64, tt = MUS.t0, bar = Math.floor(s / 8), beat = s % 8;
      if (MEL[s]) mMarimba(MEL[s], tt);
      const [bass, ch] = MCH[Math.floor(bar / 2) % 4];
      if (beat === 0 || beat === 4) mOsc(MN(beat === 4 ? bass + 7 : bass), tt, 0.3, 0.1, 'triangle');
      if (beat === 0 && bar % 2 === 0) mPad(ch, tt, e * 16);
      if (beat === 6) mHit(tt, 5000, 0.006, 0.3);
      MUS.t0 += e; MUS.step++;
    }
  }
  const quiet = () => document.hidden || window.praying;
  const musVol = () => (OX.scene === 'explore' || OX.scene === 'puzzle' ? 0.14 : 0.22);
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
    g.cancelScheduledValues(AC.currentTime); g.setValueAtTime(Math.max(0.0001, g.value), AC.currentTime); g.exponentialRampToValueAtTime(musVol(), AC.currentTime + 0.6);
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
      const u = new SpeechSynthesisUtterance(text), L = OX.i18n.lang === 'id' ? 'id' : 'en';
      u.lang = L === 'id' ? 'id-ID' : 'en-US';
      const v = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(L)); if (v) u.voice = v;
      u.rate = 0.95; u.pitch = 1.2; speechSynthesis.speak(u);
    } catch (e) {}
  }
  const hush = () => { try { speechSynthesis.cancel(); } catch (e) {} };

  OX.Audio = { sfx, tone, say, hush, musicOn, musicOff, musicLevel };
})();
