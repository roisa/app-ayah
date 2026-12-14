# Mo Fruit Merge

Drop-and-merge fruit puzzle (watermelon-game style). Play: https://roisa.github.io/app-ayah/MoFruitMerge/

- Aim and drop a fruit into the jar. Two fruits of the same kind that touch merge into the next bigger one: blueberry, raspberry, strawberry, lime, peach, orange, apple, dragon fruit, coconut, pineapple, watermelon. Only the five smallest drop.
- **Classic**: endless, high score. The game ends when fruit stays above the dashed line.
- **Levels**: a move limit, goals ("make 2 peaches") and fruits frozen in ice that thaw when a merge happens next to them. 12 designed levels in `LEVELS`, generated ones after that (`levelDef()`).
- Power-ups, one each per game: Shake, Bomb (clears the fruits it touches), Hammer (tap one fruit).
- One file, `index.html`. Physics is a small circle solver in `step()`; no library.
- **Art**: every fruit, the bomb, the ice block and the background are drawn in code by default. To use images, put them in `img/` and fill the `ART` slots at the top of the script (square PNG/WebP, transparent, round body centred at about 70% of the width). Open the page with `?art` to get a "Load my art" button in the menu for trying images without publishing.
- **Colours**: this game deliberately does not use the Baby Mo colour code; it has its own bright palette.
- **No ads**: `ADS_ON` is `false`, so the refill, "+5 moves" and "Continue" offers are hidden. The `Ads` object is the single place to plug an ad SDK in if that ever changes.
- Starts with **Bismillah** (first drop), praises big merges (orange and up) with **MasyaAllah / SubhanAllah / Barakallahu fik / Allahu Akbar**, ends every round with **Alhamdulillah**, spoken through the shared `../mo-voice.js`. `prayer.js` is the shared prayer pause; the game freezes while `MoPrayer.locked` is true.
- English only. Portrait. Sound effects are synthesised in the browser. Best score and unlocked level are saved on the device (`mo-fruitmerge.best`, `mo-fruitmerge.level`).
- `icons/` and `../home/ic/mofruitmerge.webp` are placeholders rendered from the code-drawn fruits.
