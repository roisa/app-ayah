# Baby Mo & Baby Ais: Journey to Jannah

A simple, classic side-scrolling platformer for Muslim children aged 3–7, in English and Bahasa
Indonesia. Play: https://roisa.github.io/app-ayah/MoJourney/

**The story:** Baby Mo (or Baby Ais) is walking to the masjid. Every level is one stretch of the
road, with challenges on the way, and ends at the masjid door.

Run, jump, bump blocks, land on the Mischief Makers and collect Hasanat Tokens on the way. This is
the simple base game; more features and new challenges are meant to be added on top of it later.

## How it plays

| | |
|---|---|
| Hero | Choose Baby Mo or Baby Ais before each level. Both move the same for now |
| Controls | Touch: a walk strip, one big jump button, and a second button that appears only while holding the bow or the hat. Keyboard: arrows or A/D, Up/W/Space to jump, X or F for the bow or hat, P to pause. Hold jump longer to jump higher |
| Levels | 28 worlds with 3 levels each (84 levels). Each level opens when the one before it is finished. Every world has its own backdrop. Worlds 1 to 8: garden, village, shore, snow, forest, desert, sky, night. Worlds 9 to 28: rice fields, bamboo river, orchard, old town, volcano, eruption, magma cave, moon, mars, skyland, zoo, mine, dinosaur valley, candy land, pirate island, coral reef (all swimming), toy room, farm, castle, robot city |
| Collect | Hasanat Tokens (floating, and inside gold blocks) and 3 stars per level |
| Blocks | Jump up under a gold block for a token or a star; plain blocks just bump |
| Mischief Makers | Bloop walks, Momoop hops. Land on top: it pops and disappears, +1 token, and the hero bounces. Touch from the side: "oops" |
| Horse | Walk into a waiting horse to ride it: faster and a higher jump. The first one is at the start of 2-1 |
| Bow and arrows | Jump under a green block with a bow on it (worlds 4, 6, 8). The second button shoots; an arrow pops the first Mischief Maker it meets. Works on the horse too |
| Special hat | Jump under a green block with the hat on it (worlds 3, 5, 7). The second button throws it; it pops Mischief Makers, picks up tokens and flies back |
| Swimming | Levels 3-2 (the sea) and 5-2 (the river). In the water the jump button is a swimming stroke. Jellyfish and pufferfish are sea animals, not Mischief Makers: they cannot be bopped or shot, only swum around. Horses wait on the shore, and the bow and hat do not work under water |
| Oops | Touching a Mischief Maker or sea animal from the side costs, in order: the horse (it trots off), then the bow or hat, and only then up to 5 tokens and a bubble back to the last flag. Falling in a gap leaves the horse behind and goes back to the flag. No lives, no game over |
| Finish | Reach the masjid at the end of the road; a bar at the top shows how far it is. The finish screen shows tokens, stars and a "Did you know?" card |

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
  js/data/levels.js      worlds, hand-made levels, the level builder, fact cards
  js/game/art.js         loads the artwork in art/ and draws heroes, creatures, blocks, tokens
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

## Levels: hand-made and built

Levels are small lists of numbers on a grid of 48-pixel tiles; the top of `js/data/levels.js`
explains every field.

- **World 1 is written by hand** (`MJ.LEVELS['1-1']` …).
- **Swimming levels are built by `buildSwim()`** (coral, rocks, jellyfish, pufferfish, token waves).
- **Length, flags and the bow:** levels are about three times as long as the first version, with
  flags a quarter, half and three quarters of the way. A bow block stands at the start of every
  level and beside every flag, and a "gang" (three to five Mischief Makers on open ground)
  follows every flag. The hand-made World 1 levels get a built second half (`TAIL`).
- **Rainbow star:** every second gang has one. It gives a rainbow shield for `TUNE.shieldTime`
  seconds (10): running into Mischief Makers pops them, and sea animals cannot bump the hero.
  Pictures: `art/rainbow-star.webp` and `art/shield.webp`.
- **Grumble** (purple, with a crown) walks at the back of gangs from World 2. It needs two hits
  (arrows, hat or stomps); the shield pops it at once.
- **Testing a later world:** open the game with `?test` at the end of the address (`…/MoJourney/?test`). Every level is open on the map; progress is saved only for levels you actually finish.
- **Adding a world:** put `skyN.webp`, `groundN.webp` and `thN.webp` in `art/`, add one line to `MJ.WORLDS` (colours, platform picture, and `gap: 'lava'` or `'none'` if the gaps should not hold water) and its name as `W.N` in `js/data/text.js`. Levels are built automatically. `MJ.tier` sets how hard it plays: worlds after 8 go round 6, 7, 8. Backdrops of worlds 9 and up load when a level starts.
- **Worlds 2–8 are built by `build(world, level, seed)`** from nine small tested pieces (flat run,
  block row, stump, gap, gap with platform, stairs, stairs with a gap, platforms, islands). Later
  worlds are longer, with taller stairs, wider gaps and more Mischief Makers. Each level has a fixed
  seed in `SEEDS`, so it is the same every time; every seed was played through by the test bot.
- **To replace a built level with your own challenges,** write `MJ.LEVELS['3-2'] = { world: 3, w: …,
  … }` like the World 1 levels; a hand-made level always wins over the built one. To get a
  different built level, change its seed. To change levels per world, change `PER_WORLD`.
- Level names: add `L.3-2` to `js/data/text.js`; unnamed levels are shown as "Road 2".

Rules that keep levels fair (found by playtesting with a bot):
- gaps are at most 3 tiles wide;
- no blocks in the 2 columns before a gap, and none above a stump;
- no Mischief Makers in the 4 tiles before a gap or squeezed between two stumps.

## The three skills text

Riding, archery and swimming are in the game as play. The game shows **no** saying or source for
them yet: the owner will supply the exact wording. Put it in `skillsNote` in `js/data/text.js` (EN
and ID); it then appears in the parent area. (The well-known saying is recorded from Umar ibn
al-Khattab; versions attributed to the Prophet are graded weak, so check the wording with a reviewer.)

## Adding features later

- **Different moves for Mo and Ais:** give each their own numbers in `TUNE` (`js/game/player.js`).
- **More power-ups:** follow the bow (`'A'`) and hat (`'C'`) in `Level.bump`, `Level.fire` and `Level.updateShots`; follow the horse in `Level.update` and `TUNE.ride`.
- **More swimming levels:** add the level id to `SWIM` in `js/data/levels.js`, or give a hand-made level a `swim: { from, to, top }`.
- **New Mischief Makers:** add a letter to `foes` and its movement in `Level.update`.
- **Spending tokens:** the total is `MJ.Save.data.tokens`.
- An earlier, larger prototype (good-deed missions, hero powers, a helper friend, the Garden of Good
  Deeds, badges) is in the git history before the commit "rebuild as a simple classic platformer".

## Artwork

All pictures are the game's own glossy set in `art/` (heroes, creatures, items, blocks, buttons,
panels, logo, menu backdrop and one painted backdrop per world). No shared Mo Games library
images are used. To change a picture, replace the file and keep its name and rough proportions.

| What | Files | Notes |
|---|---|---|
| Baby Mo, Baby Ais | `mo-*.webp`, `ais-*.webp` | 8 poses each: `idle run1 run2 jump swim sit aim cheer`, all at one scale. Drawn by `Art.hero` |
| Mischief Makers | `bloop1/2/-flat`, `momo1/2/-flat` | Two walk frames and a squashed one. `grumble.webp` is ready for a future boss and is not used yet |
| Pony, sea animals | `pony`, `pony-run`, `jelly`, `puffer`, `coral` | |
| Items | `token`, `token-edge`, `star`, `star-empty`, `bow`, `arrow`, `peci`, `flag-down`, `flag-up`, `bubble`, `stump`, `masjid`, `masjid-icon` | |
| Blocks and platforms | `b-token b-plain b-used b-bow b-hat`, `plat-grass`, `plat-cloud` | |
| Masjids | `masjid1–28.webp` (doors closed), `masjid1o–28o.webp` (doors open) | One design per world; the doors open as the hero comes near. Worlds without their own pair use `masjid.webp`. Raise `Art.MASJIDS` in `js/game/art.js` when more are added |
| Worlds | `sky1–28.webp`, `ground1–28.webp`, `th1–28.webp` (map thumbnails) | Cut from one 1536×1024 picture per world: everything above the road is the sky, the road strip fades into the `dirt` colour set in `MJ.WORLDS` (`js/data/levels.js`) |
| Menus | `logo`, `menu-bg`, `pill-*`, `btn-*`, `panel`, `chip`, `ribbon`, `track`, `fill`, `node-*`, `tog-*`, `card-*`, `hintbar` | Applied in `css/skin.css` with `border-image`, so they stretch without losing their round ends |

Brand colours (Baby Mo): green `#00aa0c`, orange `#ff6a00`, yellow `#ffff01`, white `#fff8ee`.

## Save data

One object under `mojj.save` (version 2): token total, chosen hero, finished levels with best
stars, settings, play time. Saves from the first prototype (version 1) are upgraded: settings and
the chosen hero are kept, level progress starts again because the levels are new. A broken save
starts clean and is kept under `mojj.save.bad`. Reset is in the parent area.
