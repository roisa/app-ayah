/* Mo Pipe background music: a soft looping tune made in the browser (Web Audio), no audio files.
   MoMusic.start(audioContext,'twist'|'hose') after a tap; MoMusic.toggle(); MoMusic.on (the saved choice).
   It goes quiet while the tab is hidden and during the prayer pause (MoPrayer.locked). */
(function(){
const KEY='mopipe_music';let pref=true;try{pref=localStorage.getItem(KEY)!=='0'}catch(e){}
const N=null,TUNES={
 twist:{bpm:96,vol:.085,
  lead:[72,N,76,79, 81,N,79,76, 74,N,76,79, 76,N,72,N, 69,N,72,76, 79,N,76,72, 74,76,74,72, 69,N,67,N,
        76,N,79,81, 84,N,81,79, 76,N,79,76, 74,N,72,N, 69,72,74,76, 79,N,81,79, 76,N,74,N, 72,N,N,N],
  bass:[48,45,41,43, 45,41,43,48]},
 hose:{bpm:118,vol:.075,
  lead:[67,71,74,N, 76,74,71,N, 67,71,74,76, 79,N,76,N, 74,76,74,71, 69,N,71,N, 74,71,69,67, 69,N,67,N,
        79,N,76,74, 76,N,79,N, 83,N,79,76, 74,N,71,N, 72,76,79,76, 74,71,74,N, 69,71,74,71, 67,N,N,N],
  bass:[43,40,48,50, 48,43,45,50]}};
let ac=null,out=null,timer=null,tune=null,step=0,next=0,live=false;
const hz=m=>440*Math.pow(2,(m-69)/12);
function note(f,t,d,type,v){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.03)}
function tick(t){try{const b=ac.sampleRate*.03|0,buf=ac.createBuffer(1,b,ac.sampleRate),d=buf.getChannelData(0);for(let i=0;i<b;i++)d[i]=(Math.random()*2-1)*(1-i/b);
  const s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();f.type='highpass';f.frequency.value=6000;g.gain.value=.12;s.buffer=buf;s.connect(f);f.connect(g);g.connect(out);s.start(t)}catch(e){}}
function want(){return pref&&!document.hidden&&!(window.MoPrayer&&MoPrayer.locked)&&ac&&ac.state==='running'}
function pump(){if(!ac||!tune)return;const w=want(),now=ac.currentTime;
  if(w!==live){live=w;out.gain.cancelScheduledValues(now);out.gain.setValueAtTime(Math.max(.0001,out.gain.value),now);out.gain.exponentialRampToValueAtTime(w?tune.vol:.0001,now+(w?.8:.25));if(w)next=now+.08}
  if(!w){if(pref&&!document.hidden&&ac.state!=='running'){try{ac.resume()}catch(e){}}return}
  const sp=30/tune.bpm;if(next<now)next=now+.05;
  while(next<now+.35){const i=step%tune.lead.length,m=tune.lead[i];
    if(m!=null){note(hz(m),next,sp*2.4,'triangle',.5);note(hz(m)*2,next,sp*1.2,'sine',.12)}
    if(i%4===0){const bm=tune.bass[(i/8|0)%tune.bass.length]+(i%8?7:0);note(hz(bm),next,sp*3.4,'sine',.55)}
    if(i%2===1)tick(next);
    step++;next+=sp}}
const API={get on(){return pref},
  start(ctx,name){if(!ctx)return;ac=ctx;tune=TUNES[name]||TUNES.twist;if(!out){out=ac.createGain();out.gain.value=.0001;out.connect(ac.destination)}step=0;next=ac.currentTime+.1;if(!timer)timer=setInterval(pump,90);API.paint()},
  toggle(){pref=!pref;try{localStorage.setItem(KEY,pref?'1':'0')}catch(e){}API.paint();pump();return pref},
  paint(){document.querySelectorAll('.musbtn').forEach(b=>{b.textContent=(pref?'🎵 Music: On':'🔇 Music: Off');b.setAttribute('aria-pressed',pref)})}};
window.MoMusic=API;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.musbtn');if(b){e.preventDefault();API.toggle()}});
if(document.readyState!=='loading')API.paint();else document.addEventListener('DOMContentLoaded',API.paint);
})();
