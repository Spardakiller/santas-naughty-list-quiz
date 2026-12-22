'use strict';
/* Sound effects for the big screen, made on the spot so there are no audio files to load. */
const Sound = {
  ctx: null, muted: false,
  on() { try { if (!this.ctx) { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } if (this.ctx.state === 'suspended') this.ctx.resume(); } catch (e) {} },
  ok() { return this.ctx && !this.muted; },
  note(f, at, len, vol = .2, type = 'triangle', to) {
    const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + len + .05);
  },
  noise(at, len, vol, freq, type = 'highpass') {
    const c = this.ctx, n = Math.floor(c.sampleRate * len), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = type; f.frequency.value = freq; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(c.currentTime + at);
  },
  // An original little sleigh-ride loop. It speeds up when the clock is nearly out.
  music(on, fast) {
    if (!on || !this.ok()) { if (this.loop) { clearInterval(this.loop); this.loop = 0; } return; }
    this.step = fast ? .1 : .135; if (this.loop) return; this.n = 0; this.t = this.ctx.currentTime + .1;
    const chords = [[48, 64, 67, 72], [45, 64, 69, 72], [41, 65, 69, 72], [43, 62, 67, 71]], hop = [1, 3, 2, 3, 1, 2, 3, 2], hz = m => 440 * Math.pow(2, (m - 69) / 12);
    this.loop = setInterval(() => { const c = this.ctx; if (this.t < c.currentTime) this.t = c.currentTime + .05; while (this.t < c.currentTime + .35) { const i = this.n % 64, ch = chords[Math.floor(i / 16)], at = this.t - c.currentTime;
      if (i % 4 === 0) this.note(hz(ch[0] + (i % 8 ? 7 : 0)), at, .2, .13, 'triangle'); if (i % 2 === 0) this.note(hz(ch[hop[(i / 2) % 8]] + 12), at, .13, .045, 'square'); if (i % 4 === 2) this.noise(at, .06, .07, 7000); if (i % 16 === 14) this.note(hz(ch[3] + 24), at, .2, .05, 'sine'); this.n++; this.t += this.step; } }, 90);
  },
  // A big daft air horn: three quick parps and a long one that droops at the end. The compressor stops it crackling on TV speakers.
  horn() {
    const c = this.ctx, t0 = c.currentTime + .03, out = c.createGain(), sq = c.createDynamicsCompressor(), f = c.createBiquadFilter(); out.gain.value = .65; f.type = 'peaking'; f.frequency.value = 1500; f.Q.value = .8; f.gain.value = 9; f.connect(sq); sq.connect(out); out.connect(c.destination);
    [[0, .15], [.21, .15], [.42, .15], [.63, .95]].forEach(([at, len]) => { const t = t0 + at, g = c.createGain(), end = t + len; g.connect(f); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.3, t + .015); g.gain.setValueAtTime(.3, end - .05); g.gain.exponentialRampToValueAtTime(.0001, end);
      [[349, 0], [440, 0], [440, 9], [523, -7], [698, 5], [175, 0]].forEach(([hz, cents]) => { const o = c.createOscillator(); o.type = 'sawtooth'; o.detune.value = cents; o.frequency.setValueAtTime(hz * .93, t); o.frequency.exponentialRampToValueAtTime(hz, t + .04); if (len > .5) { o.frequency.setValueAtTime(hz, end - .3); o.frequency.exponentialRampToValueAtTime(hz * .86, end); } o.connect(g); o.start(t); o.stop(end + .02); }); });
  },
  play(k) {
    if (!this.ok()) return;
    if (k === 'bells') for (let i = 0; i < 8; i++) { this.noise(i * .16, .1, .16, 6500); this.note(2100 + (i % 2) * 420, i * .16, .12, .05, 'sine'); }
    if (k === 'intro') { [523, 659, 784, 1047].forEach((f, i) => this.note(f, i * .13, .45, .2)); this.play('bells'); }
    if (k === 'horn') this.horn();
    if (k === 'go') { this.note(392, 0, .14, .2); this.note(784, .14, .3, .2); }
    if (k === 'beep') this.note(620, 0, .16, .2, 'triangle');
    if (k === 'pop') this.note(420, 0, .1, .22, 'sine', 900);
    if (k === 'tick') this.note(1150, 0, .05, .13, 'square');
    if (k === 'win') [659, 784, 988, 1319].forEach((f, i) => this.note(f, i * .09, .4, .18));
    if (k === 'sad') [311, 294, 277].forEach((f, i) => this.note(f, i * .28, .26, .16, 'sawtooth')), this.note(262, .84, .9, .16, 'sawtooth', 220);
    if (k === 'secret') [220, 262, 311, 370].forEach((f, i) => this.note(f, i * .2, .5, .16, 'triangle'));
    if (k === 'raspberry') { for (let i = 0; i < 9; i++) this.note(95 - i * 4, i * .06, .07, .22, 'sawtooth'); }
    // Phone and teaser sounds, all made on the spot with the Web Audio API.
    if (k === 'tap') this.note(520, 0, .06, .1, 'sine', 760);
    if (k === 'boing') { this.note(170, 0, .32, .26, 'sine', 520); this.note(520, .1, .3, .12, 'triangle', 210); }
    if (k === 'chime') [1047, 1319, 1568].forEach((f, i) => this.note(f, i * .07, .5, .13, 'sine'));
    if (k === 'suspense') { for (let t = 0, i = 0; t < 1.5; i++, t += .19 - Math.min(.12, t * .08)) { this.note(i % 2 ? 880 : 1175, t, .045, .15, 'square'); this.noise(t, .07, .16 + t * .16, 1500, 'bandpass'); } this.noise(1.5, .5, .3, 3200); }
    if (k === 'tada') { [523, 659, 784].forEach(f => this.note(f, 0, .16, .12, 'sawtooth')); [659, 831, 988, 1319].forEach(f => this.note(f, .19, .9, .1, 'sawtooth')); this.noise(.19, .8, .16, 5000); }
    if (k === 'trombone') [[311, .26], [294, .26], [277, .26], [262, .95]].reduce((t, [f, l]) => { this.note(f, t, l, .15, 'sawtooth', l > .5 ? 215 : f * .985); this.note(f / 2, t, l, .12, 'triangle'); return t + l + .02; }, 0);
    if (k === 'roll') { for (let t = 0; t < 2.6; t += .045) this.noise(t, .08, .08 + .3 * (t / 2.6), 1700, 'bandpass'); this.noise(2.8, 1.8, .4, 2800); [523, 659, 784, 1047].forEach(f => this.note(f, 2.8, 1.6, .14)); }
  }
};
