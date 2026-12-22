'use strict';
/* SHOWTIME: snow, sparks, the pressure gauge, Sir Adam's quips, haptics and the sound switch.
   It never touches the quiz rules. Everything the quiz decides still lives in app.js. */

/* >>> SIR ADAM'S PHOTO: to change it, replace public/assets/sir-adam.jpg (square, face in the middle).
   >>> The tall portrait for the big TV entrance is public/assets/sir-adam-full.jpg. */
const SIR_ADAM = 'assets/sir-adam.jpg', SIR_ADAM_FULL = 'assets/sir-adam-full.jpg';

const HOST_QUIPS = ['No conferring at the back!', 'That mince pie wasn\u2019t a bribe. It was a very good bribe.', 'My ruling is final. Unless I change it.', 'Hands off the medallion. It\u2019s chocolate.', 'I\u2019m not lost. I\u2019m pausing for effect.', 'Yes, this crown is real. Really from a cracker.', 'Flattery gets you nowhere. Snacks get you points.'];
const VERDICTS = [[3, 'Angel off the tree', 'Suspiciously perfect. What are you hiding?'], [16, 'Santa\u2019s favourite', 'You even wrote your thank-you cards.'], [29, 'Borderline Elf', 'Good heart. Sticky fingers.'], [42, 'Found near the biscuits', 'With crumbs. Saying nothing.'], [57, 'Suspect behaviour', 'Your nose has just gone red.'], [68, 'Stole the last Quality Street', 'And put the wrapper back. Monster.'], [79, 'Blamed the dog', 'There is no dog.'], [91, 'Full sprout', 'Santa has had to sit down.'], [100, 'Broke the machine', 'Coal for you. And a bill.']];
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- drifting snow, behind everything ---------- */
const Snow = { f: [], slow: 0, last: 0,
  size() { const c = this.c = document.getElementById('snow'), k = this.k = Math.min(1.5, devicePixelRatio || 1); c.width = innerWidth * k; c.height = innerHeight * k; const n = Math.min(70, Math.round(innerWidth * innerHeight / 13000)); this.f = Array.from({ length: n }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: 1 + Math.random() * Math.random() * 5, d: Math.random() * 7 })); },
  draw(t) {
    requestAnimationFrame(x => Snow.draw(x)); if (document.hidden || document.body.dataset.mode === 'host') return; const dt = Math.min(60, t - this.last); if (dt < 30) return; this.last = t; // about 30 frames a second is plenty for snow
    if (dt > 55) { if (++this.slow === 50) { document.body.classList.add('lite'); this.f.length = Math.ceil(this.f.length / 2); } } else if (this.slow > 0) this.slow -= .5; // struggling phone? drop the blur and half the snow
    const g = this.c.getContext('2d'), k = this.k, H = innerHeight, W = innerWidth, sc = scrollY; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); g.fillStyle = '#fff';
    for (const f of this.f) { f.y += (.012 + f.r * .008) * dt; f.d += dt * .0008; f.x += Math.sin(f.d) * .3; if (f.y > H + 8) { f.y = -8; f.x = Math.random() * W; } g.globalAlpha = .35 + f.r * .1; g.beginPath(); g.arc(f.x, ((f.y - sc * f.r * .05) % (H + 16) + H + 16) % (H + 16) - 8, f.r, 0, 7); g.fill(); }
  } };

/* ---------- bursts: gold stars and snowflakes for nice, coal and red sparks for naughty ---------- */
const Burst = { p: [], on: false,
  fire(kind, x = innerWidth / 2, y = innerHeight * .45, n = 70) { if (calm.matches) return; const c = this.c = document.getElementById('burst'); c.width = innerWidth; c.height = innerHeight; for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, s = 3 + Math.random() * 11; this.p.push({ kind, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 5, r: 4 + Math.random() * 9, a: Math.random() * 6, s: (Math.random() - .5) * .3, l: 1, m: i % 3 }); } if (!this.on) { this.on = true; requestAnimationFrame(() => this.step()); } },
  step() {
    const g = this.c.getContext('2d'); g.clearRect(0, 0, this.c.width, this.c.height);
    this.p = this.p.filter(p => p.l > 0 && p.y < innerHeight + 30);
    for (const p of this.p) { p.vy += .32; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.a += p.s; p.l -= .011; g.save(); g.globalAlpha = Math.min(1, p.l * 2); g.translate(p.x, p.y); g.rotate(p.a);
      if (p.kind === 'nice' && p.m) { g.fillStyle = p.m === 1 ? '#ffc83d' : '#fff0b3'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? p.r * .45 : p.r, b = i * Math.PI / 5; g.lineTo(Math.sin(b) * r, -Math.cos(b) * r); } g.fill(); }
      else if (p.kind === 'nice') { g.strokeStyle = '#fff'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(-p.r, 0); g.lineTo(p.r, 0); g.stroke(); } }
      else if (p.m === 0) { g.fillStyle = '#17131f'; g.strokeStyle = '#6a6380'; g.lineWidth = 2; g.beginPath(); [[-1, -.3], [-.3, -1], [.7, -.7], [1, .3], [.2, 1], [-.8, .6]].forEach(q => g.lineTo(q[0] * p.r, q[1] * p.r)); g.closePath(); g.fill(); g.stroke(); }
      else { g.fillStyle = p.m === 1 ? '#ff3b4e' : '#ffb02e'; g.fillRect(-p.r * .9, -1.5, p.r * 1.8, 3); } g.restore(); }
    if (this.p.length) requestAnimationFrame(() => this.step()); else { this.on = false; g.clearRect(0, 0, this.c.width, this.c.height); }
  } };

/* ---------- the pressure gauge: a needle on a spring ---------- */
const Gauge = { x: 50, v: 0, goal: 50, until: 0, busy: false, last: 0,
  test(done) {
    if (this.busy) return; let k; do k = Math.floor(Math.random() * VERDICTS.length); while (k === this.was); this.was = k;
    if (calm.matches) { this.x = this.goal = VERDICTS[k][0]; done(k); return; }
    this.busy = true; this.start = performance.now(); Fx.play('suspense'); buzz([30, 90, 30, 80, 30, 70, 30, 60, 30, 50, 30, 40, 30, 30, 30]);
    setTimeout(() => { this.goal = VERDICTS[k][0]; this.land = true; setTimeout(() => { this.busy = this.land = false; done(k); }, 520); }, 1500);
  },
  step(t) {
    requestAnimationFrame(x => Gauge.step(x)); const el = document.getElementById('gauge'); if (!el || document.hidden) return; const dt = Math.min(2, (t - this.last) / 16.7 || 1); this.last = t;
    let goal = this.goal, k = .09, damp = .8; if (this.busy && !this.land) { goal = Math.floor((t - this.start) / 210) % 2 ? 94 : 6; k = .11; damp = .84; } else if (!calm.matches) goal += Math.sin(t / 420) * 1.6 + Math.sin(t / 173) * .7;
    this.v = (this.v + (goal - this.x) * k * dt) * Math.pow(damp, dt); this.x = Math.max(0, Math.min(100, this.x + this.v * dt)); el.style.setProperty('--p', this.x.toFixed(2)); el.style.setProperty('--tilt', Math.max(-24, Math.min(24, -this.v * 2.6)).toFixed(1) + 'deg');
  } };

/* ---------- sound switch: phones stay quiet during the show unless someone turns them on, because the TV makes the noise ---------- */
const Fx = { pref: null,
  load() { try { this.pref = localStorage.getItem('nn-sound'); } catch (e) {} },
  want() { return this.pref ? this.pref === 'on' : document.body.dataset.mode === 'tv' || !document.querySelector('.top'); },
  play(k) { if (document.body.dataset.mode !== 'play' || !this.want()) return; Sound.on(); Sound.muted = false; Sound.play(k); },
  sync() { const b = document.getElementById('snd'), w = this.want(); if (document.body.dataset.mode === 'tv') Sound.muted = !w; if (b.getAttribute('aria-pressed') !== String(w)) { b.setAttribute('aria-pressed', w); b.setAttribute('aria-label', w ? 'Turn the sound off' : 'Turn the sound on'); } },
  flip() { this.pref = this.want() ? 'off' : 'on'; try { localStorage.setItem('nn-sound', this.pref); } catch (e) {} this.sync(); Sound.on(); if (this.pref === 'on') Sound.play('chime'); }
};

/* ---------- pieces the teaser page uses ---------- */
const TINY_CROWN = '<svg class="tiny-crown" viewBox="0 0 80 56" aria-hidden="true"><defs><linearGradient id="tcg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b8"/><stop offset=".5" stop-color="#ffc83d"/><stop offset="1" stop-color="#c27f12"/></linearGradient></defs><path d="M8 50 L3 15 L22 28 L40 5 L58 28 L77 15 L72 50Z" fill="url(#tcg)" stroke="#8a5206" stroke-width="2.500" stroke-linejoin="round"/><circle cx="3.500" cy="13" r="3.500" fill="#ff5a6e"/><circle cx="40" cy="5" r="4" fill="#54e39b"/><circle cx="76.500" cy="13" r="3.500" fill="#6fb4ff"/><path d="M11 43 H69" stroke="#d31f3c" stroke-width="6" stroke-linecap="round"/></svg>';
const NEEDLE = '<svg class="ndl" viewBox="0 0 30 92" aria-hidden="true"><defs><linearGradient id="ndg"><stop offset="0" stop-color="#6d7488"/><stop offset=".35" stop-color="#fff"/><stop offset=".6" stop-color="#b9c0d4"/><stop offset="1" stop-color="#596075"/></linearGradient></defs><path d="M15 2 L24 20 L18 74 H12 L6 20Z" fill="url(#ndg)" stroke="#2b3047" stroke-width="1.500"/><circle cx="15" cy="78" r="12" fill="url(#ndg)" stroke="#2b3047" stroke-width="1.500"/><circle cx="15" cy="78" r="5" fill="#d31f3c"/></svg>';
const STEP_ART = {
  buzz: '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="22" y="5" width="56" height="90" rx="13" fill="#10132e" stroke="#ffe9a0" stroke-width="4"/><rect x="29" y="15" width="42" height="68" rx="6" fill="#3c55e0"/><circle class="pulse" cx="50" cy="50" r="24" fill="#ffd257" opacity=".5"/><ellipse cx="50" cy="56" rx="18" ry="9" fill="#6b030a"/><path d="M33 52 a17 15 0 0 1 34 0 v3 a17 8 0 0 1-34 0z" fill="#ea1f28"/><ellipse cx="44" cy="44" rx="7" ry="4" fill="#fff" opacity=".75"/><path d="M8 36 q-6 14 0 28 M92 36 q6 14 0 28" fill="none" stroke="#ffe28a" stroke-width="5" stroke-linecap="round"/></svg>',
  selfie: '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="8" y="30" width="84" height="58" rx="13" fill="#232a5c" stroke="#ffe9a0" stroke-width="4"/><path d="M34 30 l6-12 h20 l6 12z" fill="#232a5c" stroke="#ffe9a0" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="59" r="22" fill="#f7c6a4" stroke="#fff" stroke-width="4"/><path d="M39 54 l8 3 M61 54 l-8 3" stroke="#231a3a" stroke-width="4" stroke-linecap="round"/><path d="M40 64 h20 q-1 9-10 9 t-10-9z" fill="#7c1328"/><path d="M50 69 q7-1 6 8 q-6 5-8-1z" fill="#ff7d92"/><g class="flash"><path d="M74 4 l5 13 l14-4 l-8 12 l11 9 l-15 1 l-1 14 l-9-11 l-12 7 l5-13 l-12-7 l14-2z" fill="#fff6c4"/></g></svg>',
  gift: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 28 Q22-4 20 18 Q22 32 50 28 Q78-4 80 18 Q78 32 50 28Z" fill="#ffc83d" stroke="#a86a0c" stroke-width="2.500"/><rect x="14" y="42" width="72" height="50" rx="7" fill="#d31f3c"/><rect x="42" y="42" width="16" height="50" fill="#ffc83d"/><rect x="8" y="28" width="84" height="20" rx="6" fill="#ee4a60"/><rect x="42" y="28" width="16" height="20" fill="#ffe28a"/><rect x="12" y="31" width="76" height="5" rx="2.500" fill="#fff" opacity=".4"/><text x="28" y="78" font-family="Fredoka" font-weight="700" font-size="27" fill="#fff" text-anchor="middle">?</text><text x="72" y="78" font-family="Fredoka" font-weight="700" font-size="27" fill="#fff" text-anchor="middle">?</text></svg>'
};
const medal = (img, n) => '<button class="medal' + (n ? ' b' + n % 2 : '') + '" data-act="quip" aria-label="Poke your host"><span class="ring"></span><span class="beads"></span><span class="face-in"><img src="' + img + '" alt=""></span>' + TINY_CROWN + '</button><p class="quip' + (n ? ' b' + n % 2 : '') + '" role="status">' + (n ? HOST_QUIPS[(n - 1) % HOST_QUIPS.length] : 'Go on. Poke me.') + '</p>';
const gauge = (v, busy) => '<div class="gauge" id="gauge" aria-hidden="true"><div class="tube"><i class="liquid"></i></div>' + NEEDLE + '</div><div class="mlab"><span>Nice</span><span>Naughty</span></div><p class="verdict' + (v ? ' hit' : '') + '" role="status">' + (busy ? '<b>Calculating\u2026</b>' : v ? '<b>' + v[1] + '</b><span>' + v[0] + '% naughty. ' + v[2] + '</span>' : '<span>Put your thumb on the button. The machine never lies.</span>') + '</p>';
const steps = (title, list, seen) => '<div class="steps' + (seen ? ' done' : '') + '"><h2>' + title + '</h2>' + list.map(x => '<div class="step">' + STEP_ART[x[0]] + '<p><b>' + x[1] + '</b>' + x[2] + '</p></div>').join('') + '</div>';

/* ---------- start everything ---------- */
const stepWatch = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); ui.stepsSeen = true; stepWatch.unobserve(e.target); } }), { threshold: .2 }) : null;
function dress() { document.querySelectorAll('.steps:not(.done):not(.in)').forEach(x => stepWatch ? stepWatch.observe(x) : x.classList.add('done')); Fx.sync(); } // app.js calls this after every redraw
Fx.load(); Snow.size(); addEventListener('resize', () => Snow.size()); if (!calm.matches) requestAnimationFrame(t => Snow.draw(t)); requestAnimationFrame(t => Gauge.step(t));
addEventListener('scroll', () => document.documentElement.style.setProperty('--py', (Math.max(-28, -scrollY * .05)).toFixed(1) + 'px'), { passive: true });
document.getElementById('snd').addEventListener('click', e => { e.stopPropagation(); Fx.flip(); });
document.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b || b.disabled || b.id === 'snd' || document.body.dataset.mode !== 'play') return; buzz(12); Fx.play(b.matches('.did,.joinbig,.go') ? 'boing' : 'tap'); }, { passive: true });
