'use strict';
/* The Naughty or Nice Show.
   One file runs all three screens: the host page, the big screen (TV) and the phones.
   The host page is in charge. It writes the state of the game, and every other screen draws what it reads. */

const TYPES = {
  picture:   { mc: true, secs: 60, solo: true, gen: true, how: ['A picture is hidden under wrapping paper', 'The paper comes off bit by bit', 'Right scores 100, plus up to 100 for locking in early. One go only'] },
  emoji:     { mc: true, secs: 60, solo: true, how: ['The picture clue starts very blurry', 'Pick the film, song or story as it clears', 'Right scores 100, plus up to 100 for speed'] },
  naughty:   { mc: true, secs: 60, gen: true, how: ['Santa reads out a crime and the evidence', 'The evidence is a real snack or worst present from someone here', 'Guess right for 100, plus up to 100 for speed. If it is you, look innocent: score 40 for everyone you fool'] },
  fib:       { secs: 60, how: ['Type a fake answer that sounds real', 'Then find the true one for 100 points, plus up to 100 for speed', 'Score 75 for every person who falls for yours'] },
  doodle:    { mc: true, secs: 60, gen: true, how: ['One person draws on their phone. It shows on the TV', 'Guess it right for 100 points, plus up to 100 for speed', 'The artist scores 50 for every right guess'] },
  lightning: { secs: 60, solo: true, how: ['True or false, one after another', 'Right scores 30, wrong costs 10', 'One clock for the whole round, so keep tapping'] }
};
const MAX_PLAYERS = 12, MIN_SECS = 60, WRITE_SECS = 60, ACCUSE_SECS = 25, RX = ['😂', '🎉', '😱', '👏', '💩'];
const BOTS = [['Test Holly', 'elf', 'Pickled onion crisps', 'A single sock', 'Dancing Queen', 'Literally', 'Move everyone\u2019s furniture two inches'], ['Test Noel', 'cat', 'Cheese straight from the fridge', 'Nose hair trimmers', 'Baby Shark', 'In a minute', 'Ride the lift at a fancy hotel'], ['Test Robin', 'yeti', 'Jelly babies, heads first', 'A calendar for last year', 'Bohemian Rhapsody', 'Oh my days', 'Eat everyone\u2019s chips'], ['Test Carol', 'sprout', 'Cold pizza', 'Bath salts from a petrol station', 'The theme from a cartoon', 'Where are my keys?', 'Haunt the neighbours']];
// The host's rehearsal uses stand-ins for the family, so their introductions and speeches play. The public practice page keeps the made-up names above. The last value is whether they count as a child.
const FAMILY = [['Michelle', 'cat', 'Cheese straight from the fridge', 'A novelty oven glove', 'Dancing Queen', 'Has anyone seen my tea?', 'Have a bath in peace', false], ['Grace', 'penguin', 'Pickled onion crisps', 'A single sock', 'Last Christmas', 'What are we doing?', 'Eat everyone\u2019s chips', false], ['Lila', 'star', 'Jelly babies, heads first', 'A calendar for last year', 'Baby Shark', 'Actually...', 'Sneak on stage at a big show', true], ['Amber', 'reindeer', 'Cold pizza', 'Bath salts', 'Bohemian Rhapsody', 'Watch this!', 'Score a goal at Wembley', true]];
const EVIDENCE = { snack: ['Crumbs found at the scene', 'Crumbs'], present: ['Motive: still cross about once being given', 'Worst present'], song: ['The suspect was heard singing', 'Heard singing'], ghost: ['The suspect once said: if I were invisible, I would', 'If invisible, they would'] };
const ASKS = [['snack', 'Your favourite snack', 'Such as: cheese puffs'], ['present', 'The worst present you have ever been given', 'Such as: one sock'], ['song', 'The song you sing when nobody is listening', 'Such as: Dancing Queen'], ['ghost', 'If you were invisible for a day, what would you do first?', 'Such as: eat everyone\u2019s chips'], ['phrase', 'Something you say far too often', 'Such as: in a minute!']];
const NEED = { snack: 'Santa needs to know your favourite snack.', present: 'Tell Santa about your worst present. Stuck? Make one up.', song: 'Name that song! Stuck? Make one up.', ghost: 'What would you do if you were invisible? Stuck? Make one up.', phrase: 'What do you say far too often? Stuck? Ask your family. They know.' };
const QUIPS = {
  host: ['Everybody clap! Louder!', 'He paid me to say that.'],
  meet: ['I know what you did in July.', 'What a line-up. Hide the biscuits.'],
  burst: ['Up! Up! Up!', 'Move like the sprouts are coming!', 'I have seen snowmen move faster!'],
  half: ['Who ate my mince pie?', 'I am just resting my eyes.', 'Save me a sausage roll!'],
  burstend: ['Magnificent. And slightly worrying.', 'Somebody has been training for this.', 'I nearly fell off my sleigh.'],
  open: ['Quick as you can!', 'Go! Go! Go!', 'Faster than a greased reindeer!', 'No conferring. I am watching.', 'Fingers at the ready!', 'I have a list, you know.', 'Trust nobody. Especially Grandma.'],
  all: ['Everyone got it? Suspicious.', 'Look at you clever puddings!', 'Straight on the nice list!'],
  some: ['Some of you are sharp. The rest of you brought snacks.', 'Not bad. Not great. Festive.', 'A few red noses in here.', 'The elves are giggling at somebody.'],
  none: ['Nobody? Not one of you? Coal all round.', 'I have met brighter fairy lights.', 'Even the sprout knew that.'],
  write: ['Lie to me!', 'The best fibs sound a bit boring.', 'Fibbing is allowed for the next minute only.'],
  closed: ['Pens down! Well, thumbs.', 'Too late now!', 'Ooh, the tension.'],
  accuse: ['One of you is a wrong\u2019un.', 'Look into their eyes.'],
  court: ['Do you swear on this mince pie?', 'I see you when you\u2019re sleeping. I saw this too.', 'Look at that face. Would you trust it?', 'Order! Order! And a sherry, please.'],
  courtyes: ['Well I never!', 'Sneaky. I like it.', 'Right under your noses!'], courtno: ['Coal for you!', 'Nice try, cheeky.', 'I have seen better fibs from a sprout.'],
  secrets: ['Time to spill the sprouts.', 'I knew it. I always know.'],
  board: ['On Dasher!', 'Somebody push that sleigh.', 'No overtaking on the roof!']
};

/* ---------- the opening act: the host clicks through these, the TV reads them out one line at a time ---------- */
const HOST_NAME = 'Sir Adam Jinglebaubles';
const hostName = () => S.config.hostName || HOST_NAME, hn = t => t.replace('{host}', hostName());
/* l = the lines read out (each has a recording, so changing one means recording it again).
   c = the picture card that goes with each line: [picture, name, when, how]. Keep these short enough for a child to read. */
const WELCOME = [
  { k: 'hello', t: 'Ho ho ho! Welcome!', i: ['show', 'rounds', 'snack'], l: ['This is The Naughty or Nice Show.', 'Daft rounds. Dirty tricks. One champion.', 'Get a drink, get a snack, and get your phone out.'], say: 'Welcome everybody in. Wait until they have all stopped looking for a charger.' },
  { k: 'host', t: 'Please welcome your host', l: ['He has eaten nine mince pies today, and that was breakfast.', 'He once lost a staring contest with a sprout.', 'His word is final, even when he is wrong.'], say: 'This is your big entrance. Milk it. Bow. Demand more applause.' },
  { k: 'voice', t: 'And me? I\u2019m the Voice', open: 'And me? I\u2019m the Voice.', c: [['tv', 'Forty years in television', 'His career', 'He once stood quite near someone famous.'], ['bet', '\u00a33.87', 'His fee', 'For the whole night. He did ask.'], ['sherry', 'Several sherries', 'His dinner', 'Please don\u2019t top him up.']], l: ['Forty years in television. Tonight, I\u2019m in a living room.', 'They offered me three pounds eighty-seven. I said, is that an hour? They said, no.', 'So I\u2019ve had a sherry. I\u2019ve had several. Let\u2019s get this over with.'], say: 'Look a bit embarrassed about him. Offer him another sherry.' },
  { k: 'meet', t: 'Meet the players', l: ["Time to meet tonight’s players. We asked for the best. These are the ones who turned up."], say: 'The voice introduces everyone, one at a time. Press the button for each player, and get them to stand up.' },
  { k: 'prize', t: 'What you\u2019re playing for', open: 'Now. What you\u2019re all playing for. Not money. Not a car. Not a holiday.', c: [['', 'A chocolate penguin', '', 'Yes, really. One penguin.'], ['', 'The winner keeps him', '', 'Cosy, hollow and very well dressed.'], ['ginger', 'Everyone else', '', 'A couple of chocolate gingerbread men each.']], l: ['It\u2019s a penguin. A chocolate penguin.', 'He\u2019s cosy, he\u2019s hollow, and he\u2019s still the best dressed person in this room.', 'The winner keeps him. Everyone else gets a couple of gingerbread men. One of them has already given up.'], say: 'Keep the prizes hidden. After the drum roll, hold the penguin up like a trophy. Then show them the gingerbread men.' },
  { k: 'play', t: 'How to play', open: 'Right. How to play. I’ll go slowly, for the grown-ups.', c: [['tv', 'Watch the TV', '', 'Questions and pictures show up there.'], ['tap', 'Tap, then lock in', 'Every question', 'Your phone shows what you picked before you lock it in.'], ['fast', 'Be right and quick', '', 'Right gets 100 points. Speed adds up to 100 more.']], l: ['Watch the TV. Answer on your phone.', 'Tap an answer, then tap Lock in. You can\u2019t change it after that.', 'Be right and be quick. Faster means more points.'], say: 'Check everyone can see the TV and has their phone in their hand.' },
  { k: 'tour', t: 'This is your phone', open: 'This is your phone. You\u2019ve stared at it all day, so this should be easy.', c: [['', 'You', '', 'Your name, your score and your place.'], ['', 'The question', '', 'The clock, and your answers. Tap one.'], ['', 'Lock in', '', 'It doesn\u2019t count until you press this.'], ['', 'Your tricks', '', 'Your secret, your snowball and your joker.']], l: ['At the top, your name and your score. Try not to look too disappointed.', 'In the middle, the clock and your answers. Tap one, then press Lock in.', 'Until you lock it in, you\u2019ve done nothing. Story of my life.', 'At the bottom, your secret, your snowball and your joker. That\u2019s it. A child could do it. Two of them will.'], say: 'Hold your own phone up and point at each part. Check nobody is lost.' },
  { k: 'extra', t: 'Watch out for these', open: 'Now, the things that’ll catch you out. And they will.', c: [['gold', 'Golden question', 'Once a round', 'The countdown turns gold. Get it right for double points.'], ['santa', 'Mystery interruption', 'Once a round', 'First to do the challenge wins 100 points!'], ['streak', 'Hot streak', 'Any time', 'Get 3 right in a row for 25 extra points. Keep going to keep earning.']], l: ['Golden question: worth double points.', 'Mystery interruption: when the horn sounds, be the first to do the challenge, and win a hundred points.', 'Three right in a row wins a bonus every time.'], say: 'Warn them that mystery interruptions involve getting off the sofa.' },
  { k: 'mission', t: 'Your secret mission', open: 'Every round, your phone gives you a secret mission.', c: [['', 'Keep it secret', '', 'Don\u2019t show anyone, and don\u2019t tell anyone.'], ['', 'Do it during the round', '', 'While everybody is playing. Don\u2019t get spotted.'], ['', 'Then claim it!', '', 'Open My secret and tap I\u2019ve done it! No claim, no points. It\u2019s worth 50.']], l: ['Secret. As in, don\u2019t tell anyone. I\u2019m looking at this family, and I\u2019m not hopeful.', 'Do it without being spotted.', 'Then, and this is the important bit, claim it. Open My Secret, and press I\u2019ve done it. That\u2019s worth fifty. No claim, no points. I don\u2019t make the rules. I just resent them.'], say: 'This is the one people forget. Make them all say it: no claim, no points!' },
  { k: 'secret', t: 'Beware of the elf', c: [['elf', 'The Secret Elf', 'One player each round', 'Gets 3 goes at pranking phones, and scores for each one. If they don\u2019t get caught, they win 100 points!'], ['accuse', 'The truth comes out', 'After every round', 'Vote for who you think was the elf. Win up to 100 points if you\u2019re right. The fewer who get it, the more it\u2019s worth.']], foot: ['bet', 'Before each round, you also bet on who will win it. Get it right for 75 points.'], l: ['One of you is the Secret Elf. Small hat. Pointy ears. No proper job. The elf gets three goes at ruining somebody\u2019s phone, and scores each time. Upside-down answers, snow, that sort of nonsense.', 'At the end of the round, you all vote on who it was. Catch the elf, and you score. If most of you miss, the elf pockets a hundred. So if it\u2019s you, act natural. For an elf.'], say: 'Look at them all suspiciously, one at a time.' },
  { k: 'power', t: 'Your two tricks', open: 'You get two tricks. Use them on someone you love.', c: [['joker', 'Joker', 'Before a round starts', 'Tap Play my joker now. All your question points are doubled for that round.'], ['snow', 'Snowball', 'Once you\u2019ve locked in', 'Throw it at someone still thinking. It covers their answers for 5 seconds. Win a round and you get another!']], foot: ['', 'Everyone starts with one of each. Choose your victim wisely. They know where you sleep.'], l: ['Joker: doubles your points for one round.', 'Snowball: covers someone\u2019s screen for five seconds. Win a round, and you get another!', 'Choose your victim wisely. They know where you sleep.'], say: 'Remind them they start with one of each, and that winning a round earns another snowball.' },
  { k: 'rules', t: 'House rules', open: 'House rules. I didn’t write them. I just enjoy enforcing them.', i: ['peek', 'sulk', 'trump'], l: ['No peeking at other phones.', 'No sulking. Grown-ups, this means you.', 'Anyone who trumps must own up.'], say: 'Read these very seriously, like a judge.' },
  { k: 'ask', t: 'Any questions?', i: ['ask', 'host', 'ready'], l: ['If you are stuck, confused or suspicious, ask your host.', 'That is {host}. He is the one with the power.', 'All clear? Press I\u2019m ready on your phone.'], say: 'Ask if anyone has questions, and answer them now. You can go on when everyone has pressed ready.' },
  { k: 'vote', t: 'So, are you naughty or nice?', open: 'So, are you naughty or nice? I already know. I’ve been watching you eat.', l: ['Vote on your phone. Be honest. Santa already knows.'], say: 'Let them vote, laugh at the result, then start round 1.' }
];
const ELF1 = ['Sparkle', 'Jingle', 'Tinsel', 'Wobbly', 'Snowy', 'Figgy', 'Twinkle', 'Crumbly', 'Nutmeg', 'Giddy', 'Pickle', 'Bouncy', 'Merry', 'Soggy', 'Cheeky', 'Fluffy'], ELF2 = ['McSprout', 'Bauble-Bottom', 'Puddingpants', 'Gravyboots', 'Snozzlewick', 'Trifletoes', 'Crackerbum', 'Mincepie', 'Von Stocking', 'Snowpants', 'Fizzlewhiskers', 'Candysocks', 'Turkeytrousers', 'Bellybells', 'Frostybritches', 'Gigglemitten'];
// Same name in, same elf out, but no two players share a surname.
function elfName(id) { const used = new Set(); let out = ''; order().some(x => { let h = 7; for (const c of pname(x) + x) h = (h * 33 + c.charCodeAt(0)) >>> 0; let k = h % 16; while (used.has(k)) k = (k + 1) % 16; used.add(k); out = ELF1[(h >>> 5) % 16] + ' ' + ELF2[k]; return x === id; }); return out; }

/* ---------- dealing the secret missions ---------- */
// Children go first and only get easy ones. Grown-ups get the rest, and only dip into the easy ones if theirs run out.
// Nobody shares a mission in the same round, and nothing comes round again until its pile is empty.
function dealMissions(ids, used) {
  const all = S.quiz.missions || [], kids = order().some(kid), easy = all.filter(isEasy), hard = all.filter(m => !isEasy(m)), out = {}, taken = [];
  const draw = piles => { const free = l => l.filter(m => !taken.includes(m)); for (const l of piles.map(l => free(l).filter(m => !used.includes(m))).concat(piles.map(free))) if (l.length) return pick(l); return ''; };
  ids.filter(kid).concat(ids.filter(id => !kid(id))).forEach(id => { const m = draw(!kids ? [all] : kid(id) ? [easy.length > taken.length ? easy : all] : [hard, easy]); out[id] = m; if (m) taken.push(m); });
  return out;
}

/* ---------- scoring ---------- */
const norm = s => String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9]/g, '').replace(/^(the|their|a|an|on|in)(?=.{4})/, '');
const isRight = (q, a) => !!a && a.v !== undefined && a.v === q.answer;
const speed = (id, a) => Math.round(100 * Math.min(1, Math.max(0, a.f || 0)));
/* Points for one question, before the joker. Also says who got it wrong, because the secret elf is paid for that. */
function scoreQ(rd, q) {
  const pts = {}; let wrong = [];
  const ids = Object.keys(S.players);
  if (rd.type === 'lightning') ids.forEach(id => { const v = (ansOf(id, q.id) || {}).v || []; let r = 0, w = 0; q.answers.forEach((t, i) => { if (v[i] === t) r++; else if (v[i] === true || v[i] === false) { w++; wrong.push(id); } }); pts[id] = Math.max(0, 30 * r - 10 * w); });
  else {
    const guessers = ids.filter(id => id !== q.author);
    guessers.forEach(id => { const a = ansOf(id, q.id); if (isRight(q, a)) pts[id] = 100 + speed(id, a); else { pts[id] = 0; wrong.push(id); } });
    if ((rd.type === 'naughty' || rd.type === 'picture') && S.players[q.author]) pts[q.author] = 40 * wrong.filter(id => (ansOf(id, q.id) || {}).v !== undefined).length;
    if (rd.type === 'doodle' && S.players[q.author]) pts[q.author] = 50 * (guessers.length - wrong.length);
    if (rd.type === 'fib') (q.auth || []).forEach((as, i) => as.forEach(au => { if (S.players[au]) pts[au] = (pts[au] || 0) + 75 * guessers.filter(id => id !== au && (ansOf(id, q.id) || {}).v === i).length; }));
  }
  return { pts, wrong };
}
function totals(sc = S.scores) { const t = {}; for (const p in S.players) t[p] = sc.adj[p] || 0; for (const k in sc.q) if (!sc.void[k]) for (const p in sc.q[k]) if (p in t) t[p] += sc.q[k][p]; return t; }

/* ---------- state ---------- */
const blank = () => ({ q: {}, rq: {}, adj: {}, void: {}, streak: {}, wrong: {}, strike: {}, prev: {} });
const S = { state: null, scores: blank(), config: {}, players: {}, answers: {}, priv: {}, secret: {}, signup: {}, draws: {}, pics: {}, quiz: null, gen: null, solo: null, loaded: {} };
const me = { id: null, isHost: false };
const ui = { view: 'play', tab: 'game', ready: false, failed: '', arm: false, tvOn: false, draft: null, dirty: false, er: 0, eq: -1, join: {} };
let armT = 0, clockOff = 0, closing = false, lastKey = '', lastFresh = '', lastHtml = '', raf = 0, lastRx = 0, rolled = 0; const seenRx = {};

const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const now = () => Date.now() + clockOff;
const fmt = n => Number(n).toLocaleString('en-GB').replace('-', '\u2212'); // a proper minus sign
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const pick = a => a[Math.floor(Math.random() * a.length)];
const steady = (a, seed) => { let h = 0; for (const c of String(seed)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return a[h % a.length]; };
const shuffled = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const ordinal = n => { const x = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (x[(v - 20) % 10] || x[v] || x[0]); };

/* ---------- talking to the database ----------
   Each screen asks "anything new?" about twice a second. Private things are only ever sent to the host and their owner.
   If a network blocks the database's own address, everything goes through this website instead (see _redirects). */
const store = { queue: {}, cache: new Map(), seen: new Map(), ver: {}, busy: {}, docCbs: [], colCbs: [], v: 0, base: 0, bad: 0,
  secret() { let k = this.k; try { k = k || localStorage.getItem('nn-id'); } catch (e) {} if (!k) k = [...crypto.getRandomValues(new Uint8Array(24))].map(x => x.toString(16).padStart(2, '0')).join(''); this.k = k; try { localStorage.setItem('nn-id', k); } catch (e) {} return k; },
  async call(fn, body) {
    if (NN.call) return NN.call(fn, body); // the practice version keeps everything on one page
    const go = async i => { const ac = new AbortController(), t = setTimeout(() => ac.abort(), 8000); try { return await fetch(NN.bases[i] + fn, { method: 'POST', signal: ac.signal, headers: { 'Content-Type': 'application/json', apikey: NN.key }, body: JSON.stringify(Object.assign({ secret: this.secret() }, body)) }); } finally { clearTimeout(t); } };
    let r; try { r = await go(this.base); if (r.status === 403 || r.status === 407) throw new Error('blocked'); } catch (e) { const o = (this.base + 1) % NN.bases.length; r = await go(o); if (r.ok) this.base = o; }
    const j = await r.json(); if (!r.ok) throw new Error(j.message || 'failed'); return j;
  },
  async hello(pin) { const t = Date.now(), h = await this.call('nn_hello', { pin: pin || '' }); clockOff = h.time - (t + Date.now()) / 2; me.id = h.id; me.isHost = h.host; return h; },
  async init() { try { await this.hello(); await this.pull(); } catch (e) { return false; } this.loop(); document.addEventListener('visibilitychange', () => { if (!document.hidden) this.pull().catch(() => {}); }); return true; },
  async pull() { const from = this.v, m = await this.call('nn_sync', { since: from }); m.docs.forEach(([p, d, v]) => this.hear(p, d, v)); this.v = Math.max(this.v, m.v); },
  loop() {
    const s = S.state || {}, fast = s.cur && s.cur.type === 'doodle' && s.status === 'open' ? 350 : s.status === 'lobby' ? 1100 : 550;
    setTimeout(async () => { try { await this.pull(); if (this.bad > 3) toast('Back online.'); this.bad = 0; } catch (e) { if (++this.bad === 4) toast('Lost the connection. Trying again.'); } this.loop(); }, document.hidden && ui.view === 'play' ? 3000 : Math.min(4000, fast * (1 + this.bad)));
  },
  async restart() { this.cache.clear(); this.seen.clear(); this.ver = {}; this.v = 0; await this.pull(); },
  hear(p, d, v) { if (v < (this.ver[p] || 0)) return; this.ver[p] = v; if (d === null) this.seen.delete(p); else this.seen.set(p, d); if (!this.busy[p]) this.put(p, d); },
  put(p, d) { if (JSON.stringify(this.cache.has(p) ? this.cache.get(p) : null) === JSON.stringify(d)) return; if (d === null) this.cache.delete(p); else this.cache.set(p, d); this.docCbs.forEach(c => { if (c.path === p) c.cb(d === null ? null : clone(d)); }); this.tell(p); },
  tell(p) { const col = p.split('/')[0]; this.colCbs.forEach(c => { if (c.path === col) c.cb(this.col(col)); }); },
  col(name) { const o = {}; this.cache.forEach((d, p) => { const [c, id] = p.split('/'); if (c === name) o[id] = clone(d); }); return o; },
  set(path, data) {
    data = data === null ? null : clone(data); this.busy[path] = (this.busy[path] || 0) + 1;
    if (data === null) this.cache.delete(path); else this.cache.set(path, data); this.tell(path);
    const run = async () => { try { let r, n = 0; for (;;) { try { r = await this.call('nn_put', { path, data }); break; } catch (e) { if (++n > 2 || /not allowed|full|bad|big|join/.test(e.message)) throw e; await new Promise(k => setTimeout(k, 500 * n)); } } this.hear(path, data, r.v); } finally { if (--this.busy[path] === 0) this.put(path, this.seen.has(path) ? this.seen.get(path) : null); } };
    const p = (this.queue[path] || Promise.resolve()).then(run, run); this.queue[path] = p.catch(() => {}); return p;
  },
  onDoc(path, cb) { this.docCbs.push({ path, cb }); setTimeout(() => cb(this.cache.has(path) ? clone(this.cache.get(path)) : null), 0); },
  onCol(path, cb) { this.colCbs.push({ path, cb }); setTimeout(() => cb(this.col(path)), 0); }
};
let toastT = 0;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 4500); }
const saveErr = () => toast("That didn't save. Check the Wi-Fi and try again.");

/* ---------- reading the game ---------- */
const VERSION = '1.8'; // shown at the bottom of the Admin page. Put it up by one with every live push
const st0 = () => S.state || { status: 'lobby', epoch: 0 };
const live = () => (S.quiz ? S.quiz.rounds : []).filter(r => r.on);
const getRound = i => { const rd = live()[i]; if (!rd) return null; return TYPES[rd.type].gen ? Object.assign({}, rd, { qs: S.gen && S.gen.rid === rd.id && S.gen.e === st0().epoch ? S.gen.qs : [] }) : rd; };
// Sleigh Dash is played in a mixed order, the same for everyone, so the answers never run true, false, true, false.
const dashQs = rd => { const h = q => { let x = 7; for (const c of st0().epoch + q.id + rd.id) x = (Math.imul(x, 31) + c.charCodeAt(0)) >>> 0; x = Math.imul(x ^ x >>> 15, 2654435761) >>> 0; return (x ^ x >>> 13) >>> 0; }; return rd.qs.slice().sort((a, b) => h(a) - h(b)); };
const phases = rd => rd.type === 'lightning' ? (rd.qs.length ? 1 : 0) : rd.qs.length;
function curQ() {
  const s = st0(), rd = getRound(s.r); if (!rd) return null;
  if (rd.type === 'lightning') return { id: 'L_' + rd.id, prompt: 'True or false?', items: dashQs(rd).map(q => q.prompt), answers: dashQs(rd).map(q => q.answer === 0), note: '' };
  const q = rd.qs[s.q]; if (!q) return null;
  if (rd.type === 'fib') { const f = S.gen && S.gen.fib && S.gen.e === s.epoch && S.gen.fib[q.id]; return Object.assign({}, q, f || {}); }
  return q;
}
const remaining = () => { const s = st0(), t = !s.endsAt ? 0 : s.paused ? (s.rem || 0) : Math.max(0, s.endsAt - now()); return s.status === 'accuse' ? Math.min(t, s.dur) : t; }; // the elf vote's clock waits at the top until the voice has finished
const TIMED = { open: 'closed', write: 'wrote', accuse: 'accused' };
const COUNT_MS = 3000, BURST_SECS = 14;
const counting = () => { const s = st0(); return s.status === 'open' && !s.paused && s.openAt && now() < s.openAt ? Math.min(4, Math.ceil((s.openAt - now()) / 1000)) : 0; }; // 4 means the golden question is still being announced
// The mystery interruption: 10 seconds of "what is it?" before everyone sees the challenge.
const MYSTERY = 10, brewing = () => { const s = st0(); return s.status === 'burst' && s.showAt && now() < s.showAt ? Math.ceil((s.showAt - now()) / 1000) : 0; };
/* The Naughty List: the voice reads the crime (1), starts the clue (2), then the real answer slams in and he finishes with a quip (3).
   Only after that do the names appear, the phones unlock and the clock start. s.read holds when each part begins. */
const reading = () => { const s = st0(), r = s.read, t = now(); return s.status === 'open' && !!r && !s.paused && t >= s.openAt && t < r.end ? (t < r.a ? 1 : t < r.b ? 2 : 3) : 0; };
// Then, in a mystery interruption, the voice reads the challenge out, and the words only appear as it finishes, so nobody can read ahead. wordsAt is worked out from the
// length of the recording (voice/secs.json), so the TV and every phone change together. With the TV voice off, the words come straight away.
const telling = () => { const s = st0(); return s.status === 'burst' && !!s.wordsAt && now() >= (s.showAt || 0) && now() < s.wordsAt; };
let voiceSecs = {};
const tellMs = d => S.config.mute ? 0 : Math.round(1000 * (2.1 + (voiceSecs[santaSay()] || 1.8) + (voiceSecs[d] || 1 + d.length * .065)));
/* Festive Fibs: the voice reads the question first. s.hear is when he finishes, and only then do the clock and the fib boxes start. */
const FIB_GO = ["Now, lie to me.", "Make something up. Be convincing.", "Go on. Fib like you mean it.", "Fibs at the ready! Think of what you said when you opened that jumper.", "Lie like you’re hiding the last mince pie.", "Last one. Make it a whopper."], hearing = () => { const s = st0(); return s.status === 'write' && !!s.hear && !s.paused && now() < s.hear; };
const hearMs = (c, i) => { const ms = t => 1000 * (voiceSecs[t] || 1 + t.length * .065); return S.config.mute ? 0 : Math.round(2000 + ms(c.prompt) + ms(FIB_GO[i % FIB_GO.length])); };
const eff = () => { const s = st0(); if (hearing()) return 'hearing'; if (counting()) return 'count'; if (reading()) return 'reading'; if (brewing()) return 'mystery'; if (telling()) return 'telling'; return TIMED[s.status] && s.status !== 'accuse' /* the elf vote stays open until the host moves on */ && !s.paused && remaining() <= 0 ? TIMED[s.status] : s.status; };
const ansOf = (id, qid) => { const d = S.answers[id]; return (d && d.e === st0().epoch && d.a && d.a[qid]) || null; };
const privOf = id => { const p = S.priv[id]; return p && p.e === st0().epoch ? p : { e: st0().epoch }; };
const secOf = id => { const p = S.secret[id], s = st0(); return p && p.e === s.epoch && p.r === s.r ? p : null; };
const pname = id => S.players[id] ? S.players[id].name : 'Someone';
const kid = id => !!(S.players[id] && S.players[id].kid);
const order = () => Object.keys(S.players).sort((a, b) => (S.players[a].at || 0) - (S.players[b].at || 0));
const others = () => order().filter(id => id !== me.id);
const isAuthor = (id, c) => !!c && (c.drawer === id || ((secOf(id) || {}).mine || []).includes(c.id));
const frozen = () => { const s = st0(); return s.status === 'open' && !counting() && !reading() && !!(s.frozen && s.frozen[me.id]) && snowAge() >= 0 && snowAge() < 5000 && remaining() > 0; };
// How long since the snowball landed on me. s.hit says how far into the question that was, or nothing if it was there from the start. Pausing stops this clock too.
const snowAge = () => { const s = st0(); return s.dur - remaining() - ((s.hit || {})[me.id] || 0); };
/* Snowballs: everyone starts with one, and wins another for each round they win. snowUsed counts the ones that have landed,
   snowWon lists who won each round, and a player's own snow is { t: victim, n: how many they had used before it }. */
const snowUsedN = id => Number((st0().snowUsed || {})[id] || 0);
const snowAir = id => { const p = privOf(id).snow; return p && p.n === snowUsedN(id) && S.players[p.t] ? p.t : null; };
const snowLeft = id => 1 + Object.values(st0().snowWon || {}).filter(l => l.includes(id)).length - snowUsedN(id) - (snowAir(id) ? 1 : 0);
// Lock in quickly and you can throw at anyone still thinking: it lands straight away. One hit each per question, and none in the last 10 seconds, so there is always time to answer.
const isIn = (id, c) => { const v = (ansOf(id, c.id) || {}).v; return c.type === 'lightning' ? (v || []).length >= c.items.length : v !== undefined; };
const snowMarks = () => { const s = st0(), c = s.cur, d = S.inn || {}; if (!c || eff() !== 'open' || s.paused || remaining() < 10000 || !isIn(me.id, c)) return []; const inn = d.k === s.epoch + ':' + s.status + ':' + c.id ? d.ids || [] : []; return others().filter(id => !inn.includes(id) && id !== c.drawer && !(s.frozen || {})[id]); };
const canThrow = () => !!S.players[me.id] && order().length > 1 && !snowAir(me.id) && snowLeft(me.id) > 0;
// Photos become short-lived image links, so the page never has to carry the whole picture around.
const shots = {};
function photo(id) { const d = S.pics[id] && S.pics[id].d; if (!d || !/^data:image\/jpeg;base64,/.test(d)) return ''; if (!shots[id] || shots[id].d !== d) { try { const b = atob(d.split(',')[1]), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); shots[id] = { d, u: URL.createObjectURL(new Blob([a], { type: 'image/jpeg' })) }; } catch (e) { return ''; } } return shots[id].u; }
function av(id, cls) { const s0 = st0(), hide = s0.cur && s0.cur.selfie && s0.status !== 'reveal', u = S.players[id] && !hide ? photo(id) : ''; if (u) return '<span class="av snap ' + (cls || '') + '"><img src="' + u + '" alt="">' + HAT + '</span>'; const p = S.players[id], c = CHARS[p && p.av] || CHARS.star; return '<span class="av ' + (cls || '') + '" style="background:' + c[1] + '"><svg viewBox="0 0 100 100" aria-hidden="true">' + c[2] + '</svg></span>'; }
const who = (id, cls) => '<span class="who ' + (cls || '') + '">' + av(id) + '<span>' + esc(pname(id)) + '</span></span>';
function board() {
  const t = totals(), s = st0(), g = {};
  for (const k in S.scores.q) if (S.scores.rq[k] === s.r && !S.scores.void[k]) for (const p in S.scores.q[k]) g[p] = (g[p] || 0) + S.scores.q[k][p];
  if (S.scores.adj0) for (const p in S.players) g[p] = (g[p] || 0) + (S.scores.adj[p] || 0) - (S.scores.adj0[p] || 0);
  const rows = Object.keys(S.players).map(id => ({ id, t: t[id] || 0, g: g[id] || 0 })).sort((a, b) => b.t - a.t || pname(a.id).localeCompare(pname(b.id)));
  rows.forEach((r, i) => { r.rank = i && rows[i - 1].t === r.t ? rows[i - 1].rank : i + 1; }); return rows;
}
/* Where this round's points came from, for the scoreboard: [short name, longer name, points], and they always add up to the player's gain. */
function whyList(id) {
  const s = st0(), sc = S.scores, r = s.r, w = {}, add = (k, n) => { if (n) w[k] = (w[k] || 0) + n; }, x = s.sec || {}, elf = x.elf === id;
  for (const k in sc.q) if (sc.rq[k] === r && !sc.void[k]) {
    const n = sc.q[k][id] || 0; if (!n) continue; const y = (sc.why || {})[k];
    if (k === 'm_' + r) add('mission', n); else if (k === 'b_' + r) add('bet', n); else if (k === 'd_' + r) add('santa', n); else if (k === 'd_kids') add('kids', n); else if (k === 'd_solo') add('solo', n); else if (k === 'd_cheat' + r) add('cheat', n);
    else if (k === 'e_' + r) { if (elf) { const esc = x.esc ? ELF_ESCAPE : 0; add('hid', esc); add('prank', n - esc); } else add('spot', n); }
    else if (y && y[id]) Object.keys(y[id]).forEach(z => add(z, y[id][z])); else add('q', n);
  }
  if (sc.adj0) add('host', (sc.adj[id] || 0) - (sc.adj0[id] || 0));
  return Object.keys(WHY).filter(k => w[k]).map(k => [k === 'fool' && s.rd.type === 'doodle' ? 'Drawing' : WHY[k][0], k === 'fool' && s.rd.type === 'doodle' ? 'People got your drawing' : WHY[k][1], w[k]]);
}
const WHY = { q: ['Answers', 'Right answers, and speed'], fool: ['Fooling', 'Fooling people'], streak: ['Streak', 'Three or more right in a row'], gold: ['Golden', 'Golden question, doubled'], joker: ['Joker', 'Your joker, doubled'], santa: ['Mystery', 'Winning the mystery interruption'], mission: ['Mission', 'Secret mission done'], bet: ['Bet', 'Your bet came in'], spot: ['Spotted elf', 'Spotting the Secret Elf'], prank: ['Elf pranks', 'Your elf pranks'], hid: ['Elf escaped', 'Not getting caught as the elf'], kids: ['Bonus', 'Children\u2019s bonus'], solo: ['Mission failed', 'Unfinished Business'], cheat: ['Cheating', 'Caught cheating'], host: ['Host', 'The host\u2019s decision'] };
const plus = n => (n > 0 ? '+' : '\u2212') + fmt(Math.abs(n)), whyChips = id => { const l = whyList(id); const wide = l.reduce((t, x) => t + x[0].length + plus(x[2]).length + 4, 0); return '<span class="why" style="--f:' + Math.max(.55, Math.min(1, 72 / Math.max(1, wide))).toFixed(2) + '">' + /* the TV keeps them on one line, so a long list gets smaller letters */ (l.map(x => '<i' + (x[2] < 0 ? ' class="minus"' : '') + '>' + x[0] + ' <b>' + plus(x[2]) + '</b></i>').join('') || '<i class="nil">No points this round</i>') + '</span>'; };
// My place and total stay hidden from the last scoreboard until my place is read out, so no phone spoils the final countdown.
const hushScore = () => { const s = st0(); if (s.status === 'board') return lastBoard(); if (s.status === 'roast') return true; if (s.status !== 'final' || finDone()) return false; const rows = board(); return finShown() < rows.length - rows.findIndex(r => r.id === me.id); };
const lastBoard = () => st0().r + 1 === st0().rn && !NN.trying; // the last scoreboard keeps the totals back for the final countdown
const whyMine = () => { const l = whyList(me.id), n = l.reduce((t, x) => t + x[2], 0); return '<div class="card whyme"><h1>Your points this round</h1>' + (l.length ? '<dl>' + l.map(x => '<div' + (x[2] < 0 ? ' class="minus"' : '') + '><dt>' + x[1] + '</dt><dd>' + plus(x[2]) + '</dd></div>').join('') + '<div class="sum"><dt>This round</dt><dd>' + (n ? plus(n) : '0') + '</dd></div></dl>' : '<p>None at all. Impressive, in a way.</p>') + '</div>'; };
const revealed = (n, f) => { const o = shuffledTiles(n), k = Math.floor(f * 25); return new Set(o.slice(0, k)); };
function shuffledTiles(seed) { let a = 7; for (const c of String(seed)) a = (a * 33 + c.charCodeAt(0)) % 233280; const o = [...Array(24).keys()]; for (let i = 23; i > 0; i--) { a = (a * 9301 + 49297) % 233280; const j = Math.floor(a / 233280 * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; }
const peeled = () => { const s = st0(); return s.status === 'reveal' ? 25 : Math.max(0, Math.floor((1 - remaining() / (s.dur || 1)) * 25) + 1); };

/* ---------- The Naughty List: how the voice starts each kind of clue, and how he finishes. Each has a recording, and so does each crime in questions.json ----------
   He can't read the players' own answers, because they are typed on the night, so he leaves a gap and the TV slams the answer in. */
const CLUE_SAY = {"snack": "Crumbs were found at the scene. They came from...", "present": "The motive? They’re still cross about once being given...", "song": "And the suspect was heard singing...", "ghost": "The suspect once said, if I were invisible, I would..."};
const CLUE_SAY2 = {"snack": "Something was half eaten at the scene. Something horrible. It was...", "present": "And why did they do it? Because somebody once gave them...", "song": "A witness heard humming. Badly. The tune was...", "ghost": "We found their secret diary. It says, if nobody could see me, I would..."}, clueSay = c => c.cs || CLUE_SAY[c.kind] || CLUE_SAY.snack; // the second time a kind of evidence comes up, he introduces it differently
const CLUE_END = ["Disgraceful. So, who was it?", "Shocking behaviour. Names, please!", "I know who it was. Do you?", "Nobody leaves until somebody owns up.", "Honestly, what a family. Who did it?", "Look them in the eye, and point the finger.", "Don’t look at me. Who was it?"];
const clueEnd = c => CLUE_END[((c.n || 1) - 1) % CLUE_END.length], BEAT = 1500;
function readPlan(c, at) { const ms = t => Math.round(1000 * (1.25 + (voiceSecs[t] || 1 + t.length * .065))), a = at + ms(c.crime), b = a + ms(clueSay(c)); return { a, b, end: b + BEAT + ms(clueEnd(c)) }; }
/* ---------- Sleigh Dash answers: the voice reads each statement, waits, then gives the answer and a joke. s.dash.t holds when each part starts, so every screen keeps step.
   A statement the host has reworded has no joke, just "True!" or "False!" ---------- */
const DASH_ZING = {"Christmas Island is a real place.": "True! It’s in the Indian Ocean, and it’s mostly crabs.", "Penguins live at the North Pole.": "False! That’s the wrong end of the planet. Nice try.", "Reindeer can see ultraviolet light.": "True! So they can see exactly what you spilled on that jumper.", "Boxing Day is named after a boxing match.": "False! Although in this family, it’s close.", "Female reindeer can grow antlers.": "True! Most of the boys lose theirs before Christmas. So Rudolph is probably a girl.", "Most snowflakes have eight sides.": "False! It’s six. Whoever counted deserves a mince pie.", "Sprouts and cabbages are from the same family.": "True! Which explains the smell.", "Lapland is in South America.": "False! It’s in northern Europe. Santa does not do the samba.", "Christmas crackers were invented in London.": "True! By a sweet maker called Tom Smith. We blame him for the jokes.", "Mistletoe berries are safe to eat.": "False! They’re poisonous. Under the mistletoe, it’s kissing only.", "New Year's Day is exactly a week after Christmas Day.": "True! That’s seven days to regret everything you’ve eaten.", "In 'Frozen', the reindeer is called Kevin.": "False! He’s called Sven. Kevin got left home alone."}, DASH_IN = "Phones down! Let’s find out who was guessing. My money’s on all of you.", DASH_OUT = "That’s the lot! Let’s see who was paying attention. It won’t take long.";
const dashZing = i => { const s = st0(), t = s.dash.truth[i], z = DASH_ZING[s.cur.items[i]]; return z && z.startsWith(t ? 'True!' : 'False!') ? z : t ? 'True!' : 'False!'; };
// Which statement we are on (-1 before the first, items.length after the last), and whether its answer is showing.
const dashing = () => { const s = st0(), d = s.status === 'dash' && s.dash; if (!d) return null; const t = now(), n = d.t.length; if (t < d.t[0][0]) return { i: -1, n, out: false }; if (t >= d.done) return { i: n, n, out: true }; let i = 0; while (i + 1 < n && t >= d.t[i + 1][0]) i++; return { i, n, out: t >= d.t[i][1] }; };
/* ---------- the children's bonus: on the scores before the last round, when the host presses the button. The voice makes the speech, then the points land and their sleighs shoot forward ---------- */
const KID_BONUS = 400, KID_SAY = ["Stop the sleighs! The judges have noticed something.", "Amber and Lila, you’ve been brilliant. So here’s a bonus. Four hundred points. Each!", "Russell, put your hand down. Acting like a child doesn’t count.", "Grace, stop doing the maths. And Michelle, we can’t be bribed. We ate the mince pie, though.", "Ready, girls? Hold on to your hats!"];
// Anyone who joined as a child, and the girls by name in case they tapped Grown-up by mistake.
const bonusKid = id => kid(id) || ['Amber', 'Lila'].includes(spokenName(id)), bonusKids = () => order().filter(bonusKid);
const bonusTime = () => { const s = st0(), n = live().length; return s.status === 'board' && n > 2 && s.r + 2 === n && !S.scores.q.d_kids; };
const bonusPart = () => { const s = st0(), b = s.status === 'board' && s.bonus; return !b || b.r !== s.r ? 0 : b.paid ? 2 : 1; };
const bonusDue = () => bonusTime() && bonusKids().length > 0;
/* ---------- the Secret Elf reveal: a holding screen the host starts when the room is ready, a drum roll, then a verdict that depends on whether anybody caught them ---------- */
const ELF_SOON = [["Shh. Nobody move.", "One of you has been very, very sneaky.", "Look at the person next to you. Would you trust them with your mince pie?"], ["Well, well, well.", "There’s an elf among us. And it isn’t on a shelf.", "Somebody in this room is trying very hard not to smile."], ["Right. Lock the doors.", "We have a wrong’un in the room.", "If you’re sweating, it’s either you, or the heating."], ["Nobody go to the toilet.", "Somebody here has been messing with your phones.", "And eating your crisps while they did it."], ["Oh, this is my favourite bit.", "One of you has lied to your whole family. At Christmas.", "I’m not angry. I’m just disappointed. No, I’m quite angry."], ["This is it. The last elf of the night.", "You’ve had five goes at this.", "If you still can’t spot one, I despair."]], ELF_WAS = ["The Secret Elf... is...", "And the guilty one... is...", "The one with the pointy ears... is...", "The sneaky little so-and-so... is...", "The person you’ll never trust again... is...", "For the very last time, the Secret Elf... is..."], ELF_YES = ["Caught! Red-handed, with pointy ears.", "Got you! Worst disguise since Santa in a dressing gown.", "Busted! Hand over the tiny hat.", "Caught! Santa’s been told, and he’s furious.", "Nicked! Put the bells down, and step away from the phone.", "Got you at last! That’s the end of your elf career."], ELF_NO = ["And they got away with it! You lot couldn’t catch a cold.", "Nobody spotted them! Right under your noses. Embarrassing.", "Escaped! Free to cause chaos. And probably eat your roast potatoes.", "Got clean away! I’ve seen sharper sprouts.", "And the elf strolls off, whistling.", "The last elf escapes! You had all night."], ELF_ONE = "One of you got it. The rest of you should be ashamed.", ELF_AGAIN = "That trick again? Get some new material.";
// The name comes out when the drum roll ends, and the roll starts once he has finished his line.
const elfRoll = () => Math.max(5400, Math.round(200 + 1000 * (voiceSecs[perRound(ELF_WAS)] || 2.2) + 2900));
const rolling = () => { const s = st0(); return s.status === 'elfsoon' && !!s.roll; };
// The fewer people who spot the elf, the more each of them gets. The elf only counts as caught if at least half of the others got it.
// What he says about the power that was used, the vote, the missions and the pre-round check. One line for each round, so none is heard twice. Each has a recording.
const ELF_DID = { flip: "Upside-down answers. Very mature.", blizzard: "Snow. Indoors. Who’s cleaning that up?", jumble: "Moving the answers about. There’s a word for people like you.", elfish: "Elf language. It took years to learn. What a waste.", jinx: "A jinx. Sneaky. I’m almost impressed." };
const PRE_SAY = ["Phones out. Open your secret, and bet on who’ll win the round. Seventy-five points if you’re right. Then decide if you’re brave enough for your joker.", "Same again. Secret, bet, joker. It’s not difficult. Although I’ve seen the scores.", "Open your secret. Quietly. Last time, somebody gasped.", "Place your bets. And no, you can’t bet on yourself. We’ve met you.", "Still got your joker? It’s no use to you in your pocket, is it?", "Last round. If you’ve still got your joker, play it now. You can’t take it home."];
const VOTE_SAY = ["Somebody’s been up to no good. Pick up your phone, and tap who you think was the elf.", "Point the finger. On your phone, please. Not at each other.", "Who looks guilty? Besides all of you.", "Vote now. And remember, the quiet ones are the worst. Russell.", "Time to accuse someone you love.", "Last chance to catch an elf. You’ve been dreadful at it so far."];
const UPTO_SAY = ["Here’s what your family were secretly doing, while pretending to play.", "Secret missions. Let’s see who did theirs, and who forgot.", "This explains some of the behaviour. Not all of it.", "Let’s see who was on a mission, and who’s just like that.", "The evidence, please. Try to look ashamed.", "The last lot of secrets. I’ll never look at you the same way."], UPTO_NONE = "Nobody claimed a thing. All that sneaking about, for nothing.";
// The last line of each list belongs to the last round, however many rounds are switched on.
const perRound = l => { const s = st0(); return s.r + 1 === s.rn && s.rn > 1 ? l[l.length - 1] : l[s.r % (l.length - 1)]; };
const voteSay = () => { const t = perRound(VOTE_SAY); return /Russell/.test(t) && !order().some(id => spokenName(id) === 'Russell') ? VOTE_SAY[0] : t; };
// The golden question gets its own moment before the 3, 2, 1: one line for each round that has one (the Sleigh Dash doesn't).
const GOLD_SAY = ["Golden question. Double points. So now would be a lovely time to start trying.", "It’s the golden question. Twice the points. Twice the disappointment.", "Golden question. Double points for a right answer. I know. We’ve not had many of those.", "Ooh, the golden question. Worth double. Unlike the presents you lot bought.", "Golden question. Double points. No pressure. Your whole family is only watching you fail."], goldLine = () => GOLD_SAY[live().slice(0, st0().r).filter(x => x.type !== 'lightning').length % GOLD_SAY.length], goldLead = () => counting() > 3, goldMs = t => S.config.mute ? 3500 : Math.round(900 + sayMs([t], 0) + 1800);
const sayMs = (l, gap = 550) => l.reduce((n, t) => n + 1000 * (voiceSecs[t] || 1 + t.length * .065) + gap, 0);
const ELF_ESCAPE = 100; // for the elf, when fewer than half of the others guess right
const SPOT_PAY = [100, 75, 50, 25], spotPay = n => n ? SPOT_PAY[Math.min(n, SPOT_PAY.length) - 1] : 0;
const elfRight = () => (st0().sec.acc || []).filter(a => a.ok).map(a => a.id), elfCaught = () => { const n = elfRight().length; return n > 0 && n * 2 >= order().filter(id => id !== st0().sec.elf).length; };
const elfSays = () => { if (elfCaught()) return perRound(ELF_YES); const t = perRound(ELF_NO), n = elfRight().length; return n && t.startsWith('Nobody') ? n === 1 ? ELF_ONE : ELF_NO[0] : t; };
/* ---------- the ending: the champion, the goodbye, a false finish, then one last cheeky bit. s.bye holds when each part starts, so every screen keeps step ---------- */
const WIN_SAY = ["Ladies and gentlemen, your champion! I’m as shocked as you are.", "Literally minutes of quizzing, and you’ve won a penguin. Congratulations. Don’t get attached."], BYE_SAY = ["From Sir Adam Jinglebaubles, and from me, a voice with no body...", "Merry Christmas, and a very happy New Year!", "You’ve been wonderful. Mostly."], BYE_GONE = ["Right, are they gone? Good.", "Who let one go in round three?", "It was the sprouts, wasn’t it?"], BYE_OFF = ["Right... I am off.", "Goodbye, you ugly people!", "Not you, Amber and Lila. You’re gorgeous."], BYE_LAST = "...That was the cupboard.", BYE_FEE = "Three pounds eighty-seven. I’ve had parking tickets worth more than that.", REVIEW = ["One star.", "Host too tall. Blocked the telly.", "Mince pie was dry. Had four.", "Was promised a dressing room. Was given a cupboard.", "One of them trumped. Nobody owned up.", "Paid three pounds eighty-seven. Would not do again.", "...Same time next year?"], BYE_CHEEK = ["Is this microphone still on?", "Thank goodness that’s over.", "My bum’s gone completely numb. And I haven’t even got one."], WIN_ALSO = { russ: 'Russell', russel: 'Russell', michele: 'Michelle', gracie: 'Grace', lyla: 'Lila', lilah: 'Lila' }, WIN_NAMES = ["Russell", "Grace", "Michelle", "Amber", "Lila"];
// The champion's name is only spoken when there is a recording of it: their name as they typed it, or its first word.
const spokenName = id => { const f = pname(id).trim().toLowerCase().split(/\s+/)[0]; return WIN_ALSO[f] || WIN_NAMES.find(n => n.toLowerCase() === f); };
const winNames = () => { const l = board().filter(r => r.rank === 1).map(r => spokenName(r.id)); return l.every(Boolean) ? l.map(n => n + '!') : []; };
// The last picture takes 3.5 seconds to arrive, stays for 15, and then a snowball hits the TV. Game over is waiting underneath when the snow slides off.
const LAST_LOOK = 3500 + 15000 + 1100;
const byePart = () => { const b = st0().status === 'bye' && st0().bye; if (!b) return 0; const t = now(); return t < b.dark ? 1 : t < b.cheek ? 2 : t < b.mic ? 3 : t < b.fee ? 4 : t < b.rev ? 5 : t < b.end ? 6 : !b.over || t < b.over ? 7 : 8; };
/* The final scores: he makes a joke about the place, then the name comes out of its wrapping. s.finAt is when it does. Children get a kinder line for fifth. */
const PLACE_SAY = { 5: "In fifth place. Somebody had to be. It’s...", 4: "Fourth. Not last. Cling to that. It’s...", 3: "Third. That’s a bronze. It’s the brown one. It’s...", 2: "Second. So close. That’ll sting until Easter. It’s..." }, PLACE_KID = "In fifth place, and robbed, if you ask me. It’s...", LAST_ONE = "Which leaves one. I can hardly contain myself. Watch me contain myself.";
const placeRow = k => { const rows = board(); return rows[rows.length - k]; }, placeSay = k => { const r = placeRow(k); return !r ? '' : r.rank === 5 && bonusKid(r.id) ? PLACE_KID : PLACE_SAY[r.rank] || ''; };
const finWait = () => { const s = st0(); return s.status === 'final' && !!s.finAt && now() < s.finAt; }, finShown = () => (st0().fin || 0) - (finWait() ? 1 : 0), finTease = () => { const s = st0(); return s.status === 'final' && !!s.winAt && now() < s.winAt; };
/* ---------- half time: what the TV voice says, one line at a time, with the words on screen as he says them. Each has a recording ---------- */
const HALF_MINS = 5, HALF_SAY = ["It’s half time! Grown-ups, put the kettle on. You’ve earned nothing.", "Amber and Lila, you’ve been wonderful. Go and choose a treat. A big one.", "If a grown-up says no, tell them Sir Adam Jinglebaubles said yes.", "Back in five minutes. Bring snacks. And better answers."];
/* Nobody back in their seats? Every 20 seconds after the clock runs out he loses a bit more of his temper, four times, and then he sulks.
   Nothing here moves the show on: only the host's button does. +1 minute shuts him up, and he carries on from the next line if that runs out too. */
const HALF_NAG = ['Half time is over. I\u2019ve finished my sherry. What\u2019s your excuse?', 'Still waiting. It\u2019s a kettle, not a moon landing.', 'Right, I\u2019m getting angry now. Bums on seats! And whoever\u2019s in the loo, wrap it up!', 'Fine! Take all night, you ungrateful bunch of sprouts. Three pounds eighty-seven, I\u2019m on. I\u2019m not saying another word.'], NAG_MS = 20000;
let nag = { k: '', end: 0, slot: 0, said: 0 };
function halfNag() {
  const s = st0(), k = s.epoch + ':' + s.r, slot = Math.max(0, Math.floor((now() - s.endsAt) / NAG_MS));
  if (nag.k !== k) nag = { k, end: s.endsAt, slot, said: Math.min(HALF_NAG.length, slot) }; // a TV that has just been refreshed doesn't start again from the first line
  if (nag.end !== s.endsAt) { nag.end = s.endsAt; nag.slot = 0; if (ui.nag) { ui.nag = ''; hush(); render(); } }
  if (slot > nag.slot) { nag.slot = slot; if (nag.said < HALF_NAG.length) { ui.nag = HALF_NAG[nag.said++]; narrate([], ui.nag, 100); } }
}
const halfLeft = () => { const n = Math.max(0, Math.ceil((st0().endsAt - now()) / 1000)); return n ? Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0') : '0:00'; };
/* ---------- time checks: what the TV voice says with 45, 30 and 15 seconds left ----------
   Each has a recording. They take turns, so nobody hears the same one twice until the pile runs out. */
const TIME_LEFT = {
  45: ["Forty-five seconds left! Plenty of time to get it wrong.", "Forty-five seconds! Some of you look worried.", "Forty-five seconds to go. No rush. Well, a bit of a rush.", "Forty-five seconds left. Stop looking at each other!", "Forty-five seconds! That’s one mince pie, if you’re quick.", "Forty-five seconds. If in doubt, look confident."],
  30: ["Thirty seconds left! That’s halfway. How are we feeling?", "Thirty seconds! Guessing is allowed. Encouraged, even.", "Half your time has gone. So has the good chocolate.", "Thirty seconds to go! Do something. Anything!", "Thirty seconds left. Santa is tapping his watch.", "Thirty seconds! This is the bit where people panic."],
  15: ["Fifteen seconds! Panic now!", "Fifteen seconds left! Hurry, or regret it until New Year.", "Fifteen seconds! Somebody is about to be very cross.", "Fifteen seconds! Finger. Phone. Go!", "Fifteen seconds left. The turkey had more warning than this.", "Fifteen seconds! Hurry up, I’ve got sprouts on."]
};
const timeBag = {};
function timeCheck(sec) {
  const s = st0(), c = s.cur, l = TIME_LEFT[sec]; if (!l || !c || s.paused || S.config.mute || Sound.muted || !['open', 'write'].includes(eff())) return;
  // Nobody needs hurrying if they have all finished and are waiting for the host.
  if (order().filter(id => !isAuthor(id, c)).every(id => { const a = ansOf(id, c.id) || {}; return s.status === 'write' ? a.fib : c.type === 'lightning' ? (a.v || []).length >= c.items.length : a.v !== undefined; })) return;
  if (!(timeBag[sec] || []).length) timeBag[sec] = shuffled(l); const t = timeBag[sec].shift(); if (!clips[t]) return; hush(); clip = new Audio(clipSrc(t)); clip.play().catch(() => {});
}
// Opening cards where the voice says more than the card shows: [what is on the card]: what he says. Each needs a recording.
const ASK_GRACE = 'Any questions? Grace? ...Grace. We’re asking if you have any questions. No? She wasn’t listening. Marvellous.';
// The screen keeps its short words, so a joke here can never change what people read.
const SPOKEN = {
  'Watch the TV. Answer on your phone.': 'Watch the TV. Answer on your phone. If you mix those up, we’ll be here all night.',
  'Tap an answer, then tap Lock in. You can’t change it after that.': 'Tap an answer, then tap Lock in. You can’t change it after that. A bit like marriage.',
  'Be right and be quick. Faster means more points.': 'Be right and be quick. Faster means more points. Slow and wrong gets you nothing. Ask Russell.',
  'Golden question: worth double points.': 'Golden question: worth double points. So pick that moment to finally know something.',
  'Three right in a row wins a bonus every time.': 'Three right in a row wins twenty-five extra points. I’m not expecting to pay out.',
  'Joker: doubles your points for one round.': 'Joker: doubles your points for one round. Double nothing is still nothing.',
  'No peeking at other phones.': 'No peeking at other phones. They’re wrong as well.',
  'If you are stuck, confused or suspicious, ask your host.': 'If you are stuck, confused or suspicious, ask your host. He won’t know either, but he’ll say it confidently.',
  'No sulking. Grown-ups, this means you.': 'No sulking! Russell. Grace. Michelle. Yes, we’re looking at you. Lila and Amber, you’re perfect. Please keep an eye on the grown-ups.',
  'All clear? Press I’m ready on your phone.': 'All clear? Press I’m ready on your phone. Or we can sit here in silence all day. I’ve got nowhere to be. I’m a voice.'
};
/* ---------- what the TV voice says on the how-to-play screen: an opener, then one line for each rule in TYPES ----------
   Each line has a recording in assets/voice. Change a line and it needs recording again. The scores must match the rules. */
const CHEEK = {
  picture: ["Right! Hands off the presents.", "There’s a picture under that wrapping paper. Sir Adam wrapped it, so give it a minute.", "The paper comes off bit by bit. No peeking, no poking, and definitely no licking.", "A right answer is worth a hundred, and the sooner you lock in, the more you get on top. But it\u2019s one go only, so do try to use your brain."],
  emoji: ["Uh oh. The elves have got hold of a phone.", "They’re telling you a story in pictures. But an elf has licked the lens, so it starts very, very blurry.", "Watch it slowly come clear, then pick the film, the song or the story.", "A right answer scores a hundred. Be quick, and you could get a hundred more. Dawdle, and we’ll all be judging you."],
  naughty: ["Somebody in this room has been very, very naughty. And for once, it isn’t me.", "Santa has a crime to report, and he’s brought evidence.", "It’s a real snack, or a truly dreadful present, from somebody sitting here tonight.", "So, whodunnit? Name the culprit quickly, and you could win up to two hundred. And if it was you, look innocent. You score forty for everyone you fool."],
  fib: ["Time to tell some great big whopping lies!", "Type a fake answer that sounds real. Yes, for once, lying is encouraged.", "Then find the one true answer, hiding in a great big pile of fibs. The truth pays a hundred, or nearly double if you’re lightning fast.", "You score seventy-five for every person who falls for yours. Shameful. Well done."],
  doodle: ["Welcome to the worst art gallery in the world.", "One of you draws on your phone, and it appears up here, for everyone to laugh at.", "Everybody else, guess what on earth it is. You score a hundred for getting it, and a bonus for getting it fast. Be kind. Or don’t.", "The artist scores fifty for every right guess. So put some effort in, Picasso."],
  lightning: ["Thumbs at the ready. This one’s fast, so good luck, grown-ups.", "True or false, one after another. No time for a chat.", "Get it right, and you score thirty. Get it wrong, and you lose ten. Ouch.", "There’s one clock for the whole round. So keep tapping, and stop thinking!"]
};
/* ---------- the Secret Elf's powers: each round's elf gets a different one, to use on up to three questions ----------
   does = what the elf reads, hit = what everyone sees when it lands, secs = how long it lasts on the victim's phone. */
const POWERS = {
  flip: { t: 'Upside Down', does: 'Turns their answers upside down for 6 seconds.', hit: '{n}\u2019s answers are upside down!', you: 'Your answers are upside down!', secs: 6 },
  blizzard: { t: 'Blizzard', does: 'Buries their answers in snow until they wipe it off.', hit: '{n} is snowed in!', you: 'Wipe the snow off with your finger!', secs: 10 },
  jumble: { t: 'Jumble', does: 'Makes their answers keep swapping places for 6 seconds.', hit: '{n}\u2019s answers won\u2019t sit still!', you: 'Your answers won\u2019t sit still!', secs: 6 },
  elfish: { t: 'Elf Speak', does: 'Turns their answers into elf language for 6 seconds.', hit: '{n}\u2019s answers are in elf language!', you: 'Your answers are in elf language!', secs: 6 },
  jinx: { t: 'Jinx', does: 'Puts a secret jinx on them. If they get the question wrong, you score.', hit: 'Somebody has been jinxed!', you: '', secs: 0 }
};
const PRANKS = 3, pays = k => k === 'jinx' ? 50 : 25;
// Which prank is messing with my phone right now? It waits until any snowball has been wiped off.
const prankOn = () => { const s = st0(), k = s.prank; if (!k || k.k === 'jinx' || k.t !== me.id || s.status !== 'open' || counting() || reading() || remaining() <= 0 || locked()) return ''; const e = s.dur - remaining() - (s.frozen && s.frozen[me.id] && !(s.hit || {})[me.id] ? 5000 : 0); return e >= 0 && e < POWERS[k.k].secs * 1000 && !(k.k === 'blizzard' && ui.dug === s.cur.id) ? k.k : ''; };
const ELFISH = ['jingle', 'wibble', 'snoof', 'blim', 'tinkle', 'zonk', 'puddle', 'fa-la', 'nog', 'sproutle', 'whumf', 'bauble', 'plip', 'hoo-hoo'];
const elfish = t => { const o = String(t).split(/\s+/).map((w, i) => { let h = i * 7; for (const c of w) h = (h * 31 + c.charCodeAt(0)) >>> 0; return ELFISH[h % ELFISH.length]; }).join(' '); return o.charAt(0).toUpperCase() + o.slice(1); };
const said = t => prankOn() === 'elfish' ? elfish(t) : t;
const mess = html => { const k = prankOn(); return k ? '<p class="pranked">' + actArt(k) + '<span><b>The Secret Elf got you!</b> ' + POWERS[k].you + '</span></p><div class="mess ' + k + '">' + html + (k === 'blizzard' ? '<div class="bliz" aria-hidden="true">' + '<i></i>'.repeat(40) + '</div>' : '') + '</div>' : html; };
// What the elf sees: their power, how many goes are left, and who gets it next.
function elfPanel() {
  const s = st0(), x = secOf(me.id), w = POWERS[x.pw] || POWERS.flip, p = (privOf(me.id).prank || {})[s.r] || { n: 0 }, got = s.pn || 0, wait = p.n > got, left = PRANKS - got;
  return '<div class="powr">' + actArt(x.pw || 'flip') + '<div><b>Your power: ' + w.t + '</b>' + w.does + ' ' + pays(x.pw) + ' points each time' + (x.pw === 'jinx' ? ' it works' : '') + '.</div></div>' +
    (s.status === 'intro' && s.chk ? '<p class="hint">You get ' + PRANKS + ' goes. Use them during the round: open <b>My secret</b> and pick someone. <b>Don\u2019t get caught, and you win ' + ELF_ESCAPE + ' more points!</b></p>' : left <= 0 ? '<p class="big">All ' + PRANKS + ' goes used. Now act innocent.</p><p>Don\u2019t get caught, and you win ' + ELF_ESCAPE + ' more points.</p>' : ['accuse', 'accused'].includes(eff()) ? '<p>No more questions this round. Act innocent.</p>' :
      '<p class="todo">' + (wait ? esc(pname(p.t)) + ' gets it on the next question. Tap someone else to change.' : 'Tap who gets it on the next question.') + '</p><p class="hint">' + left + ' of ' + PRANKS + ' goes left. Everyone sees that it happened, but not that it was you.</p>' + faces('prank', wait ? p.t : null, others()));
}

/* ---------- "I'm ready": the host can't go on until every player has pressed it ---------- */
const readyKey = () => { const s = st0(); return s.status === 'welcome' ? 'w' : (s.chk ? 'r' : 'g') + s.r; }; // r = pre-round check, g = after reading the rules
const isReady = id => !!(privOf(id).ready || {})[readyKey()];
const waiting = () => order().filter(id => !isReady(id));
const gated = () => { const s = st0(); return s.status === 'intro' || (s.status === 'welcome' && (WELCOME[s.step] || {}).k === 'ask'); };
const names = l => l.map(id => esc(pname(id))).join(', ').replace(/, ([^,]*)$/, ' and $1');
const readyRow = () => '<div class="crew readyrow">' + order().map(id => '<div class="mem' + (isReady(id) ? ' in' : '') + '">' + av(id) + '<b>' + esc(pname(id)) + '</b><em>' + (isReady(id) ? '✓ Ready' : 'Not ready') + '</em></div>').join('') + '</div>';
const readyBtn = () => { const on = isReady(me.id); return '<button class="go ready' + (on ? ' on' : '') + '" data-act="ready" aria-pressed="' + on + '">' + (on ? '✓ You\u2019re ready' : 'I\u2019m ready!') + '</button><p class="stuck">' + (on ? 'Waiting for the others. Tap again if you need a minute.' : 'Take your time and read everything. Got a question? Ask ' + esc(hostName()) + '.') + '</p>' + (on ? tease() : ''); };

// One opening for each mystery interruption. Sleigh Dash doesn't have one, so the last line belongs to the last round that does.
const MYSTERY_SAY = ['Stop everything! It\u2019s a mystery interruption!', 'Stop! Drop everything! Not the drinks. It\u2019s a mystery interruption!', 'Sorry to interrupt. I\u2019m not sorry. It\u2019s a mystery interruption!', 'Hold it right there! Mystery interruption! Yes, you\u2019ll have to stand up.', 'One more thing. It\u2019s the last mystery interruption, and I couldn\u2019t be happier.'];
const SANTA_SAY = ["Santa says!", "Santa demands!", "By order of Santa!", "Santa’s feeling bossy!", "One final order from Santa!"], santaSay = () => SANTA_SAY[MYSTERY_SAY.indexOf(mysterySay())] || SANTA_SAY[0];
const mysterySay = () => { const l = live().map((r, i) => r.type === 'lightning' ? -1 : i).filter(i => i >= 0), i = l.indexOf(st0().r); return i > 0 && i === l.length - 1 ? MYSTERY_SAY[4] : MYSTERY_SAY[Math.max(0, i) % 4]; };
/* ---------- no cheating: a warning before the first question of every round, and the host's button for anyone caught ---------- */
const CHEAT_SAY = ["Before we start. No conferring, no helping, and no shouting out the answers. Do it, and it’s minus one hundred.", "If you know the answer, keep it to yourself. Tell anybody, and it’s minus one hundred. I’d enjoy that.", "No whispering. No nudging. No meaningful coughing. Helping costs you one hundred points. Yes, even if you love them.", "Shout out an answer, and I’ll take one hundred points off you. I’ve had four sherries, and I’m feeling powerful.", "Eyes on your own phone. Mouths shut. Anyone caught conferring loses one hundred points, and my respect. What’s left of it.", "Final round. No helping, no hinting, no shouting out. Minus one hundred. Don’t throw it all away now, like I did with my career."], CHEAT_FINE = 100;
const cheatMs = () => S.config.mute ? 6000 : Math.round(1500 + 1000 * (voiceSecs[perRound(CHEAT_SAY)] || 9));
const warnTv = () => '<section class="opening r-warn">' + ruleTitle('No cheating!') + '<div class="rbody"><ol class="gcards n3">' + [['voice', 'No conferring', 'Not even a whisper.'], ['peek', 'No helping', 'Eyes on your own phone.'], ['tv', 'No shouting out', 'Keep the answer to yourself.']].map((x, n) => ruleCard({ icon: x[0], title: x[1], text: x[2] }, n)).join('') + '</ol><p class="warnfine">Get caught: <b>\u2212' + CHEAT_FINE + '</b></p>' + (S.config.mute ? '<p class="halfsay">' + perRound(CHEAT_SAY) + '</p>' : '') + '</div></section>';
const warnPhone = h => page(h, '<div class="pph upn bd"><h1>No cheating!</h1><p class="big">No conferring.<br>No helping.<br>No shouting out.</p><p class="warnfine">Get caught: <b>\u2212' + CHEAT_FINE + '</b></p></div>', '', { nodock: true, cls: 'howto' });
// A fine is a secret between the host and host/gen until the scoreboard, where toBoard takes the points off and puts up the poster.
// The points are their own entry for each round, so they never change who won the round.
const cheats = () => (S.gen && S.gen.e === st0().epoch && S.gen.nab) || {};
const nabbed = () => { const s = st0(); return s.status === 'board' && s.nab && !bonusPart() ? order().filter(id => s.nab[id]) : []; };
const nabPoster = () => { const s = st0(), l = nabbed(); return !l.length ? '' : '<div class="struck nabbed n' + Math.min(l.length, 4) + '"><b>Caught cheating!</b><div class="nabs">' + l.map(id => '<div>' + av(id) + '<strong>' + esc(pname(id)) + '</strong><em>' + fmt(s.nab[id]) + '</em></div>').join('') + '</div><p>Sir Adam sees everything.</p></div>'; };
const canFine = () => ['open', 'write', 'closed', 'reveal', 'ready'].includes(st0().status);
function cheatCard() {
  const c = cheats(), l = order().filter(id => c[id]), out = st0().status === 'board'; if (!canFine() && !out) return '';
  return (ui.nab ? '<div class="card alert needs"><h2>Who was caught cheating?</h2><p>They lose ' + CHEAT_FINE + ' points. It stays secret until the scoreboard.</p><div class="faces-pick">' + order().map(id => '<button class="face alt" data-act="cheat" data-id="' + esc(id) + '">' + av(id) + '<span>' + esc(pname(id)) + '</span></button>').join('') + '</div></div>' : '') +
    (l.length ? '<div class="card"><h2>' + (out ? 'Caught cheating, now on the TV' : 'Caught this round. Nobody knows yet') + '</h2><ul class="umarks">' + l.map(id => '<li>' + who(id) + '<span class="gt">' + fmt(c[id]) + '</span>' + btn('uncheat', 'Undo', 'sm alt', ' data-id="' + esc(id) + '" aria-label="Give ' + CHEAT_FINE + ' points back to ' + esc(pname(id)) + '"') + '</li>').join('') + '</ul></div>' : '');
}

/* ---------- running the show (host page only) ---------- */
function setState(p) { S.state = Object.assign({}, st0(), p, { at: now() }); store.set('game/state', S.state).catch(saveErr); render(); }
function saveScores(sc) { S.scores = sc; store.set('game/scores', sc).catch(saveErr); }
const gset = p => { S.gen = Object.assign({}, S.gen, p); store.set('host/gen', S.gen).catch(saveErr); };
function qPub(rd, q, i) { return { id: q.id, type: rd.type, n: i + 1, of: phases(rd), prompt: q.prompt || '', options: q.options || null, who: q.who || null, emoji: q.emoji || '', art: q.art || '', hasPic: !!q.pic, picId: q.picId || q.id, selfie: !!q.selfie, crime: q.crime || '', clue: q.clue || '', kind: q.kind || '', drawer: rd.type === 'doodle' ? q.author : null, items: q.items || null }; }
function genNaughty(rd) {
  const kinds = shuffled(Object.keys(EVIDENCE));
  // First give everybody one turn, alternating the kind of evidence, then fill up with the rest.
  const firsts = [], rest = []; shuffled(order()).forEach((id, i) => { const g = S.signup[id] || {}, mine = kinds.map(k => ({ id, kind: k, clue: (g[k] || '').trim() })).filter(x => x.clue); if (!mine.length) return; const a = mine[i % mine.length]; firsts.push(a); mine.filter(x => x !== a).forEach(x => rest.push(x)); });
  const crimes = shuffled(S.quiz.crimes || []), all = order();
  // Fill up with whichever kind of evidence has been used least, so no kind comes up more than it needs to.
  const used = {}, list = firsts.slice(), left = shuffled(rest), most = Math.max(firsts.length, rd.max || 7); firsts.forEach(x => { used[x.kind] = (used[x.kind] || 0) + 1; });
  while (list.length < most && left.length) { left.sort((x, y) => (used[x.kind] || 0) - (used[y.kind] || 0)); const x = left.shift(); used[x.kind] = (used[x.kind] || 0) + 1; list.push(x); }
  return list.map((x, i) => { const w = all.length > 6 ? shuffled([x.id].concat(shuffled(all.filter(y => y !== x.id)).slice(0, 5))) : all; return { id: rd.id + i, prompt: 'Who did it?', crime: crimes[i % crimes.length] || 'Somebody has been very naughty.', kind: x.kind, clue: x.clue, who: w, options: w.map(pname), answer: w.indexOf(x.id), author: x.id, note: '' }; });
}
// Slip up to two of tonight's selfies in among the drawings.
function genPicture(rd) {
  const all = order(), qs = rd.qs.slice(), have = shuffled(all.filter(photo)).slice(0, all.length > 2 ? 2 : 0);
  have.forEach((id, i) => { const w = all.length > 6 ? shuffled([id].concat(shuffled(all.filter(y => y !== id)).slice(0, 5))) : all; qs.splice(i ? qs.length : Math.min(2, qs.length), 0, { id: rd.id + 'me' + i, prompt: 'Who is hiding under the paper?', selfie: true, picId: id, pic: true, who: w, options: w.map(pname), answer: w.indexOf(id), author: id, note: 'What a stunner. Santa is keeping that one for the fridge.' }); });
  return qs;
}
function genDoodle(rd) { const sets = shuffled(rd.qs0 || live().find(r => r.id === rd.id).qs); return shuffled(order()).map((id, i) => { const o = shuffled(sets[i % sets.length].options.filter(Boolean)); return { id: rd.id + i, prompt: 'What is ' + pname(id) + ' drawing?', options: o, answer: Math.floor(Math.random() * o.length), author: id, note: '' }; }); }
const put = (id, d) => { S.secret = Object.assign({}, S.secret, { [id]: d }); store.set('secret/' + id, d).catch(saveErr); };

const H = {
  start() { if (!live().length) return toast('Switch on at least one round first.'); saveScores(blank()); S.gen = null; S.state = null; /* begin with a clean slate: anything left from the last game, such as a paid children's bonus, would block it in this one */ setState({ status: 'welcome', step: 0, epoch: now(), r: 0, q: -1, cur: null, rd: null, snowUsed: {}, snowWon: {}, frozen: {}, startAt: now(), endsAt: 0 }); },
  welNext() { if (meeting() && (st0().who || 0) <= introIds().length) return setState({ who: (st0().who || 0) + 1 }); const n = (st0().step || 0) + 1; if (n >= WELCOME.length) return H.toSolo(); setState({ step: n, who: 0 }); if (WELCOME[n].k === 'vote') H.bots('vote'); if (WELCOME[n].k === 'ask') H.bots('ready'); },
  welBack() { if (meeting() && st0().who > 0) return setState({ who: st0().who - 1 }); setState({ step: Math.max(0, (st0().step || 0) - 1) }); },
  begin() { S.state = Object.assign({}, st0(), { startAt: now() }); H.intro(0); },
  voice() { S.config = Object.assign({}, S.config, { mute: !S.config.mute }); store.set('game/config', S.config).catch(saveErr); render(); },
  saveHost() { S.config = Object.assign({}, S.config, { hostName: ($('#hostname').value || '').trim().slice(0, 30) || HOST_NAME }); store.set('game/config', S.config).then(() => toast('Saved.'), saveErr); render(); },
  hostPicOff() { S.config = Object.assign({}, S.config, { hostPic: false }); store.set('game/config', S.config).catch(saveErr); render(); },
  intro(r) {
    const rd = live()[r], s = st0(), ids = order(), e = s.epoch;
    const pws = (S.gen && S.gen.e === e && S.gen.pws) || [], pool5 = Object.keys(POWERS).filter(k => k !== 'jinx' || rd.type !== 'lightning'); const had = k => pws.filter(x => x === k).length, least = Math.min(...pool5.map(had)), pw = pick(pool5.filter(k => had(k) === least)); // the least-used trick, so only one ever comes round twice
    const used = (S.gen && S.gen.e === e && S.gen.used) || [], lastElf = S.gen && S.gen.elf;
    S.gen = { rid: rd.id, e, qs: [], fib: {}, used, pw, pws: pws.concat(pw), pranks: [], dares: (S.gen && S.gen.e === e && S.gen.dares) || [] }; if (rd.type === 'naughty') S.gen.qs = genNaughty(rd); if (rd.type === 'picture') S.gen.qs = genPicture(rd); if (rd.type === 'doodle') S.gen.qs = genDoodle(rd);
    // One secret elf per round. Never the same person twice running, so nobody can work it out for certain.
    const pool = ids.filter(id => id !== lastElf), elf = ids.length > 2 ? (r === 0 && ids.includes(NN.firstElf) ? NN.firstElf : pick(pool)) : null; // the practice version makes you the elf first, so you can try it
    // Up to two missions a round are personal: get someone to say the thing they always say. Children don't get these, because they are harder.
    const personal = shuffled(ids).map(t => [t, ((S.signup[t] || {}).phrase || '').trim()]).filter(x => x[1]).map(x => [x[0], 'Get ' + pname(x[0]) + ' to say "' + x[1] + '"']).filter(x => !used.includes(x[1])).slice(0, 2);
    const special = {}; personal.forEach(x => { const to = shuffled(ids).find(id => id !== elf && id !== x[0] && !special[id] && !kid(id)); if (to) special[to] = x[1]; });
    const deal = dealMissions(ids.filter(id => id !== elf && !special[id]), used);
    ids.forEach(id => { const m = id === elf ? '' : special[id] || deal[id] || ''; if (m) used.push(m); put(id, { e, r, elf: id === elf, pw: id === elf ? pw : '', mission: m, mine: S.gen.qs.filter(q => q.author === id).map(q => q.id), words: rd.type === 'doodle' ? Object.fromEntries(S.gen.qs.filter(q => q.author === id).map(q => [q.id, q.options[q.answer]])) : {} }); });
    // One question a round is golden (double points), and Santa butts in once with something daft to do.
    const n = phases(getRound(r)); gset({ elf, gold: n > 1 ? 1 + Math.floor(Math.random() * (n - 1)) : -1, burstAt: n > 1 ? Math.floor(n / 2) - 1 : -1, dares: (S.gen.dares || []).length ? S.gen.dares : [] });
    const sc = clone(S.scores); sc.prev = totals(); sc.adj0 = Object.assign({}, sc.adj); saveScores(sc);
    setState({ status: 'intro', chk: true, nab: null, prank: null, pn: 0, r, q: -1, cur: null, reveal: null, paused: false, endsAt: 0, rn: live().length, frozen: {}, rd: { id: rd.id, name: rd.name, type: rd.type, count: getRound(r).qs.length, secs: Math.max(MIN_SECS, rd.secs || 0), half: !!rd.half } });
    H.bots('intro');
  },
  // For when someone has wandered off: needs two taps, so it can't happen by accident.
  force() { if (ui.arm !== 'force') { ui.arm = 'force'; render(); clearTimeout(armT); armT = setTimeout(() => { ui.arm = false; schedule(); }, 4000); return; } ui.arm = false; if (st0().status === 'welcome') H.welNext(); else if (st0().chk) H.toRules(); else H.startRound(); },
  toRules() { setState({ chk: false }); H.bots('prank'); H.bots('ready'); }, // the check is done, so show how the round works
  startRound() { const rd = getRound(st0().r); if (!phases(rd)) return toast('This round has no questions, so skip it.'); if (NN.trying) return H.openQ(0); ui.nab = false; setState({ status: 'warn', cur: null, endsAt: 0, warnEnd: now() + cheatMs() }); },
  warnNext() { if (st0().status === 'warn') H.openQ(0); },
  nab() { ui.nab = !ui.nab; render(); if (ui.nab) window.scrollTo(0, 0); },
  fine(id, d) {
    if (!S.players[id]) return; const q = Object.assign({}, cheats()); q[id] = Math.min(0, (q[id] || 0) + d); if (!q[id]) delete q[id]; gset({ nab: q }); ui.nab = false;
    if (st0().status === 'board') { H.nabScore(); setState({ nab: q }); } toast(d < 0 ? pname(id) + ' will lose ' + CHEAT_FINE + ' points on the scoreboard.' : pname(id) + ' has been let off.'); render();
  },
  nabScore() { const sc = clone(S.scores), k = 'd_cheat' + st0().r, q = cheats(); if (!sc.q[k] && !Object.keys(q).length) return; sc.q[k] = Object.assign({}, q); sc.rq[k] = st0().r; saveScores(sc); },
  cheat(id) { H.fine(id, -CHEAT_FINE); }, uncheat(id) { H.fine(id, CHEAT_FINE); },
  openQ(i) {
    const s = st0(), rd = getRound(s.r), q = rd.type === 'lightning' ? Object.assign({}, { id: 'L_' + rd.id, prompt: 'True or false?', items: dashQs(rd).map(x => x.prompt) }) : rd.qs[i], cur = qPub(rd, q, i);
    if (rd.type === 'fib') { closing = false; const hear = now() + hearMs(cur, i); setState({ status: 'write', q: i, cur, hear, reveal: null, dur: WRITE_SECS * 1000, endsAt: hear + WRITE_SECS * 1000, paused: false, frozen: {} }); return H.bots('write'); }
    if (rd.type === 'doodle') return setState({ status: 'ready', q: i, cur, reveal: null, endsAt: 0, paused: false, frozen: {} });
    H.go(i, cur);
  },
  // Start the clock for answering. Any snowballs in the air land now.
  go(i, cur) {
    if (cur.kind) { const k = (S.gen.qs || []).slice(0, i).filter(x => x.kind === cur.kind).length; cur = Object.assign({}, cur, { cs: k % 2 ? CLUE_SAY2[cur.kind] : CLUE_SAY[cur.kind] }); }
    const s = st0(), secs = s.rd.secs, fr = {}, usedS = Object.assign({}, s.snowUsed);
    order().forEach(id => { const t = snowAir(id); if (t && S.players[t] && cur.drawer !== t && !isAuthor(t, cur)) { (fr[t] = fr[t] || []).push(id); usedS[id] = snowUsedN(id) + 1; } });
    // The elf's prank lands here too. Who is behind it stays between the host and the elf. A jinx doesn't even say who has it.
    const elf = S.gen.elf, pr = elf && S.players[elf] ? (privOf(elf).prank || {})[s.r] : null, pn = s.pn || 0; let prank = null, landed = pn;
    if (pr && pr.n === pn + 1 && S.players[pr.t] && cur.drawer !== pr.t && !isAuthor(pr.t, cur)) { const k = S.gen.pw; landed++; prank = { k, t: k === 'jinx' ? '' : pr.t }; gset({ pranks: (S.gen.pranks || []).concat({ k, t: pr.t, q: cur.id, hit: k !== 'jinx' }) }); }
    const gold = S.gen.gold === i, gl = gold ? goldLine() : '', at = now() + COUNT_MS + (gold ? goldMs(gl) : 0), read = cur.type === 'naughty' && !S.config.mute ? readPlan(cur, at) : null;
    closing = false; setState({ status: 'open', prank, pn: landed, q: i, cur: Object.assign({}, cur, { gold, gl }), reveal: null, dur: secs * 1000, openAt: at, read, endsAt: (read ? read.end : at) + secs * 1000, paused: false, rem: 0, frozen: fr, hit: {}, snowUsed: usedS }); H.bots('open');
  },
  // Snowballs thrown while the clock is running. If the victim locked in first, it stays in the air and lands on the next question instead.
  land() { // it can hit the person the question is about, because missing them would give them away
    const s = st0(), c = s.cur; if (!c || s.status !== 'open' || counting() || reading() || remaining() < 8000) return;
    const fr = Object.assign({}, s.frozen), hit = Object.assign({}, s.hit), used = Object.assign({}, s.snowUsed), at = s.dur - remaining(); let n = 0;
    order().forEach(id => { const t = snowAir(id); if (!t || privOf(id).snow.q !== c.id || isIn(t, c) || c.drawer === t || (fr[t] && !(hit[t] === at))) return; fr[t] = (fr[t] || []).concat(id); hit[t] = at; used[id] = snowUsedN(id) + 1; n++; });
    if (n) setState({ frozen: fr, hit, snowUsed: used });
  },
  // Fed up of the voice? Go straight to the names.
  skipRead() { const s = st0(); if (hearing()) setState({ hear: 0, endsAt: now() + s.dur }); else if (reading()) setState({ read: null, openAt: now() - 1, endsAt: now() + s.dur }); },
  skipGold() { const s = st0(), cut = s.openAt - now() - COUNT_MS; if (!goldLead() || cut <= 0) return; const at = s.openAt - cut; setState({ openAt: at, endsAt: s.endsAt - cut, read: s.read ? readPlan(s.cur, at) : null }); },
  draw() { H.go(st0().q, st0().cur); },
  // Gather the fibs, hide the truth among them and shuffle.
  mix() {
    if (closing) return; closing = true; const s = st0(), q = getRound(s.r).qs[s.q], list = [{ t: q.truth, a: [], real: true }];
    order().forEach(id => { const v = ((ansOf(id, q.id) || {}).fib || '').trim(); if (!v) return; const hit = list.find(x => norm(x.t) === norm(v)); if (hit) { if (!hit.real) hit.a.push(id); } else list.push({ t: v, a: [id] }); });
    shuffled(q.decoys || []).forEach(d => { if (list.length < 4 && !list.some(x => norm(x.t) === norm(d))) list.push({ t: d, a: [] }); });
    const m = shuffled(list), f = { options: m.map(x => x.t.charAt(0).toUpperCase() + x.t.slice(1)), answer: m.findIndex(x => x.real), auth: m.map(x => x.a) };
    gset({ fib: Object.assign({}, S.gen.fib, { [q.id]: f }) });
    order().forEach(id => { const k = f.auth.findIndex(a => a.includes(id)), d = secOf(id); if (d) put(id, Object.assign({}, d, { own: k })); });
    H.go(s.q, Object.assign({}, s.cur, { options: f.options }));
  },
  close() { if (closing) return; closing = true; setState({ status: 'closed', paused: false, endsAt: now() - 1 }); },
  // Sleigh Dash: read the answers out one at a time. Nobody's points change until the last one.
  dash() {
    const s = st0(), q = curQ(); if (!q || s.status !== 'closed') return; const ms = t => Math.round(1000 * (voiceSecs[t] || 1 + t.length * .065)), lines = {};
    order().forEach(id => { const v = (ansOf(id, q.id) || {}).v || []; lines[id] = q.answers.map((t, i) => v[i] === t ? 1 : v[i] === undefined ? 0 : -1); });
    setState({ dash: { truth: q.answers, marks: lines, t: [], done: 0, end: 0 } }); let at = now() + 900 + ms(DASH_IN) + 700; const t = q.answers.map((x, i) => { const a = at, b = a + 300 + ms(q.items[i]) + 1300; at = b + 150 + ms(dashZing(i)) + 650; return [a, b]; });
    setState({ status: 'dash', dash: { truth: q.answers, marks: lines, t, done: at, end: at + 1100 + ms(DASH_OUT) } });
  },
  reveal() {
    const s = st0(), rd = getRound(s.r), q = curQ(), sc = clone(S.scores); if (!q) return; const { pts, wrong } = scoreQ(rd, q), why = {};
    // Remember what each part of the points was for, so the scoreboard can explain them. The parts always add up to the points.
    Object.keys(pts).forEach(id => { const x = ansOf(id, q.id), fool = id === q.author ? pts[id] : rd.type === 'fib' ? pts[id] - (isRight(q, x) ? 100 + speed(id, x) : 0) : 0; why[id] = { q: pts[id] - fool, fool }; });
    if (rd.type !== 'lightning') order().forEach(id => { if (id === q.author) return; const ok = isRight(q, ansOf(id, q.id)), n = ok ? (sc.streak[id] || 0) + 1 : 0; sc.streak[id] = n; if (n >= 3) { pts[id] += 25; (why[id] = why[id] || {}).streak = 25; } });
    order().forEach(id => { const w = why[id] = why[id] || {}; if (privOf(id).joker === s.r) { w.joker = pts[id] || 0; pts[id] = (pts[id] || 0) * 2; } if (s.cur.gold) { w.gold = pts[id] || 0; pts[id] = (pts[id] || 0) * 2; } });
    sc.q[q.id] = pts; sc.rq[q.id] = s.r; sc.wrong[q.id] = wrong; sc.why = Object.assign({}, sc.why, { [q.id]: why }); saveScores(sc);
    const jk = order().filter(id => privOf(id).joker === s.r); let prank = s.prank;
    if (prank && prank.k === 'jinx') { const l = clone(S.gen.pranks), x = l[l.length - 1]; x.hit = wrong.includes(x.t); gset({ pranks: l }); prank = { k: 'jinx', t: x.t, hit: x.hit }; }
    setState({ status: 'reveal', prank, reveal: { idx: q.options ? q.answer : null, text: q.options ? q.options[q.answer] : '', note: q.note || '', truth: q.answers || null, auth: q.auth || null, picks: q.options ? q.options.map((o, i) => order().filter(id => (ansOf(id, q.id) || {}).v === i)) : null, right: order().filter(id => isRight(q, ansOf(id, q.id))).length, of: order().filter(id => id !== q.author).length, author: q.author || null, jokers: jk, dark: rd.type === 'lightning' } }); H.bots('prank');
  },
  // Santa says: one simple "first to..." shout-out a round. No phones: the host sees who was first and taps their name.
  burst() { const all = S.quiz.dares || [], left = all.filter(d => !S.gen.dares.includes(d)), plan = santaPlan()[st0().r], d = left.includes(plan) ? plan : pick(left.length ? left : all); gset({ dares: S.gen.dares.concat(d) }); setState({ status: 'burst', dare: hn(d), showAt: now() + MYSTERY * 1000, wordsAt: now() + MYSTERY * 1000 + tellMs(hn(d)), cur: null, podium: null, endsAt: 0, paused: false }); },
  showDare() { if (brewing()) setState({ showAt: now(), wordsAt: now() + tellMs(st0().dare) }); },
  // Swap one round's Santa says for the next spare in the list, or shuffle the ones not played yet.
  swapDare(k) { const i = Number(k), five = santaPlan(), all = S.quiz.dares || [], n = all.length, at = all.indexOf(five[i]); for (let j = 1; j < n; j++) { const d = all[(at + j) % n]; if (!five.includes(d) && !dareDone(d)) { five[i] = d; return savePlan(five, 'Round ' + (i + 1) + ' is now: ' + hn(d)); } } toast('There are no spares left to swap in.'); },
  mixDares() { const five = santaPlan(), keep = five.filter(dareDone), rest = shuffled((S.quiz.dares || []).filter(d => !dareDone(d) && !keep.includes(d))); savePlan(five.map(d => dareDone(d) ? d : rest.shift() || d), 'New challenges picked.'); },
  won(id) { const s = st0(), sc = clone(S.scores), k = 'd_' + s.r; if (s.status !== 'burst' || brewing()) return; sc.q[k] = id ? { [id]: 100 } : {}; sc.rq[k] = s.r; saveScores(sc); setState({ status: 'burstend', podium: id ? [id] : [] }); },
  noone() { H.won(''); },
  rewon() { const s = st0(), sc = clone(S.scores); sc.q['d_' + s.r] = {}; saveScores(sc); setState({ status: 'burst', podium: null, showAt: 0, wordsAt: 0 }); },
  next() { const s = st0(), rd = getRound(s.r); if (s.status === 'reveal' && s.q === S.gen.burstAt && (S.quiz.dares || []).length) return H.burst(); if (s.q + 1 < phases(rd)) return H.openQ(s.q + 1); if (S.gen.elf && S.players[S.gen.elf]) { closing = false; setState({ status: 'accuse', cur: null, dur: ACCUSE_SECS * 1000, endsAt: now() + ACCUSE_SECS * 1000 + (S.config.mute ? 0 : Math.round(900 + sayMs([voteSay()], 0))), paused: false }); return H.bots('accuse'); } H.court(0); },
  /* Mission court: everyone who says they did their mission goes on trial, one at a time. Players vote, but only the host sees
     how, and the host's verdict is what counts. s.sec.missions holds them all, s.ci is whose turn it is. */
  court(i) {
    const s = st0(), r = s.r; let sec = i ? clone(s.sec) : null;
    if (!sec) { // The elf has no mission, so a gap in the list would give them away before the reveal. They get a made-up one, never claimed, that nobody else has had.
      const mine = order().map(id => (secOf(id) || {}).mission).filter(Boolean), pile = (S.quiz.missions || []).filter(m => !mine.includes(m)), fresh = pile.filter(m => !((S.gen && S.gen.used) || []).includes(m)), okay = l => kid(S.gen.elf) ? l.filter(isEasy) : l, cover = pick([okay(fresh), fresh, okay(pile), pile].find(l => l.length) || ['Look completely innocent for a whole round.']);
      sec = { missions: order().filter(id => secOf(id) && (secOf(id).mission || secOf(id).elf)).map(id => secOf(id).elf ? { id, m: cover, said: false, done: false } : { id, m: secOf(id).mission, said: !!(privOf(id).done || {})[r], done: false }) }; const sc = clone(S.scores); sc.q['m_' + r] = {}; sc.rq['m_' + r] = r; saveScores(sc); }
    const cases = sec.missions.filter(x => x.said && S.players[x.id]); if (i >= cases.length) { S.state = Object.assign({}, st0(), { sec }); return H.secrets(0); }
    setState({ status: 'court', ci: i, cn: cases.length, who: cases[i].id, verdict: null, sec, cur: null, endsAt: 0 }); H.bots('court');
  },
  // The host's own note on a claim, made in the moment and shown again in mission court.
  saw(id, v) { const k = st0().r + '_' + id, t = claimAt(id), had = noteOn(id); if (!t) return; gset({ saw: Object.assign({}, S.gen.saw, { [k]: had === v ? null : { t, v } }) }); render(); },
  verdict(ok) {
    const s = st0(); if (s.status !== 'court') return; const sec = clone(s.sec), sc = clone(S.scores), k = 'm_' + s.r; sec.missions.find(m => m.id === s.who).done = ok;
    sc.q[k] = Object.assign({}, sc.q[k]); if (ok) sc.q[k][s.who] = 50; else delete sc.q[k][s.who]; sc.rq[k] = s.r; saveScores(sc); setState({ verdict: ok ? 'yes' : 'no', sec });
  },
  award() { H.verdict(true); }, refuse() { H.verdict(false); }, nextCase() { H.court(st0().ci + 1); },
  // The three things only players could see: missions, bets, then the elf.
  secrets(step) {
    const s = st0(), sc = clone(S.scores), r = s.r, ids = order(), out = {}; let sec = step === 0 ? {} : clone(s.sec || {});
    if (step === 0) { sec = { missions: ((s.sec || {}).missions || []).filter(x => S.players[x.id]) }; sec.missions.forEach(x => { if (x.done) out[x.id] = 50; }); if (s.noneR === undefined && !sec.missions.some(x => x.said)) S.state = Object.assign({}, s, { noneR: r }); /* he only says that nobody claimed the first time it happens */ }
    if (step === 1) { const g = {}; for (const k in sc.q) if (sc.rq[k] === r && !/^(m|b|e|d)_/.test(k) && !sc.void[k]) for (const p in sc.q[k]) g[p] = (g[p] || 0) + sc.q[k][p]; const top = Math.max(0, ...ids.map(i => g[i] || 0)); sec.win = top > 0 ? ids.filter(i => (g[i] || 0) === top) : []; sec.bets = ids.filter(id => (privOf(id).bet || {})[r]).map(id => { const t = privOf(id).bet[r], ok = sec.win.includes(t); if (ok) out[id] = 75; return { id, t, ok }; }); sec.snow = r + 1 < s.rn && ids.length > 1 ? sec.win : []; }
    if (step === 2) { const e = S.gen.elf; const hits = (S.gen.pranks || []).filter(x => x.hit), k2 = S.gen.pw; out[e] = pays(k2) * hits.length; sec.elf = e; sec.pw = k2; sec.again = (S.gen.pws || []).filter(x => x === k2).length > 1; sec.hits = hits.map(x => x.t); sec.tries = (S.gen.pranks || []).length; sec.acc = ids.filter(id => id !== e && (privOf(id).acc || {})[r]).map(id => { return { id, t: privOf(id).acc[r], ok: privOf(id).acc[r] === e }; }); const won = sec.acc.filter(a => a.ok); won.forEach(a => { out[a.id] = (out[a.id] || 0) + spotPay(won.length); }); if (!(won.length && won.length * 2 >= ids.filter(id => id !== e).length)) { out[e] += ELF_ESCAPE; sec.esc = 1; } }
    const k = 'mbe'[step] + '_' + r; sc.q[k] = out; sc.rq[k] = r; saveScores(sc); setState(Object.assign({ status: 'secrets', step, sec, endsAt: 0, cur: null }, step === 1 ? { snowWon: Object.assign({}, s.snowWon, { [r]: sec.snow }) } : {}));
  },
  secNext() { const s = st0(), n = s.step + 1; if (s.status === 'elfsoon') return H.secrets(2); if (n === 1) return H.secrets(1); if (n === 2 && S.gen.elf && S.players[S.gen.elf]) return setState({ status: 'elfsoon', roll: 0, endsAt: 0, cur: null }); H.toBoard(); },
  unmask() { if (st0().status === 'elfsoon' && !rolling()) setState({ roll: now() + (S.config.mute ? 2800 : elfRoll()) }); },
  strike(id) { const s = st0(), sc = clone(S.scores), sec = clone(s.sec), x = sec.missions.find(m => m.id === id); x.done = !x.done; const k = 'm_' + s.r; sc.q[k] = Object.assign({}, sc.q[k]); if (x.done) sc.q[k][id] = 50; else delete sc.q[k][id]; saveScores(sc); S.state = Object.assign({}, s, { sec }); store.set('game/state', S.state).catch(saveErr); render(); },
  afterBurst() { H.openQ(st0().q + 1); },
  bonus() { if (!bonusDue() || bonusPart()) return; const ms = KID_SAY.reduce((t, x) => t + 1000 * (voiceSecs[x] || 1 + x.length * .065) + 550, 1300); setState({ bonus: { r: st0().r, at: now() + (S.config.mute ? 2500 : Math.round(ms)) } }); },
  payBonus() { const s = st0(), sc = clone(S.scores); if (!bonusDue()) return; sc.prev = totals(); sc.q.d_kids = {}; bonusKids().forEach(id => { sc.q.d_kids[id] = KID_BONUS; }); sc.rq.d_kids = s.r; saveScores(sc); setState({ bonus: { r: s.r, at: 0, paid: true } }); },
  toBoard() { H.nabScore(); setState({ status: 'board', cur: null, nab: Object.assign({}, cheats()) }); },
  halfTime() { setState({ status: 'half', nextUp: (live()[st0().r + 1] || {}).name || '', cur: null, dur: HALF_MINS * 60000, endsAt: now() + HALF_MINS * 60000, paused: false }); },
  halfMore() { const s = st0(); if (s.status === 'half') setState({ endsAt: Math.max(now(), s.endsAt) + 60000 }); },
  nextRound() { const s = st0(); if (s.r + 1 < live().length) H.intro(s.r + 1); else if (roastDue()) setState({ status: 'roast', rk: DRINK, rp: false, cur: null }); else H.toFinal(); },
  toFinal() { setState({ status: 'final', fin: 0, finAt: 0, winAt: 0, cur: null }); },
  goodbye() {
    const ms = l => l.reduce((t, x) => t + 1000 * (voiceSecs[x] || 1 + x.length * .065) + 550, 0), dark = now() + 1600 + ms(BYE_SAY) + 1500, cheek = dark + 3500, mic = cheek + 900 + ms(BYE_GONE) + 250, fee = mic + 2600 + ms(BYE_CHEEK) + 300, rev = fee + 1100 + ms([BYE_FEE].concat(BYE_OFF)) + 4600 + ms([BYE_LAST]) + 500;
    setState({ status: 'bye', cur: null, bye: { dark, cheek, mic, fee, rev, end: rev + 1500 + ms(REVIEW) + 2600, over: rev + 1500 + ms(REVIEW) + 2600 + LAST_LOOK } });
  },
  finNext() { const k = st0().fin || 0, n = order().length, quiet = S.config.mute; if (finWait()) return setState({ finAt: 0 }); if (k >= n - 1) return setState({ fin: n, finAt: 0, winAt: now() + (quiet ? 0 : Math.round(1100 + sayMs([LAST_ONE], 300))) }); const t = placeSay(k + 1); setState({ fin: k + 1, finAt: t && !quiet ? now() + Math.round(1050 + sayMs([t], 0)) : 0 }); },
  pause() { setState({ paused: true, rem: remaining() }); },
  resume() { setState({ paused: false, endsAt: now() + (st0().rem || 0) }); },
  add15() { const s = st0(); setState(s.paused ? { rem: s.rem + 15000, dur: s.dur + 15000 } : { endsAt: s.endsAt + 15000, dur: s.dur + 15000 }); },
  void() { const sc = clone(S.scores), id = st0().cur.id; sc.void[id] = !sc.void[id]; saveScores(sc); render(); },
  adj(id, d) { const sc = clone(S.scores); sc.adj[id] = (sc.adj[id] || 0) + d; saveScores(sc); render(); },
  remove(id) { ['players', 'signup', 'priv', 'answers', 'secret', 'draws', 'pics'].forEach(c => store.set(c + '/' + id, null).catch(() => {})); },
  toggleRound(id) { const q = clone(S.quiz), r = q.rounds.find(x => x.id === id); r.on = !r.on; S.quiz = q; ui.draft = null; store.set('host/quiz', q).catch(saveErr); render(); },
  moveRound(id, d) { const q = clone(S.quiz), i = q.rounds.findIndex(x => x.id === id), j = i + d; if (j < 0 || j >= q.rounds.length) return; [q.rounds[i], q.rounds[j]] = [q.rounds[j], q.rounds[i]]; S.quiz = q; ui.draft = null; store.set('host/quiz', q).catch(saveErr); render(); },
  reset() { if (ui.arm !== 'reset') { ui.arm = 'reset'; render(); clearTimeout(armT); armT = setTimeout(() => { ui.arm = false; schedule(); }, 4000); return; } ui.arm = false; saveScores(blank()); S.state = null; setState({ status: 'lobby', epoch: now(), r: 0, q: -1, cur: null, reveal: null, endsAt: 0, paused: false, frozen: {}, snowUsed: {}, snowWon: {} }); },
  wipeAll() { if (ui.arm !== 'wipeAll') { ui.arm = 'wipeAll'; render(); clearTimeout(armT); armT = setTimeout(() => { ui.arm = false; schedule(); }, 4000); return; } order().forEach(H.remove); ui.arm = 'reset'; H.reset(); toast('All players, photos and answers deleted.'); },
  doors() { S.config = Object.assign({}, S.config, { open: !S.config.open }); store.set('game/config', S.config).catch(saveErr); toast(S.config.open ? order().some(id => S.players[id].bot) ? 'Doors open. Test players are still here, so remove them before you start.' : 'Doors open. Players can join now.' : 'Doors closed. The link shows the teaser again.'); render(); },
  saveTime() { const v = $('#showat').value; S.config = Object.assign({}, S.config, { showAt: v ? new Date(v).toISOString() : '' }); store.set('game/config', S.config).then(() => toast(v ? 'Countdown is on the teaser page.' : 'Countdown removed.'), saveErr); render(); },
  saveUrl() { S.config = Object.assign({}, S.config, { joinUrl: ($('#joinurl').value || '').trim() }); store.set('game/config', S.config).then(() => toast('Link saved.'), saveErr); render(); },
  // The TV tab has a name so a second press finds it again instead of opening two that both talk. If this page is itself in the tab with that name
  // (it was the big screen until someone went to the host page), give the name up first, or the big screen would open on top of this page.
  openTv() {
    if (window.name === 'naughty-tv') window.name = ''; const w = window.open('', 'naughty-tv'); if (!w) return toast('Your browser blocked the new tab. Allow pop-ups for this page, then try again.');
    let old = false; try { old = w.location.hash === '#tv'; } catch (e) {} if (old) toast('The big screen is already open in another tab.'); else w.location.href = location.origin + location.pathname + '#tv'; w.focus();
  },
  // Someone who has really joined always wins over their stand-in, so a stand-in is only added when that name is free.
  addBots() { const real = order().filter(id => !S.players[id].bot).map(spokenName); let n = order().filter(id => !S.players[id].bot).length; FAMILY.forEach((b, i) => { const id = 'bot' + i; if (real.includes(b[0]) || n++ >= MAX_PLAYERS) return; store.set('signup/' + id, { snack: b[2], present: b[3], song: b[4], phrase: b[5], ghost: b[6] }).catch(saveErr); store.set('players/' + id, Object.assign({ name: b[0], av: b[1], at: now() + i, bot: true }, b[7] ? { kid: true } : {})).catch(saveErr); }); toast('Test players added.'); },
  // On the day: if the real Amber joins while the pretend one is still here, the pretend one goes.
  dropTwins() { const real = order().filter(id => !S.players[id].bot).map(id => pname(id).toLowerCase()); order().filter(id => S.players[id].bot && real.includes(pname(id).toLowerCase())).forEach(H.remove); },
  // Try out the round being edited. Everything it needs is copied into try.html, which has its own pretend database.
  tryRound() {
    const q = clone(ui.draft || S.quiz), rd = Object.assign(q.rounds[Math.min(ui.er, q.rounds.length - 1)], { on: true, half: false }), t = now(), docs = {}; q.rounds = [rd];
    [['You', 'star', 'Cold roast potatoes', 'A novelty tie', 'Last Christmas', 'To be fair', 'Hide the TV remote']].concat(BOTS).forEach((b, i) => { const id = i ? 'bot' + (i - 1) : 'pyou'; docs['signup/' + id] = { snack: b[2], present: b[3], song: b[4], phrase: b[5], ghost: b[6] }; docs['players/' + id] = Object.assign({ name: b[0], av: b[1], at: t + i }, i ? { bot: true } : {}); });
    ['host'].concat((rd.qs || []).map(x => x.id)).forEach(id => { if (S.pics[id]) docs['pics/' + id] = S.pics[id]; });
    Object.assign(docs, { 'host/quiz': q, 'game/scores': blank(), 'game/config': Object.assign({}, S.config, { open: true, quiet: false }), 'game/state': { status: 'lobby', epoch: t } });
    window.trySeed = { name: rd.name, docs }; const d = document.createElement('dialog'); d.id = 'trybox'; d.setAttribute('aria-label', 'Try a round'); d.innerHTML = '<iframe src="try.html" title="Try a round" allow="autoplay"></iframe>'; d.addEventListener('close', () => { d.remove(); window.trySeed = null; }); document.body.appendChild(d); d.showModal();
  },
  clearBots() { order().filter(id => S.players[id].bot).forEach(H.remove); },
  // Test players: they answer by themselves so the host can rehearse alone.
  bots(stage) {
    const s = st0(), bs = order().filter(id => S.players[id].bot); if (!bs.length) return; const q = stage === 'vote' || stage === 'ready' || stage === 'court' || stage === 'prank' || stage === 'solo' ? null : curQ(), rd = getRound(s.r);
    bs.forEach((id, i) => setTimeout(() => {
      if (st0().epoch !== s.epoch || st0().r !== s.r) return;
      const ans = p => { const d = S.answers[id], a = d && d.e === s.epoch ? clone(d.a) : {}; a[q.id] = Object.assign({}, a[q.id], p); const doc = { e: s.epoch, a }; S.answers = Object.assign({}, S.answers, { [id]: doc }); store.set('answers/' + id, doc).catch(() => {}); };
      const pv = p => { const d = Object.assign({}, privOf(id), p); S.priv = Object.assign({}, S.priv, { [id]: d }); store.set('priv/' + id, d).catch(() => {}); };
      if (stage === 'solo') { const [k, of] = soloAt(); if (k === 'guess' && id !== of && st0().so.list.includes(id) && !soloSaid(id, of)) pv({ so: Object.assign({}, privOf(id).so, { [of]: Math.random() < .25 ? { no: 1 } : { t: pick(SOLO_FIBS) } }) }); return; }
      if (stage === 'vote') return pv({ vote: Math.random() < .6 ? 'naughty' : 'nice' });
      if (stage === 'ready') return pv({ ready: Object.assign({}, privOf(id).ready, { [readyKey()]: true }) });
      if (stage === 'intro') setTimeout(() => { if (gated() && st0().r === s.r) pv({ ready: Object.assign({}, privOf(id).ready, { [readyKey()]: true }) }); }, 1500 + i * 1100);
      if (stage === 'intro') pv({ bet: Object.assign({}, privOf(id).bet, { [s.r]: pick(order().filter(x => x !== id)) }) });
      if (stage === 'prank') { const n = (st0().pn || 0) + 1, had = (privOf(id).prank || {})[s.r]; if ((secOf(id) || {}).elf && n <= PRANKS && !(had && had.n >= n)) pv({ prank: Object.assign({}, privOf(id).prank, { [s.r]: { n, t: pick(order().filter(x => x !== id)) } }) }); return; }
      if (stage === 'court') { const k = s.r + '_' + s.ci; if (id !== s.who && st0().status === 'court' && st0().ci === s.ci) pv({ court: Object.assign({}, privOf(id).court, { [k]: Math.random() < .65 ? 'y' : 'n' }) }); return; }
      if (stage === 'accuse') pv({ acc: Object.assign({}, privOf(id).acc, { [s.r]: pick(order().filter(x => x !== id)) }) });
      if (stage === 'write') ans({ fib: pick(q.decoys) });
      if (stage === 'open' && eff() === 'open') {
        if ((secOf(id) || {}).mission && !(privOf(id).done || {})[s.r] && Math.random() < (rd.type === 'lightning' ? .6 : .25)) pv({ done: Object.assign({}, privOf(id).done, { [s.r]: claim() }) });
        if (rd.type === 'lightning') return ans({ v: q.answers.map(t => Math.random() < .65 ? t : !t) });
        if (q.author === id) { if (rd.type === 'doodle') store.set('draws/' + id, { q: q.id, s: [[1, 6, ...Array.from({ length: 40 }, (_, k) => [50 + Math.round(26 * Math.cos(k / 6.2)), 58 + Math.round(26 * Math.sin(k / 6.2))]).flat()], [2, 4, 40, 50, 42, 52], [2, 4, 60, 50, 58, 52], [0, 4, 38, 68, 50, 76, 62, 68], [3, 8, 26, 34, 74, 34, 60, 8, 40, 14, 26, 34]] }).catch(() => {}); return; }
        const own = (secOf(id) || {}).own; let v = Math.random() < .5 ? q.answer : Math.floor(Math.random() * q.options.length); if (v === own) v = q.answer; ans({ v, f: Math.round(remaining() / s.dur * 100) / 100 });
      }
    }, stage === 'open' ? (s.read ? s.read.end - now() : s.openAt - now()) + 2500 + i * 1100 + Math.random() * 2500 + (i === bs.length - 1 && bs.length > 1 ? 18000 : 0) /* one slowcoach, so the host can test a snowball */ : stage === 'write' && s.hear ? Math.max(0, s.hear - now()) + 1500 + i * 700 : 500 + i * 300));
  }
};

Object.assign(H, SOLO_H, ROAST_H); // Unfinished Business: see theme/unfinished.js

/* ---------- what players do ---------- */
function submit(qid, patch) { const s = st0(), d = S.answers[me.id], a = d && d.e === s.epoch && d.a ? clone(d.a) : {}; a[qid] = Object.assign({}, a[qid], patch); const doc = { e: s.epoch, a }; S.answers = Object.assign({}, S.answers, { [me.id]: doc }); store.set('answers/' + me.id, doc).catch(() => toast("Your answer didn't send. Check your Wi-Fi and tap again.")); render(); }
function upd(patch) { const d = Object.assign({}, privOf(me.id), patch); S.priv = Object.assign({}, S.priv, { [me.id]: d }); store.set('priv/' + me.id, d).catch(saveErr); render(); }
// When a player says they've done their mission. The host's list shows the time and the question.
const claim = () => { const s = st0(); return { t: now(), q: s.cur && s.cur.type !== 'lightning' ? s.cur.n : 0 }; };
const inR = (k, v) => upd({ [k]: Object.assign({}, privOf(me.id)[k], { [st0().r]: v }) });
const locked = () => { const c = st0().cur, a = c && ansOf(me.id, c.id); return !!(a && a.v !== undefined); };
const P = {
  nope() { ui.nope = (ui.nope || 0) + 1; buzz([40, 40, 40]); render(); },
  goJoin() { ui.goJoin = true; render(); window.scrollTo(0, 0); },
  unwrap(d) { const k = Number(d.k), o = ui.opened || []; ui.opened = o.includes(k) ? o.filter(x => x !== k) : o.concat(k); buzz(30); render(); },
  meter() { if (Gauge.busy) return; ui.meter = null; Gauge.test(k => { ui.meter = k; const nice = VERDICTS[k][0] < 50, el = $('#gauge'), b = el && el.getBoundingClientRect(); render(); Fx.play(nice ? 'tada' : 'trombone'); buzz(nice ? [40, 30, 90] : [160, 60, 260]); Burst.fire(nice ? 'nice' : 'naughty', b ? b.left + b.width * VERDICTS[k][0] / 100 : undefined, b ? b.top + 50 : undefined); }); render(); },
  quip() { ui.quip = (ui.quip || 0) + 1; Fx.play('boing'); render(); },
  jav(d) { ui.join.av = d.k; render(); }, jkid(d) { ui.join.kid = d.k === '1'; render(); },
  jgo(n, id) { ui.jstep = n; render(); window.scrollTo(0, 0); const e = $('#' + (id || 'jhead')); if (e) e.focus({ preventScroll: !id }); },
  jback() { P.jgo(Math.max(1, (ui.jstep || 1) - 1)); },
  jcheck1() {
    const name = ($('#jname').value || '').trim().replace(/\s+/g, ' ').slice(0, 12).replace(/^./, x => x.toUpperCase()), no = (t, id) => { P.jgo(1, id); toast(t); };
    if (!name) return no('Type your first name.', 'jname');
    if (!/^[\p{L}][\p{L}\p{M}'\u2019. -]*$/u.test(name) || !/\p{L}{2}/u.test(name)) return no('Just your real first name, please. Letters only.', 'jname');
    if (Object.keys(S.players).some(id => id !== me.id && !S.players[id].bot && S.players[id].name.toLowerCase() === name.toLowerCase())) return no('Someone already has that name. Add the first letter of your surname.', 'jname');
    if (ui.join.kid === undefined) return no('Grown-up or child? Tap one.');
    return name;
  },
  jcheck2() { const x = ui.join.av; if (x && !Object.keys(S.players).some(id => id !== me.id && S.players[id].av === x)) return true; P.jgo(2); toast(x ? 'Somebody just nabbed that one. Pick another!' : 'Pick a character.'); return false; },
  jnext() { const n = ui.jstep || 1, name = P.jcheck1(); if (!name) return; ui.jname = name; if (n === 2 && !P.jcheck2()) return; P.jgo(n + 1); },
  join() {
    const name = P.jcheck1(); if (!name || !P.jcheck2()) return; const info = {}; ASKS.forEach(a => { info[a[0]] = ($('#j' + a[0]).value || '').trim().slice(0, 60); });
    const gap = ASKS.find(q => !info[q[0]]); if (gap) { P.jgo(3, 'j' + gap[0]); return toast(NEED[gap[0]]); } // every answer is used in the show, so nobody gets in without all five
    if (!S.players[me.id] && order().length >= MAX_PLAYERS) return toast('The show is full: ' + MAX_PLAYERS + ' players are in.');
    const old = S.players[me.id]; ui.edit = false; ui.jstep = 1; ui.jname = undefined;
    store.set('players/' + me.id, { name, av: ui.join.av, kid: !!ui.join.kid, at: old ? old.at : now() }).then(() => store.set('signup/' + me.id, info)).then(() => { if (ui.join.pic) { const d = ui.join.pic; ui.join.pic = null; return store.set('pics/' + me.id, { d }); } }).catch(() => toast("You couldn't join just then. Check your Wi-Fi and try again.")); window.scrollTo(0, 0);
  },
  edit() { const p = S.players[me.id]; ui.join = { av: p.av, kid: !!p.kid }; ui.jstep = 1; ui.jname = undefined; ui.edit = true; render(); },
  pick(d) { const c = st0().cur; if (eff() !== 'open' || locked()) return; ui.sel = { q: c.id, i: Number(d.i) }; render(); },
  lock() { const c = st0().cur; if (!c || eff() !== 'open' || locked() || !ui.sel || ui.sel.q !== c.id) return; feel('lock', [30, 30, 110]); submit(c.id, { v: ui.sel.i, f: Math.round(remaining() / st0().dur * 100) / 100 }); },
  fib() { const c = st0().cur, v = ($('#fib_' + c.id).value || '').trim(); if (!v) return toast('Type a fib first, or tap "Give me an idea".'); feel('lock', [30, 30, 110]); submit(c.id, { fib: v.replace(/\s+/g, ' ').slice(0, 60) }); },
  idea() { const q = st0().cur, l = (S.config.ideas || {})[q.id] || []; const i = $('#fib_' + q.id); if (i && l.length) { ui.idea = ((ui.idea || Math.floor(Math.random() * 9)) + 1); i.value = l[ui.idea % l.length]; fibCount(); } },
  lt(d) { const c = st0().cur; if (!c || eff() !== 'open' || frozen()) return; const a = ((ansOf(me.id, c.id) || {}).v || []).slice(); if (a.length >= c.items.length) return; a.push(d.k === '1'); submit(c.id, { v: a }); },
  ready() {
    const x = secOf(me.id), s = st0(); if (!gated()) return; const on = isReady(me.id);
    if (!on && s.status === 'intro' && s.chk && x && (x.elf || x.mission) && ui.open !== s.r + ':' + s.epoch) { const b = $('[data-act=peek]'); if (b) b.scrollIntoView({ block: 'center' }); return toast('Open your secret first.'); }
    if (!on && s.status === 'intro' && s.chk && others().length && !(privOf(me.id).bet || {})[s.r]) { const b = $('[data-act=bet]'); if (b) b.closest('.card').scrollIntoView({ block: 'center' }); return toast('Pick who you think will win first.'); }
    upd({ ready: Object.assign({}, privOf(me.id).ready, { [readyKey()]: !on }) }); if (!on) buzz(60);
  },
  vote(d) { if (st0().status === 'welcome') upd({ vote: d.k }); },
  peek() { ui.open = st0().r + ':' + st0().epoch; render(); },
  bet(d) { if (st0().status === 'intro' && st0().chk) inR('bet', d.id); }, acc(d) { if (eff() === 'accuse') inR('acc', d.id); },
  done() { const d = !(privOf(me.id).done || {})[st0().r]; if (['court', 'secrets', 'elfsoon', 'board', 'half', 'final', 'bye'].includes(st0().status)) return; inR('done', d && claim()); if (d) { ui.tray = null; toast('Noted. Keep a straight face. You\u2019ll be judged after the round.'); buzz(60); } render(); },
  prank(d) { const s = st0(), x = secOf(me.id), p = (privOf(me.id).prank || {})[s.r] || { n: 0 }, got = s.pn || 0; if (!x || !x.elf || got >= PRANKS || d.id === me.id) return; upd({ prank: Object.assign({}, privOf(me.id).prank, { [s.r]: { n: p.n > got ? p.n : got + 1, t: d.id } }) }); toast('Sneaky. ' + pname(d.id) + ' gets it next.'); buzz(40); },
  jury(d) { const s = st0(); if (s.status === 'court' && !s.verdict && s.who !== me.id) upd({ court: Object.assign({}, privOf(me.id).court, { [s.r + '_' + s.ci]: d.k }) }); },
  joker() { const p = privOf(me.id); if (st0().status !== 'intro' || !st0().chk) return; if (p.joker === undefined || p.joker === null) upd({ joker: st0().r }); else if (p.joker === st0().r) upd({ joker: null }); },
  snow(d) { if (!canThrow()) return; ui.tray = null; feel('snow', [30, 30, 90]); const live = snowMarks().includes(d.id); toast('Snowball away! ' + (live ? 'Incoming, ' + pname(d.id) + '!' : pname(d.id) + ' gets it next.')); upd({ snow: Object.assign({ t: d.id, n: snowUsedN(me.id) }, live ? { q: st0().cur.id } : {}) }); },
  trick(d) { ui.tray === d.k ? trickClose() : trickOpen(d.k); }, trickoff() { trickClose(); },
  rx(d) { if (!S.players[me.id] || now() - lastRx < 600) return; lastRx = now(); const n = ((S.players[me.id].rx || {}).n || 0) + 1; seenRx[me.id] = n; floatRx(d.k); store.set('players/' + me.id, Object.assign({}, S.players[me.id], { rx: { k: d.k, n } })).catch(() => {}); },
  pen(d) { Pad.pen = Number(d.k); render(); }, undo() { Pad.strokes.pop(); Pad.send(true); }, wipe() { Pad.strokes = []; Pad.send(true); }
};
const buzz = p => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} };
function floatRx(k) { if (!RX.includes(k)) return; const el = document.createElement('span'); el.className = 'float'; el.textContent = k; el.style.left = 6 + Math.random() * 76 + '%'; $('#over').appendChild(el); setTimeout(() => el.remove(), 2600); }

/* ---------- drawing ---------- */
const INKS = ['#231a3a', '#d3203a', '#0f7048', '#1d5fae', '#ffc83d', '#a8693c', '#ff6fa3', '#ffffff'], INK_NAMES = ['Black', 'Red', 'Green', 'Blue', 'Yellow', 'Brown', 'Pink', 'Rubber'];
const Pad = { strokes: [], q: null, pen: 0, t: 0, down: null,
  paint(cv, s) { const z = cv.width, x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, z, z); x.lineCap = x.lineJoin = 'round'; (s || []).forEach(k => { x.strokeStyle = x.fillStyle = INKS[k[0]] || INKS[0]; x.lineWidth = k[1] * z / 200; x.beginPath(); x.moveTo(k[2] * z / 100, k[3] * z / 100); if (k.length < 6) x.lineTo(k[2] * z / 100 + .1, k[3] * z / 100); for (let i = 4; i < k.length; i += 2) x.lineTo(k[i] * z / 100, k[i + 1] * z / 100); x.stroke(); }); },
  send(nowish) { const go = () => { Pad.t = 0; store.set('draws/' + me.id, { q: Pad.q, s: Pad.strokes }).catch(() => {}); }; const cv = $('#pad'); if (cv) Pad.paint(cv, Pad.strokes); if (nowish) { clearTimeout(Pad.t); go(); } else if (!Pad.t) Pad.t = setTimeout(go, 380); },
  at(e) { const r = $('#pad').getBoundingClientRect(), f = v => Math.max(0, Math.min(100, Math.round(v * 1000) / 10)); return [f((e.clientX - r.left) / r.width), f((e.clientY - r.top) / r.height)]; },
  bind(cv) {
    if (cv.dataset.on) return; cv.dataset.on = 1;
    cv.addEventListener('pointerdown', e => { if (eff() !== 'open') return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} Pad.down = e.pointerId; Pad.strokes.push([Pad.pen, Pad.pen === 7 ? 22 : 6.5, ...Pad.at(e)]); Pad.send(); });
    cv.addEventListener('pointermove', e => { if (Pad.down !== e.pointerId || eff() !== 'open') return; const k = Pad.strokes[Pad.strokes.length - 1], p = Pad.at(e); if (!k || Math.hypot(k[k.length - 2] - p[0], k[k.length - 1] - p[1]) < .7) return; k.push(...p); Pad.send(); });
    ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => { Pad.down = null; Pad.send(true); }));
  }
};
function paintAll() {
  const c = st0().cur; if (!c || c.type !== 'doodle') return;
  if (c.drawer === me.id && Pad.q !== c.id) { Pad.q = c.id; Pad.strokes = (S.draws[me.id] || {}).q === c.id ? S.draws[me.id].s : []; }
  document.querySelectorAll('canvas.sketch').forEach(cv => { const mine = cv.id === 'pad', d = S.draws[c.drawer]; Pad.paint(cv, mine ? Pad.strokes : d && d.q === c.id ? d.s : []); if (mine) Pad.bind(cv); });
}

/* ---------- moving through the opening screens with the arrow keys, a swipe or the buttons ----------
   The host moves the show. A player only moves their own phone, back over screens the TV has already shown. */
function ruleStep(d) {
  const s = st0(); if (s.status !== 'welcome') return;
  if (document.body.dataset.mode === 'play') { const at = ui.look === undefined ? s.step : ui.look, to = Math.max(0, Math.min(s.step, at + d)); if (to === at) return; ui.look = to === s.step ? undefined : to; ui.lookLive = s.step; $('#app').dataset.dir = d < 0 ? 'back' : 'on'; lastFresh = '-'; return render(); }
  if (!me.isHost || (ui.view === 'host' && ui.tab !== 'game')) return;
  if (d < 0) return s.step ? H.welBack() : undefined;
  if (gated() && waiting().length) return toast('Still waiting for ' + names(waiting()) + ' to press ready.');
  if (s.step + 1 >= WELCOME.length && !meeting()) return toast('That\u2019s the last one. Carry on from the host page when everyone has voted.');
  H.welNext();
}
/* Space bar: the same as pressing the big green button, from the host page or the TV. It never opens the doors, starts the show, judges anybody or skips anything,
   and it does nothing while you are typing, or when the only buttons are ones you should choose yourself. */
const NOSPACE = ['start', 'doors', 'award', 'soloPass', 'soloFail', 'tryRound', 'edSave'];
function spaceOn(ev) {
  if (!me.isHost || !['host', 'tv'].includes(ui.view) || (ui.view === 'tv' ? !ui.tvOn : ui.tab !== 'game') || ev.altKey || ev.ctrlKey || ev.metaKey || document.querySelector('dialog[open]')) return;
  const ae = document.activeElement; if (ae && ae.closest('input,textarea,select,summary')) return; if (ae && ae.closest('button,a') && ui.tabbed) return; // someone tabbing with the keyboard still presses the button they are on
  ev.preventDefault(); if (ev.repeat || ui.nab) return; if (ae && ae !== document.body) ae.blur();
  let box = $('#app'); if (ui.view === 'tv') { box = document.createElement('div'); box.innerHTML = hostView(); }
  const b = box.querySelector('.bar .go:not([disabled])'); if (b && !NOSPACE.includes(b.dataset.act)) onClick({ target: b });
}
const KEYS = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 };
Object.assign(P, SOLO_P); P.lookBack = () => ruleStep(-1); P.lookOn = () => ruleStep(1);

/* ---------- pieces used on more than one screen ---------- */
const timer = () => '<div class="tm" role="timer" aria-label="Time left"><div class="tm-track"><div class="tm-bar"></div><span class="tm-s">' + SLEIGH + '</span></div><b class="tm-num"></b></div>';
// The order the paper comes off in: a fixed shuffle, with the giveaway squares of our own pictures saved until last.
function paperOrder(c) { const late = (!c.hasPic && PICS[c.art] || [])[2] || []; return shuffledTiles(c.id).filter(t => !late.includes(t)).concat(late); }
// Elf Emoji: a picture if the question has one, otherwise the plain emoji.
/* Elf Emoji clues come out of a blur. With the usual 60 seconds they are completely clear by 35, and the worst of the blur goes first,
   so there is something to guess at from about 15. If the host changes the clock it keeps the same shape. The number is a blur in hundredths of the picture's width. */
const HAZE = 9, CLEAR_BY = 35 / 60;
const haze = () => { const s = st0(); if (s.status !== 'open' || !s.dur || !s.cur || s.cur.type !== 'emoji') return 0; const t = Math.min(1, Math.max(0, 1 - remaining() / s.dur) / CLEAR_BY); return Math.round(HAZE * Math.pow(1 - t, 1.6) * 20) / 20; };
const clueArt = c => CLUES[c.art] ? '<div class="cluepic haze" style="--z:' + haze() + '"><img src="' + CLUES[c.art] + '" alt="' + (haze() ? 'A blurry picture clue' : esc(c.emoji)) + '"></div>' : '<p class="emo haze" style="--z:' + haze() + '" aria-label="Emoji clue">' + esc(c.emoji) + '</p>';
function wrapPic(c, cls) { const p = c.hasPic && S.pics[c.picId || c.id], n = peeled(), off = new Set(paperOrder(c).slice(0, n)); return '<div class="wrap ' + (cls || '') + '">' + (p ? '<img src="' + esc(p.d) + '" alt="">' : '<svg viewBox="0 0 200 200" role="img" aria-label="A partly wrapped picture">' + (PICS[c.art] || PICS.turkey)[1] + '</svg>') + '<div class="tiles" aria-hidden="true">' + [...Array(24).keys()].map(i => '<i class="' + (off.has(i) ? 'off' : '') + '" data-t="' + i + '"></i>').join('') + '</div></div>'; }
const crime = (c, part) => '<div class="crime"><p class="said">' + esc(c.crime) + '</p>' + (part === 1 ? '' : '<p class="clue' + (part ? ' part' + part : '') + '"><span>' + (EVIDENCE[c.kind] || EVIDENCE.snack)[0] + '</span><b>' + (part === 2 ? '\u2026' : esc(c.clue)) + '</b></p>') + '</div>';
function options(c, mode, rev) {
  const a = mode === 'play' ? ansOf(me.id, c.id) : null, lock = !!(a && a.v !== undefined), own = mode === 'play' && c.type === 'fib' ? (secOf(me.id) || {}).own : -1, sel = lock ? a.v : ui.sel && ui.sel.q === c.id ? ui.sel.i : null;
  return '<div class="opts n' + c.options.length + (c.who ? ' faces' : '') + '">' + c.options.map((o, i) => {
    let k = 'opt c' + (i % 6) + (sel === i && mode === 'play' ? ' sel' : '') + (rev ? (i === rev.idx ? ' right' : ' dim') : '');
    const inner = '<span class="mk">' + (c.who ? av(c.who[i]) : sym(i % 6)) + '</span><span class="tx">' + esc(mode === 'play' && !rev ? said(o) : o) + (own === i ? ' <small>(your fib)</small>' : '') + '</span>' + (rev && rev.picks && mode !== 'play' ? '<span class="pk">' + rev.picks[i].map(id => av(id)).join('') + '</span>' : '') + (rev && rev.auth && rev.auth[i].length ? '<span class="by">Fib by ' + rev.auth[i].map(id => esc(pname(id))).join(' and ') + '</span>' : '') + (rev && i === rev.idx && c.type === 'fib' ? '<span class="by">The truth!</span>' : '');
    return mode === 'play' && !rev ? '<button class="' + k + '" data-act="pick" data-i="' + i + '" aria-pressed="' + (sel === i) + '"' + (lock || eff() !== 'open' || own === i ? ' disabled' : '') + '>' + inner + '</button>' : '<div class="' + k + '">' + inner + '</div>';
  }).join('') + '</div>';
}
function scoreList(gain) { return '<ol class="lb">' + board().map(r => '<li class="' + (r.id === me.id ? 'me' : '') + '"><b class="rk">' + r.rank + '</b>' + who(r.id) + ((S.scores.streak[r.id] || 0) >= 3 ? '<span class="hot" title="On a streak">🔥</span>' : '') + (gain && r.g ? '<span class="gain">' + (r.g > 0 ? '+' : '') + fmt(r.g) + '</span>' : '') + '<b class="tot">' + fmt(r.t) + '</b></li>').join('') + '</ol>'; }
const faces = (act, chosen, ids) => '<div class="faces-pick">' + ids.map(id => '<button class="face' + (chosen === id ? ' on' : '') + '" data-act="' + act + '" data-id="' + esc(id) + '" aria-pressed="' + (chosen === id) + '">' + av(id) + '<span>' + esc(pname(id)) + '</span></button>').join('') + '</div>';
const rxBar = () => '<div class="rx" role="group" aria-label="Send a reaction to the TV">' + RX.map(k => '<button data-act="rx" data-k="' + k + '" aria-label="Send ' + k + '">' + k + '</button>').join('') + '</div>';
const qr = z => S.config.joinUrl ? '<div class="qr" data-qr="' + esc(S.config.joinUrl.replace(/#.*$/, '') + '#join') + '" data-size="' + z + '"></div>' : '';

/* ---------- the teaser page: what people see from the shared link until the host opens the doors ---------- */
const NOTYET = ['Not yet! Santa is still in his pants.', 'I said not yet! Patience, you cheeky sprout.', 'Still no. The elves are hiding the good biscuits.', 'Keep pressing. It is doing nothing, but it is funny.', 'That is it. You are going on the list.', 'The naughty one. Obviously.', 'Fine, have a round of applause for trying. Still no.'];
const TEASE = [['picture', 'Something ridiculous is hiding under the paper. It might be you.'], ['emoji', 'The elves only speak emoji. Can you?'], ['naughty', 'Crimes have been committed. Santa has evidence. Look innocent.'], ['fib', 'Tell enormous lies to the people you love.'], ['doodle', 'You will draw. They will laugh. You will blame the pen.'], ['lightning', 'True or false, at a ridiculous speed. Thinking is not advised.']];
// Visitors can't see the quiz itself, so the host page publishes which rounds are on (publishRounds) and this page follows it.
const teased = () => { const on = S.config.rounds; return Array.isArray(on) && on.length ? on.map(t => TEASE.find(x => x[0] === t)).filter(Boolean) : TEASE; };
const COUNTS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'], howMany = (n, w) => (COUNTS[n] || n) + ' ' + w + (n === 1 ? '' : 's');
const doors = () => !!S.config.open;
// doors shut = visitors only ever see the teaser, even while the host is rehearsing with test players
const backstage = new URLSearchParams(location.search).has('backstage'); // the private rehearsal link on the host page lets one phone in while the doors are shut
const showing = () => !S.players[me.id] && !(backstage && !doors()) && (!doors() || (st0().status === 'lobby' && !ui.goJoin));
function untilShow() { const t = S.config.showAt ? new Date(S.config.showAt).getTime() - now() : 0; if (!(t > 0)) return ''; const m = Math.floor(t / 60000); return [[Math.floor(m / 1440), 'day'], [Math.floor(m / 60) % 24, 'hour'], [m % 60, 'min'], [Math.floor(t / 1000) % 60, 'sec']].map(x => '<span><b>' + x[0] + '</b>' + x[1] + (x[0] === 1 ? '' : 's') + '</span>').join(''); }
function teaser() {
  const o = doors(), v = ui.meter == null ? null : VERDICTS[ui.meter], op = ui.opened || [], join = o ? '<button class="go joinbig live" data-act="goJoin">The doors are open! Join now</button>' : '<button class="go joinbig' + (ui.nope ? ' no' + ui.nope % 2 : '') + '" data-act="nope">Join the show</button><p class="nope" role="status">' + (ui.nope ? NOTYET[(ui.nope - 1) % NOTYET.length] : 'The doors aren\u2019t open yet. Don\u2019t even think about pressing it.') + '</p>';
  return '<div class="hero">' + title() + '<p class="tag">One quiz. ' + howMany(teased().length, 'round') + '. Nobody\u2019s secrets are safe.</p>' + (untilShow() && !o ? '<div class="until" id="until" role="timer" aria-label="Time until the show">' + untilShow() + '</div>' : '') + '<div class="peek">' + SANTA + '</div></div><div class="marquee joinm"><div class="card joinc">' + join + '</div></div>' +
    '<div class="card"><h2>' + howMany(teased().length, 'present') + '. ' + howMany(teased().length, 'round') + '.</h2><p>Go on, have a little look. Tap one to unwrap it.</p><div class="gifts n' + teased().length + '">' + teased().map((x, i) => '<button class="gbox g' + i + (op.includes(i) ? ' open' : '') + '" data-act="unwrap" data-k="' + i + '" aria-expanded="' + op.includes(i) + '">' + (op.includes(i) ? icon(x[0]) + '<span><b>' + esc(RNAME[x[0]]) + '</b>' + x[1] + '</span>' : '<svg viewBox="0 0 120 120" aria-hidden="true">' + gift(20, 112, 80, 66, ['#c81d38', '#0f7048', '#6a34b0', '#1d5fae', '#0b6b75', '#b3541e'][i % 6], '#ffc83d') + '</svg><span><b>Round ' + (i + 1) + '</b>Tap to unwrap</span>') + '</button>').join('') + '</div></div>' +
    '<div class="card meterc' + (Gauge.busy ? ' testing' : '') + '"><h2>The Naughty-o-meter</h2>' + gauge(v, Gauge.busy) + '<button data-act="meter"' + (Gauge.busy ? ' disabled' : '') + '>' + (v ? 'Test me again' : 'Test me') + '</button></div>' +
    '<div class="card hostc">' + medal(S.config.hostPic && S.pics.host ? esc(S.pics.host.d) : SIR_ADAM, ui.quip) + '<div><h2>' + esc(hostName()) + '</h2><p>Quizmaster. Mince pie champion. Always right, even when he isn\u2019t.</p></div></div>' +
    steps('Get ready', [['buzz', 'Charge your phone', 'It\u2019s your buzzer now.'], ['selfie', 'Practise your silliest face', 'There will be a selfie. It will be huge.'], ['gift', 'Remember your worst present', 'Ever. Tell nobody. Especially whoever gave it to you.']], ui.stepsSeen) + '<p class="stuck">There\u2019s nothing to download. Come back to this page when ' + esc(hostName()) + ' says so.</p>';
}
const RNAME = { picture: 'Unwrap the Picture', emoji: 'Elf Emoji', naughty: 'The Naughty List', fib: 'Festive Fibs', doodle: 'Doodle Disaster', lightning: 'Sleigh Dash' };

/* ---------- phones ---------- */
function joinForm() {
  const g = S.signup[me.id] || {}, p = S.players[me.id] || {}, taken = new Set(Object.keys(S.players).filter(id => id !== me.id).map(id => S.players[id].av));
  if (!S.players[me.id] && order().length >= MAX_PLAYERS) return '<div class="card"><h1>The show is full</h1><p>' + MAX_PLAYERS + ' players are already in. Share a phone with someone.</p></div>';
  if (!S.players[me.id] && st0().status !== 'lobby') return '<div class="card"><h1>The show has started</h1><p>Watch the TV. Ask the host to let you in at the next game.</p></div>';
  /* Three short steps instead of one long form. Every box stays on the page (the other steps are only hidden), so nothing typed is ever lost. The golden ticket fills itself in as they go. */
  const n = ui.jstep || 1, pic = ui.join.pic || photo(me.id), ch = ui.join.av && CHARS[ui.join.av], nm = ui.jname !== undefined ? ui.jname : p.name || '', k = ui.join.kid, heads = ['', 'Who are you?', 'Pick your character', 'Top secret'];
  const face = pic ? '<span class="av snap"><img src="' + pic + '" alt="Your selfie">' + HAT + '</span>' : ch ? '<span class="av jface" style="background:' + ch[1] + '"><svg viewBox="0 0 100 100" aria-hidden="true">' + ch[2] + '</svg></span>' : '<span class="av snap none">' + HAT + '</span>';
  const step = (x, h) => '<div class="jstep"' + (n === x ? '' : ' hidden') + '>' + h + '</div>';
  return '<div class="card jcard' + (n === 3 ? ' secret' : '') + '"><ol class="jprog" aria-label="Step ' + n + ' of 3">' + ['You', 'Character', 'Secrets'].map((t, i) => '<li class="' + (i + 1 < n ? 'done' : i + 1 === n ? 'on' : '') + '"' + (i + 1 === n ? ' aria-current="step"' : '') + '><i>' + (i + 1 < n ? '\u2713' : i + 1) + '</i>' + t + '</li>').join('') + '</ol>' +
    '<div class="jtick">' + face + '<div><small>Admit one</small><b id="jshow">' + (esc(nm) || 'Your name') + '</b><span>' + (k === undefined ? 'Naughty or nice?' : k ? 'Child. Definitely nice.' : 'Grown-up. Allegedly.') + '</span></div>' + (pic && ch ? '<span class="av jmini" style="background:' + ch[1] + '"><svg viewBox="0 0 100 100" aria-hidden="true">' + ch[2] + '</svg></span>' : '') + '</div>' +
    '<h1 id="jhead" tabindex="-1">' + heads[n] + '</h1>' +
    step(1, '<label for="jname">Your first name<input id="jname" maxlength="12" autocomplete="given-name" autocapitalize="words" spellcheck="false" aria-describedby="jnameh" value="' + esc(nm) + '"></label><p class="hint" id="jnameh">Your real one, spelt properly. If you win, it gets read out.</p><fieldset><legend>Are you a grown-up or a child?</legend><div class="seg"><button data-act="jkid" data-k="0" class="' + (k === false ? 'on' : '') + '" aria-pressed="' + (k === false) + '">Grown-up</button><button data-act="jkid" data-k="1" class="' + (k ? 'on' : '') + '" aria-pressed="' + !!k + '">Child</button></div></fieldset><div class="jself"><label class="filebtn" for="jselfie">' + (pic ? 'Take another selfie' : 'Take a selfie') + '<input id="jselfie" type="file" accept="image/*" capture="user" data-selfie="1"></label><p class="hint">Pull your best face. It goes on the TV, in a hat.</p></div>') +
    step(2, '<p class="hint">This is you when there\u2019s no room for your face.</p><div class="chars">' + Object.keys(CHARS).map(k => '<button data-act="jav" data-k="' + k + '" class="ch' + (ui.join.av === k ? ' on' : '') + '" aria-pressed="' + (ui.join.av === k) + '" aria-label="' + CHARS[k][0] + (taken.has(k) ? ', taken' : '') + '"' + (taken.has(k) ? ' disabled' : '') + ' style="background:' + CHARS[k][1] + '"><svg viewBox="0 0 100 100" aria-hidden="true">' + CHARS[k][2] + '</svg></button>').join('') + '</div>') +
    step(3, '<p>Hide your phone! This will be used against you later. Answer all ' + howMany(ASKS.length, 'question').toLowerCase() + '. Stuck? Make one up.</p>' + ASKS.map(q => '<label class="jq" for="j' + q[0] + '">' + q[1] + '<input id="j' + q[0] + '" required maxlength="60" autocomplete="off" placeholder="' + q[2] + '" value="' + esc(g[q[0]] || '') + '"></label>').join('')) +
    '</div><div class="jnav">' + (n > 1 ? '<button class="alt" data-act="jback">Back</button>' : '') + (n < 3 ? '<button class="go" data-act="jnext">Next</button>' : '<button class="go" data-act="join">' + (p.name ? 'Save' : 'Join the show') + '</button>') + '</div>';
}
// Mission court starts straight after the accusations, so anyone who hasn't claimed gets one more nudge.
const lastChance = () => { const x = secOf(me.id); return x && !x.elf && x.mission && !(privOf(me.id).done || {})[st0().r] ? '<button class="alt claimnow" data-act="trick" data-k="secret"><span>Did you do your mission?<small>Last chance to claim it!</small></span></button>' : ''; };
const CLAIM_STEPS = '<ol class="claims"><li><b>1</b><span><strong>Keep it secret.</strong> Don\u2019t show or tell anyone.</span></li><li><b>2</b><span><strong>Do it during the round,</strong> while everyone is playing.</span></li><li><b>3</b><span><strong>Then claim it.</strong> Open <strong>My secret</strong> on this phone and tap <strong>I\u2019ve done it!</strong></span></li></ol><p class="noclaim">No claim, no points! It\u2019s worth 50, and everyone votes on it after the round.</p>';
function secretCard() {
  const s = st0(), x = secOf(me.id), d = !!(privOf(me.id).done || {})[s.r]; if (!x || (!x.elf && !x.mission)) return '';
  if (ui.open !== s.r + ':' + s.epoch) return '<div class="card secret shut"><h2>You have a secret</h2><p>Hide your phone, then open it.</p><button data-act="peek">Open my secret</button></div>';
  if (x.elf) return '<div class="card secret"><h2>You are the Secret Elf</h2>' + elfPanel() + '</div>';
  return '<div class="card secret"><h2>Your secret mission</h2><p class="mission">' + esc(x.mission) + '</p>' + CLAIM_STEPS + '</div>';
}
function playView() {
  const s = st0(), st = eff(), p = S.players[me.id], c = s.cur; if (showing()) return teaser(); if (!p || (ui.edit && st === 'lobby')) return '<div class="joinpg">' + title() + '<div class="peek"></div>' + joinForm() + '</div>';
  const rows = board(), mine = rows.find(r => r.id === me.id) || { rank: 1, t: 0 };
  const h = phoneTop(mine);
  if (st === 'lobby') return h + '<div class="card mid"><h1>You\'re in!</h1><p>Look at the TV. The host starts the show when everyone has joined.</p><button class="alt" data-act="edit">Change my answers</button></div>' + tease() + steps('How it works', [['selfie', 'Watch the TV', 'The questions show up there.'], ['buzz', 'Answer on your phone', 'Tap an answer, then lock it in. Fast is good.'], ['gift', 'Guard your secrets', 'Your phone gives you one every round. Hide it.']], true);
  if (st === 'welcome') {
    if (ui.look !== undefined && ui.lookLive !== s.step) ui.look = undefined; const at = ui.look === undefined ? s.step : ui.look;
    if (meeting() && at === s.step) return introPhone(h);
    return phoneRules(WELCOME[at] || WELCOME[0], at, s.step, h);
  }
  if (st === 'solo') return soloPhone(h); if (st === 'roast') return roastPhone(h); if (st === 'warn') return warnPhone(h);
  if (st === 'intro') {
    const pr = privOf(me.id), bet = (pr.bet || {})[s.r], jk = pr.joker;
    if (!s.chk) return roundPage(h);
    const opened = ui.open === s.r + ':' + s.epoch, hd = (n, t, ok, opt) => '<h2 class="stepn"><i class="' + (ok ? 'ok' : '') + '">' + (ok ? '\u2713' : n) + '</i>' + t + (opt ? '<em>Up to you</em>' : '') + '</h2>'; let n = 1;
    return h + '<div class="card head"><p>Next up: ' + esc(s.rd.name) + '</p><h1>Pre-round check</h1></div>' + secretCard().replace(/<h2>(.*?)<\/h2>/, (m, t) => hd(n++, t, opened)) +
      (others().length ? '<div class="card">' + hd(n++, 'Bet on a winner', bet) + '<p>' + (bet ? 'You\u2019re backing <b>' + esc(pname(bet)) + '</b>. Tap someone else to change.' : 'Tap who you think will score most this round. Get it right for 75 points.') + '</p>' + faces('bet', bet, others()) + '</div>' : '') +
      (jk === undefined || jk === null || jk === s.r ? '<div class="card">' + hd(n++, 'Play your joker?', jk === s.r, true) + '<p>' + (jk === s.r ? 'It\u2019s on! Your points from this round\u2019s questions are doubled.' : 'It doubles your points from this round\u2019s questions. You only get one for the whole show, so you can save it.') + '</p><button class="alt" data-act="joker" aria-pressed="' + (jk === s.r) + '">' + (jk === s.r ? 'Take it back' : 'Play my joker now') + '</button></div>' : '') + readyBtn();
  }
  if (st === 'count') return page(h, '<div class="card mid countc' + (c.gold ? ' golden' : '') + '"><h2>' + (c.gold ? 'Golden question! Double points' : 'Get ready') + '</h2><p class="countn">' + (goldLead() ? '\u00d72' : counting()) + '</p></div>');
  if (st === 'mystery') return mysteryPage(); if (st === 'telling') return listenPage(); if (st === 'burst') return phonesDown();
  if (st === 'burstend') { const w = (s.podium || [])[0]; return page(h, (w === me.id ? gainCard(100, 'You were first!') : '<div class="card mid court">' + (w ? '<div class="case">' + av(w) + '</div><h1>' + esc(pname(w)) + ' was first!</h1><p>They get 100 points.</p>' : '<h1>Nobody won that one</h1><p>' + esc(hostName()) + ' is not impressed.</p>') + '</div>') + rxBar() + tease()); }
  if (st === 'accuse' || st === 'accused') { const elf = (secOf(me.id) || {}).elf, a = (privOf(me.id).acc || {})[s.r]; return page(h, '<div class="card"><h1>' + (elf ? 'Act natural' : 'Who was the Secret Elf?') + '</h1>' + (elf ? '<p>They are all guessing who you are. Look confused. Blame someone else.</p>' : st === 'accuse' ? timer() + '<p>Somebody has been playing pranks with elf magic. Catch them for up to 100 points. The fewer people who get it right, the more it\u2019s worth!</p><p class="todo">' + (a ? 'You accused ' + esc(pname(a)) + '. Tap someone else to change.' : remaining() <= 0 ? 'Time\u2019s up! We\u2019re waiting for you. Tap somebody!' : 'Tap who you think it was.') + '</p>' + faces('acc', a, others()) : '<p>' + (a ? 'You accused ' + esc(pname(a)) + '.' : 'You didn\'t accuse anyone.') + ' Look at the TV.</p>') + '</div>' + lastChance()); }
  if (st === 'court') {
    const m = s.sec.missions.find(x => x.id === s.who) || {}, mine2 = s.who === me.id, v = (privOf(me.id).court || {})[s.r + '_' + s.ci], brief = '<div class="brief"><small>' + (mine2 ? 'Your' : esc(pname(s.who)) + '\u2019s') + ' secret mission</small><b>' + esc(m.m) + '</b></div>';
    if (s.verdict) return h + (mine2 ? gainCard(s.verdict === 'yes' ? 50 : 0, s.verdict === 'yes' ? 'Mission complete! They believed you.' : 'Busted! Nobody\u2019s buying it.') : '<div class="card mid court"><div class="case">' + av(s.who) + '</div><p class="stamp ' + s.verdict + '">' + (s.verdict === 'yes' ? 'Guilty of genius!' : 'Busted!') + '</p><p>' + (s.verdict === 'yes' ? esc(pname(s.who)) + ' gets 50 points.' : 'No points for ' + esc(pname(s.who)) + '.') + '</p></div>') + rxBar();
    if (mine2) return h + '<div class="card mid court"><h1>You\u2019re on trial!</h1>' + brief + '<p>They\u2019re voting on you now. Look honest and plead your case.</p></div>';
    return h + '<div class="card mid court"><div class="case">' + av(s.who) + '<h1>Did ' + esc(pname(s.who)) + ' do it?</h1></div>' + brief + '</div><div class="jury" role="group" aria-label="Your vote"><button class="opt c1' + (v === 'y' ? ' sel' : '') + '" data-act="jury" data-k="y" aria-pressed="' + (v === 'y') + '">Yes, I saw it!</button><button class="opt c0' + (v === 'n' ? ' sel' : '') + '" data-act="jury" data-k="n" aria-pressed="' + (v === 'n') + '">No way!</button></div>' + (v ? '<p class="stuck">Vote in. You can change it until the verdict.</p>' + tease() : '');
  }
  if (st === 'elfsoon') return elfSoonPhone(h);
  if (st === 'secrets') { const g = (S.scores.q['mbe'[s.step] + '_' + s.r] || {})[me.id] || 0; return h + gainCard(g, ['Mission points', 'Bet points', elfNote()][s.step]) + (s.step === 1 && (s.sec.snow || []).includes(me.id) ? '<div class="card ice mid"><h1>You won the round!</h1><p>Here\u2019s an extra snowball. You now have <b>' + (snowLeft(me.id) + (snowAir(me.id) ? 1 : 0)) + '</b>.</p></div>' : '') + '<div class="card mid"><h2>Look at the TV</h2><p>All the secrets are coming out.</p></div>' + rxBar() + tease(); }
  if (st === 'board') return h + (nabbed().length ? '<div class="card mid nabc"><h1>' + (nabbed().includes(me.id) ? 'You were caught cheating!' : names(nabbed()) + (nabbed().length > 1 ? ' were' : ' was') + ' caught cheating!') + '</h1><p>' + (nabbed().includes(me.id) ? 'That\u2019s <b>' + fmt(s.nab[me.id]) + '</b>. Everybody knows.' : 'Point at them. Tut loudly.') + '</p></div>' : '') + (bonusPart() ? '<div class="card mid ' + (bonusPart() === 2 && bonusKid(me.id) ? 'gainc good' : '') + '"><h1>' + (bonusPart() === 1 ? 'Stop the sleighs!' : bonusKid(me.id) ? '+' + KID_BONUS + '!' : 'Children\u2019s bonus') + '</h1><p>' + (bonusPart() === 1 ? 'Eyes on the TV. The judges want a word.' : bonusKid(me.id) ? 'A bonus for being brilliant. Go and get them!' : 'The children just got ' + KID_BONUS + ' points each. You did not.') + '</p></div>' : '') + whyMine() + (lastBoard() ? '<div class="card mid"><h1>Final scores: top secret</h1><p>Eyes on the TV. The final countdown is coming.</p></div>' : '<div class="card"><h1>' + (s.rd.half ? 'Half-time scores' : 'Scores') + '</h1>' + scoreList(true) + '</div>') + rxBar() + tease();
  if (st === 'half') return halfPhone(h, mine);
  if (st === 'bye') return byePhone(h, mine);
  if (st === 'final') { const done = finDone(), i = rows.length - rows.findIndex(r => r.id === me.id); return h + (done ? '<div class="card"><h1>' + (mine.rank === 1 ? 'You won! Top of the nice list!' : 'You came ' + ordinal(mine.rank)) + '</h1>' + (mine.rank === 1 ? '<img class="wonp" src="assets/rules/prize.webp" alt=""><p class="mid"><b>You\u2019ve won the chocolate penguin!</b></p>' : '<img class="wonp gin" src="assets/rules/ginger.webp" alt=""><p class="mid"><b>You\u2019ve won a couple of gingerbread men!</b></p>') + scoreList() + '</div>' : finShown() >= i ? '<div class="card mid"><h1>You came ' + ordinal(mine.rank) + '</h1><p>' + fmt(mine.t) + ' points.</p></div>' : '<div class="card mid"><h1>Eyes on the TV</h1><p>Places are being read out from last to first.</p></div>') + rxBar() + tease(); }
  if (!c) return h;
  if (st === 'reading') return readingPage(h, c);
  const mineQ = isAuthor(me.id, c), a = ansOf(me.id, c.id);
  if (st === 'hearing') return hearPage(h, c);
  if (st === 'write' || st === 'wrote') return fibPage(h, c, a);
  if (st === 'ready') return page(h, c.drawer === me.id ? '<div class="card secret"><h2>You are the artist!</h2><p>Hide your phone. You are drawing:</p><p class="mission">' + esc(((secOf(me.id) || {}).words || {})[c.id] || '') + '</p><p class="hint">No letters or numbers. Get ready: the clock starts when the host says go.</p></div>' : '<div class="card mid"><h1>' + esc(pname(c.drawer)) + ' is drawing</h1><p>Watch the TV. When you know what it is, tap it here.</p></div>' + (canThrowNow() ? '<button class="throwb" data-act="trick" data-k="snow">' + actArt('snow') + '<span>Throw a snowball<small>Pick your victim</small></span></button>' : '') + tease());
  if (st === 'dash') return dashPage(h, c, a);
  if (st === 'reveal') return resultPage(h, c, a, mineQ, mine);
  if (c.type === 'doodle' && c.drawer === me.id) return st === 'open' ? artistPage(h, c) : page(h, '<div class="card mid"><h1>Pens down!</h1><p>Let\u2019s see what they made of it.</p></div>' + tease());
  return questionPage(h, c, a, mineQ);
}
// What a player's own phone says about the elf: were they the elf, did they get it, or who did they blame?
const elfNote = () => { const x = st0().sec, a = (x.acc || []).find(y => y.id === me.id); return x.elf === me.id ? 'You were the Secret Elf. ' + (elfCaught() ? 'They caught you!' : 'You got away with it: +' + ELF_ESCAPE + '!') : a && a.ok ? (elfRight().length === 1 ? 'You spotted the elf, and nobody else did!' : 'You spotted the elf!') : a ? 'You blamed ' + esc(pname(a.t)) + '. Wrong!' : 'You didn\u2019t accuse anyone.'; };
const gainCard = (g, w) => '<div class="card mid gainc ' + (g ? 'good' : '') + '"><p class="plus">' + (g ? '+<span data-count="' + g + '">' + fmt(g) + '</span>' : '0') + '</p><p>' + w + '</p></div>';
const title = () => '<div class="logo" role="img" aria-label="The Naughty or Nice Show"><span>The</span> <b class="ln" data-t="Naughty">Naughty</b> <i>or</i> <b class="ln snowy" data-t="Nice">Nice</b> <span>Show</span></div>';

const hostArt = () => S.config.hostPic && S.pics.host ? '<div class="hphoto"><img src="' + esc(S.pics.host.d) + '" alt="">' + CROWN + '</div>' : '<img src="' + SIR_ADAM + '" alt="Your host in a crown and a red bow tie">';
// The full royal portrait, unless the host has chosen a different photo.
const hostStar = () => S.config.hostPic && S.pics.host ? '<div class="portrait">' + hostArt() + '</div>' : '<div class="marquee star"><img src="' + SIR_ADAM_FULL + '" alt="' + esc(hostName()) + ' in a crown and a royal cape, with a microphone and a plate of mince pies"></div>';

/* ---------- the big screen ---------- */
const finDone = () => { const s = st0(); return s.status === 'final' && (s.fin || 0) >= order().length && now() - s.winAt > 2800; };
/* ---------- cheeky comments about the host, for every screen where people are waiting ----------
   {h} becomes the host's name. A new one appears every nine seconds. Add your own here. */
const JOKES = ['{h} practised that entrance in the mirror. Twice.', '{h} wrote these questions himself. We\u2019re so sorry.', '{h} says the crown is real. It came out of a cracker.', '{h} isn\u2019t lost. He\u2019s just looking at his notes.', '{h} was voted Best Host by one person. It was {h}.', '{h} can\u2019t be bribed. He can be given mince pies, though.', 'Nobody tell {h} there\u2019s gravy on his sleeve.', '{h} once lost a staring contest to a snowman.', '{h} asked for a trumpet fanfare. We said no.', '{h} is wearing his lucky pants. They haven\u2019t worked yet.', '{h} knows every answer. They\u2019re written on his screen.', '{h} thinks he\u2019s in charge. Sweet, isn\u2019t he?', '{h} calls this a big production. It\u2019s a laptop.', '{h} rehearsed this with four pretend friends.', '{h} has a royal wave. Nobody asked for it.', '{h} is on the naughty list. Something about the last purple chocolate.', '{h} was going to sing. You\u2019ve been spared.', '{h} has a clipboard. There\u2019s nothing on it.', '{h} ironed his cape for this. Well, he sat on it.'];
const joke = () => JOKES[(Math.floor(now() / 9000) * 7) % JOKES.length].replace(/\{h\}/g, hostName());
const jokeP = () => '<p class="joke">' + esc(joke()) + '</p>', tease = () => '<div class="tease"><div class="tp">' + hostArt() + '</div>' + jokeP() + '</div>';
const santaJoke = () => '<aside class="host-santa"><p class="bubble joke">' + esc(joke()) + '</p>' + SANTA3 + '</aside>';
function santaCol(k, seed, over) { return '<aside class="host-santa' + (over ? ' struckby' : '') + '">' + (over || '') + '<p class="bubble">' + esc(steady(QUIPS[k] || QUIPS.open, seed)) + '</p>' + SANTA3 + '</aside>'; }
function status() { // who has answered, along the bottom of the TV
  const s = st0(), c = s.cur, st = s.status, rev = st === 'reveal'; if (!c) return '';
  return '<div class="crew">' + order().map(id => { const a = ansOf(id, c.id) || {}, d = c.drawer === id, done = (c.type === 'naughty' || c.selfie) && !rev && S.gen && ((S.gen.qs || [])[s.q] || {}).author === id ? order().filter(x => x !== id && (ansOf(x, c.id) || {}).v !== undefined).length >= (order().length - 1) / 2 : st === 'write' ? !!a.fib : c.type === 'lightning' ? (a.v || []).length >= c.items.length : a.v !== undefined, g = (S.scores.q[c.id] || {})[id] || 0;
    return '<div class="mem' + (done || rev || d ? ' in' : '') + '">' + av(id) + '<b>' + esc(pname(id)) + '</b><em>' + (rev ? (S.scores.void[c.id] ? '' : g > 0 ? '+' + fmt(g) : '0') : d ? 'Drawing' : done ? 'Locked in' : 'Thinking') + '</em></div>'; }).join('') + '</div>';
}
function race() {
  const rows = board(), s = st0(), top = Math.max(1, ...rows.map(r => r.t)), prev = S.scores.prev || {};
  return '<ol class="race n' + (rows.length > 7 ? 'many' : 'few') + '">' + rows.map(r => '<li' + (bonusPart() && bonusKid(r.id) ? ' class="boost"' : '') + '><b class="rk">' + r.rank + '</b><span class="rn">' + esc(pname(r.id)) + '</span><span class="lane"><span class="sl" style="--a:' + Math.max(0, (prev[r.id] || 0) / top).toFixed(3) + ';--b:' + Math.max(0, r.t / top).toFixed(3) + '">' + SLEIGH + av(r.id) + '</span></span><b class="tot">' + fmt(r.t) + '</b><em class="gain">' + (r.g ? plus(r.g) : '') + '</em>' + (rows.length < 7 ? whyChips(r.id) : '') + '</li>').join('') + '</ol>';
}
// The three things to do on your phone before every round.
const CHECKS = [['mission', 'Open your secret', 'Don\u2019t show anyone!', 'It\u2019s a mission to do during the round, or you\u2019re the Secret Elf.'], ['bet', 'Place your bet', 'Everyone has to!', 'Who will score the most this round? Get it right for 75 points.'], ['joker', 'Play your joker?', 'Only once in the show', 'It doubles your question points this round. Or save it for later.']];
function tvView() {
  const s = st0(), st = eff(), c = s.cur;
  if (innerHeight > innerWidth && innerWidth < 800) return '<section class="sheet turn">' + title() + '<svg viewBox="0 0 120 90" aria-hidden="true"><rect x="16" y="22" width="88" height="48" rx="9" fill="#10132e" stroke="#ffe9a0" stroke-width="4"/><rect x="26" y="29" width="66" height="34" rx="3" fill="#4b66f0"/><path d="M20 12 q40-14 80 0 M100 12 l-3-10 M100 12 l-11 1" fill="none" stroke="#ffc83d" stroke-width="4" stroke-linecap="round"/></svg><h1>This is the TV page</h1><p>Turn your phone sideways to see it, or open it on the laptop that is plugged into the TV.</p><button class="alt" data-act="toHost">Go to the host page</button></section>';
  if (!ui.tvOn) return '<button class="tvgo" data-act="tvon">' + title() + '<span>Click to go full screen and switch the sound on</span></button>';
  if (st === 'lobby') { const ids = order(); if (!doors()) return '<div class="lobby shut"><div class="joinside">' + title() + '<p class="scan">The doors open soon. Find a seat, charge your phone and hide the good biscuits.</p>' + tease() + '</div>' + SANTA3 + '</div>'; return '<div class="lobby">' + '<div class="marquee"><div class="qrside">' + qr(520) + '<p>' + esc((S.config.joinUrl || '').replace(/^https?:\/\//, '').replace(/\/$/, '')) + '</p></div></div><div class="joinside">' + title() + '<p class="scan">Scan with your phone camera to play</p><div class="crowd">' + (ids.map(id => '<div>' + av(id) + '<b>' + esc(pname(id)) + '</b></div>').join('') || '<p>Who will be first in?</p>') + '</div>' + tease() + '</div>' + SANTA3 + '</div>'; }
  if (st === 'welcome') {
    if (meeting()) return introTv();
    return tvRules(WELCOME[s.step] || WELCOME[0], s.step || 0);
  }
  if (st === 'solo') return soloTv(); if (st === 'roast') return roastTv(); if (st === 'warn') return warnTv();
  if (st === 'intro') {
    return s.chk ? tvCheck(s) : tvRound(s);
  }
  if (st === 'count') return '<section class="countdown' + (c.gold ? ' golden' : '') + '"><p>' + (c.gold ? 'Golden question! Double points!' : c.type === 'doodle' ? 'Pencil ready, ' + esc(pname(c.drawer)) : c.n === c.of && c.of > 1 ? 'Last one of the round!' : 'Question ' + c.n) + '</p><b class="countn">' + (goldLead() ? '\u00d72' : counting()) + '</b>' + (goldLead() && S.config.mute ? '<p class="halfsay goldsay">' + esc(c.gl) + '</p>' : '') + '</section>';
  if (st === 'mystery') return '<section class="sheet burst mid mystery">' + ruleIcon('santa') + ruleTitle('Mystery interruption!') + '<p class="bcount" aria-hidden="true">' + brewing() + '</p><p class="lead"><b>Phones down!</b> A challenge is coming. First to do it wins 100 points.</p></section>' + santaCol('burst', s.r);
  if (st === 'telling') return '<section class="sheet burst mid listen">' + ruleIcon('santa') + ruleTitle('Santa says') + '<p class="dots" aria-hidden="true"><i></i><i></i><i></i></p><p class="lead"><b>Listen!</b></p></section>' + santaCol('burst', s.r);
  if (st === 'burst') return '<section class="sheet burst mid">' + ruleIcon('santa') + ruleTitle('Santa says') + '<p class="dare">' + esc(s.dare) + '</p></section>' + santaCol('burst', s.r);
  if (st === 'burstend') { const w = (s.podium || [])[0]; return '<section class="sheet court mid"><div class="case up">' + (w ? av(w) : '') + '<h1>' + (w ? esc(pname(w)) : 'Nobody moved a muscle') + '</h1></div>' + (w ? '<p class="stamp yes">First!</p><p class="won">+100</p>' : '<p class="lead">No points for anyone. Santa is disappointed.</p>') + '</section>' + santaCol(w ? 'burstend' : 'none', s.r); }
  if (st === 'accuse' || st === 'accused') return '<section class="sheet mid accuse">' + ruleIcon('elf') + ruleTitle('Who was the Secret Elf?') + (st === 'accuse' ? timer() : '') + '<p class="lead">' + (!voteLeft().length ? 'The accusations are in.' : remaining() <= 0 ? 'Time\u2019s up! Still waiting for ' + plural(voteLeft().length, 'accusation') + '. Check your phones.' : st === 'accuse' ? 'Someone in this room has been playing pranks with elf magic. Accuse them on your phone. The fewer who get it right, the more it\u2019s worth!' : 'The accusations are in.') + '</p><div class="crowd big">' + order().map(id => '<div>' + av(id) + '<b>' + esc(pname(id)) + '</b></div>').join('') + '</div></section>' + santaCol('accuse', s.r);
  if (st === 'court') {
    const m = s.sec.missions.find(x => x.id === s.who) || {}, v = s.verdict, k = s.r + '_' + s.ci;
    return '<section class="sheet court"><div class="qtop" style="width:100%"><span class="tab3">' + ruleIcon('gavel') + 'Mission court</span><span class="pill">Case ' + (s.ci + 1) + ' of ' + s.cn + '</span></div><div class="case' + (v === 'yes' ? ' up' : '') + '">' + av(s.who) + '<h1>' + esc(pname(s.who)) + (v ? '' : ' says they did it!') + '</h1></div><div class="brief"><small>The secret mission was</small><b>' + esc(m.m) + '</b></div>' +
      (v ? '<p class="stamp ' + v + '">' + (v === 'yes' ? 'Mission complete!' : 'Busted!') + '</p>' + (v === 'yes' ? '<p class="won">+50</p>' : '<p class="lead">The jury isn\u2019t buying it. No points.</p>') : '<p class="lead">Did it really happen? Vote on your phone.</p><div class="crew">' + order().filter(id => id !== s.who).map(id => { const y = (privOf(id).court || {})[k]; return '<div class="mem' + (y ? ' in' : '') + '">' + av(id) + '<b>' + esc(pname(id)) + '</b><em>' + (y ? 'Voted' : 'Thinking') + '</em></div>'; }).join('') + '</div>') + '</section>' + santaCol(v ? 'court' + v : 'court', s.r + k);
  }
  if (st === 'elfsoon') return elfSoonTv(s);
  if (st === 'secrets' && s.step === 2) return '<section class="sheet secrets step2">' + secretsBody() + '</section><aside class="host-santa"><p class="bubble">' + esc(elfSays()) + '</p>' + SANTA3 + '</aside>';
  if (st === 'secrets') return '<section class="sheet secrets step' + s.step + '">' + cornerIcon(['mission', 'bet', 'elf'][s.step]) + secretsBody() + '</section>' + santaJoke();
  if (st === 'board') return '<section class="sheet board">' + cornerIcon('rounds') + '<h1>' + (s.rd.half ? 'Half-time scores' : s.r + 1 === s.rn && !NN.trying ? 'Everyone home? Let\'s count up' : bonusPart() === 1 ? 'Stop the sleighs!' : bonusPart() ? 'The children\u2019s bonus!' : 'Sleigh race after round ' + (s.r + 1)) + '</h1>' + (s.r + 1 === s.rn && !NN.trying ? '<p class="lead">What everyone earned this round</p>' + (order().length < 9 ? '<ol class="race lastwhy">' + order().map(id => '<li>' + av(id) + '<span class="rn">' + esc(pname(id)) + '</span>' + whyChips(id) + '</li>').join('') + '</ol>' : '') : race() + (s.rd.half ? '<p class="lead">Half time is next. Somebody find the biscuits.</p>' : bonusPart() ? '<p class="halfsay">' + (bonusPart() === 1 ? KID_SAY[Math.max(0, ui.line)] : fmt(KID_BONUS) + ' points each. Watch out, grown-ups!') + '</p>' : '')) + '</section>' + (nabbed().length ? '<aside class="host-santa struckby">' + nabPoster() + '<p class="bubble">' + ['Straight onto the naughty list.', 'That\u2019s coal for you, then.', 'I saw that. So did the reindeer.', 'And you looked so innocent.', 'I\u2019ll be ringing your mother.', 'On the last round? Really?'][s.r + 1 === s.rn ? 5 : s.r % 5] + '</p>' + SANTA3 + '</aside>' : santaJoke());
  if (st === 'half') return halfTv(s);
  if (st === 'bye') return byeTv();
  if (st === 'final') { const rows = board(), n = rows.length, k = finShown(), done = finDone(), roll = k >= n && !done;
    if (done) { const w = rows.filter(r => r.rank === 1); return '<section class="winner"><img class="wonp" src="assets/rules/prize.webp" alt="The prize, a chocolate penguin">' + ruleTitle(w.length > 1 ? 'It\'s a tie!' : pname(w[0].id) + ' wins!') + '<div class="champ">' + w.map(r => av(r.id)).join('') + '</div><p class="lead">Officially top of the nice list, with ' + fmt(w[0].t) + ' points</p>' + scoreList() + (S.config.mute ? '<p class="halfsay winsay">' + (ui.line >= winNames().length ? WIN_SAY[1] : WIN_SAY[0]) + '</p>' : '') + '</section>' + SANTA3; }
    return '<section class="sheet finals' + (roll && !finTease() ? ' roll' : '') + '">' + cornerIcon('rounds') + '<h1>' + (roll ? 'And the winner is' : 'The final scores') + '</h1><ol class="lb tvlb">' + rows.map((r, i) => i >= n - Math.min(k, n - 1) ? '<li class="' + (i === n - k ? 'new' : '') + '"><b class="rk">' + r.rank + '</b>' + who(r.id) + '<b class="tot">' + fmt(r.t) + '</b></li>' : '<li class="hid' + ((finWait() && i === n - s.fin) || (roll && !i) ? ' next' : '') + '"><b class="rk">' + (i + 1) + '</b><span>Still wrapped up</span></li>').join('') + '</ol></section>' + santaCol('closed', 'f' + k); }
  if (!c) return ''; const rev = st === 'reveal' ? s.reveal : null;
  if (st === 'dash') return dashTv(s, c);
  let q = '', mood = rev ? (rev.dark ? 'some' : rev.right === 0 ? 'none' : rev.right === rev.of ? 'all' : 'some') : st === 'write' ? 'write' : st === 'closed' || st === 'wrote' ? 'closed' : 'open';
  const head = '<div class="qtop"><span class="tab3">' + ruleIcon('r-' + c.type) + esc(s.rd.name) + '</span>' + (c.type === 'lightning' ? '' : '<span>' + (c.gold ? '<b class="gtag">Golden question: double points</b> ' : '') + '<span class="pill">' + c.n + ' of ' + c.of + '</span></span>') + '</div>' + (st === 'open' || st === 'write' ? timer() : '');
  if (c.type === 'picture') q = '<div class="split">' + wrapPic(c) + '<div><h1 class="q">' + esc(c.prompt) + '</h1>' + options(c, 'show', rev) + '</div></div>';
  else if (c.type === 'emoji') q = CLUES[c.art] ? '<div class="split pict">' + clueArt(c) + '<div><h1 class="q">' + esc(c.prompt) + '</h1>' + options(c, 'show', rev) + '</div></div>' : '<h1 class="q">' + esc(c.prompt) + '</h1>' + clueArt(c) + options(c, 'show', rev);
  else if (c.type === 'naughty') q = crime(c, reading()) + (st === 'reading' ? '<p class="lead hold">Listen first. The names are coming.</p>' : options(c, 'show', rev));
  else if (c.type === 'doodle') q = st === 'ready' ? '<div class="mid"><h1 class="q">' + esc(pname(c.drawer)) + ' is the artist</h1><div class="champ">' + av(c.drawer) + '</div><p class="lead">Phones out. Pick the answer as soon as you know it.</p></div>' : '<div class="split"><canvas class="sketch" width="700" height="700"></canvas><div><h1 class="q">' + esc(c.prompt) + '</h1>' + options(c, 'show', rev) + '</div></div>';
  else if (c.type === 'fib') q = '<h1 class="q">' + esc(c.prompt) + '</h1>' + (c.options ? options(c, 'show', rev) : '<p class="lead' + (st === 'hearing' ? ' hold">Listen first. Then you\u2019ll make up a fake answer.' : '">Type a fake answer on your phone. Make it sound true.') + '</p>');
  else if (c.type === 'lightning') q = rev ? '<ol class="truths">' + c.items.map((x, i) => '<li class="' + (rev.truth[i] ? 't' : 'f') + '"><b>' + (rev.truth[i] ? 'True' : 'False') + '</b><span>' + esc(x) + '</span></li>').join('') + '</ol>' : '<div class="mid"><h1 class="huge">Go, go, go!</h1><p class="lead">' + c.items.length + ' statements on your phone. True or false?</p></div>';
  const fr = !rev && s.frozen && Object.keys(s.frozen).length ? '<p class="snowed">' + Object.keys(s.frozen).map(t => s.frozen[t].map(pname).map(esc).join(' and ') + ' hit ' + esc(pname(t)) + ' with a snowball!').join(' ') + '</p>' : '';
  if (st === 'reading' || st === 'hearing') return '<section class="sheet q3 s-reading ' + c.type + '">' + head + '<div class="qmain">' + q + '</div></section>' + santaCol('open', c.id + 'r');
  return '<section class="sheet q3 s-' + st + ' ' + c.type + (rev ? ' rev' : '') + '">' + head + '<div class="qmain">' + q + '</div>' + fr + (rev && rev.note ? '<p class="note">' + esc(rev.note) + '</p>' : '') + status() + '</section>' + santaCol(mood, c.id + mood, elfBanner(s.prank, rev));
}
function secretsBody() {
  const s = st0(), x = s.sec || {};
  if (s.step === 0) return '<h1>What everyone was up to</h1><ul class="sec">' + (x.missions || []).map(m => '<li class="' + (m.done ? 'ok' : 'no') + '">' + who(m.id) + '<span>' + esc(m.m) + '</span><b>' + (m.done ? '+50' : m.said ? 'Busted' : 'Not claimed') + '</b></li>').join('') + '</ul>' + ((x.missions || []).some(m => m.said) ? '' : '<p class="lead">Nobody claimed a mission. Shocking behaviour.</p>');
  if (s.step === 1) return '<h1>The secret bets</h1><p class="lead">' + (x.win.length ? 'Best score this round: <b>' + x.win.map(id => esc(pname(id))).join(' and ') + '</b>' : 'Nobody scored. Extraordinary.') + '</p>' + ((x.snow || []).length ? '<p class="lead snowwin">' + actArt('snow') + '<span>' + (x.snow.length > 1 ? 'They each win' : 'They win') + ' an extra snowball!</span></p>' : '') + '<ul class="sec">' + (x.bets.map(b => '<li class="' + (b.ok ? 'ok' : 'no') + '">' + who(b.id) + '<span>backed ' + esc(pname(b.t)) + '</span><b>' + (b.ok ? '+75' : 'No luck') + '</b></li>').join('') || '<li><span>Nobody placed a bet. Cautious lot.</span></li>') + '</ul>';
  // Who got it right, who blamed whom, and what it paid. The elf's own points are kept apart, at the bottom.
  const list = a => a.map(id => esc(pname(id))).join(', ').replace(/, ([^,]*)$/, ' and $1'), hits = x.hits || [], pw = (POWERS[x.pw] || POWERS.flip).t, right = elfRight(), others = order().filter(id => id !== x.elf), pay = spotPay(right.length), caught = elfCaught();
  const did = hits.length ? (x.pw === 'jinx' ? 'It worked on ' : 'They pranked ') + [...new Set(hits)].map(id => esc(pname(id)) + (hits.filter(y => y === id).length > 1 ? (hits.filter(y => y === id).length > 2 ? ' three times' : ' twice') : '')).join(', ').replace(/, ([^,]*)$/, ' and $1') + '.' : x.tries ? 'It didn\u2019t work on anybody.' : 'They never used it.', fake = (x.missions || []).some(m => m.id === x.elf) ? ' Their mission was made up.' : '';
  const spots = others.map(id => { const a = x.acc.find(y => y.id === id), ok = a && a.ok; return '<li class="' + (ok ? 'ok' : 'no') + '">' + av(id) + '<b>' + esc(pname(id)) + '</b><em>' + (ok ? '+' + pay : a ? 'Blamed ' + esc(pname(a.t)) : 'Didn\u2019t guess') + '</em></li>'; }).join('');
  return '<h1>The Secret Elf was</h1><div class="unmask"><div class="elfhero"><div class="champ">' + av(x.elf) + '</div><div><p class="huge">' + esc(pname(x.elf)) + '!</p><p class="stamp ' + (caught ? 'yes">Caught!' : 'no">Got away with it!') + '</p>' + (x.esc ? '<p class="escpay">+' + ELF_ESCAPE + ' for not getting caught</p>' : '') + '</div></div><div class="spotwrap"><h2>' + (right.length ? 'Who spotted them? <span>' + right.length + ' of ' + others.length + (right.length === 1 ? ', so ' + pay + ' points!' : ', so ' + pay + ' points each') + '</span>' : 'Who spotted them? <span>Nobody!</span>') + '</h2><ol class="spots n' + others.length + '">' + spots + '</ol><div class="elfdid">' + actArt(x.pw || 'flip') + '<div class="edt"><b>What they did: ' + pw + '</b><span>' + did + fake + '</span></div>' + (hits.length ? '<div class="edv">' + [...new Set(hits)].map(id => { const k = hits.filter(y => y === id).length; return '<span>' + av(id) + (k > 1 ? '<i>\u00d7' + k + '</i>' : '') + '</span>'; }).join('') + '</div>' : '') + '<strong>' + (hits.length ? '+' + pays(x.pw) * hits.length : '0') + '</strong></div></div></div>';
}

/* ---------- the host page ---------- */
const localTime = t => { const d = new Date(t); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
const btn = (act, t, cls, x) => '<button class="' + (cls || '') + '" data-act="' + act + '"' + (x || '') + '>' + t + '</button>';
// Anything that skips part of the show needs pressing twice, so one slip can't lose it.
const skip = (act, t, again) => btn(act, ui.arm === 'sure:' + act ? again || 'Tap again to skip' : t, 'alt', ' data-sure="1"');
// Who still has to accuse somebody. The elf doesn't vote. Host and TV only, and the TV gives a number, never names, or it would show who isn't on the list.
const voteLeft = () => { const s = st0(); return order().filter(id => !(secOf(id) || {}).elf && !(privOf(id).acc || {})[s.r]); };
const tabBtns = l => l.map(t => '<button data-act="tab" data-k="' + t[0] + '" class="' + (t[2] ? 'on' : '') + '"' + (t[2] ? ' aria-current="page"' : '') + '>' + t[1] + '</button>').join('');
/* The strip at the top of the host page: what is on now, what comes next, and whether it waits for you. It follows the same rules as the
   buttons (H.next, H.secNext, H.nextRound), so if the running order ever changes there, change it here too. */
function runSheet() {
  const s = st0(), st = eff(), c = s.cur, n = order().length, L = live(), YOU = ['you', 'You press the button'], SELF = ['self', 'Starts by itself'], wait = t => ['wait', t], nm = id => esc(pname(id));
  const rnd = i => L[i] ? 'Round ' + (i + 1) + ': ' + esc(L[i].name) : roastDue() ? 'Get a drink' : 'The final countdown', out = (where, now, next, how) => ({ where, now, next, how: how || YOU }), afterOpen = () => soloDue() ? 'Unfinished Business' : rnd(0);
  if (st === 'lobby') return doors() ? out('Before the show', n ? plural(n, 'player') + ' in the lobby' : 'Waiting for players', 'The opening act', n > 1 ? YOU : wait('When two have joined')) : out('Before the show', 'The doors are closed', 'Open the doors');
  if (st === 'welcome') {
    const w = WELCOME[s.step] || WELCOME[0], x = WELCOME[s.step + 1], wh = 'Opening act, ' + (s.step + 1) + ' of ' + WELCOME.length, after = x ? (x.k === 'host' ? 'Your big entrance' : x.t) : afterOpen();
    if (meeting()) { const ids = introIds(), i = s.who || 0; return out(wh, i > 0 && i <= ids.length ? 'Introducing ' + nm(ids[i - 1]) : i ? 'All your players' : w.t, ids[i] ? 'Introduce ' + nm(ids[i]) : i <= ids.length ? 'Everyone together' : after); }
    return out(wh, w.k === 'host' ? 'Your big entrance' : w.t, after, gated() && waiting().length ? wait('When everyone is ready') : YOU);
  }
  if (st === 'solo') {
    const o = s.so, [k, id] = soloAt(), steps = soloSteps(o), x = steps[o.k + 1], y = x && x[1] ? nm(x[1]) : '', wh = 'Unfinished Business, ' + (o.k + 1) + ' of ' + steps.length;
    const after = !x ? rnd(0) : { wit: 'Ask ' + y, env: y + '\u2019s envelope', guess: 'Guessing ' + y + '\u2019s mission', show: 'The guesses go on the TV', open: y + '\u2019s envelope opens', evid: y + '\u2019s evidence', verdict: 'Your verdict on ' + y, stamp: 'The verdict on the TV', final: 'The starting scores' }[x[0]];
    if (k === 'open' && !o.m) return out(wh, soloT, 'The mission appears', SELF); if (k === 'evid' && !o.sf) return out(wh, soloT, 'The safe opens');
    return out(wh, soloT, after, k === 'verdict' ? ['you', 'You decide'] : k === 'wit' && !o.w[id] ? ['you', 'You tap the answer'] : k === 'guess' && soloLeft() && soloIn().some(z => !soloSaid(z, id)) ? wait('When they\u2019ve all guessed') : YOU);
  }
  if (st === 'roast') { const k = roastAt(); if (k < 0) return out('Before the roast', roastName(k), k === DRINK ? 'The fake end credits' : 'The roast begins', k === DRINK ? YOU : s.rp ? wait('On hold. You press Carry on') : SELF); return out('The Roast, ' + (k + 1) + ' of ' + ROAST.length, ROAST[k][1], k + 1 < ROAST.length ? ROAST[k + 1][1] : 'The final countdown', k + 1 === ROAST.length ? YOU : s.rp ? wait('On hold. You press Carry on') : SELF); }
  if (st === 'half') return out('Between rounds', 'Half time', rnd(s.r + 1));
  if (st === 'final') { const k = s.fin || 0, rows = board(), x = rows[n - 1 - k], got = rows[n - k]; if (finWait()) return out('The finale', 'Building up to ' + ordinal(got.rank) + ' place', nm(got.id) + ' appears', SELF); return k >= n ? out('The finale', nm(rows[0].id) + ' wins!', 'Say goodbye') : out('The finale', k ? nm(got.id) + ' is in ' + ordinal(got.rank) + ' place' : 'The final countdown', k >= n - 1 ? 'Reveal the winner' : 'Reveal ' + ordinal(x.rank) + ' place'); }
  if (st === 'bye') { const x = byePart(); return out('The finale', x === 8 ? 'Game over' : x === 7 ? 'The End' : x === 6 ? 'His one-star review' : x === 5 ? 'He\u2019s moaning about his wages' : x > 1 ? 'The fake ending' : 'Saying goodbye', x === 8 ? 'Nothing. That\u2019s the show!' : x === 7 ? 'One last snowball' : x === 6 ? 'The End' : x === 5 ? 'His one-star review' : x > 1 ? 'He comes back to moan' : 'The TV goes dark', x === 8 ? ['', ''] : SELF); }
  const wh = 'Round ' + (s.r + 1) + ' of ' + s.rn + ': ' + esc(s.rd.name), rd = getRound(s.r) || { qs: [] }, of = phases(rd), G = S.gen || {}, elf = G.elf && S.players[G.elf];
  const ask = i => { const q = (rd.qs || [])[i] || {}; return rd.type === 'lightning' ? 'The Sleigh Dash' : 'Question ' + (i + 1) + (G.gold === i ? ', the golden one' : '') + (rd.type === 'doodle' && q.author && S.players[q.author] ? ': ' + nm(q.author) + ' draws' : ''); };
  if (st === 'intro') { const w = waiting().length ? wait('When everyone is ready') : YOU; return s.chk ? out(wh, 'Pre-round check', 'How to play this round', w) : out(wh, 'How to play this round', 'The cheating warning', w); }
  if (st === 'warn') return out(wh, 'The cheating warning', ask(0), SELF);
  if (st === 'mystery') return out(wh, 'Mystery interruption', 'The challenge goes on the TV', SELF);
  if (st === 'burst' || st === 'telling') return out(wh, 'Mystery interruption', 'Pick who did it first', ['you', 'You tap a name']);
  if (st === 'burstend') return out(wh, 'Mystery interruption', ask(s.q + 1));
  const list = 'What everyone was up to', claims = order().filter(id => { const d = secOf(id); return d && !d.elf && d.mission && (privOf(id).done || {})[s.r]; }), court = claims.length ? 'Mission court: ' + plural(claims.length, 'case') : list;
  if (st === 'accuse' || st === 'accused') return out(wh, 'Voting for the Secret Elf', court, voteLeft().length ? wait('When everyone has voted') : YOU);
  if (st === 'court') { const x = s.sec.missions.filter(z => z.said && S.players[z.id])[s.ci + 1], t = 'Mission court: ' + nm(s.who); return s.verdict ? out(wh, t, x ? 'Next case: ' + nm(x.id) : list) : out(wh, t, 'Your verdict on ' + nm(s.who), ['you', 'You decide']); }
  if (st === 'elfsoon') return out(wh, rolling() ? 'Drum roll\u2026' : 'Ready for the elf reveal', 'The Secret Elf is unmasked', rolling() ? SELF : YOU);
  if (st === 'secrets') return s.step === 0 ? out(wh, list, 'The bets') : s.step === 1 ? out(wh, 'The bets', elf ? 'The Secret Elf reveal' : 'The scores') : out(wh, 'The Secret Elf revealed', 'The scores');
  if (st === 'board') { const now = 'Scores after round ' + (s.r + 1); return bonusPart() === 1 ? out(wh, 'The children\u2019s bonus', 'The bonus points land', SELF) : out(wh, now, bonusDue() ? 'The children\u2019s bonus' : s.rd.half && s.r + 1 < L.length ? 'Half time' : rnd(s.r + 1)); }
  if (!c) return out(wh, 'This round', 'Move on');
  const q = c.type === 'lightning' ? 'The Sleigh Dash' : 'Question ' + c.n + ' of ' + c.of, shows = c.type === 'lightning' ? 'The answers, read out' : 'The answer';
  if (st === 'ready') return out(wh, q + ': ' + nm(c.drawer) + ' gets ready', nm(c.drawer) + ' starts drawing');
  if (st === 'hearing') return out(wh, q + ': being read out', 'Everyone writes a fib', SELF);
  if (st === 'reading') return out(wh, q + ': being read out', 'The names and the clock', SELF);
  if (st === 'count' && goldLead()) return out(wh, q + ': the golden one', 'The countdown', SELF);
  if (st === 'count') return out(wh, q + ': get ready', 'The clock starts', SELF);
  const inAll = order().filter(id => !isAuthor(id, c)).every(id => { const a = ansOf(id, c.id) || {}; return s.status === 'write' ? a.fib : c.type === 'lightning' ? (a.v || []).length >= c.items.length : a.v !== undefined; }), w = inAll ? YOU : wait('When all are in, or time\u2019s up');
  if (st === 'write') return out(wh, q + ': writing fibs', 'Spot the real answer', w);
  if (st === 'wrote') return out(wh, q + ': fibs are in', 'Spot the real answer');
  if (st === 'open') return out(wh, q + (c.type === 'doodle' ? ': ' + nm(c.drawer) + ' is drawing' : ': answering') + (c.gold ? ' (golden)' : ''), shows, s.paused ? wait('Paused. You press Carry on') : w);
  if (st === 'closed') return out(wh, q + ': time\u2019s up', shows);
  if (st === 'dash') return out(wh, 'Reading the answers out', 'Who scored what', SELF);
  return out(wh, c.type === 'lightning' ? 'The Sleigh Dash scores' : 'The answer to question ' + c.n, s.q === G.burstAt && (S.quiz.dares || []).length ? 'Mystery interruption' : s.q + 1 < of ? ask(s.q + 1) : elf ? 'Voting for the Secret Elf' : court);
}
const runStrip = () => { const x = runSheet(), s = st0(), m = Math.floor((now() - (s.startAt || now())) / 60000); return '<section class="strip" aria-label="Now and up next"><div class="snow1"><p class="sk"><b>Now</b><span>' + x.where + '</span>' + (s.rd && s.status !== 'lobby' && s.status !== 'bye' ? '<em>' + plural(m, 'minute') + ' in</em>' : '') + '</p><h1>' + x.now + '</h1>' + (headNote ? '<p>' + headNote + '</p>' : '') + '</div><div class="snext"><p class="sk"><b>Up next</b></p><h2>' + x.next + '</h2>' + (x.how[1] ? '<p class="how1 ' + x.how[0] + '">' + x.how[1] + '</p>' : '') + '</div></section>'; };
function hostView() { headNote = '';
  const s = st0(), st = eff(), c = s.cur, n = order().length; let h = '<nav class="tabs" aria-label="Host pages">' + tabBtns([['game', 'Run the show', ui.tab === 'game'], [ui.sub || 'players', 'Admin', ui.tab !== 'game']]) + btn('openTv', 'Open the big screen', 'alt') + '</nav>';
  if (ui.tab !== 'game') h += '<nav class="subtabs" aria-label="Admin pages">' + tabBtns([['players', 'Players'], ['questions', 'Questions'], ['actions', 'Player actions'], ['missions', 'Missions and elf'], ['solo', 'Pre-show missions'], ['santa', 'Mystery interruptions']].map(t => t.concat(ui.tab === t[0]))) + '</nav>';
  if (!S.quiz) return h + '<div class="card"><h2>No questions found</h2><p>Reload this page. If it happens again, check the Wi-Fi.</p></div>';
  const admin = { players: hostPlayers, questions: editor, actions: actionsGuide, missions: missionsGuide, santa: santaGuide, solo: soloAdmin }[ui.tab]; if (admin) return h + admin() + '<p class="hint ver">The Naughty or Nice Show, version ' + VERSION + '</p>';
  let bar = '', b = '';
  if (st === 'lobby') {
    b = '<div class="cols"><div class="card"><h2>1. Put this on the TV</h2><p>Open the big screen and drag it onto the TV. Keep this page on your laptop, because it shows the answers.</p>' + btn('openTv', 'Open the big screen') + '</div><div class="card"><h2>2. Get everyone in</h2><p>' + (!doors() ? 'The doors are <b>closed</b>, so the link shows the teaser. Open them when you are ready for people to join.' : n ? plural(n, 'player') + ' in.' : 'Nobody in yet. Everyone scans the code on the TV with their phone camera.') + '</p><div class="crowd sm">' + order().map(id => who(id)).join('') + '</div></div></div><div class="card"><h2>3. Check the rounds</h2><ul class="rounds">' + S.quiz.rounds.map((r, i) => '<li class="' + (r.on ? '' : 'off') + '">' + icon(r.type) + '<span><b>' + esc(r.name) + '</b><small>' + (r.on ? 'About ' + mins(r) + ' minutes' + (r.half ? ', then half-time' : '') : 'Off') + '</small></span>' + btn('up', '↑', 'sm alt', ' data-id="' + r.id + '" aria-label="Move ' + esc(r.name) + ' up"' + (i ? '' : ' disabled')) + btn('toggleRound', r.on ? 'Turn off' : 'Turn on', 'sm ' + (r.on ? 'alt' : ''), ' data-id="' + r.id + '"') + '</li>').join('') + '</ul><p>About <b>' + live().reduce((m, r) => m + mins(r), 0) + ' minutes</b> in total with ' + (n || 5) + ' players.</p><p>Pre-show missions: <b>' + ((S.solo || {}).on ? plural(soloCast().length, 'grown-up') + ' ready' : 'off') + '</b>. ' + btn('tab', 'Check them', 'sm alt', ' data-k="solo"') + '</p></div>' +
      '<div class="card"><h2>Share the link early</h2><p>Send people <b>' + esc((S.config.joinUrl || '').replace(/^https?:\/\//, '').replace(/\/$/, '')) + '</b> now. They get a teaser page, and the Join button says no until you open the doors.</p><label for="showat">When is the show? This adds a countdown (optional)<input id="showat" type="datetime-local" value="' + esc(S.config.showAt ? localTime(S.config.showAt) : '') + '"></label><div class="row">' + btn('saveTime', 'Save the time', 'alt sm') + btn('doors', doors() ? 'Close the doors again' : 'Open the doors', 'alt sm') + '</div></div>' +
      '<div class="card"><h2>4. Your star billing</h2><div class="starbill"><div class="portrait sm">' + hostArt() + '</div><div><label for="hostname">Your stage name<input id="hostname" maxlength="30" value="' + esc(hostName()) + '"></label><div class="row">' + btn('saveHost', 'Save name', 'alt sm') + btn('voice', S.config.mute ? 'Turn the TV voice on' : 'Turn the TV voice off', 'alt sm') + (S.config.hostPic ? btn('hostPicOff', 'Go back to the main picture', 'alt sm') : '') + '</div><label for="hostpic">Use a different photo (it gets a paper crown)<input id="hostpic" type="file" accept="image/*" data-hostpic="1"></label></div></div></div>' +
      '<div class="card"><h2>Rehearse with your own phone</h2><div class="reh">' + (S.config.joinUrl ? '<div class="qr" data-qr="' + esc(S.config.joinUrl.replace(/[#?].*$/, '') + '?backstage#join') + '" data-size="336"></div>' : '') + '<div><ol class="how"><li><b>1</b><span>Scan this private code with your phone and join as a player. Join as <strong>Russell</strong> to see everyone\u2019s introduction. It works with the doors shut, so don\u2019t share it.</span></li><li><b>2</b><span>Add the test players: Michelle, Grace, Lila and Amber. They answer by themselves.</span></li><li><b>3</b><span>Press <strong>Start a private rehearsal</strong> at the bottom. You host here and play on your phone.</span></li></ol><div class="row">' + btn('addBots', 'Add test players', 'alt') + btn('clearBots', 'Remove test players', 'alt') + '</div><p class="hint">Afterwards, go to Admin, then Players. Press Reset the show, remove yourself, then come back here to remove the test players.</p></div></div></div>' +
      '<div class="card"><h2>If phones can\'t join</h2><p>Any internet connection works, so try mobile data. You can also type the address in. The code on the TV uses this link.</p><label for="joinurl">Join link<input id="joinurl" value="' + esc(S.config.joinUrl || '') + '"></label>' + btn('saveUrl', 'Save link', 'alt sm') + '</div>';
    bar = !doors() ? (n > 1 ? btn('start', 'Start a private rehearsal', 'go') + btn('doors', 'Open the doors', 'alt') : btn('doors', 'Open the doors', 'go')) : btn('start', n > 1 ? 'Start the show' : 'Waiting for players', 'go', n > 1 ? '' : ' disabled');
  } else if (st === 'welcome' && meeting()) {
    const ids = introIds(), i = s.who || 0, solo = i > 0 && i <= ids.length, next = ids[i];
    b = '<div class="card"><h2>Your cue</h2><p class="big">' + (solo ? 'Get ' + esc(pname(ids[i - 1])) + ' to stand up and take a bow. Press the button when the voice has finished and the cheering stops.' : i ? 'A big cheer for everybody!' : 'The voice introduces everyone, one at a time. You press the button for each.') + '</p><h2>The voice says</h2><ol class="how">' + introSay().map((x, k) => '<li><b>' + (k + 1) + '</b><span>' + esc(x) + '</span></li>').join('') + '</ol></div>';
    bar = btn('welNext', next ? 'Introduce ' + esc(pname(next)) : i <= ids.length ? 'Everyone together' : 'Next: how to play', 'go') + btn('welBack', 'Back', 'alt') + (soloDue() ? skip('toSolo', 'Skip to Unfinished Business') : skip('begin', 'Skip to round 1'));
  } else if (st === 'welcome') { const w = WELCOME[s.step] || WELCOME[0], vs = order().filter(id => privOf(id).vote).length; b = '<div class="card"><h2>Your cue</h2><p class="big">' + w.say + '</p><h2>On the TV</h2><ol class="how">' + w.l.map((x, i) => '<li><b>' + (i + 1) + '</b><span>' + esc(hn(x)) + '</span></li>').join('') + '</ol>' + '' + (w.k === 'vote' ? '<p>' + vs + ' of ' + n + ' have voted.</p>' : '') + '</div>' + (w.k === 'ask' ? readyCard() : ''); bar = (w.k === 'ask' ? gate('welNext', 'Next') : btn('welNext', s.step + 1 < WELCOME.length ? 'Next' : soloDue() ? 'Next: Unfinished Business' : 'Go to round 1', 'go')) + (s.step ? btn('welBack', 'Back', 'alt') : '') + (s.step + 1 < WELCOME.length ? (soloDue() ? skip('toSolo', 'Skip to Unfinished Business') : skip('begin', 'Skip to round 1')) : ''); }
  else if (st === 'solo') [b, bar, soloT] = soloHost(); else if (st === 'roast') [b, bar] = roastHost();
  else if (st === 'warn') { b = hostHead('') + '<div class="card"><h2>The voice says</h2><p class="big">' + perRound(CHEAT_SAY) + '</p><p>Wag your finger. If you catch anyone, press <b>Caught cheating</b> at the bottom of this page while a question is on.</p></div>'; bar = btn('warnNext', 'Skip to the first question', 'alt'); }
  else if (st === 'intro' && s.chk) { b = hostHead('Get everyone to open their secret, place a bet and think about their joker.') + '<div class="card"><p>' + order().filter(id => (privOf(id).bet || {})[s.r]).length + ' of ' + n + ' have placed a bet. ' + (order().filter(id => privOf(id).joker === s.r).map(id => esc(pname(id))).join(' and ') || 'Nobody') + (order().filter(id => privOf(id).joker === s.r).length > 1 ? ' have' : ' has') + ' played a joker.</p></div>'; bar = gate('toRules', 'Show how to play') + skip('nextRound', 'Skip this round'); }
  else if (st === 'intro') { b = hostHead(S.config.mute ? 'Read out how the round works.' : 'The TV voice explains the round. Start when it has finished, or whenever you like.') + '<div class="card"><ol class="how">' + TYPES[s.rd.type].how.map((x, i) => '<li><b>' + (i + 1) + '</b><span>' + x + '</span></li>').join('') + '</ol></div>'; bar = gate('startRound', 'Start round ' + (s.r + 1)) + skip('nextRound', 'Skip this round'); }
  else if (['burst', 'mystery', 'telling'].includes(st)) {
    const wait = st === 'mystery', pickers = '<div class="faces-pick">' + order().map(id => '<button class="face alt" data-act="won" data-id="' + esc(id) + '">' + av(id) + '<span>' + esc(pname(id)) + '</span></button>').join('') + '</div>';
    b = hostHead('') + '<div class="card">' + (wait ? '<p class="big">Only you can see this. The TV shows it in <b class="bcount in">' + brewing() + '</b></p>' : '<p class="big">' + (st === 'telling' ? 'It\u2019s being read out now. The words appear as it finishes.' : 'It\u2019s on the big screen now.') + '</p>') + '<h2 class="q">' + esc(s.dare) + '</h2>' + (wait ? '<p>Get ready to watch. You\u2019ll pick whoever does it first.</p>' : '<p>Watch closely, then tap whoever does it first. They get 100 points.</p>' + pickers) + '</div>';
    bar = wait ? btn('showDare', 'Show it now', 'alt') : btn('noone', 'Nobody won', 'alt');
  }
  else if (st === 'burstend') { const w = (s.podium || [])[0]; b = hostHead('') + '<div class="card"><h2 class="q">' + (w ? esc(pname(w)) + ' was first: 100 points' : 'Nobody won') + '</h2><p>' + esc(s.dare) + '</p></div>'; bar = btn('afterBurst', 'Next question', 'go') + btn('rewon', 'Change the winner', 'alt'); }
  else if (st === 'accuse' || st === 'accused') { const k = n - 1 - voteLeft().length; b = hostHead('Everyone accuses someone of being the Secret Elf.') + '<div class="card"><p>' + k + ' of ' + (n - 1) + ' have accused someone. ' + (voteLeft().length ? 'Get them arguing. You can\u2019t move on until everybody has voted.' : 'That\u2019s everybody.') + '</p></div>'; { const w = voteLeft(); bar = w.length ? btn('secrets0', 'Waiting for ' + names(w) + ' to vote', 'go', ' disabled') + skip('secrets0', 'Go without them', 'Tap again to go') : btn('secrets0', 'Everyone has voted. Start mission court', 'go'); } }
  else if (st === 'court') {
    const m = s.sec.missions.find(x => x.id === s.who) || {}, k = s.r + '_' + s.ci, vs = v => order().filter(id => id !== s.who && (privOf(id).court || {})[k] === v), side = (v, t) => '<div><b class="n">' + vs(v).length + ' ' + t + '</b>' + (vs(v).map(id => esc(pname(id))).join(', ') || 'Nobody yet') + '</div>', nx = s.sec.missions.filter(x => x.said && S.players[x.id])[s.ci + 1];
    b = hostHead('') + '<div class="card"><h2>' + (s.verdict ? (s.verdict === 'yes' ? 'You gave them 50 points' : 'You gave them nothing') : 'It\u2019s your decision') + '</h2><div class="tally">' + side('y', 'yes') + side('n', 'no') + '</div><p class="hint">Only you can see the votes. Players think the vote decides it, so go with it, or don\u2019t.</p></div>' + '<div class="card court"><div class="case">' + av(s.who) + '<h2>' + esc(pname(s.who)) + ' says they did it</h2></div><div class="mynote ' + (noteOn(s.who) || 'none') + '"><b>' + ({ y: 'Your note: you saw it', n: 'Your note: you didn\u2019t see it' }[noteOn(s.who)] || 'You didn\u2019t make a note') + '</b><span>' + (claimed(s.who) ? 'They claimed: ' + claimed(s.who) : '') + '</span></div><div class="brief"><small>Mission</small><b>' + esc(m.m) + '</b></div><p><b>Counts if:</b> ' + missionHelp(m.m) + '</p></div>';
    bar = s.verdict ? btn('nextCase', nx ? 'Next case: ' + esc(pname(nx.id)) : 'Show all the missions', 'go') + btn(s.verdict === 'yes' ? 'refuse' : 'award', 'Change my mind', 'alt') : btn('award', 'Award 50 points', 'go') + btn('refuse', 'No points', 'alt');
  }
  else if (st === 'elfsoon') {
    const e = S.gen && S.gen.elf, right = order().filter(id => id !== e && (privOf(id).acc || {})[s.r] === e);
    b = '<div class="card"><p class="big">' + (rolling() ? 'Drum roll\u2026' : 'The TV is waiting for you. Get everyone quiet and looking at it, then press the button.') + '</p><p>Only you can see this: the elf is <b>' + esc(pname(e)) + '</b>. ' + (right.length ? names(right) + ' guessed right' + (right.length * 2 >= order().length - 1 ? ', so the elf is caught.' : '. That\u2019s under half, so the elf gets away with it and wins ' + ELF_ESCAPE + ' points.') : 'Nobody guessed right, so the elf gets away with it and wins ' + ELF_ESCAPE + ' points.') + '</p></div>';
    bar = rolling() ? btn('secNext', 'Skip the drum roll', 'alt') : btn('unmask', 'Unmask the Secret Elf', 'go');
  }
  else if (st === 'secrets') { b = '<div class="card secrets">' + secretsBody() + '</div>' + (s.step === 0 ? '<div class="card"><h2>Did they really do it?</h2>' + (S.gen && S.gen.elf && S.players[S.gen.elf] ? '<p>Only you can see this: ' + esc(pname(S.gen.elf)) + ' is the elf, so that mission is made up. It keeps the secret until the reveal.</p>' : '') + '<div class="row">' + s.sec.missions.filter(m => !(S.gen && m.id === S.gen.elf)).map(m => btn('strike', (m.done ? 'Cancel ' : 'Allow ') + esc(pname(m.id)), 'sm ' + (m.done ? 'alt' : ''), ' data-id="' + esc(m.id) + '"')).join('') + '</div></div>' : ''); bar = btn('secNext', ['Show the bets', S.gen && S.gen.elf ? 'Next: the Secret Elf reveal' : 'Show the scores', 'Show the scores'][s.step], 'go'); }
  else if (st === 'half') { b = '<div class="card"><p class="big">Back in <b class="hclock">' + halfLeft() + '</b></p><p>Nothing starts by itself. When the clock runs out, the voice moans every 20 seconds, four times, then goes quiet. Press the button when everyone is back in their seats.</p></div>'; bar = btn('nextRound', 'Start round ' + (s.r + 2) + (s.nextUp ? ': ' + esc(s.nextUp) : ''), 'go') + btn('halfMore', '+1 minute', 'alt'); }
  else if (st === 'board') { b = '<div class="card">' + (bonusPart() ? '' : bonusDue() ? '<p class="big">Next: the children\u2019s bonus. ' + KID_BONUS + ' points each for <b>' + names(bonusKids()) + '</b>.</p>' : bonusTime() ? '<p>No children\u2019s bonus, because nobody joined as a child.</p>' : '') + '<ol class="hwhy">' + board().map(r => '<li><b class="rk">' + r.rank + '</b>' + who(r.id) + '<b class="tot">' + fmt(r.t) + '</b><em class="gain">' + (r.g ? plus(r.g) : '') + '</em>' + whyChips(r.id) + '</li>').join('') + '</ol></div>'; bar = bonusPart() === 1 ? btn('payBonus', 'Skip to the points', 'alt') : bonusDue() ? btn('bonus', 'Children\u2019s bonus: +' + KID_BONUS + ' each', 'go') + skip('nextRound', 'Skip the bonus') : s.rd.half && s.r + 1 < live().length ? btn('halfTime', 'Start half time', 'go') + skip('nextRound', 'Skip the break') : btn('nextRound', s.r + 1 < live().length ? 'Next round: ' + esc(live()[s.r + 1].name) : roastDue() ? 'Get a drink' : 'Go to the final countdown', 'go'); }
  else if (st === 'final') { const k = s.fin || 0, rows = board(), nx = rows[n - 1 - k]; b = '<div class="card"><p class="big">' + (k < n ? 'Only you can see this: ' + ordinal(nx.rank) + ' place is <b>' + esc(pname(nx.id)) + '</b>.' : 'Merry Christmas!') + '</p>' + (k >= n ? scoreList() : '') + '</div>' + (k >= n ? dangerCard() : ''); bar = finWait() ? btn('finNext', 'Skip the build-up', 'alt') : k < n ? btn('finNext', k >= n - 1 ? 'Reveal the winner' : 'Reveal ' + ordinal(nx.rank) + ' place', 'go') : btn('goodbye', 'Say goodbye', 'go') + btn('reset', ui.arm === 'reset' ? 'Tap again to clear the scores' : 'Play again', 'alt'); }
  else if (st === 'bye') { const x = byePart(); b = '<div class="card"><p class="big">' + (x === 1 ? 'Saying goodbye.' : x === 2 ? 'Looks like the end. Say nothing!' : x < 5 ? 'He thinks everyone has gone\u2026' : x === 5 ? 'He\u2019s moaning about his wages. Let him.' : x === 6 ? 'He\u2019s leaving you a review.' : (x === 8 ? 'Game over! That\u2019s the show.' : 'That\u2019s the show. Take a bow. In 15 seconds, a snowball hits the TV.')) + '</p>' + scoreList() + '</div>' + dangerCard(); bar = btn('goodbye', 'Say it again', 'alt') + btn('reset', ui.arm === 'reset' ? 'Tap again to clear the scores' : 'Play again', 'alt'); }
  else {
    const q = curQ(); if (!q || !c) return h + '<div class="card"><p>This question is missing.</p></div><div class="bar">' + btn('next', 'Move on', 'go') + '</div>';
    const need = order().filter(id => !isAuthor(id, c)), got = need.filter(id => { const a = ansOf(id, c.id) || {}; return s.status === 'write' ? a.fib : c.type === 'lightning' ? (a.v || []).length >= c.items.length : a.v !== undefined; }).length, allIn = ['open', 'write'].includes(st) && need.length > 0 && got === need.length;
    b = hostHead((c.type === 'lightning' ? '' : 'Answer: <b>' + esc(c.type === 'fib' ? q.truth : q.options[q.answer]) + '</b>. ') + (['open', 'write', 'closed', 'wrote'].includes(st) ? got + ' of ' + need.length + (s.status === 'write' ? ' fibs in.' : ' locked in.') : '')) + '<div class="card">' + (st === 'open' || st === 'write' ? timer() : st === 'count' ? '<p class="big">Starting in ' + counting() + '</p>' : st === 'reading' ? '<p class="big">Being read out now. The names and the clock come next.</p>' : st === 'hearing' ? '<p class="big">Reading the question out. The clock starts when he\u2019s finished.</p>' : st === 'dash' ? '<p class="big">Reading the answers out: ' + Math.min(c.items.length, Math.max(1, dashing().i + 1)) + ' of ' + c.items.length + '</p><p>The scores follow by themselves.</p>' : '') + (c.crime ? crime(c) : '') + '<h2 class="q">' + esc(c.prompt) + (c.emoji ? ' ' + c.emoji : '') + '</h2>' + (c.options && c.type !== 'picture' && c.type !== 'doodle' ? '' : '') + '<p class="ans">Answer: <b>' + esc(c.type === 'lightning' ? (st === 'dash' ? 'on the TV now' : 'see the TV at the end') : c.type === 'fib' ? q.truth : q.options[q.answer]) + '</b></p>' + (st === 'reveal' ? (q.note ? '<p>' + esc(q.note) + '</p>' : '') : '<p>' + (st === 'ready' ? 'Check ' + esc(pname(c.drawer)) + ' has seen what to draw.' : got + ' of ' + need.length + (s.status === 'write' ? ' fibs in' : ' locked in')) + (s.paused ? ' (paused)' : '') + '</p>' + (allIn ? '<p class="allin" role="status">Everyone has answered! Move on when you\u2019re ready.</p>' : '')) + '</div>' + (st === 'reveal' ? '<div class="card">' + scoreList(true) + btn('void', S.scores.void[c.id] ? 'Count this question again' : 'Cancel this question', 'alt sm') + '</div>' : '');
    if (goldLead()) bar = btn('skipGold', 'Skip to the countdown', 'alt'); else if (st === 'ready') bar = btn('draw', 'Start drawing', 'go'); else if (st === 'write' || st === 'wrote') bar = (allIn || st === 'wrote' ? btn('mix', 'Show the answers', 'go') : skip('mix', 'Show the answers early', 'Tap again to show them')) + ctl(st, s); else if (st === 'open' || st === 'count') bar = (allIn ? btn('close', 'Everyone\u2019s in. End the question', 'go') : skip('close', 'End the question early', 'Tap again to end it')) + ctl(st, s); else if (st === 'hearing') bar = btn('skipRead', 'Skip to the clock', 'alt'); else if (st === 'reading') bar = btn('skipRead', 'Skip to the names', 'alt'); else if (st === 'closed') bar = c.type === 'lightning' ? btn('dash', 'Read out the answers', 'go') : btn('reveal', 'Reveal the answer', 'go'); else if (st === 'dash') bar = btn('reveal', 'Skip to the scores', 'alt'); else bar = btn('next', c.n < c.of && c.type !== 'lightning' ? 'Next question' : 'End the round', 'go');
  }
  if (canFine()) bar += btn('nab', ui.nab ? 'Nobody, carry on' : 'Caught cheating: \u2212' + CHEAT_FINE, 'alt', ' aria-expanded="' + !!ui.nab + '"');
  b = cheatCard() + hostAlerts() + (st !== 'lobby' && watching() ? secretsCard() : '') + b; if (st !== 'lobby') b = '<div class="show' + (watching() || st === 'court' || st === 'solo' ? ' busy' : '') + '"><div>' + b + '</div><aside>' + nowPanel() + '</aside></div>';
  return h + runStrip() + b + '<div class="bar">' + bar + '</div>';
}
// Down the side of the host page: who is doing what, the scores, and what comes next.
function nowPanel() {
  const s = st0(), st = eff(), c = s.cur, rows = board(), scored = rows.some(r => r.t), w = s.status === 'welcome', vote = w && (WELCOME[s.step] || {}).k === 'vote', secs = live();
  const chip = id => { const y = (t, f, ok) => '<em class="' + (ok ? 'y' : '') + '">' + (ok ? t : f) + '</em>', a = c && ansOf(id, c.id) || {};
    if (s.status === 'solo') { const [k, of] = soloAt(); return k === 'guess' && s.so.list.includes(id) && id !== of ? y('Finished', 'Thinking', soloSaid(id, of)) : ''; }
    if (vote) return y('Voted', 'Not voted', privOf(id).vote); if (gated()) return y('Ready', 'Not ready', isReady(id)); if (s.status === 'court') { if (id === s.who) return '<em>On trial</em>'; const v = (privOf(id).court || {})[s.r + '_' + s.ci]; return y(v === 'y' ? 'Yes' : 'No', 'Thinking', v); } if (s.status === 'accuse') return (secOf(id) || {}).elf ? '<em>Secret Elf</em>' : y('Accused', 'Deciding', (privOf(id).acc || {})[s.r]);
    if (!c || !['open', 'write', 'closed'].includes(s.status) || st === 'count' || st === 'reading' || st === 'hearing') return ''; if (c.drawer === id) return '<em>Drawing</em>'; if (isAuthor(id, c)) return '<em>' + (c.type === 'naughty' ? 'Did it!' : 'In the photo') + '</em>';
    return y('Locked in', st === 'closed' || st === 'wrote' ? 'Too slow' : 'Thinking', s.status === 'write' ? a.fib : c.type === 'lightning' ? (a.v || []).length >= c.items.length : a.v !== undefined); };
  const at = s.status === 'bye' ? secs.length + 1 : s.status === 'final' || s.status === 'roast' ? secs.length : w || s.status === 'solo' ? -1 : s.r;
  return '<div class="card"><h2>' + (scored ? 'Scores' : 'Who\u2019s playing') + '</h2><ol class="now">' + rows.map(r => '<li>' + (scored ? '<b class="rk">' + r.rank + '</b>' : '') + '<span class="nm' + (S.players[r.id] && S.players[r.id].bot ? ' bot' : '') + '">' + who(r.id) + '</span>' + chip(r.id) + (scored ? '<b class="t">' + fmt(r.t) + '</b>' : '') + '</li>').join('') + '</ol></div>' +
    '<div class="card"><h2>The whole show</h2><ol class="runs">' + secs.map((r, i) => '<li class="' + (i === at ? 'on' : i < at ? 'done' : '') + '">' + icon(r.type) + '<span>' + esc(r.name) + '</span><em>' + (i < at ? 'Done' : i === at ? 'Now' : mins(r) + ' min') + '</em></li>' + (r.half ? '<li class="' + (i < at ? 'done' : '') + '"><span>&nbsp;Half-time</span></li>' : '')).join('') + '<li class="' + (at === secs.length ? 'on' : '') + '"><span>&nbsp;The final countdown</span></li></ol></div>';
}
const gate = (act, t) => { const w = waiting(); return btn(act, w.length ? 'Waiting for ' + (w.length > 3 ? w.length + ' players' : names(w)) : t, 'go', w.length ? ' disabled' : '') + (w.length ? btn('force', ui.arm === 'force' ? 'Tap again to go' : 'Go without them', 'alt') : ''); };
const readyCard = () => '<div class="card"><h2>Who is ready</h2>' + readyRow() + '</div>';
const ctl = (st, s) => st === 'open' || st === 'write' ? btn(s.paused ? 'resume' : 'pause', s.paused ? 'Carry on' : 'Pause', 'alt') + btn('add15', '+15 seconds', 'alt') : '';
let headNote = '', soloT = ''; const hostHead = t => { headNote = t; return ''; }; // the strip at the top shows this line under Now
/* The host's live list of secrets: who has what, who says they've done it, and the host's note on whether they saw it.
   Only the host page draws this. claimAt is 0 until they claim, and a note only counts for the claim it was made on. */
const claimOf = id => (privOf(id).done || {})[st0().r] || null;
const claimAt = id => { const c = claimOf(id); return c ? c.t || 1 : 0; };
const claimed = id => { const c = claimOf(id), at = c && c.t ? new Date(c.t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : ''; return [c && c.q ? 'question ' + c.q : '', at].filter(Boolean).join(', '); };
const noteOn = id => { const n = ((S.gen || {}).saw || {})[st0().r + '_' + id]; return n && n.t === claimAt(id) ? n.v : ''; };
const sawBtns = id => { const v = noteOn(id), b = (k, t) => btn('saw', (v === k ? '\u2713 ' : '') + t, 'sm ' + (v === k ? 'pick' : 'alt'), ' data-id="' + esc(id) + '" data-v="' + k + '" aria-pressed="' + (v === k) + '"'); return '<div class="row">' + b('y', 'I saw it') + b('n', 'Didn\u2019t see it') + '</div>'; };
const watching = () => !['lobby', 'welcome', 'solo', 'court', 'secrets', 'elfsoon', 'board', 'half', 'roast', 'final', 'bye'].includes(st0().status) && order().some(id => secOf(id));
function secretsCard() {
  const s = st0(), wait = id => claimAt(id) && !noteOn(id) ? 1 : 0, ids = order().sort((a, b) => wait(b) - wait(a)), todo = ids.filter(wait).length; // claims waiting for a note come first
  return '<div class="card watch"><div class="wh"><h2>Secrets to watch</h2><p class="' + (todo ? 'todo' : '') + '">' + (todo ? plural(todo, 'claim') + ' to check' : ids.some(claimAt) ? 'All claims checked' : 'Nobody has claimed yet') + '</p></div><table><thead><tr><th scope="col">Player</th><th scope="col">Secret</th><th scope="col">Have they done it?</th></tr></thead><tbody>' +
    ids.map(id => { const x = secOf(id) || {}, t = claimAt(id);
      return '<tr class="' + (wait(id) ? 'new' : '') + '"><th scope="row">' + who(id) + '</th><td class="m">' + (x.elf ? '<b>Secret Elf</b>, with ' + (POWERS[x.pw] || POWERS.flip).t : esc(x.mission || 'No mission this round')) + '</td><td class="d">' + (x.elf ? '<em>' + (s.pn || 0) + ' of ' + PRANKS + ' pranks used</em>' : t ? '<small><b>Says yes</b>' + (claimed(id) ? ', ' + claimed(id) : '') + '</small>' + sawBtns(id) : '<em>Not yet</em>') + '</td></tr>'; }).join('') + '</tbody></table></div>';
}
/* The top of the host page: anything that has just happened. Gold needs a press, and stays until it gets one. Purple is only for the host to know. */
function hostAlerts() {
  if (!watching()) return ''; const s = st0(), c = s.cur, todo = order().filter(id => claimAt(id) && !noteOn(id)).sort((a, b) => claimAt(a) - claimAt(b)); let h = '';
  if (todo.length) { const id = todo[0], m = (secOf(id) || {}).mission || ''; h += '<div class="card alert needs" role="alert"><p class="tagl">You need to do something' + (todo.length > 1 ? ' <span>' + (todo.length - 1) + ' more after this</span>' : '') + '</p><div class="alrow">' + av(id) + '<div><h2>' + esc(pname(id)) + ' says they\u2019ve done it! Did you see it?</h2><p>' + esc(m) + '</p></div></div>' + sawBtns(id) + '</div>'; }
  const p = S.gen && S.gen.pranks, x = p && c && p.length ? p[p.length - 1] : null;
  if (x && x.q === c.id && ['open', 'closed', 'reveal'].includes(s.status)) { const w = POWERS[x.k] || POWERS.flip; h += '<div class="card alert info">' + actArt(x.k) + '<div><p class="tagl">Just so you know</p><h2>The elf struck! ' + esc(pname(S.gen.elf)) + ' got ' + esc(pname(x.t)) + '</h2><p>' + w.t + (x.k === 'jinx' ? ': if ' + esc(pname(x.t)) + ' gets this wrong, the elf scores.' : '. Keep a straight face.') + '</p></div></div>'; }
  return h;
}
// A pop-up on the host page the moment somebody claims, for when the host is on another tab. On the show page, hostAlerts says it bigger.
let claimSeen = null;
function watchClaims() {
  if (ui.view !== 'host' || !me.isHost) return; const s = st0(), k = s.epoch + ':' + s.r, on = order().filter(claimAt);
  if (claimSeen && claimSeen.k === k) { const fresh = on.filter(id => !claimSeen.ids.includes(id)); if (fresh.length && ui.tab !== 'game' && !['court', 'secrets', 'elfsoon', 'board', 'half', 'final', 'bye'].includes(s.status)) toast(names(fresh) + (fresh.length > 1 ? ' say they\u2019ve' : ' says they\u2019ve') + ' done it: \u201c' + fresh.map(id => (secOf(id) || {}).mission).join('\u201d and \u201c') + '\u201d'); }
  claimSeen = { k, ids: on };
}
function mins(r) { const n = Math.max(2, order().length || 5), t = TYPES[r.type], q = r.type === 'naughty' ? Math.max(n, Math.min(r.max || 7, 2 * n)) : r.type === 'doodle' ? n : r.qs.length, per = { picture: 16, emoji: 15, naughty: 32, fib: 83, doodle: 28 }[r.type]; /* seconds around the clock itself. Most questions end a bit early, so count 60% of the clock */ return Math.max(1, Math.round((r.type === 'lightning' ? 100 : q * (per + Math.max(MIN_SECS, r.secs || t.secs) * .6)) / 60 + 2)); }
function hostPlayers() { const t = totals(); return '<div class="card"><h2>Players and scores</h2>' + (order().map(id => '<div class="prow">' + who(id) + '<b>' + fmt(t[id] || 0) + '</b><span class="row">' + btn('adj', '−10', 'sm alt', ' data-id="' + esc(id) + '" data-d="-10" aria-label="Take 10 points from ' + esc(pname(id)) + '"') + btn('adj', '+10', 'sm alt', ' data-id="' + esc(id) + '" data-d="10" aria-label="Give 10 points to ' + esc(pname(id)) + '"') + btn('remove', 'Remove', 'sm alt', ' data-id="' + esc(id) + '"') + '</span></div>').join('') || '<p>Nobody has joined yet.</p>') + '</div><div class="card"><h2>Start over</h2><p>Clears the scores and goes back to the start. Players stay in.</p>' + btn('reset', ui.arm === 'reset' ? 'Tap again to clear the scores' : 'Reset the show', 'alt') + '</div>' + dangerCard(); }
const dangerCard = () => '<div class="card danger"><h2>All finished?</h2><p>Deletes every player, selfie and answer from the internet. You can\u2019t undo this, so leave it until the end of the night.</p>' + btn('wipeAll', ui.arm === 'wipeAll' ? 'Tap again to delete everything' : 'Delete everyone\u2019s photos and answers', 'danger') + '</div>';

/* ---------- the guide to everything players can do besides answering ----------
   Keep this in step with the rules above: [picture, name, when, how, worth, how many]. */
const ACTIONS = [
  ['Players choose when', 'Everyone starts with one of each. Winning a round earns another snowball.', [
    ['snow', 'Snowball', 'Once they\u2019ve locked in, or after an answer is revealed', 'Tap Snowball, then pick a victim. After locking in, they can hit anyone still thinking, straight away. After an answer, it lands on the next question. In Doodle Disaster they can also throw just before the drawing starts.', 'No points, but it covers the victim\u2019s answers for 5 seconds. Nobody is hit twice on one question, or in the last 10 seconds.', 'One to start with, and another for every round you win. The round is won by the most points from its questions, and a tie counts for everyone in it.'],
    ['joker', 'Joker', 'Before any round, in the pre-round check', 'Tap Play my joker now. You can take it back until everyone\u2019s ready.', 'Doubles your points from that round\u2019s questions. With a golden question, that is four times the points.', 'One each for the whole show']]],
  ['Every round', 'The secrets are on phones, and they all come out at the end of the round.', [
    ['mission', 'Secret mission', 'All through every round', 'Do it without being noticed. Then open My secret on your phone and tap I\u2019ve done it!', '50 points, if you agree they did it. After the round, everyone who claimed goes on trial and the others vote. Only you see the votes, and you decide.', 'A new one each round'],
    ['bet', 'Secret bet', 'Before every round, in the pre-round check', 'Tap the player you think will score the most this round. You can\u2019t pick yourself.', '75 points if you are right', 'One each round'],
    ['elf', 'Secret Elf', 'All through every round', 'One player is chosen in secret and gets a power instead of a mission. They open My secret and pick who gets pranked on the next question.', '25 points for each prank, or 50 for each jinx that works. They get 3 goes. Another 100 if fewer than half the others guess it was them.', 'One player each round, never the same person twice in a row. Needs 3 players.'],
    ['accuse', 'Accuse the elf', 'At the end of every round', 'Tap the player you think was the Secret Elf. You have 25 seconds to argue about it, but the show waits until everybody has picked.', '100 points if only you are right, 75 each for two, 50 each for three, 25 each for more', 'One guess each round']]],
  ['Surprises', 'These happen by themselves. Players only have to react.', [
    ['santa', 'Mystery interruption', 'Once a round, about halfway through', 'A horn sounds and a 10-second countdown starts. Then Santa\u2019s challenge appears. Be the first to do what the TV says, such as shouting Merry Christmas to you. There\u2019s nothing to tap on their phones.', '100 points for whoever is first. You decide, and tap their name on this page.', 'One each round'],
    ['gold', 'Golden question', 'Once a round, never the first question', 'Just answer it. The countdown turns gold to warn everyone.', 'Double points', 'One each round'],
    ['streak', 'Hot streak', 'Any time', 'Get three right in a row. The run carries on from one round to the next.', '25 extra points for the third, and for every right answer after it until you miss one', 'No limit']]],
  ['Just for fun', '', [
    ['rx', 'Reactions', 'Any time there is nothing to answer', 'Tap a face at the bottom of the phone and it floats up the TV.', 'No points, just showing off', 'No limit']]]
];
function actionsGuide() {
  const on = st0().status !== 'lobby' && order().length, left = { snow: id => snowLeft(id) > 0, joker: id => privOf(id).joker == null };
  return '<div class="card"><h2>Player actions</h2><p>Everything players can do besides answering questions. Only you can see this page, so keep it open if someone asks how something works.</p></div><div class="acts">' + ACTIONS.map(g => '<h2>' + g[0] + (g[1] ? '<small>' + g[1] + '</small>' : '') + '</h2>' + g[2].map(a => { const l = on && left[a[0]] ? order().filter(left[a[0]]) : null; return '<article class="card act">' + actArt(a[0]) + '<div><h3>' + a[1] + '</h3><span class="when">' + a[2] + '</span></div><dl><div><dt>How to</dt><dd>' + a[3] + '</dd></div><div><dt>Worth</dt><dd>' + a[4] + '</dd></div><div><dt>How many</dt><dd>' + a[5] + '</dd></div></dl>' + (a[0] === 'mission' ? btn('tab', 'See every mission', 'sm alt', ' data-k="missions"') : a[0] === 'elf' ? btn('tab', 'How the elf works', 'sm alt', ' data-k="missions"') : a[0] === 'santa' ? btn('tab', 'See which ones are coming', 'sm alt', ' data-k="santa"') : '') + (l ? '<p class="left"><b>Still to use it:</b> ' + (l.length ? l.map(id => esc(pname(id)) + (a[0] === 'snow' && snowLeft(id) > 1 ? ' (' + snowLeft(id) + ')' : '')).join(', ') : 'nobody, all gone') + '</p>' : '') + '</article>'; }).join('')).join('') + '</div>';
}

/* ---------- the guide to every secret mission ----------
   [mission, what they are up to, when it counts, 1 if it is easy enough for a child]. The first part must match the wording in questions.json.
   A mission the host has added or reworded isn't in here, so it shows under "Your own missions". */
const MISSIONS = [
  ['They need you for these', 'Play along if you like, but don’t give them away.', [
    ['Call the quizmaster \'Your Majesty\' without being told off.', 'They slip a royal title in when they talk to you. Act as if it’s normal.', 'None of the other players tells them off or asks why they said it.', 1],
['Bring the quizmaster a snack and bow as you hand it over.', 'They turn up with a mince pie, a crisp or whatever is nearest.', 'You get the snack and you get the bow. A drink counts too.', 1]]],
  ['Get someone else to do it', 'The other person has to do it without being told it is a mission.', [
    ['Get another player to say the word \'sprout\'.', 'They steer the chat towards Christmas dinner.', 'Somebody else says “sprout” or “sprouts”. Saying it themselves doesn’t count.'],
    ['Get two people to high-five you.', 'They celebrate everything and hold a hand up.', 'Two different people high-five them. One from a mystery interruption doesn’t count.', 1],
    ['Convince someone they have something on their face.', 'They stare, point or offer a tissue.', 'The other person wipes their face or goes to check.'],
    ['Stare at the ceiling until someone else looks up too.', 'They gaze upwards and say nothing.', 'Somebody else looks up.', 1],
    ['Complain about a smell of reindeer until someone agrees.', 'They sniff, pull faces and ask who that was.', 'Somebody says they can smell it too.'],
    ['Get somebody to sing a bit of a Christmas song.', 'They hum, or get the words wrong on purpose.', 'Somebody else sings a few words.'],
    ['Get someone to ask you \'Are you all right?\'', 'They sigh, groan or look tragic.', 'Somebody asks if they are all right. “What’s wrong?” is close enough.'],
    ['Yawn until somebody else yawns.', 'They yawn, a lot.', 'Somebody else yawns, real or not.'],
    ['Get someone to swap seats or cushions with you.', 'They complain about the draught, the view or a lumpy cushion.', 'They really do swap.']]],
  ['Say something odd', 'Somebody else has to hear it.', [
    ['Say \'ho ho ho\' in three different silly voices.', 'They do three Santas, such as squeaky, posh and very deep.', 'All three voices sound different. They can be spread over the round.', 1],
    ['Pay somebody\'s knees a serious compliment.', 'They tell someone they have lovely knees.', 'They keep a straight face while they say it.'],
    ['Make a reindeer noise and blame somebody else.', 'They snort or grunt, then point at someone.', 'They do both: the noise and the blaming.', 1],
    ['Work the word \'pantaloons\' into a sentence.', 'They drop an old word for baggy trousers into the chat.', 'It is in a whole sentence. Shouting “pantaloons!” doesn’t count.'],
    ['Talk like a pirate for one whole question.', 'Lots of “Arrr!” and “me hearties”.', 'They keep it up from the start of a question until the answer is shown.', 1],
    ['Whisper \'the elves know\' to somebody.', 'They lean in and whisper it, then carry on as normal.', 'One person hears it.', 1],
    ['Tell someone a fact about cheese that you have just made up.', 'They share some very doubtful cheese knowledge.', 'They made it up and said it as if it were true.'],
    ['Give another player a brand new nickname and use it twice.', 'They start calling somebody something new.', 'They say the same new name at least twice. Elf names don’t count.']]],
  ['Do something odd', 'They do these themselves, in front of everybody.', [
    ['Start a round of applause for no reason.', 'They clap when nothing has happened.', 'At least one other person joins in.', 1],
    ['Shake hands with a player and hold on for far too long.', 'They shake someone’s hand and don’t let go.', 'It lasts long enough to get awkward. About ten seconds is plenty.', 1],
    ['Do a tiny dance every time you lock in an answer.', 'A little wiggle each time they answer.', 'They do it for every answer from when they open the mission. Be kind if they miss one.', 1],
    ['Laugh far too hard at something that isn\'t funny.', 'They fall about at something ordinary.', 'It is loud enough for people to look round.', 1],
    ['Do a slow, dramatic wink at everybody in the room.', 'They work round the room, one wink at a time.', 'Everybody gets a wink, and that includes you.', 1]]]
];
const missionKey = t => String(t).toLowerCase().replace(/[^a-z0-9]/g, ''), missionInfo = {}; MISSIONS.forEach(g => g[2].forEach(m => { missionInfo[missionKey(m[0])] = m; }));
const isEasy = t => !!(missionInfo[missionKey(t)] || [])[3];
const missionHelp = t => { const m = missionInfo[missionKey(t)]; return m ? m[2] : /^Get .+ to say "/.test(t) ? 'They get that person to say it. It is the thing that person always says.' : 'They did what it says. You decide.'; };
// The Secret Elf, start to finish. The points match scoreQ and H.secrets.
const ELF_STEPS = [
  ['The round starts', 'One player opens their secret and finds they are the elf, with a magic power. It is picked at random, never the same person twice in a row, and the power is different every round.'],
  ['During the round', 'The elf plays as normal. They also get 3 goes at their power: they open My secret, tap a player, and it hits on the next question. The TV tells everyone it happened, but never who did it.'],
  ['The questions end', 'Everyone else accuses somebody on their phone. They have 25 seconds, so get them arguing. The fewer people who get it right, the more it\u2019s worth: 100, 75, 50, then 25 each. The elf is caught if at least half of them get it. If not, the elf wins 100 points.'],
  ['The big reveal', 'Mission court comes first, then the bets, then the TV unmasks the elf. The elf keeps their prank points even if they were caught.']
];
function elfGuide() {
  return '<div class="card act elfg">' + actArt('elf') + '<div><h2>The Secret Elf</h2><p>Each round, one player is secretly working against everybody else. They have a magic power that messes with other people\u2019s phones.</p></div><ol class="how">' + ELF_STEPS.map((x, i) => '<li><b>' + (i + 1) + '</b><span><strong>' + x[0] + '.</strong> ' + x[1] + '</span></li>').join('') + '</ol><dl>' + Object.keys(POWERS).map(k => '<div><dt>' + POWERS[k].t + '</dt><dd>' + POWERS[k].does + ' Worth ' + pays(k) + (k === 'jinx' ? ' if it works.' : ' each time.') + '</dd></div>').join('') + '<div><dt>You do</dt><dd>Never look at the elf when a prank lands. If it goes quiet, accuse an innocent person. You need at least 3 players.</dd></div></dl></div>';
}
function missionsGuide() {
  const s = st0(), all = S.quiz.missions || [], have = new Set(all.map(missionKey)), used = new Set(((S.gen && S.gen.e === s.epoch && s.status !== 'lobby' && S.gen.used) || []).map(missionKey));
  const mine = all.filter(t => !missionInfo[missionKey(t)]), on = s.rd && !['lobby', 'welcome', 'final', 'bye'].includes(s.status) && order().some(id => secOf(id));
  const card = (t, does, counts, easy) => '<article class="card mis"><h3>' + esc(t) + '</h3><dl>' + (does ? '<div><dt>Looks like</dt><dd>' + does + '</dd></div>' : '') + '<div><dt>Counts if</dt><dd>' + counts + '</dd></div></dl>' + (easy || used.has(missionKey(t)) ? '<p class="tags">' + (easy ? '<span class="easy">Good for children</span>' : '') + (used.has(missionKey(t)) ? '<span class="gone">Already given out</span>' : '') + '</p>' : '') + '</article>';
  const group = (t, sub, cards) => cards.length ? '<h2>' + t + '<small>' + sub + '</small></h2>' + cards.join('') : '';
  return '<div class="card act">' + actArt('mission') + '<div><h2>Secret missions</h2><p>Each round, every player gets a different one on their phone, except the Secret Elf. Only you can see this page.</p></div><dl><div><dt>Children</dt><dd>Anyone who joins as a child only gets missions marked <b>Good for children</b>. Grown-ups get the trickier ones first.</dd></div><div><dt>They do</dt><dd>Read it in secret and do it during the round. When they’ve done it, they open My secret on their phone and tap I’ve done it! Their phone tells them this in three steps, and reminds them once more at the end of the round.</dd></div><div><dt>You do</dt><dd>Keep an eye out, and don’t give anyone away. After the round, everyone who claimed goes on trial on the TV and the others vote. Only you see the votes, and you give the points or refuse them. If someone forgot to claim, you can still allow it on the last missions screen.</dd></div><div><dt>Worth</dt><dd>50 points</dd></div></dl></div>' +
    (on ? '<div class="card"><h2>On phones now, round ' + (s.r + 1) + '</h2><ul class="sec live">' + order().map(id => { const x = secOf(id) || {}, d = !!(privOf(id).done || {})[s.r]; return '<li>' + who(id) + '<span>' + (x.elf ? '<b>Secret Elf: ' + (POWERS[x.pw] || POWERS.flip).t + '</b><small>' + (POWERS[x.pw] || POWERS.flip).does + ' ' + (s.pn || 0) + ' of ' + PRANKS + ' goes used. No mission this round.</small>' : x.mission ? '<b>' + esc(x.mission) + '</b><small>Counts if: ' + missionHelp(x.mission) + '</small>' : 'Nothing this round') + '</span>' + (x.mission ? '<em class="' + (d ? 'ok' : '') + '">' + (d ? '✓ Says it’s done' : 'Not yet') + '</em>' : '') + '</li>'; }).join('') + '</ul></div>' : '') +
    elfGuide() + '<div class="acts miss">' + MISSIONS.map(g => group(g[0], g[1], g[2].filter(m => have.has(missionKey(m[0]))).map(m => card(m[0], m[1], m[2], m[3])))).join('') +
    group('Your own missions', 'Ones you have added or reworded, so you are the judge. These go to grown-ups when children are playing.', mine.map(t => card(t, '', 'They did what it says. You decide.'))) +
    group('Made from your players', 'Up to two a round. They use the thing each player said they always say when they joined.', [card('Get [a player] to say “[their favourite saying]”', 'They try to get that person to come out with their usual line.', 'That person says it. Close enough is fine.')]) +
    '</div><div class="card"><h2>Want to change them?</h2><p>You can add, reword or delete missions at the bottom of the Questions page.</p>' + btn('tab', 'Go to Questions', 'alt', ' data-k="questions"') + '</div>';
}

/* ---------- Santa says: which challenge comes in which round, and how to judge each one ----------
   [challenge, what you will see, who wins, what to have ready]. The first part must match the wording in questions.json. */
const SANTA_SAYS = [
  ['First to shout “Merry Christmas, {host}!”', 'A lot of noise, all at once.', 'The first person to say the whole thing, name included. “Merry Christmas” on its own isn’t enough.'],
  ['First to stand up and take a bow!', 'Everybody leaping off the sofa.', 'The first to be on their feet and bow. Bowing in a chair doesn’t count.'],
  ['First to show {host} something red!', 'People grabbing jumpers, crackers and baubles.', 'The first to hold up or point to something red that you can see.', 'Make sure there are red things around the room.'],
  ['First to give {host} a high five!', 'Everybody running at you.', 'The first hand to slap yours.', 'Put your drink down first, and hold a hand up.'],
  ['First to put something on their head like a hat!', 'Cushions, napkins and possibly a sprout.', 'The first to have something balanced on their head. A hat they were already wearing doesn’t count.'],
  ['First to shout “Ho, ho, ho!”', 'Several bad Santas at once.', 'The first to finish all three hos.'],
  ['First to make a noise like a reindeer!', 'Snorting, grunting and jingling.', 'The first noise that sounds like a reindeer. Nobody knows what that is, so you decide.'],
  ['First to make {host} laugh!', 'Silly faces, terrible jokes and dancing.', 'Whoever gets a proper laugh out of you. A smile isn’t enough.', 'Your best straight face.'],
  ['First to show {host} something to eat!', 'A dash for the snacks.', 'The first to hold up something you could really eat.', 'Leave some snacks within reach.'],
  ['First to touch their nose and shout “Rudolph!”', 'Fingers on noses.', 'The first to do both. A finger on the nose without the shout doesn’t count.'],
  ['First to give somebody a hug!', 'A sudden outbreak of affection.', 'The first to start a hug. If two people hug each other, pick whoever moved first.'],
  ['First to sit on the floor!', 'Everybody dropping off the furniture.', 'The first bottom on the floor.', 'Clear some space, and move any drinks.']
];
const santaInfo = {}; SANTA_SAYS.forEach(x => { santaInfo[missionKey(x[0])] = x; });
const dareDone = d => st0().status !== 'lobby' && !!S.gen && S.gen.e === st0().epoch && (S.gen.dares || []).includes(d);
// One challenge for each round, in order. Any the host has swapped are saved with the questions, and gaps are filled from the top of the list.
function santaPlan() { const all = S.quiz.dares || [], out = [...new Set(S.quiz.santa || [])].filter(d => all.includes(d)), spare = all.filter(d => !out.includes(d)); return live().map((x, i) => out[i] || spare.shift()).filter(Boolean); }
function savePlan(list, msg) { S.quiz = Object.assign(clone(S.quiz), { santa: list }); if (ui.draft) ui.draft.santa = list.slice(); store.set('host/quiz', S.quiz).then(() => toast(msg), saveErr); const f = document.activeElement, k = f && f.dataset.k, a = f && f.dataset.act; render(); const b = a && $('[data-act="' + a + '"]' + (k ? '[data-k="' + k + '"]' : '')); if (b) b.focus(); }
function santaGuide() {
  const five = santaPlan(), rounds = live(), s = st0(), on = s.rd && !['lobby', 'welcome', 'final', 'bye'].includes(s.status);
  const card = (d, i) => { const x = santaInfo[missionKey(d)] || [d, '', 'Whoever does it first. You decide.'], done = dareDone(d); return '<article class="card mis">' + (i >= 0 ? '<span class="rnd">Round ' + (i + 1) + ': ' + esc(rounds[i].name) + '</span>' : '') + '<h3>' + esc(hn(d)) + '</h3><dl>' + (x[1] ? '<div><dt>Looks like</dt><dd>' + x[1] + '</dd></div>' : '') + '<div><dt>Who wins</dt><dd>' + x[2] + '</dd></div>' + (x[3] ? '<div><dt>Have ready</dt><dd>' + x[3] + '</dd></div>' : '') + '</dl>' + (done || (on && i === s.r) ? '<p class="tags">' + (done ? '<span class="gone">Already played</span>' : '<span class="easy">Coming up this round</span>') + '</p>' : '') + (i >= 0 && !done ? btn('swapDare', 'Swap for another', 'sm alt', ' data-k="' + i + '" aria-label="Swap the round ' + (i + 1) + ' challenge for another"') : '') + '</article>'; };
  const spare = (S.quiz.dares || []).filter(d => !five.includes(d));
  return '<div class="card act">' + actArt('santa') + '<div><h2>Mystery interruptions</h2><p>Once a round, about halfway through, a horn stops the show. There\u2019s a 10-second countdown, then Santa sets everyone a daft race. Only you can see this page, so you know what’s coming.</p></div><dl><div><dt>They do</dt><dd>Put their phones down and be the first to do what the TV says. There’s nothing to tap.</dd></div><div><dt>You do</dt><dd>Watch closely, then tap the winner’s name on Run the show. If nobody does it, press Nobody won. You can change the winner straight afterwards.</dd></div><div><dt>Worth</dt><dd>100 points for the winner, and nothing for anyone else</dd></div></dl></div>' +
    '<div class="acts miss"><h2>Coming up in your show<small>One for each round, in this order. Swap any you don’t fancy.</small></h2>' + five.map(card).join('') + '</div>' + (spare.length ? '<div class="card"><h2>Fancy a change?</h2><p>This picks new challenges for every round that hasn’t had one yet.</p>' + btn('mixDares', 'Pick new ones at random', 'alt') + '</div><div class="acts miss"><h2>Spares<small>These won’t come up unless you swap them in.</small></h2>' + spare.map(d => card(d, -1)).join('') + '</div>' : '');
}

/* ---------- question editor ---------- */
const F = (path, lab, v, kind) => { const id = 'e_' + path.replace(/\./g, '_'); return '<label for="' + id + '">' + lab + (kind === 'lines' ? '<textarea id="' + id + '" data-bind="' + path + '" data-kind="lines" rows="6">' + esc((v || []).join('\n')) + '</textarea>' : '<input id="' + id + '" data-bind="' + path + '" data-kind="' + (kind || '') + '"' + (kind === 'num' ? ' type="number"' : '') + ' value="' + esc(v == null ? '' : v) + '">') + '</label>'; };
function editor() {
  if (!ui.draft) ui.draft = clone(S.quiz); const d = ui.draft, ri = Math.min(ui.er, d.rounds.length - 1), r = d.rounds[ri], T = r.type, p = 'rounds.' + ri;
  let h = '<div class="card"><h2>Pick a round to edit</h2><div class="row">' + d.rounds.map((x, i) => btn('edR', esc(x.name), 'sm ' + (i === ri ? '' : 'alt'), ' data-k="' + i + '"')).join('') + '</div>' + (T === 'naughty' || r.qs.length ? '<div class="tryrow">' + btn('tryRound', 'Play this round', 'go') + '<p>Play <b>' + esc(r.name) + '</b> yourself against four test players. It uses the questions as you see them here, even before you save, and never touches the real show.</p></div>' : '<p>Add a question to be able to play this round.</p>') + '</div><div class="card">' + F(p + '.name', 'Round name', r.name) + F(p + '.secs', (T === 'lightning' ? 'Seconds for the whole round' : 'Seconds to answer') + ' (at least ' + MIN_SECS + ')', r.secs, 'num');
  if (T === 'naughty') h += '<p>The evidence comes from what players type when they join. These are the crimes, one per line.</p>' + F('crimes', 'Crimes', d.crimes, 'lines');
  else h += r.qs.map((q, i) => { const o = ui.eq === i, b = p + '.qs.' + i; let x = '<div class="qrow"><button class="qh" data-act="edQ" data-k="' + i + '" aria-expanded="' + o + '"><span>' + (i + 1) + '. ' + esc(T === 'doodle' ? (q.options || [])[0] : T === 'picture' ? (q.options || [])[q.answer] : T === 'emoji' ? q.emoji + ' ' + q.options[q.answer] : q.prompt) + '</span><span>' + (o ? 'Close' : 'Edit') + '</span></button>'; if (!o) return x + '</div>';
    if (T !== 'doodle') x += F(b + '.prompt', T === 'lightning' ? 'Statement' : 'Question', q.prompt); if (T === 'emoji') x += (CLUES[q.art] ? '<div class="cluepic ed"><img src="' + CLUES[q.art] + '" alt=""></div><div>' + btn('edArt', 'Use the emoji instead of this picture', 'sm alt', ' data-k="' + i + '"') + '</div>' : '') + F(b + '.emoji', 'Emoji', q.emoji);
    if (T === 'picture') x += (q.pic ? '<p>Using your own photo. ' + btn('edPic', 'Go back to the drawing', 'sm alt', ' data-k="' + i + '"') + '</p>' : '') + '<label for="e_file">Hide your own photo under the paper<input id="e_file" type="file" accept="image/*" data-pic="' + i + '"></label>';
    if (T === 'doodle') x += F(b + '.options', 'Things to draw, one per line. One is chosen at random and the rest are the wrong answers.', q.options, 'lines');
    if (T === 'fib') x += F(b + '.truth', 'True answer', q.truth) + F(b + '.decoys', 'Spare fibs, one per line', q.decoys, 'lines');
    if (TYPES[T].mc && T !== 'doodle') { x += q.options.map((v, k) => F(b + '.options.' + k, 'Answer ' + (k + 1), v)).join(''); x += sel(b, q.answer, q.options.map((v, k) => 'Answer ' + (k + 1)), 'Which is right?'); }
    if (T === 'lightning') x += sel(b, q.answer, ['True', 'False'], 'True or false?'); else if (T !== 'doodle') x += F(b + '.note', 'Said after the answer (optional)', q.note);
    return x + btn('edDel', 'Delete this question', 'sm alt', ' data-k="' + i + '"') + '</div>'; }).join('') + btn('edAdd', 'Add a question', 'alt');
  h += '</div><div class="card"><h2>Secret missions</h2>' + F('missions', 'One per line', d.missions, 'lines') + '</div>';
  return h + '<div class="bar' + (ui.dirty ? '' : ' hide') + '" id="savebar">' + btn('edSave', 'Save changes', 'go') + btn('edUndo', 'Discard changes', 'alt') + '</div>';
}
const sel = (b, v, o, lab) => '<label for="e_ans">' + lab + '<select id="e_ans" data-bind="' + b + '.answer" data-kind="num">' + o.map((x, i) => '<option value="' + i + '"' + (v === i ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></label>';
const E = {
  edR(d) { ui.er = Number(d.k); ui.eq = -1; }, edQ(d) { ui.eq = ui.eq === Number(d.k) ? -1 : Number(d.k); },
  edDel(d) { ui.draft.rounds[ui.er].qs.splice(Number(d.k), 1); ui.eq = -1; ui.dirty = true; }, edPic(d) { ui.draft.rounds[ui.er].qs[Number(d.k)].pic = false; ui.dirty = true; },
  edArt(d) { ui.draft.rounds[ui.er].qs[Number(d.k)].art = ''; ui.dirty = true; },
  edAdd() { const r = ui.draft.rounds[ui.er], q = { id: 'x' + now().toString(36), prompt: '', note: '' }; if (r.type === 'doodle') q.options = []; else if (r.type === 'fib') Object.assign(q, { truth: '', decoys: [] }); else if (r.type === 'lightning') q.answer = 0; else Object.assign(q, { options: ['', '', '', ''], answer: 0, emoji: '🎄' }, r.type === 'picture' ? { art: 'turkey', prompt: 'What on earth is under the paper?' } : {}); r.qs.push(q); ui.eq = r.qs.length - 1; ui.dirty = true; },
  edSave() { S.quiz = clone(ui.draft); store.set('host/quiz', S.quiz).then(() => { toast('Saved.'); ideas(); }, saveErr); ui.dirty = false; }, edUndo() { ui.draft = null; ui.dirty = false; ui.eq = -1; }
};
// Shrink the selfie on the phone before it is sent.
function uploadSelfie(el) { const f = el.files && el.files[0]; if (!f) return; const img = new Image(), url = URL.createObjectURL(f); img.onload = () => { const m = Math.min(img.width, img.height), cv = document.createElement('canvas'); cv.width = cv.height = 540; cv.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2.4, m, m, 0, 0, 540, 540); URL.revokeObjectURL(url); let q = .8; do { ui.join.pic = cv.toDataURL('image/jpeg', q); q -= .1; } while (ui.join.pic.length > 80000 && q > .25); render(); toast('Gorgeous. Now finish the form.'); }; img.onerror = () => toast("That photo wouldn't open. Try taking another."); img.src = url; }
function uploadPic(el) { const f = el.files && el.files[0]; if (!f) return; const hp = !!el.dataset.hostpic, q = hp ? { id: 'host' } : ui.draft.rounds[ui.er].qs[Number(el.dataset.pic)], img = new Image(), url = URL.createObjectURL(f); img.onload = () => { const m = Math.min(img.width, img.height), cv = document.createElement('canvas'); cv.width = cv.height = 640; cv.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, 640, 640); URL.revokeObjectURL(url); store.set('pics/' + q.id, { d: cv.toDataURL('image/jpeg', .75) }).then(() => { if (hp) { S.config = Object.assign({}, S.config, { hostPic: true }); store.set('game/config', S.config).catch(saveErr); render(); return toast('Looking good.'); } q.pic = true; ui.dirty = true; render(); toast('Photo added. Now write its answers and save.'); }, () => toast("That photo didn't upload. Try a smaller one.")); }; img.onerror = () => toast("That file isn't a picture this page can read."); img.src = url; }
// Phones may see spare fibs as ideas, but never the true answers.
function ideas() { const o = {}; (S.quiz.rounds || []).filter(r => r.type === 'fib').forEach(r => r.qs.forEach(q => { o[q.id] = q.decoys; })); if (JSON.stringify(S.config.ideas) !== JSON.stringify(o)) { S.config = Object.assign({}, S.config, { ideas: o }); store.set('game/config', S.config).catch(() => {}); } }

/* ---------- drawing the page ---------- */
const placeNow = () => { const s = st0(); return ['lobby', 'roast', 'final', 'bye', 'welcome', 'solo'].includes(s.status) || !s.rd ? 'home' : PLACES[s.rd.type] ? s.rd.type : 'home'; };
const mode0 = () => document.body.dataset.mode;
const screenKey = () => { const s = st0(); return [s.status, s.epoch, s.r, s.q, s.step, s.status === 'roast' ? s.rk : '', meeting() ? s.who || 0 : '', s.fin, finShown(), finTease() ? 1 : 0, s.ci, s.verdict, s.chk, eff(), finDone() ? 1 : 0, byePart(), bonusPart(), rolling() ? 1 : 0, reading(), Object.values(dashing() || {}).join(), frozen() ? 1 : 0, mode0() === 'play' ? prankOn() : '', counting(), soloKey()].join(':'); };
const tickKey = () => screenKey() + ':' + (frozen() ? Math.ceil(remaining() / 1000) : '') + (soloAt()[0] === 'guess' && !soloLeft() ? 'z' : '') + (st0().status === 'accuse' && remaining() <= 0 ? 'z' : '');
function view() {
  if (ui.failed) return '<div class="card"><h1>Can\'t reach the show</h1><p>' + esc(ui.failed) + '</p></div>';
  if (!ui.ready) return '<div class="card"><h1>Waking up Santa</h1><p>Connecting to the show.</p></div>';
  if (!me.isHost && ui.view !== 'play') return title() + '<div class="card"><h1>Host the show</h1><label for="pin">Host PIN<input id="pin" inputmode="numeric" autocomplete="off" maxlength="12"></label><button class="go" data-act="pin">Open the host page</button></div>';
  return ui.view === 'tv' && me.isHost ? tvView() : ui.view === 'host' && me.isHost ? hostView() : playView();
}
function render() {
  if (ui.view === 'host' && ui.tab === 'solo' && document.activeElement && document.activeElement.dataset.solo && $('#solot0')) return; // the host is typing a mission: redrawing now would lose it
  const app = $('#app'), b = document.body, mode = ui.view === 'tv' && me.isHost ? 'tv' : ui.view === 'host' && me.isHost ? 'host' : 'play';
  if (b.dataset.mode !== mode) b.dataset.mode = mode;
  const pl = mode === 'host' ? '' : placeNow(), sc = $('#scene'); if (sc.dataset.k !== pl) { sc.dataset.k = pl; sc.innerHTML = pl ? sceneSvg(pl) : ''; b.dataset.place = pl; }
  const s0 = st0(), tour = s0.status === 'welcome' && mode !== 'host' && (mode !== 'tv' || (ui.tvOn && !(innerHeight > innerWidth && innerWidth < 800))); if (tour) { b.dataset.tour = '1'; if (ui.lastStep !== s0.step) { app.dataset.dir = s0.step < ui.lastStep ? 'back' : 'on'; ui.lastStep = s0.step; } } else delete b.dataset.tour; if (tour || mode === 'tv') b.dataset.fest = '1'; else delete b.dataset.fest;
  if (ui.tray && ui.trayAt !== trayKey()) ui.tray = null;
  if (mode === 'play' && fits()) b.dataset.fit = eff(); else delete b.dataset.fit; if (mode === 'play' && s0.cur && s0.cur.gold && ['open', 'closed', 'reveal'].includes(s0.status)) b.dataset.gold = '1'; else delete b.dataset.gold;
  const html = view(), key = mode + screenKey() + ui.tab; lastKey = tickKey();
  if (html !== lastHtml) {
    const keep = {}, ae = document.activeElement; app.querySelectorAll('input[id],textarea[id]').forEach(el => { if (el.type !== 'file' && !el.dataset.bind) keep[el.id] = el.value; });
    const tag = el => el && el.dataset && el.dataset.act ? '[data-act="' + el.dataset.act + '"]' + (el.dataset.i ? '[data-i="' + el.dataset.i + '"]' : '') + (el.dataset.k ? '[data-k="' + el.dataset.k + '"]' : '') + (el.dataset.id ? '[data-id="' + el.dataset.id + '"]' : '') : el && el.id && app.contains(el) ? '#' + el.id : '';
    const f = tag(ae); let pos = null; try { pos = ae.selectionStart; } catch (e) {}
    app.classList.toggle('fresh', key !== lastFresh); lastHtml = html; app.innerHTML = html;
    for (const id in keep) { const el = document.getElementById(id); if (el && keep[id] !== '') el.value = keep[id]; }
    if (f) { const el = app.querySelector(f); if (el) { el.focus({ preventScroll: true }); try { if (pos != null) el.setSelectionRange(pos, pos); } catch (e) {} } }
    app.querySelectorAll('[data-qr]').forEach(el => { if (window.QRCode) new QRCode(el, { text: el.dataset.qr, width: Number(el.dataset.size), height: Number(el.dataset.size), correctLevel: QRCode.CorrectLevel.M }); });
    if (key !== lastFresh) { if ((mode === 'play' || (mode === 'host' && ui.tab === 'game')) && lastFresh) window.scrollTo(0, 0); lastFresh = key; announce(); if (mode === 'play') { const x = eff(); phoneFresh(x); if (x === 'court') { const v = st0().verdict, mine = st0().who === me.id; if (!v) buzz(mine ? [60, 60, 60, 60, 200] : 60); else if (mine) { Burst.fire(v === 'yes' ? 'nice' : 'naughty', innerWidth / 2, 220, 90); Fx.play(v === 'yes' ? 'tada' : 'trombone'); buzz(v === 'yes' ? [40, 40, 140] : 300); } } } if (mode === 'tv') cue(); }
  }
  paintAll(); tickDom(); dress(); ruleSpot(); if (mode === 'play') phoneAfter(); if (NN.drawn) NN.drawn();
}
const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); };
function announce() { const s = st0(), c = s.cur, st = eff(); if (ui.view !== 'play' || !S.players[me.id]) return; $('#live').textContent = st === 'open' && c ? 'New question. ' + c.prompt : st === 'closed' ? 'Time is up.' : ''; }
// Reads lines out, showing each one as it is spoken. Every line has a recording in assets/voice (lines.json says which).
// A line with no recording, such as a changed host name, uses the browser's own voice. With no voice at all, a timer does the pacing.
let talkId = 0, clip = null, clips = {};
const held = {}, clipSrc = t => held[clips[t]] || 'assets/voice/' + clips[t]; // recordings are kept ready in memory, so they start the moment they are needed
async function loadVoice() { try { clips = await (await fetch('assets/voice/lines.json')).json(); Object.values(clips).forEach(f => fetch('assets/voice/' + f).then(r => r.ok ? r.blob() : null).then(b => { if (b) held[f] = URL.createObjectURL(b); }).catch(() => {})); } catch (e) {} }
function hush() { talkId++; ui.line = -1; if (clip) { clip.pause(); clip = null; } try { speechSynthesis.cancel(); } catch (e) {} }
function narrate(lines, first, lead = 700, after) {
  hush(); const id = talkId, quiet = S.config.mute || Sound.muted; let voice = null; ui.line = -1; render();
  try { const v = speechSynthesis.getVoices(); voice = v.find(x => /en.GB/i.test(x.lang) && /male|daniel|george|ryan|arthur/i.test(x.name) && !/female/i.test(x.name)) || v.find(x => /en.GB/i.test(x.lang)) || v.find(x => /^en/i.test(x.lang)); } catch (e) {}
  const say = (t, then) => { if (id !== talkId) return; let done = false; const go = () => { if (!done && id === talkId) { done = true; setTimeout(then, 550); } }; if (!quiet && clips[t]) { const a = clip = new Audio(clipSrc(t)), slow = () => setTimeout(go, 900 + t.length * 45); a.onended = go; a.onerror = slow; a.play().catch(slow); return setTimeout(go, Math.max(12000, 1000 * (voiceSecs[t] || 0) + 2500)); }
    if (!voice || quiet) return setTimeout(go, 900 + t.length * 45); try { const u = new SpeechSynthesisUtterance(t.replace(/&[^;]+;/g, ' ')); u.voice = voice; u.lang = voice.lang; u.rate = .95; u.onend = u.onerror = go; speechSynthesis.speak(u); setTimeout(go, 3000 + t.length * 110); } catch (e) { setTimeout(go, 2500); } };
  const step = i => { if (id !== talkId) return; if (i >= lines.length) return after && after(); ui.line = i; render(); say(lines[i], () => step(i + 1)); };
  setTimeout(() => first ? say(first, () => step(0)) : step(0), lead);
}
let cueKey = '';
function cue() { // sound effects, big screen only
  const s = st0(), st = eff(), k = screenKey(); if (!ui.tvOn || cueKey === k) return; cueKey = k; const rv = s.reveal, tail = st === 'burst' && clip && !clip.ended && !clip.paused ? clip : null; if (!tail) hush(); const sh = $('#snowhit'); if (sh && !(st === 'bye' && byePart() === 8)) sh.remove();
  if (st === 'welcome' && meeting()) { const i = s.who || 0, all = i > introIds().length; Sound.play(all ? 'tada' : i ? 'horn' : 'roll'); if (all) confetti(); else if (i) [0, 300].forEach(t => setTimeout(() => Burst.fire('nice', innerWidth * .24, innerHeight * .5, 60), t)); return narrate(introSay(), null, i ? 1500 : 2700); }
  // The prize: he says what it isn't, there's a drum roll, and only then does the penguin appear.
  if (st === 'welcome' && (WELCOME[s.step] || {}).k === 'prize') { const w = WELCOME[s.step], here = () => screenKey() === k; ui.prize = ''; Sound.play('bells'); return narrate([], w.open, 1300, () => { if (!here()) return; Sound.play('roll'); setTimeout(() => { if (!here()) return; ui.prize = k; Sound.play('tada'); confetti(); narrate(w.l, null, 900); }, 2700); }); }
  if (st === 'welcome') { const w = WELCOME[s.step] || WELCOME[0]; Sound.play(w.k === 'host' ? 'roll' : w.k === 'hello' ? 'intro' : 'bells'); return setTimeout(() => { if (screenKey() === k) narrate(w.l.map(x => SPOKEN[x] || hn(x)), w.open || w.k === 'secret' ? w.open : w.k === 'ask' && order().some(id => spokenName(id) === 'Grace') ? ASK_GRACE : w.k === 'host' ? w.t + ', ' + hostName() + '!' : w.k === 'hello' ? 'Merry Christmas, everybody! And welcome! If anyone is already asleep on the sofa, give them a poke!' : w.t, 700, w.k === 'power' ? snowHit : undefined); }, w.k === 'host' ? 2700 : 600); }
  if (st === 'solo') return soloCue(); if (st === 'roast') return roastCue(); if (st === 'warn') { Sound.play('gavel'); return narrate([], perRound(CHEAT_SAY), 700); }
  if (st === 'count' && goldLead()) { Sound.play('win'); narrate([], s.cur.gl, 900); } else if (st === 'count') Sound.play('beep'); else if (st === 'mystery') { Sound.play('horn'); setTimeout(() => { if (screenKey() === k) narrate([], mysterySay()); }, 1000); } else if (st === 'half') { Sound.play('tada'); setTimeout(() => { if (screenKey() === k) narrate(HALF_SAY); }, 900); } else if (st === 'dash') { const d = dashing(); if (d.i < 0) { Sound.play('intro'); narrate([], DASH_IN, 900); } else if (d.i >= d.n) { Sound.play('bells'); narrate([], DASH_OUT, 600); } else if (d.out) { Sound.play('gavel'); narrate([], dashZing(d.i), 150); } else { narrate([], s.cur.items[d.i], 300); [900, 500, 100].forEach(x => setTimeout(() => { if (screenKey() === k) Sound.play('tick'); }, s.dash.t[d.i][1] - now() - x)); } } else if (st === 'hearing') narrate([FIB_GO[s.q % FIB_GO.length]], s.cur.prompt);
  else if (st === 'elfsoon') { if (rolling()) { narrate([], perRound(ELF_WAS), 200); setTimeout(() => { if (screenKey() === k) Sound.play('roll'); }, Math.max(0, s.roll - now() - 2800)); } else { Sound.play('secret'); const l = perRound(ELF_SOON); narrate(l.slice(1), l[0], 1100); } }
  else if (st === 'secrets' && s.step === 2) { const got = elfCaught(), nm = spokenName(s.sec.elf); [0, 350, 700].forEach((t, i) => setTimeout(() => Burst.fire(got ? 'nice' : 'naughty', innerWidth * (.4 + (i - 1) * .2), innerHeight * .4, 90), t)); if (got) confetti(); const did = (s.sec.hits || []).length && ELF_DID[s.sec.pw] ? [s.sec.again ? ELF_AGAIN : ELF_DID[s.sec.pw]] : []; if (nm) narrate([elfSays()].concat(did), nm + '!', 900); else narrate(did, elfSays(), 900); }
  else if (st === 'telling') narrate([s.dare], santaSay()); else if (st === 'reading') { const p = reading(); if (p === 3) { Sound.play('gavel'); setTimeout(() => { if (screenKey() === k) narrate([], clueEnd(s.cur)); }, BEAT); } else narrate([], p === 1 ? s.cur.crime : clueSay(s.cur)); } else if (st === 'burst') { if (tail) tail.addEventListener('ended', () => { if (screenKey() === k) Sound.play('tada'); }); else Sound.play('tada'); } else if (st === 'burstend') { const w = (s.podium || []).length; Sound.play(w ? 'win' : 'sad'); if (w) [0, 350, 700].forEach((t, i) => setTimeout(() => Burst.fire('nice', innerWidth * (.4 + (i - 1) * .2), innerHeight * .45, 90), t + 300)); } else if (st === 'intro') { Sound.play('intro'); if (s.chk) setTimeout(() => { if (screenKey() === k) narrate([], perRound(PRE_SAY)); }, 900); const c = !s.chk && CHEEK[s.rd.type]; if (c) setTimeout(() => { if (screenKey() === k) narrate(c.slice(1), c[0]); }, 900); } else if (st === 'open' && s.prank) { Sound.play('raspberry'); setTimeout(() => Sound.play('boing'), 500); } else if (st === 'open' || st === 'write') Sound.play('go'); else if (st === 'reveal') { Sound.play(rv.right || rv.dark ? 'win' : 'sad'); const say = 'It\u2019s ' + rv.text + '!'; if (s.cur.type === 'emoji' && clips[say]) setTimeout(() => { if (screenKey() === k) narrate(clips[rv.note] ? [rv.note] : [], say, 300); }, rv.right ? 700 : 1500); } else if (st === 'accuse') { Sound.play('secret'); narrate([], voteSay(), 900); } else if (st === 'court') { Sound.play(s.verdict === 'yes' ? 'win' : s.verdict === 'no' ? 'sad' : 'roll'); if (s.verdict === 'yes') [0, 350, 700].forEach((t, i) => setTimeout(() => Burst.fire('nice', innerWidth * (.4 + (i - 1) * .2), innerHeight * .45, 90), t + 400)); if (s.verdict === 'no') Burst.fire('naughty', innerWidth * .4, innerHeight * .6, 70); } else if (st === 'secrets') { Sound.play('secret'); if (s.step === 0) narrate(s.noneR === s.r ? [UPTO_NONE] : [], perRound(UPTO_SAY), 900); } else if (st === 'board' && bonusPart()) { if (bonusPart() === 1) { Sound.play('horn'); narrate(KID_SAY, null, 1300); } else { Sound.play('tada'); confetti(); [0, 350, 700].forEach((t, i) => setTimeout(() => Burst.fire('nice', innerWidth * (.4 + (i - 1) * .2), innerHeight * .45, 90), t + 300)); } } else if (st === 'board') { Sound.play('bells'); if (nabbed().length) setTimeout(() => { if (screenKey() === k) { Sound.play('trombone'); Burst.fire('naughty', innerWidth * .86, innerHeight * .3, 70); } }, 1700); } else if (finTease()) narrate([], LAST_ONE, 500); else if (finWait()) { Sound.play('secret'); narrate([], placeSay(s.fin), 500); } else if (st === 'final' && s.winAt && !finDone()) { if (rolled !== s.winAt) { rolled = s.winAt; Sound.play('roll'); } } else if (st === 'final' && (s.fin || 0) > 0 && !finDone()) { Sound.play((s.fin === 1) ? 'raspberry' : 'pop'); const nm = placeRow(s.fin), who1 = nm && spokenName(nm.id); if (who1) narrate([], who1 + '!', 350); } else if (st === 'bye') { const x = byePart(); if (x === 1) { Sound.play('bells'); narrate(BYE_SAY, null, 1600); } else if (x === 3) { Sound.play('pop'); narrate(BYE_GONE, null, 900); } else if (x === 4) { Sound.play('raspberry'); narrate(BYE_CHEEK, null, 2600); } else if (x === 7) { Sound.play('tada'); confetti(); if (s.bye.over) setTimeout(() => { if (screenKey() === k) snowHit(); }, Math.max(0, s.bye.over - now() - 1100)); } else if (x === 6) narrate(REVIEW, null, 1500); else if (x === 5) { narrate([BYE_FEE].concat(BYE_OFF), null, 1100); const said = 1100 + sayMs([BYE_FEE].concat(BYE_OFF)); setTimeout(() => { if (screenKey() === k) Sound.play('slam'); }, said); setTimeout(() => { const b = document.querySelector('.theend'); if (screenKey() === k && b) b.classList.add('slammed'); }, said + 1750); setTimeout(() => { if (screenKey() === k) narrate([], BYE_LAST, 0); }, said + 4600); } } else if (finDone()) { confetti(); Burst.fire('nice', innerWidth * .4, innerHeight * .4, 140); setTimeout(() => { if (screenKey() === k) narrate(winNames().concat(WIN_SAY[1]), WIN_SAY[0]); }, 500); }
}
/* The end of "Your two tricks": the TV gets the same snowball a player's phone does, only bigger, and then it slides off by itself. */
function snowHit() {
  if (calm.matches) return; const o = $('#over'), old = $('#snowhit'); if (old) old.remove(); Sound.play('pop');
  o.insertAdjacentHTML('beforeend', '<div id="snowhit"><i class="ball"></i>' + '<i class="mush"></i>'.repeat(7) + '<i class="bit"></i>'.repeat(12) + '</div>'); setTimeout(() => { if ($('#snowhit')) Sound.play('slam'); }, 420); setTimeout(() => { const e = $('#snowhit'); if (e) e.remove(); }, 6400);
}
function confetti() { const cols = ['#d3203a', '#ffc83d', '#0f7048', '#8ecbf5', '#ff6fa3', '#fff']; let h = ''; for (let i = 0; i < 90; i++) h += '<i class="conf" style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + cols[i % 6] + ';animation-duration:' + (2.6 + Math.random() * 3).toFixed(2) + 's;animation-delay:' + (Math.random() * 2).toFixed(2) + 's"></i>'; const o = $('#over'); o.insertAdjacentHTML('beforeend', h); setTimeout(() => o.querySelectorAll('.conf').forEach(x => x.remove()), 8000); }
let lastSec = -1, lastBrew = 0;
function tickDom() {
  const bw = brewing(); if (bw !== lastBrew) { lastBrew = bw; if (bw) { document.querySelectorAll('.bcount').forEach(e => { e.textContent = bw; e.classList.remove('hop'); void e.offsetWidth; e.classList.add('hop'); }); if (ui.view === 'tv' && bw <= 5) Sound.play(bw <= 3 ? 'beep' : 'tick'); } }
  if (ui.view === 'tv' && (st0().r || 0) + 1 >= (st0().rn || 9)) roastLoad(); if (st0().status === 'roast') roastTick();
  if (st0().status === 'solo') { const t = String(soloLeft()); document.querySelectorAll('.soloclk').forEach(e => { if (e.textContent !== t) e.textContent = t; }); }
  if (st0().status === 'half' && ui.view === 'tv' && ui.tvOn) halfNag(); else if (ui.nag) ui.nag = '';
  if (st0().status === 'half') { const t = halfLeft(); document.querySelectorAll('.hclock').forEach(e => { if (e.textContent !== t) { e.textContent = t; if (t === '0:00' && ui.view === 'tv' && ui.tvOn) Sound.play('horn'); } }); document.querySelectorAll('.halfup').forEach(e => { e.hidden = t !== '0:00'; }); }
  const un = $('#until'); if (un) { const t = untilShow(); if (t && un.dataset.t !== t) { un.dataset.t = t; un.innerHTML = t; } }
  const jm = document.querySelector('.mess.jumble > *'); if (jm) { const n = jm.children.length, k = Math.floor(now() / 1000); [...jm.children].forEach((e, i) => { e.style.order = (i + k) % n; }); }
  const bl = document.querySelectorAll('.bliz i'); if (bl.length && ui.dig && ui.dig.q === (st0().cur || {}).id) ui.dig.s.forEach(i => bl[i].classList.add('off'));
  const jk = document.querySelectorAll('.joke'); if (jk.length) { const j = joke(); jk.forEach(e => { if (e.textContent !== j && !e.classList.contains('out')) { e.classList.add('out'); setTimeout(() => { e.textContent = joke(); e.classList.remove('out'); }, 350); } }); }
  const s = st0(), c = s.cur; if (!s.dur || !TIMED[s.status]) return; const rem = remaining(), f = rem / s.dur, sec = Math.ceil(rem / 1000);
  document.querySelectorAll('.tm').forEach(t => { t.style.setProperty('--f', f.toFixed(3)); t.classList.toggle('low', rem < 6000); t.querySelector('.tm-num').textContent = sec; });
  if (c && c.type === 'emoji' && s.status === 'open') { const z = haze(); document.querySelectorAll('.haze').forEach(e => e.style.setProperty('--z', z)); }
  if (c && c.type === 'picture' && s.status === 'open') { const off = new Set(paperOrder(c).slice(0, peeled())); document.querySelectorAll('.tiles i').forEach(i => i.classList.toggle('off', off.has(Number(i.dataset.t)))); }
  if (sec !== lastSec) { const hit = [45, 30, 15].find(x => lastSec > x && sec <= x && lastSec - sec < 4); lastSec = sec; if (ui.view === 'tv' && ui.tvOn && hit) timeCheck(hit); if (ui.view === 'tv' && sec > 0 && sec <= 5 && !s.paused) Sound.play('tick'); }
}
// Phones can't see each other's answers, so this tells them who has finished: names only, and the TV already shows it.
function publishInn() {
  const s = st0(), c = s.cur; if (!me.isHost || ui.view !== 'host' || !c || !['open', 'write'].includes(s.status)) return;
  const k = s.epoch + ':' + s.status + ':' + c.id, ids = order().filter(id => { const a = ansOf(id, c.id) || {}; return s.status === 'write' ? a.fib : c.type === 'lightning' ? (a.v || []).length >= c.items.length : a.v !== undefined; });
  if (S.inn && S.inn.k === k && S.inn.ids.join() === ids.join()) return; S.inn = { k, ids }; store.set('game/inn', S.inn).catch(() => {});
}
function publishRounds() {
  if (!me.isHost || ui.view !== 'host' || !S.quiz || !S.loaded.config) return; const on = live().map(r => r.type);
  if (JSON.stringify(on) !== JSON.stringify(S.config.rounds)) { S.config = Object.assign({}, S.config, { rounds: on }); store.set('game/config', S.config).catch(() => {}); }
}
/* ---------- keeping phones awake ----------
   A phone that is only being watched goes to sleep after half a minute, and then its owner has to unlock it for every question.
   So while the show is on, a player's phone is asked to keep its screen lit. It lets go in the lobby, at half time and at the end,
   to save the battery. The phone drops the request by itself whenever the page is hidden, so it is asked again on coming back. */
let awake = null, awakeAt = 0;
function keepAwake() {
  if (!('wakeLock' in navigator)) return; const want = ui.view === 'play' && !!S.players[me.id] && !document.hidden && !['lobby', 'half', 'bye'].includes(st0().status);
  if (want && !awake && Date.now() - awakeAt > 5000) { awakeAt = Date.now(); try { navigator.wakeLock.request('screen').then(l => { awake = l; l.addEventListener('release', () => { if (awake === l) awake = null; }); }, () => {}); } catch (e) {} }
  if (!want && awake) { const l = awake; awake = null; try { l.release().catch(() => {}); } catch (e) {} }
}
function tick() {
  if (clip) clip.muted = Sound.muted; if (!ui.ready) return; keepAwake(); tickDom(); if (tickKey() !== lastKey) render(); const s = st0(), c = s.cur;
  if (ui.sel && c && ui.sel.q === c.id && eff() === 'closed' && s.status !== 'reveal' && !locked() && S.players[me.id]) { const i = ui.sel.i; ui.sel = null; submit(c.id, { v: i, f: 0 }); } // picked but not locked still counts
  publishRounds(); publishInn();
  if (me.isHost && ui.view === 'host' && s.status === 'lobby') H.dropTwins();
  if (me.isHost && ui.view === 'host' && bonusPart() === 1 && now() >= s.bonus.at) return H.payBonus();
  if (me.isHost && ui.view === 'host' && rolling() && now() >= s.roll) return H.secrets(2);
  if (me.isHost && ui.view === 'host' && s.status === 'warn' && now() >= s.warnEnd) return H.openQ(0);
  if (me.isHost && ui.view === 'host' && soloAt()[0] === 'open' && !s.so.m && now() >= s.so.at) return H.soloOpen();
  if (me.isHost && ui.view === 'host' && s.status === 'dash' && now() >= s.dash.end) return H.reveal();
  if (!me.isHost || ui.view !== 'host' || closing || s.paused) return;
  if (s.status === 'open' && c && order().some(id => (privOf(id).snow || {}).q === c.id && snowAir(id))) H.land();
  // The clock running out ends a question. Everybody answering doesn't: the host decides when to move on, and allIn tells them when they can.
  if (s.status === 'open' && c && remaining() <= 0 && now() - s.endsAt > 500) H.close();
  if (s.status === 'write' && c && now() - s.endsAt > 700) H.mix();
}
function onClick(ev) {
  const el = ev.target.closest('[data-act]'); if (!el || el.disabled) return; const d = el.dataset, a = d.act;
  if (a === 'tvon') { ui.tvOn = true; Sound.on(); loadVoice(); try { document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {} lastFresh = ''; return render(); }
  if (a === 'toHost') { location.hash = 'host'; return; }
  if (a === 'pin') return pinIn(); if (P[a]) return P[a](d); if (!me.isHost) return;
  if (a === 'tab') { ui.tab = d.k; if (d.k !== 'game') ui.sub = d.k; return render(); } if (E[a]) { E[a](d); return render(); }
  // A quick second press is nearly always a slip, and it would jump two screens. The two buttons that are meant to be pressed repeatedly are let through.
  if (el.closest('.bar') && !['add15', 'halfMore'].includes(a)) { const t = Date.now(); if (t - (ui.pressed || 0) < 700) return; ui.pressed = t; }
  if (d.sure && ui.arm !== 'sure:' + a) { ui.arm = 'sure:' + a; clearTimeout(armT); armT = setTimeout(() => { ui.arm = false; schedule(); }, 4000); return render(); } if (d.sure) ui.arm = false;
  if (a === 'proofOff') return H.proofOff(d.id); if (a === 'soloWit') return H.soloWit(d.k); if (a === 'soloRight' || a === 'soloWrong') return H.soloJudge(d.id, a === 'soloRight'); if (a === 'soloPass' || a === 'soloFail') return H.soloVerdict(a === 'soloPass' ? 'pass' : 'fail'); if (['soloFix', 'soloBlabbed', 'cheat', 'uncheat'].includes(a)) return H[a](d.id);
  if (a === 'secrets0') return H.court(0); if (a === 'adj') return H.adj(d.id, Number(d.d)); if (a === 'saw') return H.saw(d.id, d.v); if (a === 'up') return H.moveRound(d.id, -1); if (a === 'swapDare') return H.swapDare(d.k); if (['strike', 'remove', 'toggleRound', 'won'].includes(a)) return H[a](d.id); if (H[a]) H[a]();
}
function onInput(ev) { const el = ev.target; if (!el.dataset) return; if (el.id === 'jname') { ui.jname = el.value; const b = $('#jshow'); if (b) b.textContent = el.value.trim() || 'Your name'; return; } if (el.dataset.solo) { if (ev.type === 'change' && me.isHost) { if (el.tagName === 'SELECT') el.blur(); H.soloSave(); } return; } if (el.dataset.evid) return ev.type === 'change' && me.isHost ? uploadProof(el) : undefined; if (el.dataset.selfie) return ev.type === 'change' && uploadSelfie(el); if ((el.dataset.pic || el.dataset.hostpic) && ev.type === 'change') return uploadPic(el); if (!el.dataset.bind || !ui.draft) return; const k = el.dataset.kind; let v = el.value; if (k === 'num') v = Number(v) || 0; if (k === 'lines') v = v.split('\n').map(x => x.trim()).filter(Boolean); const ks = el.dataset.bind.split('.'); let o = ui.draft; ks.slice(0, -1).forEach(x => { o = o[x]; }); o[ks[ks.length - 1]] = v; ui.dirty = true; const b = $('#savebar'); if (b) b.classList.remove('hide'); }

async function pinIn() {
  const v = ($('#pin').value || '').replace(/\s/g, ''); if (!v) return toast('Type the PIN first.');
  try { const h = await store.hello(v); if (!h.host) return toast(h.note === 'locked' ? 'Too many wrong PINs. Wait 5 minutes, then try again.' : 'That PIN is not right. Check it and try again.'); await store.restart(); hostReady(); render(); } catch (e) { toast("Couldn't check the PIN. Check the Wi-Fi and try again."); }
}
// Every drawing is now one simple shape or two, and the six choices in a set look nothing like each other, so even a bad drawing can be guessed.
const OLD_DOODLES = {"Santa on the loo": "A star with a smile", "Santa in the bath": "A candy cane", "Santa on a trampoline": "A pair of giant pants", "Santa stuck in a chimney": "A fried egg", "Santa surfing": "An ice cream", "Santa in his pants": "A ladder", "A sprout that has just trumped": "A happy mince pie", "A sprout in love": "A hedgehog", "A sprout lifting weights": "A Christmas tree", "A sprout on holiday": "An umbrella", "A sprout riding a horse": "A snail", "A sprout crying": "A banana", "A turkey running away": "A fish with a big smile", "A snowman melting": "An igloo", "A snowman with a hot dog": "A penguin", "A snowman with huge feet": "A rainbow", "A reindeer with a runny nose": "A cat with long whiskers", "An elf on a ladder": "A teapot", "A hat on fire": "A rain cloud", "A hedgehog in a stocking": "The moon", "An elf asleep in a stocking": "A star with a smile", "An elf riding a candy cane": "A candy cane", "An elf playing the drums": "A pair of giant pants", "An elf juggling baubles": "A fried egg", "An elf with enormous ears": "An ice cream", "An elf on a trampoline": "A ladder", "A mince pie that has just trumped": "A happy mince pie", "A mince pie in love": "A hedgehog", "A mince pie lifting weights": "A Christmas tree", "A mince pie on holiday": "An umbrella", "A mince pie riding a horse": "A snail", "A mince pie crying": "A banana", "An owl in sunglasses": "A fish with a big smile", "A robin with big muscles": "A crown", "A penguin on a skateboard": "A cactus", "A chicken in a sleigh": "A balloon", "A duck in a crown": "A slice of pizza", "A flying pig in a blanket": "A spider", "An igloo with a chimney": "An igloo", "A walrus in a top hat": "A penguin", "A seal balancing a ball": "A rainbow", "A yeti brushing its hair": "A mug of hot chocolate", "A polar bear in a scarf": "A boat", "A sheep in a snowstorm": "A key", "A fox in wellies": "A cat with long whiskers", "A dog wearing antlers": "A mitten", "A cat up a Christmas tree": "A wrapped present", "A mouse stealing cheese": "A lollipop", "A camel in a bobble hat": "A worm in a hat", "A hedgehog in a crash helmet": "The moon", "Grandma asleep after dinner": "A baby crying", "Dad fighting the wrapping paper": "A ghost", "A baby covered in gravy": "A robot", "An aunt with a giant hat": "An octopus", "A postman chased by a dog": "A teapot", "A king with a cold": "A mushroom", "A Christmas tree falling over": "A rocket", "A cactus with fairy lights": "A volcano", "A rocket shaped like a carrot": "A carrot", "A volcano of custard": "A clock", "A giant ice cream": "A pair of glasses", "A wonky gingerbread house": "A giant tooth", "A Christmas jumper with six arms": "A Christmas jumper", "A pair of enormous pants": "A bobble hat", "A hat with a bird in it": "A rain cloud", "A mitten eating a glove": "A flower"};
// The first time the host page opens, load the starter questions and set the join link.
async function hostReady() {
  fetch('assets/voice/secs.json').then(r => r.json()).then(j => { voiceSecs = j; }).catch(() => {});
  if (!me.isHost || ui.view !== 'host') return; const auto = NN.url || location.origin + '/';
  if (!store.cache.has('host/quiz')) { try { const q = await (await fetch('questions.json')).json(); await store.set('host/quiz', q); S.quiz = q; schedule(); } catch (e) { toast("The questions didn't load. Reload this page."); } }
  // Missions that have been retired since the questions were first saved.
  const had = store.cache.get('host/quiz'), old = had ? (had.missions || []).indexOf('Get the quizmaster to repeat something three times.') : -1; if (old >= 0) { const q = clone(had); /* S.quiz isn't filled in yet at this point on a page load */ q.missions[old] = 'Bring the quizmaster a snack and bow as you hand it over.'; S.quiz = q; store.set('host/quiz', q).catch(saveErr); }
  // The show always uses the same seven crimes. Five were retired, so take them out of a quiz that was saved with them in.
  const cq = S.quiz || store.cache.get('host/quiz'), GONE = ["Somebody peeked at their presents, then wrapped them back up with plasters.", "Somebody hid nine sprouts in another guest's handbag.", "Somebody photocopied their bottom at the North Pole office party.", "Somebody wore the same Christmas pants for all twelve days.", "Somebody fell asleep in the trifle and was served to four people."]; if (cq && (cq.crimes || []).some(x => GONE.includes(x))) { const q = clone(cq); q.crimes = q.crimes.filter(x => !GONE.includes(x)); S.quiz = q; store.set('host/quiz', q).catch(saveErr); }
  // Every question gets at least a minute. Quizzes saved before that rule still hold the shorter clocks.
  const qz = S.quiz || store.cache.get('host/quiz'); if (qz && qz.rounds.some(r => (r.secs || 0) < MIN_SECS)) { const q = clone(qz); q.rounds.forEach(r => { r.secs = Math.max(MIN_SECS, r.secs || 0); }); S.quiz = q; store.set('host/quiz', q).catch(saveErr); }
  // Doodles that gave away, or copied, a picture from round 1. Only the original wording is swapped, so anything the host has changed stays.
  // The Festive Fibs round grew from three questions to six. Add the new ones to a saved quiz once, and only if its fibs were never changed.
  const fq = S.quiz || store.cache.get('host/quiz'); if (fq && !fq.sixFibs && fq.rounds.some(r => r.type === 'fib' && r.qs.map(x => x.id).join() === 'fib1,fib2,fib3')) fetch('questions.json').then(r => r.json()).then(d => {
    const add = d.rounds.find(r => r.type === 'fib').qs.slice(3), q = clone(S.quiz || fq), r = q.rounds.find(x => x.type === 'fib'); if (q.sixFibs || !r || r.qs.length !== 3) return; r.qs = r.qs.concat(add); q.sixFibs = true; S.quiz = q; store.set('host/quiz', q).catch(saveErr); render();
  }).catch(() => {});
  const dq = S.quiz || store.cache.get('host/quiz'), isOld = o => !!OLD_DOODLES[o]; if (dq && dq.rounds.some(r => r.type === 'doodle' && r.qs.some(x => (x.options || []).some(isOld)))) { const q = clone(dq); q.rounds.forEach(r => { if (r.type === 'doodle') r.qs.forEach(x => { x.options = (x.options || []).map(o => OLD_DOODLES[o] || o); }); }); S.quiz = q; store.set('host/quiz', q).catch(saveErr); }
  // Doodle Disaster went from eight sets to five, one for each player. Only the three retired sets are taken out, and only if nobody has edited them.
  const eq = S.quiz || store.cache.get('host/quiz'), OUT = { dood3: 'A fish with a big smile', dood5: 'A cat with long whiskers', dood6: 'A baby crying' }, out = x => !!OUT[x.id] && (x.options || [])[0] === OUT[x.id]; if (eq && eq.rounds.some(r => r.type === 'doodle' && r.qs.some(out))) { const q = clone(eq); q.rounds.forEach(r => { if (r.type === 'doodle') r.qs = r.qs.filter(x => !out(x)); }); S.quiz = q; store.set('host/quiz', q).catch(saveErr); }
  if (!store.cache.has('game/state')) setState({ status: 'lobby', epoch: now() });
  const c = store.cache.get('game/config') || {}; if (!c.joinUrl) { S.config = Object.assign({}, c, { joinUrl: auto }); await store.set('game/config', S.config).catch(saveErr); } else S.config = clone(c); /* on a page load S.config is still empty here, and ideas() saves all of it, so start from what is stored */ if (S.quiz) ideas();
}
async function boot() {
  window.addEventListener('message', ev => { const d = $('#trybox'); if (d && ev.origin === location.origin && ev.data && ev.data.tryClose) d.close(); });
  // Blizzard: rub the snow away. Three quarters gone counts as clear.
  const dig = ev => { const b = ev.target.closest && $('.bliz'); if (!b || !st0().cur) return; const e = document.elementFromPoint(ev.clientX, ev.clientY); if (!e || e.parentNode !== b) return; const q = st0().cur.id; if (!ui.dig || ui.dig.q !== q) ui.dig = { q, s: new Set() }; const l = [...b.children], i = l.indexOf(e), w = Math.round(b.clientWidth / e.offsetWidth) || 5; [i, i % w ? i - 1 : i, i % w < w - 1 ? i + 1 : i, i - w, i + w].forEach(k => { if (l[k]) { ui.dig.s.add(k); l[k].classList.add('off'); } }); if (ui.dig.s.size >= l.length * .75) { ui.dug = q; buzz(40); schedule(); } };
  document.addEventListener('pointermove', dig); document.addEventListener('pointerdown', dig);
  document.addEventListener('click', onClick); document.addEventListener('pointerdown', () => { ui.tabbed = false; }, true); document.addEventListener('input', onInput); document.addEventListener('change', onInput);
  document.addEventListener('keydown', ev => { if (ev.key === 'Tab') ui.tabbed = true; if (ev.key === ' ') return spaceOn(ev); if (KEYS[ev.key] && !ev.repeat && !ev.altKey && !ev.ctrlKey && !ev.metaKey && st0().status === 'welcome' && !ev.target.closest('input,textarea,select')) { ev.preventDefault(); return ruleStep(KEYS[ev.key]); } if (ev.key === 'Enter' && (ev.target.id || '').startsWith('fib_')) { ev.preventDefault(); P.fib(); } if (ev.key === 'Enter' && ev.target.id === 'pin') pinIn(); if (ui.view === 'tv' && ev.key === 'm') { Fx.flip(); toast(Fx.want() ? 'Sound on' : 'Sound off'); } });
  if (!await store.init()) { ui.failed = 'Check the Wi-Fi, then reload this page.'; return render(); }
  const h = (location.hash || '').slice(1); ui.view = ['host', 'tv'].includes(h) ? h : 'play'; ui.goJoin = h === 'join';
  const got = k => { S.loaded[k] = 1; if (S.loaded.state && S.loaded.players && S.loaded.scores) ui.ready = true; schedule(); };
  store.onDoc('game/state', d => { S.state = d; got('state'); });
  store.onDoc('game/scores', d => { S.scores = Object.assign(blank(), d || {}); got('scores'); });
  store.onDoc('game/inn', d => { S.inn = d; schedule(); });
  store.onDoc('game/config', d => { const was = S.loaded.config && !doors(); S.config = d || {}; S.loaded.config = 1; schedule(); if (was && doors() && ui.view === 'play' && !S.players[me.id]) { toast('The doors are open! Get in here!'); buzz([80, 60, 80, 60, 200]); window.scrollTo({ top: 0, behavior: 'smooth' }); } });
  store.onDoc('host/quiz', d => { S.quiz = d; schedule(); }); store.onDoc('host/gen', d => { S.gen = d; schedule(); }); store.onDoc('host/solo', d => { S.solo = d; schedule(); }); SOLO_WHO.flatMap(n => [n, n + '2']).forEach(n => store.onDoc('host/ev_' + n, d => { S.proof = Object.assign({}, S.proof, { [n]: d }); schedule(); }));
  store.onCol('players', o => { Object.keys(o).forEach(id => { const r = o[id].rx, n = (r && r.n) || 0; if (seenRx[id] !== undefined && n > seenRx[id] && ui.view === 'tv') floatRx(r.k); seenRx[id] = n; }); const more = Object.keys(o).length > Object.keys(S.players).length && S.loaded.players; S.players = o; if (more && ui.view === 'tv') Sound.play('pop'); got('players'); });
  ['answers', 'priv', 'secret', 'signup', 'pics'].forEach(k => store.onCol(k, o => { S[k] = o; if (k === 'priv') watchClaims(); schedule(); }));
  store.onCol('draws', o => { S.draws = o; if (ui.view === 'tv') paintAll(); });
  if (NN.boot) NN.boot(); hostReady(); window.addEventListener('hashchange', () => location.reload());
  setTimeout(() => { if (ui.view !== 'host') preloadRules(); if (ui.view !== 'host') Object.values(PICS).map(p => (/href="([^"]+)/.exec(p[1]) || [])[1]).concat(Object.values(CLUES)).filter(Boolean).forEach(u => { new Image().src = u; }); }, 2500); // fetch the pictures early, so none is late to its own unwrapping
  window.addEventListener('resize', () => { if (ui.view === 'tv') schedule(); });
  setInterval(tick, 200); setInterval(() => { if (me.isHost && ui.view === 'host') schedule(); }, 20000);
}
boot();
