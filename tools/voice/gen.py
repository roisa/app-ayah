#!/usr/bin/env python3
"""Mo Games voice: make the clips listed in tools/voice/missing.json with Google Cloud Text-to-Speech, Chirp3-HD
Algenib (the Baby Mo / Island Craft voice), then rebuild voice/manifest.js (node tools/voice/build.js).
  python3 tools/voice/gen.py 1        # batch 1 only (about 150 clips)
  python3 tools/voice/gen.py all      # every missing clip
Existing files in voice/ are never remade. Each clip is trimmed and loudness-matched with ffmpeg when available.
Auth: Google Cloud Shell (signed-in gcloud), or GOOGLE_TTS_API_KEY."""
import base64, json, os, shutil, subprocess, sys, tempfile, time, urllib.request, urllib.error
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); VOICE = os.path.join(ROOT, "voice")
LANG = {"en": "en-US", "id": "id-ID", "ar": "ar-XA"}
KEY = os.environ.get("GOOGLE_TTS_API_KEY", "").strip()
def gcloud(*a):
    try: return subprocess.run(["gcloud", *a], capture_output=True, text=True, timeout=60).stdout.strip()
    except Exception: return ""
TOKEN = "" if KEY else gcloud("auth", "print-access-token")
PROJECT = os.environ.get("GOOGLE_CLOUD_PROJECT", "") or os.environ.get("DEVSHELL_PROJECT_ID", "") or (gcloud("config", "get-value", "project") if TOKEN else "")

def synth(text, lang):
    url = "https://texttospeech.googleapis.com/v1/text:synthesize"; h = {"Content-Type": "application/json"}
    if KEY: url += "?key=" + KEY
    elif TOKEN:
        h["Authorization"] = "Bearer " + TOKEN
        if PROJECT: h["x-goog-user-project"] = PROJECT
    else: raise SystemExit("No Google sign-in: run this in Google Cloud Shell, or set GOOGLE_TTS_API_KEY.")
    body = {"input": {"text": text}, "voice": {"languageCode": LANG[lang], "name": LANG[lang] + "-Chirp3-HD-Algenib"},
            "audioConfig": {"audioEncoding": "MP3", "sampleRateHertz": 24000}}
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers=h)
    for attempt in range(5):
        try: return base64.b64decode(json.load(urllib.request.urlopen(req, timeout=40))["audioContent"])
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="replace")[:300]
            if e.code in (403, 429, 500, 503) and attempt < 4: time.sleep(15 if e.code == 403 else 2 ** attempt); continue
            raise SystemExit(f"HTTP {e.code}: {msg}")

def polish(mp3):
    """trim the silence at both ends and match loudness (about -19 LUFS, like the Baby Mo clips)"""
    if not shutil.which("ffmpeg"): return mp3
    d = tempfile.mkdtemp(); a, b = os.path.join(d, "a.mp3"), os.path.join(d, "b.mp3"); open(a, "wb").write(mp3)
    trim = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06,areverse"
    try:
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", a, "-af", f"aresample=48000,{trim},loudnorm=I=-19:TP=-1.5:LRA=11,aresample=24000,apad=pad_dur=0.12",
                        "-ac", "1", "-ar", "24000", "-codec:a", "libmp3lame", "-b:a", "64k", b], check=True)
        out = open(b, "rb").read()
        return out if len(out) > 1500 else mp3
    except Exception: return mp3
    finally: shutil.rmtree(d, ignore_errors=True)

def main():
    which = sys.argv[1] if len(sys.argv) > 1 else "1"
    items = json.load(open(os.path.join(HERE, "missing.json"), encoding="utf-8"))
    if which != "all": items = [x for x in items if str(x.get("batch")) == which]
    os.makedirs(VOICE, exist_ok=True); made = skip = 0
    for x in items:
        f = os.path.join(VOICE, x["id"] + ".mp3")
        if os.path.exists(f): skip += 1; continue
        open(f, "wb").write(polish(synth(x["text"], x["lang"]))); made += 1
        print(f"clip {made:4d} {x['lang']} {x['text'][:70]}", flush=True)
    print(f"done: {made} made, {skip} already there")
    subprocess.run(["node", os.path.join(HERE, "build.js")], check=False)

if __name__ == "__main__": main()
