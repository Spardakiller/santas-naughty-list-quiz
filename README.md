# The Naughty or Nice Show

A family Christmas quiz: one host, one TV, and everyone plays on their phones.

- **Players:** https://santas-naughty-list-quiz.netlify.app (or scan the code on the TV)
- **Host:** the same address with `/#host` on the end, then the host PIN

Netlify publishes the `public` folder every time `main` changes. The live game is kept in Supabase, in its own `quiz` area.

| File | What it does |
| --- | --- |
| `public/app.js` | The game: host page, big screen and phones |
| `public/art.js` | Every drawing |
| `public/sound.js` | Sound effects and music |
| `public/questions.json` | Starter questions, crimes, missions and dares. After the first start, edit them on the host page instead |

## The look

| File | What it holds |
| --- | --- |
| `public/theme/tokens.css` | Festive colours, gold, glass, shadows and springs. Start here to change the look |
| `public/theme/controls.css` | 3D arcade buttons, answer presents, the buzzer and the sound switch |
| `public/theme/stage.css` | Snow, fairy lights, spotlights and glass panels |
| `public/theme/screens.css` | Phone and TV game screens |
| `public/theme/teaser.css` | The shared page: medallion, Naughty-o-meter and step cards |
| `public/theme/showtime.js` | Snow, sparks, the meter's spring, Sir Adam's quips, haptics and sound switch |

**To change the host's photo:** replace `public/assets/sir-adam.jpg` (square, face in the middle). The tall portrait on the TV is `public/assets/sir-adam-full.jpg`. Keep the same file names.

At the end of the night, press **Delete photos and answers** on the host page.

## The host's Admin tab
Players, Questions and Player actions live under **Admin** (`theme/admin.css`). The words in Player actions are the `ACTIONS` list in `app.js`, and the pictures are `ACT_ART` in `art.js`. If a rule changes, change the guide too.

Missions and elf has its own page there. Its explanations are the `MISSIONS` list in `app.js`, matched to `questions.json` by wording. A `1` at the end marks a mission as easy, and players who join as a child only get those. That is the only thing the child setting does.

## Pictures in Unwrap the Picture
They are in `public/assets/pics`. `PICS` in `art.js` links each one and lists its giveaway squares, which are unwrapped last.

## The TV voice
Recordings live in `public/assets/voice`, and `lines.json` links each spoken line to its file. They were made with Kokoro (free, Apache 2.0 licence). The announcer is `bm_lewis`. He reads everything, including the Santa says shout-outs (`dares` in `questions.json`, where `{host}` becomes the host's name). Each line was recorded several ways and the liveliest take kept. If a line in `WELCOME` changes, its recording needs making again; until then the browser's own voice reads that line.

## Trying a round
**Admin > Questions > Play this round** opens `try.html` over the host page. It shows the TV, a phone and the host's button together, with four test players. `config.js` spots `?try` in the address and swaps the online database for a pretend one inside `try.html`, so nothing is saved.

## The host page's look, and rehearsing with a phone
`theme/host.css` dresses the host page. The side panel is `nowPanel` in `app.js`. The private code under **Rehearse with your own phone** opens the site with `?backstage` in the address, which shows the join form even while the doors are shut.

## Mission court
After the accusations, everyone who claimed their mission goes on trial (`H.court` and `H.verdict` in `app.js`, `theme/court.css`). Players vote, only the host sees how, and the host's verdict gives the points.

## Rule for every change
The players are two children and three adults. Before publishing, look at every change on all three screens: a small phone (375 wide), the TV (16:9, nothing cut off, readable from the sofa) and the host page. Each phone screen should make it obvious what to tap, and any screen where people wait shows a comment about the host (`JOKES` in `app.js`). The opening act's picture cards are the `c` lists in `WELCOME`.

## What the host watches during a round

"Secrets to watch" on Run the show lists every player, their secret and whether they've claimed it, with the question and time. A new claim pops up, turns gold and moves to the top until the host taps "I saw it" or "Didn't see it". The note comes back in mission court. It is stored in `host/gen` (`saw`), which players can't read, and it stops counting if the player takes the claim back.
