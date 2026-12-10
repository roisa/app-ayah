# Mo Games voice (every game in this repo)

One recorded voice for everything the games say: Google TTS **Chirp3-HD Algenib**, the voice of the Baby Mo app
and Island Craft (Arabic phrases in the Arabic voice).

- `mo-voice.js` (repo root): the Baby Mo player. Each game loads `../voice/manifest.js` and `../mo-voice.js`;
  every `speechSynthesis.speak` whose text has a clip plays the clip instead (whole line, or sentence by sentence).
  No clip → the phone's voice, as before.
- `voice/`: the clips (`mo-<hash>.mp3`) and `manifest.js`.
- `tools/voice/lines.json`: every line the games speak (game, lang, text, when), found by reading each game's code.
- `tools/voice/build.js`: `node tools/voice/build.js [pool.json]` writes the manifest and `missing.json`
  (batches of 150; a clip keeps its batch number). With a pool it first copies clips that the Baby Mo app or Island
  Craft already have for the same text.
- `tools/voice/cloudshell.sh <batch|all>`: in Google Cloud Shell, makes a batch with `gen.py` and pushes a
  `mo-voice-…` branch with the new mp3 files only. Claude merges it and rebuilds the manifest.
- `tools/voice/MISSING.md`: the batches and their lines.

Nur Connect keeps its own clips in `NurConnect/voice/` (its own player); Nur Connect v1 uses copies of them.
Baby Mo Music and Mo Archery play their own cheer / prayer clips (`<game>/voice/`); the shared player covers the rest.
After changing what a game says, update `lines.json` and run the builder.
