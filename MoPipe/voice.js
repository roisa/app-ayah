/* Mo Pipe spoken praise, in the shared Baby Mo voice (../mo-voice.js + ../voice/manifest.js, loaded before this file).
   MoSay(text) speaks a line; MoSay.banner(word) speaks the praise word shown on the win banner.
   Only lines that already have a recorded clip are used, so the phone's robot voice is never heard:
   "Bismillah", "Alhamdulillah", "Masyaallah", "Masyaallah, well done", "Subhanallah", "Barakallahu fik".
   The Voice On/Off choice is remembered on the device (mopipe_voice) and shared by both games. */
(function(){
const KEY='mopipe_voice';let pref=true;try{pref=localStorage.getItem(KEY)!=='0'}catch(e){}
const TTS='speechSynthesis' in window;let voices=[];
function lv(){try{voices=speechSynthesis.getVoices()||[]}catch(e){}}
if(TTS){lv();try{speechSynthesis.addEventListener('voiceschanged',lv)}catch(e){}}
const HAS=t=>{try{const M=window.BM_VOICE||{};return ('en|'+String(t).toLowerCase().replace(/[!.]+$/,'')) in M}catch(e){return false}};
function say(text){if(!TTS||!pref||(window.MoPrayer&&MoPrayer.locked)||!HAS(text))return false;
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='en-US';const v=voices.find(v=>v.lang&&v.lang.toLowerCase().startsWith('en'));if(v)u.voice=v;u.rate=.95;u.pitch=1.2;speechSynthesis.speak(u);return true}catch(e){return false}}
const BAN={masyaallah:'Masyaallah',alhamdulillah:'Alhamdulillah',subhanallah:'Subhanallah',barakallah:'Barakallahu fik'};
say.banner=w=>say(BAN[String(w).toLowerCase().replace(/[^a-z]/g,'')]||'Masyaallah');
say.toggle=()=>{pref=!pref;try{localStorage.setItem(KEY,pref?'1':'0')}catch(e){}if(!pref){try{speechSynthesis.cancel()}catch(e){}}say.paint();return pref};
say.paint=()=>document.querySelectorAll('.voicebtn').forEach(b=>{b.textContent=pref?'🗣️ Voice: On':'🤫 Voice: Off';b.setAttribute('aria-pressed',pref)});
window.MoSay=say;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.voicebtn');if(b){e.preventDefault();say.toggle()}});
if(document.readyState!=='loading')say.paint();else document.addEventListener('DOMContentLoaded',say.paint);
})();
