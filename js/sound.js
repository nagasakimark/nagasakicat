// All sound is made in code: a small plucked tune that follows the cat, plus effects.
let ac,out,mute=false;
export const start=()=>{if(ac)return ac.resume();try{ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=mute?0:.55;out.connect(ac.destination)}catch{}};
export const setMute=m=>{mute=m;if(out)out.gain.value=m?0:.55};
const env=(t,a,d,v)=>{const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(out);return g};
const osc=(ty,f,t,d,g)=>{const o=ac.createOscillator();o.type=ty;o.frequency.setValueAtTime(f,t);o.connect(g);o.start(t);o.stop(t+d+.1);return o};
let nb;const noise=(t,d,v,f,q=1,ty='bandpass')=>{if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const s=ac.createBufferSource();s.buffer=nb;s.loop=true;const b=ac.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;s.connect(b);b.connect(env(t,.005,d,v));s.start(t,Math.random());s.stop(t+d+.1);return b};
export const pluck=(f,v=.12,dt=0)=>{if(!ac)return;const t=ac.currentTime+dt;osc('triangle',f,t,1.3,env(t,.004,1.2,v));osc('sine',f*2,t,.5,env(t,.003,.4,v*.4));osc('sine',f*3.01,t,.2,env(t,.002,.15,v*.18))};
let hk=null;export const hook=f=>hk=f;
export const sfx=(n)=>{hk&&hk(n);if(!ac)return;const t=ac.currentTime,r=Math.random();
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
  if(n=='bell')for(const[f,v]of[[1568,.16],[2093,.1],[3140,.05]])for(const d of[0,.22,.5])osc('sine',f,t+d,.7,env(t+d,.003,.6,v));
  if(n=='tram')for(const d of[0,.34])for(const[f,v]of[[880,.2],[1320,.1],[2210,.05]])osc('sine',f,t+d,1.1,env(t+d,.003,1,v));
  if(n=='gong'){for(const[f,v]of[[98,.5],[147,.28],[208,.2],[311,.12],[523,.06]])osc('sine',f*(1+r*.02),t,3.4,env(t,.01,3.2,v));noise(t,.5,.14,900,.7)}
  if(n=='key'){for(const d of[0,.09,.2])noise(t+d,.05,.2,3200,6);noise(t+.42,.12,.4,220,2)}
  if(n=='gate')for(let i=0;i<5;i++)noise(t+i*.11,.1,.12,300+i*60,5);
  if(n=='kick'){const o=osc('sine',210,t,.16,env(t,.003,.15,.5));o.frequency.exponentialRampToValueAtTime(90,t+.12)}
  if(n=='photo'){noise(t,.04,.4,3000,1);noise(t+.09,.05,.3,2000,1)}
  if(n=='water')for(let i=0;i<14;i++)noise(t+i*.08,.09,.1,1800+Math.random()*900,3);
  if(n=='kitten')for(const d of[0,.33,.6]){const g=env(t+d,.03,.22,.2),b=ac.createBiquadFilter();b.type='bandpass';b.Q.value=4;b.frequency.value=2000;b.connect(g);const o=ac.createOscillator(),k=.9+Math.random()*.3;o.type='sawtooth';o.frequency.setValueAtTime(820*k,t+d);o.frequency.linearRampToValueAtTime(1150*k,t+d+.08);o.frequency.linearRampToValueAtTime(760*k,t+d+.24);o.connect(b);o.start(t+d);o.stop(t+d+.3)}
  if(n=='cheer')for(let i=0;i<40;i++)noise(t+i*.045+Math.random()*.03,.03,.14,1300+Math.random()*900,1.4);
  if(n=='rail')for(let i=0;i<2;i++)noise(t+i*.13,.08,.12,170+i*40,3);
  if(n=='purr')for(let i=0;i<9;i++)noise(t+i*.085,.05,.16,95+(i%2)*25,2);
  if(n=='flap')for(let i=0;i<9;i++)noise(t+i*.055+Math.random()*.02,.035,.12,700+Math.random()*500,1.2);
  if(n=='gull')for(const d of[0,.26,.5]){const o=osc('triangle',1250,t+d,.2,env(t+d,.02,.18,.1));o.frequency.linearRampToValueAtTime(1650,t+d+.06);o.frequency.linearRampToValueAtTime(980,t+d+.2)}
  if(n=='quack')for(const d of[0,.2]){const g=env(t+d,.01,.12,.22),b=ac.createBiquadFilter();b.type='bandpass';b.Q.value=3;b.frequency.value=1100;b.connect(g);const o=ac.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(330,t+d);o.frequency.linearRampToValueAtTime(240,t+d+.13);o.connect(b);o.start(t+d);o.stop(t+d+.16)}
  if(n=='pop')for(const[d,f]of[[0,1900],[.32,1350]]){osc('sine',f,t+d,.09,env(t+d,.002,.07,.3));noise(t+d,.02,.25,3600,3)}
  if(n=='church')for(const[f,v]of[[392,.13],[784,.07],[1174,.05],[1568,.02]])osc('sine',f,t,3,env(t,.006,2.8,v));
  if(n=='boat')for(let i=0;i<26;i++)noise(t+i*.17,.07,.16,150+(i%2)*50,2)};
// Tune: a wandering five-note scale. mood 0 = strolling, 1 = up to something, 2 = chase!
const SC=[293.7,329.6,370,440,493.9,587.3,659.3,740,880];let nx=0,ix=3,n=0;
export const music=(mood)=>{if(!ac||mute)return;const t=ac.currentTime;if(nx<t-.5)nx=t+.2;while(nx<t+.12){const d=nx-t,beat=[.46,.3,.165][mood];n++;
  if(n%4==1)pluck([146.8,110,123.5,98][(n>>4)%4],.10,d);if(mood==2&&n%2)pluck(293.7*(n%4==3?1.5:1),.05,d);
  if(Math.random()<[.42,.55,.85][mood]){ix=Math.max(0,Math.min(8,ix+[-2,-1,-1,1,1,2][Math.random()*6|0]));pluck(SC[ix],.065+.02*(n%4==1),d)}nx+=beat*(mood==0&&n%4==0?1.5:1)}};
