# Mo Games — notes for Claude

## Baby Mo colour code (brand colours)
Use these for anything branded "Baby Mo" / Mo Games:

| Name   | Hex       |
|--------|-----------|
| Green  | `#00aa0c` |
| Orange | `#ff6a00` |
| Yellow | `#ffff01` |
| White  | `#fff8ee` |

In Mo Archery they are CSS variables `--moG`, `--moO`, `--moY`, `--moW` in `MoArchery/index.html`.

## Shared scripts every game page must keep
Every game page, and every sub game page inside a game (for example `MoPipe/hose/`), ends with these three lines just before `</body>`. Keep them when you rewrite or replace a game's `index.html`, and add them to every new game or sub game (use `../../` from a sub game folder):

```html
<script src="../mo-time.js?v=1" defer></script>
<script src="../mo-full.js?v=1" defer></script>
<script src="../mo-nav.js?v=1" defer></script>
```

- `mo-time.js`: the play time limiter (60 minutes by default, changed in the home page Settings). Without the line, that game is not counted and never shows the time's-up questions.
- `mo-full.js`: makes the game go full screen on phones and tablets at the first touch.
- `mo-nav.js`: adds the Home button (back to the Mo Games home page) and the Main menu button (back to the game's first screen; from a sub game, back to its parent game). The pair finds a free spot by itself around the game's own buttons. A game that paints its buttons on a canvas may need a fixed spot: add it to `SPOT` at the top of `mo-nav.js`. Do not use the class names `_mgNav`, `_mgAsk` or `_mgCard` in a game.
