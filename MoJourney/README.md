# Baby Mo & Baby Ais: Journey to Jannah

A simple, classic side-scrolling platformer for Muslim children aged 3–7, in English and Bahasa
Indonesia. Play: https://roisa.github.io/app-ayah/MoJourney/

Run, jump, bump blocks, land on the Mischief Makers, collect Hasanat Tokens and reach the garden
arch. This is the simple base game; more features are meant to be added on top of it later.

## How it plays

| | |
|---|---|
| Hero | Choose Baby Mo or Baby Ais before each level. Both move the same for now |
| Controls | Touch: a walk strip and one big jump button. Keyboard: arrows or A/D, Up/W/Space to jump, P to pause. Hold jump longer to jump higher |
| Levels | World 1 has 3 levels (1-1, 1-2, 1-3); each opens when the one before it is finished. Worlds 2–8 are on the map, locked |
| Collect | Hasanat Tokens (floating, and inside gold blocks) and 3 stars per level |
| Blocks | Jump up under a gold block for a token or a star; plain blocks just bump |
| Mischief Makers | Bloop walks, Momoop hops. Land on top: it pops and disappears, +1 token, and the hero bounces. Touch from the side: "oops" |
| Oops | Touching a Mischief Maker from the side or falling in a gap costs up to 5 tokens and a bubble carries the hero back to the last flag (or the start). No lives, no game over |
| Finish | Reach the garden arch. The finished level shows tokens, stars and a "Did you know?" card |

## Islamic habits and guidelines

- Every level starts with a **Bismillah** card and ends with **Alhamdulillah**; a star says **MasyaAllah**.
- **Prayer pause** at every prayer time (Kemenag RI method), sharing the city and the "I have prayed"
  record with the other Mo games (`nur:settings`, `nur:prayed`).
- No ads, accounts, chat, purchases, timers, lives or links out of the game.
- **Hasanat Tokens are game points.** The finish screen says "Game Rewards". Nothing says or implies
  that the game counts real pahala or that one child is more pious than another. No leaderboards.
- **Jannah is not shown.** The worlds are a pretend adventure land, and finishing the game promises
  nothing about the hereafter. The parent area says so in plain words.
- **The Mischief Makers are made-up, silly creatures**, never Satan, Iblis, jinn or demons.
- The "Did you know?" cards (`MJ.FACTS` in `js/data/levels.js`) name their source.
  **I wrote them; have them reviewed before release.**

## Files

```
MoJourney/
  index.html             screens and overlays (markup only)
  css/style.css          shared Mo Games look (copied from Mo Ocean Explorer)
  css/game.css           what this game adds: play screen, HUD, touch buttons, map, hero choice
  js/core/util.js        helpers, event bus
  js/core/save.js        SaveManager (versioned save in localStorage "mojj.save", migrations)
  js/core/i18n.js        LocalizationManager
  js/core/audio.js       AudioManager (everything synthesised: effects, music, voice)
  js/core/prayer.js      prayer pause
  js/data/text.js        all text, EN and ID
  js/data/levels.js      worlds, the levels, fact cards
  js/game/art.js         loads artwork; draws the token, blocks, stumps, temporary Baby Ais, faces
  js/game/input.js       keyboard + touch -> one small pad object
  js/game/player.js      Hero: run-and-jump controller (numbers in TUNE)
  js/game/level.js       Level: tile grid, tokens, blocks, Mischief Makers, flag, goal, drawing
  js/game/game.js        loop, camera, oops, effects, HUD, hint bar
  js/ui/ui.js            UIManager: screens, overlays, toast, parent gate
  js/ui/screens.js       menu, world map, level intro, pause, level complete; banks finished levels
  js/ui/parents.js       settings and the parent area
  js/main.js             start-up
  sw.js                  offline support
```

No build step and no libraries: the folder is served as it is (fonts come from `../NurConnect/fonts`).

## Adding a level

Levels are small lists of numbers on a grid of 48-pixel tiles; the top of `js/data/levels.js`
explains every field. Copy a level, change the numbers, add its name to `js/data/text.js`
(`L.1-4`) and its id to its world's `levels`. The map unlocks it by itself.

Rules that keep levels fair (found by playtesting with a bot):
- gaps are at most 3 tiles wide;
- no blocks in the 2 columns before a gap, and none above a stump;
- no Mischief Makers in the 4 tiles before a gap or squeezed between two stumps.

## Adding features later

- **Different moves for Mo and Ais:** give each their own numbers in `TUNE` (`js/game/player.js`).
- **Power-ups:** add a block letter in `Level.bump` and an item type in `Level.update`.
- **New Mischief Makers:** add a letter to `foes` and its movement in `Level.update`.
- **Spending tokens:** the total is `MJ.Save.data.tokens`.
- An earlier, larger prototype (good-deed missions, hero powers, a helper friend, the Garden of Good
  Deeds, badges) is in the git history before the commit "rebuild as a simple classic platformer".

## Placeholder art

| What | Now | To replace |
|---|---|---|
| **Baby Ais** | A temporary drawing (`drawAis` in `js/game/art.js`). **It is not her official design.** The parent area says so | Add `art/ais/ais.webp`, `ais-jump.webp`, `ais-cheer.webp` and use them in `Art.hero` like Mo's |
| Baby Mo | Approved artwork (`art/mo/`); walking is the standing pose with a bob | Add run frames in `Art.hero` |
| Mischief Makers | Mo Factory jelly shapes with a drawn face (`Art.bloop`) | Return an image in `Art.bloop` |
| Token, gold blocks, stumps, garden arch | Drawn in code (`art.js`, `level.js`) | Draw images instead |

## Save data

One object under `mojj.save` (version 2): token total, chosen hero, finished levels with best
stars, settings, play time. Saves from the first prototype (version 1) are upgraded: settings and
the chosen hero are kept, level progress starts again because the levels are new. A broken save
starts clean and is kept under `mojj.save.bad`. Reset is in the parent area.
