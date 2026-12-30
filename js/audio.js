// All sound is synthesised at runtime (original, nothing downloaded). Dialogue uses the browser's speech voices.
export const audio = {
  ctx: null, vol: { master: .8, sfx: .9, music: .5, voice: .9 }, intensity: 0, root: 40, step: 0, nodes: [],
  init() {
    if (this.ctx) { this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC();
    this.master = c.createGain(); this.master.connect(c.destination);
    this.sfx = c.createGain(); this.sfx.connect(this.master);
    this.music = c.createGain(); this.music.connect(this.master);
    const n = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.noise = n; this.apply();
    this.timer = setInterval(() => this.tick(), 250);
  },
  apply() { if (!this.ctx) return; this.master.gain.value = this.vol.master; this.sfx.gain.value = this.vol.sfx; this.music.gain.value = this.vol.music; },
  burst(dur, freq, gain, type = 'lowpass', delay = 0, out = this.sfx) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime + delay;
    const s = c.createBufferSource(); s.buffer = this.noise;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const g = c.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(f).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + dur);
  },
  tone(freq, dur, gain, type = 'sine', delay = 0, end = freq, out = this.sfx) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime + delay;
    const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, end), t + dur);
    const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(gain, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(out); o.start(t); o.stop(t + dur + .05);
  },
  shot(kind, dist = 0) {
    const v = Math.max(.06, 1 - dist / 55);
    const big = kind === 'shotgun' ? 1.5 : kind === 'smg' ? .8 : 1;
    this.burst(.16 * big, 2600, .7 * v * big); this.tone(150, .12, .5 * v * big, 'triangle', 0, 40); this.burst(.5, 700, .12 * v, 'lowpass', .05);
  },
  reload() { this.burst(.05, 3000, .25, 'highpass'); this.burst(.06, 2000, .3, 'bandpass', .45); this.burst(.07, 3500, .35, 'highpass', .9); },
  empty() { this.burst(.03, 4000, .2, 'highpass'); },
  footstep(run) { this.burst(.07, run ? 700 : 450, run ? .22 : .13); },
  hit() { this.tone(900, .06, .18, 'square', 0, 500); },
  hurt() { this.tone(180, .18, .4, 'sawtooth', 0, 70); this.burst(.1, 900, .3); },
  impact() { this.burst(.05, 1800, .15, 'bandpass'); },
  punch() { this.burst(.09, 320, .6); },
  pickup() { this.tone(520, .09, .2, 'triangle'); this.tone(780, .12, .2, 'triangle', .08); },
  objective() { this.tone(392, .25, .16, 'sine'); this.tone(523, .3, .16, 'sine', .12); this.tone(659, .5, .16, 'sine', .24); },
  crash() { this.burst(.3, 900, .7); this.tone(90, .25, .5, 'square', 0, 30); },
  ring() { for (let i = 0; i < 3; i++) { this.tone(880, .3, .14, 'sine', i * .75); this.tone(1100, .3, .1, 'sine', i * .75); } },
  radio() { this.burst(.35, 1800, .14, 'bandpass'); this.tone(1400, .08, .08, 'square', .35); },
  engine(speed) {
    if (!this.ctx) return;
    if (speed == null) { if (this.eng) { this.eng.o.stop(); this.eng = null; } return; }
    if (!this.eng) { const o = this.ctx.createOscillator(), g = this.ctx.createGain(), f = this.ctx.createBiquadFilter(); o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 320; g.gain.value = .16; o.connect(f).connect(g).connect(this.sfx); o.start(); this.eng = { o }; }
    this.eng.o.frequency.setTargetAtTime(42 + Math.abs(speed) * 4.2, this.ctx.currentTime, .1);
  },
  rain(amount) {
    if (!this.ctx) return;
    if (!this.amb) { const s = this.ctx.createBufferSource(); s.buffer = this.noise; s.loop = true; const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1100; const g = this.ctx.createGain(); s.connect(f).connect(g).connect(this.sfx); s.start(); this.amb = g; }
    this.amb.gain.setTargetAtTime(.025 + amount * .09, this.ctx.currentTime, .5);
  },
  // Slow drone for tension, pulse and kick when in combat.
  tick() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const hz = m => 440 * 2 ** ((m - 69) / 12), s = this.step++, r = this.root, m = this.music;
    if (s % 16 === 0) for (const n of [0, 7, 15]) this.tone(hz(r + n + (s % 64 === 48 ? -2 : 0)), 4.2, .09, 'triangle', 0, undefined, m);
    if (s % 8 === 4 && this.intensity < .5) this.tone(hz(r + 24 + [0, 3, 7, 10][(s >> 3) % 4]), 1.6, .07, 'sine', 0, undefined, m);
    if (this.intensity >= .5) {
      for (let k = 0; k < 2; k++) this.tone(hz(r + [0, 0, 12, 0, 3, 0, 10, 7][(s * 2 + k) % 8]), .12, .13, 'sawtooth', k * .125, undefined, m);
      if (s % 2 === 0) this.tone(110, .14, .45, 'sine', 0, 40, m);
      this.burst(.04, 6000, .07, 'highpass', .125, m);
    }
  },
  speak(text, who = '') {
    if (!('speechSynthesis' in window) || !this.vol.voice) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.volume = this.vol.voice * this.vol.master;
    u.pitch = /ANYA/.test(who) ? 1.6 : /DARIA|ELENA|IRINA/.test(who) ? 1.2 : /MASTERMIND/.test(who) ? .55 : .8;
    u.rate = /MASTERMIND/.test(who) ? .88 : 1;
    speechSynthesis.speak(u);
  },
  hush() { if ('speechSynthesis' in window) speechSynthesis.cancel(); }
};
