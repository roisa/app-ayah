#!/usr/bin/env bash
# Mo Games voice, in Google Cloud Shell (https://shell.cloud.google.com), from the app-ayah folder:
#   bash tools/voice/cloudshell.sh 1      -> make batch 1 of the missing clips (see tools/voice/missing.json)
#   bash tools/voice/cloudshell.sh all    -> every missing clip
# Voice: Google Chirp3-HD Algenib, the Baby Mo / Island Craft voice. Pushes a mo-voice-… branch with the new clips
# (only the mp3 files, so several batch branches never clash): tell Claude its name.
set -euo pipefail
cd "$(dirname "$0")/../.."
WHICH="${1:-1}"
echo "▶ Project: $(gcloud config get-value project 2>/dev/null)"
gcloud services enable texttospeech.googleapis.com >/dev/null
command -v ffmpeg >/dev/null || { echo "▶ Installing ffmpeg (to trim the clips)…"; sudo apt-get -qq update >/dev/null 2>&1; sudo apt-get -qq install -y ffmpeg >/dev/null 2>&1 || echo "  (no ffmpeg: clips stay untrimmed)"; }
git fetch -q origin && git checkout -q "${BASE:-claude/gifted-planck-szcayq}" && git pull -q
python3 tools/voice/gen.py "$WHICH"
LOGIN="$(gh api user -q .login 2>/dev/null || echo mogames)"; UID_="$(gh api user -q .id 2>/dev/null || echo 0)"
BR="mo-voice-$WHICH-$(date +%Y%m%d-%H%M)"; git checkout -q -b "$BR"
git -c user.name="$LOGIN" -c user.email="${UID_}+${LOGIN}@users.noreply.github.com" add voice/*.mp3
git -c user.name="$LOGIN" -c user.email="${UID_}+${LOGIN}@users.noreply.github.com" commit -q -m "Mo Games voice: batch $WHICH (Chirp3-HD Algenib)"
git push -q -u origin "$BR"
echo ""; echo "✅ Done — pushed branch: $BR"; echo "   Tell Claude: \"pushed $BR\""
