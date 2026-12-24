// The little things: birds, other cats, passers-by, chats and toys. None of this is on the list; it is here to be found.
import * as THREE from 'three';
import {V,rnd,clamp,lerp,damp,angDiff,soft,Bag,box,cyl,ball,lathe,tube,poly,blob,disc,shade,flat2,label} from './kit.js';
import {makeCat,people} from './actors.js';
import {solid,ground,blocked,reach} from './world.js';
import {E,S,Npc,item,items,cat,puff,hearts,splashAt,cap,after,wait,turnTo,toward,go,tagAt,ipos} from './engine.js';
import {TOP,hill} from './slope.js';
import {WY,LY} from './river.js';
import {tram} from './props.js';
import {fishMesh} from './harbor.js';
import {areas} from './story.js';
import * as T from './things.js';
const K=E.K,done=E.done,G=new THREE.Group();E.scene.add(G);
const pick=a=>a[Math.random()*a.length|0],dc=(x,z)=>Math.hypot(x-K.x,z-K.z);
const mk=fn=>{const b=new Bag();fn(b);return b.mesh(flat2)},S1=ball(1,12,9),S0=ball(1,8,6);
const free=n=>n&&n.on&&!n.lock&&!n.asleep&&n.state=='post';
let B=null,act=0;                                   // built areas, and the one the cat is in
const where=()=>E.riding||E.partying||!E.playing&&!B[1]&&!B[2]&&!B[3]?0:K.x<20?(K.z>-9.4?1:2):(K.z>-44.6?3:4);
const npc=id=>E.npcs.find(n=>n.id==id);
const cool={};const every=(k,t)=>{if((cool[k]||-99)>E.T-t)return false;cool[k]=E.T;return true};
const idle=n=>{n.a.look=null;n.run(n.main())};
const bubble=()=>{const el=document.createElement('div');el.className='say';document.querySelector('#says').append(el);const b={el,t:0,say(t,d=2.4){el.textContent=t;b.t=d},step(dt,p,on){b.t-=dt;tagAt(el,p,on&&b.t>0)}};return b};

// ------------------------------------------------------------------ birds
const wing=(l,w,c)=>mk(b=>b.add(poly([[0,-w*.45],[l*.55,-w*.5],[l,w*.15],[l*.6,w*.4],[0,w*.5]],.012,.004),c,0,0,0));
function bird(kind){const g=new THREE.Group(),P={pigeon:{c:pick([0x7f8a99,0x8f98a3,0x6b7480,0xb9b4ab]),h:0x4f6b66,k:1.15,wl:.3,ww:.2},gull:{c:0xf1efe6,h:0xf1efe6,k:1.5,wl:.46,ww:.17},heron:{c:0x8d98a6,h:0xe9e8e0,k:2.3,wl:.42,ww:.24}}[kind];
  const body=mk(b=>{if(kind=='heron'){b.add(S1,P.c,0,.36,-.02,-.35,0,0,.075,.08,.17);b.add(tube([[0,.4,.1],[0,.5,.17],[0,.6,.1],[0,.7,.13]],.026,14,7),P.h);b.add(S1,P.h,0,.72,.15,0,0,0,.035,.035,.055);b.add(S0,0x34404d,0,.745,.1,-.3,0,0,.018,.012,.075);b.add(new THREE.ConeGeometry(.014,.15,6),0xd9a441,0,.715,.26,Math.PI/2);for(const s of[-1,1]){b.add(cyl(.008,.009,.32,5),0x8a7a4a,s*.03,.16,0);b.add(box(.05,.01,.07,.003),0x8a7a4a,s*.03,.006,.02);b.add(S0,0x26241f,s*.03,.73,.17,0,0,0,.007,.009,.007)}}
    else{b.add(S1,P.c,0,.13,-.01,-.25,0,0,.075,.075,.135);b.add(S1,P.h,0,.2,.08,.4,0,0,.043,.07,.05);b.add(S1,kind=='gull'?0xf6f4ec:shade(P.c,.92),0,.255,.115,0,0,0,.043,.042,.048);b.add(new THREE.ConeGeometry(.014,kind=='gull'?.075:.045,6),kind=='gull'?0xe8a93a:0xd8c6b0,0,.25,.175,Math.PI/2);b.add(poly([[-.035,.02],[.035,.02],[.055,-.15],[-.055,-.15]],.016,.004),kind=='gull'?0xe4e2d8:shade(P.c,.75),0,.12,-.1);for(const s of[-1,1]){b.add(S0,0x26241f,s*.036,.268,.132,0,0,0,.008,.01,.008);b.add(cyl(.007,.007,.07,5),0xd9694f,s*.028,.035,0);b.add(box(.035,.008,.05,.002),0xd9694f,s*.028,.005,.012)}}});
  g.add(body);const wg=[-1,1].map(s=>{const w=wing(P.wl,P.ww,kind=='gull'?0xb9c0c6:shade(P.c,.9)),q=new THREE.Group();w.scale.x=s;if(s<0)w.geometry=w.geometry.clone(),w.scale.x=1,w.rotation.y=Math.PI,w.position.z=0;q.add(w);q.position.set(s*.05,kind=='heron'?.42:.17,0);q.userData.s=s;g.add(q);return q});
  g.scale.setScalar(P.k);G.add(g);return{kind,g,wg,body,st:'away',t:0,p:V(0,-9,0),v:V(0,0,0),yaw:rnd(6),h:rnd(9),fl:rnd(6),spot:null}}
const wings=(b,open)=>{for(const q of b.wg){const s=q.userData.s;q.rotation.set(0,open?0:s*1.48,open?s*Math.sin(b.fl)*.85:-s*.5);q.scale.set(open?1:.72,1,open?1:.75)}};
const settle=(b,x,y,z)=>{b.spot=[x,y,z];b.st='land';b.t=0;b.from=V(x+rnd(-7,7),y+7+rnd(2),z-6-rnd(3));b.g.visible=true};
function birdStep(b,dt,shy=2.4){const near=dc(b.p.x,b.p.z),dy=Math.abs(b.p.y-K.y);b.t+=dt;
  if(b.st=='gnd'){b.h-=dt;const loud=E.noiseT>E.T-.2;if(near<(K.v>1.9?shy*1.35:K.air?shy:shy*.5)&&dy<2.5||loud&&near<11){b.st='fly';b.t=0;const a=Math.atan2(b.p.x-K.x,b.p.z-K.z)+rnd(-.7,.7);b.v.set(Math.sin(a)*rnd(3,4.6),rnd(2.6,3.8),Math.cos(a)*rnd(2,3.4)-1.5);b.yaw=Math.atan2(b.v.x,b.v.z);return'up'}
    if(b.kind=='pigeon'){if(b.h<0){b.h=rnd(.5,2.4);b.go=rnd()<.55?rnd(.25,.6):0;b.yaw+=rnd(-1.6,1.6);if(Math.hypot(b.p.x-b.spot[0],b.p.z-b.spot[2])>1.6)b.yaw=Math.atan2(b.spot[0]-b.p.x,b.spot[2]-b.p.z)}if(b.go>0){b.go-=dt;const x=b.p.x+Math.sin(b.yaw)*.7*dt,z=b.p.z+Math.cos(b.yaw)*.7*dt;if(!blocked(x,z,b.p.y+.1,.1)&&Math.abs(ground(x,z,b.p.y+.3)[0]-b.p.y)<.2){b.p.x=x;b.p.z=z;b.p.y=ground(x,z,b.p.y+.3)[0]}}b.body.rotation.x=b.go>0?Math.sin(E.T*16)*.05:Math.max(0,Math.sin(E.T*5+b.fl))*.55}
    else{if(b.h<0){b.h=rnd(2,5);b.yaw+=rnd(-.8,.8)}b.body.rotation.x=Math.sin(E.T*.9+b.fl)*.04}wings(b,false)}
  else if(b.st=='fly'){b.fl+=dt*30;b.v.y+=dt*.8;b.p.addScaledVector(b.v,dt);b.body.rotation.x=-.2;wings(b,true);if(b.t>2.8){b.st='away';b.t=0;b.wait=rnd(6,11);b.g.visible=false}}
  else if(b.st=='land'){const u=Math.min(1,b.t/2.3),e=1-(1-u)*(1-u),[x,y,z]=b.spot;b.fl+=dt*(u<.6?12:26);const ox=b.p.x,oz=b.p.z;b.p.set(lerp(b.from.x,x,e),lerp(b.from.y,y,e),lerp(b.from.z,z,e));if(u<.95)b.yaw=Math.atan2(b.p.x-ox,b.p.z-oz);b.body.rotation.x=-.25*(1-u);wings(b,true);if(u>=1){b.st='gnd';b.t=0;b.h=rnd(1)}}
  b.g.position.copy(b.p);b.g.rotation.y=b.yaw;return b.st}
let flock=[],gulls=[],heron=null;const FL={1:[[2.2,-2.9],[-1.2,.9]],2:[[2.6,-36.0],[10.5,-14.6],[-.4,-27.5]],3:[[54.8,-19.3],[66.5,-21.4],[71.3,-25]],4:[[51.6,-61.2],[74.4,-69.5],[58.4,-83]]};
const GP=[[7.9,.56,4.15],[-3.4,.56,4.2],[9.95,.56,-1.5]];
const sendFlock=(a,now)=>{const L=[...FL[a]].sort((p,q)=>dc(q[0],q[1])-dc(p[0],p[1])),c=now?L[1]||L[0]:pick(L.filter(p=>dc(...p)>5).length?L.filter(p=>dc(...p)>5):L);flock.forEach(b=>{let x,z,k=0;do{x=c[0]+rnd(-1.5,1.5);z=c[1]+rnd(-1.1,1.1)}while(blocked(x,z,ground(x,z,30)[0]+.05,.15)&&k++<9);const y=ground(x,z,30)[0];if(now){b.spot=[x,y,z];b.p.set(x,y,z);b.st='gnd';b.g.visible=true}else after(rnd(1.2),()=>act==a&&settle(b,x,y,z))})};

// ------------------------------------------------------------------ butterflies
const flies=[];function butterflies(){for(const c of[0xf3efe2,0xe8b93a,0x8fb0e0]){const g=new THREE.Group(),w=[-1,1].map(s=>{const m=new THREE.Mesh(poly([[0,-.02],[s*.12,-.11],[s*.13,-.02],[s*.09,.02],[s*.1,.09],[0,.05]].sort(()=>0)),new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide}));g.add(m);return m});g.scale.setScalar(1.25);G.add(g);flies.push({g,w,p:V(0,-9,0),t:rnd(9),rest:0,k:rnd(9)})}}
const BF={1:[[-8.3,1.5,-3.2]],2:[[7.7,TOP+.9,-34.4],[-3.2,TOP+.9,-33]],4:[[48.4,1.6,-61.8],[74.4,1.6,-71]]};
function flyStep(dt){const L=BF[act];flies.forEach((f,i)=>{f.g.visible=!!L;if(!L)return;f.t+=dt;const h=L.reduce((a,b)=>dc(a[0],a[2])<dc(b[0],b[2])?a:b);let x=h[0]+Math.sin(f.t*.7+f.k)*1.3+Math.sin(f.t*2.3)*.25,y=h[1]+Math.sin(f.t*1.7+f.k)*.35,z=h[2]+Math.cos(f.t*.55+f.k)*.9,flap=Math.sin(f.t*24);
    if(f.p.y<-5)f.p.set(x,y,z);
    if(i==0&&K.sit&&K.sitT>3.5&&dc(f.p.x,f.p.z)<8&&f.rest>=0){const p=cat.B.head.getWorldPosition(V(0,0,0));x=p.x;y=p.y+.3;z=p.z;if(f.p.distanceTo(V(x,y,z))<.12){f.rest+=dt;flap=Math.sin(f.t*3)*.8;if(f.rest>.3&&every('fly',45))cap('Hello, butterfly!');if(f.rest>7)f.rest=-12}}else f.rest=f.rest>0?0:Math.min(0,f.rest+dt);
    const ox=f.p.x,oz=f.p.z;f.p.x=damp(f.p.x,x,1.6,dt);f.p.y=damp(f.p.y,y,2,dt);f.p.z=damp(f.p.z,z,1.6,dt);if(Math.hypot(f.p.x-ox,f.p.z-oz)>.002)f.g.rotation.y=Math.atan2(f.p.x-ox,f.p.z-oz)+Math.PI;f.g.position.copy(f.p);f.w[0].rotation.z=-.5-flap*.8;f.w[1].rotation.z=.5+flap*.8})}

// ------------------------------------------------------------------ the neighbourhood cats (short bent tails, like many cats in Nagasaki)
const PALS={1:{n:'Mikan',look:{o:0xc9742f,k:0xd98a45,c:0xe9a860},x:-8.1,z:-.95,yaw:1.1,l:'Hi! I’m Mikan. I’m sleepy.'},2:{n:'Kuro',look:{o:0x3d3a3e,k:0x2f2d31,c:0x444147},x:-3.9,z:-35.7,yaw:.7,l:'Hello! I’m Kuro. I like the church.'},3:{n:'Tora',look:{o:0x8a5f3c,k:0x5a4030,c:0xc79a66},x:71.6,z:-21.7,yaw:-.6,l:'Hi! I’m Tora. I like hot buns!'},4:{n:'Shiro',look:{o:0xf0eadc,k:0xd9cfbd,c:0xf6f3ea},x:55.0,z:-64.3,yaw:.4,l:'Hello! I’m Shiro. I like fish.'}},pals={};
function pal(a){if(pals[a])return pals[a];const d=PALS[a],c=makeCat(d.look);G.add(c.root);const sh=soft(0,0,.95,1.1);G.add(sh);return pals[a]={...d,c,sh,hx:d.x,hz:d.z,y:ground(d.x,d.z,30)[0],v:0,vy:0,st:'sleep',t:0,met:false,b:bubble(),P:[],pt:0,m:0}}
function palMeow(){const p=pals[act];if(!p||dc(p.x,p.z)>5)return false;p.m=.55;after(.45,()=>{S.sfx('kitten');if(p.st=='sleep'){p.st='up';p.t=0;p.b.say(p.met?`Hi again! Let’s play!`:p.l,3);if(p.met){p.st='play';p.t=0}p.met=true}else if(p.st=='up'){p.st='play';p.t=0;p.b.say('Let’s play!')}else{p.b.say(pick(['Meow!','This is fun!','I like you!']));hearts(V(p.x,p.y+1,p.z),1)}});return dc(p.x,p.z)<3.2}
function palStep(p,dt){p.t+=dt;p.m-=dt;let tx=p.x,tz=p.z,sp=0,stop=1.35;
  if(p.st=='up'&&p.t>14)p.st='home';if(p.st=='play'&&p.t>40){p.st='home';p.b.say('I’m sleepy. See you!')}
  let bl=null;if(p.st=='play'){tx=K.x;tz=K.z;bl=['ball','float','temari'].map(k=>items[k]).find(i=>i&&i.state=='ground'&&Math.hypot(i.vx||0,i.vz||0)>.5&&Math.hypot(i.mesh.position.x-p.x,i.mesh.position.z-p.z)<9);if(bl){tx=bl.mesh.position.x;tz=bl.mesh.position.z;stop=.55}const d=Math.hypot(tx-p.x,tz-p.z);sp=d>stop?clamp(d*1.5,1,3.5):0;if(bl&&d<.75&&every('bat'+act,.8)){const a=rnd(6.3);bl.vx=Math.sin(a)*3.4;bl.vz=Math.cos(a)*3.4;bl.vy=1.6;S.sfx('kick');p.vy=2.2}if(K.air&&K.vy>4&&d<4&&p.vy==0)p.vy=5}
  if(p.st=='home'){tx=p.hx;tz=p.hz;const d=Math.hypot(tx-p.x,tz-p.z);sp=d>.15?1.5:0;if(!sp){p.st='sleep';p.yaw0=1}}
  if(sp){if((p.pt-=dt)<0||!p.P.length){p.pt=.5;p.P=E.path(B[act].q,p.x,p.z,tx,tz)||[]}let q=p.P[0]||[tx,tz];if(Math.hypot(q[0]-p.x,q[1]-p.z)<.3&&p.P.length>1){p.P.shift();q=p.P[0]}if(p.P.length<=1&&Math.hypot(tx-p.x,tz-p.z)<1.2)q=[tx,tz];const w=Math.atan2(q[0]-p.x,q[1]-p.z);p.yaw+=clamp(angDiff(p.yaw,w),-9*dt,9*dt);p.v=damp(p.v,sp,8,dt);p.x+=Math.sin(w)*p.v*dt;p.z+=Math.cos(w)*p.v*dt}else{p.v=damp(p.v,0,12,dt);if(p.st!='sleep')p.yaw+=clamp(angDiff(p.yaw,Math.atan2(K.x-p.x,K.z-p.z)),-4*dt,4*dt)}
  const g=ground(p.x,p.z,p.y+.35)[0];if(p.vy||p.y>g+.05){p.vy-=15*dt;p.y+=p.vy*dt;if(p.y<=g&&p.vy<0){p.y=g;p.vy=0}}else p.y=damp(p.y,Math.max(g,-3),16,dt);
  const c=p.c,near=dc(p.x,p.z);c.look=p.st!='sleep'?V(K.x,K.y+.6,K.z):null;const air=p.y>g+.1;c.update(dt,{speed:air?0:p.v,turn:0,mode:air?'air':p.v>.2?'walk':p.st=='sleep'?'sleep':'sit',vy:p.vy,meow:p.m,hold:null,th:0});c.B.t2.scale.setScalar(.8);c.B.t3.rotation.x+=1.5;c.B.t4.scale.setScalar(.75);
  c.root.position.set(p.x,p.y,p.z);c.root.rotation.y=p.yaw;p.sh.position.set(p.x,g+.018,p.z);if(p.st=='sleep'&&near<9&&every('pz'+act,1.6))puff('z',V(p.x+.2,p.y+.7,p.z),{s:.18,d:1.6,v:V(.12,.35,0)});p.b.step(dt,V(p.x,p.y+1.15,p.z),true)}

// ------------------------------------------------------------------ passers-by
const ROUTE={2:[[12,-14.4],[3.2,-14.5,1],[1.6,-22.4,3,'think','What a pretty glass!'],[2.9,-28.5],[1.4,-36.6,5,'photo','I like this church.'],[-1.6,-30.4,2,'idle'],[.6,-20],[-8,-14.5,2,'idle'],[-14,-14.5]],
  3:[[59.4,-13.4],[59.2,-20.4,2,'idle','I can see four gates!'],[68.6,-25.4,4,'think','A tiger, a dragon, a bird and a turtle!'],[72.6,-24.6],[61.5,-24.6,1],[53.6,-25.2,3.4,'idle','One hot bun, please.'],[49.2,-25],[56.8,-21.4,2,'idle','It’s a nice park.']],
  4:[[73.6,-57.2],[59.4,-57],[58.3,-66,4,'wave','Look! Fish!'],[58.2,-73.9],[65.7,-74,4,'idle','I’m on Megane Bridge!'],[73.6,-74],[74,-82],[73.6,-74],[65.7,-74],[58.2,-74],[52.2,-73.6,3,'idle','Castella, please.'],[51.1,-62],[51.2,-57.2]]};
const HELLO={mori:'Ms. Mori',ken:'Ken',emma:'Emma',lin:'Mr. Lin',aoi:'Aoi',taku:'Taku',kato:'Mr. Kato',sora:'Sora',oka:'Mr. Oka'};let walkers=null;
function makeWalkers(a){const q=B[a].q,mkW=(id,name,i0,sp,L)=>{const p=(ROUTE[a]||[[0,0],[0,0],[0,0],[0,0],[0,0],[0,0]])[i0],n=new Npc(id,name,people[id](),q,p[0],p[1],0,{L,walker:true,sp,i:i0,seen:{}});n.main=function*(){n.a.look=null;while(true){yield;n.state='post';const R=ROUTE[n.ar];if(!R){yield;continue}const[x,z,t,pose,line]=R[n.i%R.length];n.a.pose='idle';const P=E.path(n.q,n.x,n.z,x,z);if(P)for(const[u,v]of P){for(const _ of toward(n,u,v,n.sp,.2)){const o=meet(n);if(o){n.v=0;yield*greet(n,o)}yield}}n.v=0;n.i++;if(line&&dc(n.x,n.z)<12)n.say(line,2.8);if(t)yield*wait(n,t,pose||'idle')}};n.run(n.main());return n};
  walkers=[mkW('yui','Yui',1,1.5,{hi:['A cat! Hi!','I’m Yui. I’m nine.','Do you like school?']}),mkW('kiku','Ms. Kiku',5,1.05,{hi:['Oh, hello, cat.','Are you hungry?','What a pretty cat!']})]}
const meet=n=>E.npcs.find(o=>o!=n&&free(o)&&(HELLO[o.id]||o.walker)&&o.sayT<=0&&n.dist(o)<3&&(n.seen[o.id]||-99)<E.T-75);
function*greet(n,o){n.seen[o.id]=E.T;if(o.seen)o.seen[n.id]=E.T;const g=E.dusk>.5?'Good evening':'Hello',nm=HELLO[o.id]||o.name;n.a.look=o.head();n.say(`${g}, ${nm}!`,2);yield*turnTo(n,o.x,o.z);yield*wait(n,1.5,'wave');if(o.on&&!o.lock){o.say(pick([`Hi, ${n.name}! How are you?`,`${g}, ${n.name}!`]),2);yield*wait(n,1.9,'idle');n.say('I’m good, thank you!',1.8);yield*wait(n,1.2,'idle')}n.a.look=null}

// ------------------------------------------------------------------ people talk, pet the cat and notice what it is doing
const TALK={1:[['hana','How are you, Mr. Umi?','umi','I’m great, thank you!'],['umi','What are you doing?','hana','I’m reading.'],['hana','What do you have, Mr. Umi?','umi','I have two fish!']],
  2:[['mori','What sport do you like, Ken?','ken','I like soccer!'],['ken','Where are you from?','emma','I’m from Canada.'],['emma','What’s that?','mori','It’s ice cream. It looks like a rose!'],['mori','It’s sunny today!','emma','Yes! It’s beautiful.']],
  3:[['aoi','I’m hungry, Mr. Lin!','lin','Do you want a hot bun?'],['lin','Can you see the park, Aoi?','aoi','Yes, I can!'],['taku','Can you play the drum?','lin','No, I can’t. I can cook!'],['lin','What time is it?','taku','It’s one o’clock.']],
  4:[['oka','Good morning, Mr. Kato.','kato','Good morning, Mr. Oka.'],['sora','What do you want for lunch?','oka','I want castella!'],['oka','Do you like the river?','sora','Yes, I do. I paint it every day.'],['kato','How many cakes, Sora?','sora','Two, please!']]};
let tN=0,tT=9;function talkStep(dt){if((tT-=dt)>0||!TALK[act])return;tT=2;const L=TALK[act],[a,la,b,lb]=L[tN%L.length],A=npc(a),Z=npc(b);tN++;if(!free(A)||!free(Z)||A.sayT>0||Z.sayT>0||A.dist(K)>12||Z.dist(K)>12)return;tT=17;A.say(la,2.5);after(2.7,()=>{if(free(Z))Z.say(lb,2.6)})}
function*pet(n){n.state='pet';n.a.look=V(K.x,K.y+.6,K.z);n.say(pick(['Oh! You are so cute!','Hello, little cat.','Can I pet you?']));if(!n.seat&&!n.fix){const d=n.dist(K);if(d>1.05){const a=Math.atan2(n.x-K.x,n.z-K.z),[x,z]=reach(n.q,K.x+Math.sin(a)*.95,K.z+Math.cos(a)*.95);yield*go(n,x,z,1.6)}n.state='pet'}
  yield*turnTo(n,K.x,K.z);const ok=()=>K.sit&&n.dist(K)<1.75;if(!ok()){n.say(n.seat?'Good cat!':'Bye, cat!');yield*wait(n,1.2,'wave');return idle(n)}let h=0;S.sfx('purr');yield*wait(n,3.4,'stroke',s=>{n.a.look.set(K.x,K.y+.6,K.z);if(s>h){h+=.9;hearts(V(K.x,K.y+1,K.z),1);S.sfx('purr')}if(!ok())return false});n.say(ok()?pick(['You are very soft!','Good cat! See you!','I like cats!']):'Bye, cat!');yield*wait(n,1.3,'idle');idle(n)}
const an=s=>/^(some|the) /.test(s)?s:(/^[aeiou]/.test(s)?'an ':'a ')+s,NAME={bread:'some bread',cas:'some castella',hat:'a big hat'};
function noticeStep(){if(!act)return;let n=null,d=9;for(const o of E.npcs)if(free(o)&&o.sayT<=0&&o.dist(K)<d&&Math.abs(o.y-K.y)<2.6){d=o.dist(K);n=o}if(!n)return;
  if(E.wet>E.T-7&&d<3.4&&every('wet',12)){n.say('Oh! You are wet!');return}
  const i=K.hold;if(i&&i.owner!=n&&d<3&&every('hold:'+i.id+n.id,40)){n.say(pick([`Oh! You have ${an(NAME[i.id]||i.en)}!`,`What’s that? Is it ${an(NAME[i.id]||i.en)}?`]));return}
  if(K.dragon||K.hold)return;
  if(K.sit&&K.sitT>2.6&&K.sitT<9&&d<3.1&&n.chat&&n.cool<=0&&(n.petT||-99)<E.T-35){n.petT=E.T;n.run(pet(n));return}
  if(!K.air&&K.stand&&!K.stand.f&&K.y-n.y>.7&&d<4&&every('high',40))n.say(pick(['Wow! You can jump high!','Be careful, cat!']))}

// ------------------------------------------------------------------ "I'm on the bench.": the cat says where it is sitting
const SIT={1:[[-6.7,1,.75,'I’m in the blue box.',0,.4],[-5.2,1.55,.75,'I’m in the red box.',0,.4],[-6.3,2.55,.75,'I’m in the yellow box.',0,.4],[-6.7,-2,1,'I’m on the bench.',.4],[3.55,2.95,.6,'I’m on the big box.',.8],[4.5,2.75,.6,'I’m on the small box.',.4],[-11.6,1.3,2,'I’m on the stairs.',.2],[9,-4,.5,'I’m on the barrel.',.6],[5.1,6,1.9,'I’m on the boat.',-1.2,.6],[7.6,-2.7,1,'I’m on the drum!',.9],[7.6,-2.7,1.9,'I’m by the drum.'],[-2.5,-4.3,1,'I’m in front of the cafe.']],
  2:[[5.55,-26.2,1,'I’m on the bench.',hill(-26.2)+.35],[-3.4,-33.3,2.1,'I’m by the white flowers.'],[7.7,-33,2.1,'I’m by the yellow flowers.'],[7.7,-35.9,2.1,'I’m by the pink flowers.'],[2,-41.6,2.6,'I’m in front of the church.',TOP+1],[2,-39.4,3,'I’m on the stairs.',TOP+.1],[-1.6,-15.75,1.5,'I’m by the red post box.'],[-1.95,-18.9,1.5,'I’m by the castella shop.'],[-5.5,-10.2,4.4,'I’m at the tram stop.',.1]],
  3:[[60,-26,1.3,'I’m on the compass.'],[58.7,-27.5,.6,'I’m in the basket!'],[47.2,-20.6,1,'I’m on the bench.',.35],[70.6,-20.4,1,'I’m on the bench.',.35],[60,-37.2,2.4,'I’m by the north gate.'],[60,-16.2,2.4,'I’m by the south gate.'],[73,-26,2.4,'I’m by the east gate.'],[47.7,-26,2.4,'I’m by the west gate.'],[64,-24.3,1.6,'I’m by the gong.'],[60,-42.2,2.6,'I’m on the bridge.'],[50.5,-9.7,4.4,'I’m at the tram stop.',.1]],
  4:[[65.7,-74,5.4,'I’m on Megane Bridge!',-.2],[59.9,-71.2,1.3,'I’m by the heart stone.',-3,.8],[65.7,-68.4,4.6,'I’m on a stone.',-2.5,.6],[56.4,-62.6,1,'I’m on the bench.',.35],[51.6,-69,1.2,'I’m on the paper.'],[60.2,-76,9,'I’m by the river.',-3,.9],[71.2,-76,9,'I’m by the river.',-3,.9],[49.9,-74,2,'I’m in front of the castella shop.'],[50.7,-52.3,4.4,'I’m at the tram stop.',.1]]};
let said=false;function sitStep(){if(!K.sit){said=false;return}if(said||K.sitT<.8||K.ride)return;said=true;const L=SIT[act]||[];const f=L.find(([x,z,r,t,y0,h])=>dc(x,z)<r&&K.y>=(y0??-9)-.05&&(h==null||K.y<=(y0??0)+h));if(f&&every('sit:'+f[3],14))cap(f[3])}

// ------------------------------------------------------------------ toys and surprises in each place
const extras={};
extras[1]=()=>{const f=T.glassFloat();item('float','glass ball',f,-1.0,.21,2.7,0,{roll:true,rect:[-8.7,9.7,-4.6,4.0],lift:.21,vx:0,vz:0,keep:true,pushed(){if(every('fl',8))cap('The glass ball is rolling!');const u=npc('umi');if(free(u)&&every('flu',30))u.say('Nice kick, cat!')}});
  const U=npc('umi'),fs=fishMesh(1.3,0x6d93b4,0xdfe6e6);fs.visible=false;G.add(fs);let j=null;
  const jump=(x,z,s=1)=>{j={x,z,t:0,s};fs.visible=true;fs.scale.setScalar(s);splashAt(x,-1.2,z,6)};
  E.spots.push({w:'Pull',x:2.55,z:3.7,fx:2.6,fz:4.6,r:1.5,h:.7,mode:'grab',t:.9,at:.5,when:()=>U.asleep&&K.y<.5&&!j,do(){jump(3.0,6.6,1.25);cap('A fish! ...Goodbye, fish!')}});
  let ft=6;const crabs=[0,1].map(i=>{const m=T.crab();G.add(m);return{m,x:[-1.8,8.6][i],z:[3.7,2.6][i],hx:[-1.8,8.6][i],hz:[3.7,2.6][i],t:rnd(3),d:1,gone:0,vy:0,y:0}});
  return{step(dt){if((ft-=dt)<0&&!j){ft=rnd(7,15);jump(rnd()<.5?rnd(-7,1):rnd(12,14),rnd(6.2,7.4),rnd(.7,1.1))}
      if(j){j.t+=dt;const u=j.t/.9;if(u>1){splashAt(j.x+1.3,-1.2,j.z,6);j=null;fs.visible=false}else{fs.position.set(j.x+1.3*u,-1.25+Math.sin(u*Math.PI)*1.5,j.z);fs.rotation.set(-Math.cos(u*Math.PI)*1.1,Math.PI/2,0,'YXZ')}}
      for(const c of crabs){c.t-=dt;if(c.gone>0){c.gone-=dt;c.m.visible=false;if(c.gone<=0){c.x=c.hx;c.z=c.hz;c.y=0;c.vy=0;c.m.visible=true}continue}const d=dc(c.x,c.z),run=d<2.2&&K.y<1;if(c.y<0||c.vy){c.vy-=12*dt;c.y+=c.vy*dt;if(c.y<-1.2){splashAt(c.x,-1.2,c.z,5);c.gone=rnd(9,16)}}else if(run){if(every('crab',25))cap('It’s a crab!');const a=Math.atan2(c.x-K.x,Math.max(.3,c.z-K.z));c.x+=Math.sin(a)*2.6*dt;c.z+=Math.cos(a)*2.6*dt;c.m.rotation.y=a+Math.PI/2;if(c.z>4.75||c.x>10.5)c.vy=1.2}else{if(c.t<0){c.t=rnd(1,3);c.d=rnd()<.4?0:rnd()<.5?1:-1}c.x=clamp(c.x+c.d*.5*dt,c.hx-1.1,c.hx+1.1);c.m.rotation.y=0}c.m.position.set(c.x,c.y,c.z);c.m.userData.legs.rotation.z=(run||c.d)?Math.sin(E.T*30)*.09:0}
      if(gulls.length==0)gulls=[bird('gull'),bird('gull')];gulls.forEach((g,i)=>{if(g.st=='away'){g.wait=(g.wait??i*2)-dt;if(g.wait<0){const u=GP.filter(p=>!gulls.some(o=>o!=g&&o.spot==p)&&dc(p[0],p[2])>4);if(u.length){const p=pick(u);settle(g,...p);g.spot=p}else g.wait=2}}if(birdStep(g,dt,2.6)=='up')S.sfx('gull')})},hide(){fs.visible=false;for(const c of crabs)c.m.visible=false;gulls.forEach(g=>g.g.visible=false)},show(){crabs.forEach(c=>c.m.visible=c.gone<=0);gulls.forEach(g=>g.g.visible=g.st!='away')}}};
extras[2]=()=>{const y=hill(-22.4);let n=0;E.spots.push({w:'Blow',x:-1.95,z:-22.4,y,dy:1.3,r:1.7,ar:.95,h:y+.8,t:.9,at:.35,do(){S.sfx('pop');puff('note',V(-1.9,y+1.5,-22.4),{s:.32,d:1,v:V(0,.6,0)});cap(n++%2?'Pop, pen! It’s a glass toy.':'Poppen! This is a toy from Nagasaki.')}});
  let bt=26;return{step(dt){if((bt-=dt)<0){bt=80;for(let i=0;i<4;i++)after(i*1.5,()=>act==2&&S.sfx('church'));const e=npc('emma');if(free(e)&&e.dist(K)<13)after(1.6,()=>free(e)&&e.say('Listen! It’s the church bell.'));else if(every('ch',160))cap('Ding, dong! It’s the church bell.');E.noiseT=E.T}},hide(){},show(){}}};
extras[3]=()=>{const m=T.lucky();m.position.set(71.0,0,-26.95);m.rotation.y=.15;B[3].h.group.add(m);solid(71.0,-26.95,.85,.75,1.5);const b=bubble();let w=0;const wave=()=>{w=3;S.sfx('bell');b.say(pick(['Welcome!','Come in, come in!','Good luck, cat!']),2.6)};
  item('temari','ball',T.temari(),63.2,.2,-20.4,0,{roll:true,rect:[57.6,73.2,-28,-15.4],lift:.2,vx:0,vz:0,keep:true,pushed(){if(every('tm',8))cap('What a pretty ball!')}});
  E.onMeow.push(()=>{if(act!=3||dc(71,-26.95)>3.8)return false;after(.5,wave);return true});
  return{step(dt){w-=dt;m.userData.arm.rotation.x=w>0?-.5+Math.sin(E.T*9)*.55:Math.sin(E.T*1.6)*.12;b.step(dt,V(71,2.1,-26.95),true)},hide(){b.step(9,V(0,0,0),false)},show(){}}};
extras[4]=()=>{const duck=(k,c,h)=>{const g=mk(b=>{b.add(S1,c,0,.05,0,0,0,0,.13*k,.1*k,.2*k);b.add(S1,shade(c,.86),0,.09*k,-.17*k,-.5,0,0,.06*k,.04*k,.1*k);b.add(S1,h,0,.17*k,.15*k,0,0,0,.045*k,.08*k,.045*k);b.add(S1,h,0,.25*k,.18*k,0,0,0,.062*k,.06*k,.07*k);b.add(S0,0xe0a23a,0,.235*k,.265*k,0,0,0,.03*k,.012*k,.045*k);for(const s of[-1,1]){b.add(S0,0x26241f,s*.045*k,.265*k,.215*k,0,0,0,.011*k,.013*k,.01*k);b.add(S1,shade(c,.9),s*.1*k,.08*k,-.02*k,0,0,0,.035*k,.06*k,.13*k)}});G.add(g);return g};
  const D=[duck(1.35,0xa98a63,0x7d6444),...[0,1,2,3].map(()=>duck(.66,0xe8c95a,0xe8c95a))],X0=63.3,X1=68.1,Z0=-73,Z1=-85,W=X1-X0,H=Z0-Z1,len=2*(W+H),at=s=>{s=((s%len)+len)%len;if(s<H)return[X0,Z0-s];s-=H;if(s<W)return[X0+s,Z1];s-=W;if(s<H)return[X1,Z1+s];s-=H;return[X1-s,Z0]};let s=4,q=0;const db=bubble();heron=bird('heron');const HS=[[70.8,LY,-80],[60.4,LY,-84],[71,LY,-70.5]];
  E.onMeow.push(()=>{const p=D[0].position;if(act!=4||dc(p.x,p.z)>5.5)return false;after(.5,()=>{S.sfx('quack');db.say('Quack, quack!',2);q=3});return false});
  // Sora paints a picture of the cat if it sits still in front of her
  const sora=npc('sora');let pose=0;function*paintCat(n){n.lock=true;n.state='paint';n.a.look=V(K.x,K.y+.6,K.z);n.say('Stay there, cat! I can draw you.',3);for(let t=0;t<7;t+=E.DT){if(!K.sit||n.dist(K)>5){n.lock=false;n.say('Come back, cat!');yield*wait(n,1.6,'think');return idle(n)}n.a.pose='paint';n.a.look=Math.sin(t*2.2)>.1?V(K.x,K.y+.6,K.z):null;yield}T.paintPortrait();S.sfx('get');const ez=T.theEasel(),y0=ez.rotation.y;E.scripts.push((function*(){for(let t=0;t<13;t+=E.DT){ez.rotation.y+=angDiff(ez.rotation.y,t<11?.5:y0)*Math.min(1,E.DT*5);yield}ez.rotation.y=y0})());n.say('Look! This is you!',3);hearts(n.head(),3);if(every('pp',60))cap('It’s me!');yield*wait(n,2.6,'clap');n.lock=false;idle(n)}
  return{step(dt){s+=dt*(q>0?1.5:.55);q-=dt;D.forEach((g,i)=>{const u=s-(i?.35+i*.42:0),[x,z]=at(u),[x2,z2]=at(u+.35),ox=g.position.x;g.position.set(damp(ox||x,x+Math.sin(E.T*1.3+i)*.05,6,dt),WY+.0+Math.sin(E.T*2+i)*.012,damp(g.position.z||z,z,6,dt));g.rotation.y+=angDiff(g.rotation.y,Math.atan2(x2-x,z2-z))*Math.min(1,dt*4)});db.step(dt,D[0].position.clone().add(V(0,.7,0)),true);
      if(heron.st=='away'){heron.wait=(heron.wait??0)-dt;if(heron.wait<0){const u=HS.filter(p=>dc(p[0],p[2])>6);if(u.length)settle(heron,...pick(u));else heron.wait=3}}const r=birdStep(heron,dt,3);if(r=='up'){S.sfx('flap');if(every('heron',60))cap('Wow! A big bird!')}
      pose=K.sit&&dc(57.0,-69.9)<1.7?pose+dt:0;if(pose>1.4&&free(sora)&&!E.lastShown&&every('paint',45))sora.run(paintCat(sora))},hide(){D.forEach(g=>g.visible=false);heron.g.visible=false;db.step(9,V(0,0,0),false)},show(){D.forEach(g=>g.visible=true);heron.g.visible=heron.st!='away'}}};

// ------------------------------------------------------------------ trams that go by, and stop for a cat on the line
let T2=null,pass=null,pt=22;const LINE={2:[-24,24,-12.1],3:[36,86,-11.6],4:[36,86,-54.2]},tb=bubble();let ts=null;
function tramStep(dt){const tm=E.tram;if(!pass){if(!LINE[act]||tm.busy||K.ride||E.hush||(pt-=dt)>0)return;if(!T2){T2=tram();G.add(T2);ts=solid(0,0,7.8,1.7,2.9,{off:true})}const L=LINE[act];pass={a:act,x:L[0]-6,z:L[2],v:0,end:L[1]+5};T2.visible=true;S.sfx('tram')}
  const p=pass,hurry=tm.busy||E.riding||K.ride;if(p.a!=act&&!hurry||E.riding||hurry&&p.x<areas[tm.at||2].stop.x-11){pass=null;pt=rnd(34,55);T2.visible=false;ts.off=true;tb.step(9,T2.position,false);return}
  const ahead=(x,z)=>Math.abs(z-p.z)<1.55&&x>p.x+3&&x<p.x+6.6,stop=!hurry&&(ahead(K.x,K.z)&&K.y<1||E.npcs.some(n=>n.on&&ahead(n.x,n.z))||['ball','temari'].some(k=>items[k]&&ahead(items[k].mesh.position.x,items[k].mesh.position.z)));
  p.v=damp(p.v,stop?0:hurry?13:5.4,stop?6:1.4,dt);p.x+=p.v*dt;T2.position.set(p.x,0,p.z);if(stop&&ahead(K.x,K.z)&&every('ding',3.4)){S.sfx('tram');tb.say(pick(['Excuse me, cat!','Please move, cat!','Be careful, cat!']),2.6)}if(p.v>1&&every('rail',.9))S.sfx('rail');tb.step(dt,V(p.x+3.2,3.1,p.z),true);
  ts.off=false;ts.x0=p.x-3.9;ts.x1=p.x+3.9;ts.z0=p.z-.85;ts.z1=p.z+.85;E.dirty();if(p.x>p.end){pass=null;pt=rnd(34,55);T2.visible=false;ts.off=true;E.dirty()}}

// ------------------------------------------------------------------ wet paw prints and fireflies
const PN=36,wp=new THREE.InstancedMesh(T.pawPrint(),new THREE.MeshBasicMaterial({color:0x4a5560,transparent:true,opacity:.3,depthWrite:false}),PN);wp.count=0;wp.frustumCulled=false;G.add(wp);let wn=0,wx=0,wz=0,wf=1;const M4=new THREE.Matrix4(),UP=V(0,1,0);
function wetStep(){const w=E.wet!=null?E.T-E.wet:99;if(w>26){wp.count=0;wn=0;return}wp.material.opacity=.32*clamp((26-w)/8,0,1);if(w>13||K.air||K.hold==0||Math.hypot(K.x-wx,K.z-wz)<.3||K.ride)return;wx=K.x;wz=K.z;wf=-wf;const h=ground(K.x,K.z,K.y)[0];M4.compose(V(K.x+Math.cos(K.yaw)*.1*wf,h+.03,K.z-Math.sin(K.yaw)*.1*wf),new THREE.Quaternion().setFromAxisAngle(UP,K.yaw+Math.PI),V(1.3,1,1.3));wp.setMatrixAt(wn++%PN,M4);wp.count=Math.min(PN,wn);wp.instanceMatrix.needsUpdate=true}

// ------------------------------------------------------------------ every frame
const made={};let was=0;
export function prep(a){if(!B[a])return;const w=pal(a);if(act!=a)w.c.root.visible=w.sh.visible=false;if(!made[a]){made[a]=extras[a]();if(act!=a)made[a].hide()}if(!walkers){makeWalkers(a);walkers.forEach(n=>n.show(false))}}
// walkers step round the cat and each other
function roomy(dt){for(const n of walkers){if(!n.on||n.state=='pet')continue;const push=(x,z,r)=>{const dx=n.x-x,dz=n.z-z,d=Math.hypot(dx,dz)||.01;if(d<r){const s=(r-d)*4*dt,a=Math.atan2(dx,dz)+(n.v>.2?.7:0),X=n.x+Math.sin(a)*s,Z=n.z+Math.cos(a)*s;if(!blocked(X,Z,n.y,.25)&&ground(X,Z,n.y)[0]>n.y-.4){n.x=X;n.z=Z}}};if(Math.abs(K.y-n.y)<1)push(K.x,K.z,1.0);for(const o of E.npcs)if(o!=n&&o.on&&!o.fix)push(o.x,o.z,1.0);if(E.low&&!n.lite){n.lite=true;n.a.root.traverse(m=>m.castShadow=false)}}}
export function initLife(b){B=b;S.hook(n=>{if(['drum','gong','tram','cheer'].includes(n)||n=='meow')E.noiseT=n=='meow'&&flock[0]&&dc(flock[0].p.x,flock[0].p.z)>5.5?E.noiseT:E.T});E.noiseT=-9;for(let i=0;i<7;i++)flock.push(bird('pigeon'));butterflies();for(let a=1;a<5;a++)prep(a);
  E.onMeow.push(palMeow);
  E.onStep.push(dt=>{act=where();if(act&&!B[act])act=0;if(act!=was){if(made[was])made[was].hide();if(pals[was]){pals[was].c.root.visible=pals[was].sh.visible=false;pals[was].b.step(9,V(0,0,0),false)}was=act;
      if(act){if(!made[act])made[act]=extras[act]();made[act].show();const p=pal(act);p.c.root.visible=p.sh.visible=true;sendFlock(act,true)}else flock.forEach(b=>b.g.visible=false);
      if(walkers)walkers.forEach((n,k)=>{const R=ROUTE[act];n.ar=act;n.show(!!R);if(R){n.q=B[act].q;let bi=0,bd=0;R.forEach((p,i)=>{const d=dc(p[0],p[1])+(k?-.1*i:.1*i);if(d>bd&&i!=(walkers[0].i-1)){bd=d;bi=i}});n.put(...reach(n.q,R[bi][0],R[bi][1]),0);n.i=bi+1;n.run(n.main())}})}
    tramStep(dt);if(!act){flies.forEach(f=>f.g.visible=false);return}
    if(E.playing){talkStep(dt);noticeStep();sitStep()}roomy(dt);made[act].step(dt);palStep(pals[act],dt);flyStep(dt);wetStep();
    let up=0;for(const f of flock){if(f.st=='away'){f.wait-=dt;continue}if(birdStep(f,dt)=='up')up++}if(up&&every('flap',.6)){S.sfx('flap');const n=E.npcs.find(n=>free(n)&&n.sayT<=0&&n.dist(K)<8);if(n&&every('birds',50))n.say(pick(['Wow! Look at the birds!','The birds can fly!']))}if(flock.every(f=>f.st=='away'&&f.wait<0)){sendFlock(act,false);flock.forEach(f=>f.wait=9)}
    if(E.dusk>.5&&every('ff',.25)){const p=act==4||act==1?V(K.x+rnd(-8,8),K.y+rnd(.4,2),K.z+rnd(-6,5)):null;if(p)puff('puff',p,{s:.1,d:2.6,a:.9,c:0xfff0a0,v:V(rnd(-.3,.3),rnd(-.05,.25),rnd(-.3,.3))})}
    if(K.sit&&K.sitT>16&&every('zz',1.4)){puff('z',V(K.x+.25,K.y+.9,K.z),{s:.22,d:1.7,v:V(.15,.4,0)});if(every('nap',60)){cap('I’m sleepy. Good night...');const n=E.npcs.find(n=>free(n)&&n.dist(K)<6);n&&n.say('Shh! The cat is sleeping.')}}})}
export const life={get pals(){return pals},get flock(){return flock},get walkers(){return walkers},get pass(){return pass},set pt(v){pt=v},get act(){return act}};
