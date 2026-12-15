# Mo Puzzle

Five easy puzzles with Baby Mo. Play: https://roisa.github.io/app-ayah/MoPuzzle/

| Mode | How it plays | Levels |
|---|---|---|
| Shadows | Drag each object onto its grey shadow | 8 (3 to 6 objects) |
| Strips | A picture cut into strips | 8 (2 to 6 strips) |
| Blocks | A picture cut into block-shaped pieces (new cut every time) | 8 (2x2 to 5x4 grid) |
| Jigsaw | Real jigsaw pieces with a faint guide picture | 8 (2x2 to 5x4) |
| Turn | The picture is cut into square tiles and every tile starts turned the wrong way. Tap a tile to turn it a quarter. When it is the right way up it locks, with "Hore!" (Indonesian) or "Hooray!" (English) and a small confetti burst | 8 (2x2 to 4x4) |

- One file, `index.html`. Content is at the top of the script: `PICS` (the eight 4:3 pictures `img/s1.jpg` to `s8.jpg`), `SHADOWS` (object names per level, files `img/o-NAME.webp`) and `DIFF` (pieces per level).
- Previews are grey until a puzzle is finished: the level thumbnails and the faint guide picture on the board are greyscale, the pieces are in colour, and a finished level's thumbnail turns to colour.
- Turn mode has no tray. Tiles must be square, so the picture is cropped to a square for 2x2, 3x3 and 4x4 and used whole for 4x3.
- The tray shows three pieces at a time. Wrong drops slide back. After a few quiet seconds a hand shows where a piece goes.
- Baby Mo (`img/mo-stand|point|think|cheer.webp`) stands beside the board. The pointing pose is mirrored in code so he points at the board.
- Starts with **Bismillah**, praises with **MasyaAllah**, ends each puzzle with **Alhamdulillah**. These are spoken in the Baby Mo voice through the shared `../voice/manifest.js` and `../mo-voice.js`, like the other Mo games. `voice()` only speaks lines that have a recorded clip, so the phone's own voice is never used; "Hore!" and "Hooray!" have no clip yet and stay as a text bubble with a chime. Voice follows the sound-effects button. `prayer.js` is the shared prayer pause (same `nur:settings` / `nur:prayed` storage as the other Mo games); pieces cannot be picked up while `MoPrayer.locked` is true.
- English and Indonesian. Works in landscape and portrait. Sound effects and the background tune are synthesised in the browser (no audio files). The tune is a short loop in `TUNE` and `BASS` near the top of the script; the ♪ button on the home screen turns it on or off, separately from sound effects, and it pauses during the prayer pause and when the page is hidden. Progress is saved on the device (`mo-puzzle.v1`).
- Art was made in ChatGPT and sliced from sheets: UI pieces are `img/ui-*.webp`, backgrounds `img/bg-l.jpg` and `img/bg-p.jpg`, logo `img/logo.webp`.
