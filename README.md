# The Naughty or Nice Show

A family Christmas quiz: one host, one TV, and everyone plays on their phones.

- **Players:** https://santas-naughty-list-quiz.netlify.app (or scan the code on the TV)
- **Host:** the same address with `/#host` on the end, then the host PIN

Netlify publishes the `public` folder every time `main` changes. The live game is kept in Supabase, in its own `quiz` area.

| File | What it does |
| --- | --- |
| `public/app.js` | The game: host page, big screen and phones |
| `public/art.js` | Every drawing |
| `public/sound.js` | Sound effects |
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

Santa says has its own page too. Its explanations are the `SANTA_SAYS` list in `app.js`, matched to `dares` in `questions.json` by wording. The order for the show is worked out by `santaPlan`, and the host's swaps are saved with the questions.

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

## The opening screens
There are thirteen, in `WELCOME` (`app.js`). `voice`, `tour` and `mission` have their own layouts in `theme/rules.js`, and `mockPhone` draws the pretend phone. `open` is what the voice says first, and `l` is one line for each card.

What they say is `WELCOME` in `app.js`. How they look is `theme/rules.js` (cards, titles, badges, progress) and `theme/rules.css` (stage, garland, gold, glass and movement), so a change there shows on all ten.

- **To swap an icon:** put a square PNG or WebP with a clear background in `public/assets/rules`, then change its name in `RULE_ICONS` at the top of `rules.js`. You can also pick how it moves and its glow colour there.
- **Moving through them:** Back and Next on the host's page. The TV has no buttons, but arrow keys, Page Up, Page Down and swiping still work there. Players can only look back on their own phone.
- The 3D pictures were modelled in `tools/rules-art` (three.js, then `pack.py`). That folder isn't published.

## Unfinished Business (the grown-ups' pre-show missions)
Between the vote and round 1. `theme/unfinished.js` holds all of it, `theme/unfinished.css` the look, and the host edits the missions under **Admin > Pre-show missions**.

- **The missions are never in this repository.** They are in `host/solo` in the database, which `nn_sync` only sends to a signed-in host. A mission is copied into the shared state when its envelope opens (`soloOpen`), and not before. Never put one in a file, a voice line or a commit.
- **The evidence safe** (`evid`): up to two screenshots for each grown-up, in `host/ev_<name>` and `host/ev_<name>2`, added under Admin. Only the host page and the TV are sent it, never a phone. It comes after the letter and before the verdict, and it's left out for anyone without a picture. It never affects the score.
- **Guesses** go to `priv/<player>`, which only that player and the host can read. The host's marks are in `host/gen`.
- **The penalty** is one entry, `d_solo`, worked out from the verdicts each time (`soloScore`), so it can't be added twice. Going back or skipping removes it.
- **Steps** come from `soloSteps`, so anyone who isn't playing is left out.
- **TV effects** here are only `drum`, `rip`, `cheer` and `trombone`.

## The rest of the big screen
The lobby, countdowns, questions, Santa says, mission court, bets, elf, scores and winner share the same stage and glass. `theme/bigscreen.css` holds the look and `theme/bigscreen.js` draws the pre-round check, the round rules and Santa. Every rule there starts with `[data-mode=tv]`, so it can't change phones or the host page. Each round's floor colour is at the top of the CSS file.

**Checking nothing broke:** `tools/replay/walk.py <public folder> <output name>` plays the whole show with a pretend database, photographs 52 screens and records the words, scores and buttons on each. Run it on the old and new versions and compare the two `log.json` files. Add a size (`1366x768`), then `many` for 12 players or `deep` to try every question.

## What the host watches during a round

"Secrets to watch" on Run the show lists every player, their secret and whether they've claimed it, with the question and time. A new claim pops up, turns gold and moves to the top until the host taps "I saw it" or "Didn't see it". The note comes back in mission court. It is stored in `host/gen` (`saw`), which players can't read, and it stops counting if the player takes the claim back.

## The Secret Elf's banner
When a prank lands, `elfBanner` in `theme/bigscreen.js` hangs a purple sign above Santa. It is outside the question panel on purpose, so it can't cover the answers. The powers themselves are `POWERS` in `app.js`, and their 3D pictures are the `pw-` files in `public/assets/rules`. `tools/replay/elf.py` plays all five with a TV, a host page and three phones.

## Mystery interruptions, the blur and the round intros
- **Mystery interruption:** once a round (every round except Sleigh Dash) a horn sounds, everyone gets a 10-second countdown (`MYSTERY`), then the TV voice reads out the challenge from `dares`, and the words appear on the TV and phones as it finishes (`telling`, timed from `assets/voice/secs.json`, so update that file if a recording changes). The host sees it early. The saved state is `burst` with a `showAt` time.
- **Elf Emoji blur:** `haze` in `app.js`. On a 60-second clock it is completely clear by 35, and it keeps its shape if the clock changes.
- **Round intros:** `CHEEK` in `app.js`, one recording per line in `assets/voice`.

## Branches
Work goes on `dev`, with a commit message that tells Netlify to skip it. `main` is the live site, and only changes when the host says "push live".
- **Clocks:** every question gets at least `MIN_SECS` (60). Only the clock or the host ends one, never everybody answering.

## The phone during a round
`theme/phone.js` draws it and `theme/phone.css` styles it; the rules and scores stay in `app.js`. Each screen is exactly as tall as the phone (`body[data-fit]`): top bar, main part, then the dock with the three tricks and Lock in. Pictures shrink first, so the answers always fit. Check changes at 375x667 and 375x553 (an iPhone SE with the browser bar showing).

- **Phones never make a sound.** Every sound comes from the TV. Phones buzz where they can (not iPhones) and always show a coloured glow as well (`feel`).
- **Phones stay awake during the show** (`keepAwake` in `app.js`). A joined player's phone is asked to keep its screen on, except in the lobby, at half time and after the goodbye. Phones that can't do it just carry on as before.
- **Nothing may be wider than the phone**, even for a moment (`html:has(body[data-mode=play])` in `theme/rules.css`). If something is, the phone lets the whole page be dragged sideways. The garland's box is the width of the screen for the same reason.
- **"Who's under the paper?"** uses the card class `whoface`, not `selfie`. `selfie` is the photo box on the joining form, and its styles squash the question.
- **A selfie's Santa hat sticks up above the photo.** Where words sit straight above a big photo on the TV (winner, goodbye, "is the artist"), `theme/scenery.css` leaves room for it.
- **My secret looks the same for everyone** until it's opened, so it can't give away the elf.
- **Who is still thinking** comes from the host page, which publishes the names of who has finished in `game/inn`. Phones never receive each other's answers.
- `SPOKEN` in `app.js` lets the TV voice say more than an opening card shows. Each line needs its own recording.
- **Time checks:** `TIME_LEFT` in `app.js`, spoken by the TV with 45, 30 and 15 seconds left, unless everyone has answered. There is no background music.
- **The Naughty List is read out first** (`reading`, `readPlan`, `CLUE_SAY`, `CLUE_END` in `app.js`). The voice reads the crime and starts the clue, the player's typed answer slams in, and only then do the names, the phones and the 60 seconds start. Lengths come from `assets/voice/secs.json`. A crime with no recording is read by the browser's own voice. With the TV voice off, the question opens straight away.
- **Words on the TV:** half time, the elf reveal and the winner screen don't show what the voice says, unless the TV voice is switched off.
- **Ready** at the pre-round check needs the secret opened and a bet placed (`P.ready`).
- **Host alerts** (`hostAlerts`): gold means press something, purple is only for the host to know.
- **Hiding the elf:** the elf has no mission, so mission court gives them a made-up one for the list on the TV. Only the host page says it is made up.
- **One line for each round:** `PRE_SAY`, `VOTE_SAY` and `UPTO_SAY`, picked by `perRound`. The last line is always the last round's. The vote's clock waits for the voice.
- **No cheating** (`warn`, `CHEAT_SAY`): a warning before the first question of every round, one line per round. The host's *Caught cheating* button takes 100 points off (`H.cheat`). It stays secret in `host/gen` until the scoreboard, where `toBoard` takes the points off (`d_cheat<round>`) and `nabPoster` names them. It never changes who won the round.
- **The Secret Elf** has six of everything (`ELF_SOON`, `ELF_WAS`, `ELF_YES`, `ELF_NO`), picked by `perRound`. With five tricks and six rounds, one comes up twice and gets `ELF_AGAIN`.
- **The last picture** (`curtain` in `bigscreen.js`): everybody, the host at full size, and the Voice. After `LAST_LOOK` a snowball hits the TV and *Game over* is underneath.
- **The torch** at The End (`TORCH`, `.lamp`) clicks on when he starts speaking and goes out when the door slams.
- **Stopping slips:** the host can't leave the elf vote until everybody has voted (`voteLeft`), anything made with `skip()` needs pressing twice, and a second press on the bottom bar within 0.7 seconds is ignored (`onClick`).
- **A joke on the end of a rule** goes in `SPOKEN` or `open`, never in `l` or `t`, so the words on screen stay short.
- **The final scores** (`finAt`, `winAt`): the joke first, then the name. The host can skip the build-up.
- **The End** (`goodbye`, `byePart`): his wages, the door, then `REVIEW` types itself out.
- **The TV snowball** (`snowHit`) follows the voice on "Your two tricks".
- **Half time** (`half`) follows the scores after any round marked half-time. `HALF_MINS` sets the clock and `HALF_SAY` is what the voice says. Nothing starts until the host presses the button. After 0:00, `HALF_NAG` is said a line at a time every 30 seconds, then he goes quiet (`halfNag`).
- **Sleigh Dash answers** (`dash`) are read out one at a time, then the scores follow. `DASH_ZING` holds the joke for each statement, matched on its exact wording. A reworded statement is read by the browser's own voice and just gets "True!" or "False!". `dashQs` mixes the order.
- **The ending** (`bye`): after the winner, *Say goodbye* plays `BYE_SAY`, goes dark on "The End", then plays `BYE_GONE`, a raspberry and `BYE_CHEEK`. `WIN_NAMES` lists the names with a recording.
- **Festive Fibs** questions are read out first (`hear`), then the clock starts. `FIB_GO` holds the line after each question.
- **The Secret Elf reveal** waits on `elfsoon` until the host presses *Unmask*. `ELF_SOON` is the build-up, `ELF_YES` and `ELF_NO` are said when they were caught or got away.
- **Scenery and characters** are pictures in `assets/scene` and `assets/chars`, styled in `theme/scenery.css`.
- **Children's bonus:** `KID_BONUS` points for everyone who joined as a child, and for Amber and Lila by name, on the scores before the last round. The host presses the button. `KID_SAY` is the speech.
- **Catching the elf:** `SPOT_PAY` is what each right guess pays, by how many got it (100, 75, 50, 25). They count as caught when at least half of the other players got it (`elfCaught`).
- **Meet the players** (`theme/intros.js`): each player's nickname, stats and speech, matched by first name. Anyone else is a mystery guest. Selfies are saved at 540 pixels so they stay sharp on the TV.
- **Test players** on the host page stand in for the family (`FAMILY`). A real player with the same name replaces their stand-in. The practice page still uses `BOTS`.

## Packed away after Christmas 2026
The show ran on 26 December 2026. Afterwards the website and its database were taken down, and all players' photos, answers and scores were deleted. Everything needed to build it again is in this repository: the game in `public`, the test tools in `tools`, and the database setup in `supabase/setup.sql` (the steps are at the top of that file).
