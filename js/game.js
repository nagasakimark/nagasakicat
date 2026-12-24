import * as THREE from 'three';
import {V,rnd,clamp,lerp,damp,angDiff,soft} from './kit.js';
import {makeCat,makeUmi,makeHana} from './actors.js';
import {buildTown,solids,QX,QZ,fishMesh,hatMesh,cups,paper,rod,broom} from './town.js';
import * as S from './sound.js';
const $=s=>document.querySelector(s);

// ---------------------------------------------------------------- the list
const TASKS=[
  {id:'milk',en:'Drink the milk.',ja:'ぎゅうにゅうを のもう。'},
  {id:'news',en:'Sit on the newspaper.',ja:'しんぶんの 上に すわろう。'},
  {id:'fish',en:'Put the small fish in the blue box.',ja:'小さい さかなを 青い はこに 入れよう。'},
  {id:'hat',en:'Get Mr. Umi’s hat.',ja:'ウミさんの ぼうしを とろう。'},
  {id:'drum',en:'Mr. Umi is sleepy. Play the drum!',ja:'ウミさんは ねむそう。たいこを たたこう！'}];
const LAST={id:'boat',en:'Go to the boat and sleep.',ja:'ボートに 行って ねよう。'};
const done=new Set();let list=[...TASKS];
function drawList(){$('#tasks').innerHTML=list.map(t=>`<li class="${done.has(t.id)?'done':''}" data-id="${t.id}"><div><p lang="en">${t.en}</p><p class="ja" lang="ja" hidden>${t.ja}</p></div><button type="button" aria-label="Japanese: ${t.en}" aria-pressed="false">あ</button></li>`).join('');
  $('#count').textContent=`${done.size} / ${list.length}`;
  $('#tasks').querySelectorAll('button').forEach(b=>b.onclick=()=>{const j=b.parentNode.querySelector('.ja');j.hidden=!j.hidden;b.setAttribute('aria-pressed',!j.hidden)})}
function complete(id){if(done.has(id)||!list.some(t=>t.id==id))return false;done.add(id);const li=$(`#tasks li[data-id=${id}]`);li.classList.add('done','now');$('#count').textContent=`${done.size} / ${list.length}`;S.sfx('task');const c=$('#card');c.classList.add('ping');setTimeout(()=>c.classList.remove('ping'),1600);
  if(done.size==TASKS.length&&list.length==TASKS.length)setTimeout(()=>{list=[...TASKS,LAST];drawList();$('#card').classList.add('ping');S.sfx('get')},2400);return true}

// ------------------------------------------------------------------ scene
const R=new THREE.WebGLRenderer({canvas:$('#c'),antialias:true,powerPreference:'high-performance'});R.setClearColor(0x7396b8);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(21,2,1,90);
scene.add(new THREE.HemisphereLight(0xfffaf0,0xa9a6bb,2.28));
const sun=new THREE.DirectionalLight(0xffeccb,1.02);sun.position.set(9,15,9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-13,right:13,top:11,bottom:-11,near:1,far:45});sun.shadow.radius=5;sun.shadow.normalBias=.04;sun.shadow.bias=-.0006;scene.add(sun,sun.target);
const town=buildTown(scene);
let px=Math.min(devicePixelRatio||1,1.6);
function size(){const w=innerWidth,h=innerHeight;R.setPixelRatio(px);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}addEventListener('resize',size);size();

// ------------------------------------------------------------------ effects
const pic=(w,fn)=>{const c=document.createElement('canvas');c.width=c.height=w;const x=c.getContext('2d');x.strokeStyle=x.fillStyle='#fff';x.lineCap='round';x.lineJoin='round';fn(x);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
const PIC={lines:pic(128,x=>{x.lineWidth=6;for(const[a,b,c,d]of[[34,22,54,46],[64,8,65,40],[96,24,76,47]]){x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()}}),
  puff:pic(64,x=>{x.beginPath();x.arc(32,32,24,0,7);x.fill()}),z:pic(64,x=>{x.lineWidth=8;x.beginPath();x.moveTo(16,16);x.lineTo(48,16);x.lineTo(16,48);x.lineTo(48,48);x.stroke()}),
  note:pic(64,x=>{x.lineWidth=6;x.beginPath();x.ellipse(22,46,11,8,-.3,0,7);x.fill();x.beginPath();x.moveTo(32,44);x.lineTo(32,12);x.quadraticCurveTo(48,16,48,32);x.stroke()}),
  drop:pic(32,x=>{x.beginPath();x.arc(16,16,9,0,7);x.fill()}),heart:pic(64,x=>{x.beginPath();x.moveTo(32,54);x.bezierCurveTo(-8,26,14,2,32,20);x.bezierCurveTo(50,2,72,26,32,54);x.fill()})};
const fx=[];
function puff(k,p,o={}){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:PIC[k],color:o.c||0xffffff,transparent:true,depthWrite:false,depthTest:k=='puff'||k=='drop'}));m.position.copy(p);scene.add(m);fx.push({m,t:0,d:o.d||.6,s:o.s||.5,v:o.v||V(0,0,0),g:o.g||0,a:o.a??1,r:o.r||0})}
function fxStep(dt){for(let i=fx.length;i--;){const f=fx[i];f.t+=dt;const u=f.t/f.d;if(u>=1){scene.remove(f.m);f.m.material.dispose();fx.splice(i,1);continue}f.v.y-=f.g*dt;f.m.position.addScaledVector(f.v,dt);const s=f.s*(u<.18?u/.18:1);f.m.scale.set(s,s,s);f.m.material.rotation=f.r;f.m.material.opacity=f.a*(u>.6?(1-u)/.4:1)}}

// ------------------------------------------------------------------ props
const items={};
const item=(id,en,mesh,x,y,z,ry,owner)=>{mesh.position.set(x,y,z);mesh.rotation.set(0,ry,id[0]=='f'?1.45:0,'YXZ');scene.add(mesh);items[id]={id,en,mesh,home:{x,y,z,ry,rz:mesh.rotation.z},owner,state:'home',vy:0}};
item('fishS','small fish',fishMesh(.95,0x6d93b4,0xdfe6e6),.87,.47,3.36,.5,'umi');item('fishB','big fish',fishMesh(1.65,0xd0614f,0xeccdbb),1.32,.49,3.28,-1.2,'umi');
const hat=hatMesh();item('hat','hat',hat,0,0,0,0,'umi');items.hat.state='head';items.hat.home.head=true;
const drinks=cups(),DR={};['tea','milk','juice'].forEach((k,i)=>{const m=drinks[k];m.position.set(town.BN.x+[-.72,-.18,.72][i],.6,town.BN.z+(i==1?-.02:.04));scene.add(m);DR[k]={k,m,full:true,x:m.position.x+(k=='milk'?.14:0),z:m.position.z,t:0}});
const news=paper();news.position.set(town.T.x+.02,.905,town.T.z-.3);news.rotation.y=.12;scene.add(news);
const rd=rod();rd.position.set(2.42,.78,3.95);rd.rotation.y=.12;scene.add(rd);
const br=broom();const brHome=()=>{br.position.set(-1.62,.34,-4.7);br.rotation.set(-.2,0,.05)};brHome();scene.add(br);
const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0,0,0),V(0,0,0)]),new THREE.LineBasicMaterial({color:0xe9e6dc}));line.frustumCulled=false;scene.add(line);const float=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),new THREE.MeshLambertMaterial({color:0xd9483b}));scene.add(float);

// ------------------------------------------------------------------ actors
const cat=makeCat();scene.add(cat.root);const cs=soft(0,0,1,1);scene.add(cs);
const K={x:-5.0,z:-.35,y:0,yaw:.75,vy:0,v:0,air:false,mode:'walk',busy:0,meow:0,hold:null,sit:false,wet:0,turn:0,landT:0,stepT:0,boat:false,g:0,pushT:0,pvx:0,pvz:0};
class Npc{constructor(id,name,a,x,z,yaw){Object.assign(this,{id,name,a,x,z,yaw,v:0,gen:null,carry:null,state:'',cool:0,seat:0});scene.add(a.root);this.sh=soft(x,z,1.2,1.2);scene.add(this.sh);this.tag=document.createElement('div');this.tag.className='say';$('#says').append(this.tag);this.sayT=0}
  say(t,d=2.4){this.tag.textContent=t;this.sayT=d;this.tag.classList.add('on')}
  run(g){this.gen=g;this.v=0;this.a.look=null}
  head(){return this.a.B.head.getWorldPosition(V(0,0,0)).add(V(0,.55,0))}
  dist(p){return Math.hypot(p.x-this.x,p.z-this.z)}
  sees(p,r=6){const d=this.dist(p);if(d>r)return false;return d<.9||Math.abs(angDiff(this.yaw,Math.atan2(p.x-this.x,p.z-this.z)))<1.15}}
const umi=new Npc('umi','Mr. Umi',makeUmi(),town.U.x,town.U.z,0),hana=new Npc('hana','Ms. Hana',makeHana(),-3.6,-3.82,0),npcs=[umi,hana];
umi.a.poses.fish0=umi.a.poses.fish;umi.a.B.head.add(hat);hat.position.set(0,.25,-.045);hat.rotation.set(-.3,0,.03);

// ------------------------------------------------------------------ path finding
const GX=-9,GZ=-4.8,CW=.4,NX=48,NZ=23;let grid;
function mkGrid(){grid=new Uint8Array(NX*NZ);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=GX+i*CW,z=GZ+j*CW;if(x>QX-.5||z>QZ-.45||solids.some(s=>(s.rim||s.h)>.15&&x>s.x0-.3&&x<s.x1+.3&&z>s.z0-.3&&z<s.z1+.3))grid[i+j*NX]=1}for(const p of[[2.6,3.45],[-3.6,-3.85]]){}}
mkGrid();
const cell=(x,z)=>{let b=0,m=1e9;for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)if(!grid[i+j*NX]){const d=(GX+i*CW-x)**2+(GZ+j*CW-z)**2;if(d<m){m=d;b=i+j*NX}}return b};
function path(x,z,tx,tz){const a=cell(x,z),b=cell(tx,tz),from=new Int32Array(NX*NZ).fill(-1),cost=new Float32Array(NX*NZ).fill(1e9),q=[a];cost[a]=0;const done=new Uint8Array(NX*NZ);
  while(q.length){let k=0;for(let i=1;i<q.length;i++)if(cost[q[i]]<cost[q[k]])k=i;const c=q.splice(k,1)[0];if(c==b)break;if(done[c])continue;done[c]=1;const i=c%NX,j=c/NX|0;for(let dj=-1;dj<2;dj++)for(let di=-1;di<2;di++){if(!di&&!dj)continue;const u=i+di,v=j+dj;if(u<0||v<0||u>=NX||v>=NZ)continue;const n=u+v*NX;if(grid[n]||(di&&dj&&(grid[i+v*NX]||grid[u+j*NX])))continue;const w=cost[c]+Math.hypot(di,dj);if(w<cost[n]){cost[n]=w;from[n]=c;q.push(n)}}}
  const o=[];for(let c=b;c!=-1&&c!=a;c=from[c])o.push([GX+(c%NX)*CW,GZ+(c/NX|0)*CW]);o.reverse();
  const P=[];let cur=[x,z];const free=(p,q)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.ceil(d/.15);for(let i=0;i<=n;i++){const X=lerp(p[0],q[0],i/n),Z=lerp(p[1],q[1],i/n),g=Math.round((X-GX)/CW)+Math.round((Z-GZ)/CW)*NX;if(grid[g])return false}return true};
  for(let i=0;i<o.length;){let j=o.length-1;while(j>i&&!free(cur,o[j]))j--;P.push(o[j]);cur=o[j];i=j+1}return P}

// ------------------------------------------------------------------ behaviour scripts (one step per frame)
let DT=.016;
function* wait(n,t,pose,each){if(pose)n.a.pose=pose;for(let s=0;s<t;s+=DT){if(each&&each(s)===false)return;yield}}
function* turnTo(n,x,z){const y=Math.atan2(x-n.x,z-n.z);for(let i=0;i<60&&Math.abs(angDiff(n.yaw,y))>.08;i++){n.yaw+=clamp(angDiff(n.yaw,y),-7*DT,7*DT);yield}}
function* toward(n,x,z,sp,stop=.06){let d;while((d=Math.hypot(x-n.x,z-n.z))>stop){const y=Math.atan2(x-n.x,z-n.z),df=angDiff(n.yaw,y);n.yaw+=clamp(df,-8*DT,8*DT);n.v=damp(n.v,sp*clamp(1.3-Math.abs(df),.15,1)*clamp(d*2.2,.35,1),8,DT);const st=Math.min(d,n.v*DT);n.x+=(x-n.x)/d*st;n.z+=(z-n.z)/d*st;yield}}
function* rise(n,pose='idle'){if(!n.seat)return;n.seat=0;const z=n.z+(n==umi?.52:.26),z0=n.z;yield*wait(n,.22,pose,s=>{n.z=lerp(z0,z,Math.min(1,s/.2))});n.z=z}
function* go(n,x,z,sp=1.35,end=true){yield*rise(n);n.a.pose='idle';for(const p of path(n.x,n.z,x,z))yield*toward(n,p[0],p[1],sp,.16);if(end)yield*toward(n,x,z,sp);n.v=0}
const reach=(x,z)=>{const c=cell(x,z);return[GX+(c%NX)*CW,GZ+(c/NX|0)*CW]};
const ipos=i=>i.state=='cat'?K:i.mesh.position;
function toHome(i){const h=i.home;i.state=h.head?'head':'home';if(h.head){umi.a.B.head.add(i.mesh);i.mesh.position.set(0,.25,-.045);i.mesh.rotation.set(-.3,0,.03)}else{scene.attach(i.mesh);i.mesh.position.set(h.x,h.y,h.z);i.mesh.rotation.set(0,h.ry,h.rz,'YXZ')}i.mesh.scale.setScalar(1)}
function give(n,i){if(K.hold==i)K.hold=null;i.state='npc';n.carry=i;n.a.carry=true;n.a.root.add(i.mesh);i.mesh.position.set(0,1.27,.5);i.mesh.rotation.set(0,1.57,0)}
function* bringHome(n,i){if(i.home.head){n.a.carry=false;n.carry=null;n.a.pose='pat';toHome(i);S.sfx('get');yield*wait(n,1.1,'pat');return}
  const[x,z]=reach(i.home.x,i.home.z-.6);yield*go(n,x,z,1.5);yield*turnTo(n,i.home.x,i.home.z);yield*wait(n,.5,'bend');n.a.carry=false;n.carry=null;toHome(i);yield*wait(n,.35)}
function* chase(n,i){n.state='chase';n.a.look=V(0,0,0);S.sfx('oh');n.say(i.id=='hat'?'Hey! My hat!':'Stop! My fish!');puff('lines',n.head(),{s:.8});yield*rise(n,'fright');yield*wait(n,.4,'fright');let t=0;
  while(t<9&&i.state=='cat'){const p=n.dist(K)<1.6?[]:path(n.x,n.z,K.x,K.z);const tx=p.length?p[0][0]:K.x,tz=p.length?p[0][1]:K.z;let s=0;for(const _ of toward(n,tx,tz,3.0,.3)){n.a.look=V(K.x,K.y+.5,K.z);t+=DT;s+=DT;if(n.dist(K)<.95&&K.y<1.2&&i.state=='cat'){give(n,i);n.v=0;S.sfx('drop');n.say('Naughty cat!');scare(n.x,n.z);n.a.look=null;yield*bringHome(n,i);return n.run(n.main())}if(s>.35||i.state!='cat')break;yield}if(!s){t+=DT;yield}}
  n.v=0;if(i.state=='ground'||i.state.startsWith('box'))yield*recover(n,i);else{n.say('Naughty cat!');yield*wait(n,1.8,'fist')}n.a.look=null;n.run(n.main())}
function* recover(n,i){n.state='look';n.say(`Where is my ${i.id=='hat'?'hat':'fish'}?`,2.6);yield*rise(n,i.id=='hat'?'pat':'think');yield*wait(n,1.7,i.id=='hat'?'pat':'think');
  if(i.state=='sea'){n.say(i.id=='hat'?'My hat is in the sea!':'Goodbye, fish!');yield*wait(n,1.6,'wave');toHome(i);S.sfx('splash');return}
  if(i.state=='cat'){if(n.sees(K,9)||n.dist(K)<3)return yield*chase(n,i);n.say('Hmm...');yield*wait(n,1.2,'think');if(i.state=='cat')return}
  const p=i.mesh.position,[x,z]=reach(p.x,p.z);yield*go(n,x,z,1.7);if(i.state=='cat')return;yield*turnTo(n,p.x,p.z);yield*wait(n,.55,'bend');if(i.state=='cat')return;n.say('Here it is!');give(n,i);S.sfx('get');yield*wait(n,.4);yield*bringHome(n,i)}
const lost=n=>Object.values(items).find(i=>i.owner==n.id&&i.state!='home'&&i.state!='head'&&i.state!='npc');
umi.main=function*(){const n=umi;n.state='go';n.a.look=null;
  while(true){let i=lost(n);if(i&&(i.state!='cat'||i.id=='hat'))yield*recover(n,i);
    if(Math.hypot(n.x-town.U.x,n.z-town.U.z)>.1){const[x,z]=reach(town.U.x-.2,town.U.z-.7);yield*go(n,x,z);yield*toward(n,town.U.x,town.U.z,1,.05);n.v=0;n.yaw=damp(n.yaw,0,1,1)}
    for(let k=0;k<40;k++){n.yaw+=angDiff(n.yaw,0)*.15;yield}n.seat=1;n.state='fish';yield*wait(n,first?5:9,'fish');first=false;
    n.say('I’m sleepy...',2.6);yield*wait(n,2,'fish');n.state='nap';let z=0;yield*wait(n,20,'nap',s=>{if(s>z){z+=1.25;puff('z',n.head().add(V(.25,-.3,0)),{s:.24,d:1.7,v:V(.18,.42,0)})}if(items.hat.state!='head'&&s>z-1.2&&(n.hatT=(n.hatT||0)+DT)>1.6){n.hatT=0;return false}});n.hatT=0;n.state='wake';
    if(!lost(n)){n.say('Good morning!');yield*wait(n,1,'fish')}}};let first=true;
function* fright(n){n.state='fright';n.say('Wow! What’s that?!');S.sfx('oh');puff('lines',n.head(),{s:.9});yield*rise(n,'fright');yield*wait(n,1.4,'fright');n.a.look=V(K.x,.5,K.z);yield*turnTo(n,K.x,K.z);n.say('Naughty cat!');yield*wait(n,1.9,'fist');n.a.look=null;n.run(n.main())}
function* guard(n){n.state='guard';n.a.look=V(K.x,K.y+.5,K.z);n.say(rnd()<.5?'No! This is my hat.':'I see you, cat.');yield*wait(n,1.7,'guard',()=>{n.a.look.set(K.x,K.y+.5,K.z)});n.a.look=null;n.state='fish';yield*wait(n,4,'fish');n.run(n.main())}
hana.main=function*(){const n=hana;while(true){yield*refill();
    n.state='go';if(Math.hypot(n.x+3.6,n.z+3.82)>.1){brHome();n.a.tool=null;const[x,z]=reach(-2.7,-4.0);yield*go(n,x,z);yield*toward(n,-3.6,-3.82,1,.05);n.v=0}for(let k=0;k<30;k++){n.yaw+=angDiff(n.yaw,0)*.15;yield}
    n.seat=1;n.state='read';yield*wait(n,12,'read');yield*refill();n.state='go';yield*go(n,-1.7,-4.0);n.a.tool=br;n.state='sweep';
    for(const[x,z]of[[-.6,-2.3],[1.4,-1.2],[-1.9,-.4]]){yield*go(n,x,z,1.2);yield*wait(n,4.2,'sweep',s=>{if((s%.98)<DT)puff('puff',V(n.x+Math.sin(n.yaw)*.75,.1,n.z+Math.cos(n.yaw)*.75),{s:.2,d:.7,a:.35,c:0xd9d2bd,v:V(rnd(-.4,.4),.2,rnd(-.2,.2))})})}
    yield*go(n,-1.7,-4.0);n.a.tool=null;brHome()}};
function* refill(){const n=hana;for(const d of Object.values(DR))if(!d.full){yield*rise(n);if(n.a.tool){n.a.tool=null;brHome()}n.say(`Where is my ${d.k=='tea'?'green tea':d.k=='juice'?'orange juice':'milk'}?`);yield*wait(n,1.4,'think');const[x,z]=reach(d.x,d.z-.75);yield*go(n,x,z);yield*turnTo(n,d.x,d.z);yield*wait(n,1.3,'pour');d.full=true;level(d);S.sfx('lap');n.say('Here you are.')}}
function* shoo(){const n=hana;n.state='shoo';S.sfx('oh');n.say('Oh no! My newspaper!');if(n.dist(news.position)>1.5){if(n.a.tool){n.a.tool=null;brHome()}yield*wait(n,.6,'fright');const[x,z]=reach(-3.6,-3.7);yield*go(n,x,z,2.7);yield*turnTo(n,-3.6,-2.5)}else{puff('lines',n.head(),{s:.8});yield*rise(n,'fright');yield*wait(n,.6,'fright')}
  n.a.look=V(K.x,K.y+.4,K.z);if(onNews()){n.say('Shoo! Shoo!');yield*wait(n,2.6,'shoo',()=>onNews());if(onNews()){scare(n.x,n.z);n.say('I can’t read!')}}yield*wait(n,1.3,'cross');n.a.look=null;n.run(n.main())}
function* hello(n){const st=n.state,seat=n.seat;n.a.look=V(K.x,K.y+.4,K.z);n.say(['Hello, cat!','You are cute!','Good cat.'][rnd(3)|0]);yield*wait(n,1.7,null,()=>{n.a.look.set(K.x,K.y+.4,K.z)});puff('heart',n.head(),{s:.3,d:1,v:V(0,.4,0),c:0xf0a3a0});n.a.look=null;n.run(n.main())}
umi.run(umi.main());hana.run(hana.main());
const onNews=()=>!K.air&&K.y>.8&&Math.hypot(K.x-news.position.x,K.z-news.position.z)<.55;
const level=d=>{const m=d.m;m.rotation.z=d.full?0:d.k=='milk'?1.45:1.5;m.position.y=d.full?.6:.69};
function scare(x,z){const a=Math.atan2(K.x-x,K.z-z);K.pvx=Math.sin(a)*3.6;K.pvz=Math.cos(a)*3.6;K.pushT=.42;K.vy=3.2;K.air=true;K.sit=false;K.busy=0;K.mode='walk';puff('lines',V(K.x,K.y+1.1,K.z),{s:.7})}

// ------------------------------------------------------------------ cat rules
const ground=(x,z,y)=>{let h=(x<QX-.02&&z<QZ+.02)?0:-1.25,o=null;for(const s of solids)if(s.h<=y+.3&&s.h>h&&x>s.x0-.08&&x<s.x1+.08&&z>s.z0-.08&&z<s.z1+.08){h=s.h;o=s}return[h,o]};
const blocked=(x,z,y)=>solids.some(s=>(s.rim||s.h)>y+.3&&(s.boat?y<s.h-.3:1)&&x>s.x0-.2&&x<s.x1+.2&&z>s.z0-.2&&z<s.z1+.2)||x<-13||x>QX+3||z>QZ+3||z<-5;
let capT=0;const cap=(t,ja)=>{$('#cap').textContent=t;$('#cap').classList.add('on');capT=3.2};
const near=(x,z,r)=>{const d=Math.hypot(x-K.x,z-K.z);return d<r&&(d<.55||Math.abs(angDiff(K.yaw,Math.atan2(x-K.x,z-K.z)))<1.5)?d:99};
function option(){ // what the action button would do right now
  if(K.busy>0||K.air||ended)return null;
  if(K.hold){let b=null,q=9;for(const k in town.boxes){const c=town.boxes[k],d=Math.hypot(c.x-K.x,c.z-K.z),e=d+Math.abs(angDiff(K.yaw,Math.atan2(c.x-K.x,c.z-K.z)))*.35;if(d<1.35&&e<q){q=e;b=c}}if(b)return{w:'Put in',k:'box',b};return{w:'Put down',k:'drop'}}
  let best=null,m=9;const t=(d,o)=>{if(d<m){m=d;best=o}};
  for(const i of Object.values(items)){if(i.state=='home'||i.state=='ground'||i.state.startsWith('box')){const p=i.mesh.position;if(Math.abs(p.y-K.y)<.75)t(near(p.x,p.z,1.3),{w:'Get',k:'get',i})}}
  if(items.hat.state=='head'&&K.y>.8){const p=hat.getWorldPosition(V(0,0,0));t(near(p.x,p.z,1.9)*.4,{w:'Get',k:'hat',i:items.hat})}
  for(const d of Object.values(DR))if(d.full&&K.y>-.1)t(near(d.x,d.z,1.25)-(K.y>.4?.2:0),{w:'Drink',k:'drink',d});
  if(K.y<.3)t(near(town.D.x,town.D.z,1.5),{w:'Play',k:'drum'});
  if(best)return best;if(K.boat)return{w:'Sleep',k:'sleep'};return K.sit?{w:'Stand up',k:'up'}:{w:'Sit',k:'sit'}}
let after=null;const act=(mode,t,fn,at)=>{K.mode=mode;K.busy=t;K.v=0;K.sit=false;after={t:at??0,fn}};
const face=(x,z,y=0,r=.72)=>{K.want=Math.atan2(x-K.x,z-K.z);K.aim={x,z,r};K.th=clamp(y-K.y,0,1.1)};
function doAct(){const o=option();if(!o)return;S.start();
  if(o.k=='get'){const p=o.i.mesh.position;face(p.x,p.z,p.y);act('grab',.42,()=>{if(o.i.state=='npc')return;hold(o.i);cap(`I have the ${o.i.en}.`);const n=umi;if(n.state!='nap'&&(n.sees(K,5)||n.dist(K)<2.7)&&!['chase','fright'].includes(n.state))n.run(chase(n,o.i))},.16)}
  if(o.k=='hat'){const p=hat.getWorldPosition(V(0,0,0));face(p.x,p.z,p.y,1.02);if(umi.state!='nap'){if(umi.state!='guard')umi.run(guard(umi));act('grab',.3,()=>{scare(umi.x,umi.z);S.sfx('bad')},.2);return}
    act('grab',.4,()=>{hold(o.i);cap('I have Mr. Umi’s hat!');complete('hat');const a=K.yaw;K.aim=null;K.pvx=-Math.sin(a)*1.7;K.pvz=-Math.cos(a)*1.7;K.pushT=.2},.18)}
  if(o.k=='box'){face(o.b.x,o.b.z,.45,.9);act('grab',.4,()=>{const i=K.hold;if(!i)return;K.hold=null;scene.attach(i.mesh);i.mesh.position.set(o.b.x+rnd(-.12,.12),.75,o.b.z);i.mesh.rotation.set(0,rnd(6),i.id=='hat'?0:1.45,'YXZ');i.state='box:'+o.b.name;i.vy=0;i.floor=i.id=='hat'?.2:.16;S.sfx('drop');cap(`The ${i.en} is in the ${o.b.name} box.`);if(i.id=='fishS'&&o.b.name=='blue')setTimeout(()=>complete('fish'),500)},.18)}
  if(o.k=='drop')act('grab',.3,()=>{drop()},.14);
  if(o.k=='drink'){const d=o.d;face(d.x+(d.k=='milk'?.13:0),d.z+(d.k=='milk'?.08:0),.62,.74);act('drink',1.9,()=>{d.full=false;level(d);if(d.k=='milk'){cap('Milk! It’s delicious.');puff('heart',V(K.x,K.y+1.2,K.z),{s:.3,d:1,v:V(0,.4,0),c:0xf0a3a0});complete('milk')}else{cap(d.k=='tea'?'Green tea! It’s bitter.':'Orange juice! It’s sour.');S.sfx('bad');act('shake',.7,()=>{},.6)}},1.75)}
  if(o.k=='drum'){face(town.D.x,town.D.z,0,.86);act('drum',1.7,()=>{},.1);drumT=1.5}
  if(o.k=='sit'){K.sit=true;K.sitT=0;S.sfx('step')}if(o.k=='up')K.sit=false;
  if(o.k=='sleep')endGame()}
let drumT=0,drumN=0;
function hold(i){i.state='cat';K.hold=i;cat.F.hold.add(i.mesh);if(i.id=='hat'){i.mesh.position.set(0,-.06,.20);i.mesh.rotation.set(.5,0,0)}else{i.mesh.position.set(0,-.02,.0);i.mesh.rotation.set(0,Math.PI/2,0)}S.sfx('get')}
function drop(){const i=K.hold;if(!i)return;K.hold=null;scene.attach(i.mesh);i.state='ground';i.vy=0;const p=i.mesh.position;const g=ground(p.x,p.z,K.y+.2);if(g[0]>K.y+.31||g[0]<-1){}i.floor=null;i.mesh.rotation.set(0,K.yaw+1.57,i.id=='hat'?0:1.45,'YXZ');S.sfx('drop')}
function jump(){if(K.busy>0||K.air||ended)return;K.vy=5.7;K.air=true;K.sit=false;S.sfx('jump')}
function meow(){if(K.meow>0||K.mode=='drink')return;S.start();if(K.hold){drop();cap('Oops!')}K.meow=.55;S.sfx('meow');const h=cat.B.head.getWorldPosition(V(0,0,0));puff('lines',h.add(V(0,.5,0)),{s:.75,d:.5});
  for(const n of npcs)if(n.dist(K)<4&&n.state!='nap'){if(['fish','read'].includes(n.state)&&n.dist(K)<3&&n.cool<=0){n.cool=9;n.run(hello(n))}}}

// ------------------------------------------------------------------ input: hold/tap to walk, buttons, or keyboard
const keys={};let ptr=null,goal=null;const ray=new THREE.Raycaster(),pl=new THREE.Plane(V(0,1,0),0);
addEventListener('keydown',e=>{if(!playing)return;const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();if(e.repeat)return;keys[k]=1;if(k==' ')jump();if(k=='e'||k=='enter'&&document.activeElement===document.body)doAct();if(k=='m'||k=='q')meow()});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;ptr=null});
const cv=$('#c');cv.addEventListener('pointerdown',e=>{if(!playing)return;S.start();document.activeElement?.blur?.();ptr={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(ptr&&ptr.id==e.pointerId){ptr.x=e.clientX;ptr.y=e.clientY}});
const up=e=>{if(ptr&&ptr.id==e.pointerId){if(performance.now()-ptr.t<260)goal={p:pick(ptr.x,ptr.y),t:4};else goal=null;ptr=null}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>ptr=null);cv.addEventListener('contextmenu',e=>e.preventDefault());
function pick(x,y){ray.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),cam);pl.constant=-Math.max(K.y,-.9);const o=V(0,0,0);return ray.ray.intersectPlane(pl,o)?o:V(K.x,0,K.z)}
for(const[id,f]of[['#jump',jump],['#act',doAct],['#meow',meow]])$(id).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();f()});
for(const[id,f]of[['#jump',jump],['#act',doAct],['#meow',meow]])$(id).addEventListener('click',e=>{if(e.detail==0)f()});

// ------------------------------------------------------------------ cat step
const YAW=.36;let T=0,playing=false,ended=false;
function stepCat(dt){let ix=0,iz=0,sp=0;if(playing&&!ended){const kx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),kz=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
    if(kx||kz){const L=Math.hypot(kx,kz),c=Math.cos(YAW),s=Math.sin(YAW);ix=(kx*c+kz*s)/L;iz=(-kx*s+kz*c)/L;sp=keys.shift?1.4:3.6;goal=null}
    else{const p=ptr?pick(ptr.x,ptr.y):goal?.p;if(p){const dx=p.x-K.x,dz=p.z-K.z,d=Math.hypot(dx,dz);if(d>.22){ix=dx/d;iz=dz/d;sp=clamp(d*1.5,.9,3.9)}else goal=null}if(goal&&(goal.t-=dt)<0)goal=null}}
  if(K.busy>0){K.busy-=dt;sp=0;if(after){after.t-=dt;if(after.t<=0){const f=after.fn;after=null;f()}}if(K.aim){const dx=K.aim.x-K.x,dz=K.aim.z-K.z,d=Math.hypot(dx,dz);if(d>K.aim.r){const m=Math.min(3.2*dt,d-K.aim.r),x=K.x+dx/d*m,z=K.z+dz/d*m;if(!blocked(x,z,K.y)&&ground(x,z,K.y)[0]>K.y-.3){K.x=x;K.z=z}}}if(K.busy<=0){K.mode='walk';K.want=null;K.aim=null}}
  if(sp&&K.sit)K.sit=false;
  K.v=damp(K.v,sp,sp>K.v?9:14,dt);K.turn=0;
  const wy=sp?Math.atan2(ix,iz):K.want;if(wy!=null){const d=angDiff(K.yaw,wy),r=clamp(d*11,-10,10);K.yaw+=clamp(r*dt,-Math.abs(d),Math.abs(d));K.turn=r*.35;if(sp&&Math.abs(d)>1.2)K.v*=.9}
  let vx=Math.sin(K.yaw)*K.v,vz=Math.cos(K.yaw)*K.v;if(sp){vx=lerp(vx,ix*K.v,.5);vz=lerp(vz,iz*K.v,.5)}if(K.pushT>0){K.pushT-=dt;vx=K.pvx;vz=K.pvz}
  const nx=K.x+vx*dt,nz=K.z+vz*dt,edge=(x,z)=>!K.air&&K.pushT<=0&&ground(x,z,K.y)[0]<-1&&K.y>-1;
  if(!blocked(nx,K.z,K.y)&&!edge(nx,K.z))K.x=nx;if(!blocked(K.x,nz,K.y)&&!edge(K.x,nz))K.z=nz;
  if(blocked(K.x,K.z,K.y)&&!K.air){let b=1e9,q;for(let a=0;a<6.28;a+=.4)for(let r=.1;r<1.4;r+=.1){const x=K.x+Math.cos(a)*r,z=K.z+Math.sin(a)*r;if(r<b&&!blocked(x,z,K.y)&&ground(x,z,K.y)[0]>-1){b=r;q=[x,z]}}if(q){K.x=damp(K.x,q[0],12,dt);K.z=damp(K.z,q[1],12,dt)}}
  const[g,o]=ground(K.x,K.z,K.y);K.boat=!K.air&&!!o?.boat;
  if(K.air){K.vy-=15.5*dt;K.y+=K.vy*dt;if(K.vy<0&&K.y<=g){if(g<-1.1){splash();return}K.y=g;K.air=false;K.landT=.13;S.sfx('step');puff('puff',V(K.x,K.y+.06,K.z),{s:.3,d:.35,a:.3})}}
  else if(g<K.y-.32){K.air=true;K.vy=0}else K.y=damp(K.y,g,18,dt);
  K.landT-=dt;K.meow-=dt;
  if(K.sit&&(K.sitT+=dt)>.7&&onNews()&&!K.newsed){K.newsed=true;cap('I’m on the newspaper.');complete('news');if(!['shoo'].includes(hana.state))hana.run(shoo())}if(!onNews())K.newsed=false;
  if(drumT>0){drumT-=dt;const n=Math.floor((1.5-drumT)/.33);if(n!=drumN){drumN=n;S.sfx('drum');town.drum.scale.setScalar(1.05);puff('note',V(town.D.x+rnd(-.6,.6),1.7,town.D.z),{s:.34,d:.9,v:V(rnd(-.3,.3),.8,0)});if(n==2){if(umi.state=='nap'){umi.run(fright(umi));complete('drum');cap('Boom! Boom! Good morning, Mr. Umi!')}else{cap('I can play the drum!');if(umi.state=='fish'){umi.say('Good music!')}if(hana.state=='read'||hana.state=='sweep')hana.say('I like music!')}}}}else drumN=0;
  town.drum.scale.setScalar(damp(town.drum.scale.x,1,14,dt));
  const m=K.busy>0?K.mode:K.air?(K.pushT>0?'scared':'air'):K.landT>0&&K.v<1.2?'land':K.sit?'sit':'walk';
  if(m=='walk'&&K.v>.6){K.stepT-=dt*K.v;if(K.stepT<0){K.stepT=.42;S.sfx('step')}}
  cat.look=null;let b=3.4;for(const n of npcs){const d=n.dist(K);if(d<b&&K.v<2){b=d;cat.look=n.a.B.head.getWorldPosition(V(0,0,0))}}
  const by=K.boat?bob:0;cat.root.position.set(K.x,K.y+by,K.z);cat.root.rotation.y=K.yaw;cat.update(dt,{speed:K.air?0:K.v,turn:K.turn,mode:K.mode=='sleep'?'sleep':m,vy:K.vy,meow:K.meow,hold:K.hold,th:K.th||0});
  const[sg]=ground(K.x,K.z,K.y);cs.position.set(K.x,sg+.02+by,K.z);const q=1.15-clamp(K.y-sg,0,1)*.5;cs.scale.set(q*.85,1,q*.85);cs.visible=sg>-1.2}
function splash(){S.sfx('splash');for(let i=0;i<14;i++)puff('drop',V(K.x,-1.1,K.z),{s:rnd(.1,.24),d:.8,g:9,v:V(rnd(-1.6,1.6),rnd(2.5,4.6),rnd(-1.6,1.6)),c:0xd7e6f2});if(K.hold){const i=K.hold;K.hold=null;scene.attach(i.mesh);i.state='sea';i.mesh.position.set(K.x,-1.2,K.z)}K.x=clamp(K.x,-8.6,QX-1);K.z=Math.min(K.z,QZ-1);if(blocked(K.x,K.z,0)){K.x=.2;K.z=2.6}K.y=0;K.vy=0;K.air=false;K.v=0;goal=ptr=null;act('shake',1.25,()=>{for(let i=0;i<12;i++)puff('drop',V(K.x,.6,K.z),{s:.12,d:.6,g:7,v:V(rnd(-2,2),rnd(1,3),rnd(-2,2)),c:0xd7e6f2})},.35);S.sfx('shake');cap('The sea is cold! I don’t like water.')}

// ------------------------------------------------------------------ people step
const PK={};function stepNpc(n,dt){n.cool-=dt;
  if(n==umi&&playing&&!ended){const h=K.hold;if(h&&h.owner=='umi'&&['fish','go','wake'].includes(n.state)&&n.sees(K,5.5))n.run(chase(n,h));else if(n.state=='fish'&&n.cool<=0){const i=lost(n);if(i&&i.state=='ground'&&n.sees(i.mesh.position,5)){n.cool=4;n.run((function*(){yield*recover(n,i);n.run(n.main())})())}}}
  const g=n.gen;g&&g.next();const r=n.a.root;r.position.set(n.x,n.sy=damp(n.sy||0,0,8,dt),n.z);r.rotation.y=n.yaw;if(!n.a.look&&n.state=='read'&&K.y>.7&&n.dist(K)<2.2)n.lk=1;
  n.a.update(dt,n.v);n.sh.position.set(n.x,.014,n.z);
  if(n.a.tool){const A=n.a.B.ahR.getWorldPosition(V(0,0,0)),B=n.a.pose=='sweep'&&n.v<.1?n.a.B.ahL.getWorldPosition(V(0,0,0)):A.clone().add(V(0,1,0)),d=B.sub(A).normalize();n.a.tool.quaternion.setFromUnitVectors(V(0,1,0),d);n.a.tool.position.copy(A).addScaledVector(d,n.a.pose=='sweep'&&n.v<.1?-.62:-.5)}
  if(n.sayT>0){n.sayT-=dt;if(n.sayT<=0)n.tag.classList.remove('on')}
  const p=n.head().project(cam);n.tag.style.transform=`translate(${((p.x+1)/2*innerWidth).toFixed(1)}px,${((1-p.y)/2*innerHeight).toFixed(1)}px) translate(-50%,-100%)`}
function stepItems(dt){for(const i of Object.values(items)){if(i.state=='ground'||i.state.startsWith('box')){const p=i.mesh.position,f=i.floor??(ground(p.x,p.z,p.y)[0]+(i.id=='hat'?.07:.07));i.vy-=14*dt;p.y+=i.vy*dt;if(p.y<f){p.y=f;i.vy=i.vy<-1.5?-i.vy*.25:0;if(f<-1.1){i.state='sea';S.sfx('splash');cap(i.id=='hat'?'The hat is in the sea!':'Goodbye, fish!')}}}else if(i.state=='sea')i.mesh.position.y=-1.17+Math.sin(T*2)*.03}
  const tip=V(0,1.12,2.35).applyMatrix4(rd.matrixWorld),fy=-1.2+Math.sin(T*1.7)*.05-(Math.sin(T*.6)>.93?.12:0);float.position.set(tip.x+.1,fy,tip.z+.35);const a=line.geometry.attributes.position;a.setXYZ(0,tip.x,tip.y,tip.z);a.setXYZ(1,float.position.x,fy+.08,float.position.z);a.needsUpdate=true}

// ------------------------------------------------------------------ camera
const cp={x:-3,z:.4,d:27};let bob=0,endT=0;
function stepCam(dt,snap){const a=cam.aspect,k=snap?1e3:1;let d=clamp(a>1.6?20.3:20.3*Math.pow(1.6/a,.72),20.3,40),tx=clamp(K.x+Math.sin(K.yaw)*K.v*.3,-6.2,6.3),tz=clamp(K.z,-2.6,3.7)-.5,h=.5;
  if(!playing){tx=K.x+(a>1.2?1.9:.2);tz=K.z-(a>1.2?1.35:2.2);d*=.74}
  if(ended){tx=town.boat.position.x-1.2;tz=town.boat.position.z-1.9;d*=1.12}
  if(a>1.1&&playing)tx-=(innerWidth>900?1.0:.4);
  cp.x=damp(cp.x,tx,2.6*k,dt);cp.z=damp(cp.z,tz,2.6*k,dt);cp.d=damp(cp.d,d,2*k,dt);const p=.70;
  cam.position.set(cp.x+Math.sin(YAW)*Math.cos(p)*cp.d,h+Math.sin(p)*cp.d,cp.z+Math.cos(YAW)*Math.cos(p)*cp.d);cam.lookAt(cp.x,h,cp.z)}

// ------------------------------------------------------------------ ending
function endGame(){if(list.length>TASKS.length||done.size==TASKS.length){ended=true;list=[...TASKS,LAST];K.mode='sleep';K.busy=1e9;goal=ptr=null;K.v=0;complete('boat');$('#pad').classList.add('off');cap('Good night!');setTimeout(()=>{S.sfx('boat');town.rope.visible=false;
      umi.run((function*(){umi.a.look=V(0,0,0);umi.say('My boat!');yield*wait(umi,.7,'fright');yield*go(umi,8.9,3.7,3.2);yield*turnTo(umi,12,7);while(1){umi.a.look=town.boat.position.clone();umi.say('Come back, cat!');yield*wait(umi,4,'fist')}})());
      hana.run((function*(){hana.a.look=V(0,0,0);yield*go(hana,6.9,3.6,3.2);yield*turnTo(hana,12,6);while(1){hana.a.look=town.boat.position.clone();hana.say('Goodbye, cat!');yield*wait(hana,4,'wave')}})());endT=.001},1500)}
  else{K.sit=true;K.sitT=0;K.mode='sleep';K.busy=2.2;after={t:2.1,fn(){K.mode='walk'}};cap('I’m not sleepy. I’m busy!')}}
function showEnd(){$('#end').hidden=false;$('#learn').innerHTML=list.map(t=>`<li><span lang="en">${t.en}</span><span lang="ja">${t.ja}</span></li>`).join('');$('#again').focus()}

// ------------------------------------------------------------------ loop
let btn='';
export function step(dt){DT=dt;T+=dt;bob=Math.sin(T*1.5)*.035;town.update(T);const B=town.boat;
  if(endT){endT+=dt;const s=Math.min(endT*.55,2.2)*dt;B.position.x+=s*.95;B.position.z+=s*.1;K.x+=s*.95;K.z+=s*.1;town.wake.position.set(B.position.x,-1.23,B.position.z);if(endT>7.5&&$('#end').hidden)showEnd()}
  B.position.y=-.95+bob;B.rotation.set(Math.sin(T*1.1)*.02,0,Math.sin(T*1.5)*.012);
  if(ended){const by=bob;cat.root.position.set(K.x,K.y+by,K.z);cat.look=null;cat.update(dt,{speed:0,turn:0,mode:'sleep',vy:0,meow:0});cs.position.set(K.x,K.y+.02+by,K.z)}else stepCat(dt);
  npcs.forEach(n=>stepNpc(n,dt));stepItems(dt);fxStep(dt);stepCam(dt);
  if(capT>0&&(capT-=dt)<=0)$('#cap').classList.remove('on');
  const o=playing?option():null,w=o?.w||btn||'Sit';if(w!=btn){btn=w;$('#act b').textContent=w}
  if(playing)S.music(umi.state=='chase'?2:K.hold||K.v>2.6?1:0)}
let last=0,slow=0,fr=0;
function frame(t){const dt=Math.min((t-last)/1000||.016,.05);const raw=t-last;last=t;step(dt);R.render(scene,cam);
  if(raw<200&&++fr>40){slow=damp(slow,raw,1,.05);if(slow>30&&px>.75){px=Math.max(.75,px-.25);slow=0;fr=0;size();if(px<=1){sun.shadow.mapSize.set(1024,1024);sun.shadow.map?.dispose();sun.shadow.map=null}}}
  requestAnimationFrame(frame)}
function play(){playing=true;$('#title').hidden=true;$('#ui').hidden=false;S.start();K.want=null;K.sit=false;cap('じめんを タッチして あるこう。');capT=5;for(const n of npcs)n.sayT=.01}
$('#start').onclick=play;$('#again').onclick=()=>location.reload();
$('#mute').onclick=e=>{const m=e.currentTarget.getAttribute('aria-pressed')!='true';e.currentTarget.setAttribute('aria-pressed',m);e.currentTarget.textContent=m?'Sound off':'Sound on';S.setMute(m)};
$('#fold').onclick=()=>{const f=$('#card').classList.toggle('fold');$('#fold').setAttribute('aria-expanded',!f)};
if(innerWidth<720)$('#card').classList.add('fold');
drawList();K.sit=true;K.sitT=0;stepCam(1,true);
const test=location.hash=='#test';if(!test)requestAnimationFrame(frame);
if(test)Object.assign(window,{G:{K,goto:(x,z)=>{goal={p:V(x,0,z),t:9}},fx,umi,hana,items,DR,town,cat,step,done,list:()=>list,keys,doAct,jump,meow,option,play,R,scene,cam,render:()=>R.render(scene,cam),snap:()=>stepCam(1,true),setCam:(x,z,d)=>{cp.x=x;cp.z=z;cp.d=d;const p=.7;cam.position.set(x+Math.sin(YAW)*Math.cos(p)*d,.5+Math.sin(p)*d,z+Math.cos(YAW)*Math.cos(p)*d);cam.lookAt(x,.5,z)},solids}});
$('#load').hidden=true;window.__t=performance.now();$('#start').hidden=false;
