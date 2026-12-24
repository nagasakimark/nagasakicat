// All sound is made in code: a small plucked tune that follows the cat, plus effects.
let ac,out,mute=false;
export const start=()=>{if(ac)return ac.resume();try{ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=mute?0:.55;out.connect(ac.destination)}catch{}};
export const setMute=m=>{mute=m;if(out)out.gain.value=m?0:.55};
const env=(t,a,d,v)=>{const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(out);return g};
const osc=(ty,f,t,d,g)=>{const o=ac.createOscillator();o.type=ty;o.frequency.setValueAtTime(f,t);o.connect(g);o.start(t);o.stop(t+d+.1);return o};
let nb;const noise=(t,d,v,f,q=1,ty='bandpass')=>{if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const s=ac.createBufferSource();s.buffer=nb;s.loop=true;const b=ac.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;s.connect(b);b.connect(env(t,.005,d,v));s.start(t,Math.random());s.stop(t+d+.1);return b};
export const pluck=(f,v=.12,dt=0)=>{if(!ac)return;const t=ac.currentTime+dt;osc('triangle',f,t,1.3,env(t,.004,1.2,v));osc('sine',f*2,t,.5,env(t,.003,.4,v*.4));osc('sine',f*3.01,t,.2,env(t,.002,.15,v*.18))};
export const sfx=(n)=>{if(!ac)return;const t=ac.currentTime,r=Math.random();
  if(n=='meow'){const g=env(t,.05,.5,.5),a=ac.createBiquadFilter(),b=ac.createBiquadFilter();a.type=b.type='bandpass';a.Q.value=4;b.Q.value=6;a.frequency.setValueAtTime(900,t);a.frequency.linearRampToValueAtTime(1500,t+.18);a.frequency.linearRampToValueAtTime(750,t+.55);b.frequency.setValueAtTime(2300,t);b.frequency.linearRampToValueAtTime(2800,t+.2);b.frequency.linearRampToValueAtTime(1500,t+.55);a.connect(g);b.connect(g);const o=ac.createOscillator(),k=.92+r*.2;o.type='sawtooth';o.frequency.setValueAtTime(480*k,t);o.frequency.linearRampToValueAtTime(760*k,t+.16);o.frequency.linearRampToValueAtTime(430*k,t+.55);o.connect(a);o.connect(b);o.start(t);o.stop(t+.62)}
  if(n=='step')noise(t,.035,.035,500+r*400,2);
  if(n=='jump'){const o=osc('sine',260,t,.16,env(t,.01,.15,.1));o.frequency.linearRampToValueAtTime(520,t+.15)}
  if(n=='get'){pluck(660,.12);pluck(880,.1,.07)}
  if(n=='drop')noise(t,.08,.2,240,1.5);
  if(n=='drum'){const o=osc('sine',130,t,.6,env(t,.004,.6,.9));o.frequency.exponentialRampToValueAtTime(62,t+.25);noise(t,.07,.3,420)}
  if(n=='splash'){noise(t,.7,.5,1400,.6);noise(t+.12,.6,.3,700,.6)}
  if(n=='lap')noise(t,.05,.12,1700,4);
  if(n=='shake')for(let i=0;i<7;i++)noise(t+i*.09,.05,.12,900,1.5);
  if(n=='oh'){const o=osc('triangle',330,t,.3,env(t,.01,.28,.16));o.frequency.linearRampToValueAtTime(560,t+.1);o.frequency.linearRampToValueAtTime(300,t+.3)}
  if(n=='task')[523,659,784,1047].forEach((f,i)=>pluck(f,.17,i*.085));
  if(n=='bad'){pluck(311,.12);pluck(277,.12,.12)}
  if(n=='boat')for(let i=0;i<26;i++)noise(t+i*.17,.07,.16,150+(i%2)*50,2)};
// Tune: a wandering five-note scale. mood 0 = strolling, 1 = up to something, 2 = chase!
const SC=[293.7,329.6,370,440,493.9,587.3,659.3,740,880];let nx=0,ix=3,n=0;
export const music=(mood)=>{if(!ac||mute)return;const t=ac.currentTime;if(nx<t-.5)nx=t+.2;while(nx<t+.12){const d=nx-t,beat=[.46,.3,.165][mood];n++;
  if(n%4==1)pluck([146.8,110,123.5,98][(n>>4)%4],.10,d);if(mood==2&&n%2)pluck(293.7*(n%4==3?1.5:1),.05,d);
  if(Math.random()<[.42,.55,.85][mood]){ix=Math.max(0,Math.min(8,ix+[-2,-1,-1,1,1,2][Math.random()*6|0]));pluck(SC[ix],.065+.02*(n%4==1),d)}nx+=beat*(mood==0&&n%4==0?1.5:1)}};
