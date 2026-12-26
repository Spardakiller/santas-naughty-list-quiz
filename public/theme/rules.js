'use strict';
/* RULES: the opening screens, on the TV and on phones. This file only draws them. What they say is WELCOME in app.js.

   >>> TO SWAP AN ICON: put a square PNG or WebP with a clear background in public/assets/rules and change its name below.
   move: spin (needs a strip of 24 frames), wiggle, flicker, bob, swing or peek. glow: the colour behind it. */
const RULE_ART = 'assets/rules/';
const RULE_ICONS = {
  show: ['show.webp', 'bob', '#ffb52e'], rounds: ['rounds.webp', 'bob', '#ffc83d'], snack: ['snack.webp', 'swing', '#ff7a5c'],
  tv: ['tv.webp', 'swing', '#6f8dff'], tap: ['tap.webp', 'bob', '#6f8dff'], fast: ['fast.webp', 'wiggle', '#ffc83d'],
  gold: ['coin-spin.webp', 'spin', '#ffc83d'], santa: ['santa.webp', 'wiggle', '#ff5a6e'], streak: ['streak.webp', 'flicker', '#ff7a1a'],
  mission: ['mission.webp', 'swing', '#ff5a6e'], elf: ['elf.webp', 'peek', '#3cc985'], accuse: ['accuse.webp', 'swing', '#ffc83d'],
  joker: ['joker.webp', 'swing', '#ff5a6e'], snow: ['snow.webp', 'bob', '#8fd2ff'], bet: ['bet.webp', 'bob', '#ffc83d'],
  peek: ['peek.webp', 'peek', '#ffc83d'], sulk: ['sulk.webp', 'swing', '#6f8dff'], trump: ['trump.webp', 'wiggle', '#a8dc6a'],
  voice: ['voice.webp', 'sway', '#ffc83d'], sherry: ['sherry.webp', 'sway', '#ff8a3c'],
  ask: ['ask.webp', 'bob', '#ff5a6e'], host: ['host.webp', 'swing', '#ffc83d'], ready: ['ready.webp', 'bob', '#3cc985'],
  prize: ['prize.webp', 'sway', '#ffc83d'], ginger: ['ginger.webp', 'bob', '#ff8a3c'], naughty: ['naughty.webp', 'wiggle', '#ff5a3c'], nice: ['nice.webp', 'bob', '#3cc985']
};
const TWINKLE = '<svg class="twk" viewBox="0 0 20 20"><path d="M10 0 Q10.800 9.200 20 10 Q10.800 10.800 10 20 Q9.200 10.800 0 10 Q9.200 9.200 10 0Z" fill="#fff3b8"/></svg>';
const ruleIcon = k => { const a = RULE_ICONS[k]; if (!a) return ''; return '<span class="ric m-' + a[1] + '" style="--g:' + a[2] + '" aria-hidden="true">' + (a[1] === 'spin' ? '<i class="spinner" style="background-image:url(' + RULE_ART + a[0] + ')"></i>' : '<img src="' + RULE_ART + a[0] + '" alt="">') + TWINKLE.repeat(4) + '</span>'; };
const snowCap = n => '<i class="cap' + (n % 2 ? ' r' : '') + '"></i>';

/* One 3D card: { icon, title, pill, text, html }. n is its place in the row, which sets the bounce delay and which corner has the snow. */
const ruleCard = (c, n, cls) => '<li class="gcard ' + (cls || '') + '" data-n="' + n + '" style="--i:' + n + '">' + snowCap(n) + (c.icon ? ruleIcon(c.icon) : '') + '<div class="gtext">' + (c.title ? '<h2>' + c.title + '</h2>' : '') + (c.pill ? '<span class="pill">' + c.pill + '</span>' : '') + (c.text ? '<p>' + c.text + '</p>' : '') + (c.html || '') + '</div></li>';

/* The big title, gently arched on the TV. Screen readers get the plain words. */
function ruleTitle(t, small) {
  const all = [...t], n = all.length - 1; let i = 0;
  return '<h1 class="rtitle" aria-label="' + esc(t) + '"><span aria-hidden="true">' + t.split(' ').map(w => { const h = '<span class="w' + (small && small.includes(w) ? ' sm' : '') + '">' + [...w].map(ch => '<span class="l" style="--k:' + ((i++ / n) * 2 - 1).toFixed(3) + '">' + esc(ch) + '</span>').join('') + '</span>'; i++; return h; }).join(' ') + '</span></h1>';
}

/* "3 of 10", with a dot for every screen and a gold scroll at each end. */
const SCROLL = '<svg class="scroll" viewBox="0 0 120 24" aria-hidden="true"><path d="M2 12 H62 M62 12 Q74 12 78 6 Q82 1 88 4 Q93 8 88 12 Q84 14 82 11 M62 12 Q76 12 84 18 Q94 24 104 17 Q112 11 106 7 Q100 5 99 10 Q100 14 104 12" fill="none" stroke="url(#rgold)" stroke-width="2.600" stroke-linecap="round"/><circle cx="62" cy="12" r="3.600" fill="url(#rgold)"/><defs><linearGradient id="rgold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1ba"/><stop offset="1" stop-color="#d99a22"/></linearGradient></defs></svg>';
function ruleTracker(i, n) { const dot = k => '<i class="' + (k === i ? 'on' : k < i ? 'seen' : '') + '"></i>', a = [...Array(n).keys()].map(dot), h = Math.ceil(n / 2); return '<div class="track" role="img" aria-label="Screen ' + (i + 1) + ' of ' + n + '">' + SCROLL + '<span class="dots">' + a.slice(0, h).join('') + '</span><b>' + (i + 1) + ' of ' + n + '</b><span class="dots">' + a.slice(h).join('') + '</span>' + SCROLL + '</div>'; }
const ARROW = d => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (d < 0 ? 'M15 5 L8 12 L15 19' : 'M9 5 L16 12 L9 19') + '" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const arcade = (act, d, t, off) => '<button class="arc ' + (d < 0 ? 'alt' : 'go') + '" data-act="' + act + '"' + (off ? ' disabled' : '') + '>' + (d < 0 ? ARROW(-1) : '') + '<span>' + t + '</span>' + (d > 0 ? ARROW(1) : '') + '</button>';

/* What goes in the middle of a screen. */
function ruleCards(w) {
  if (w.c) return w.c.map((c, n) => ruleCard({ icon: c[0], title: c[1], pill: c[2], text: c[3] }, n)).join('');
  return w.l.map((x, n) => ruleCard({ icon: (w.i || [])[n], text: esc(hn(x)) }, n, 'say')).join('');
}
const ruleFoot = w => w.foot ? '<p class="rfoot" data-n="' + w.c.length + '">' + (w.foot[0] ? ruleIcon(w.foot[0]) : '') + '<span>' + w.foot[1] + '</span></p>' : '';

/* A pretend phone, for showing people where things are. Each part has the number of the line that is about it, so it lights up with the voice.
   tour: a question, with every part named. mission: My secret, open, with the button that claims it. */
function mockPhone(kind) {
  const top = n => '<div class="mk-top"' + (n < 0 ? '' : ' data-n="' + n + '"') + '><img src="assets/chars/penguin.webp" alt=""><span><b>You</b><small>Round 1, question 1</small></span><em>250<small>2nd</small></em></div>', trick = (a, t, s, c) => '<span class="mk-tr ' + (c || '') + '">' + actArt(a) + '<b>' + t + '<small>' + s + '</small></b></span>';
  if (kind === 'mission') return '<div class="mock mis" aria-hidden="true">' + top(-1) + '<div class="mk-tray"><small>My secret</small><p data-n="0">Get two people to high-five you.</p><div class="mk-btn" data-n="2">I\u2019ve done it!</div><i class="mk-tap"></i></div><div class="mk-bar">' + trick('mission', 'My secret', 'Open', 'hot') + trick('snow', 'Snowball', '1 left') + trick('joker', 'Joker', 'Saved') + '</div></div>';
  return '<div class="mock" aria-hidden="true">' + top(0) + '<div class="mk-q" data-n="1"><div class="mk-clock"><i></i><b>48</b></div><p>Who ate the last mince pie?</p><div class="mk-opts"><span>Santa</span><span>The dog</span><span class="on">Grandma</span><span>Nobody saw</span></div></div><div class="mk-lock" data-n="2">Lock in: Grandma</div><div class="mk-bar" data-n="3">' + trick('mission', 'My secret', 'Open') + trick('snow', 'Snowball', '1 left') + trick('joker', 'Joker', 'Saved') + '</div></div>';
}
const stepCard = (c, n) => ruleCard({ html: '<b class="num">' + (n + 1) + '</b><div><h2>' + c[1] + '</h2><p>' + c[3] + '</p></div>' }, n, 'stepc');
function tvRules(w, step) {
  const ids = order();
  let mid = '<ol class="gcards n' + (w.c || w.l).length + '">' + ruleCards(w) + '</ol>' + ruleFoot(w), name = w.t, small;
  if (w.k === 'hello') { name = 'The Naughty or Nice Show'; small = ['The', 'or', 'Show']; }
  if (w.k === 'host') mid = '<div class="rhost">' + hostStar() + '<div><h2 class="hname">' + esc(hostName()) + '</h2><ol class="gcards slim">' + ruleCards(w) + '</ol></div></div>';
  if (w.k === 'voice') mid = '<div class="rvoice"><div class="vstage">' + ruleIcon('voice') + '</div><ol class="gcards slim payslip">' + ruleCards(w) + '</ol></div>';
  if (w.k === 'prize') { const out = ui.prize === screenKey(); mid = '<div class="rvoice rprize' + (out ? ' out' : '') + '"><div class="vstage">' + ruleIcon('prize') + (out ? '' : '<b class="whatb">?</b>') + '</div><ol class="gcards slim payslip">' + (out ? ruleCards(w) : w.c.map((c, n) => ruleCard({ title: '?' }, n, 'hid')).join('')) + '</ol></div>'; }
  if (w.k === 'tour') mid = '<div class="rtour"><ol class="gcards slim">' + w.c.slice(0, 2).map(stepCard).join('') + '</ol>' + mockPhone('tour') + '<ol class="gcards slim">' + w.c.slice(2).map((c, n) => stepCard(c, n + 2)).join('') + '</ol></div>';
  if (w.k === 'mission') mid = '<div class="rtour two"><ol class="gcards slim">' + w.c.map(stepCard).join('') + '</ol>' + mockPhone('mission') + '</div>';
  if (w.k === 'meet') mid = '<p class="rlead">' + w.l.join(' ') + '</p><ol class="gcards elfs n' + ids.length + '">' + ids.map((id, n) => ruleCard({ html: av(id) + '<b>' + esc(pname(id)) + '</b><span class="pill">' + esc(elfName(id)) + '</span>' }, n)).join('') + '</ol>';
  if (w.k === 'vote') mid = '<p class="rlead">' + w.l[0] + '</p><ol class="gcards n2 votes">' + [['naughty', 'Naughty'], ['nice', 'Nice']].map((x, n) => ruleCard({ icon: x[0], title: x[1], html: '<div class="voters">' + ids.filter(id => privOf(id).vote === x[0]).map(id => av(id)).join('') + '</div>' }, n)).join('') + '</ol>';
  if (w.k === 'ask') mid += readyRow();
  const santa = ['hello', 'host', 'voice', 'meet', 'prize', 'vote'].includes(w.k), say = w.k === 'prize' ? 'I wanted the penguin.' : w.k === 'voice' ? 'He gets like this every year.' : w.k === 'ask' ? 'Ask me anything. Except my age.' : w.k === 'rules' ? hostName() + ' will explain.' : santa ? steady(QUIPS[w.k === 'host' ? 'host' : w.k === 'hello' ? 'open' : 'meet'], w.k) : JOKES[(step * 7) % JOKES.length].replace(/\{h\}/g, hostName());
  return '<section class="opening r-' + w.k + (w.foot ? ' hasfoot' : '') + '">' + ruleTitle(name, small) + '<div class="rbody">' + mid + '</div><footer class="rdeck"><div class="chat"><div class="face3">' + (santa ? SANTA : hostArt()) + '</div><p class="' + (w.c ? 'joke' : '') + '">' + esc(say) + '</p></div>' + ruleTracker(step, WELCOME.length) + '</footer></section>';
}

/* On a phone. at is the screen being read, and live is the one on the TV, so players can look back but never ahead. */
function phoneRules(w, at, live, h) {
  const now2 = at === live, v = privOf(me.id).vote;
  let mid = '<ol class="gcards">' + ruleCards(w) + '</ol>' + ruleFoot(w), after = '<p class="stuck">Got a question? Ask ' + esc(hostName()) + '.</p>' + rxBar();
  if (w.k === 'host') mid = hostStar() + mid; if (w.k === 'voice') mid = '<div class="vstage">' + ruleIcon('voice') + '</div>' + mid;
  if (w.k === 'prize') mid = now2 ? '<ol class="gcards">' + ruleCard({ icon: 'tv', title: 'Eyes on the TV', text: 'You\u2019re about to see the prize. Try to look impressed.' }, 0, 'mid') + '</ol>' : '<div class="vstage">' + ruleIcon('prize') + '</div>' + mid;
  if (w.k === 'tour' || w.k === 'mission') mid = mockPhone(w.k) + '<ol class="gcards">' + w.c.map(stepCard).join('') + '</ol>';
  if (w.k === 'meet') mid = '<ol class="gcards">' + ruleCard({ html: '<h2>Your elf name is</h2><p class="mission">' + esc(elfName(me.id)) + '</p><p>Stand up and give everyone a wave.</p>' }, 0, 'mid') + '</ol>';
  if (w.k === 'vote') { mid = '<div class="gcards ballots">' + [['naughty', 'Naughty'], ['nice', 'Nice']].map((x, n) => '<button class="gcard ballotb' + (v === x[0] ? ' sel' : '') + '" style="--i:' + n + '" data-act="vote" data-k="' + x[0] + '" aria-pressed="' + (v === x[0]) + '">' + snowCap(n) + ruleIcon(x[0]) + '<b>' + x[1] + '</b><em>' + (v === x[0] ? '\u2713 Your vote' : 'Tap to vote') + '</em></button>').join('') + '</div>'; after = rxBar(); }
  if (w.k === 'ask' && now2) after = readyBtn();
  return h + '<section class="opening r-' + w.k + '">' + ruleTitle(w.k === 'host' ? hostName() : w.t) + mid + '<nav class="rdeck" aria-label="Rules screens">' + arcade('lookBack', -1, 'Back', !at) + ruleTracker(at, WELCOME.length) + arcade('lookOn', 1, 'Next', now2) + '</nav><p class="stuck hint">' + (now2 ? (at ? 'Missed something? Swipe to look back.' : 'More to come. Watch the TV.') : 'You\u2019re looking back. The TV is on screen ' + (live + 1) + '.') + '</p>' + after + '</section>';
}

/* Light up the card being read out, without redrawing anything. app.js calls this after every redraw. */
function ruleSpot() { const on = document.body.dataset.tour || document.querySelector('.r-how'); if (!on || document.body.dataset.mode !== 'tv') return; document.querySelectorAll('.opening [data-n]').forEach(x => x.classList.toggle('lit', Number(x.dataset.n) === ui.line)); }

/* Cards lean towards the pointer, and flash their gold edge when touched. */
document.addEventListener('pointermove', e => { if (e.pointerType === 'touch' || !document.body.dataset.fest || calm.matches) return; const c = e.target.closest('.gcard'); if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 12).toFixed(1) + 'deg'); c.style.setProperty('--rx', ((.5 - (e.clientY - r.top) / r.height) * 9).toFixed(1) + 'deg'); }, { passive: true });
document.addEventListener('pointerdown', e => { const c = document.body.dataset.fest && e.target.closest('.gcard'); if (!c) return; c.classList.remove('hit'); void c.offsetWidth; c.classList.add('hit'); setTimeout(() => c.classList.remove('hit'), 900); }, { passive: true });
/* Swipe left for the next screen and right for the one before. ruleStep, in app.js, decides whether it is allowed. */
let swipeAt = null;
document.addEventListener('touchstart', e => { swipeAt = document.body.dataset.tour && e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
document.addEventListener('touchend', e => { if (!swipeAt) return; const t = e.changedTouches[0], x = t.clientX - swipeAt[0], y = t.clientY - swipeAt[1]; swipeAt = null; if (Math.abs(x) > 60 && Math.abs(x) > 2 * Math.abs(y)) ruleStep(x < 0 ? 1 : -1); }, { passive: true });
const preloadRules = () => ['garland.webp', 'lights-1.webp', 'lights-2.webp', 'snowcap.webp'].concat(['splat.webp', 'ball.webp']).concat(Object.keys(RULE_ICONS).filter(k => ui.view === 'tv' || !/^pw-|gavel/.test(k)).map(k => RULE_ICONS[k][0])).forEach(f => { new Image().src = RULE_ART + f; });
