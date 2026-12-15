# Mo Games voice: clips still to make

21 clips, all for Snakes and Ladders (batches 1 to 3 in `missing.json`): the numbers One to Six / Satu to Enam (dice number and step counting),
"Alhamdulillah, yeay!" (ladder), "Astaghfirullah" (snake) and "Roll again!" / "Lempar lagi!" (bonus tile), and pin names spoken on the choose-your-pin screen. Until they are made, those lines are spoken by the phone's own voice.
Make them with `bash tools/voice/cloudshell.sh all`, then run `node tools/voice/build.js`.

All other 1,221 clips are ready (Google Chirp3-HD Algenib, the Baby Mo / Island Craft voice).
After changing what a game says: update tools/voice/lines.json, run `node tools/voice/build.js`, and make any new batch with `bash tools/voice/cloudshell.sh <n>`.
