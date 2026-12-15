# Snakes and Ladders

Classic snakes and ladders (ular tangga). Play: https://roisa.github.io/app-ayah/SnakesAndLadders/

- **Play with Computer** (You against Com) or **Play with Family** (2 to 4 players passing the phone).
- 100 squares, 7 ladders (`LADDERS`) and 9 snakes (`SNAKES`). A six rolls again, and so does stopping on a gold bonus tile (`BONUS`: 9, 22, 37, 63, 86); the exact number is needed to land on 100.
- One file, `index.html`. The board, snakes, ladders and tokens are SVG drawn by code; the dice is a real 3D rounded cube drawn with three.js (`D3`, using the shared `../MoFishing/three.min.js`) seen from above: it hops, tumbles and lands with the rolled number on its top face; a CSS cube is the fallback when WebGL is missing.
- The dice number is spoken after each roll and the steps are counted aloud (one, two, three…) as the pin hops. A ladder is a celebration: **Alhamdulillah, yeay!**, banner, confetti, emoji and a fanfare. A snake is a shock: **Astaghfirullah**, a 😱 banner, shocked emoji, a red flash, a board shake and a falling sound.
- Starts with **Bismillah** and ends with **Alhamdulillah** on the win, spoken through the shared `../mo-voice.js`. `prayer.js` is the shared prayer pause; rolling stops while `MoPrayer.locked` is true.
- English and Bahasa Indonesia, using the shared `moLang` setting. Portrait. Sound effects are synthesised in the browser.
- `icons/` and `../home/ic/snakesandladders.webp` are code-drawn placeholders (no Baby Mo picture yet).
