'use strict';
/* BIG SCREEN: the TV's look from the lobby to the winner. It shares its stage, glass, titles and badges with the ten opening
   screens (rules.js and rules.css). It only draws: what happens, and when, is still decided in app.js. */
Object.assign(RULE_ICONS, {
  'r-picture': ['r-picture.webp', 'bob', '#ff5a6e'], 'r-emoji': ['r-emoji.webp', 'wiggle', '#ffc83d'], 'r-naughty': ['r-naughty.webp', 'swing', '#ffc83d'],
  'r-fib': ['r-fib.webp', 'peek', '#3cc985'], 'r-doodle': ['r-doodle.webp', 'swing', '#ff5a6e'], 'r-lightning': ['r-lightning.webp', 'flicker', '#ffc83d'],
  gavel: ['gavel.webp', 'knock', '#ffc83d'],
  'pw-flip': ['pw-flip.webp', 'swing', '#c98bff'], 'pw-blizzard': ['pw-blizzard.webp', 'bob', '#8fd2ff'], 'pw-jumble': ['pw-jumble.webp', 'wiggle', '#ffc83d'], 'pw-elfish': ['pw-elfish.webp', 'bob', '#3cc985'], 'pw-jinx': ['pw-jinx.webp', 'wiggle', '#c98bff']
});
/* Santa: his body, a blink on top and an arm that waves. */
const SANTA3 = '<div class="santa3" aria-hidden="true"><img src="' + RULE_ART + 'big-santa.webp" alt=""><img class="blink" src="' + RULE_ART + 'big-santa-blink.webp" alt=""><img class="arm" src="' + RULE_ART + 'big-santa-arm.webp" alt=""></div>';
/* A 3D picture tucked into the top corner of a panel. */
const cornerIcon = k => '<div class="corner">' + ruleIcon(k) + '</div>';
const hostChat = t => '<div class="chat"><div class="face3">' + hostArt() + '</div><p class="joke">' + esc(t) + '</p></div>';

/* Before a round: three things to do on your phone, and who is ready. */
function tvCheck(s) {
  return '<section class="opening r-check">' + ruleTitle('Pre-round check') + '<div class="rbody"><p class="rlead next3">' + ruleIcon('r-' + s.rd.type) + '<span>Next up: <b>' + esc(s.rd.name) + '</b></span></p><ol class="gcards n3">' + CHECKS.map((c, n) => ruleCard({ icon: c[0], title: c[1], pill: c[2], text: c[3] }, n)).join('') + '</ol><p class="rfoot"><span>All done? Press I\u2019m ready on your phone. Take your time, we\u2019ll wait.</span></p></div><footer class="rdeck two">' + hostChat(joke()) + readyRow() + '</footer></section>';
}
/* How the round works. */
function tvRound(s) {
  return '<section class="opening r-how t-' + s.rd.type + '">' + ruleTitle(s.rd.name) + '<div class="rbody"><div class="rhow"><div class="bigicon">' + ruleIcon('r-' + s.rd.type) + '<span class="pill">Round ' + (s.r + 1) + ' of ' + s.rn + '</span></div><ol class="gcards slim steps3">' + TYPES[s.rd.type].how.map((x, n) => ruleCard({ html: '<b class="num">' + (n + 1) + '</b><p>' + x + '</p>' }, n)).join('') + '</ol></div><p class="rfoot"><span>Got it? Press I\u2019m ready on your phone.</span></p></div><footer class="rdeck two">' + hostChat(joke()) + readyRow() + '</footer></section>';
}
['big-santa.webp', 'big-santa-blink.webp', 'big-santa-arm.webp'].forEach(f => { if (location.hash === '#tv') new Image().src = RULE_ART + f; });

/* The Secret Elf strikes! It hangs above Santa, beside the question, so it can never cover the answers.
   A jinx stays secret until the answer is shown. Every other prank is over by then, so its banner goes too. */
function elfBanner(p, rev) {
  if (!p || (rev && p.k !== 'jinx')) return '';
  const n = esc(pname(p.t)), [t, say] = rev ? (p.hit ? ['The jinx worked!', n + ' got it wrong.'] : ['The jinx failed!', n + ' got it right.']) : ['The Secret Elf strikes!', p.k === 'jinx' ? 'Somebody has been jinxed. Get it wrong and the elf scores.' : POWERS[p.k].hit.replace('{n}', n)];
  return '<div class="struck">' + ruleIcon('pw-' + p.k) + '<img class="peeper" src="' + RULE_ART + 'elf.webp" alt=""><b>' + t + '</b><p>' + say + '</p></div>';
}

/* Half time: a clock and everybody's score. The words only show when the TV voice is off. */
function halfTv(s) {
  const top = board().slice(0, 8), say = ui.nag || HALF_SAY[Math.max(0, ui.line)];
  return '<section class="sheet half">' + ruleTitle('Half time!') + '<div class="halfrow"><div class="halfart">' + ruleIcon('snack') + '</div><div class="halfclock"><span>Back in</span><b class="hclock">' + halfLeft() + '</b><i class="halfup" hidden>Back to your seats!</i></div><ol class="lb halftop">' + top.map(r => '<li><b class="rk">' + r.rank + '</b>' + who(r.id) + '<b class="tot">' + fmt(r.t) + '</b></li>').join('') + '</ol></div>' + (S.config.mute ? '<p class="halfsay">' + say + '</p>' : '') + (s.nextUp ? '<p class="lead">Next up: <b>' + esc(s.nextUp) + '</b></p>' : '') + '</section>' + santaCol('half', s.r);
}

/* Sleigh Dash answers, one at a time. Rows keep their places from the start, so nothing jumps as they appear. */
function dashTv(s, c) {
  const d = dashing(), at = d.out ? d.i : d.i - 1, zing = d.i >= 0 && d.i < d.n && d.out ? dashZing(d.i) : '';
  const rows = c.items.map((x, i) => { const show = i <= d.i, out = i <= at, t = s.dash.truth[i]; return '<li class="' + (!show ? 'wait' : out ? t ? 't' : 'f' : 'ask') + (i === d.i ? ' cur1' : '') + '"' + (show ? '' : ' aria-hidden="true"') + '><b>' + (out ? t ? 'True' : 'False' : '?') + '</b><span>' + esc(x) + '</span></li>'; }).join('');
  const crew = order().map(id => { const m = s.dash.marks[id] || [], hits = m.slice(0, Math.max(0, at + 1)).filter(x => x === 1).length, k = d.out && d.i < d.n ? m[d.i] : null; return '<div class="mem in' + (k === 1 ? ' hit' : k === null ? '' : ' miss') + '">' + av(id) + '<b>' + esc(pname(id)) + '</b><em>' + (k === null ? '' : k === 1 ? '\u2713 ' : k === 0 ? '\u2013 ' : '\u2717 ') + hits + ' right</em></div>'; }).join('');
  const bub = zing.replace(/^(True|False)! ?/, '') || (d.i < 0 ? 'Let\u2019s find out who was guessing.' : d.i >= d.n ? 'And the scores are\u2026' : 'True or false?');
  return '<section class="sheet q3 s-dash lightning rev"><div class="qtop"><span class="tab3">' + ruleIcon('r-lightning') + esc(s.rd.name) + '</span><span class="pill">' + Math.min(d.n, Math.max(1, d.i + 1)) + ' of ' + d.n + '</span></div><div class="qmain"><ol class="truths">' + rows + '</ol></div><div class="crew">' + crew + '</div></section><aside class="host-santa"><p class="bubble">' + esc(bub) + '</p>' + SANTA3 + '</aside>';
}

/* Somebody creeping about in the dark. The torch clicks on as he starts to speak. --t is when that is, so it carries on from the same place when the screen moves to his next bit. */
const TORCH = '<div class="lit" aria-hidden="true"><b>The End</b></div><i class="pool" aria-hidden="true"></i><svg class="torch" viewBox="0 0 120 300" aria-hidden="true"><defs><linearGradient id="tb" x1="0" x2="1"><stop offset="0" stop-color="#5b0c1c"/><stop offset=".35" stop-color="#ff6b7d"/><stop offset=".6" stop-color="#d31f3c"/><stop offset="1" stop-color="#4c0716"/></linearGradient><linearGradient id="tm" x1="0" x2="1"><stop offset="0" stop-color="#6b4308"/><stop offset=".35" stop-color="#fff1ba"/><stop offset=".65" stop-color="#e2ad38"/><stop offset="1" stop-color="#5d3905"/></linearGradient></defs><rect x="36" y="112" width="48" height="176" rx="12" fill="url(#tb)"/><rect x="34" y="262" width="52" height="28" rx="9" fill="url(#tm)"/><path d="M36 118 L14 54 H106 L84 118 Z" fill="url(#tm)"/><rect x="9" y="28" width="102" height="32" rx="9" fill="url(#tm)"/><ellipse cx="60" cy="30" rx="44" ry="11" fill="#fffbe0"/><rect x="50" y="150" width="20" height="36" rx="9" fill="#2b0610"/><rect x="53" y="153" width="14" height="16" rx="7" fill="#8ff5bd"/></svg>';
/* The goodbye page, the false finish, and the cheeky bit after it. */
function byeTv() {
  const x = byePart();
  // His one-star review types itself out under The End, a line at a time, as he mutters it.
  if (x === 6) return '<section class="theend oops review" data-part="6"><h1>The End</h1><div class="rvw"><p class="stars" aria-label="One star out of five">\u2605<span>\u2605\u2605\u2605\u2605</span></p><ol>' + REVIEW.map((t, i) => '<li class="' + (i > ui.line ? 'wait' : i === ui.line ? 'typing' : '') + '" style="--ch:' + t.length + '">' + esc(t) + '</li>').join('') + '</ol></div></section>';
  if (x > 1 && x < 6) { const l = [null, null, null, BYE_GONE, BYE_CHEEK, [BYE_FEE].concat(BYE_OFF, BYE_LAST)][x]; return '<section class="theend' + (x > 2 ? ' oops lamp' : '') + '" data-part="' + x + '"' + (x > 2 ? ' style="--t:' + Math.round(st0().bye.cheek + 850 - now()) + 'ms"' : '') + '><h1>The End</h1>' + (x > 2 ? TORCH : '') + (S.config.mute && l ? '<p class="halfsay">' + l[Math.min(l.length - 1, Math.max(0, ui.line))] + '</p>' : '') + '</section>'; }
  // The very last picture of the night: everybody, their host at full size, and the Voice, who hasn't gone after all.
  if (x === 8) return '<section class="gameover">' + ruleTitle('Game over!') + '<p class="hny">Thank you for playing</p></section>';
  if (x === 7) return '<section class="curtain"><div class="cuall">' + ruleTitle('Merry Christmas!') + '<p class="hny">and a very happy New Year</p><div class="byefaces n' + (order().length > 6 ? 'many' : 'few') + '">' + order().map(id => '<div>' + av(id) + '<b>' + esc(pname(id)) + '</b></div>').join('') + '</div></div><div class="cuhost">' + hostStar() + '<p class="cuname">' + esc(hostName()) + '</p></div><div class="cuvoice">' + ruleIcon('voice') + '<p class="cuname">The Voice</p></div><p class="cubro">One of us is <b>six-foot-five</b>, the other\u2019s on <b>three-eighty-seven</b></p></section>';
  return '<section class="winner bye" data-part="' + x + '">' + ruleTitle('Merry Christmas!') + '<p class="hny">and a very happy New Year</p><div class="byefaces">' + order().map(id => '<div>' + av(id) + '<b>' + esc(pname(id)) + '</b></div>').join('') + '</div>' + (S.config.mute && x === 1 ? '<p class="halfsay">' + BYE_SAY[Math.max(0, Math.min(ui.line, BYE_SAY.length - 1))] + '</p>' : '') + '</section>' + SANTA3;
}

/* Before the elf is unmasked: everyone in the shadows, with a spotlight that starts hunting when the drum roll does. */
function elfSoonTv(s) {
  const r = rolling(), l = perRound(ELF_SOON), ids = order();
  return '<section class="elfsoon' + (r ? ' rolling' : '') + '" style="--n:' + ids.length + '">' + ruleTitle(r ? 'The Secret Elf is\u2026' : 'Who was the Secret Elf?') + '<div class="lineup">' + ids.map((id, i) => '<div style="--i:' + i + '">' + av(id) + '<b>' + esc(pname(id)) + '</b></div>').join('') + '</div>' + (S.config.mute ? '<p class="halfsay">' + (r ? 'Drum roll, please!' : l[Math.min(l.length - 1, ui.line + 1)]) + '</p>' : '') + '</section>';
}
