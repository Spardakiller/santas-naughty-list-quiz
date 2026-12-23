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
  return '<section class="opening r-how">' + ruleTitle(s.rd.name) + '<div class="rbody"><div class="rhow"><div class="bigicon">' + ruleIcon('r-' + s.rd.type) + '<span class="pill">Round ' + (s.r + 1) + ' of ' + s.rn + '</span></div><ol class="gcards slim steps3">' + TYPES[s.rd.type].how.map((x, n) => ruleCard({ html: '<b class="num">' + (n + 1) + '</b><p>' + x + '</p>' }, n)).join('') + '</ol></div><p class="rfoot"><span>Got it? Press I\u2019m ready on your phone.</span></p></div><footer class="rdeck two">' + hostChat(joke()) + readyRow() + '</footer></section>';
}
['big-santa.webp', 'big-santa-blink.webp', 'big-santa-arm.webp'].forEach(f => { if (location.hash === '#tv') new Image().src = RULE_ART + f; });

/* The Secret Elf strikes! It hangs above Santa, beside the question, so it can never cover the answers.
   A jinx stays secret until the answer is shown. Every other prank is over by then, so its banner goes too. */
function elfBanner(p, rev) {
  if (!p || (rev && p.k !== 'jinx')) return '';
  const n = esc(pname(p.t)), [t, say] = rev ? (p.hit ? ['The jinx worked!', n + ' got it wrong.'] : ['The jinx failed!', n + ' got it right.']) : ['The Secret Elf strikes!', p.k === 'jinx' ? 'Somebody has been jinxed. Get it wrong and the elf scores.' : POWERS[p.k].hit.replace('{n}', n)];
  return '<div class="struck">' + ruleIcon('pw-' + p.k) + '<img class="peeper" src="' + RULE_ART + 'elf.webp" alt=""><b>' + t + '</b><p>' + say + '</p></div>';
}

/* Half time: a clock, the top three so far, and the voice's words as he says them. */
function halfTv(s) {
  const top = board().slice(0, 3), say = HALF_SAY[Math.max(0, ui.line)];
  return '<section class="sheet half">' + ruleTitle('Half time!') + '<div class="halfrow"><div class="halfart">' + ruleIcon('snack') + '</div><div class="halfclock"><span>Back in</span><b class="hclock">' + halfLeft() + '</b><i class="halfup" hidden>Back to your seats!</i></div><ol class="lb halftop">' + top.map(r => '<li><b class="rk">' + r.rank + '</b>' + who(r.id) + '<b class="tot">' + fmt(r.t) + '</b></li>').join('') + '</ol></div><p class="halfsay">' + say + '</p>' + (s.nextUp ? '<p class="lead">Next up: <b>' + esc(s.nextUp) + '</b></p>' : '') + '</section>' + santaCol('half', s.r);
}
