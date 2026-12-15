# Mo Games voice: clips still to make

15 clips, all for Snakes and Ladders (batch 1 in `missing.json`): the numbers One to Six / Satu to Enam (dice number and step counting),
"Alhamdulillah, yeay!" (ladder) and "Astaghfirullah" (snake). Until they are made, those lines are spoken by the phone's own voice.
Make them with `bash tools/voice/cloudshell.sh 1`, then run `node tools/voice/build.js`.

All other 1,221 clips are ready (Google Chirp3-HD Algenib, the Baby Mo / Island Craft voice).
After changing what a game says: update tools/voice/lines.json, run `node tools/voice/build.js`, and make any new batch with `bash tools/voice/cloudshell.sh <n>`.
