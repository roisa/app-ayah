# Snakes and Ladders

Classic snakes and ladders (ular tangga). Play: https://roisa.github.io/app-ayah/SnakesAndLadders/

- **Play with Computer** (You against Com) or **Play with Family** (2 to 4 players passing the phone).
- Two boards in `BOARDS`, chosen on the menu and remembered (`snl_board`): **Big** is 10×10 to 100 with 7 ladders, 9 snakes and gold bonus tiles 9, 22, 37, 63, 86; **Small** is 5×6 to 30 for little kids, with 3 ladders, 3 snakes and bonus tiles 10 and 23.
- A six rolls again, and so does stopping on a gold bonus tile. On the big board the exact number is needed to land on 100; on the small board any roll that reaches the star wins (`easy`).
- **Choose your pin** before each game: Baby Mo, Baby Ais, Adam or Hawa (`PINS`, round pictures in `img/`: Mo and Ais are cropped from the Mo Games home art, Adam and Hawa are letter placeholders until their art is made). Each pin has its own colours in `THEME`: Baby Mo orange + green, Baby Ais pink + purple, Adam blue + white, Hawa yellow. The pin, its chip, the tiles it passes and the moving stripe line around the tile it stands on all use them. In family mode the player is called by the pin's name.
- Made easy to read for kids: ladder-foot tiles are green with ▲, snake-head tiles red with ▼, a faint arrow on every tile shows the way, tile 1 says START, a bouncing 👆 on the dice shows when to tap, and a picture **How to play** card opens before the first game (`snl_how`) and from the menu.
- One file, `index.html`. The board, snakes, ladders and tokens are SVG drawn by code; the dice is a real 3D rounded cube drawn with three.js (`D3`, using the shared `../MoFishing/three.min.js`) seen from above: it hops, tumbles and lands with the rolled number on its top face; a CSS cube is the fallback when WebGL is missing.
- Snakes are drawn entirely by code in `buildBoard`: a tapering body with a sharp tail, a soft drop shadow, a shaded side and glossy highlight, one of four skin patterns (spots, bands, diamonds, zigzag, by `i%4`) clipped to the body, and a shaped head with shiny eyes, cheeks, nostrils and a forked tongue.
- Game screen layout: the board fills all the space that is left (`.barea`, sized with container units); below it is only the slim status line and the player chips. The dice lives on the board: it pops up in the middle for each roll (`#dice`, half the board wide) and shrinks away (`.hide`) before the pin moves.
- Each turn is announced ("Baby Mo's turn" / "Giliran Baby Mo", "Your turn", "Computer's turn").
- The dice number is spoken after each roll and the steps are counted aloud (one, two, three…) as the pin hops. A ladder is a celebration: **Alhamdulillah, yeay!**, banner, confetti, emoji and a fanfare. A snake is a shock: **Astaghfirullah**, a 😱 banner, shocked emoji, a red flash, a board shake and a falling sound.
- Starts with **Bismillah** and ends with **Alhamdulillah** on the win, spoken through the shared `../mo-voice.js`. `prayer.js` is the shared prayer pause; rolling stops while `MoPrayer.locked` is true.
- English and Bahasa Indonesia, using the shared `moLang` setting. Portrait. Sound effects are synthesised in the browser.
- `icons/` and `../home/ic/snakesandladders.webp` are code-drawn placeholders (no Baby Mo picture yet).
