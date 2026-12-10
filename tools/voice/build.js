/* Mo Games voice: from tools/voice/lines.json (every line the games speak) make voice/manifest.js and the list of
   clips still missing (tools/voice/missing.json, split into batches for Cloud Shell).
     node tools/voice/build.js [pool.json]
   Each line gets the id mo-<sha1(key)[:8]> and the file voice/<id>.mp3. A file already in voice/ is used as it is.
   With a pool (an index of existing Algenib clips from the Baby Mo app and Island Craft: key -> {file}), a missing
   line whose exact text is already recorded there is copied in instead of being made again. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { norm, AR } = require('./voicekey.js');
const ROOT = path.join(__dirname, '..', '..'), VOICE = path.join(ROOT, 'voice');
const BATCH = 150;
const lines = JSON.parse(fs.readFileSync(path.join(__dirname, 'lines.json'), 'utf8'));
const pool = process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2], 'utf8')) : {};
const keyOf = (t, l) => { const lang = AR.test(t) ? 'ar' : l; return lang + '|' + norm(t, lang); };
fs.mkdirSync(VOICE, { recursive: true });
const man = {}, missing = [], seen = new Set(); let reused = 0, have = 0;
for (const x of lines) {
  const k = keyOf(x.text, x.lang); if (seen.has(k) || !k.split('|')[1]) continue; seen.add(k);
  const id = 'mo-' + crypto.createHash('sha1').update(k).digest('hex').slice(0, 8), f = path.join(VOICE, id + '.mp3');
  if (!fs.existsSync(f) && pool[k]) { fs.copyFileSync(pool[k].file, f); reused++; }
  else if (fs.existsSync(f)) have++;
  if (fs.existsSync(f)) man[k] = id + '.mp3?v=' + (x.v || 'algenib');
  else missing.push({ id, lang: k.split('|')[0], text: x.text, games: x.games || [x.game] });
}
const sorted = Object.fromEntries(Object.keys(man).sort().map(k => [k, man[k]]));
fs.writeFileSync(path.join(VOICE, 'manifest.js'), '/* Mo Games recorded clips: "lang|normalised text" -> file (tools/voice/build.js; Google TTS Chirp3-HD Algenib) */\nwindow.BM_VOICE=' + JSON.stringify(sorted) + ';\n');
missing.forEach((m, i) => { m.batch = Math.floor(i / BATCH) + 1; });
fs.writeFileSync(path.join(__dirname, 'missing.json'), JSON.stringify(missing, null, 1));
const nb = missing.length ? missing[missing.length - 1].batch : 0;
console.log(`${seen.size} lines · ${have} clips already here · ${reused} copied from Baby Mo / Island Craft · ${missing.length} to make (${nb} batch${nb === 1 ? '' : 'es'})`);
