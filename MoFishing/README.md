# Mo Fishing

3D fishing game with Baby Mo, for kids 5+. Play: https://roisa.github.io/app-ayah/MoFishing/

## How it plays

- Touch the sea and let go to throw the hook near a fish. A yellow ring marks fish that like the current bait.
- Wait for the nibble, then tap the reel when the float goes under (STRIKE).
- Hold the reel to pull. Let go when the fish pulls hard or jumps, but do not stay loose for long. Too tight snaps the line.
- A fresh fish barely moves; reeling gets faster as its strength bar drains. Near the boat it makes one last run.
- Drag on the sea to steer the fish away from rocks. Lightning stuns the fish. Freeze, magnet and bomb are limited per trip.
- Five places (pond, river, beach, coral reef, ocean) that unlock as the fish book fills, with 29 animals (28 fish and an octopus), each with a size, medal and favourite bait. The fish book keeps the biggest catch.
- Three rods, three lines and four baits unlock as the fish book fills. No coins are spent and there is no shop.
- A trip ends when the basket holds 8 fish. Small fish can only be released.

## Islamic values

- **Salah comes first:** the game pauses at prayer time (same calculation and shared settings as Nur Connect: `nur:settings`, `nur:prayed`). City, wait time and a preview are in the gear menu.
- **Bismillah:** every trip starts at a Bismillah screen.
- **Dzikir cheers:** MasyaAllah, SubhanAllah, Allahu Akbar and Barakallahu fiikum on catches, releases and cleaning up rubbish.
- **Alhamdulillah:** every kept fish and every full basket.
- **Learn about Islam:** each full basket shows one fact with its source (`FACTS` in `index.html`).
- Take only what the basket needs, let small fish go, and clean rubbish from the sea.

## Files

- `index.html`: the whole game (3D scene, game rules, values layer). English only for now.
- `three.min.js`: Three.js r128 (MIT), the 3D engine.
- `*.jpg`: panel art cut from the UI design image. `icons/`: app icons and share image.
- Fonts come from `../NurConnect/fonts/`.
- Fish, boat, reel and scenery are built in code; there are no model files.
- Background music made in code (calm while waiting, faster in a fight) with its own on/off button.
- Spoken dzikir in the Baby Mo voice (shared `../mo-voice.js` and `../voice/`).
- A line-length meter in metres during the fight, and a jumping fish on the catch card.
