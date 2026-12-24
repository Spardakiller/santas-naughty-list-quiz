'use strict';
/* UNFINISHED BUSINESS: the grown-ups' pre-show missions, judged after the vote and before round 1.
   The missions are NOT in this file or anywhere else on the website. They live in host/solo in the database, which only the host page is sent.
   A mission is copied into the shared game state when its envelope opens, and never before. Guesses stay between the guesser and the host until they are shown.
   s.so is where we are: list = the grown-ups, kids = the witnesses, k = the step, w = the children's answers, v = the verdicts,
   g = the guesses on show, m = the mission on show. The host's marks are in host/gen, because players mustn't see them early. */
const UNF = {
  open: ['Before we begin, we have some unfinished business.', 'The grown-ups in this room have been keeping a secret. And they\u2019re all terrible liars.', 'Sir Adam gave each of them a secret mission. Pass, and they start on nothing. Fail, and they start on minus one hundred.'],
  first: 'But first, the witnesses.',
  ask: { Amber: 'Amber. Look at your grown-ups. Did you know anything about this?', Lila: 'Lila. Same question. And remember, Santa is listening.' },
  no: ['Not a clue. I believe you. It\u2019s them I don\u2019t trust.', 'Nothing at all? Good. That\u2019s two of you I can trust. Which is two more than usual.'], yes: ['Oh, really? Somebody has been blabbing.', 'You knew as well? This family leaks like a cheap paddling pool.'],
  env: { Russell: 'Russell. Stand up. You know what you did.', Michelle: 'Michelle. Don\u2019t look at Russell. He can\u2019t help you now.', Grace: 'Grace. You live with the host. That will not save you.' },
  // First grown-up, one in the middle, and the last one.
  guess: ['Grown-ups, time to tell tales. What do you think the mission was?', 'Phones out again. Make a wild accusation. You\u2019ve had years of practice.', 'Last one. Tell us what you think. Try to be right. For once.'],
  show: ['Let\u2019s see how wrong you were.', 'Oh, these are dreadful. Let\u2019s open it.', 'One envelope left. I\u2019ve stayed awake for this.'],
  verdict: ['So, did they pull it off? Discuss. Loudly.', 'Well? Guilty, or just a bit odd? Talk it over.', 'Last verdict. Did they do it? Shout at each other nicely.'],
  // The evidence safe: as it appears, and once the picture is out. First, middle and last, counting only the grown-ups who have evidence.
  safe: ['Sir Adam has kept evidence. In a safe. This is what he does with his evenings.', 'Another safe. The combination is one, two, three, four. Don\u2019t tell anyone.', 'Last safe. I was hoping for sandwiches.'],
  out: ['There it is. In writing. Never put anything in writing.', 'Oh, that\u2019s subtle. That\u2019s about as subtle as a brass band.', 'Exhibit whatever this is. I\u2019ve stopped counting. Look at it. Shameful.'],
  pass: ['Sneaky. Impressive. Slightly worrying.', 'Got away with it. We\u2019ll all be checking our messages.', 'Passed! We may never trust you again.'],
  fail: ['Oh dear. Minus one hundred, and we haven\u2019t even started.', 'Caught! You\u2019d make a dreadful spy.', 'Failed! That\u2019s going to sting until New Year.'],
  some: 'So the children are winning, and they haven\u2019t done anything yet.', none: 'They all got away with it. Trust nobody in this family.'
};
const SOLO_WHO = ['Russell', 'Michelle', 'Grace'], SOLO_FINE = 100, SOLO_SECS = 60, SOLO_FIBS = ['Eat the last mince pie', 'Hide the TV remote', 'Hum a carol all morning', 'Wear odd socks', 'Move the angel'];

/* ---------- the saved missions (host page only) ---------- */
const soloRows = () => { const d = S.solo || {}; return SOLO_WHO.map(n => Object.assign({ n, t: '', p: '' }, (d.m || []).find(x => x.n === n))); };
const soloId = x => x.p && S.players[x.p] ? x.p : order().find(id => spokenName(id) === x.n) || null;
const soloCast = () => { const seen = []; return !(S.solo || {}).on ? [] : soloRows().map(x => ({ n: x.n, t: x.t.trim(), id: soloId(x) })).filter(x => x.t && x.id && !seen.includes(x.id) && seen.push(x.id)); };
const soloDue = () => !NN.trying && soloCast().length > 0;
const soloText = id => (soloRows().find(x => x.n === (st0().so.names || {})[id]) || {}).t || '';

/* ---------- where we are ---------- */
const soloSteps = o => [['accuse']].concat(o.kids.map(id => ['wit', id]), ...o.list.map(id => (o.list.length > 1 ? ['env', 'guess', 'show', 'open', 'evid', 'verdict', 'stamp'] : ['env', 'open', 'evid', 'verdict', 'stamp']).filter(k => k !== 'evid' || (o.ev || {})[id]).map(k => [k, id])), [['final']]);
const soloAt = () => { const s = st0(); return s.status === 'solo' && s.so ? soloSteps(s.so)[s.so.k] || ['final'] : ['']; };
const soloIn = () => { const id = soloAt()[1]; return st0().so.list.filter(x => x !== id); }; // the grown-ups who are guessing
const soloSaid = (by, of) => { const g = (privOf(by).so || {})[of]; return g && (g.no || g.t) ? g : null; };
const soloLeft = () => Math.max(0, Math.ceil(((st0().so || {}).until - now()) / 1000)) || 0;
const soloFailed = id => ((st0().so || {}).v || {})[id] === 'fail';
const soloLine = id => { const o = st0().so, v = o.v[id], n = o.list.slice(0, o.list.indexOf(id)).filter(x => o.v[x] === v).length; return UNF[v][n % 3]; };
// None of these are heard twice: a child gets the second line only if the one before gave the same answer.
const soloTurn = k => { const o = st0().so, i = o.list.indexOf(soloAt()[1]); return UNF[k][i < 1 ? 0 : i === o.list.length - 1 ? 2 : 1]; };
const soloSafeSay = k => { const o = st0().so, l = o.list.filter(x => (o.ev || {})[x]), i = l.indexOf(soloAt()[1]); return UNF[k][i < 1 ? 0 : i === l.length - 1 ? 2 : 1]; };
const soloReply = id => { const o = st0().so, a = o.w[id], n = o.kids.slice(0, o.kids.indexOf(id)).filter(x => o.w[x] === a).length; return UNF[a][Math.min(n, 1)]; };
// The host's marks. A mark belongs to the exact words it was given for, so a changed guess needs marking again.
const soloMark = (by, of) => { const g = soloSaid(by, of), m = (((S.gen || {}).solo || {}).marks || {})[of + '_' + by]; return !g || g.no ? false : m && m.t === g.t ? m.ok : undefined; };
const soloBlab = id => !!(((S.gen || {}).solo || {}).blab || {})[id];
// The last screen: noughts first, then the minus 100s. Each player has a moment at which their score lands.
const soloOrder = () => order().filter(id => !soloFailed(id)).concat(order().filter(soloFailed));
const soloTimes = () => { const l = soloOrder(), z = l.filter(id => !soloFailed(id)).length; return l.map((id, i) => i < z ? 3000 + i * 700 : 3000 + z * 700 + 900 + (i - z) * 1500); };
const soloUp = () => { const s = st0(); if (soloAt()[0] !== 'final') return 0; const t = now() - s.so.at, l = soloTimes(); return l.filter(x => t >= x).length + (t >= l[l.length - 1] + 2100 ? 1 : 0); };
/* THE EVIDENCE. Up to two pictures for each grown-up, in host/ev_<name> and host/ev_<name>2, which only the host's page and the TV are ever sent. It is never copied into the shared state,
   so no phone gets it at any point. It proves they tried. It doesn't decide anything: the verdict is still the host's. No picture means no safe. */
const soloProof = n => ((S.proof || {})[n] || {}).d || '';
const soloProofs = n => [n, n + '2'].filter(soloProof); // the ones that have a picture
const soloKey = () => { const s = st0(); if (s.status !== 'solo' || !s.so) return ''; const [k, id] = soloAt(); return [s.so.k, k === 'wit' ? s.so.w[id] || '' : '', k === 'open' ? s.so.m ? 1 : 0 : '', k === 'evid' ? s.so.sf ? 1 : 0 : '', soloUp()].join('/'); };

/* ---------- the host's buttons ---------- */
const SOLO_H = {
  toSolo() {
    const c = soloCast(); if (NN.trying || !c.length) return H.begin(); const list = c.map(x => x.id), rank = id => ['Amber', 'Lila'].indexOf(spokenName(id)) >>> 0;
    H.soloWipe(); gset({ solo: { marks: {}, blab: {} } });
    setState({ status: 'solo', cur: null, endsAt: 0, so: { list, names: Object.fromEntries(c.map(x => [x.id, x.n])), ev: Object.fromEntries(c.filter(x => soloProofs(x.n).length).map(x => [x.id, true])), kids: order().filter(id => bonusKid(id) && !list.includes(id)).sort((a, b) => rank(a) - rank(b)), k: 0, w: {}, v: {} } });
  },
  soloGo(d) {
    const o = clone(st0().so), n = soloSteps(o).length; o.k = Math.max(0, Math.min(n - 1, o.k + d)); ['m', 'g', 'at', 'until', 'sf'].forEach(x => delete o[x]);
    const [k, id] = soloSteps(o)[o.k], said = ok => Object.fromEntries(o.list.filter(x => x !== id).map(x => { const g = soloSaid(x, id) || { no: 1 }; return [x, Object.assign(g.no ? { no: 1 } : { t: g.t }, ok ? { ok: soloMark(x, id) === true } : {})]; }));
    if (k === 'guess') o.until = now() + SOLO_SECS * 1000;
    if (k === 'show') o.g = said();
    if (k === 'open') { o.g = said(d < 0); if (d < 0) o.m = soloText(id); else o.at = now() + 2700; }
    if (k === 'evid' || k === 'verdict' || k === 'stamp') { o.g = said(true); o.m = soloText(id); }
    if (k === 'final') { o.at = now(); }
    S.state = Object.assign({}, st0(), { so: o }); if (k === 'final') H.soloScore(); else H.soloWipe(); setState({ so: o });
    if (k === 'guess') H.bots('solo');
  },
  soloNext() { if (st0().status === 'solo') H.soloGo(1); }, soloBack() { if (st0().status === 'solo') H.soloGo(-1); },
  // The drum roll is over: only now does the mission leave the host page.
  soloOpen() { const o = clone(st0().so), [k, id] = soloAt(); if (k !== 'open' || o.m) return; o.m = soloText(id); o.list.filter(x => x !== id).forEach(x => { o.g[x].ok = soloMark(x, id) === true; }); setState({ so: o }); },
  soloSafe() { const o = clone(st0().so); if (soloAt()[0] !== 'evid' || o.sf) return; o.sf = 1; setState({ so: o }); },
  proofOff(n) { S.proof = Object.assign({}, S.proof, { [n]: null }); store.set('host/ev_' + n, { d: '' }).then(() => toast('Evidence removed.'), saveErr); render(); },
  soloWit(k) { const o = clone(st0().so), [st, id] = soloAt(); if (st !== 'wit') return; o.w[id] = k; setState({ so: o }); },
  soloBlabbed(id) { const g = (S.gen || {}).solo || {}; gset({ solo: Object.assign({}, g, { blab: Object.assign({}, g.blab, { [id]: !soloBlab(id) }) }) }); render(); },
  soloJudge(by, ok) {
    const [k, of] = soloAt(), g = (S.gen || {}).solo || {}, x = soloSaid(by, of); if (!x || x.no) return; gset({ solo: Object.assign({}, g, { marks: Object.assign({}, g.marks, { [of + '_' + by]: { t: x.t, ok } }) }) });
    const o = clone(st0().so); if (o.m && o.g) { o.g[by].ok = ok; setState({ so: o }); } else render();
  },
  soloVerdict(v) { const o = clone(st0().so), [k, id] = soloAt(); if (k !== 'verdict') return; o.v[id] = v; S.state = Object.assign({}, st0(), { so: o }); H.soloGo(1); },
  // Changing a verdict later. The penalty is worked out again from the verdicts every time, so it can't be added twice.
  soloFix(id) { const o = clone(st0().so); o.v[id] = o.v[id] === 'fail' ? 'pass' : 'fail'; S.state = Object.assign({}, st0(), { so: o }); if (o.done || soloAt()[0] === 'final') H.soloScore(); store.set('game/state', S.state).catch(saveErr); render(); },
  soloScore() { const o = st0().so, sc = clone(S.scores), old = JSON.stringify(sc.q.d_solo || null); sc.q.d_solo = Object.fromEntries(o.list.filter(id => o.v[id] === 'fail').map(id => [id, -SOLO_FINE])); sc.rq.d_solo = -1; if (JSON.stringify(sc.q.d_solo) !== old) saveScores(sc); },
  soloWipe() { if (!S.scores.q.d_solo) return; const sc = clone(S.scores); delete sc.q.d_solo; delete sc.rq.d_solo; saveScores(sc); },
  soloEnd() { const o = st0().so; S.state = Object.assign({}, st0(), { so: { list: o.list, names: o.names, kids: [], v: o.v, w: {}, k: 0, done: true } }); H.begin(); },
  soloSkip() { if (ui.arm !== 'solo') { ui.arm = 'solo'; render(); clearTimeout(armT); armT = setTimeout(() => { ui.arm = false; schedule(); }, 4000); return; } ui.arm = false; H.soloWipe(); S.state = Object.assign({}, st0(), { so: null }); H.begin(); },
  soloSwitch() { S.solo = { on: !(S.solo || {}).on, m: soloForm() }; store.set('host/solo', S.solo).then(() => toast(S.solo.on ? 'Pre-show missions are on.' : 'Pre-show missions are off.'), saveErr); render(); },
  soloSave() { S.solo = { on: !!(S.solo || {}).on, m: soloForm() }; store.set('host/solo', S.solo).then(() => toast('Missions saved.'), saveErr); schedule(); }
};
const soloForm = () => soloRows().map((x, i) => { const t = $('#solot' + i), p = $('#solop' + i); return { n: x.n, t: t ? t.value.trim().slice(0, 300) : x.t, p: p ? p.value : x.p }; });

// Keep the whole screenshot, only smaller. Never cropped: the names and times are the evidence.
function uploadProof(el) {
  const f = el.files && el.files[0], n = el.dataset.evid; if (!f) return; const img = new Image(), url = URL.createObjectURL(f);
  img.onload = () => {
    let k = Math.min(1, 1100 / img.width, 1300 / img.height), q = .85, d; URL.revokeObjectURL(url);
    do { const cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); d = cv.toDataURL('image/jpeg', q); q -= .1; if (q < .5) { q = .75; k *= .8; } } while (d.length > 330000);
    store.set('host/ev_' + n, { d }).then(() => { S.proof = Object.assign({}, S.proof, { [n]: { d } }); toast('Locked in the safe.'); render(); }, saveErr);
  };
  img.onerror = () => { URL.revokeObjectURL(url); toast('That file isn\u2019t a picture I can read. Try a screenshot.'); }; img.src = url;
}

/* ---------- the guessers' buttons ---------- */
const SOLO_P = {
  soloGuess() { const [k, id] = soloAt(), el = $('#sg_' + id), v = el ? el.value.trim().replace(/\s+/g, ' ').slice(0, 100) : ''; if (k !== 'guess') return; if (!v) return toast('Type a guess first, or tap No idea.'); ui.sg = ''; upd({ so: Object.assign({}, privOf(me.id).so, { [id]: { t: v } }) }); buzz([30, 30, 110]); },
  soloNo() { const [k, id] = soloAt(); if (k !== 'guess') return; ui.sg = ''; upd({ so: Object.assign({}, privOf(me.id).so, { [id]: { no: 1 } }) }); buzz(60); },
  soloEdit() { ui.sg = soloAt()[1]; render(); }
};

/* ---------- the TV ---------- */
const soloEnv = (id, cls) => '<div class="env ' + (cls || '') + '"><i class="ebk"></i><i class="efl"></i><i class="efr"></i><i class="flap"></i><i class="seal">?</i><b>' + esc(pname(id)) + '</b></div>';
const soloCap = t => S.config.mute ? '<p class="halfsay">' + esc(t) + '</p>' : '';
const soloCards = (o, of) => '<div class="tales">' + o.list.filter(x => x !== of).map(x => { const g = o.g[x], m = g.ok === undefined ? '' : g.ok ? ' ok' : ' no'; return '<div class="tale' + m + '">' + who(x) + '<p>' + (g.no ? 'No idea' : '\u201c' + esc(g.t) + '\u201d') + '</p>' + (m ? '<strong><i aria-hidden="true">' + (g.ok ? '\u2713' : '\u2717') + '</i>' + (g.ok ? 'Right' : 'Wrong') + '</strong>' : '') + '</div>'; }).join('') + '</div>';
/* The big moment: the seal cracks, the flap swings up, and the letter slides out from between the back and the front of the envelope, then fills the screen. */
const soloLetter = (id, m) => '<div class="unseal"><div class="env opening-env" aria-hidden="true"><i class="ebk"></i><i class="flap"></i></div><article class="order"><span class="ostamp" aria-hidden="true">Top secret</span><p class="oto"><b>' + esc(pname(id)) + '</b>, for your eyes only</p><p class="oset">Sir Adam has set you a mission, and it isn\u2019t optional:</p><p class="omis' + (m.length > 170 ? ' xl' : m.length > 90 ? ' lg' : '') + '">' + esc(m) + '</p><p class="osolo">This is a solo mission. No helpers. No hints. Deny everything.</p><footer><span class="ook">\u2713 Do it alone: start on 0</span><span class="obad">\u2717 Fail or get caught: start on \u2212' + SOLO_FINE + '</span><i class="oseal"><img src="assets/sir-adam.jpg" alt=""></i></footer></article><div class="env opening-env front" aria-hidden="true"><i class="efl"></i><i class="efr"></i><i class="ebt"></i><i class="seal l">?</i><i class="seal r">?</i></div></div>';
function soloTv() {
  const o = st0().so, [k, id] = soloAt(), n = id ? esc(pname(id)) : '', wrap = (cls, h) => '<section class="unf u-' + cls + '">' + h + '</section>', l = i => Math.max(0, i);
  if (k === 'accuse') return wrap(k, ruleTitle('Unfinished Business') + '<div class="envs">' + o.list.map(x => soloEnv(x)).join('') + '</div><p class="ulead">The grown-ups had secret missions.</p><p class="urow"><span class="uok">Passed: start on 0</span><span class="uno">Failed: start on \u2212100</span></p>' + soloCap(UNF.open[l(Math.min(2, ui.line + 1))]));
  if (k === 'wit') { const a = o.w[id]; return wrap(k, ruleTitle(n + ', the witness') + '<div class="champ">' + av(id) + '</div>' + (a ? '<p class="stamp ' + (a === 'no' ? 'yes' : 'no') + '">' + (a === 'no' ? 'Knew nothing!' : 'Knew something!') + '</p>' : '<p class="ulead">Did you know anything about this?</p>') + soloCap(a ? soloReply(id) : UNF.ask[spokenName(id)] || 'Answer out loud!')); }
  if (k === 'env') return wrap(k, ruleTitle(n + ', stand up!') + '<div class="envs">' + o.list.map(x => soloEnv(x, x === id ? 'fwd' : o.v[x] ? 'used' : 'back')).join('') + '</div>' + soloCap(UNF.env[o.names[id]]));
  if (k === 'guess') return wrap(k, ruleTitle('What was ' + n + '\u2019s mission?') + soloEnv(id) + '<div class="crew">' + soloIn().map(x => '<div class="mem' + (soloSaid(x, id) ? ' in' : '') + '">' + av(x) + '<b>' + esc(pname(x)) + '</b><em>' + (soloSaid(x, id) ? '\u2713 Finished' : 'Thinking') + '</em></div>').join('') + '</div><p class="ulead">' + (soloIn().every(x => soloSaid(x, id)) ? 'The guesses are in!' : 'Guess on your phone. <b class="soloclk">' + soloLeft() + '</b>') + '</p>' + soloCap(soloTurn('guess')));
  if (k === 'show') return wrap(k, ruleTitle('The guesses') + soloEnv(id) + soloCards(o, id) + soloCap(soloTurn('show')));
  if (k === 'open') return wrap(k + (o.m ? ' ripped' : ' drum'), (o.m ? '' : ruleTitle('Drum roll, please!')) + (o.m ? soloLetter(id, o.m) : soloEnv(id, 'shake')) + (o.list.length > 1 ? soloCards(o, id) : ''));
  if (k === 'evid') {
    const ex = 'Exhibit ' + 'ABCDEF'[o.list.indexOf(id)], safe = '<div class="safe' + (o.sf ? ' cracked' : '') + '" aria-hidden="true"><div class="sin"></div><div class="sdoor"><i class="dial"></i><i class="wheel"></i><b>Top secret</b></div></div>';
    return !o.sf ? wrap(k, ruleTitle('The evidence') + safe + '<p class="ulead">Did ' + n + ' even try? It\u2019s locked in the safe.</p>' + soloCap(soloSafeSay('safe'))) : wrap(k + ' unlocked', safe + '<figure class="proof n' + soloProofs(o.names[id]).length + '"><figcaption><b>' + ex + '</b> ' + n + '</figcaption><div>' + soloProofs(o.names[id]).map(x => '<img src="' + esc(soloProof(x)) + '" alt="The evidence: a screenshot of the family group chat">').join('') + '</div></figure>');
  }
  if (k === 'verdict') return wrap(k, ruleTitle('Did they pull it off?') + '<div class="case">' + av(id) + '<h1>' + n + '</h1></div><div class="letter"><small>The mission was</small><b>' + esc(o.m) + '</b></div><p class="ulead">Talk it over, out loud. ' + esc(hostName()) + ' has the final word.</p>' + soloCap(soloTurn('verdict')));
  if (k === 'stamp') { const p = o.v[id] !== 'fail'; return wrap(k, '<div class="case' + (p ? ' up' : '') + '">' + av(id) + '<h1>' + n + '</h1></div><p class="stamp ' + (p ? 'yes' : 'no') + '">' + (p ? 'Passed!' : 'Failed!') + '</p><p class="ulead">' + n + ' starts on <b>' + (p ? '0' : '\u2212' + SOLO_FINE) + '</b></p>' + soloCap(soloLine(id))); }
  const up = soloUp(), l2 = soloOrder(), seen = new Set(l2.slice(0, up)); // they keep their places on the screen, and light up in turn
  return wrap('final', ruleTitle('Starting scores') + '<div class="starts n' + (l2.length > 6 ? 'many' : 'few') + '">' + order().map(x => { const f = soloFailed(x), on = seen.has(x); return '<div class="' + (on ? f ? 'bad on' : 'on' : '') + (l2[up - 1] === x ? ' new' : '') + '">' + av(x) + '<b>' + esc(pname(x)) + '</b><strong>' + (on ? f ? '\u2212' + SOLO_FINE : '0' : '?') + '</strong></div>'; }).join('') + '</div>' + (up > l2.length ? soloCap(soloEndLine()) : ''));
}
const soloEndLine = () => { const o = st0().so; return o.list.some(soloFailed) ? o.kids.length ? UNF.some : '' : UNF.none; };
// What the TV plays. Only four effects: a drum roll, an envelope rip, a cheer and a sad trombone.
function soloCue() {
  const o = st0().so, [k, id] = soloAt();
  if (k === 'accuse') return narrate(UNF.open.slice(1), UNF.open[0], 1300);
  if (k === 'wit') { const a = o.w[id], t = UNF.ask[spokenName(id)], first = o.kids[0] === id; return a ? narrate([], soloReply(id), 400) : first ? narrate(t ? [t] : [], UNF.first, 700) : t ? narrate([], t, 700) : hush(); }
  if (k === 'env') return narrate([], UNF.env[o.names[id]], 900);
  if (k === 'guess' || k === 'show' || k === 'verdict') return narrate([], soloTurn(k), 700);
  if (k === 'open') return Sound.play(o.m ? 'rip' : 'drum'); if (k === 'evid') { if (!o.sf) return narrate([], soloSafeSay('safe'), 1000); Sound.play('drum'); return narrate([], soloSafeSay('out'), 4700); }
  if (k === 'stamp') { const p = o.v[id] !== 'fail'; Sound.play(p ? 'cheer' : 'trombone'); if (p) confetti(); else Burst.fire('naughty', innerWidth * .5, innerHeight * .55, 70); return narrate([], soloLine(id), p ? 1700 : 2100); }
  const up = soloUp(), l = soloOrder(), who1 = l[up - 1]; if (!up) return Sound.play('drum'); if (up > l.length) { const t = soloEndLine(); if (!o.list.some(soloFailed)) { Sound.play('cheer'); confetti(); } return t ? narrate([], t, o.list.some(soloFailed) ? 300 : 1500) : undefined; }
  if (soloFailed(who1)) { Sound.play('trombone'); Burst.fire('naughty', innerWidth * .5, innerHeight * .6, 60); }
}

/* ---------- the phones ---------- */
function soloPhone(h) {
  const o = st0().so, [k, id] = soloAt(), adult = o.list.includes(me.id), mine = id === me.id, n = id ? esc(pname(id)) : '', eyes = 'Eyes on the TV!';
  const say = (t, p, cls, top) => page(h, '<div class="pph upn ' + (cls || '') + '">' + (top || '') + '<h1>' + t + '</h1><p class="big">' + p + '</p></div>', '', { nodock: true, cls: 'howto' }), face = id ? introFrame(id) : '';
  if (k === 'accuse') return adult ? say('Act natural.', 'Say nothing. Admit nothing.', '', '<div class="uem" aria-hidden="true">\ud83e\udd2b</div>') : say('Ooh, the grown-ups are in trouble.', eyes, '', '<div class="uem" aria-hidden="true">\ud83d\ude2e</div>');
  if (k === 'wit') return o.w[id] ? say(o.w[id] === 'no' ? 'Knew nothing!' : 'Knew something!', mine ? 'Thank you. You can sit back now.' : eyes, '', face) : mine ? say('It\u2019s your turn!', 'Answer out loud. There\u2019s nothing to tap.', 'me', face) : say('Shh! ' + n + ' is a witness', 'Listen to the answer.', '', face);
  if (k === 'env') return mine ? say('That\u2019s you!', 'Stand up. Look innocent.', 'me', face) : say('It\u2019s ' + n + '\u2019s turn', eyes, '', face);
  if (k === 'guess') {
    if (mine) return say('Keep a straight face', 'They\u2019re guessing what your mission was.', '', face); if (!adult) return say('The grown-ups are telling tales', 'They\u2019re guessing what ' + n + '\u2019s mission was.', '', face);
    const g = soloSaid(me.id, id); if (g && ui.sg !== id) return page(h, '<div class="pph upn"><h1>Sent!</h1><p class="big">' + (g.no ? 'You said: No idea' : '\u201c' + esc(g.t) + '\u201d') + '</p><p>Everyone sees it soon. Look at the TV.</p><button class="alt" data-act="soloEdit">Change my guess</button></div>', '', { nodock: true, cls: 'howto' });
    return page(h, '<div class="pph upn ug"><h1>What was ' + n + '\u2019s secret mission?</h1><label class="sr" for="sg_' + esc(id) + '">Your guess</label><textarea id="sg_' + esc(id) + '" rows="3" maxlength="100" placeholder="I think they had to\u2026">' + esc(g && g.t || '') + '</textarea><button class="go" data-act="soloGuess">Send my guess</button><button class="alt" data-act="soloNo">No idea</button></div>', '', { nodock: true, cls: 'howto' });
  }
  if (k === 'show') return say('The guesses are in', eyes, '', face);
  if (k === 'open') { const g = o.m && o.g[me.id]; return !o.m ? say('Drum roll\u2026', eyes, '', face) : g ? say(g.ok ? '\u2713 Right!' : '\u2717 Wrong!', g.ok ? 'You saw straight through ' + n + '.' : 'Not even close. Look at the TV.', g.ok ? 'gd' : 'bd', face) : say(mine ? 'Your secret is out!' : 'It\u2019s open!', eyes, '', face); }
  if (k === 'evid') return say(mine ? 'There\u2019s evidence!' : 'The evidence', mine ? 'Too late to delete it now.' : eyes, mine ? 'me' : '', face);
  if (k === 'verdict') return say(mine ? 'Did you pull it off?' : 'Did ' + n + ' pull it off?', mine ? 'Plead your case, out loud.' : 'Say what you think, out loud.', mine ? 'me' : '', face);
  if (k === 'stamp') { const p = o.v[id] !== 'fail'; return say(p ? 'Passed!' : 'Failed!', (mine ? 'You start on ' : n + ' starts on ') + (p ? '0' : '\u2212' + SOLO_FINE) + '.', p ? 'gd' : 'bd', face); }
  const on = soloOrder().slice(0, soloUp()).includes(me.id), f = soloFailed(me.id); return on ? say('You start on ' + (f ? '\u2212' + SOLO_FINE : '0'), f ? 'Plenty of time to catch up. Probably.' : adult ? 'You got away with it.' : 'Nothing to pay back. Well done, you.', f ? 'bd' : 'gd', introFrame(me.id)) : say('Starting scores', eyes, '', introFrame(me.id));
}

/* ---------- the host page ---------- */
function soloHost() {
  const o = st0().so, [k, id] = soloAt(), n = id ? esc(pname(id)) : '', steps = soloSteps(o), nx = steps[o.k + 1], gs = id && k !== 'wit' ? soloIn() : [], gn = names(gs), h1 = id && k !== 'wit' ? '<div class="umis"><small>Only you can see this. ' + n + '\u2019s mission</small><b>' + esc(soloText(id)) + '</b></div>' : '';
  let t = '', say = '', tv = '', ph = '', wait = '', extra = '', voice = [], bar = '';
  const nextName = !nx ? '' : nx[0] === 'wit' ? 'Next: ask ' + esc(pname(nx[1])) : nx[0] === 'env' ? 'Next: ' + esc(pname(nx[1])) + '\u2019s envelope' : nx[0] === 'final' ? 'Show the starting scores' : 'Next', go = (l, x) => btn('soloNext', l, 'go', x ? ' disabled' : '');
  const marks = edit => gs.map(x => { const g = soloSaid(x, id), m = soloMark(x, id); return '<li>' + who(x) + '<span class="gt">' + (!g ? '<em>' + (k === 'guess' ? 'Still thinking' : 'No guess, so it\u2019s wrong') + '</em>' : g.no ? 'No idea <em>(counts as wrong)</em>' : '\u201c' + esc(g.t) + '\u201d') + '</span>' + (g && !g.no && edit ? '<span class="row">' + btn('soloRight', (m === true ? '\u2713 ' : '') + 'Right', 'sm ' + (m === true ? 'pick' : 'alt'), ' data-id="' + esc(x) + '" aria-pressed="' + (m === true) + '"') + btn('soloWrong', (m === false ? '\u2713 ' : '') + 'Wrong', 'sm ' + (m === false ? 'pick' : 'alt'), ' data-id="' + esc(x) + '" aria-pressed="' + (m === false) + '"') + '</span>' : '') + '</li>'; }).join('');
  if (k === 'accuse') { t = 'The accusation'; voice = UNF.open; say = 'Say nothing. Look slowly at each grown-up, one at a time.'; tv = 'A dark stage and ' + plural(o.list.length, 'sealed envelope') + '.'; ph = 'Grown-ups: \u201cAct natural.\u201d Children: \u201cOoh, the grown-ups are in trouble.\u201d'; bar = go(nextName); }
  if (k === 'wit') {
    const a = o.w[id], c = (l, v) => btn('soloWit', (a === v ? '\u2713 ' : '') + l, a === v ? 'pick' : 'alt', ' data-k="' + v + '" aria-pressed="' + (a === v) + '"');
    t = 'Ask ' + n; voice = (o.kids[0] === id ? [UNF.first] : []).concat(UNF.ask[spokenName(id)] || []); say = a === 'yes' ? 'Ask ' + n + ': \u201cWho told you?\u201d Then tap that grown-up below.' : '\u201c' + n + ', did you know anything about this?\u201d'; tv = a ? n + (a === 'no' ? ' knew nothing.' : ' knew something.') : n + '\u2019s picture and the question.'; ph = n + ' is told to answer out loud. There\u2019s nothing to tap.'; wait = a ? '' : n + ' to answer out loud, then you to tap the answer';
    extra = '<div class="card"><h2>What did ' + n + ' say?</h2><div class="row">' + c('Knew nothing', 'no') + c('Knew something', 'yes') + '</div></div>' + (a === 'yes' ? '<div class="card alert needs"><p class="tagl">Only you can see this</p><h2>Ask ' + n + ' who told them, then tap that person</h2><div class="row">' + o.list.map(x => btn('soloBlabbed', (soloBlab(x) ? '\u2713 ' : '') + esc(pname(x)) + (soloBlab(x) ? ' blabbed' : ''), '', ' data-id="' + esc(x) + '" aria-pressed="' + soloBlab(x) + '"')).join('') + '</div><p>It\u2019s only a reminder for when you judge them. Nobody loses points yet.</p></div>' : ''); bar = go(a ? nextName : 'Tap ' + n + '\u2019s answer first', !a);
  }
  if (k === 'env') { t = n + '\u2019s envelope'; voice = [UNF.env[o.names[id]]]; say = 'Get ' + n + ' to stand up. Don\u2019t read the mission out yet.'; tv = n + '\u2019s sealed envelope.'; ph = n + ' is told to stand up. Everyone else watches the TV.'; bar = go(gs.length ? 'Start the guessing' : 'Open the envelope'); }
  if (k === 'guess') { const left = soloLeft(), todo = gs.filter(x => !soloSaid(x, id)); t = 'Guess ' + n + '\u2019s mission'; voice = [soloTurn('guess')]; say = 'Tell ' + gn + ' to type a guess. Tell ' + n + ' to say nothing.'; tv = 'Only who has finished. Not what they typed.'; ph = gn + ': a box for the guess, and No idea. Everyone else waits.'; wait = todo.length ? names(todo) : ''; extra = '<div class="card">' + h1 + '<h2>The guesses, live</h2><ul class="umarks">' + marks(true) + '</ul></div>'; bar = go(todo.length && left ? 'Thinking time: <b class="soloclk">' + left + '</b>' : todo.length ? 'Show the guesses anyway' : 'Show the guesses', todo.length && left); }
  if (k === 'show') { const todo = gs.filter(x => soloMark(x, id) === undefined); t = 'The guesses are on the TV'; voice = [soloTurn('show')]; say = 'Read the guesses out. Take your time. Then open the envelope.'; tv = 'The guesses, with no marks.'; ph = '\u201cEyes on the TV!\u201d'; wait = todo.length ? 'you to mark ' + names(todo) + '\u2019s guess' : ''; extra = '<div class="card">' + h1 + '<h2>Right or wrong?</h2><ul class="umarks">' + marks(true) + '</ul></div>'; bar = go(todo.length ? 'Mark the guesses first' : 'Open the envelope', todo.length); }
  if (k === 'open') { t = o.m ? 'The envelope is open' : 'Drum roll\u2026'; say = o.m ? 'Read the mission out yourself: the voice won\u2019t. Then ask ' + n + ' for the evidence.' : 'Point at the TV.'; tv = o.m ? 'The mission' + (gs.length ? ', and a tick or a cross on each guess.' : '.') : 'The envelope, still shut.'; ph = o.m && gs.length ? gn + ' can see if they were right.' : '\u201cEyes on the TV!\u201d'; extra = '<div class="card">' + (o.m ? '<div class="umis"><small>Read this out</small><b>' + esc(o.m) + '</b></div>' : h1) + (gs.length ? '<ul class="umarks">' + marks(true) + '</ul>' : '') + '</div>'; bar = o.m ? go(nx && nx[0] === 'evid' ? 'Next: the evidence' : 'Did they pull it off?') : btn('soloOpen', 'Skip the drum roll', 'alt'); }
  if (k === 'evid') { const pics = soloProofs(o.names[id]); voice = [soloSafeSay(o.sf ? 'out' : 'safe')]; t = o.sf ? 'The evidence is out' : n + '\u2019s evidence'; say = o.sf ? 'Talk them through it. It proves ' + n + ' tried. Whether they got away with it is still up to you.' : 'Tell them you\u2019ve kept proof, locked away since it happened. Then open the safe.'; tv = o.sf ? (pics.length > 1 ? 'Both screenshots, side by side.' : 'The screenshot, full size.') : 'A locked safe.'; ph = 'The picture never goes to the phones.'; extra = '<div class="card">' + (o.sf ? '' : '<p class="tagl">Only you can see this for now</p>') + '<div class="row">' + pics.map(x => '<img class="proofsm" src="' + esc(soloProof(x)) + '" alt="' + n + '\u2019s evidence">').join('') + '</div></div>'; bar = o.sf ? go('Did they pull it off?') : btn('soloSafe', 'Open the safe', 'go') + btn('soloNext', 'Don\u2019t show it', 'alt'); }
  if (k === 'verdict') {
    const got = gs.filter(x => soloMark(x, id) === true); t = 'Did ' + n + ' pull it off?'; voice = [soloTurn('verdict')]; say = 'Agree it out loud as a family. Check the group chat if you need to. Then tap the verdict.'; tv = 'The mission, and \u201cDid they pull it off?\u201d'; ph = 'Everyone is told to say what they think, out loud.'; wait = 'you to decide';
    extra = (got.length ? '<div class="card alert needs"><h2>They were caught! ' + names(got) + ' guessed right</h2><p>You still decide.</p></div>' : '') + (soloBlab(id) ? '<div class="card alert needs"><h2>' + n + ' blabbed to the children</h2><p>You marked this earlier. You still decide.</p></div>' : '') + '<div class="card">' + h1 + '<p>They fail if they didn\u2019t do it, got caught, had help, or let the children find out.</p></div>';
    bar = btn('soloPass', 'Passed: start on 0', 'go') + btn('soloFail', 'Failed: start on \u2212100', 'go fail');
  }
  if (k === 'stamp') { const p = o.v[id] !== 'fail'; t = n + (p ? ' passed' : ' failed'); voice = [soloLine(id)]; say = p ? 'Lead the applause. Look suspicious.' : 'Shake your head slowly.'; tv = p ? 'Passed! Starts on 0.' : 'Failed! Starts on \u2212100.'; ph = 'The same as the TV.'; extra = '<p class="hint">Wrong verdict? Press Back and choose again.</p>'; bar = go(nextName); }
  if (k === 'final') {
    const l = soloEndLine(), done = soloUp() > order().length; t = 'The starting scores'; voice = l ? [l] : []; say = done ? 'Remind them it\u2019s only a game. Then start round 1.' : 'Let the scores land.'; tv = 'Everybody\u2019s starting score, with the minus 100s last.'; ph = 'Each player\u2019s own starting score, once it\u2019s been on the TV.';
    extra = '<div class="card"><h2>Already added to the scores</h2><p>You don\u2019t need to change anything by hand. If you change your mind, the score corrects itself.</p>' + soloFixes() + '</div>'; bar = btn('soloEnd', 'Start round 1', 'go');
  }
  const b = '<div class="card head"><p>Unfinished Business, step ' + (o.k + 1) + ' of ' + steps.length + '</p><h1>' + t + '</h1></div>' + (['wit', 'guess', 'show', 'open', 'evid', 'verdict'].includes(k) ? extra : '') + '<div class="card"><h2>What to say</h2><p class="big">' + say + '</p>' + (wait ? '<p class="uwait"><b>Waiting for:</b> ' + wait + '</p>' : '') + '</div>' + (['wit', 'guess', 'show', 'open', 'evid', 'verdict'].includes(k) ? '' : extra) + '<div class="card"><h2>What everyone can see and hear</h2><dl class="usee"><dt>TV</dt><dd>' + tv + '</dd><dt>Phones</dt><dd>' + ph + '</dd>' + (voice.length ? '<dt>The voice</dt><dd>' + voice.map(esc).join('<br>') + '</dd>' : '') + '</dl></div>';
  return [b, bar + (o.k ? btn('soloBack', 'Back', 'alt') : '') + (k === 'final' ? '' : btn('soloSkip', ui.arm === 'solo' ? 'Tap again: skip, no penalties' : 'Skip all of this', 'alt'))];
}
const soloFixes = () => { const o = st0().so || {}; return '<ul class="umarks">' + (o.list || []).filter(id => o.v[id]).map(id => '<li>' + who(id) + '<span class="gt">' + (o.v[id] === 'fail' ? 'Failed: \u2212100' : 'Passed: 0') + '</span>' + btn('soloFix', o.v[id] === 'fail' ? 'Change to Passed' : 'Change to Failed', 'sm alt', ' data-id="' + esc(id) + '"') + '</li>').join('') + '</ul>'; };
function soloAdmin() {
  const on = !!(S.solo || {}).on, o = st0().so;
  return '<div class="card"><h2>Pre-show missions</h2><p>The grown-ups\u2019 secret missions, for <b>Unfinished Business</b>, just before round 1. Only this page can see them until each envelope opens. They stay saved when you start or reset the show.</p><p class="big">' + (on ? 'On' : 'Off') + '</p><div class="row">' + btn('soloSwitch', on ? 'Turn it off' : 'Turn it on', on ? 'alt' : '', ' aria-pressed="' + on + '"') + '</div></div>' +
    soloRows().map((x, i) => { const id = soloId(x); return '<div class="card"><h2>' + x.n + '</h2><label for="solot' + i + '">The mission<textarea id="solot' + i + '" rows="3" maxlength="300" data-solo="1">' + esc(x.t) + '</textarea></label><label for="solop' + i + '">Which player is this?<select id="solop' + i + '" data-solo="1"><option value="">Whoever joins as ' + x.n + '</option>' + order().map(p => '<option value="' + esc(p) + '"' + (x.p === p ? ' selected' : '') + '>' + esc(pname(p)) + (S.players[p].bot ? ' (test player)' : '') + '</option>').join('') + '</select></label><p class="hint">' + (!x.t.trim() ? 'No mission yet, so ' + x.n + ' will be skipped.' : id ? '\u2713 Matched to ' + esc(pname(id)) + (S.players[id].bot ? ', a test player' : '') + '.' : x.n + ' hasn\u2019t joined, so they\u2019d be skipped. If the name is spelt differently, pick the player above.') + '</p>' + (soloProofs(x.n).length ? '<p><b>Evidence:</b> locked in the safe. Only you can see it.</p>' : '') + [x.n, x.n + '2'].map((k, z) => { const d = soloProof(k); return !d && z && !soloProof(x.n) ? '' : '<div class="proofed">' + (d ? '<img class="proofsm" src="' + esc(d) + '" alt="' + x.n + '\u2019s evidence, picture ' + (z + 1) + '">' + btn('proofOff', 'Remove this picture', 'sm alt', ' data-id="' + k + '"') : '') + '<label for="evid' + i + (z ? 'b' : '') + '">' + (d ? 'Swap this picture' : z ? 'Add a second picture (optional)' : 'Add evidence: a screenshot (optional)') + '<input id="evid' + i + (z ? 'b' : '') + '" type="file" accept="image/*" data-evid="' + k + '"></label></div>'; }).join('') + '</div>'; }).join('') +
    '<div class="card"><p>Changes save by themselves when you leave a box.</p>' + btn('soloSave', 'Save the missions') + '</div>' + (o && o.done && o.list.some(id => o.v[id]) ? '<div class="card"><h2>Tonight\u2019s verdicts</h2><p>Change one and the score corrects itself.</p>' + soloFixes() + '</div>' : '');
}
