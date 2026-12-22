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

At the end of the night, press **Delete photos and answers** on the host page.
