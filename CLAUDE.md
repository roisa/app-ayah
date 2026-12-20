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
- `mo-nav.js`: adds a Home button (orange game controller, back to the Mo Games home page) and a Main menu button (green squares, back to the game's first screen; from a sub game, back to its parent game). It never doubles what the screen already has: Home is hidden while a link to `../` is on screen, and Main menu is hidden while the game shows its own home, back or menu button (found by `aria-label`, text, class or id). So give a game's own buttons a clear `aria-label` such as "Home", "Back" or "Menu". If a game's own home button goes to Mo Games instead of its menu, or its buttons are painted on a canvas, add the game to `RULE` or `SPOT` at the top of `mo-nav.js`. Do not use the class names `_mgNav`, `_mgAsk` or `_mgCard` in a game.

## App-only purchase (home page)
`mo-store.js` (loaded by the home page only) adds the "Unlock all games" purchase for the iOS app. It does nothing on the website: it wakes up only when the native handler `moStore` exists (see `ios/MoStore.swift`) or the address has `?store=demo`. The free games are the `FREE` line at its top; when a game is added or the free list changes, update `store-kit/index.html` (description, review notes) too. Do not use the class prefix `_ms` in the home page.
