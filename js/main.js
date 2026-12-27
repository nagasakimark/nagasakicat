// Start here: loads the places, runs the tram, and tells the ending.
import * as THREE from 'three';
import {V,rnd,clamp,lerp,damp,angDiff} from './kit.js';
import {makeCat} from './actors.js';
import {E,S,cat,item,items,hold,drop,puff,hearts,complete,isLast,setArea,save,wipe,cap,after,wait,turnTo,yawTo,go,spot,step,frame,drawList,toHome} from './engine.js';
import {areas} from './story.js';
import {tram,lantern,lanternString} from './props.js';
import {buildRide,RZ} from './ride.js';
import {inR,ground,reach} from './world.js';
import {initLife,life,prep} from './life.js';
const $=s=>document.querySelector(s),K=E.K,done=E.done,B=[],scene=E.scene;
const build=i=>{if(B[i])return B[i];const o=B[i]=areas[i].build();for(const n of o.npcs)n.area=i;if(done.has(areas[i].last.id)){areas[i].open?.();areas[i].skip?.();areas[i].lunchOff?.()}return o};

// ------------------------------------------------------------------ only the places near the cat are drawn
let riding=false,ride=null;
const vis=()=>{const w=K.x<20,z=K.z,on=[0,w&&z>-21,w&&z<-.8,!w&&z>-57,!w&&z<-29];for(let i=1;i<5;i++)if(B[i]){const v=!riding&&!!on[i];if(B[i].h.group.visible!==v)B[i].h.group.visible=v;for(const n of B[i].npcs){const s=E.partying?!riding:v&&!n.gone;if(n.on!==s)n.show(s)}}};
E.onStep.push(()=>{vis();
  if(E.playing&&!K.ride){if(E.area==1&&done.has('gate1')&&K.z<-9.7){setArea(2,areas[2].name,areas[2].ja,areas[2].tasks,areas[2].last)}
    if(E.area==3&&done.has('gate2')&&K.z<-44.9)setArea(4,areas[4].name,areas[4].ja,areas[4].tasks,areas[4].last)}});

// ------------------------------------------------------------------ the tram
const TR=tram();TR.visible=false;scene.add(TR);const tm=E.tram={here:false,open:false,rider:null,busy:false,at:0};
const script=g=>E.scripts.push(g);const sec=function*(t,f){for(let s=0;s<t;s+=E.DT){f&&f(s/t,s);yield}f&&f(1,t)};
const smooth=u=>u*u*(3-2*u);let railT=0;const rail=v=>{railT-=E.DT*v;if(railT<0){railT=4.2;S.sfx('rail')}};
tm.come=a=>{if(tm.busy)return;tm.busy=true;tm.at=a;const s=areas[a].stop;script((function*(){TR.visible=true;TR.position.set(s.x-27,0,s.z);TR.rotation.y=0;S.sfx('tram');yield*sec(4.4,u=>{const x=s.x-27*(1-u)*(1-u);rail((s.x-x)*.8);TR.position.x=x});tm.here=true;S.sfx('tram')})())};
E.onStep.push(dt=>{TR.userData.step(dt,tm.here&&tm.open);TR.position.y=riding?Math.sin(E.T*9)*.012:0;if(K.ride?.on){K.x=TR.position.x+2.5;K.z=TR.position.z-.55;K.y=.86+TR.position.y;K.yaw=.2}
  if(E.free&&!K.ride&&!tm.busy)for(const a of[2,3,4]){const s=areas[a].stop;if(Math.abs(K.x-s.x)<4.6&&Math.abs(K.z-s.z-1.9)<.9&&B[a]){tm.open=true;tm.come(a);cap('The tram is coming!')}}});
const canGo=()=>tm.here&&tm.open&&!tm.departing&&!K.ride,door={w:'Get on',r:2.3,ar:.8,t:.3,at:.1,pri:1,when:canGo,do(){script(rideOn())}};for(const s of[door,{...door,need:canGo}]){Object.defineProperty(s,'x',{get:()=>areas[tm.at]?.stop.x+.1||1e4});Object.defineProperty(s,'z',{get:()=>areas[tm.at]?.stop.z+1.1||1e4});E.spots.push(s)}
const fade=on=>{$('#fade').classList.toggle('on',on)};
const hop=function*(x,y,z,t=.5){const a=[K.x,K.y,K.z],w=Math.atan2(x-a[0],z-a[2]);yield*sec(t,u=>{K.x=lerp(a[0],x,u);K.z=lerp(a[2],z,u);K.y=lerp(a[1],y,u)+Math.sin(u*Math.PI)*.35;K.yaw+=angDiff(K.yaw,w)*.3})};
const NAMES={2:['Oura Tenshudo','大浦天主堂'],3:['Shinchi Chinatown','新地中華街'],4:['Megane-bashi','めがね橋']};
function* rideOn(){tm.departing=true;const from=tm.at,st=E.free?({2:3,3:4,4:2})[from]:from==2?3:2,to=st,home=!E.free&&from==4,s=areas[from].stop;E.hush=true;$('#ui').classList.add('film');K.sit=false;if(K.hold&&K.hold!=items.cas)drop(true);if(home&&K.hold!=items.cas)hold(items.cas);
  K.ride={mode:'air'};K.busy=0;yield*hop(s.x+.1,.56,s.z+.75,.45);yield*hop(s.x+2.5,.86,s.z-.55,.5);K.ride={mode:'sit',on:true};K.yaw=.2;tm.open=false;
  E.camAt=()=>({x:s.x+1,y:.7,z:s.z,d:18,p:.4});yield*sec(1.1);S.sfx('tram');tm.here=false;yield*sec(2.7,u=>{TR.position.x=s.x+13*u*u;rail(u*9)});fade(true);yield*sec(.45);
  // the city slides past the windows
  riding=E.riding=true;if(!ride)ride=buildRide(scene);ride.group.visible=true;vis();TR.position.set(0,0,RZ);const r=tm.rider;if(r){r.on=true;r.a.root.visible=true;r.fix={p:[-2.5,.42,RZ-.5],yaw:.25};r.run((function*(){while(1){yield*wait(r,3,'sitrest')}})());r.show(true)}
  K.x=2.5;K.z=RZ-.55;E.camAt=a=>({x:.5,y:1.25,z:RZ,d:a>1.5?16.5:21,p:.13,yaw:.2});E.snap();yield;for(let i=1;i<5;i++)if(i==to||(i==3||i==4)==(to>2)||home){build(i);yield;prep(i);yield}if(home){kittens();yield}
  fade(false);let d=0;const N=NAMES[to],L=home?['The sun is setting. Let’s go home.','Next stop, Oura Tenshudo.','つぎは、大浦天主堂。']:['I can see many shops!',`Next stop, ${N[0]}.`,`つぎは、${N[1]}。`],D0=E.dusk;let k=0;
  yield*sec(9.5,(u,t)=>{const v=10*Math.min(1,.45+t*.4);d+=v*E.DT;rail(v);ride.step(d);if(home)E.dusk=lerp(D0,1,smooth(u));if(t>[.8,3.8,6.6][k]){cap(L[k],2.8);if(k==1)S.sfx('tram');k++}});
  fade(true);yield*sec(.45);
  riding=E.riding=false;ride.group.visible=false;if(r){r.gone=true;r.show(false);tm.rider=null;r.fix=null}const e=areas[to].stop;TR.position.set(e.x-22,0,e.z);K.x=e.x-19.5;K.z=e.z;tm.at=to;E.camAt=()=>({x:e.x+.4,y:.4,z:e.z+1.2,d:21,p:.55});vis();E.snap();yield;fade(false);
  yield*sec(3.3,u=>{TR.position.x=e.x-22*(1-u)*(1-u);rail((1-u)*9)});tm.here=true;tm.open=true;S.sfx('tram');yield*sec(.9);K.ride={mode:'air'};yield*hop(e.x+.1,.56,e.z+.75,.45);yield*hop(e.px,.24,e.pz,.45);K.ride=null;K.y=.24;E.hush=false;$('#ui').classList.remove('film');E.camAt=null;
  if(!E.free){const n=home?5:3,A=areas[n];setArea(n,A.name,A.ja,A.tasks,A.last)}yield*sec(2.4);tm.open=false;yield*sec(.9);S.sfx('tram');tm.here=false;yield*sec(4,u=>{TR.position.x=e.x+26*u*u;rail(u*9)});TR.visible=false;tm.busy=false;tm.departing=false}

// ------------------------------------------------------------------ the kittens and the party
const S0=new THREE.Color(0x7396b8),S1=new THREE.Color(0x7f98cc);E.onStep.push(()=>{if(E.dusk>0&&B[1])B[1].h.seaM.material.color.lerpColors(S0,S1,E.dusk)});
let kit=null;function kittens(){if(kit)return;const h=build(1).h;kit=[{o:0xe39a4c,k:0xe8b06a,c:0xf6efe2},{o:0x5c5a5c,k:0x4a484a,c:0xefe9dd},{o:0xf3ece0,k:0x5a4a42,c:0xf6f1e8}].map((l,i)=>{const c=makeCat(l);c.root.scale.setScalar(.46);c.root.position.set(.35+[-.2,.16,.02][i],.26,-.28+[.08,.12,-.2][i]);c.root.rotation.y=[-.5,.5,.05][i];h.boat.add(c.root);return{c,m:0,t:rnd(3)}})}
E.onStep.push(dt=>{if(!kit||!B[1].h.group.visible)return;const d=Math.hypot(K.x-5.6,K.z-5.6);for(const k of kit){k.t-=dt;k.m-=dt;if(k.t<0){k.t=rnd(2.2,5);if(E.playing){k.m=.5;if(k==kit[0]&&(d<13||E.partying)){S.sfx('kitten');puff('lines',k.c.root.getWorldPosition(V(0,0,0)).add(V(0,.75,0)),{s:.45,d:.5})}}}k.c.look=d<8?V(K.x,K.y+.5,K.z):null;k.c.update(dt,{speed:0,turn:0,mode:E.partying&&!E.fed?'sit':E.fed&&E.T-E.fed>26?'sleep':'sit',vy:0,meow:k.m,hold:null,th:0})}});
E.specials.push(()=>E.area==5&&!E.partying&&K.hold==items.cas&&K.x>2.6&&K.x<8.8&&K.z>2.5&&K.x<20?{w:'Give',k:'do',fn(){E.partying=true;script(party())}}:null);
function* party(){const b=build(1),h=b.h,q=b.q,cas=items.cas;E.hush=true;K.sit=false;for(const i of[2,3,4])build(i);
  K.yaw=Math.atan2(5.2-K.x,5.8-K.z);K.busy=.5;K.mode='grab';yield*sec(.2);K.hold=null;h.boat.attach(cas.mesh);const p=cas.mesh.position.clone();cas.state='npc';yield*sec(.5,u=>{cas.mesh.position.lerpVectors(p,V(-.42,.13,-.12),u);cas.mesh.position.y+=Math.sin(u*Math.PI)*.4;cas.mesh.rotation.set(0,.3,0)});S.sfx('drop');cap('Here you are, kittens!',3.4);hearts(V(5.6,.3,5.9),6);S.sfx('kitten');complete('kittens');
  $('#ui').classList.add('film');E.camAt=a=>({x:5.0,y:.2,z:4.4,d:a>1.5?13:19,p:.62});K.ride={mode:'air'};yield*hop(4.35,-.80,5.95,.6);K.ride={mode:'sit'};const w0=K.yaw;yield*sec(2.4,u=>{K.yaw=lerp(w0,w0+angDiff(w0,1.3),Math.min(1,u*2))});
  const P={};for(const i of[1,2,3,4])for(const n of B[i].npcs)P[n.id]=n;
  const strings=new THREE.Group();h.group.add(strings);lanternString(strings,[-6.6,4.0,-3.9],[1.0,4.1,-3.9],8,[0xe8b93a,0xc9432f],.95);lanternString(strings,[1.0,4.1,-3.9],[9.4,4.0,-4.2],9,[0xe8b93a,0xc9432f],.95);strings.traverse(m=>{if(m.isMesh){m.material=new THREE.MeshBasicMaterial({vertexColors:true});m.castShadow=false}});
  const go2=(id,x,z,line,delay,pose,sit)=>{const n=P[id];if(!n)return;n.gone=false;n.fix=null;n.seat=0;n.chat=false;n.asleep=false;n.party=true;n.a.tool=null;n.a.look=null;if(n.carry){toHome(n.carry);n.carry=null;n.a.carry=false}n.old={q:n.q,x:n.post?.x,z:n.post?.z};if(n.area!=1){n.q=q;n.put(1.5+rnd(-.4,.4),-8.6-delay*.55,0,0)}n.run((function*(){n.lock=true;n.state='party';yield*wait(n,.2+(n.area==1?delay:0),'idle');yield*go(n,...reach(q,x,z),n.area==1?2:2.6);n.lock=true;yield*turnTo(n,5.4,6);lines.push([n,line]);n.a.look=V(5.6,.1,5.9);let i=0;while(1){yield*wait(n,rnd(2.4,4),pose[i++%pose.length])}})())};
  const lines=[];let next=0;const talk=()=>{if(lines.length&&E.T>next){const[n,l]=lines.shift();n.say(l,2.1);next=E.T+2.25;S.sfx('get')}};E.onStep.push(talk);
  go2('umi',2.0,2.5,'What? Three kittens!',.2,['cheer','clap']);go2('hana',.4,3.0,'They are so cute!',.8,['clap','wave']);
  yield*sec(3.4);E.camAt=a=>({x:4.2,y:.6,z:2.0,d:a>1.5?23:34,p:.52});
  go2('kato',5.5,3.9,'My castella... Oh! For the kittens!',.2,['clap','idle','clap']);go2('ken',7.7,3.1,'Kittens! I like cats!',1.4,['cheer','juggle0','cheer'].map(k=>k=='juggle0'?'clap':k));go2('emma',7.5,1.4,'What a nice picture!',2.4,['photo','clap']);go2('lin',3.7,1.6,'Are you hungry? I have hot buns!',3.4,['offer','cheer']);go2('aoi',5.1,1.8,'I have yellow lanterns!',4.4,['clap','cheer']);go2('sora',2.5,.9,'I want to paint this!',5.4,['paint','clap']);go2('oka',1.2,1.4,'Good evening, everyone.',6.6,['clap','idle']);go2('mori',8.8,2.4,'Ice cream for everyone!',7.4,['offer','clap']);go2('taku',6.4,2.3,'Let’s have a party!',8.4,['beat','cheer']);
  E.fed=E.T;for(let t=0,b=0,c=0;t<25;t+=E.DT){if(t>9&&(b-=E.DT)<0){b=.84;S.sfx(rnd()<.8?'drum':'cheer');puff('note',V(rnd(0,9),3,rnd(0,2)),{s:.4,d:1.2,v:V(0,.7,0),c:0xffe9b0})}if((c-=E.DT)<0){c=1.1;hearts(V(5.6+rnd(-.4,.4),.1,5.9),1)}yield}
  end();while(!E.free)yield;$('#ui').classList.remove('film');K.ride=null;K.x=4.6;K.z=3.95;K.y=0;E.camAt=null;E.hush=false;E.partying=false;const cs=items.cas;cs.friendly=false;cs.state='home';cs.off=true;for(const i of[1,2,3,4])for(const n of B[i].npcs){n.q=n.old.q;n.lock=n.party=false;n.chat=n.id!='aoi';n.seat=0;n.fix=null;if(i>1)n.put(...reach(n.q,n.old.x,n.old.z),0);n.run(n.main())}}
function end(){$('#end').hidden=false;$('#learn').innerHTML=areas.flatMap(a=>a?[...a.tasks,a.last]:[]).map(t=>`<li><span lang="en">${t.en}</span><span lang="ja">${t.ja}</span></li>`).join('');mem.end=1;save();$('#keep').focus({preventScroll:true})}
$('#keep').onclick=()=>{$('#end').hidden=true;E.free=true;cap('でんしゃの えきに 行くと、でんしゃに のれるよ。',5)};$('#again').onclick=()=>{wipe();location.reload()};

// ------------------------------------------------------------------ start or carry on
const mem=E.mem;let at=mem.z||1;for(const d of mem.d||[])done.add(d);if(mem.end||at==5&&done.has('kittens')){at=1;done.clear();delete mem.end}
const A0=areas[at];if(at<5&&done.has(A0.last.id))at++;
function place(){const A=areas[at];if(at<=2||at==5){build(1);build(2)}if(at>=3){build(3);build(4)}if(at==5)for(const n of B[4].npcs)n.gone=true;
  [K.x,K.z,K.yaw]=A.start;K.y=ground(K.x,K.z,2)[0];if(at==5){E.dusk=1;kittens();hold(items.cas);items.cas.friendly=items.cas.keep=true}
  E.camAt=a=>({x:K.x+(a>1.2?1.9:.2),y:K.y,z:K.z-(a>1.2?1.35:2.2),d:15.2,p:at==1?.7:.6});K.sit=true;K.sitT=0;if(at!=1&&at!=5)K.sit=true;vis();step(.001);E.snap()}
function play(){const A=areas[at];E.playing=true;E.camAt=null;$('#title').hidden=true;$('#ui').hidden=false;S.start();K.want=null;K.sit=false;setArea(at,A.name,A.ja,A.tasks,A.last);cap(E.small()?'画面を ドラッグして あるこう。':'じめんを タッチして あるこう。',5);after(9,()=>{if(E.area==1)cap('あ を おすと 日本語。もう一回で ヒント。',5)});for(const n of E.npcs)n.sayT=.01}
$('#start').onclick=()=>{if(canFs&&!app&&phone()&&!fsOn())goFull();play()};$('#over').onclick=()=>{wipe();location.reload()};
$('#mute').onclick=e=>{const b=e.currentTarget,m=b.getAttribute('aria-pressed')!='true';b.setAttribute('aria-pressed',m);S.setMute(m)};
E.fold=f=>{$('#card').classList.toggle('fold',f);$('#fold').setAttribute('aria-expanded',!f)};$('#fold').onclick=()=>E.fold(!$('#card').classList.contains('fold'));if(E.small())E.fold(true);
// full screen: a button everywhere, and by itself when a phone presses Play. iPhones can only do it from the Home Screen.
const de=document.documentElement,fsOn=()=>document.fullscreenElement||document.webkitFullscreenElement,ask=de.requestFullscreen||de.webkitRequestFullscreen,app=navigator.standalone||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches,canFs=ask&&(document.fullscreenEnabled??document.webkitFullscreenEnabled),iPhone=/iPhone|iPod/.test(navigator.userAgent);
const goFull=()=>{try{Promise.resolve(ask.call(de,{navigationUI:'hide'})).catch(()=>{})}catch{}},phone=()=>matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600;
$('#full').hidden=!!app||!(canFs||iPhone);$('#full').onclick=()=>{if(!canFs)return cap('Safariの「共有」→「ホーム画面に追加」で、全画面で あそべるよ。',7);if(fsOn())(document.exitFullscreen||document.webkitExitFullscreen).call(document);else goFull()};
for(const n of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,()=>{const f=!!fsOn();$('#full').setAttribute('aria-pressed',f);$('#full').setAttribute('aria-label',f?'Leave full screen':'Full screen')});
const test=location.hash.startsWith('#test');if(test&&/^#test[1-5]$/.test(location.hash)){at=+location.hash[5];done.clear();for(let i=1;i<at;i++)for(const t of[...areas[i].tasks,areas[i].last])done.add(t.id)}
setTimeout(()=>{place();initLife(B);step(.001);$('#load').hidden=true;$('#start').hidden=false;if(done.size){$('#start').textContent='Continue';$('#over').hidden=false}if(test)Object.assign(window,{E,K,B,areas,items,life,step,play,TR,render:()=>E.R.render(scene,E.cam),V,ground});else requestAnimationFrame(frame);window.ready=1},30);
