// The engine: the cat, the people, the things they own, the camera and the buttons.
import * as THREE from 'three';
import {V,rnd,clamp,lerp,damp,angDiff,soft,flat,flat2,poly,Bag,ball,cyl,box,tube} from './kit.js';
import {makeCat} from './actors.js';
import {solids,solid,zones,zoneAt,base,ground,blocked,mkGrid,reach,path,inR,dirty} from './world.js';
import * as S from './sound.js';
const $=s=>document.querySelector(s),D=document;
export const E={T:0,DT:.016,items:{},npcs:[],spots:[],boxes:[],tables:[],cuts:[],tasks:[],last:null,done:new Set(),scripts:[],playing:false,dusk:0,camAt:null,onStep:[],onMeow:[],onPut:[],onDrop:[],hidden:false,lastShown:false};
const {items,npcs,spots,done}=E;

// ------------------------------------------------------------------ picture
const R=E.R=new THREE.WebGLRenderer({canvas:$('#c'),antialias:true,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=E.scene=new THREE.Scene(),cam=E.cam=new THREE.PerspectiveCamera(21,2,1,130),sky=new THREE.Color(0x8fb3cf);R.setClearColor(sky);
const hemi=new THREE.HemisphereLight(0xfffaf0,0xa9a6bb,2.28),sun=new THREE.DirectionalLight(0xffeccb,1.02);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-15,right:15,top:13,bottom:-13,near:1,far:60});sun.shadow.radius=5;sun.shadow.normalBias=.04;sun.shadow.bias=-.0006;scene.add(hemi,sun,sun.target);
let px=Math.min(devicePixelRatio||1,1.6);const cvs=$('#c'),sm=matchMedia('(max-width:720px),(max-height:500px)');E.small=()=>sm.matches;let W=1,H=1;function size(){W=cvs.clientWidth||innerWidth;H=cvs.clientHeight||innerHeight;R.setPixelRatio(px);R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}addEventListener('resize',size);new ResizeObserver(()=>{if(cvs.clientWidth!=W||cvs.clientHeight!=H)size()}).observe(cvs);size();
const CA=(a,b)=>[new THREE.Color(a),new THREE.Color(b)],HS=CA(0xfffaf0,0xffe2cf),HG=CA(0xa9a6bb,0xa793c4),SU=CA(0xffeccb,0xffa45e),SK=CA(0x8fb3cf,0xf2bd98);
function light(){const u=E.dusk;hemi.color.lerpColors(...HS,u);hemi.groundColor.lerpColors(...HG,u);hemi.intensity=lerp(2.28,1.98,u);sun.color.lerpColors(...SU,u);sun.intensity=lerp(1.02,1.35,u);sky.lerpColors(...SK,u);R.setClearColor(sky)}

// ------------------------------------------------------------------ little drawings in the air
const pic=(w,fn)=>{const c=D.createElement('canvas');c.width=c.height=w;const x=c.getContext('2d');x.strokeStyle=x.fillStyle='#fff';x.lineCap='round';x.lineJoin='round';fn(x);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
const PIC={lines:pic(128,x=>{x.lineWidth=6;for(const[a,b,c,d]of[[34,22,54,46],[64,8,65,40],[96,24,76,47]]){x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()}}),puff:pic(64,x=>{x.beginPath();x.arc(32,32,24,0,7);x.fill()}),z:pic(64,x=>{x.lineWidth=8;x.beginPath();x.moveTo(16,16);x.lineTo(48,16);x.lineTo(16,48);x.lineTo(48,48);x.stroke()}),
  note:pic(64,x=>{x.lineWidth=6;x.beginPath();x.ellipse(22,46,11,8,-.3,0,7);x.fill();x.beginPath();x.moveTo(32,44);x.lineTo(32,12);x.quadraticCurveTo(48,16,48,32);x.stroke()}),drop:pic(32,x=>{x.beginPath();x.arc(16,16,9,0,7);x.fill()}),heart:pic(64,x=>{x.beginPath();x.moveTo(32,54);x.bezierCurveTo(-8,26,14,2,32,20);x.bezierCurveTo(50,2,72,26,32,54);x.fill()}),
  star:pic(64,x=>{x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?8:28;x.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r)}x.fill()})};
const fx=[];
export function puff(k,p,o={}){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:PIC[k],color:o.c||0xffffff,transparent:true,depthWrite:false,depthTest:k=='puff'||k=='drop'}));m.position.copy(p);m.scale.setScalar(.001);scene.add(m);fx.push({m,t:0,d:o.d||.6,s:o.s||.5,v:o.v||V(0,0,0),g:o.g||0,a:o.a??1})}
function fxStep(dt){for(let i=fx.length;i--;){const f=fx[i];f.t+=dt;const u=f.t/f.d;if(u>=1){scene.remove(f.m);f.m.material.dispose();fx.splice(i,1);continue}f.v.y-=f.g*dt;f.m.position.addScaledVector(f.v,dt);f.m.scale.setScalar(f.s*(u<.18?u/.18:1));f.m.material.opacity=f.a*(u>.6?(1-u)/.4:1)}}
export const hearts=(p,n=3)=>{for(let i=0;i<n;i++)puff('heart',p.clone().add(V(rnd(-.3,.3),rnd(.2),0)),{s:.3,d:1.1,v:V(rnd(-.2,.2),rnd(.4,.8),0),c:0xf0a3a0})};
export const splashAt=(x,y,z,n=14)=>{S.sfx('splash');for(let i=0;i<n;i++)puff('drop',V(x,y+.1,z),{s:rnd(.1,.24),d:.8,g:9,v:V(rnd(-1.6,1.6),rnd(2.5,4.6),rnd(-1.6,1.6)),c:0xd7e6f2})};

// ------------------------------------------------------------------ the list
let mem={};try{mem=JSON.parse(localStorage.getItem('nagasakicat')||'{}')}catch{}
if(!mem||typeof mem!='object'||Array.isArray(mem)||!Number.isInteger(mem.z)||mem.z<1||mem.z>5||!Array.isArray(mem.d))mem={};
E.mem=mem;export const save=()=>{mem.z=E.area;mem.d=[...done];try{localStorage.setItem('nagasakicat',JSON.stringify(mem))}catch{}};
export const wipe=()=>{try{localStorage.removeItem('nagasakicat')}catch{}};
const shown=()=>E.lastShown&&E.last?[...E.tasks,E.last]:E.tasks;
export function drawList(){$('#tasks').innerHTML=shown().map(t=>`<li class="${done.has(t.id)?'done':''}" data-id="${t.id}"><div><p lang="en">${t.en}</p><p class="ja" lang="ja" hidden>${t.ja}</p><p class="hint" lang="ja" hidden>${t.hint||''}</p></div><button type="button" aria-label="Japanese and hint: ${t.en}">あ</button></li>`).join('');count();
  $('#tasks').querySelectorAll('button').forEach(b=>b.onclick=()=>{const d=b.parentNode,j=d.querySelector('.ja'),h=d.querySelector('.hint'),s=j.hidden?1:h.hidden&&h.textContent?2:0;j.hidden=!s;h.hidden=s<2;b.textContent=s==1&&h.textContent?'？':'あ';b.setAttribute('aria-pressed',!!s)})}
const count=()=>{const L=shown();$('#next').textContent=L.find(t=>!done.has(t.id))?.en||'';$('#next').hidden=!$('#next').textContent;$('#count').textContent=`${L.filter(t=>done.has(t.id)).length} / ${L.length}`};
export function complete(id){if(done.has(id)||!shown().some(t=>t.id==id))return false;done.add(id);const li=$(`#tasks li[data-id=${id}]`);if(li)li.classList.add('done','now');count();S.sfx('task');ping();save();
  if(!E.lastShown&&E.last&&E.tasks.every(t=>done.has(t.id)))after(2.6,()=>{E.lastShown=true;drawList();ping();S.sfx('get');E.fold(false);E.last.start?.()});return true}
const ping=()=>{const c=$('#card');c.classList.add('ping');setTimeout(()=>c.classList.remove('ping'),900)};
export const isLast=id=>E.lastShown&&E.last?.id==id&&!done.has(id);
export function setArea(i,name,ja,tasks,last){E.area=i;E.tasks=tasks;E.last=last;E.lastShown=tasks.every(t=>done.has(t.id));$('#where').innerHTML=`<b lang="en">${name}</b><span lang="ja">${ja}</span>`;drawList();save();const b=$('#place');b.innerHTML=`<b lang="en">${name}</b><span lang="ja">${ja}</span>`;b.classList.add('on');after(4,()=>b.classList.remove('on'));if(E.lastShown)last?.start?.()}
let capT=0;export const cap=(t,d=3.2)=>{$('#cap').textContent=t;$('#cap').classList.add('on');capT=d};
const timers=[];export const after=(t,fn)=>timers.push({t,fn});

// ------------------------------------------------------------------ things to carry
// owner: who wants it back. my: what the owner calls it.
export function item(id,en,mesh,x,y,z,ry,o={}){mesh.position.set(x,y,z);mesh.rotation.set(0,ry,o.rz||0,'YXZ');scene.add(mesh);return items[id]={id,en,my:en,mesh,home:{x,y,z,ry,rz:o.rz||0},state:'home',vy:0,lie:o.rz||0,lift:.07,reach:.8,...o}}
export const ipos=i=>i.mesh.getWorldPosition(V(0,0,0));
export function toHome(i){const h=i.home;i.state='home';i.vx=i.vz=i.vy=0;i.floor=null;if(h.head){h.bone.add(i.mesh);i.state='head';i.mesh.position.copy(h.p);i.mesh.rotation.set(...h.r)}else{scene.attach(i.mesh);i.mesh.position.set(h.x,h.y,h.z);i.mesh.rotation.set(0,h.ry,h.rz,'YXZ')}i.mesh.scale.setScalar(i.scale||1)}
export function give(n,i,y=1.27,z=.5){if(E.K.hold==i)E.K.hold=null;i.state='npc';n.carry=i;n.a.carry=true;n.a.root.add(i.mesh);i.mesh.position.set(0,y,z);i.mesh.rotation.set(0,1.57,0)}
export function letGo(n,fall=true){const i=n.carry;if(!i)return;n.carry=null;n.a.carry=false;scene.attach(i.mesh);i.mesh.rotation.set(0,i.mesh.rotation.y,i.lie);if(fall){i.state='ground';i.vy=.5;i.floor=null}return i}
export function hold(i){i.state='cat';i.floor=null;E.K.hold=i;cat.F.hold.add(i.mesh);const m=i.mesh;m.position.set(...(i.hp||[0,-.02,0]));m.rotation.set(...(i.hr||[0,Math.PI/2,0]));S.sfx('get')}
export function drop(quiet){const K=E.K,i=K.hold;if(!i)return;K.hold=null;scene.attach(i.mesh);i.state='ground';i.vy=0;i.floor=null;i.mesh.rotation.set(0,K.yaw+1.57,i.lie);if(!quiet)S.sfx('drop');for(const f of E.onDrop)f(i,i.mesh.position);return i}
function stepItems(dt){for(const i of Object.values(items)){const p=i.mesh.position;
    if(i.state=='ground'||i.state.startsWith('box')){if(i.roll){const e=.15,g0=ground(p.x,p.z,p.y)[0],gx=ground(p.x+e,p.z,p.y)[0]-ground(p.x-e,p.z,p.y)[0],gz=ground(p.x,p.z+e,p.y)[0]-ground(p.x,p.z-e,p.y)[0];if(p.y<g0+i.lift+.05){if(Math.abs(gx)<.2)i.vx-=gx/(2*e)*9*dt;if(Math.abs(gz)<.2)i.vz-=gz/(2*e)*9*dt}const fr=Math.exp(-.55*dt);i.vx*=fr;i.vz*=fr;const sp=Math.hypot(i.vx,i.vz);if(sp>7){i.vx*=7/sp;i.vz*=7/sp}if(sp<.12&&Math.abs(gz)<.02)i.vx=i.vz=0;
        const nx=p.x+i.vx*dt,nz=p.z+i.vz*dt;const B=i.rect;if(B&&(nx<B[0]||nx>B[1]))i.vx*=-.5;else if(!blocked(nx,p.z,p.y-.1,.1)&&ground(nx,p.z,p.y)[0]>p.y-1.3)p.x=nx;else i.vx*=-.5;if(B&&(nz<B[2]||nz>B[3]))i.vz*=-.5;else if(!blocked(p.x,nz,p.y-.1,.1)&&ground(p.x,nz,p.y)[0]>p.y-1.3)p.z=nz;else i.vz*=-.5;i.mesh.rotateOnWorldAxis(V(i.vz,0,-i.vx).normalize(),sp*dt/i.lift)}
      const f=i.floor??(Math.max(ground(p.x,p.z,p.y+.25)[0],-9)+i.lift);i.vy-=14*dt;p.y+=i.vy*dt;if(p.y<f){p.y=f;i.vy=i.vy<-1.5?-i.vy*(i.roll?.45:.25):0;const q=zoneAt(p.x,p.z);if(!i.roll&&q&&q.sea&&q.sea(p.x,p.z,f-i.lift)){i.state='sea';i.wy=q.wy;splashAt(p.x,q.wy,p.z,8);cap(`The ${i.en} is in the water!`)}}}
    else if(i.state=='sea'){p.y=i.wy+.05+Math.sin(E.T*2)*.03;if((i.lostT=(i.lostT||0)+dt)>5&&(!i.owner||!i.owner.on||i.keep||i.friendly))back(i)}
    if(i.state=='ground'&&(p.y<-7||!i.friendly&&!i.home.head&&zoneAt(p.x,p.z)!==zoneAt(i.home.x,i.home.z))){if((i.lostT=(i.lostT||0)+dt)>4)back(i)}else if(i.state!='sea')i.lostT=0}}
const back=i=>{i.lostT=0;if(i.friendly){i.mesh.position.set(.2,.6,2.2);i.state='ground';i.vy=0;i.floor=null;cap(`The ${i.en} is here!`);return}toHome(i)};

// ------------------------------------------------------------------ cat
export const cat=E.cat=makeCat();scene.add(cat.root);const cs=soft(0,0,1,1);scene.add(cs);
const K=E.K={x:-5,z:-.35,y:0,yaw:.75,vy:0,v:0,air:false,mode:'walk',busy:0,meow:0,hold:null,sit:false,sitT:0,turn:0,landT:0,stepT:0,stand:null,pushT:0,pvx:0,pvz:0,still:0};
export const near=(x,z,r)=>{const d=Math.hypot(x-K.x,z-K.z);return d<r&&(d<.55||Math.abs(angDiff(K.yaw,Math.atan2(x-K.x,z-K.z)))<1.6)?d:99};
export function scare(x,z){const a=Math.atan2(K.x-x,K.z-z);K.pvx=Math.sin(a)*3.6;K.pvz=Math.cos(a)*3.6;K.pushT=.42;K.vy=3.2;K.air=true;K.sit=false;K.busy=0;aft=null;K.mode='walk';puff('lines',V(K.x,K.y+1.1,K.z),{s:.7})}
function option(){if(K.busy>0||K.air||E.hidden||K.ride||E.hush)return null;const y=K.y;
  if(E.special){const s=E.special();if(s)return s}
  if(K.hold){for(const s of spots)if(s.need&&s.need(K.hold)&&(!s.when||s.when())&&near(s.x,s.z,s.r||1.4)<9)return{w:s.w,k:'spot',s};
    let b=null,q=9;for(const c of E.boxes){const d=Math.hypot(c.x-K.x,c.z-K.z),e=d+Math.abs(angDiff(K.yaw,Math.atan2(c.x-K.x,c.z-K.z)))*.35;if(d<(c.r||1.35)&&Math.abs((c.y||0)-y)<1.3&&e<q){q=e;b=c}}if(b)return{w:'Put in',k:'box',b};
    for(const t of E.tables)if(y<t.y-.4&&near(t.x,t.z,t.r||1.4)<9)return{w:'Put on',k:'table',t};return{w:'Put down',k:'drop'}}
  let best=null,m=9;const t=(d,o)=>{if(d<m){m=d;best=o}};
  for(const i of Object.values(items)){if(i.off)continue;if(i.state=='home'||i.state=='ground'||i.state.startsWith('box')){const p=i.mesh.position;if(i.roll){if(Math.abs(p.y-y)<.7)t(near(p.x,p.z,1.2),{w:'Push',k:'push',i})}else if(i.eat&&i.state=='ground'){if(Math.abs(p.y-y)<.6)t(near(p.x,p.z,1.2)-.2,{w:'Eat',k:'eat',i})}else if(Math.abs(p.y-y)<i.reach&&!(i.onlyLow&&y>.4&&Math.hypot(p.x-K.x,p.z-K.z)<.6))t(near(p.x,p.z,i.r||1.5),{w:'Get',k:'get',i})}
    else if(i.state=='head'&&i.canGet&&(i.near??i.canGet)()){const p=ipos(i);t(near(p.x,p.z,1.9)*.4+(i.canGet()?0:.5),{w:'Get',k:'hat',i})}}
  for(const s of spots)if(!s.need&&(!s.when||s.when())&&Math.abs((s.y||0)-y)<(s.dy||1.1))t(near(s.x,s.z,s.r||1.3)-(s.pri||0),{w:s.w,k:'spot',s});
  if(best)return best;return K.sit?{w:'Stand up',k:'up'}:{w:'Sit',k:'sit'}}
E.option=option;E.specials=[];E.special=()=>{for(const f of E.specials){const o=f();if(o)return o}return null};E.path=path;E.dirty=dirty;
let aft=null;export const act=(mode,t,fn,at)=>{K.mode=mode;K.busy=t;K.v=0;K.sit=false;aft={t:at??0,fn}};
export const face=(x,z,y=0,r=.72)=>{K.want=Math.atan2(x-K.x,z-K.z);K.aim={x,z,r};K.th=clamp(y-K.y,0,1.1)};
const guardOf=g=>{const n=typeof g=='function'?g():g;return n&&n.on&&!n.asleep&&!n.lock&&n.state=='post'?n:null};
function doAct(){const o=option();if(!o||!E.playing)return;S.start();K.still=0;
  if(o.k=='get'){const i=o.i,p=i.mesh.position;face(p.x,p.z,p.y);act('grab',.42,()=>{if(i.state=='npc')return;const g=guardOf(i.guard);if(g&&g.dist(K)<(i.gr||3)){g.run(nono(g,i));return}if(i.take&&i.take()===false)return;hold(i);cap(i.say||`I have the ${i.en}.`);const n=i.owner;if(n&&n.on&&!n.asleep&&!n.lock&&(n.sees(K,5.5)||n.dist(K)<2.7))n.run(chase(n,i))},.16)}
  if(o.k=='hat'){const i=o.i,p=ipos(i),n=i.owner;face(p.x,p.z,Math.min(p.y,K.y+.85),1.02);if(!i.canGet()){act('grab',.3,()=>{S.sfx('bad');i.no?.()},.2);return}act('grab',.4,()=>{if(!i.canGet())return i.no?.();hold(i);cap(i.say);if(i.task)complete(i.task);const a=K.yaw;K.aim=null;K.pvx=-Math.sin(a)*1.7;K.pvz=-Math.cos(a)*1.7;K.pushT=.2;i.got?.()},.18)}
  if(o.k=='box'){const b=o.b;face(b.x,b.z,(b.y||0)+.45,b.ar||.9);act('grab',.4,()=>{const i=K.hold;if(!i)return;K.hold=null;scene.attach(i.mesh);i.mesh.position.set(b.x+rnd(-.12,.12),(b.y||0)+.75,b.z+rnd(-.06,.06));i.mesh.rotation.set(0,rnd(6),i.lie,'YXZ');i.state='box:'+b.name;i.vy=0;i.floor=(b.y||0)+(b.floor??.09)+i.lift;S.sfx('drop');cap(`The ${i.en} is in the ${b.en}.`);for(const f of E.onPut)f(i,b)},.18)}
  if(o.k=='table'){const b=o.t;face(b.x,b.z,b.y,b.ar||1.0);act('grab',.4,()=>{const i=K.hold;if(!i)return;K.hold=null;scene.attach(i.mesh);i.mesh.position.set(b.px??b.x,b.y+.3,b.pz??b.z);i.mesh.rotation.set(0,rnd(6),i.lie,'YXZ');i.state='ground';i.vy=0;i.floor=b.y+i.lift;S.sfx('drop');cap(`The ${i.en} is on the ${b.en}.`);for(const f of E.onPut)f(i,b)},.18)}
  if(o.k=='drop')act('grab',.3,()=>drop(),.14);
  if(o.k=='push'){const i=o.i,p=i.mesh.position;face(p.x,p.z,.2,.6);const a=Math.atan2(p.x-K.x,p.z-K.z);act('grab',.34,()=>{i.state='ground';i.vx=Math.sin(a)*3.6;i.vz=Math.cos(a)*3.6;i.vy=1.4;S.sfx('kick');i.pushed?.()},.14)}
  if(o.k=='eat'){const i=o.i,p=i.mesh.position;face(p.x,p.z,0);act('drink',1.8,()=>{i.eaten()},1.6)}
  if(o.k=='spot'){const s=o.s,held=K.hold;face(s.fx??s.x,s.fz??s.z,s.h||0,s.ar||.8);const g=guardOf(s.guard);act(s.mode||'grab',s.t||.45,()=>{if(s.need&&(held!==K.hold||!s.need(held)))return;if(g&&g.dist(K)<(s.gr||3)&&g.state=='post'){g.run(nono(g,s));return}s.do()},g?.25:(s.at??.2))}
  if(o.k=='sit'){K.sit=true;K.sitT=0;S.sfx('step')}if(o.k=='up')K.sit=false;if(o.k=='do')o.fn()}
E.doAct=doAct;
function jump(){if(K.busy>0||K.air||E.hidden||K.ride||E.hush||!E.playing)return;K.vy=5.7;K.air=true;K.sit=false;K.still=0;S.sfx('jump')}
function meow(){if(K.meow>0||K.busy>0||K.ride||E.hush||E.hidden||!E.playing)return;S.start();if(K.hold){drop();cap('Oops!')}K.meow=.55;S.sfx('meow');puff('lines',cat.B.head.getWorldPosition(V(0,0,0)).add(V(0,.5,0)),{s:.75,d:.5});let used=false;for(const f of E.onMeow)used=f()||used;if(used)return;
  for(const n of npcs)if(n.on&&!n.asleep&&!n.lock&&n.state=='post'&&n.dist(K)<3&&n.cool<=0&&n.chat){n.cool=9;n.run(hello(n))}}
Object.assign(E,{jump,meow});

// ------------------------------------------------------------------ input
const keys=E.keys={};let ptr=null,goal=null;const ray=new THREE.Raycaster(),pl=new THREE.Plane(V(0,1,0),0);E.goto=(x,z)=>{goal={p:V(x,0,z),t:12}};
addEventListener('keydown',e=>{if(!E.playing)return;const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();if(e.repeat)return;keys[k]=1;if(k==' ')jump();if(k=='e'||k=='enter'&&D.activeElement===D.body)doAct();if(k=='m'||k=='q')meow()});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;ptr=null;joy.classList.remove('on')});
const cv=$('#c'),joy=$('#joy');for(const g of['gesturestart','dblclick'])D.addEventListener(g,e=>e.preventDefault());cv.addEventListener('pointerdown',e=>{if(!E.playing||E.hush||K.ride||ptr)return;S.start();D.activeElement?.blur?.();if(E.small())E.fold?.(true);ptr={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now()};cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(ptr&&ptr.id==e.pointerId){ptr.x=e.clientX;ptr.y=e.clientY;if(E.small()&&e.pointerType!='mouse'){const dx=ptr.x-ptr.x0,dy=ptr.y-ptr.y0,d=Math.hypot(dx,dy);if(d>14)ptr.joy=true;if(ptr.joy){const u=Math.min(1,46/(d||1));joy.style.transform=`translate(${ptr.x0}px,${ptr.y0}px)`;joy.firstElementChild.style.transform=`translate(${dx*u}px,${dy*u}px)`;joy.classList.add('on');ptr.jx=dx/(d||1);ptr.jy=dy/(d||1);ptr.jd=Math.min(1,d/46)}}}});
cv.addEventListener('pointerup',e=>{if(ptr&&ptr.id==e.pointerId){joy.classList.remove('on');goal=!ptr.joy&&performance.now()-ptr.t<260?{p:pick(ptr.x,ptr.y),t:4}:null;ptr=null}});const drop_=e=>{if(ptr&&ptr.id==e.pointerId){ptr=null;joy.classList.remove('on')}};cv.addEventListener('pointercancel',drop_);cv.addEventListener('lostpointercapture',drop_);cv.addEventListener('contextmenu',e=>e.preventDefault());
function pick(x,y){ray.setFromCamera(new THREE.Vector2(x/W*2-1,1-y/H*2),cam);const r=ray.ray,o=V(0,0,0);let h=K.y;for(let k=0;k<6;k++){pl.constant=-h;if(!r.intersectPlane(pl,o))return V(K.x,0,K.z);const g=ground(o.x,o.z,h+1.6)[0];if(g<-8)break;h=lerp(h,g,.6)}return o}
for(const[id,f]of[['#jump',jump],['#act',doAct],['#meow',meow]]){$(id).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();f()});$(id).addEventListener('click',e=>{if(e.detail==0)f()})}

const YAW=.36;
function stepCat(dt){let ix=0,iz=0,sp=0;const free=E.playing&&!E.hidden&&!K.ride&&!E.hush;
  if(free){const kx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),kz=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
    if(kx||kz){const L=Math.hypot(kx,kz),c=Math.cos(YAW),s=Math.sin(YAW);ix=(kx*c+kz*s)/L;iz=(-kx*s+kz*c)/L;sp=keys.shift?1.4:3.6;goal=null}
    else if(ptr?.joy){const c=Math.cos(YAW),s=Math.sin(YAW);ix=ptr.jx*c+ptr.jy*s;iz=-ptr.jx*s+ptr.jy*c;sp=ptr.jd<.55?1.4:3.8;goal=null}
    else{const p=ptr?pick(ptr.x,ptr.y):goal?.p;if(p){const dx=p.x-K.x,dz=p.z-K.z,d=Math.hypot(dx,dz);if(d>.22){ix=dx/d;iz=dz/d;sp=clamp(d*1.5,.9,3.9)}else goal=null}if(goal&&(goal.t-=dt)<0)goal=null}}
  if(K.busy>0){K.busy-=dt;sp=0;if(aft){aft.t-=dt;if(aft.t<=0){const f=aft.fn;aft=null;f()}}if(K.aim){const dx=K.aim.x-K.x,dz=K.aim.z-K.z,d=Math.hypot(dx,dz);if(d>K.aim.r){const m=Math.min(3.2*dt,d-K.aim.r),x=K.x+dx/d*m,z=K.z+dz/d*m;if(!blocked(x,z,K.y)&&ground(x,z,K.y)[0]>K.y-.3){K.x=x;K.z=z}}}if(K.busy<=0){K.mode='walk';K.want=null;K.aim=null}}
  if(sp&&K.sit)K.sit=false;if(K.dragon)sp=Math.min(sp,2.9);K.still=sp||K.busy>0?0:K.still+dt;
  K.v=damp(K.v,sp,sp>K.v?9:14,dt);K.turn=0;const wy=sp?Math.atan2(ix,iz):K.want;if(wy!=null){const d=angDiff(K.yaw,wy),r=clamp(d*11,-10,10);K.yaw+=clamp(r*dt,-Math.abs(d),Math.abs(d));K.turn=r*.35;if(sp&&Math.abs(d)>1.2)K.v*=.9}
  let vx=Math.sin(K.yaw)*K.v,vz=Math.cos(K.yaw)*K.v;if(sp){vx=lerp(vx,ix*K.v,.5);vz=lerp(vz,iz*K.v,.5)}if(K.pushT>0){K.pushT-=dt;vx=K.pvx;vz=K.pvz}
  if(K.ride){return poseCat(dt,K.ride.mode||'sit')}
  const nx=K.x+vx*dt,nz=K.z+vz*dt,g0=ground(K.x,K.z,K.y)[0],edge=(x,z)=>!K.air&&K.pushT<=0&&ground(x,z,K.y)[0]<g0-1.15;
  if(!blocked(nx,K.z,K.y)&&!edge(nx,K.z))K.x=nx;if(!blocked(K.x,nz,K.y)&&!edge(K.x,nz))K.z=nz;
  if(blocked(K.x,K.z,K.y)&&!K.air){let b=1e9,q;for(let a=0;a<6.28;a+=.4)for(let r=.1;r<1.6;r+=.1){const x=K.x+Math.cos(a)*r,z=K.z+Math.sin(a)*r;if(r<b&&!blocked(x,z,K.y)&&ground(x,z,K.y)[0]>K.y-1.1){b=r;q=[x,z]}}if(q){K.x=damp(K.x,q[0],12,dt);K.z=damp(K.z,q[1],12,dt)}}
  const[g,o]=ground(K.x,K.z,K.y);K.stand=K.air?null:o;const q=zoneAt(K.x,K.z);
  if(K.air){K.vy-=15.5*dt;K.y+=K.vy*dt;if(K.vy<0&&K.y<=g){if(q?.sea?.(K.x,K.z,g)){splash(q);return}K.y=g;K.air=false;K.landT=.13;S.sfx('step');puff('puff',V(K.x,K.y+.06,K.z),{s:.3,d:.35,a:.3})}if(K.y<-7)splash(q||zones[0])}
  else if(g<K.y-.34){K.air=true;K.vy=0}else K.y=damp(K.y,g,18,dt);
  K.landT-=dt;K.meow-=dt;if(K.sit)K.sitT+=dt;
  const m=K.busy>0?K.mode:K.air?(K.pushT>0?'scared':'air'):K.landT>0&&K.v<1.2?'land':K.sit?(K.sitT>16&&!E.pet?'sleep':'sit'):'walk';if(m=='walk'&&K.v>.6){K.stepT-=dt*K.v;if(K.stepT<0){K.stepT=.42;S.sfx('step')}}
  poseCat(dt,m)}
function poseCat(dt,m){cat.look=null;let b=3.4;for(const n of npcs)if(n.on){const d=n.dist(K);if(d<b&&K.v<2){b=d;cat.look=n.a.B.head.getWorldPosition(V(0,0,0))}}
  const by=K.stand?.boat?E.bob||0:0;cat.root.visible=!E.hidden;cat.root.position.set(K.x,K.y+by,K.z);cat.root.rotation.y=K.yaw;cat.update(dt,{speed:K.air||K.ride?0:K.v,turn:K.turn,mode:m,vy:K.vy,meow:K.meow,hold:K.hold,th:K.th||0});
  const sg=K.ride?K.y:ground(K.x,K.z,K.y)[0];cs.position.set(K.x,sg+.02+by,K.z);const q=1.15-clamp(K.y-sg,0,1)*.5;cs.scale.set(q*.85,1,q*.85);cs.visible=!E.hidden&&sg>-2.6}
function splash(q){splashAt(K.x,q.wy??-1.2,K.z);if(K.hold){const i=K.hold;K.hold=null;scene.attach(i.mesh);i.state='sea';i.wy=q.wy;i.mesh.position.set(K.x,q.wy,K.z)}const p=q.out(K.x,K.z);K.x=p[0];K.z=p[1];K.y=p[2]||0;K.vy=0;K.air=false;K.v=0;goal=ptr=null;E.wet=E.T;act('shake',1.25,()=>{for(let i=0;i<12;i++)puff('drop',V(K.x,K.y+.6,K.z),{s:.12,d:.6,g:7,v:V(rnd(-2,2),rnd(1,3),rnd(-2,2)),c:0xd7e6f2})},.35);S.sfx('shake');cap('The water is cold!')}

// ------------------------------------------------------------------ people
export class Npc{constructor(id,name,a,q,x,z,yaw,o={}){Object.assign(this,{id,name,a,q,x,z,yaw,y:ground(x,z,30)[0],v:0,gen:null,carry:null,state:'',cool:0,seat:0,on:true,lock:false,asleep:false,chat:true,post:{x,z,yaw},L:{}},o);scene.add(a.root);this.sh=soft(x,z,1.2,1.2);scene.add(this.sh);this.tag=D.createElement('div');this.tag.className='say';$('#says').append(this.tag);this.sayT=0;npcs.push(this)}
  say(t,d=2.4){this.tag.textContent=t;this.sayT=d;this.tag.classList.add('on')}
  run(g){
    // A new routine can interrupt a retrieval before bringHome finishes.
    // Emma keeps her bag while she rides the tram.
    if(this.carry&&E.tram?.rider!==this){
      toHome(this.carry);this.carry=null;this.a.carry=false
    }
    this.gen=g;this.v=0;this.a.look=null;this.lock=false;this.asleep=false}
  show(v){this.on=v;this.a.root.visible=v;this.sh.visible=v;if(!v){this.tag.classList.remove('on');this.sayT=0}}
  head(){return this.a.B.head.getWorldPosition(V(0,0,0)).add(V(0,.55,0))}
  dist(p){return Math.hypot(p.x-this.x,p.z-this.z)}
  put(x,z,yaw,y){this.x=x;this.z=z;this.y=y??ground(x,z,30)[0];if(yaw!=null)this.yaw=yaw}
  sees(p,r=6){const d=this.dist(p);if(d>r||Math.abs((p.y||0)-this.y)>3)return false;return d<.9||Math.abs(angDiff(this.yaw,Math.atan2(p.x-this.x,p.z-this.z)))<1.15}}
const DT=()=>E.DT;
export function* wait(n,t,pose,each){if(pose)n.a.pose=pose;for(let s=0;s<t;s+=DT()){if(each&&each(s)===false)return;yield}}
export function* turnTo(n,x,z){const y=Math.atan2(x-n.x,z-n.z);for(let i=0;i<60&&Math.abs(angDiff(n.yaw,y))>.08;i++){n.yaw+=clamp(angDiff(n.yaw,y),-7*DT(),7*DT());yield}}
export function* yawTo(n,y){for(let i=0;i<50&&Math.abs(angDiff(n.yaw,y))>.04;i++){n.yaw+=clamp(angDiff(n.yaw,y),-7*DT(),7*DT());yield}n.yaw=y}
export function* toward(n,x,z,sp,stop=.06){let d,t=0;while((d=Math.hypot(x-n.x,z-n.z))>stop&&(t+=DT())<14){const y=Math.atan2(x-n.x,z-n.z),df=angDiff(n.yaw,y);n.yaw+=clamp(df,-8*DT(),8*DT());n.v=damp(n.v,sp*clamp(1.3-Math.abs(df),.15,1)*clamp(d*2.2,.35,1),8,DT());const st=Math.min(d,n.v*DT());n.x+=(x-n.x)/d*st;n.z+=(z-n.z)/d*st;yield}}
export function* rise(n,pose='idle'){if(!n.seat)return;const s=n.seat;n.seat=0;const z0=n.z,x0=n.x,dx=Math.sin(n.yaw)*s,dz=Math.cos(n.yaw)*s;yield*wait(n,.22,pose,t=>{const u=Math.min(1,t/.2);n.x=x0+dx*u;n.z=z0+dz*u});n.x=x0+dx;n.z=z0+dz}
export const spot=(n,x,z)=>reach(n.q,x,z);
export function* go(n,x,z,sp=1.35,end=true){yield*rise(n);n.a.pose='idle';const P=path(n.q,n.x,n.z,x,z);if(P)for(const p of P)yield*toward(n,p[0],p[1],sp,.16);if(end)yield*toward(n,x,z,sp);n.v=0}
export function* goPost(n,sp){const p=n.post;if(Math.hypot(n.x-p.x,n.z-p.z)>.12){const[x,z]=p.via||spot(n,p.x,p.z);yield*go(n,x,z,sp);yield*toward(n,p.x,p.z,1.1,.05);n.v=0}yield*yawTo(n,p.yaw);n.seat=p.seat||0}
export function* bringHome(n,i){if(i.home.head){n.a.carry=false;n.carry=null;n.a.pose='pat';toHome(i);S.sfx('get');yield*wait(n,1.1,'pat');return}const h=i.home,[x,z]=spot(n,h.x+(h.dx||0),h.z+(h.dz??-.6));yield*go(n,x,z,1.5);yield*turnTo(n,h.x,h.z);yield*wait(n,.5,h.y>n.y+.5?'offer':'bend');n.a.carry=false;n.carry=null;toHome(i);yield*wait(n,.35,'idle')}
export function* chase(n,i){n.state='chase';n.a.look=V(0,0,0);S.sfx('oh');n.say(n.L.stop?.(i)||`Hey! My ${i.my}!`);puff('lines',n.head(),{s:.8});yield*rise(n,'fright');yield*wait(n,.4,'fright');let t=0;
  while(t<9&&i.state=='cat'&&inR(n.q.rect,K.x,K.z,.5)){const P=n.dist(K)<1.6?[]:path(n.q,n.x,n.z,K.x,K.z)||[],tx=P.length?P[0][0]:K.x,tz=P.length?P[0][1]:K.z;let s=0;for(const _ of toward(n,tx,tz,n.fast||3.0,.3)){n.a.look=V(K.x,K.y+.5,K.z);t+=DT();s+=DT();if(n.dist(K)<.95&&K.y<n.y+1.2&&i.state=='cat'&&!K.ride){give(n,i);n.v=0;S.sfx('drop');n.say(`This is my ${i.my}!`);scare(n.x,n.z);n.a.look=null;yield*bringHome(n,i);return n.run(n.main())}if(s>.4||i.state!='cat')break;yield}if(!s){t+=DT();yield}}
  n.v=0;if(i.state=='ground')yield*recover(n,i);else if(i.state=='cat'){n.say('Come back, cat!');yield*wait(n,1.8,'fist')}else yield*wait(n,.4,'idle');n.a.look=null;n.run(n.main())}
export function* recover(n,i){n.state='look';n.say(n.L.where?.(i)||`Where is my ${i.my}?`,2.6);const pat=i.home.head;yield*rise(n,pat?'pat':'think');yield*wait(n,1.7,pat?'pat':'think');
  if(i.state=='sea'){n.say(`My ${i.my} is in the water!`);yield*wait(n,1.6,'wave');toHome(i);return}
  if(i.state=='cat'){if(n.sees(K,9)||n.dist(K)<3)return yield*chase(n,i);n.say('Hmm...');yield*wait(n,1.2,'think');if(i.state=='cat')return}
  const p=i.mesh.position;if(!inR(n.q.rect,p.x,p.z,.3)){toHome(i);return}const[x,z]=spot(n,p.x,p.z);yield*go(n,x,z,1.7);if(i.state!='ground'&&!i.state.startsWith('box'))return;yield*turnTo(n,p.x,p.z);yield*wait(n,.6,'bend');if(i.state!='ground'&&!i.state.startsWith('box'))return;n.say('Here it is!');give(n,i);S.sfx('get');yield*wait(n,.4,'idle');yield*bringHome(n,i)}
export const lost=n=>Object.values(items).find(i=>i.owner==n&&!i.off&&!i.keep&&!['home','head','npc'].includes(i.state));
export function* tidy(n){yield;const i=lost(n);if(i)yield*recover(n,i)}
export function* nono(n,o){n.state='nono';n.a.look=V(K.x,K.y+.5,K.z);S.sfx('oh');n.say(o?.no||'No, no!');yield*wait(n,.35,'shoo');if(n.dist(K)<3.4)scare(n.x,n.z);yield*wait(n,1.2,'shoo',()=>{n.a.look.set(K.x,K.y+.5,K.z)});yield*wait(n,.8,'cross');n.a.look=null;n.run(n.main())}
export function* hello(n){n.a.look=V(K.x,K.y+.4,K.z);const L=n.L.hi||['Hello, cat!','You are cute!','Good morning, cat!'];n.say(L[rnd(L.length)|0]);yield*wait(n,1.7,null,()=>{n.a.look.set(K.x,K.y+.4,K.z)});hearts(n.head(),1);n.a.look=null;n.run(n.main())}
export function* jumpy(n,line='Wow! What’s that?!'){n.state='fright';n.lock=true;n.say(line);S.sfx('oh');puff('lines',n.head(),{s:.9});yield*rise(n,'fright');yield*wait(n,1.5,'fright')}
export function* watch(n,x,z,t,line,pose='idle',ax,az){n.lock=true;n.state='look';if(line)n.say(line);const[gx,gz]=spot(n,x,z);yield*go(n,gx,gz,2.3);n.lock=true;yield*turnTo(n,ax,az);if(line)n.say(line);yield*wait(n,t,pose);n.lock=false}
function stepNpc(n,dt){if(!n.on){return}n.cool-=dt;if(E.playing&&!n.lock&&!E.hush){const h=K.hold;if(h&&h.owner==n&&n.state!='chase'&&n.state!='look'&&n.state!='nono'&&!h.friendly&&!n.asleep&&!K.ride&&n.sees(K,5.5))n.run(chase(n,h));else if(n.cool<=0&&n.state=='post'&&!n.asleep){const i=lost(n);if(i&&i.state=='ground'&&n.sees(i.mesh.position,5)){n.cool=4;n.run((function*(){yield*recover(n,i);n.run(n.main())})())}}}
  n.gen&&n.gen.next();const r=n.a.root;if(n.fix){r.position.set(...n.fix.p);r.rotation.y=n.fix.yaw;n.x=n.fix.p[0];n.z=n.fix.p[2];n.sh.visible=false}else{const g=ground(n.x,n.z,n.y+.3)[0];n.y=damp(n.y,Math.max(g,n.y-2),14,dt);r.position.set(n.x,n.y,n.z);r.rotation.y=n.yaw;n.sh.visible=true;n.sh.position.set(n.x,g+.014,n.z)}
  n.a.update(dt,n.fix?0:n.v);
  if(n.a.tool){const A=n.a.B.ahR.getWorldPosition(V(0,0,0)),sw=n.a.pose=='sweep'&&n.v<.1,B=sw?n.a.B.ahL.getWorldPosition(V(0,0,0)):A.clone().add(V(0,1,0)),d=B.sub(A).normalize();n.a.tool.quaternion.setFromUnitVectors(V(0,1,0),d);n.a.tool.position.copy(A).addScaledVector(d,sw?-.62:-.5)}
  if(n.sayT>0){n.sayT-=dt;if(n.sayT<=0)n.tag.classList.remove('on')}
  if(n.sayT>-.3)tagAt(n.tag,n.head(),n.sayT>0)}
export function tagAt(el,v,on){if(!on&&!el.classList.contains('on'))return;const p=v.clone().project(cam),far=p.z>1||Math.abs(p.x)>1.12||p.y>1.35||p.y<-1.25;el.classList.toggle('on',on&&!far&&E.playing);const w=el.offsetWidth/2+6,c=E.card,y=(1-p.y)/2*H,lo=c&&y<c.b+4?c.r+w:w;el.style.transform=`translate(${clamp((p.x+1)/2*W,Math.min(lo,W-w),W-w).toFixed(1)}px,${clamp((1-p.y)/2*H,(p.x+1)/2*W+w>W-140?104:46,H-8).toFixed(1)}px) translate(-50%,-100%)`}

// ------------------------------------------------------------------ camera
const cp=E.cp={x:-3,y:0,z:.4,d:27,p:.7,yaw:YAW};
function stepCam(dt,snap){const a=cam.aspect,k=snap?1e3:1;let d=clamp(a>1.6?20.6:20.6*Math.pow(1.6/a,.72),20.6,42),x,y,z,p=.7,yaw=YAW;
  if(E.camAt){const c=E.camAt(a);x=c.x;y=c.y;z=c.z;d=c.d*(a>1.6?1:Math.pow(1.6/a,.6));p=c.p??p;yaw=c.yaw??yaw}
  else{const q=zoneAt(K.x,K.z),c=q?.cam?.(K)||{};x=clamp(K.x+Math.sin(K.yaw)*K.v*.3,...(c.x||[-1e3,1e3]))+(c.ox||0)-(a>1.1?(W>900?1.0:.2):0);z=clamp(K.z,...(c.z||[-1e3,1e3]))-.5+(c.oz||0);y=ground(K.x,K.z,K.y)[0]+(c.oy||0);d*=c.d||1;p=c.p||p}
  cp.x=damp(cp.x,x,2.6*k,dt);cp.y=damp(cp.y,y,2.6*k,dt);cp.z=damp(cp.z,z,2.6*k,dt);cp.d=damp(cp.d,d,1.8*k,dt);cp.p=damp(cp.p,p,1.8*k,dt);cp.yaw=damp(cp.yaw,yaw,1.8*k,dt);const h=cp.y+.5;
  cam.position.set(cp.x+Math.sin(cp.yaw)*Math.cos(cp.p)*cp.d,h+Math.sin(cp.p)*cp.d,cp.z+Math.cos(cp.yaw)*Math.cos(cp.p)*cp.d);cam.lookAt(cp.x,h,cp.z);
  const s=.5,tx=Math.round(cp.x/s)*s,tz=Math.round(cp.z/s)*s;sun.target.position.set(tx,cp.y,tz);sun.position.set(tx+lerp(9,13,E.dusk),cp.y+lerp(16,9,E.dusk),tz+9)}
E.snap=()=>stepCam(1,true);
function stepCuts(dt){for(const c of E.cuts){const w=c.test(K)?0:1;c.o=damp(c.o??1,w,7,dt);if(Math.abs(c.o-w)<.02)c.o=w;c.mat.transparent=c.o<1;c.mat.opacity=c.o;c.mat.depthWrite=c.o>.5;c.group.visible=c.o>.02;if(c.labels!==false)c.group.traverse(m=>{if(m.isMesh&&m.material!==c.mat)m.visible=c.o>.5})}}

// ------------------------------------------------------------------ one tick of the world
let btn='',cn=0;
export function step(dt){if(--cn<0){cn=30;const c=$('#card'),r=c.getBoundingClientRect();E.card=W>560&&!c.parentNode.classList.contains('film')?{r:r.right,b:r.bottom}:null}E.DT=dt;E.T+=dt;for(let i=timers.length;i--;){const t=timers[i];if((t.t-=dt)<=0){timers.splice(i,1);t.fn()}}
  for(let i=E.scripts.length;i--;)if(E.scripts[i].next().done)E.scripts.splice(i,1);
  stepCat(dt);for(const n of npcs)stepNpc(n,dt);stepItems(dt);for(const f of E.onStep)f(dt,E.T);fxStep(dt);stepCuts(dt);light();stepCam(dt);
  if(capT>0&&(capT-=dt)<=0)$('#cap').classList.remove('on');const o=E.playing?option():null,w=o?.w||btn||'Sit';if(w!=btn){btn=w;$('#act b').textContent=w}
  if(E.playing)S.music(npcs.some(n=>n.on&&n.state=='chase')?2:K.hold||K.v>2.6?1:0)}
let last=0,slow=0,fr=0,low=false,odd=false;
export function frame(t){const raw=t-last,dt=Math.min(raw/1000||.016,.05);last=t;step(dt);if(low){R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=(odd=!odd)}R.render(scene,cam);
  if(raw<200&&++fr>40){slow=damp(slow,raw,1,.05);if(slow>30&&!low&&px<=1)low=E.low=true;if(slow>30&&px>.7){px=Math.max(.7,px-.2);slow=0;fr=0;size();if(px<=1&&sun.shadow.mapSize.x>1024){sun.shadow.mapSize.set(1024,1024);sun.shadow.map?.dispose();sun.shadow.map=null}}}requestAnimationFrame(frame)}
E.stepCam=stepCam;E.fx=fx;export {items,npcs,spots,S,mkGrid,zones,solids,solid,zoneAt,ground,reach,path};
