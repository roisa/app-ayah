# Mo Pipe

Two water pipe games in one, by Baby Mo. Play: https://roisa.github.io/app-ayah/MoPipe/

| Path | Game | How it plays |
|---|---|---|
| `index.html` | Mo Pipe menu | Picks a game; prayer times and settings |
| `hose/` | Hose Rush | Drag hoses to sockets, open the tap, fill every friend before the clock or the tank runs out. 100 levels |
| `twist/` | Pipe Twist | Tap pipes to turn them; bring water to every friend with no leaks and a limited number of moves. 100 levels |

- Starts with **Bismillah**, ends each level with **Alhamdulillah**, praises with **MashaAllah**; theme: water is a gift, do not waste it.
- `prayer.js` is the shared prayer pause (same Kemenag RI calculation and the same `nur:settings` / `nur:prayed` storage as the other Mo games). Both games stop while `MoPrayer.locked` is true.
- Hose Rush: levels 1-8 are hand-made; levels 9-100 were made by a level generator and are stored in the page (`GEN`), with time and tank limits per level in `LIM`. A test bot cleared all 100 inside those limits.
- Pipe Twist: levels are generated in the browser from the level number (same level every time). Each has a known solution; the move limit is that solution's tap count plus a buffer that shrinks in later levels.
- Characters are emoji placeholders and the icon/cover art is a simple placeholder; replace `icons/*` and `../home/mopipe.webp` with real art.
- English only for now. Sound is synthesised in the browser.
