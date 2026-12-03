# Baby Mo & Baby Ais: Journey to Jannah

A gentle 2.5D side-scrolling platformer for Muslim children aged 3–7, in English and Bahasa Indonesia.
Play: https://roisa.github.io/app-ayah/MoJourney/

Two heroes, Baby Mo (Star) and Baby Ais (Crescent), explore a pretend adventure land, collect
Hasanat Tokens, complete good-deed missions and solve puzzles that need both of them. Every finished
mission makes their own Garden of Good Deeds grow.

**This is Phase 1 of the master prompt: the playable prototype (World 1, level 1) plus the reward
systems it needs.** Worlds 2–8 and levels 1-2 to 1-5 are on the map, locked.

## Islamic habits and guidelines

Same habits as the other Mo games:

- Every level starts with a **Bismillah** card and ends with **Alhamdulillah**; good finds say
  **MasyaAllah**; friends greet with **Assalamu'alaikum** and thank with **Jazakumullahu khairan**
  (plural, because Kiki thanks both children).
- **Prayer pause** at every prayer time (Kemenag RI method), sharing the city and the "I have prayed"
  record with the other Mo games (`nur:settings`, `nur:prayed`).
- No timers, no lives, no way to lose. Falling in the water means a bubble carries the hero back.
  The master prompt lists a health/shield display; it was left out on purpose to keep this rule.
- No ads, accounts, chat, purchases, loot boxes or links out of the game.

Specific to this game (checked in `js/data/text.js`, please keep when adding text):

- **Hasanat Tokens are game points.** Screens say "Game Rewards" and "Good Deeds Completed". Nothing
  says or implies that the game counts real pahala, that tokens buy religious merit, or that one
  child is more pious than another. There are no leaderboards.
- **Jannah is not shown.** The worlds are a pretend adventure land; the garden is a game garden.
  Finishing the game promises nothing about the hereafter. The parent area says so in plain words.
- **The Mischief Makers are made-up, silly creatures**, never Satan, Iblis, jinn or demons. Nobody is
  hit or hurt: Bloop is only grumpy because he is hungry, and sharing a strawberry makes him a friend.
- The three "Did you know?" cards (`MJ.FACTS` in `js/data/levels.js`) name their source.
  **I wrote them; have them reviewed before release.**

## What is in the prototype

Level 1-1, "The Welcome Garden", plays this loop: start → explore → jump → collect Hasanat Tokens →
help a character → earn a good-deed reward → solve the Star & Crescent puzzle → checkpoint → finish →
see rewards → see the garden grow.

| | |
|---|---|
| Heroes | Baby Mo: higher jump, Star Dash (breaks star blocks), Star Bounce (star pads), star switch. Baby Ais: Crescent Glide (hold jump), Moon Light (shows hidden platforms and items), Moon Bridge, moon switch. Both: walk, run, jump, double jump. Every high ledge has two ways up: a star pad for Mo and hidden moon steps for Ais, so the level can be finished with either hero |
| Modes | One player: the child chooses Baby Mo or Baby Ais on the level introduction and plays that hero for the whole level. There is no switching. The other hero follows and helps with their own power by themselves (Ais lights hidden things and the Moon Bridge for Mo; Mo breaks star blocks for Ais; at the gate the friend floats to the other plate). Two players on one keyboard (Pause menu) |
| Collectibles | 69 Hasanat Tokens (some hidden), 3 stars, 3 crescents |
| Good-deed missions | Helping others (find Kiki's 5 apples and bring them back), Sharing food (a strawberry for Bloop), Working together (the gate) |
| Rewards | 3 of 8 badges (Kindness, Sharing, Friendship); garden growth (flowers, date palms, friendship lights, Kiki and Bloop visit); 8 decorations to buy with tokens |
| Other | checkpoint flag that survives closing the game, pause, completion screen, world map, heroes page, settings, parent area (3-second hold gate) with a report that has no scores or rankings |

Controls. Touch: walk strip, jump, power (it glows when the power is useful here). Keyboard: arrows
or A/D, Up/W/Space to jump, X for the power, P to pause. Two players: Mo uses arrows, Up and `/`; Ais uses A/D, W and E.

Forgiving physics (`TUNE` in `js/game/player.js`): coyote time, jump buffering, adjustable jump
height, smooth acceleration, one-way platforms, wide collection range.

## Files

```
MoJourney/
  index.html             screens and overlays (markup only)
  css/style.css          shared Mo Games look (copied from Mo Ocean Explorer)
  css/game.css           what this game adds: play screen, HUD, touch buttons, garden, map
  js/core/util.js        helpers, event bus
  js/core/save.js        SaveManager (versioned save in localStorage "mojj.save", migrations)
  js/core/i18n.js        LocalizationManager
  js/core/audio.js       AudioManager (everything synthesised: effects, music, voice)
  js/core/prayer.js      prayer pause
  js/data/text.js        all text, EN and ID
  js/data/levels.js      worlds, level 1-1, good deeds, badges, garden, fact cards
  js/game/art.js         loads artwork; draws the token and the temporary Baby Ais and Bloop
  js/game/input.js       keyboard + touch -> one small pad object per player
  js/game/player.js      Hero (player controller, physics, powers) and the companion AI
  js/game/level.js       Level: collision shapes, collectibles, mission, Bloop, gate, checkpoint, drawing
  js/game/progress.js    Hasanat Token wallet, good deeds, badges, garden (no DOM)
  js/game/game.js        loop, camera, hero switching, effects, HUD, talk bar
  js/ui/ui.js            UIManager: screens, overlays, toast, parent gate
  js/ui/screens.js       menu, world map, level intro, pause, level complete, garden, badges, heroes
  js/ui/parents.js       settings and the parent area
  js/main.js             start-up
  sw.js                  offline support
```

No build step and no libraries: the folder is served as it is (fonts come from `../NurConnect/fonts`).

## Replacing placeholder art

| What | Now | To replace |
|---|---|---|
| **Baby Ais** | A temporary drawing (`drawAis` in `js/game/art.js`). **It is not her official design.** The parent area says so. | Add `art/ais/ais.webp`, `ais-jump.webp`, `ais-cheer.webp` (same poses as Mo's files) and set `Art.AIS_OFFICIAL = true` in `art.js`, then make `Art.hero` use them like Mo's |
| Baby Mo | Approved artwork from the other games (`art/mo/`); walking is the standing pose with a bob | Add run frames and switch on `p.pose === 'run'` in `Art.hero` |
| Bloop | Mo Factory jelly shape with a drawn face (`Art.bloop`) | Return an image in `Art.bloop` |
| Hasanat Token | Drawn in `drawToken` (gold, star and crescent, brown outline, top-left highlight) | Draw an image in `Art.token` |
| Star pad, plates, gate, garden arch | Drawn in `js/game/level.js` | Replace the matching block in `Level.draw` |
| Backdrop, floor, platforms, fruit, Kiki, garden pieces | Existing Mo Games art (Mo Archery, Nur Connect, Mo Factory) | Swap files in `art/` |

## Adding a level

Add `MJ.LEVELS['1-2']` in `js/data/levels.js` (the same fields as `1-1`: `ground`, `plats`, `pads`,
`blocks`, `posts`, `plates`, `gate`, `flag`, `exit`, `signs`, `tokens`, `stars`, `cres`, `scenery`)
and its name in `text.js` (`L.1-2`, `L.1-2.s`). The world map unlocks it by itself. The Kiki and
Bloop missions are still written into `level.js`; moving them into mission data is the first job of
Phase 3 (Good Deed Mission Manager).

## Save data

One object under `mojj.save`: token wallet, finished levels (best stars and crescents), good-deed
counts, badges, garden decorations, checkpoint snapshot, settings, play time. `MIGRATIONS` in
`save.js` upgrades old saves; a broken save starts clean and is kept under `mojj.save.bad`.
Reset is in the parent area. Language is shared with the other games (`moLang`).
