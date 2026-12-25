'use strict';
/* THE PHONE DURING A ROUND. Everything a player sees from "here's how this round works" to the points at the end.
   Each screen fits a small phone without scrolling: a top bar, the main part, then a dock with the three tricks and the Lock in button.
   This file only draws. The rules and scores are all in app.js. Styles are in phone.css. */

const FITS = ['write', 'wrote', 'ready', 'count', 'reading', 'open', 'closed', 'reveal', 'mystery', 'telling', 'burst', 'burstend', 'accuse', 'accused', 'half', 'dash', 'bye', 'hearing', 'elfsoon', 'solo', 'warn', 'roast'];
const fits = () => !!S.players[me.id] && !showing() && (FITS.includes(eff()) || (eff() === 'intro' && !st0().chk) || (meeting() && ui.look === undefined));

/* What Sir Adam says about each round, and the rules cut down to phone size. The points must match TYPES in app.js. */
const ROUND_SAY = {
  picture: ['I wrapped these myself. You can tell.', ['Paper peels off a picture', 'Spot what\u2019s underneath', '100, plus up to 100 for speed. One go!']],
  emoji: ['If it looks blurry, it\u2019s not your glasses.', ['The clue starts very blurry', 'Name the film, song or story', '100 points, plus up to 100 for speed']],
  naughty: ['One of you did it. I know which one.', ['Read the crime and the evidence', 'Guess who: 100, plus up to 100 for speed', 'If it\u2019s you, fool people for 40 each']],
  fib: ['Finally, a round your family has trained for.', ['Type a lie that sounds true', 'Find the truth: 100, plus up to 100 for speed', '75 points for each person you fool']],
  doodle: ['I\u2019ve seen better art on a steamed-up window.', ['One person draws', 'Guess it: 100, plus up to 100 for speed', 'The artist gets 50 per right guess']],
  lightning: ['Don\u2019t think. You\u2019ll only slow yourself down.', ['True or false, one after another', 'Right is 30, wrong loses 10', 'One clock for the lot. Keep tapping!']]
};

/* ---------- top bar ---------- */
function phoneTop(mine) {
  const s = st0(), c = s.cur, k = S.scores.streak[me.id] || 0, early = ['lobby', 'welcome', 'solo'].includes(s.status);
  const at = early ? '' : c && c.n && c.type !== 'lightning' ? 'Round ' + (s.r + 1) + ', question ' + c.n + ' of ' + c.of : s.rd && !['final', 'bye'].includes(s.status) ? 'Round ' + (s.r + 1) + ' of ' + s.rn : '';
  return '<header class="top">' + av(me.id) + '<div class="tn"><b>' + esc(pname(me.id)) + '</b>' + (at ? '<small>' + at + '</small>' : '') + '</div>' + (!early && k >= 3 ? '<span class="flame" role="img" aria-label="Hot streak: ' + k + ' in a row"><i>🔥</i>' + k + '</span>' : '') + (early || hushScore() ? '' : '<span class="tp2"><b class="score">' + fmt(mine.t) + '</b><small>' + ordinal(mine.rank) + '</small></span>') + '</header>';
}
const clockRow = c => '<div class="trow">' + (['open', 'write', 'accuse'].includes(eff()) ? timer() : '') + (c && c.gold ? '<span class="x2">Double points</span>' : '') + '</div>';

/* ---------- the dock: three tricks, and the big button when there is one ---------- */
// Why you can't throw it this second, in plain words.
const snowWhy = () => { const s = st0(), c = s.cur; return eff() !== 'open' || !c || c.drawer === me.id ? 'You can throw it once you\u2019ve locked in, or when an answer is shown. ' : !isIn(me.id, c) ? '<b>Lock in your answer first,</b> then hit someone who\u2019s still thinking. ' : remaining() < 10000 ? 'Too late for this question. Throw it when the answer shows. ' : '<b>Too slow! Everyone else has locked in.</b> Throw it when the answer shows, and it hits them on the next question. '; };
const canThrowNow = () => { const s = st0(), st = eff(); return canThrow() && (st === 'reveal' || snowMarks().length > 0 || (st === 'ready' && s.cur && s.cur.drawer !== me.id)); };
const trickBtn = (k, art, name, note, cls) => '<button class="trickb ' + (cls || '') + '" data-act="trick" data-k="' + k + '" aria-haspopup="dialog" aria-expanded="' + (ui.tray === k) + '">' + actArt(art) + '<span>' + name + '<small>' + note + '</small></span></button>';
function dock(big, artist) {
  const s = st0(), jk = privOf(me.id).joker, sl = snowLeft(me.id), fly = snowAir(me.id), x = secOf(me.id);
  // My secret looks the same for everybody, whatever is inside, so a glance never gives the elf away.
  const secret = x && (x.elf || x.mission) ? trickBtn('secret', 'mission', 'My secret', 'Open') : '';
  const rest = artist ? '<button class="trickb plain" data-act="undo"><span>Undo<small>Last line</small></span></button><button class="trickb plain" data-act="wipe"><span>Clear<small>Start again</small></span></button>'
    : trickBtn('snow', 'snow', 'Snowball', fly ? 'On its way' : snowMarks().length && canThrow() ? 'Throw it now!' : sl > 0 ? sl + ' left' : 'None left', fly || canThrowNow() ? 'hot' : sl > 0 ? '' : 'off') + trickBtn('joker', 'joker', 'Joker', jk === s.r ? 'On now' : jk === undefined || jk === null ? 'Saved' : 'Used', jk === s.r ? 'hot' : jk === undefined || jk === null ? '' : 'off');
  return '<div class="dock"><div class="trickbar" role="group" aria-label="' + (artist ? 'Drawing tools' : 'Your tricks') + '">' + secret + rest + '</div>' + (big || '') + '</div>' + tray();
}
function tray() {
  const k = ui.tray, s = st0(); if (!k) return ''; let h = '', name = '';
  if (k === 'secret') {
    const x = secOf(me.id), d = !!(privOf(me.id).done || {})[s.r]; if (!x) return ''; name = 'My secret';
    h = x.elf ? '<p class="mission">You are the Secret Elf</p>' + elfPanel() : '<p class="mission">' + esc(x.mission) + '</p><button data-act="done" class="' + (d ? 'done' : '') + '" aria-pressed="' + d + '">' + (d ? '\u2713 Claimed (tap to take it back)' : 'I\u2019ve done it!') + '</button><p class="hint">' + (d ? 'You\u2019ll go on trial after the round, and everyone votes.' : 'Do it first, then tap the button before the round ends. <b>No claim, no points!</b> It\u2019s worth 50.') + '</p>';
  }
  if (k === 'snow') {
    const t = snowAir(me.id), n = snowLeft(me.id); name = 'Snowball';
    h = canThrowNow() && eff() === 'open' ? '<p>Who\u2019s still thinking? It covers their answers for 5 seconds, straight away.</p>' + faces('snow', null, snowMarks()) : canThrowNow() ? '<p>Who gets it? It covers their answers for the first 5 seconds of the next question.</p>' + faces('snow', null, others()) :
      '<p class="big">' + (t ? 'Your snowball hits <b>' + esc(pname(t)) + '</b> on the next question.' : n > 0 ? 'You have ' + plural(n, 'snowball') + '.' : 'You have none left.') + '</p><p>' + (t && n > 0 ? 'You have ' + n + ' more. ' : '') + (n > 0 && !t ? snowWhy() : '') + 'Win a round and you get another.</p>';
  }
  if (k === 'joker') { const j = privOf(me.id).joker; name = 'Joker'; h = j === s.r ? '<p class="big">It\u2019s on!</p><p>Your points from this round\u2019s questions are doubled.</p>' : j === undefined || j === null ? '<p class="big">You still have it.</p><p>It doubles your question points for one whole round. Play it at the pre-round check, before the round starts.</p>' : '<p class="big">You\u2019ve used it.</p><p>You only get one for the whole show.</p>'; }
  return '<div class="shade" data-act="trickoff"></div><section class="tray" id="tray" role="dialog" aria-modal="true" aria-label="' + name + '" tabindex="-1"><header><h2>' + name + '</h2><button class="trayx" data-act="trickoff" aria-label="Close">\u2715</button></header>' + h + '</section>';
}
// Put a screen together. big is the button at the very bottom.
const page = (h, main, big, o) => h + '<div class="pmain ' + ((o || {}).cls || '') + '">' + main + '</div>' + ((o || {}).nodock ? '' : dock(big, (o || {}).artist));

/* ---------- after locking in ---------- */
function thinking() {
  const s = st0(), c = s.cur, d = S.inn || {}, open = ['open', 'write'].includes(eff()); if (!open) return '<p class="eyes">Eyes on the TV!</p>';
  const inn = d.k === s.epoch + ':' + s.status + ':' + c.id ? d.ids || [] : [], left = order().filter(id => id !== me.id && !inn.includes(id) && id !== c.drawer);
  return left.length ? '<div class="thinkers"><b>Still thinking</b><div>' + left.map(id => '<span>' + av(id) + esc(pname(id)) + '</span>').join('') + '</div></div>' : '<p class="eyes">Everyone\u2019s in! ' + esc(hostName()) + ' will move on.</p>';
}
const stamped = (word, inner) => '<div class="lockedin"><p class="lockstamp">' + word + '</p>' + (inner || '') + thinking() + '</div>';

/* ---------- each screen ---------- */
const longest = l => { const n = Math.max(...l.map(x => String(x).length)); return n > 44 ? ' tx-s tx-xs' : n > 34 ? ' tx-s' : n > 20 ? ' tx-m' : ''; };
const poster = (c, part) => '<div class="poster"><h2>Wanted</h2><p class="deed">' + esc(c.crime || c.prompt) + '</p>' + (part === 1 ? '' : '<p class="evid">' + (EVIDENCE[c.kind] || EVIDENCE.snack)[1] + ': <b>' + (part === 2 ? '\u2026' : esc(c.clue)) + '</b></p>') + '</div>';
// The Naughty List is read out first. Nothing to tap until it finishes.
const readingPage = (h, c) => page(h, '<div class="card qcard t-naughty">' + clockRow(c) + poster(c, reading()) + '<div class="listen2"><p class="dots" aria-hidden="true"><i></i><i></i><i></i></p><p class="big">Listen to the TV</p><p>The names appear when he\u2019s finished.</p></div></div>');
// Festive Fibs: the question is read out before anyone can start typing.
const hearPage = (h, c) => page(h, '<div class="card qcard">' + clockRow(c) + '<h2 class="q small">' + esc(c.prompt) + '</h2><div class="listen2"><p class="dots" aria-hidden="true"><i></i><i></i><i></i></p><p class="big">Listen to the TV</p><p>You can write your fib when he\u2019s finished.</p></div></div>');
// The same for everybody, elf included, so a glance gives nothing away.
const elfSoonPhone = h => page(h, '<div class="rintro">' + ruleIcon('elf') + '<h1>The Secret Elf reveal</h1></div><div class="card mid"><p class="big">' + (rolling() ? 'Drum roll\u2026' : 'Who has been fooling you?') + '</p><p>Eyes on the TV!</p></div>' + rxBar(), '', { nodock: true, cls: 'howto' });
function roundPage(h) {
  const s = st0(), r = ROUND_SAY[s.rd.type], on = isReady(me.id);
  return page(h, '<div class="rintro">' + ruleIcon('r-' + s.rd.type) + '<h1>' + esc(s.rd.name) + '</h1></div><div class="says"><div class="tp">' + hostArt() + '</div><p>' + r[0] + '</p></div><ol class="card short">' + r[1].map((x, i) => '<li><b>' + (i + 1) + '</b><span>' + x + '</span></li>').join('') + '</ol>' + (on ? '<p class="eyes">Waiting for the others.</p>' : ''),
    '<button class="go ready' + (on ? ' on' : '') + '" data-act="ready" aria-pressed="' + on + '">' + (on ? '\u2713 You\u2019re ready' : 'I\u2019m ready!') + '</button>', { cls: 'howto' });
}
function fibPage(h, c, a) {
  if (a && a.fib) return page(h, '<div class="card qcard">' + clockRow(c) + '<h2 class="q small">' + esc(c.prompt) + '</h2>' + stamped('Fib sent!', '<p class="fibbed">' + esc(a.fib) + '</p>') + '</div>' + tease());
  if (eff() !== 'write') return page(h, '<div class="card qcard">' + stamped('Time\u2019s up!') + '</div>' + tease());
  return page(h, '<div class="card qcard fibq">' + clockRow(c) + '<h2 class="q small">' + esc(c.prompt) + '</h2><div class="fibcard"><label for="fib_' + c.id + '">Your fib <span>(don\u2019t give the real answer!)</span></label><textarea id="fib_' + c.id + '" maxlength="60" rows="2" autocomplete="off" enterkeyhint="send" placeholder="A lie that sounds true"></textarea><div class="fibfoot"><button class="alt" data-act="idea">Give me an idea</button><span id="fibn">0 of 60</span></div></div><button class="go" data-act="fib">Send my fib</button></div>', '', { cls: 'writing' });
}
function artistPage(h, c) {
  return page(h, clockRow(c) + '<p class="draw">Draw this. No letters or numbers!<b>' + esc(((secOf(me.id) || {}).words || {})[c.id] || '') + '</b></p><div class="easel"><canvas id="pad" class="sketch" width="700" height="700" aria-label="Drawing area"></canvas></div><div class="pens" role="group" aria-label="Pens">' + INKS.map((x, i) => '<button data-act="pen" data-k="' + i + '" class="pen' + (Pad.pen === i ? ' on' : '') + '" style="--ink:' + x + '" aria-label="' + INK_NAMES[i] + '" aria-pressed="' + (Pad.pen === i) + '">' + (i === 7 ? 'Rub' : '') + '</button>').join('') + '</div>', '', { artist: true, cls: 'artist' });
}
function questionPage(h, c, a, mineQ) {
  const s = st0(), st = eff(), q = '<div class="card qcard t-' + c.type + (c.selfie ? ' whoface' : '') + '">' + clockRow(c); // not "selfie": that name belongs to the photo box on the joining form, and its styles squashed this card
  // --t is how far through the 5 seconds we are, so a redraw picks the animation up where it was. The answers aren't on the page until it ends.
  if (frozen()) { const t = Math.max(0, snowAge()); return page(h, q + '<div class="splat" style="--t:-' + Math.round(t) + 'ms"><i class="ball" aria-hidden="true"></i><div class="mush"><h1>Splat!</h1><p><b>' + s.frozen[me.id].map(id => esc(pname(id))).join(' and ') + '</b> got you! Sliding off in ' + Math.max(1, Math.ceil((5000 - t) / 1000)) + '.</p></div>' + '<i class="bit" aria-hidden="true"></i>'.repeat(9) + '</div></div>'); }
  if (c.type === 'lightning') {
    const arr = (a && a.v) || [], n = c.items.length; if (st !== 'open' || arr.length >= n) return page(h, q + stamped(arr.length >= n ? 'All done!' : 'Time\u2019s up!', '<p>You answered ' + arr.length + ' of ' + n + '.</p>') + '</div>' + tease());
    return page(h, q + '<p class="prog"><i style="width:' + (arr.length / n * 100) + '%"></i><span>' + (arr.length + 1) + ' of ' + n + '</span></p><h2 class="q tall">' + esc(said(c.items[arr.length])) + '</h2>' + mess('<div class="tf"><button class="opt c1" data-act="lt" data-k="1">True</button><button class="opt c0" data-act="lt" data-k="0">False</button></div>') + '</div>');
  }
  if (mineQ) return page(h, q + (c.type === 'naughty' ? poster(c) : '<h2 class="q">Who\u2019s under the paper?</h2>') + '<p class="big mid2">It\u2019s you! Look innocent.</p><p class="mid2">You score 40 for everyone who blames somebody else. Tap your phone and frown, as if you\u2019re choosing.</p></div>' + tease());
  const head = c.type === 'naughty' ? '' : '<h2 class="q' + (c.type === 'fib' ? ' small' : c.type === 'picture' ? ' sr' : '') + '">' + (c.selfie ? 'Who\u2019s under the paper?' : c.type === 'picture' ? 'What\u2019s under the paper?' : esc(c.prompt)) + '</h2>';
  const show = c.type === 'emoji' ? '<div class="stagepic">' + clueArt(c) + '</div>' : c.type === 'picture' ? '<div class="stagepic">' + wrapPic(c) + '</div>' : c.type === 'naughty' ? poster(c) : '', pic = c.type !== 'fib' && c.type !== 'doodle'; // no room for a joke under a picture or a poster
  if (locked()) return page(h, q + head + show + stamped('Locked in!', '<div class="opt c' + (a.v % 6) + ' chosen"><span class="mk">' + (c.who ? av(c.who[a.v]) : sym(a.v % 6)) + '</span><span class="tx">' + esc(c.options[a.v]) + '</span></div>') + '</div>' + (pic ? '' : tease()));
  if (st !== 'open') return page(h, q + head + show + stamped('Time\u2019s up!') + '</div>' + (pic ? '' : tease()));
  const on = ui.sel && ui.sel.q === c.id;
  return page(h, q + head + show + mess(options(c, 'play').replace('class="opts ', 'class="opts' + (c.who ? '' : longest(c.options)) + ' ')) + '</div>',
    '<button class="go lockin" data-act="lock"' + (on ? '' : ' disabled') + '><span>' + (on ? 'Lock in: ' + esc(said(c.options[ui.sel.i])) : c.selfie ? 'Whose face is it?' : c.type === 'picture' ? 'What is it? Tap an answer' : 'Tap an answer first') + '</span></button>');
}
// Something about this question, with names in it. Everything here is already on the TV.
function personal(c, a, rv, mineQ) {
  const not = l => (l || []).filter(id => id !== me.id), idx = rv.idx, picks = rv.picks || [], ans = esc(rv.text || '');
  if (mineQ) {
    if (c.type === 'doodle') { const r = not(picks[idx]); return r.length ? names(r) + ' got it!' : 'Nobody got it. Philistines.'; }
    const f = not([].concat(...picks.filter((x, i) => i !== idx))); return f.length ? 'You fooled ' + names(f) + '!' : 'You fooled nobody at all.';
  }
  const right = a && a.v === idx, none = !a || a.v === undefined, out = [];
  if (s0prank(rv)) out.push('The elf had jinxed you!');
  if (c.type === 'fib') {
    const mine = (rv.auth || []).findIndex(x => x.includes(me.id)), f = mine < 0 ? [] : not(picks[mine]); if (f.length) out.push('You fooled ' + names(f) + '!');
    out.push(right ? 'You found the truth.' : none ? '' : rv.auth[a.v] && rv.auth[a.v].length ? 'You fell for ' + names(rv.auth[a.v]) + '\u2019s fib!' : 'Santa made that one up.');
  } else if (c.type === 'naughty') out.push(right ? 'You caught ' + ans + '!' : ans + ' got away with it!');
  else if (c.selfie) out.push(right ? 'You spotted ' + ans + '!' : ans + ' was hiding in there!');
  else if (c.type === 'doodle') out.push(right ? 'You cracked ' + esc(pname(c.drawer)) + '\u2019s masterpiece!' : 'Blame ' + esc(pname(c.drawer)) + '\u2019s drawing.');
  return out.filter(Boolean).join(' ');
}
const s0prank = () => { const p = st0().prank; return !!(p && p.k === 'jinx' && p.t === me.id && p.hit); };
function resultPage(h, c, a, mineQ, mine) {
  const s = st0(), g = (S.scores.q[c.id] || {})[me.id] || 0, rv = s.reveal, k = S.scores.streak[me.id] || 0;
  if (S.scores.void[c.id]) return page(h, '<div class="card mid"><h1>Question cancelled</h1><p>The host said no points for this one.</p></div>' + rxBar());
  const m = c.type === 'lightning' ? 'All done!' : mineQ ? (c.type === 'doodle' ? (g ? 'A masterpiece!' : 'Ahead of your time.') : g ? 'Sneaky!' : 'Caught!') : a && a.v === rv.idx ? 'Correct!' : g > 0 ? 'Fantastic fibbing!' : a && a.v !== undefined ? 'Wrong!' : 'Too slow!';
  const hits = c.type === 'lightning' ? (rv.truth || []).filter((t, i) => ((a && a.v) || [])[i] === t).length : 0, say = c.type === 'lightning' ? 'You got ' + hits + ' of ' + c.items.length + ' right.' : personal(c, a, rv, mineQ);
  const bonus = [k >= 3 && !mineQ && c.type !== 'lightning' ? '🔥 ' + k + ' in a row: +25' : '', c.gold && g ? 'Golden: doubled' : '', rv.jokers.includes(me.id) && g ? 'Joker: doubled' : ''].filter(Boolean);
  return page(h, '<div class="result ' + (g > 0 ? 'good' : 'bad') + '" role="status"><h1>' + m + '</h1><p class="plus">' + (g > 0 ? '+<span data-count="' + g + '">' + fmt(g) + '</span>' : 'No points') + '</p>' + (say ? '<p class="say">' + say + '</p>' : '') + (rv.text ? '<p class="was">The answer: <b>' + esc(rv.text) + '</b></p>' : '') + (bonus.length ? '<p class="bonus">' + bonus.map(x => '<span>' + x + '</span>').join('') + '</p>' : '') + '<p class="rank">You are ' + ordinal(mine.rank) + ' with ' + fmt(mine.t) + '</p></div>' +
    (canThrowNow() ? '<button class="throwb" data-act="trick" data-k="snow">' + actArt('snow') + '<span>Throw a snowball<small>Pick your victim</small></span></button>' : snowAir(me.id) ? '<p class="eyes ice2">Your snowball hits ' + esc(pname(snowAir(me.id))) + ' next!</p>' : '') + rxBar(), '', { cls: 'results' });
}
const halfPhone = (h, mine) => page(h, '<div class="rintro">' + ruleIcon('snack') + '<h1>Half time!</h1></div><div class="card mid halfcard"><p>Back in</p><p class="hclock">' + halfLeft() + '</p><p class="big halfup" hidden><b>Back to your seats!</b></p><p>Go and get a snack. You\u2019re ' + ordinal(mine.rank) + ' with ' + fmt(mine.t) + ' points.</p></div>' + rxBar() + tease(), '', { nodock: true, cls: 'howto' });
// Sleigh Dash answers: the statement being read out, what I said, then whether I was right.
function dashPage(h, c, a) {
  const s = st0(), d = dashing(), m = s.dash.marks[me.id] || [], n = d.n, mine = ((a && a.v) || [])[d.i], hits = m.slice(0, Math.max(0, d.out ? d.i + 1 : d.i)).filter(x => x === 1).length, k = m[d.i];
  if (d.i < 0 || d.i >= n) return page(h, '<div class="rintro">' + ruleIcon('r-lightning') + '<h1>' + (d.i < 0 ? 'Pens down!' : 'That\u2019s the lot!') + '</h1></div><div class="card mid dashc"><p class="big">' + (d.i < 0 ? 'Watch the TV for the answers.' : 'You got ' + hits + ' of ' + n + ' right.') + '</p></div>');
  return page(h, '<div class="card mid dashc' + (d.out ? k === 1 ? ' yes' : ' no' : '') + '"><p class="cnt">' + (d.i + 1) + ' of ' + n + '</p><h2 class="q tall">' + esc(c.items[d.i]) + '</h2><p>' + (mine === undefined ? 'You didn\u2019t reach this one.' : 'You said <b>' + (mine ? 'True' : 'False') + '</b>') + '</p><p class="lockstamp' + (d.out && !s.dash.truth[d.i] ? ' f' : '') + '">' + (d.out ? s.dash.truth[d.i] ? 'True!' : 'False!' : '\u2026') + '</p><p class="big">' + (d.out ? k === 1 ? '\u2713 You were right!' : k === 0 ? 'No points lost.' : '\u2717 You were wrong!' : 'Wait for it') + '</p><p>' + hits + ' right so far</p></div>');
}
const byePhone = (h, mine) => { const x = byePart(), off = x > 1 && x < 7; return page(h, '<div class="rintro">' + ruleIcon(off ? 'sulk' : 'santa') + '<h1>' + (off ? 'The End' : x === 8 ? 'Game over!' : 'Merry Christmas!') + '</h1></div><div class="card mid halfcard">' + (off ? '<p class="big">' + (x === 2 ? 'Off you go, then.' : x === 6 ? 'He\u2019s leaving a review. Charming.' : 'Hang on. Who\u2019s that talking?') + '</p>' : '<p class="big">And a very happy New Year, ' + esc(pname(me.id)) + '!</p><p>You came ' + ordinal(mine.rank) + ' with ' + fmt(mine.t) + ' points. Thank you for playing.</p>') + '</div>' + (off ? '' : rxBar()), '', { nodock: true, cls: 'howto' }); };
const redPage = (big, mid, small) => '<div class="redpage"><div class="pulse" aria-hidden="true"></div>' + big + mid + small + '</div>';
const mysteryPage = () => redPage('<h1>Mystery interruption!</h1>', '<p class="bcount">' + brewing() + '</p>', '<p class="huge2">Phones down!</p><p>Eyes on the TV. First to do it wins 100 points.</p>');
const listenPage = () => redPage('<h1>Santa says</h1>', '<p class="dots" aria-hidden="true"><i></i><i></i><i></i></p>', '<p class="huge2">Listen!</p>');
const phonesDown = () => redPage('<p class="huge2">Phones down, go!</p>', '<p class="dare2">' + esc(st0().dare) + '</p>', '<p>There\u2019s nothing to tap. ' + esc(hostName()) + ' is watching.</p>');

/* ---------- what a tap does ---------- */
function trickOpen(k) { ui.tray = k; ui.trayAt = trayKey(); ui.trayFocus = '#tray'; render(); }
function trickClose() { const k = ui.tray; ui.tray = null; ui.trayFocus = '[data-act=trick][data-k=' + k + ']'; render(); }
const trayKey = () => { const s = st0(); return [s.epoch, s.status, s.r, s.q].join(':'); };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && ui.tray) trickClose(); });
const fibCount = () => { const t = document.querySelector('textarea[id^=fib_]'), n = document.getElementById('fibn'); if (t && n) { n.textContent = t.value.length + ' of 60'; n.classList.toggle('near', t.value.length >= 50); } };
document.addEventListener('input', e => { if ((e.target.id || '').startsWith('fib_')) fibCount(); });

/* ---------- the keyboard: shrink the page to the space above it, so the box and Send stay in view ---------- */
const Keys = { on: false,
  fit() { const v = window.visualViewport, b = document.body; if (!v || !Keys.on) { b.style.removeProperty('--vvh'); b.style.removeProperty('--vvt'); return; } b.style.setProperty('--vvh', Math.round(v.height) + 'px'); b.style.setProperty('--vvt', Math.round(v.offsetTop) + 'px'); },
  set(on) { Keys.on = on; document.body.classList.toggle('typing', on); Keys.fit(); }
};
if (window.visualViewport) ['resize', 'scroll'].forEach(n => window.visualViewport.addEventListener(n, Keys.fit));
document.addEventListener('focusin', e => { if (document.body.dataset.fit && e.target.matches('textarea')) Keys.set(true); });
document.addEventListener('focusout', () => setTimeout(() => { if (!document.activeElement || !document.activeElement.matches('textarea')) Keys.set(false); }, 120));

/* ---------- feedback: a buzz where phones allow it, and always something to see as well ---------- */
function glow(kind) { const e = document.getElementById('glow'); if (!e) return; e.className = ''; void e.offsetWidth; e.className = 'on ' + kind; clearTimeout(glow.t); glow.t = setTimeout(() => { e.className = ''; }, kind === 'lock' ? 700 : 1300); }
// Phones are silent on purpose: every sound comes from the TV, so it can be heard.
const feel = (kind, pattern) => { glow(kind); buzz(pattern); };
// Called once each time the phone moves to a new screen.
function phoneFresh(x) {
  const s = st0(), c = s.cur, me1 = () => ((S.scores.q[c.id] || {})[me.id] || 0);
  if (frozen()) return setTimeout(() => feel('snow', [120, 40, 220]), calm.matches ? 0 : 340);
  if (x === 'count' && c.gold && ui.goldAt !== c.id) { ui.goldAt = c.id; return feel('gold', [60, 40, 60, 40, 180]); }
  if (x === 'open') { if (ui.openAt !== c.id) { ui.openAt = c.id; buzz(80); } return; }
  if (x === 'dash') { const d = dashing(); if (d.out && d.i < d.n) { const k = (s.dash.marks[me.id] || [])[d.i]; buzz(k === 1 ? [40, 40, 140] : 50); } return; }
  if (x === 'welcome' && meeting() && introIds()[(s.who || 0) - 1] === me.id) return buzz([80, 60, 80, 60, 300]);
  if (x === 'burst') return buzz([300, 100, 300]);
  if (x === 'mystery') return buzz([200, 80, 200, 80, 500]);
  if (x === 'reveal' && c && !S.scores.void[c.id]) {
    ui.plusAt = performance.now(); const won = me1() > 0, k = S.scores.streak[me.id] || 0;
    if (won) { Burst.fire('nice', innerWidth / 2, innerHeight * .34, 46); buzz([40, 40, 140]); } else buzz(70);
    if (won && k >= 3 && !isAuthor(me.id, c) && c.type !== 'lightning') setTimeout(() => feel('streak', [50, 30, 50, 30, 50, 30, 200]), 750);
  }
}
/* Points fly up into the score, which then counts up. Drawn over the page, so a redraw in the middle doesn't matter. */
const Points = { shown: null, from: 0, to: 0, at: 0, run: false,
  watch(t) {
    const id = st0().epoch; if (this.id !== id || this.shown === null) { this.id = id; this.shown = t; return; }
    if (t > this.shown && !calm.matches) { this.from = this.shown; this.to = t; this.at = performance.now() + 620; this.fly(t - this.shown); }
    this.shown = t; this.paint(); if (!this.run && (this.at || ui.plusAt)) { this.run = true; requestAnimationFrame(() => this.step()); }
  },
  fly(n) {
    const a = document.querySelector('.result .plus,.gainc .plus'), b = document.querySelector('.top .score'); if (!b || !document.body.animate) return; const p = a ? a.getBoundingClientRect() : { left: innerWidth / 2 - 30, top: innerHeight / 2, width: 60, height: 30 }, q = b.getBoundingClientRect(), e = document.createElement('b');
    e.className = 'flypts'; e.setAttribute('aria-hidden', 'true'); e.textContent = '+' + fmt(n); e.style.left = p.left + p.width / 2 + 'px'; e.style.top = p.top + p.height / 2 + 'px'; document.body.append(e);
    const x = q.left + q.width / 2 - p.left - p.width / 2, y = q.top + q.height / 2 - p.top - p.height / 2; e.animate([{ transform: 'translate(-50%,-50%) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-90%) scale(1.25)', opacity: 1, offset: .3 }, { transform: 'translate(calc(-50% + ' + x + 'px),calc(-50% + ' + y + 'px)) scale(.55)', opacity: .9 }], { duration: 760, easing: 'cubic-bezier(.5,0,.4,1)' }).onfinish = () => { e.remove(); const s = document.querySelector('.top .score'); if (s) s.animate([{ transform: 'scale(1.5)' }, { transform: 'none' }], { duration: 350 }); };
  },
  paint() {
    const n = performance.now(), ease = f => 1 - Math.pow(1 - Math.min(1, Math.max(0, f)), 3); let busy = false;
    if (this.at) { const f = (n - this.at) / 700, el = document.querySelector('.top .score'); if (el) el.textContent = fmt(Math.round(this.from + (this.to - this.from) * ease(f))); if (f >= 1) this.at = 0; else busy = true; }
    if (ui.plusAt) { const f = calm.matches ? 1 : (n - ui.plusAt) / 650; document.querySelectorAll('[data-count]').forEach(e => { e.textContent = fmt(Math.round(Number(e.dataset.count) * ease(f))); }); if (f >= 1) ui.plusAt = 0; else busy = true; }
    return busy;
  },
  step() { if (this.paint()) requestAnimationFrame(() => this.step()); else this.run = false; }
};
// Called after every redraw of a phone.
function phoneAfter() {
  if (!S.players[me.id]) return; const r = board().find(x => x.id === me.id); if (r) Points.watch(r.t); fibCount();
  if (ui.trayFocus) { const e = document.querySelector(ui.trayFocus); ui.trayFocus = null; if (e) e.focus({ preventScroll: true }); }
  if (Keys.on && !document.querySelector('textarea[id^=fib_]')) Keys.set(false);
}
