# Mo Pipe

Two water pipe games in one, by Baby Mo. Play: https://roisa.github.io/app-ayah/MoPipe/

| Path | Game | How it plays |
|---|---|---|
| `index.html` | Mo Pipe menu | Picks a game; prayer times and settings |
| `hose/` | Hose Rush | Drag hoses to sockets, open the tap, fill every friend before the clock or the tank runs out. 100 levels |
| `twist/` | Pipe Twist | Tap pipes to turn them; bring water to every friend with no leaks. Levels 1-50 have no move limit (taps only affect stars); from level 51 there is a tap quota. 200 levels; boards grow from 2×2 (levels 1-2), 3×3 and 3×4 (levels 3-5), then 4×5 up to 7×9 and friends from 1 to 4 |

- Starts with **Bismillah**, ends each level with **Alhamdulillah**, praises with **MasyaAllah**; theme: water is a gift, do not waste it.
- `prayer.js` is the shared prayer pause (same Kemenag RI calculation and the same `nur:settings` / `nur:prayed` storage as the other Mo games). Both games stop while `MoPrayer.locked` is true.
- Hose Rush: levels 1-8 are hand-made; levels 9-100 were made by a level generator and are stored in the page (`GEN`), with time and tank limits per level in `LIM`. A test bot cleared all 100 inside those limits.
- Pipe Twist: levels are generated in the browser from the level number (same level every time). Each has a known solution; from level 51 the tap quota is that solution's tap count plus a buffer (40% on levels 51-70, 25% to 130, 20% to 160, 15% after).
- Art is in `art/` (WebP): backgrounds `bg_hose`, `bg_twist`; friends `f_<kind>_0` (thirsty) and `f_<kind>_1` (happy); `tank`, `mud`, `valve_r`, `valve_g`, `socket`, `stopper`, `star`, `star0`, `lock`, `icon`. Pipe Twist also uses pipe tiles `p_<s|e|t|x>_<y|b|g>` (straight, elbow, tee, cross in dry yellow, water blue, stuck grey; drawn rotated), `tray`, `slot`, `holder`, `holder_on`, `b_menu`, `b_restart`, `pill_level`, `pill_taps`, `panel2`, `ribbon`, `logo_twist`. Unused spares (`b_back`, `b_play`) and from the first UI sheet: `btn`, `round`, `panel`, `pill`, `confetti`. Pipes and hoses are drawn in code so they rotate, bend and change colour cleanly. If an image fails to load the game falls back to the old drawn/emoji version.
- Spoken praise (`voice.js`) uses the shared Baby Mo voice clips: "Bismillah" on start, the banner word on a win (Masyaallah, Alhamdulillah, Subhanallah, Barakallahu fik), then "Masyaallah, well done" or "Alhamdulillah" on the result card. Only lines that already have a clip in `../voice/manifest.js` are spoken. Voice has its own On/Off button.
- English only for now. Sound effects and the background music (`music.js`, one looping tune per game) are synthesised in the browser, with no audio files. Music has an On/Off button on the start screen and in the level menu, is remembered on the device, and goes quiet during the prayer pause and when the tab is hidden.
