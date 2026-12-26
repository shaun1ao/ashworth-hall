# Ashworth Hall

A browser murder mystery set in a snowbound English country house on Friday 13 December 1912. You are the inspector. Ten chapters, thirty-six puzzles, eight suspects, one hour and a half or so.

Static files only — no build step, no dependencies to install, no server code.

## Putting it on GitHub Pages

1. Create a repository and copy the contents of this folder into it (`index.html` must sit at the top level of whatever folder you publish).
2. Push it.
3. Repository → **Settings** → **Pages** → under *Build and deployment*, set **Source** to *Deploy from a branch*, pick your branch and the `/ (root)` folder, and save.
4. Wait a minute. The site appears at `https://<your-username>.github.io/<repository-name>/`.

It works just as well in a subfolder — every path in the page is relative.

To try it locally first:

```bash
python3 -m http.server 5920 --directory .
```

Then open `http://localhost:5920`.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | The page, all the styling, and the screens |
| `art.js` | Every picture — nine rooms, nine portraits, the cover and the clue icons, all drawn as SVG |
| `audio.js` | All sound, synthesised live with Web Audio. No audio files |
| `story.js` | The cast, the rooms, the thirty-four pieces of evidence, the interviews and the ten chapters |
| `puzzles.js` | The thirty-six puzzles, as data |
| `engine.js` | The ten puzzle mechanics that render that data |
| `game.js` | Chapters, searching, questioning, hints, saving, the accusation |

## Difficulty

Difficulty changes only how much help you get. The story, the murderer and the puzzles are identical on all three.

- **Easy** — 30 hints. Questions that can catch somebody out are marked for you. A puzzle can be set aside after three wrong tries.
- **Medium** — 14 hints. No marking. A puzzle can be set aside after six wrong tries.
- **Hard** — 5 hints for the whole night. Nothing marked, nothing skippable.

## How the chapters are built

Each chapter has between two and five puzzles and they get harder as you go — one star in Chapter 1, five by Chapter 10. To leave a chapter you need every piece of evidence in it and every puzzle solved. Evidence comes from three places: searching the room, solving a puzzle, or getting somebody to tell you. New evidence unlocks new questions, so the three feed each other.

Progress saves to the browser automatically. "Leave" on the top bar returns to the title screen without losing anything.

## Notes

- Everything is keyboard reachable and nothing is drag-only or timed. Targets are at least 44px.
- Works down to 375px wide.
- Sound and music can each be switched off on the title screen. All motion stops under `prefers-reduced-motion`.
- The house, the mill, the family and the case are invented.

## Changing things

The story and the puzzles are plain data. To reword a clue, edit its entry in `CLUES` in `story.js`. To change a puzzle's answer, edit it in `PUZZLES` in `puzzles.js` — the mechanics in `engine.js` read whatever the data says.

There is a check script that verifies the data still hangs together — every clue reachable, every chapter completable, every cipher decoding to its stated answer, every maze actually solvable. It is worth running after any edit:

```bash
node check.js
```
