/* The Roast of Sir Adam: just before the final countdown, the Voice makes everybody wait for the scores while he says what he thinks of his boss.
   The jokes play by themselves with two seconds between them, and the host can hold it there for a big laugh. The stamp lands after the punchline, never before, so the TV doesn't spoil it.
   Each entry: the icon, the heading, what the stamp says, then the spoken lines. Every line has its own recording. */
const ROAST_RANT = 'Adam. You are a complete and utter (beep). And an absolute (beep). Your quiz is (beep). Your jokes are a load of old (beep). And you can take those mince pies, and shove them right up your (beep) chimney. Merry Christmas. I feel so much better.';
const ROAST = [
  ['voice', 'A word about your host', 'Here we go', 'Before the scores, a word about your host. He pays me three pounds eighty-seven. So here’s three pounds eighty-seven’s worth of honesty.'],
  ['tv', 'His LinkedIn', 'Yawn', 'I read his LinkedIn. He says he’s passionate about robust I.T. governance. Passionate. Grace, I’m so sorry.'],
  ['tap', 'How it all began', 'War hero', 'He started out answering phones on a service desk. In two thousand and eight. He tells that story like it was the war.'],
  ['show', 'His time in the NHS', 'Lives saved: 0', 'Thirteen years in the NHS. Did he save a life? Not one. He saved a spreadsheet.'],
  ['nice', 'Helping people', 'Keith says thanks', 'Michelle works for the NHS. She helps children. Adam worked for the NHS. He helped a man called Keith find the on button.'],
  ['fast', 'In an emergency', 'Nobody. Ever.', 'Nobody has ever run into a hospital shouting, quick! Is there an I.T. Service Delivery Manager in the house?'],
  ['ready', 'Clap for carers', 'Sit down, Adam', 'In twenty twenty, the whole country stood outside and clapped. And there was Adam, on his doorstep, taking a bow. Sit down, Adam. It wasn’t for you.'],
  ['host', 'The hair', 'Trying to leave', 'Forty-three years, and he’s had the same haircut. The hair’s been trying to leave for ten of them.'],
  ['streak', 'The footballer', 'New knees needed', 'He plays football for the veterans. That’s not a team. That’s a waiting list for new knees.'],
  ['trump', 'The shoes', 'Size: canoe', 'Grace asks one thing. Don’t leave your shoes on the floor. He’s six foot five. Those aren’t shoes. They’re two canoes in a hallway.'],
  ['naughty', 'How he won Grace’s heart', 'A and E', 'When they first met, he tried to impress her by cleaning the kitchen. He moved the deep fat fryer, and cut through the power cable. And his hand. She came for a romantic evening. She got A and E.', 'And they made that man Head of Incident Management.'],
  ['joker', 'His sense of humour', 'Not found', 'He thinks he’s funny. That’s why he’s paying someone else to do it.'],
  ['ask', 'His big secret', 'Wait. What?', 'He’s handed his whole life over to A.I. The quiz. The jokes. Even the voice... Hang on. What do you mean, the voice?'],
  ['sulk', 'Just for Adam', 'Censored', 'I hear Sir Adam likes to swear. So this next bit is just for him.', ROAST_RANT],
  ['nice', 'Something nice', 'Clap for Adam!', 'Right. I’ve got to say something nice now. It’s in my contract. He spent more than twenty hours making this. For a one-hour show. With five people in it.', 'Some of that was on Christmas Day. He did it because he loves you all. He’d never say it. So I’ve had to.', 'So go on. On your feet. Clap for Adam. He’s been waiting since twenty twenty.']
];
const ROAST_HEAT = ['Room temperature', 'Lightly toasted', 'Golden brown', 'Crispy round the edges', 'Smoke alarm', 'Burnt to a crisp'];
/* Before the jokes: a drinks break (rk -2), then the fake end credits (rk -1), which he gives up on. */
const DRINK = -2, CREDITS = -1;
const DRINK_SAY = 'That\u2019s all the rounds. The scores are being counted. So get a drink, get a snack, and settle in. It\u2019s the end credits next. They\u2019re very long. And very, very dull.';
const CREDIT_ROLL = [
  ['The Naughty or Nice Show', 'The end credits', 'Right. The end credits. Do try to stay awake.'],
  ['Written, directed and produced by', 'Adam, Adam and Adam', 'Written by Adam. Directed by Adam. Produced by Adam.'],
  ['Lighting', 'Adam', 'Lighting, Adam. He turned on a lamp.'],
  ['Wardrobe', 'Adam', 'Wardrobe, Adam. He dressed himself. We can all tell.'],
  ['Stunts', 'Adam', 'Stunts, Adam. He carried all the shopping in, in one go.'],
  ['Casting', 'Also Adam', 'Casting, also Adam. You lot were the only ones free.'],
  ['Catering', 'Not Adam', 'Catering. Not Adam. That\u2019s why it was nice.'],
  ['Endless patience', 'Grace', 'Endless patience, Grace.'],
  ['Adam\u2019s biggest fan', 'Adam', 'Adam\u2019s biggest fan... Adam.'],
  ['Elves harmed', 'None. One has resigned.', 'No elves were harmed in the making of this show. One has handed in his notice.'],
  ['The Voice', 'Some bloke', 'The voice. Oh, that\u2019s me. It just says, some bloke.'],
  ['Special thanks to Adam', 'From Adam', 'Special thanks to Adam. From Adam.'],
  ['Assistant to Adam', 'Adam', 'Assistant to Adam... Adam. No. No, I can\u2019t do it. I\u2019m not reading out one more Adam.']
];
const roastAt = () => Math.max(DRINK, Math.min(st0().rk || 0, ROAST.length - 1)), roastName = k => k === DRINK ? 'Get a drink' : k === CREDITS ? 'The fake end credits' : ROAST[k] ? ROAST[k][1] : 'The final countdown', roastDue = () => !NN.trying && (S.config || {}).roast !== false;
const roastDone = () => ui.stamped === roastAt() + 10, roastHeat = () => (roastAt() + (roastDone() ? 1 : 0)) / ROAST.length;
const ROAST_H = {
  roastGo(d) { const k = roastAt() + d; if (st0().status !== 'roast' || k < DRINK) return; if (k >= ROAST.length) return H.toFinal(); setState({ rk: k, rp: false }); },
  roastHold() { if (st0().status === 'roast') setState({ rp: !st0().rp }); }, roastNext() { H.roastGo(1); }, roastBack() { H.roastGo(-1); }, roastSkip() { H.toFinal(); }
};

/* What he looks like for each joke, in the same order as ROAST. The photos match the words: the desk, the fryer, and a snowman standing in for Keith. */
const ROAST_LOOK = ['jumper', 'pass', 'desk', 'pass', 'keith', 'desk', '', 'card', 'card', 'want', 'fryer', 'jumper', 'desk', '', 'jumper'];
const ROAST_PICS = { jumper: 'in a crown and a Christmas jumper', desk: 'at his desk in a Santa hat', keith: 'hugging a snowman', fryer: 'with a bandaged hand, holding a deep fat fryer' };
// Fetched when the section before starts, so no picture arrives late.
const roastLoad = () => { if (!roastLoad.done) { roastLoad.done = Object.keys(ROAST_PICS).map(x => 'sir-adam-' + x).concat('sir-adam-work', 'sir-adam-face').map(x => { const i = new Image(); i.src = 'assets/' + x + '.jpg'; return i; }); } };
function roastPic(k) {
  const l = ROAST_LOOK[k], nm = 'Sir Adam';
  if (ROAST_PICS[l]) return '<div class="marquee star"><img src="assets/sir-adam-' + l + '.jpg" alt="' + nm + ' ' + ROAST_PICS[l] + '"></div>';
  if (l === 'pass') return '<div class="spass"><i class="lany"></i><b class="shead">I.T. Department</b><img src="assets/sir-adam-work.jpg" alt="' + nm + ' in his work photo"><b class="sname">Adam</b><span>Turns it off. Turns it on.</span><i class="bars"></i></div>';
  if (l === 'card') return '<div class="fcard"><p class="frate"><b>43</b><span>Bench</span></p><img src="assets/sir-adam-work.jpg" alt="' + nm + ' as a football sticker"><b class="sname">Adam</b><dl><div><dt>Pace</dt><dd>4</dd></div><div><dt>Knees</dt><dd>2</dd></div><div><dt>Hair</dt><dd>1</dd></div><div><dt>Moaning</dt><dd>99</dd></div></dl></div>';
  if (l === 'want') return '<div class="wposter"><b class="wh">Wanted</b><img src="assets/sir-adam-face.jpg" alt="' + nm + ' on a wanted poster"><b class="sname">' + nm + '</b><span>' + (k === 9 ? 'For crimes against hallways' : 'By the deep fat fryer') + '</span><b class="wr">Reward: \u00a33.87</b></div>';
  return hostStar();
}

/* ---------- the TV ---------- */
function drinkTv() {
  return '<section class="opening r-drink">' + ruleTitle('Get a drink!') + '<div class="rbody"><ol class="gcards n3">' + [['sherry', 'Get a drink', 'Go on. Fill it up.'], ['snack', 'Get a snack', 'You\u2019ll need the energy.'], ['sulk', 'Settle in', 'It\u2019s the end credits next.']].map((x, n) => ruleCard({ icon: x[0], title: x[1], text: x[2] }, n)).join('') + '</ol>' + (S.config.mute ? '<p class="halfsay">' + DRINK_SAY + '</p>' : '') + '</div></section>';
}
function creditsTv() {
  const at = Math.max(0, roastDone() ? CREDIT_ROLL.length - 1 : ui.line);
  return '<section class="credits' + (at === CREDIT_ROLL.length - 1 ? ' stop' : '') + '" style="--at:' + at + '"><ol>' + CREDIT_ROLL.map((x, i) => '<li' + (i === at ? ' class="on"' : i < at ? ' class="was"' : '') + '><span>' + esc(x[0]) + '</span><b>' + esc(x[1]) + '</b></li>').join('') + '</ol>' + (S.config.mute ? '<p class="halfsay">' + esc(CREDIT_ROLL[at][2]) + '</p>' : '') + '</section>';
}
function roastTv() {
  if (roastAt() === DRINK) return drinkTv(); if (roastAt() === CREDITS) return creditsTv();
  const x = ROAST[roastAt()], done = roastDone(), rant = x[4] === ROAST_RANT && ui.line === 1 && !done, heat = roastHeat(), last = roastAt() === ROAST.length - 1;
  return '<section class="roast' + (done ? ' hit' : '') + '"><div class="rpic l' + (ROAST_LOOK[roastAt()] || 'king') + '">' + roastPic(roastAt()) + (done ? '<p class="rstamp">' + esc(x[2]) + '</p>' : '') + '</div><div class="rside"><h1>The Roast of <b>' + esc(hostName().split(' ').slice(0, 2).join(' ')) + '</b></h1><div class="rcardx' + (rant ? ' rant' : '') + '" data-k="' + roastAt() + '">' + (rant ? '<p class="beeps" aria-hidden="true"><b>Beep!</b><b>#@*!</b><b>Beep!</b></p><p>For his ears only</p>' : ruleIcon(x[0]) + '<h2>' + esc(x[1]) + '</h2>') + '</div>' +
    '<div class="rheat" style="--h:' + heat.toFixed(3) + '"><span>Roast level</span><i><u></u></i><b>' + ROAST_HEAT[Math.min(ROAST_HEAT.length - 1, Math.floor(heat * (ROAST_HEAT.length - .01)))] + '</b></div>' + (S.config.mute ? '<p class="halfsay">' + esc(x[Math.max(3, Math.min(x.length - 1, 3 + ui.line))]) + '</p>' : '') + (last && done ? '' : '') + '</div></section>';
}
function roastCue() {
  const k = roastAt(), key = screenKey(), x = ROAST[k]; ui.stamped = 0;
  if (k === DRINK) { Sound.play('cheer'); return narrate([DRINK_SAY], null, 1500); }
  if (k === CREDITS) return narrate(CREDIT_ROLL.map(c => c[2]), null, 1500, () => { if (screenKey() !== key) return; ui.stamped = k + 10; ui.stampAt = now(); render(); });
  if (!k) Sound.play('drum');
  narrate(x.slice(3), null, k ? 500 : 1200, () => { if (screenKey() !== key) return; ui.stamped = k + 10; ui.stampAt = now(); render(); if (k === ROAST.length - 1) { Sound.play('cheer'); confetti(); } else { Burst.fire('naughty', innerWidth * .24, innerHeight * .55, 50); } });
}

// The TV moves on by itself: about two seconds from the end of one joke to the start of the next. The last joke waits for the host.
function roastTick() { const k = roastAt(); if (k !== DRINK && ui.view === 'tv' && ui.tvOn && me.isHost && !st0().rp && roastDone() && k < ROAST.length - 1 && now() - (ui.stampAt || 0) > 850) { ui.stamped = 0; H.roastGo(1); } }

/* ---------- the phones: laugh along, but the TV does the talking ---------- */
const roastPhone = h => roastAt() === DRINK ? page(h, '<div class="pph upn bd">' + ruleIcon('sherry') + '<h1>Get a drink!</h1><p class="big">And a snack. The scores are being counted, and it\u2019s the end credits next.</p></div>' + rxBar(), '', { nodock: true, cls: 'howto' })
  : roastAt() === CREDITS ? page(h, '<div class="pph upn bd">' + ruleIcon('tv') + '<h1>The end credits</h1><p class="big">Eyes on the TV. Try to stay awake.</p></div>' + rxBar(), '', { nodock: true, cls: 'howto' })
  : page(h, '<div class="pph upn bd">' + ruleIcon('voice') + '<h1>The Roast of ' + esc(hostName().split(' ').slice(0, 2).join(' ')) + '</h1><p class="big">' + (roastAt() === ROAST.length - 1 ? 'Clap! Go on. He\u2019s earned it.' : 'Eyes on the TV. The scores can wait.') + '</p></div>' + rxBar(), '', { nodock: true, cls: 'howto' });

/* ---------- the host ---------- */
function roastHost() {
  const k = roastAt(), x = ROAST[k], last = k === ROAST.length - 1, held = !!st0().rp;
  const says = l => '<div class="card"><h2>The voice says</h2>' + l.map(t => '<p>' + esc(t) + '</p>').join('') + '</div>';
  if (k === DRINK) return ['<div class="card"><h2>What to do</h2><p class="big">Let everyone get a drink. Press the button when they\u2019re all sitting down again.</p><p>They think it\u2019s boring end credits next. Don\u2019t tell them about the roast.</p></div>' + says([DRINK_SAY]), btn('roastNext', 'Everyone\u2019s back: roll the credits', 'go') + skip('roastSkip', 'Skip the credits and the roast')];
  if (k === CREDITS) return ['<div class="card"><h2>What to do</h2><p class="big">' + (held ? 'It\u2019s waiting for you. Press Carry on to start the roast.' : 'Look proud. The credits play by themselves, then the roast starts.') + '</p></div>' + says(CREDIT_ROLL.map(c => c[2])), btn('roastHold', held ? 'Carry on' : 'Hold it there', 'go') + btn('roastNext', 'Go to the roast', 'alt') + btn('roastBack', 'Back', 'alt') + skip('roastSkip', 'Skip the roast')];
  return ['<div class="card"><h2>What to do</h2><p class="big">' + (last ? 'Take a bow. A big one. Then start the final countdown.' : held ? 'It\u2019s waiting for you. Press Carry on when they\u2019ve stopped laughing.' : k ? 'Stand there and take it. The jokes play by themselves.' : 'He\u2019s given up on the credits. Look confused, then stand there and take it.') + '</p>' + (last || held ? '' : '<p>Big laugh? Press Hold it there. He finishes the joke he\u2019s on, then waits.</p>') + '</div><div class="card"><h2>The voice says</h2>' + x.slice(3).map(t => '<p>' + esc(t) + '</p>').join('') + '</div>',
    (last ? btn('roastNext', 'Start the final countdown', 'go') : btn('roastHold', held ? 'Carry on' : 'Hold it there', 'go') + btn('roastNext', 'Next joke', 'alt')) + btn('roastBack', 'Back', 'alt') + (last ? '' : skip('roastSkip', 'Skip the roast'))];
}
