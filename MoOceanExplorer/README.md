# Mo Ocean Explorer

An underwater exploration game for children aged 3–9, in English and Bahasa Indonesia.
Play: https://roisa.github.io/app-ayah/MoOceanExplorer/

Children dive with Baby Mo in his explorer sub, meet sea animals, find hidden treasure, help the
reef, fill an Ocean Book and decorate their own aquarium.

## Islamic habits (the same as the other Mo games)

- Every dive starts with a **Bismillah** card on the world introduction.
- Meeting a new animal opens with **SubhanAllah**; treasures, badges and new levels say **MasyaAllah**;
  a finished puzzle, a finished dive and a finished world say **Alhamdulillah**, with a "Did you know?"
  card (`OX.FACTS` in `js/data/worlds.js`, each with its Qur'an or hadith reference).
- **Prayer pause** at every prayer time (Kemenag RI method), sharing the city and the "I have prayed"
  record with the other Mo games (`nur:settings`, `nur:prayed`).
- Puzzles are good deeds: cleaning the sea, freeing a turtle, giving each animal its food. They are
  counted as "Good deeds", never as scores.
- No timers, no countdowns, no streaks, no way to lose. A wrong try bounces back with a kind word.
- No ads, accounts, chat, purchases or links out of the game. The aquarium is described as a pretend,
  digital habitat; animal pages say that real animals belong in the sea.

## What is in Release 1

All 16 screens: splash, main menu, world map, world introduction, exploration, discovery pop-up,
Ocean Book, animal page, puzzle, treasures, aquarium, aquarium edit mode, explorer profile, badges,
settings, parent area (behind the 3-second hold gate).

**World 1, Tropical Coral Reef** (worlds 2–6 are on the map, locked):

| | |
|---|---|
| 10 animals | Clownfish, Blue Tang, Green Sea Turtle, Seahorse, Octopus, Stingray, Jellyfish, Starfish, Hermit Crab, Reef Shark |
| How they are found | peeking from an anemone, in a school, clinging to seagrass, on a rock, inside a shell, under the sand, camouflaged in a dark cave (needs the Explorer Lamp), cruising the reef edge, and one freed from a net |
| 6 hidden treasures | in the sand, under a rock, in a giant clam, behind seagrass, in the cave, in a chest (+ 1 from a puzzle, + 1 legendary for finishing the reef) |
| 3 puzzles | Clean the Ocean (drag or tap litter into the recycling basket), Help the Sea Turtle (undo the knots), Snack Time (the right food for each animal) |
| Progress | 6 explorer levels, 9 badges, gifts: Explorer Lamp, 3 sub colours, 2 aquarium backgrounds |
| Aquarium | 3 saved layouts, 19 pieces, 3 backgrounds, 3 lights; discovered animals move in by themselves |

Controls: tap or drag in the water to swim, tap anything to visit it; WASD / arrow keys on a
keyboard. **Easy swimming** (Settings) adds two big arrow buttons that hop to the next thing to see.
The **?** button points to the nearest thing still to find.

## Files

```
MoOceanExplorer/
  index.html             screens and overlays (markup only)
  css/style.css          shared look, menus, overlays
  css/scene.css          the sea: backdrop, sub, exploration, puzzles, aquarium
  js/core/util.js        helpers, event bus
  js/core/save.js        SaveManager (versioned save in localStorage "moox.save")
  js/core/i18n.js        LocalizationManager
  js/core/audio.js       AudioManager (all sound is synthesised; music, effects, voice)
  js/core/prayer.js      prayer pause
  js/data/text.js        screen text, EN and ID
  js/data/creatures.js   the animal database (Ocean Book pages)
  js/data/worlds.js      worlds, the reef map, treasures, badges, levels, aquarium pieces, facts, store access
  js/game/art.js         everything drawn by the game (sub, coral, 4 animals, treasures, puzzle pieces)
  js/game/life.js        how animals move (shared by the sea and the aquarium)
  js/game/progress.js    discoveries, treasures, badges, levels, finishing a world (no DOM)
  js/game/explore.js     the exploration scene: parallax layers, the sub, finding things, hints
  js/game/puzzles.js     puzzle framework + the three puzzles
  js/ui/ui.js            UIManager / SceneManager, the pop-up queue, parent gate
  js/ui/screens.js       splash, menu, world map, introduction, treasures, profile, badges
  js/ui/book.js          Ocean Book and animal page
  js/ui/aquarium.js      aquarium and edit mode
  js/ui/parents.js       settings and the parent area
  js/main.js             start-up
  sw.js                  offline support
  art/creatures/         six animals from the Mo Games sea icon set (also used in Nur Connect)
  art/fish/, art/decor/, art/treasures/   more of the same icon set
  art/mo/                Baby Mo poses (approved artwork, copied from the other games)
  ui/, art/ui/           buttons (copied from Mo Factory)
```

No build step and no libraries: the folder is served as it is.

## Adding an animal

Add one object to `OX.CREATURES` in `js/data/creatures.js` (the comment at the top explains every
field) and one spot to the world's map in `js/data/worlds.js`:
`{ type: 'creature', id, x, y, mode }`. `mode` decides how it is met: `school`, `float`, `cruise`
(swimmers), `peek`, `cling`, `sit`, `shell`, `buried`, `cave`, `rescued`. The Ocean Book, the
aquarium tray, the world introduction and the parents' report pick it up by themselves.

## Adding a puzzle

`OX.Puzzles.register(id, { title, thanks, fact, start(stage, api) })` in `js/game/puzzles.js`, plus a
`{ type: 'puzzle', id, x, y }` spot on a map. The comment at the top of the file lists what `api`
offers. A treasure with `from: 'puzzle:<id>'` is given the first time it is solved.

## Adding a world

1. Add its animals to `creatures.js` and its art to `art/`.
2. Add `OX.MAPS.<id>` (width, floor, spots, cave) in `worlds.js` and set `ready: true` on the world.
3. Add a porthole drawing in `A.world` (it already has all six) and treasures / badges as data.
4. Add new files to `sw.js` and bump `VERSION`.

`explore.js` builds any map; scenery is scattered with a seeded random so a world looks the same
every visit.

## Purchases (not built)

Nothing is sold. `OX.Access` in `worlds.js` is the single place that says whether a world may be
entered (`FREE` worlds, `premium` flag). A store integration would set `premium` from the App Store /
Google Play receipt and open from the parent area only; children's screens never show a price.

## Save data

One object under `moox.save`: discoveries (with how often each animal was met), treasures, puzzles,
badges, finished worlds, XP, sub colour, three aquarium layouts, settings. It has a version number;
`MIGRATIONS` in `save.js` upgrades old saves. A broken save never stops the game: it starts clean and
the broken text is kept under `moox.save.bad`. Reset is in the parent area (hold for 3 seconds).
Language is shared with the other games (`moLang`).

## Replacing placeholder art and sound

- Blue Tang, Stingray, Hermit Crab and Reef Shark, all coral and plants, the sub, treasures and
  puzzle pieces are vector drawings in `js/game/art.js`. Each is one function; return an `<img>`
  there to use final 3D artwork. An animal switches to a file by setting `art: 'art/creatures/x.webp'`.
- Baby Mo sits in the sub's dome using the approved `art/mo/mo.webp`. A dedicated diver pose
  (goggles, tank, fins) can replace it in `A.sub`.
- Sound effects are functions in `sfx` in `js/core/audio.js`. Spoken text uses the device's
  text-to-speech.
