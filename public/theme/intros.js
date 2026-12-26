'use strict';
/* MEET THE PLAYERS: one TV screen each, then everyone together. The host presses a button for each player.
   s.who is where we are: 0 is the opening line, 1 to n are the players, and n + 1 is the line-up.
   People are matched by first name. Anybody else is a mystery guest. Every line has a recording, matched on its exact wording. */
const INTROS = {
  "Russell": {
    "nick": "The Silent Assassin",
    "c1": "#e4475a",
    "c2": "#7d1130",
    "stats": [
      "One-liners",
      "Small talk",
      "Judge the font on this screen"
    ],
    "say": [
      "First up, it’s Russell! Graphic designer, and brother of Sir Adam Jinglebaubles.",
      "Russell got the talent. Sir Adam Jinglebaubles got the height. All six foot five of it. And nothing’s reached the top yet.",
      "He’s a man of few words. But watch out, because every one of them is an insult.",
      "He’s been here an hour. He’s spoken twice. And both times, somebody cried."
    ]
  },
  "Michelle": {
    "nick": "The One Drink Giggler",
    "c1": "#1fae86",
    "c2": "#075243",
    "stats": [
      "Endless patience",
      "Used it all up on Russell",
      "Tell the grown-ups to share"
    ],
    "say": [
      "Next, it’s Michelle! She works for the NHS, supporting children.",
      "So tonight should feel like a normal day at work, only the children are better behaved.",
      "She’s kind, she’s calm, and she married Russell.",
      "She can’t watch a film in peace, though. The second a child comes on screen, she turns to Lila. Do they go to your acting class?",
      "Michelle, it’s a Hollywood film. From nineteen thirty nine. No. They do not go to her acting class.",
      "They call her the One Drink Giggler. One sip, and she’s off. Two, and we’ll need to move the furniture."
    ]
  },
  "Grace": {
    "nick": "The Rule Breaker",
    "c1": "#9a52e0",
    "c2": "#3d1378",
    "stats": [
      "Total confidence",
      "Instructions",
      "Ask “what are we doing?” in round four"
    ],
    "say": [
      "It’s Grace! She works in recruitment, so she spends all day finding the perfect person for the job.",
      "Then she goes home to Sir Adam Jinglebaubles.",
      "In a moment, we will explain the rules. Grace will nod. Grace will smile. And Grace will not hear a single word.",
      "Now. This show is running late. Do you know why? Lunch. Grace’s lunch was late. I have never been so offended.",
      "I was ready. I’d warmed up my voice. And then I sat inside a laptop, for ages, listening to you all chew.",
      "So, I’m calling a vote. Grace loses one thousand points. Hands up if you agree.",
      "Fine. It’s a joke. She keeps her points. But I’m writing it down.",
      "Grace, we’ve had your application to win. We’ll keep it on file."
    ]
  },
  "Lila": {
    "nick": "The Star of the Show",
    "c1": "#ff6fa8",
    "c2": "#8a1a62",
    "stats": [
      "An award-winning poker face",
      "Her dad’s jokes",
      "Fool every one of you"
    ],
    "say": [
      "Now, a real star. It’s Lila! Actor, legend, and the cleverest person on her sofa.",
      "She may be quiet, but that’s what makes her dangerous.",
      "If she says she isn’t the Secret Elf, don’t believe a word. It’s called acting, darling.",
      "We did invite her favourite actor, Tom Holland. He can’t come to the phone right now. He’s busy practising, in case Lila takes his job.",
      "Remember us when you’re famous!"
    ]
  },
  "Amber": {
    "nick": "The Brick Wall",
    "c1": "#ff9a2e",
    "c2": "#93360a",
    "stats": [
      "Never runs out of energy",
      "Sitting still",
      "Celebrate before the answer’s shown"
    ],
    "say": [
      "And finally, on the pitch, it’s Amber! Footballer, brick wall, and proof that batteries are included.",
      "Nothing gets past Amber. Not a ball, not a striker, and definitely not the last carrot.",
      "She’s got more energy than all the grown-ups put together. Mind you, so has the sofa.",
      "She can’t hold on to a jumper, though. She had a new Christmas one, and lost it before Christmas. So she got another. We’ve got a guard on it.",
      "Her school jumper’s missing too. If you find one, it’s Amber’s. If you find six, they’re all Amber’s.",
      "Amber, if you win, please, no knee slides on the carpet!"
    ]
  }
};
const GUESTS = [['The Mystery Guest', '#2f86e0', '#0e2f78', ['Turned up on time', 'We don\u2019t know yet. Worrying.', 'Eat the last mince pie']], ['The Dark Horse', '#17a2b0', '#064452', ['Looks very innocent', 'Is not very innocent', 'Blame somebody else']], ['The Gatecrasher', '#c2459a', '#5b0f4b', ['Knows where the snacks are', 'Won\u2019t share the snacks', 'Ask when the food\u2019s coming']]];
const INTRO_OPEN = ["Time to meet tonight’s players. We asked for the best. These are the ones who turned up."], INTRO_GUEST = ["Ooh, a mystery guest! We know nothing about them. They look suspicious.", "Give them a cheer, count the mince pies, and hide your wallet."], INTRO_ALL = ["There they are! A designer, a giggler, a rule breaker, a movie star and a brick wall.", "Five players, one mystery prize, and one very nervous host. Let’s play!"], INTRO_SOME = ["There they are! Take a good look. One of them’s a winner. The rest are washing up."];
const meeting = () => { const s = st0(); return s.status === 'welcome' && (WELCOME[s.step] || {}).k === 'meet'; };
const introRank = id => { const k = Object.keys(INTROS).indexOf(spokenName(id)); return k < 0 ? 3.5 : k; };
const introIds = () => order().map((id, i) => [introRank(id), i, id]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
const introOf = id => { const p = INTROS[spokenName(id)]; if (p) return p; const g = GUESTS[introIds().filter(x => !INTROS[spokenName(x)]).indexOf(id) % GUESTS.length] || GUESTS[0]; return { nick: g[0], c1: g[1], c2: g[2], stats: g[3], say: INTRO_GUEST }; };
const introSay = () => { const ids = introIds(), i = st0().who || 0; return !i ? INTRO_OPEN : i <= ids.length ? introOf(ids[i - 1]).say : Object.keys(INTROS).every(n => ids.some(id => spokenName(id) === n)) && ids.length === 5 ? INTRO_ALL : INTRO_SOME; };
const introFrame = (id, cap) => { const src = photo(id), c = CHARS[(S.players[id] || {}).av] || CHARS.elf, ch = c[2].match(/assets[^"]+/); return '<div class="pfr" style="--bg:' + c[1] + '">' + (cap ? '<i class="pcap"></i>' : '') + '<div>' + (src ? '<img class="shot" src="' + src + '" alt="">' : '<img src="' + (ch ? ch[0] : 'assets/chars/elf.webp') + '" alt="">') + '</div></div>'; };
function introTv() {
  const ids = introIds(), i = st0().who || 0, tilt = [-3, 2, -1, 3, -2], many = ids.length > 6 ? ' many' : '';
  if (!i) return '<section class="pin pall soon' + many + '">' + ruleTitle('Meet the players') + '<div class="prow5">' + ids.map((id, k) => '<div class="pone" style="--r:' + tilt[k % 5] + 'deg;--k:' + k + '"><div class="pfr"><div><b class="pq">?</b></div></div></div>').join('') + '</div><p class="pbot">We asked for the best. These are the ones who turned up.</p></section>';
  if (i > ids.length) return '<section class="pin pall' + many + '">' + ruleTitle('Your players!') + '<div class="prow5">' + ids.map((id, k) => '<div class="pone" style="--r:' + tilt[k % 5] + 'deg;--k:' + k + '">' + introFrame(id) + '<h2>' + esc(pname(id)) + '</h2><p>' + esc(introOf(id).nick) + '</p></div>').join('') + '</div><p class="pbot">' + ids.length + ' players. One trophy. No refunds.</p></section>';
  const id = ids[i - 1], p = introOf(id), n = pname(id);
  return '<section class="pin solo" style="--c1:' + p.c1 + ';--c2:' + p.c2 + ';--fs:' + (n.length > 9 ? 6.8 : n.length > 6 ? 8.8 : 9.8) + 'vw">' + introFrame(id, true) + '<div class="ptx"><span class="pno">Introducing\u2026 player ' + i + ' of ' + ids.length + '</span><h1 class="pnm">' + esc(n) + '</h1><p class="pnk">' + esc(p.nick) + '</p><ul class="pst">' + ['Strength', 'Weakness', 'Most likely to'].map((l, k) => '<li style="--k:' + k + '"><b>' + l + '</b><span>' + esc(p.stats[k]) + '</span></li>').join('') + '</ul></div></section>';
}
function introPhone(h) {
  const ids = introIds(), i = st0().who || 0, id = ids[i - 1], mine = id === me.id, p = id && introOf(id);
  const top = !i ? ['Meet the players', 'Eyes on the TV. Is your hair all right? It\u2019s too late now.'] : !id ? ['That\u2019s everyone!', 'Good luck. Some of you will need it.'] : mine ? ['That\u2019s you!', 'Stand up and take a bow!'] : ['It\u2019s ' + esc(pname(id)) + '!', 'Give them a big cheer!'];
  return page(h, '<div class="pph' + (mine ? ' me' : '') + '"' + (p ? ' style="--c1:' + p.c1 + ';--c2:' + p.c2 + '"' : '') + '>' + (id ? introFrame(id) : '<div class="pfr"><div><b class="pq">' + (i ? '\u2605' : '?') + '</b></div></div>') + '<h1>' + top[0] + '</h1>' + (p ? '<p class="pnk">' + esc(p.nick) + '</p>' : '') + '<p class="big">' + top[1] + '</p></div>' + rxBar(), '', { nodock: true, cls: 'howto' });
}
