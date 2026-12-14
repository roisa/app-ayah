# Mo Stack

Two one-tap stacking games in one. Play: https://roisa.github.io/app-ayah/MoStack/

Was "Mo Ice Cream Drop" (folder `MoIceCreamDrop/`, which now redirects here). Ice Cream Drop and Gift Boxes are the games inside it.

| Game | Pieces | Base | Scene |
|---|---|---|---|
| Ice Cream Drop | 17 flavours + a golden scoop (`img/s01`–`s18.webp`, `s09` is gold) | cone | ice cream shop (`img/bg.jpg`) |
| Gift Boxes | 4 widths x 3 designs (`img/b{size}{design}.webp`) + golden boxes (`img/g{size}.webp`) | table | Eid evening (`img/gbg.jpg`) |

- A piece slides in from the left or right. Tap to drop it. Off-centre pieces make the tower lean and sway; when the balance meter reaches red the tower tips over. A piece that misses the tower costs one of three hearts.
- A dead-centre drop is a perfect: more points and a combo. Three perfects in a row pull the tower back toward the centre. Golden pieces score double. Pieces get faster as the tower grows.
- Gift Boxes: a box stays only if enough of it rests on the box below (`stability()` weighs each box by its width); narrow boxes appear more often as the tower grows.
- One file, `index.html`; `mode` is `'ice'` or `'gift'` and the start screen picks it. Art is in `img/` (made in ChatGPT, sliced from sheets). `img/h01`–`h18.webp` are the soft shadows each scoop casts on the one below; the cone/table and tower are drawn on their own canvas layer so shadows land only on them.
- Helpers: Baby Mo and Baby Ais (`mo`, `ais`, `emo`, `eais`, each with a `-cheer` pose). UI pieces: `score`, `gscore`, `heart`, `snd`, `bar`, `knob`, `panel`, `play`, `green`, `star`, `sparkle`, `c1`–`c3`, `logo`.
- Starts with **Bismillah**, praises perfect drops with **MasyaAllah / SubhanAllah / Barakallahu fik / Allahu Akbar**, ends with **Alhamdulillah**. These are spoken as well as shown: `say()` goes through the shared `../mo-voice.js`, which plays the recorded Baby Mo clip for each line (all six lines have clips in `../voice/manifest.js`); the music dips while a line plays, and the sound button silences the voice too. `prayer.js` is the shared prayer pause; the game freezes while `MoPrayer.locked` is true.
- Background music is an original eight-bar loop synthesised in the browser (`MEL`, `musicTick()`); no audio file. The note button in the score bar and the chip on the start screen turn it off (`mo-stack.music`); it also stops with the sound button, during the prayer pause and when the tab is hidden.
- English only. Portrait. Sound is synthesised in the browser. Best scores are saved on the device (`mo-icecream.v1`, `mo-giftbox.v1`).
- `img/logo.webp` is the "Mo Stack" logo on the start screen (made in ChatGPT, with Baby Mo and Baby Ais).
