'use strict';
/* 全部使用 WebAudio 即時合成，不需要外部音檔 */
const Snd = (() => {
  let ac = null, master = null, muted = false, cur = '', wanted = '';
  let nodes = [], timers = [];

  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return true; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = muted ? 0 : 0.6; master.connect(ac.destination);
    } catch (e) { return false; }
    if (wanted) { cur = ''; mood(wanted); }
    return true;
  }
  const ok = () => ac && !muted;
  function noise(d) {
    const len = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, len, ac.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < len; i++) a[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(); s.buffer = b; return s;
  }
  function env(g, t, a, peak, d) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  function tone(freq, dur, type = 'sine', vol = 0.2, when = 0, dest) {
    if (!ok()) return;
    const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    env(g, t, 0.01, vol, dur); o.connect(g).connect(dest || master);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function burst(dur, type, freq, vol, q = 1) {
    if (!ok()) return;
    const t = ac.currentTime, n = noise(dur), f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    env(g, t, 0.005, vol, dur); n.connect(f).connect(g).connect(master); n.start(t);
  }

  function blip() { init(); tone(880, 0.06, 'square', 0.04); }
  function shot() { init(); burst(0.25, 'lowpass', 1800, 0.9); tone(90, 0.15, 'square', 0.2); }
  function miss() { init(); burst(0.15, 'highpass', 3000, 0.25); }
  function hit() { init(); tone(200, 0.15, 'square', 0.12); tone(120, 0.2, 'sawtooth', 0.1, 0.03); }
  function hurt() { init(); tone(80, 0.35, 'sawtooth', 0.25); burst(0.3, 'lowpass', 400, 0.6); }
  function vanish() { init(); for (let i = 0; i < 7; i++) tone(1300 - i * 150, 0.25, 'sine', 0.07, i * 0.05); }
  function heal() { init(); [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.1, i * 0.08)); }
  function bell() { init(); tone(660, 2.2, 'sine', 0.18); tone(1320 * 1.01, 1.6, 'sine', 0.06); tone(330, 2.5, 'sine', 0.08); }
  function error() { init(); tone(220, 0.2, 'square', 0.1); tone(207, 0.25, 'square', 0.1, 0.12); }
  function ok2() { init(); tone(988, 0.1, 'square', 0.06); tone(1319, 0.2, 'square', 0.06, 0.1); }
  function sword() { init(); burst(0.4, 'bandpass', 4000, 0.5, 2); tone(1800, 0.5, 'sine', 0.08); }

  function scream() {
    if (!init() || muted) return;
    const t = ac.currentTime, n = noise(1.3), bp = ac.createBiquadFilter(), g = ac.createGain();
    bp.type = 'bandpass'; bp.Q.value = 3;
    bp.frequency.setValueAtTime(800, t); bp.frequency.linearRampToValueAtTime(2600, t + 0.3); bp.frequency.linearRampToValueAtTime(1100, t + 1.2);
    env(g, t, 0.02, 0.9, 1.2); n.connect(bp).connect(g).connect(master); n.start(t);
    [0, 7, 13].forEach(dt => {
      const o = ac.createOscillator(), lfo = ac.createOscillator(), lg = ac.createGain(), og = ac.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(420 + dt, t);
      o.frequency.exponentialRampToValueAtTime(1100 + dt * 3, t + 0.25);
      o.frequency.exponentialRampToValueAtTime(300, t + 1.2);
      lfo.frequency.value = 28; lg.gain.value = 60; lfo.connect(lg).connect(o.frequency);
      env(og, t, 0.02, 0.11, 1.15); o.connect(og).connect(master);
      o.start(t); lfo.start(t); o.stop(t + 1.3); lfo.stop(t + 1.3);
    });
  }
  function whisper() {
    if (!init() || muted) return;
    const t = ac.currentTime, n = noise(1.0), bp = ac.createBiquadFilter(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
    bp.type = 'bandpass'; bp.frequency.value = 2500 + Math.random() * 1500; bp.Q.value = 6;
    g.gain.value = 0.0001; lfo.frequency.value = 6 + Math.random() * 6; lg.gain.value = 0.18;
    lfo.connect(lg).connect(g.gain);
    n.connect(bp).connect(g).connect(master); n.start(t); lfo.start(t); n.stop(t + 1); lfo.stop(t + 1);
  }

  function stopMood() {
    nodes.forEach(n => { try { n.stop ? n.stop() : n.disconnect(); } catch (e) { } });
    timers.forEach(clearInterval); nodes = []; timers = [];
  }
  function drone(freqs, cutoff, vol) {
    const g = ac.createGain(), f = ac.createBiquadFilter();
    g.gain.value = vol; f.type = 'lowpass'; f.frequency.value = cutoff;
    f.connect(g).connect(master); nodes.push(g);
    freqs.forEach(fr => {
      const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr;
      const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 0.05 + Math.random() * 0.1; lg.gain.value = fr * 0.01;
      l.connect(lg).connect(o.frequency); o.connect(f); o.start(); l.start(); nodes.push(o, l);
    });
  }
  function wind(vol) {
    const len = ac.sampleRate * 4, b = ac.createBuffer(1, len, ac.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < len; i++) a[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(); s.buffer = b; s.loop = true;
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 350;
    const g = ac.createGain(); g.gain.value = vol;
    s.connect(f).connect(g).connect(master); s.start(); nodes.push(s, g);
  }
  function mood(m) {
    wanted = m;
    if (!ac || m === cur) return;
    cur = m; stopMood();
    if (m === 'cute') {
      const mel = [72, 76, 79, 84, 79, 76, 74, 77, 81, 77, 74, 71, 72, 76, 79, 76];
      let i = 0;
      timers.push(setInterval(() => {
        let n = mel[i % mel.length];
        if (i > 32 && Math.random() < 0.08) n -= 1; // 偶爾走音
        tone(440 * Math.pow(2, (n - 69) / 12), 0.5, 'triangle', 0.05);
        if (i % 4 === 0) tone(440 * Math.pow(2, (n - 81) / 12), 0.6, 'sine', 0.04);
        i++;
      }, 280));
    } else if (m === 'dark') {
      drone([55, 55.6, 82.4], 260, 0.07); wind(0.02);
      timers.push(setInterval(() => { if (Math.random() < 0.35) tone(100 + Math.random() * 300, 2.5, 'sine', 0.03); if (Math.random() < 0.15) whisper(); }, 3500));
    } else if (m === 'shrine') {
      drone([41.2, 61.7, 43], 200, 0.08); wind(0.04);
      timers.push(setInterval(() => { if (Math.random() < 0.3) bell(); }, 6000));
    } else if (m === 'battle') {
      drone([49, 73.4], 400, 0.05);
      let k = 0;
      timers.push(setInterval(() => { tone(k % 4 === 3 ? 92.5 : 65.4, 0.18, 'square', 0.06); k++; }, 420));
    }
  }
  function toggle() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.6;
    return muted;
  }
  return { init, blip, shot, miss, hit, hurt, vanish, heal, bell, error, ok: ok2, sword, scream, whisper, mood, toggle };
})();
