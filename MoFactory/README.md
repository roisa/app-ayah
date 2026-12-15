# Mo Factory – Build & Sort!

A factory and sorting game for children aged 3–10, in English and Bahasa Indonesia.
Play: https://roisa.github.io/app-ayah/MoFactory/

Children run Baby Mo's fruit factory: fruit comes down the conveyor belt, they sort it, count
out orders, finish patterns, run the washing and juice machines, pack the box and send the
delivery truck on its way.

## Islamic habits (the same as the other Mo games)

- Every level starts with a **Bismillah** card that also shows the order in pictures and reads the goal aloud.
- Cheers are dzikir (**MasyaAllah, SubhanAllah, Barakallahu fik, Allahu Akbar**); a win is **Alhamdulillah** plus a "Did you know?" fact about Islam that fits the level.
- **Prayer pause** at every prayer time (Kemenag RI method), sharing the city and the "I have prayed" record with the other Mo games (`nur:settings`, `nur:prayed`).
- **Share Basket**: what the order does not need is shared with the neighbours, never thrown away.
- No timers and no countdowns. Stars depend on care (few mistakes), never on speed.
- No ads, accounts, chat, purchases or links out of the game. Coins only buy decorations.

## What is in Release 1

- Main menu, factory (world) selection, level map, collection book, My Factory (decorations), parent area.
- World 1, **Happy Fruit Factory**: 30 levels.

| Levels | Skill | How it plays |
|---|---|---|
| 1–5 | Colours | Sort fruit into the chute of its colour (2, then 3, then 4 chutes) |
| 6–10 | Shapes | Sort jelly sweets by shape, whatever their colour |
| 11–13 | Sizes | Big / small, then small / medium / big |
| 14–15 | Counting | Put exactly what the order asks for in the box; share the rest |
| 16–18 | Groups | Fruit, vegetable or sweet |
| 19–20 | Numbers | Count the fruit in each crate and match the numeral |
| 21–23 | Two rules | Colour + size, colour + shape, group + colour |
| 24 | Patterns | Finish the pattern on the tray (AB, AAB, ABC) |
| 25 | Big order | Count and check two properties at once (little sums for Big Kids) |
| 26–30 | Machines | Wash → cut / juice → cap → pack, in the right order |

- Two difficulty modes: **Little** (3–6: shorter rounds, quick help, more room for mistakes) and **Big Kid** (6–10: longer rounds, more to count, sums on order cards).
- Drag and drop, or tap an item and then tap where it goes. Tapping an item says its name.
- Worlds 2–5 (Toy, Sweet, Robot, Space) are shown as "Coming soon".

## Files

```
MoFactory/
  index.html            screens and overlays (markup only)
  css/style.css         shared look, menus, overlays
  css/play.css          the play scene (sized in --u, 1/100 of the play column)
  js/core/util.js       helpers, event bus
  js/core/save.js       SaveManager (versioned save in localStorage "mofa.save")
  js/core/i18n.js       LocalizationManager
  js/core/audio.js      AudioManager (all sound is synthesised; music, effects, voice)
  js/core/prayer.js     prayer pause
  js/data/text.js       all text, EN and ID
  js/data/products.js   products + ProductManager
  js/data/worlds.js     worlds, machines, recipes, shop items
  js/data/levels.w1.js  World 1 levels (loaded when the world is opened)
  js/data/facts.js      "Did you know?" cards
  js/game/rules.js      game rules: builds a round from level data, judges drops, gives stars (no DOM)
  js/game/art.js        everything drawn by the game (machines, jellies, bottles, truck, labels)
  js/game/play.js       the play scene: belt, drag and drop, chutes, box, machines, truck, hints
  js/ui/ui.js           UIManager / SceneManager (screens, overlays, Back button, parent gate)
  js/ui/screens.js      home, factories, level map, collection book
  js/ui/factory.js      My Factory (decorations shop)
  js/ui/parents.js      parent area
  js/ui/flow.js         starting a level, rewards, saving, win screen
  js/main.js            start-up
  sw.js                 offline support
  art/f/                Mo Factory art set: bins, conveyor, machines, jellies, bottles, truck, badges
  art/products/         fruit and vegetable art (the Mo Games icon set, also used in Nur Connect)
  art/mo/               Baby Mo poses (approved artwork, copied from the other games)
  ui/, art/ui/          buttons and map art (copied from Mo Block Go! and Nur Connect)
```

No build step and no libraries: the folder is served as it is.

## Adding a level

Add an object to `MF.LEVELS.w1` in `js/data/levels.w1.js` (the comment at the top explains every
field) and a fact to `js/data/facts.js`. Nothing else changes. Level `type` decides how it plays:

| type | Needs | Finished when |
|---|---|---|
| `sort` | `targets` (rules), `products` | every product is in the chute it matches |
| `order` | `order` (rule + amount), `products` | the box holds the order and the belt is empty |
| `pattern` | `rounds` (unit, show, blanks, extras) | every tray is complete |
| `produce` | `stations`, `order` (make + product + amount) | the box holds every finished product |

`MF.Rules.validate(level)` reports mistakes in level data (an item that fits no chute, an order
that cannot be filled, a recipe that needs a missing machine).

## Adding a world

1. Add its products to `js/data/products.js` and its art to `art/products/`.
2. Write `js/data/levels.w2.js` (same shape as World 1) and its facts.
3. In `js/data/worlds.js` set `ready: true` for the world. New machines are entries in
   `MF.MACHINES` (`kind: 'station'`, `from`, `to`) plus a recipe in `MF.RECIPES`; give them a
   drawing in `STATION` in `js/game/art.js` (they get a plain machine drawing until then).
4. Add the new files to `sw.js` and bump `VERSION`.

## Save data

One object under `mofa.save`: age mode, coins, stars per level, highest open level, machines met,
collection, factory decorations, settings and a few counts for the parents' report. It has a
version number; `MIGRATIONS` in `save.js` upgrades old saves. A broken save never stops the game:
it starts clean and the broken text is kept under `mofa.save.bad`. Reset is in the parent area
(hold for 3 seconds). Language is shared with the other games (`moLang`).

## Art and sound

- `art/f/` holds the Mo Factory art set (sorting bins, conveyor belts, feeder, machines with an idle
  and a working picture, jellies, colour badges, bottles, box, basket, truck, coin, stars, world
  badges, map buttons, decorations). Replace a file with one of the same name to update it.
- Each bin picture has a blank white plate and a blank dark pill; the game draws the rule's icon and
  the count on them. Where the plate sits in each colour's picture is set in `css/play.css` (`.b-<colour>`).
- The factory hall background, the size icons and the number icons are still drawn by the game (`js/game/art.js`).
- Sound effects are functions in `sfx` in `js/core/audio.js`; replace one with a file player to use a recording.
- Spoken text uses the device's text-to-speech.
