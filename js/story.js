// The story: who lives in each part of Nagasaki, what they own, and what the cat can do there.
import * as THREE from 'three';
import {V,rnd,clamp,lerp,damp,angDiff,Bag,box,cyl,poly,blob,shade,flat,flat2,soft,label} from './kit.js';
import {makeUmi,makeHana,people,makeCat} from './actors.js';
import {solid,solids,zones,mkGrid,dirty,ground,blocked,inR} from './world.js';
import {E,S,Npc,item,items,toHome,give,letGo,hold,drop,cat,near,scare,puff,hearts,splashAt,complete,isLast,setArea,save,cap,after,wait,turnTo,yawTo,toward,go,goPost,rise,spot,reach,recover,tidy,chase,lost,jumpy,watch,nono,ipos} from './engine.js';
import {buildHarbor,QX,QZ,fishMesh,hatMesh,cups,paper,rod,broom} from './harbor.js';
import {buildSlope,hill,TOP} from './slope.js';
import {buildChina} from './china.js';
import {buildRiver,WY,LY,BZ} from './river.js';
import {rose,lantern,lanternString} from './props.js';
import * as T from './things.js';
const K=E.K,done=E.done,scene=()=>E.scene;
const zone=(q)=>{const z={rect:q.rect,base:q.base,low:q.low,keep:q.keep,sea:q.sea,wy:q.wy,out:q.out,cam:q.cam,id:q.id};zones.push(z);return z};
const place=(m,x,y,z,ry=0)=>{m.position.set(x,y,z);m.rotation.y=ry;scene().add(m);return m};
const box2=(name,en,x,z,y=0,o={})=>{const b={name,en,x,z,y,...o};E.boxes.push(b);return b};
const lookCat=(n,t,pose)=>wait(n,t,pose,()=>{(n.a.look??=V(0,0,0)).set(K.x,K.y+.5,K.z)});
const idle=n=>{n.a.look=null;n.run(n.main())};
export const areas=[];

// =================================================================== 1. the harbour
areas[1]={name:'The Harbor',ja:'みなと',start:[-5,-.35,.75],
  tasks:[{id:'milk',en:'Drink the milk.',ja:'ぎゅうにゅうを のもう。',hint:'白い のみもの。ベンチの 上に あるよ。'},
    {id:'news',en:'Sit on the newspaper.',ja:'しんぶんの 上に すわろう。',hint:'テーブルに ジャンプ！ それから Sit。'},
    {id:'fish',en:'Put the small fish in the blue box.',ja:'小さい さかなを 青い はこに 入れよう。',hint:'小さい さかなは 青い いろ。Umiさんに 気をつけて。'},
    {id:'hat',en:'Get Mr. Umi’s hat.',ja:'Umiさんの ぼうしを とろう。',hint:'Umiさんは ときどき ねむるよ。木の はこに のってみよう。'},
    {id:'drum',en:'Mr. Umi is sleepy. Play the drum!',ja:'Umiさんは ねむそう。たいこを たたこう！',hint:'Umiさんが ねむるまで まとう。'},
    {id:'table',en:'Put the big fish on the table.',ja:'大きい さかなを テーブルに おこう。',hint:'大きい さかなは 赤い いろ。Hanaさんの テーブルへ。'}],
  last:{id:'gate1',en:'Put the newspaper by the gate.',ja:'しんぶんを 門の そばに おこう。',hint:'Hanaさんは 門の カギを もっているよ。'},
  build(){const h=buildHarbor(scene());h.id=1;h.cam=k=>k.z<-4.4?{x:[-6.2,6.3]}:{x:[-6.2,6.3],z:[-3.6,3.7]};const q=zone(h);mkGrid(q);E.cuts.push({...h.cut,test:k=>k.x<30&&k.z<-4.9});
    const umi=new Npc('umi','Mr. Umi',makeUmi(),q,h.U.x,h.U.z,0,{post:{x:h.U.x,z:h.U.z,yaw:0,seat:.52}}),hana=new Npc('hana','Ms. Hana',makeHana(),q,-3.6,-3.82,0,{post:{x:-3.6,z:-3.82,yaw:0,seat:.26}});umi.seat=.52;hana.seat=.26;
    // things
    item('fishS','small fish',fishMesh(.95,0x6d93b4,0xdfe6e6),.87,.47,3.36,.5,{rz:1.45,owner:umi,my:'fish'});item('fishB','big fish',fishMesh(1.65,0xd0614f,0xeccdbb),1.32,.49,3.28,-1.2,{rz:1.45,owner:umi,my:'fish'});
    const hat=item('hat','hat',hatMesh(),0,0,0,0,{owner:umi,task:'hat',say:'I have Mr. Umi’s hat!',hp:[0,-.06,.2],hr:[.5,0,0],near:()=>K.y>.8,canGet:()=>umi.asleep,no(){umi.run((function*(){umi.state='guard';umi.say('No! This is my hat.');yield*lookCat(umi,1.7,'guard');scare(umi.x,umi.z);yield*wait(umi,2,'fish');idle(umi)})())}});hat.home={head:true,bone:umi.a.B.head,p:V(0,.25,-.045),r:[-.3,0,.03]};toHome(hat);
    const pm=paper(),news=item('news','newspaper',pm,h.T.x+.02,.905,h.T.z-.3,.12,{owner:hana,onlyLow:true,reach:1.0,r:2.0,lift:.012,dz:-1.0,hp:[0,-.03,.02],hr:[.15,0,0]});
    const DR={};['tea','milk','juice'].forEach((k,i)=>{const m=cups()[k];place(m,h.BN.x+[-.72,-.18,.72][i],.6,h.BN.z+(i==1?-.02:.04));const d=DR[k]={k,m,full:true,x:m.position.x+(k=='milk'?.14:0),z:m.position.z};
      E.spots.push({w:'Drink',x:d.x,z:d.z,r:1.25,h:.62,ar:.74,mode:'drink',t:1.9,at:1.75,pri:.1,when:()=>d.full,do(){d.full=false;lvl(d);if(k=='milk'){cap('Milk! It’s delicious.');hearts(V(K.x,K.y+1.1,K.z));complete('milk')}else{cap(k=='tea'?'Green tea! It’s bitter.':'Orange juice! It’s sour.');S.sfx('bad');K.busy=.7;K.mode='shake'}}})});
    const lvl=d=>{d.m.rotation.z=d.full?0:d.k=='milk'?1.45:1.5;d.m.position.y=d.full?.6:.69};
    const rd=place(rod(),2.42,.78,3.95,.12),br=broom();const brHome=()=>{br.position.set(-1.62,.34,-4.7);br.rotation.set(-.2,0,.05)};brHome();h.cut.group.parent.add(br);
    const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0,0,0),V(0,0,0)]),new THREE.LineBasicMaterial({color:0xe9e6dc}));line.frustumCulled=false;h.group.add(line);const float=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),new THREE.MeshLambertMaterial({color:0xd9483b}));h.group.add(float);h.group.add(rd,DR.tea.m,DR.milk.m,DR.juice.m);
    for(const k in h.boxes)box2(k,k+' box',h.boxes[k].x,h.boxes[k].z);
    const table={name:'table',en:'table',x:h.T.x,z:h.T.z,y:.9,r:2.1,ar:1.15,px:h.T.x+.3,pz:h.T.z+.3};E.tables.push(table);
    // drum
    let dT=0,dN=0;E.spots.push({w:'Play',x:h.D.x,z:h.D.z,r:1.5,ar:.86,mode:'drum',t:1.7,at:.1,do(){dT=1.5}});
    // people
    let first=true;umi.main=function*(){const n=umi;n.state='go';n.a.look=null;while(true){yield;yield*tidy(n);if(umi.party)return;yield*goPost(n);n.state='post';yield*wait(n,first?5:9,'fish');first=false;n.say('I’m sleepy...',2.6);yield*wait(n,2,'fish');n.asleep=true;let z=0,ht=0;yield*wait(n,20,'nap',s=>{if(s>z){z+=1.25;puff('z',n.head().add(V(.25,-.3,0)),{s:.24,d:1.7,v:V(.18,.42,0)})}if(hat.state!='head'&&(ht+=E.DT)>1.6)return false});n.asleep=false;if(!lost(n)){n.say('Good morning!');yield*wait(n,1,'fish')}}};
    const chores=[[-.6,-2.3],[6.0,.6],[-3.2,2.7]];let ch=0;
    const refill=function*(){const n=hana;for(const d of Object.values(DR))if(!d.full){n.state='go';yield*rise(n);if(n.a.tool){n.a.tool=null;brHome()}n.say(`Where is my ${d.k=='tea'?'green tea':d.k=='juice'?'orange juice':'milk'}?`);yield*wait(n,1.4,'think');const[x,z]=reach(q,d.x,d.z-.75);yield*go(n,x,z);yield*turnTo(n,d.x,d.z);yield*wait(n,1.3,'pour');d.full=true;lvl(d);S.sfx('lap');n.say('Here you are.')}};
    hana.main=function*(){const n=hana;n.state='go';n.a.look=null;while(true){yield;yield*tidy(n);yield*refill();if(n.a.tool){n.a.tool=null;brHome()}yield*goPost(n);n.state='post';yield*wait(n,11,'read');yield*tidy(n);yield*refill();n.state='go';yield*go(n,-1.7,-4.0);n.a.tool=br;
        for(let i=0;i<3;i++){const[x,z]=chores[ch++%3];n.state='go';yield*go(n,x,z,1.2);n.state='post';yield*wait(n,4.2,'sweep',s=>{if((s%.98)<E.DT)puff('puff',V(n.x+Math.sin(n.yaw)*.75,.1,n.z+Math.cos(n.yaw)*.75),{s:.2,d:.7,a:.35,c:0xd9d2bd,v:V(rnd(-.4,.4),.2,rnd(-.2,.2))})});if(lost(n))break}
        n.state='go';yield*go(n,-1.7,-4.0);n.a.tool=null;brHome()}};
    hana.L.stop=i=>i==news?'Hey! My newspaper!':'Hey!';
    const onNews=()=>!K.air&&news.state=='home'&&K.y>.8&&Math.hypot(K.x-pm.position.x,K.z-pm.position.z)<.72;let sat=false;
    const shooCat=function*(){const n=hana;n.state='nono';S.sfx('oh');n.say('Oh no! My newspaper!');if(n.dist(pm.position)>1.7){if(n.a.tool){n.a.tool=null;brHome()}yield*wait(n,.6,'fright');yield*go(n,-3.6,-3.75,2.7);yield*turnTo(n,-3.6,-2.5)}else{puff('lines',n.head(),{s:.8});yield*rise(n,'fright');yield*wait(n,.6,'fright')}
      if(onNews()){n.say('I can’t read!');yield*lookCat(n,2.4,'shoo');if(onNews())scare(n.x,n.z)}yield*wait(n,1.2,'cross');idle(n)};
    const eek=function*(i){const n=hana;n.state='nono';n.lock=true;if(n.a.tool){n.a.tool=null;brHome()}if(n.dist(table)>2.4){n.say('What’s that?');yield*go(n,-3.6,-3.75,2.4);yield*turnTo(n,h.T.x,h.T.z)}else yield*rise(n,'fright');n.lock=true;n.say('Eek! A fish!');S.sfx('oh');puff('lines',n.head(),{s:.9});yield*wait(n,1.8,'fright');complete('table');if(i.state!='ground')return idle(n);n.say('Mr. Umi! Your fish!');give(n,i);yield*wait(n,.6,'idle');const[x,z]=reach(q,i.home.x,i.home.z-.6);yield*go(n,x,z,1.7);yield*wait(n,.5,'bend');n.a.carry=false;n.carry=null;toHome(i);if(!umi.asleep)umi.say('Thank you, Ms. Hana.');idle(n)};
    E.onPut.push((i,b)=>{if(b.name=='blue'&&i.id=='fishS')after(.5,()=>complete('fish'));if(b==table&&i.id=='fishB'&&!hana.lock)hana.run(eek(i));else if(b==table&&i.id!='news'&&hana.state=='post')hana.say('What’s this?')});
    // the gate: the newspaper slides under it and Ms. Hana has the key
    const open=()=>{h.gateS.off=true;h.doors[0].rotation.y=1.9;h.doors[1].rotation.y=-1.9;dirty();mkGrid(q)};areas[1].open=open;let busy=false;
    E.onDrop.push((i,p)=>{if(i!=news||!isLast('gate1')||busy||Math.hypot(p.x-1.5,p.z+5.2)>1.7)return;busy=true;news.state='npc';hana.lock=true;hana.gen=null;
      E.scripts.push((function*(){const x0=p.x,z0=p.z;for(let t=0;t<.9;t+=E.DT){const u=Math.min(1,t/.9),e=u*u*(3-2*u);pm.position.set(lerp(x0,1.45,e),.03,lerp(z0,-7.0,e));pm.rotation.set(0,lerp(pm.rotation.y,.25,.05),0);yield}cap('The newspaper is under the gate!')})());
      hana.run((function*(){const n=hana;n.lock=true;n.state='look';if(n.a.tool){n.a.tool=null;brHome()}n.say('Oh no! My newspaper!');S.sfx('oh');puff('lines',n.head(),{s:.8});yield*rise(n,'fright');yield*wait(n,.9,'fright');yield*go(n,1.5,-4.75,2.6);yield*yawTo(n,Math.PI);n.lock=true;n.say('It’s OK. I have a key.');yield*wait(n,1.5,'offer');S.sfx('key');yield*wait(n,.6,'offer');S.sfx('gate');for(let t=0;t<.9;t+=E.DT){const e=Math.min(1,t/.8);h.doors[0].rotation.y=1.9*e;h.doors[1].rotation.y=-1.9*e;yield}open();yield*go(n,1.5,-6.3,1.4);yield*wait(n,.6,'bend');give(n,news);n.say('Here it is!');complete('gate1');yield*wait(n,.9,'idle');yield*go(n,2.0,-4.2,1.5,false);n.say('Goodbye, cat! Have a nice day!');yield*go(n,h.T.x,h.T.z-1.1,1.5);yield*turnTo(n,h.T.x,h.T.z);yield*wait(n,.5,'offer');n.a.carry=false;n.carry=null;toHome(news);busy=false;idle(n)})())});
    const tip=V(0,0,0);E.onStep.push((dt,t)=>{const B=h.boat;E.bob=Math.sin(t*1.5)*.035;if(!h.group.visible)return;h.update(t);B.position.y=-.95+E.bob;B.rotation.set(Math.sin(t*1.1)*.02,0,Math.sin(t*1.5)*.012);
      if(dT>0){dT-=dt;const n=Math.floor((1.5-dT)/.33);if(n!=dN){dN=n;S.sfx('drum');h.drum.scale.setScalar(1.05);puff('note',V(h.D.x+rnd(-.6,.6),1.7,h.D.z),{s:.34,d:.9,v:V(rnd(-.3,.3),.8,0)});if(n==2){if(umi.asleep){umi.asleep=false;umi.run((function*(){yield*jumpy(umi);complete('drum');umi.a.look=V(K.x,.5,K.z);yield*turnTo(umi,K.x,K.z);umi.say('Good morning, cat...');yield*wait(umi,1.9,'cross');idle(umi)})());cap('Boom! Boom! Good morning, Mr. Umi!')}else{cap('I can play the drum!');if(umi.state=='post')umi.say('Good music!');if(hana.state=='post')hana.say('I like music!')}}}}else dN=0;h.drum.scale.setScalar(damp(h.drum.scale.x,1,14,dt));
      if(K.sit&&K.sitT>.7&&onNews()&&!sat){sat=true;cap('I’m on the newspaper.');complete('news');if(!hana.lock)hana.run(shooCat())}if(!onNews())sat=false;
      rd.updateMatrixWorld();tip.set(0,1.12,2.35).applyMatrix4(rd.matrixWorld);const fy=-1.2+Math.sin(t*1.7)*.05-(Math.sin(t*.6)>.93?.12:0);float.position.set(tip.x+.1,fy,tip.z+.35);const a=line.geometry.attributes.position;a.setXYZ(0,tip.x,tip.y,tip.z);a.setXYZ(1,float.position.x,fy+.08,float.position.z);a.needsUpdate=true});
    umi.run(umi.main());hana.run(hana.main());return{h,q,npcs:[umi,hana],props:[]}}};

// =================================================================== 2. Oura: the slope and the church
areas[2]={name:'Oura Church',ja:'大浦天主堂',start:[1.5,-10.6,Math.PI],stop:{x:-5,z:-12.1,px:-4.9,pz:-10.3},
  tasks:[{id:'bell',en:'Ring the bell.',ja:'ベルを ならそう。',hint:'アイスクリームの おみせに ベルが あるよ。'},
    {id:'ice',en:'Eat some ice cream.',ja:'アイスクリームを 食べよう。',hint:'ベルを ならそう。Emmaさんが アイスを もったら、そばで Meow！ おちた アイスに ちかづいて Eat！'},
    {id:'cap',en:'Get Ken’s cap.',ja:'Kenくんの ぼうしを とろう。',hint:'ボールが さかを ころがると、Kenくんは ひろいに 行くよ。'},
    {id:'photo',en:'Sit by the yellow flowers.',ja:'黄色い 花の そばに すわろう。',hint:'Emmaさんは カメラが すき。'},
    {id:'water',en:'Give water to the white flowers.',ja:'白い 花に 水を あげよう。',hint:'Moriさんが アイスを うっている 間に、じょうろ (watering can) を かりよう。水は 上の ひろばに。'}],
  last:{id:'bag',en:'Take Emma’s red bag to the tram stop.',ja:'Emmaさんの 赤い バッグを でんしゃの えきに もって行こう。',hint:'さかを おりて、線路の そばの えきへ。Emmaさんも 来るよ。',start(){areas[2].emma.run(areas[2].emma.main())}},
  build(){const s=buildSlope(scene());s.id=2;s.cam=k=>k.z<-33?{d:1.16,p:.56,oy:.9,oz:-1.2,x:[-3,6]}:{x:[-8.5,6],z:[-60,-12.6]};s.out=()=>[1.5,-11,0];const q=zone(s);mkGrid(q);const y=hill,C=s.C;
    const mori=new Npc('mori','Ms. Mori',people.mori(),q,5.0,-20.95,-.42,{L:{hi:['Hello, cat!','It’s sunny today.','Do you like ice cream?']}}),ken=new Npc('ken','Ken',people.ken(),q,.2,-32.0,.15,{fast:3.1,L:{hi:['Hi, cat!','Let’s play soccer!','I like soccer.']}}),emma=new Npc('emma','Emma',people.emma(),q,3.2,-34.6,Math.PI,{fast:2.7,L:{hi:['Hello! Nice to meet you!','I’m from Canada.','You are so cute!']}});areas[2].emma=emma;
    // bell
    const bell=s.cart.userData.bell;let bT=0;const bx=C.x-.81,bz=C.z+.3,front=[C.x-1.1,C.z+1.35];
    E.spots.push({w:'Ring',x:bx,z:bz,y:y(bz),r:1.5,h:y(bz)+.9,ar:.75,do(){bT=1.6;S.sfx('bell');puff('note',V(bx,y(bz)+2.2,bz),{s:.35,d:1,v:V(0,.6,0)});cap('Ring, ring!');after(.6,()=>complete('bell'));if(mori.state=='post')mori.say('Ice cream! Ice cream!');if(E.area!=2||E.lastShown||emma.gone)return;
      if(ice.state=='ground'){cap('Find the ice cream on the ground. Walk up to it and press Eat!',4);return}
      if(ice.state=='npc'){cap('Go to Emma and press Meow!',4);return}
      if(emma.state!='buy')order=true;
      cap('Wait for Emma to get her ice cream.',4)
    }});
    const ice=item('ice','ice cream',rose(),2,-9,-25,0,{off:true,eat:true,lift:.06,rz:1.3,eaten(){this.off=true;this.mesh.visible=false;this.state='home';cap('Ice cream! It’s cold and sweet.');hearts(V(K.x,K.y+1.1,K.z));complete('ice')}});ice.mesh.visible=false;ice.mesh.scale.setScalar(1.5);ice.scale=1.5;
    // A bell ring during a photo or bag recovery should still get a customer.
    let order=false;
    const buy=function*(){const n=emma;n.lock=true;n.state='buy';n.a.look=null;n.say('Ice cream? I like ice cream!');yield*go(n,...front,2.0);n.lock=true;yield*turnTo(n,C.x,C.z);mori.run(serve());n.say('Ice cream, please.');yield*wait(n,2.6,'idle');yield*wait(n,2.4,'offer');ice.off=true;ice.mesh.visible=true;ice.state='npc';n.a.B.ahL.add(ice.mesh);ice.mesh.position.set(0,-.02,.06);ice.mesh.rotation.set(-1.2,0,0);n.say('Thank you!');cap('Emma has ice cream! Meow near her!',5);yield*wait(n,2,'ice');n.a.pose='ice';yield*go(n,2.2,-25.4,1.4);yield*yawTo(n,.3);n.state='ice';n.say('It’s delicious!');n.lock=true;yield*wait(n,26,'ice');n.say('I’m full.');ice.mesh.visible=false;ice.state='home';E.scene.attach(ice.mesh);idle(n)};
    const serve=function*(){const n=mori;n.lock=true;n.state='serve';n.say('OK! One ice cream.');yield*turnTo(n,C.x+.1,C.z);yield*wait(n,4.6,'cook');n.say('Here you are.');yield*wait(n,1.4,'offer');n.say('Have a nice day!');yield*wait(n,3.2,'wave',()=>{});idle(n)};
    E.onMeow.push(()=>{if(ice.state!='npc'||emma.dist(K)>3.4)return false;emma.run((function*(){const n=emma;n.lock=true;n.state='sad';n.say('Oh! A cat! ...Oh no!');S.sfx('oh');puff('lines',n.head(),{s:.8});E.scene.attach(ice.mesh);ice.state='ground';ice.off=false;ice.vy=.8;ice.floor=null;// The hand can overlap the cart or watering can while Emma walks.
      // Drop on open pavement, favouring the side facing the cat.
      const p=ice.mesh.position,a=Math.atan2(K.x-n.x,K.z-n.z);
      for(const offset of [0,1,-1,2,-2,Math.PI]){
        const x=n.x+.55*Math.sin(a+offset),z=n.z+.55*Math.cos(a+offset);
        if(blocked(x,z,y(z))||Math.hypot(x-bx,z-bz)<.85||Math.hypot(x-can.mesh.position.x,z-can.mesh.position.z)<.7)continue;
        p.x=x;p.z=z;break
      }
      cap('Walk up to the ice cream and press Eat!',5);
      ice.mesh.rotation.set(0,1,1.3,'YXZ');yield*wait(n,1.4,'fright');n.say('My ice cream...');yield*wait(n,2.6,'think');n.say('It’s OK. You can have it.');n.lock=false;yield*lookCat(n,2,'idle');idle(n)})());return true});
    // watering can
    const can=item('can','watering can',T.wateringCan(),2.7,y(-21.7),-21.7,2.2,{owner:mori,guard:mori,no:'No, no! I need this.',lift:0,r:1.85,hp:[0,-.36,.12],hr:[0,0,0],dz:.7}),wet=u=>{can.full=u;can.mesh.userData.water.visible=u};wet(false);
    E.spots.push({w:'Get water',x:3.0,z:-31.95,y:TOP,r:1.5,ar:.85,h:TOP+.5,mode:'sit',t:1.4,at:1.1,need:i=>i==can&&!can.full,do(){wet(true);S.sfx('water');cap('The watering can is full of water.')}});
    const bed=s.beds[0],drops=()=>{for(let i=0;i<16;i++)after(i*.07,()=>puff('drop',V(bed.x+rnd(-.8,.8),TOP+1.1,bed.z+rnd(-.4,.4)),{s:.12,d:.5,g:7,c:0xbfe0f2}))};
    for(const d of s.beds)E.spots.push({w:'Give water',x:d.x,z:d.z,y:TOP,r:2.1,ar:1.35,h:TOP+.4,t:1.6,at:.3,need:i=>i==can&&can.full,do(){wet(false);S.sfx('water');for(let i=0;i<16;i++)after(i*.07,()=>puff('drop',V(d.x+rnd(-.8,.8),TOP+1.1,d.z+rnd(-.4,.4)),{s:.12,d:.5,g:7,c:0xbfe0f2}));cap(`Water for the ${d.en} flowers!`);if(d.en=='white')after(1.2,()=>{hearts(V(d.x,TOP+.9,d.z),5);complete('water')})}});
    mori.main=function*(){const n=mori;n.state='go';n.a.look=null;while(true){yield;yield*tidy(n);if(can.state=='home')wet(false);yield*goPost(n);n.state='post';for(let i=0;i<4&&!lost(n);i++){yield*wait(n,4,i%2?'idle':'cook')}if(!lost(n)&&rnd()<.5)n.say('It’s hot today.')}};
    // Ken and his ball
    const ball=item('ball','ball',T.footBall(),.2,TOP+.2,-31.6,0,{roll:true,rect:[-15,13,-37.5,-9.9],lift:.2,vx:0,vz:0,keep:true,pushed(){cap('I can kick the ball!');if(!ken.lock&&ken.state!='run'&&ken.state!='chase')ken.run(fetch_())}});
    const kcap=item('cap','cap',T.cap(),0,0,0,0,{owner:ken,task:'cap',say:'I have Ken’s cap!',hp:[0,-.05,.14],hr:[.4,0,0],canGet:()=>ken.state=='crouch'});kcap.home={head:true,bone:ken.a.B.head,p:V(0,.13,-.005),r:[-.1,0,0]};toHome(kcap);
    const fetch_=function*(){const n=ken,z0=ball.mesh.position.z,x0=ball.mesh.position.x;n.state='run';n.a.look=null;S.sfx('oh');n.say('My ball! Wait!');yield*wait(n,.6,'fright');let t=0;while(t<16){const p=ball.mesh.position,sp=Math.hypot(ball.vx||0,ball.vz||0);if(n.dist(p)<1.15&&(sp<1.2||t>12))break;const P=Math.hypot(p.x-n.x,p.z-n.z)<2?[]:E.path(q,n.x,n.z,p.x,p.z)||[],[tx,tz]=P[0]||[p.x,p.z];let u=0;for(const _ of toward(n,tx,tz,3.0,.5)){u+=E.DT;t+=E.DT;if(u>.35)break;yield}if(!u){t+=E.DT;yield}}
      n.v=0;ball.vx=ball.vz=0;const p=ball.mesh.position;yield*turnTo(n,p.x,p.z);const far=Math.hypot(p.x-x0,p.z-z0)>4||p.z>-27;n.state='crouch';if(far)n.say('I’m tired...');yield*wait(n,far?8:2.6,'bend');n.state='run';give(n,ball,1.2,.46);n.say('I have my ball!');yield*wait(n,.5,'idle');yield*home_()};
    const home_=function*(){const n=ken;yield*goPost(n,1.7);n.a.carry=false;n.carry=null;toHome(ball);idle(n)};
    ken.main=function*(){const n=ken;n.state='go';n.a.look=null;while(true){yield;yield*tidy(n);if(n.carry==ball)yield*home_();if(ball.state=='ground'){yield*fetch_();return}yield*goPost(n,1.7);n.state='post';let c=0;yield*wait(n,rnd(9,13),'juggle',()=>{ball.jg=E.T;if(ball.state!='home')return false;const s=Math.max(0,Math.sin(n.a.t*4.2)),u=(n.a.t*4.2/6.283)%1;ball.mesh.position.set(n.x-.12,n.y+.42+Math.abs(Math.sin(n.a.t*2.1-.35))*.62,n.z+.42);ball.mesh.rotation.x=n.a.t*5;ball.low=ball.mesh.position.y});toHomeB();if(ball.state=='home'){n.say(['I can play soccer!','One, two, three!','I’m good at soccer.'][rnd(3)|0]);yield*wait(n,4,'idle')}}};
    const toHomeB=()=>{if(ball.state=='home')ball.mesh.position.set(.2,TOP+.2,-31.6)};
    ken.L.stop=()=>'Hey! My cap!';
    // Emma: pictures of the church and the flowers, then the red bag
    const bag=item('bag','red bag',T.redBag(),5.5,y(-26.2)+.54,-25.75,-1.57,{owner:emma,my:'bag',reach:1.0,lift:0,hp:[0,-.46,.1],hr:[0,1.57,0],dx:-.95,dz:0});
    const flash=document.querySelector('#flash');const snapshot=()=>{S.sfx('photo');flash.classList.remove('on');void flash.offsetWidth;flash.classList.add('on')};
    let still=0;emma.main=function*(){const n=emma;n.a.look=null;n.state='go';let i=0;while(true){yield;yield*tidy(n);
        if(E.lastShown&&!done.has('bag')&&E.area==2){n.post={x:4.7,z:-26.6,yaw:0};n.say('The tram is coming soon.',3);yield*goPost(n,1.7);n.state='post';yield*wait(n,6,'idle');n.say('It’s time to go.');yield*wait(n,5,'think');continue}
        n.post=[{x:3.2,z:-34.6,yaw:Math.PI},{x:5.5,z:-32.5,yaw:1.75},{x:1.6,z:-29.4,yaw:0}][i++%3];yield*goPost(n,1.4);n.state='post';const L=['This church is beautiful!','I like yellow flowers.','What a nice view!'][(i-1)%3];n.say(L,3);yield*wait(n,4,'photo');if(E.playing&&n.dist(K)<14&&E.area==2)S.sfx('photo');puff('star',n.head().add(V(0,-.5,0)),{s:.6,d:.25});yield*wait(n,2,'idle');if((i-1)%3==1)n.say('A cat and flowers... That’s a nice picture!',3.4);yield*wait(n,4,'photo');if(lost(n))continue;yield*wait(n,3,'idle')}};
    const pic=function*(){const n=emma,f=s.beds[1];n.lock=true;n.state='pic';n.say('Oh! A cat and yellow flowers!');yield*go(n,4.9,-32.9,2.4);n.lock=true;for(let k=0;k<3;k++){n.a.look=V(K.x,K.y+.4,K.z);yield*turnTo(n,K.x,K.z);if(!sitting()){n.say('Come back, cat!');yield*wait(n,1.6,'idle');return idle(n)}if(k==0){n.say('Smile! One, two, three!');yield*wait(n,2.2,'photo')}}
      snapshot();hearts(V(K.x,K.y+1.1,K.z),4);complete('photo');yield*wait(n,.8,'photo');n.say('You are a star! Thank you!');yield*lookCat(n,2.4,'clap');idle(n)};
    const fl=s.beds[1],sitting=()=>K.sit&&Math.abs(K.x-fl.x)<2.3&&Math.abs(K.z-fl.z)<1.75;let fin=false;
    E.onStep.push(dt=>{if(!s.group.visible)return;bT-=dt;if(ball.state=='home'&&ball.jg<E.T-.1&&ball.mesh.position.y>TOP+.2)ball.mesh.position.y=Math.max(TOP+.2,ball.mesh.position.y-3*dt);bell.rotation.z=bT>0?Math.sin(bT*22)*.5*Math.min(1,bT):0;
      if(order&&E.area==2&&!E.lastShown&&!emma.lock&&emma.state=='post'&&ice.state=='home'){
        order=false;emma.run(buy());emma.lock=true
      }
      still=sitting()?still+dt:0;if(still>.9&&!done.has('photo')&&!emma.lock&&emma.state=='post')emma.run(pic());
      if(!fin&&isLast('bag')&&bag.state=='cat'&&K.x<-.4&&K.x>-10.5&&K.z>-13.6&&K.z<-9.4&&!K.air){fin=true;bagEnd();emma.lock=true}});
    const bagEnd=()=>{const n=emma;n.run((function*(){n.lock=true;n.state='tram';n.say('My bag! Wait, please!');E.tram.come(2);const[x,z]=reach(q,-3.4,-10.3);yield*go(n,x,z,3.4);yield*turnTo(n,K.x,K.z);if(bag.state=='cat')drop(true);give(n,bag,1.0,.3);S.sfx('get');n.say('My bag! Thank you, cat.');yield*wait(n,1.6,'idle');yield*yawTo(n,Math.PI);n.say('Oh! The tram is here!');complete('bag');while(!E.tram.here)yield;yield*wait(n,1.3,'idle');yield*go(n,-4.9,-10.5,1.5);yield*yawTo(n,Math.PI);n.say('Let’s go!');yield*wait(n,.6,'idle');n.gone=true;n.show(false);E.tram.rider=n;E.tram.open=true;cap('The tram is here. Get on!',5)})())};
    areas[2].skip=()=>{fin=true;emma.gone=true;emma.show(false)};
    for(const n of[mori,ken,emma])n.run(n.main());return{h:s,q,npcs:[mori,ken,emma],props:[can,ball,bag,ice]}}};

// =================================================================== 3. Shinchi Chinatown
areas[3]={name:'Chinatown',ja:'新地中華街',start:[50.6,-9.75,0],stop:{x:50.5,z:-11.6,px:50.6,pz:-9.8},
  tasks:[{id:'bun',en:'Eat a hot bun.',ja:'あつい まんじゅうを 食べよう。',hint:'Linさんが 見ているよ。Linさんの おたま (ladle) を もって にげてみよう。'},
    {id:'lantern',en:'Put two yellow lanterns in the basket.',ja:'黄色い ちょうちんを 2つ かごに 入れよう。',hint:'Aoiさんは ちょうちんを もっている。大きな 音に びっくりするかも。'},
    {id:'tiger',en:'Put the tiger by the west gate.',ja:'トラを 西の 門の そばに おこう。',hint:'まん中の コンパスを 見よう。W は west（西）。'},
    {id:'shrimp',en:'Put the shrimp in the pot.',ja:'エビを なべに 入れよう。',hint:'長崎ちゃんぽんを つくろう！ Linさんが いない ときに。'},
    {id:'dance',en:'Dance with the dragon.',ja:'りゅうと いっしょに おどろう。',hint:'こうえんに 行こう。みんなが 見に 来るよ。'}],
  last:{id:'gate2',en:'Take Mr. Lin’s lunch box to the north gate.',ja:'Linさんの おべんとうを 北の 門に もって行こう。',hint:'門の まえに おいてみよう。Linさんが じてんしゃを うごかすよ。',start(){areas[3].lunch()}},
  build(){const c=buildChina(scene());c.id=3;c.out=()=>[60,-37,0];c.cam=k=>({x:[46,72.5],z:[-60,-11]});const q=zone(c);mkGrid(q);E.cuts.push({...c.cut,test:k=>k.x>55&&k.x<72&&k.z<-26.6&&k.z>-46},{...c.cutS,test:k=>k.x>50&&k.x<70&&k.z<-13.4&&k.z>-21},{...c.cutN,test:k=>k.x>50&&k.x<70&&k.z<-37.6&&k.z>-47});const CT=c.CT;
    const lin=new Npc('lin','Mr. Lin',people.lin(),q,CT.x,-27.95,0,{fast:2.9,L:{hi:['Hello, cat!','Are you hungry?','I can cook champon.']}}),aoi=new Npc('aoi','Aoi',people.aoi(),q,60.4,-30.0,0,{chat:false,L:{}}),taku=new Npc('taku','Taku',people.taku(),q,51.3,-17.6,-.9,{L:{hi:['Hi! I’m Taku.','Can you dance?','I play the drum!']}});
    // Mr. Lin's counter
    const ladle=item('ladle','ladle',T.ladle(),55.05,.90,-26.78,1.2,{owner:lin,reach:1.1,r:1.9,lift:.02,dz:-1.1,hp:[0,-.12,.05]});
    const steam=[52.45,54.65];let sT=0;const atPost=()=>lin.on&&!lin.lock&&lin.state=='post';
    E.spots.push({w:'Eat',x:52.45,z:-27,r:1.9,ar:1.0,h:.9,mode:'drink',t:1.8,at:1.6,guard:lin,gr:3.4,no:'No, no! It’s for customers!',do(){cap('A hot bun! It’s hot and soft.');hearts(V(K.x,K.y+1.1,K.z));complete('bun')}});
    const foods=['shrimp','banana','carrot'];foods.forEach((k,i)=>item(k,k,T.food(k),65.5+i*.72,.71,-17.6,.6,{lift:.02,keep:true,reach:.9,r:1.9}));
    E.spots.push({w:'Put in',x:54.65,z:-27,r:1.9,ar:1.0,h:.95,need:i=>foods.includes(i.id),guard:lin,gr:3.4,no:'No, no! This is hot!',do(){const i=K.hold;K.hold=null;S.sfx('lap');i.state='npc';i.mesh.visible=false;for(let k=0;k<8;k++)puff('drop',V(54.65,1.2,-27),{s:.12,d:.5,g:7,v:V(rnd(-1,1),rnd(1.5,2.5),rnd(-1,1)),c:0xf0e4bc});cap(`The ${i.en} is in the pot!`);if(i.id=='shrimp'){pot=true;complete('shrimp')}else pot='bad:'+i.en;after(18,()=>{toHome(i);i.mesh.visible=true})}});let pot=null;
    lin.main=function*(){const n=lin;n.state='go';n.a.look=null;while(true){yield;yield*tidy(n);yield*goPost(n,1.5);n.state='post';if(pot===true){pot=null;n.say('Wow! Shrimp! It’s delicious champon!',3.4);yield*wait(n,2.6,'cheer')}else if(pot){n.say(`A ${pot.slice(4)}?! Not in my champon!`,3.4);pot=null;yield*wait(n,2.6,'think')}
        for(let i=0;i<4&&!lost(n)&&!pot;i++)yield*wait(n,4,i%2?'idle':'cook');if(!lost(n)&&!pot&&rnd()<.6)n.say(['Hot buns! Hot buns!','Champon! It’s delicious!','Welcome!'][rnd(3)|0])}};
    lin.L.stop=i=>i==ladle?'Hey! My ladle!':'Hey! My lunch box!';lin.L.where=i=>i==ladle?'Where is my ladle?':'Where is my lunch?';
    // Aoi and the lanterns
    const LC=['yellow','red','yellow','yellow'],Ls=LC.map((k,i)=>{const o=item('lan'+i,k+' lantern',T.lanternItem(k=='red'?0xc9432f:0xe8b93a),60,-9,-30,0,{off:true,lift:.2,keep:true,hp:[0,-.27,.03]});o.mesh.visible=false;return o});let cur=0;const bk=T.basket();place(bk,58.7,0,-27.5);c.group.add(bk);solid(58.7,-27.5,1.0,1.0,.08,{rim:.38});box2('basket','basket',58.7,-27.5,0,{floor:.07,r:1.5});
    const inB=()=>Ls.filter(l=>l.state=='box:basket'&&l.en=='yellow lantern').length;
    const take=()=>{for(let j=0;j<Ls.length&&Ls[cur%Ls.length].state!='home';j++)cur++;const l=Ls[cur%Ls.length];if(!l||l.state!='home')return null;l.mesh.visible=true;l.state='npc';aoi.held=l;aoi.a.root.add(l.mesh);l.mesh.position.set(0,2.32,.36);l.mesh.rotation.set(0,0,0);return l};
    const LAD={p:[60.4,.78,-30.22],yaw:.35};
    aoi.main=function*(){const n=aoi;n.a.look=null;while(true){yield;if(aoi.fix==null){n.state='go';yield*goAoi()}n.state='post';if(!aoi.held&&inB()<2)take();n.say(aoi.held?`This is a ${aoi.held.en}.`:'I like lanterns.',2.8);yield*wait(n,7,'ladder');if(Ls.some(l=>l.state=='ground')&&!K.hold){const l=Ls.find(l=>l.state=='ground');if(l.gt&&E.T-l.gt>7)yield*pickUp(l)}}};
    const goAoi=function*(){const n=aoi;const[x,z]=reach(q,60.4,-29.2);yield*go(n,x,z,1.6);yield*turnTo(n,60.4,-30.3);n.fix=LAD};
    const pickUp=function*(l){const n=aoi;n.state='go';n.fix=null;n.put(...reach(q,60.4,-29.2),0,0);n.say(`My ${l.en}!`);const p=l.mesh.position;yield*go(n,...reach(q,p.x,p.z),1.9);if(l.state=='ground'){yield*wait(n,.5,'bend');if(l.state=='ground'){l.state='home';l.mesh.visible=false;l.off=true;n.say('Here it is!')}}yield*goAoi()};
    E.onDrop.push(i=>{if(Ls.includes(i))i.gt=E.T});
    E.onPut.push((i,b)=>{if(b.name=='basket'&&Ls.includes(i)){if(i.en[0]=='r'){aoi.say('That’s a red lantern.');return}const n=inB();cap(n==1?'One yellow lantern!':'Two yellow lanterns!');if(n>=2){after(.5,()=>complete('lantern'));aoi.say('Thank you, cat!')}}});
    let gT=0;E.spots.push({w:'Hit',x:64,z:-24.2,r:1.9,ar:.9,h:.7,do(){gT=2.4;S.sfx('gong');for(let i=0;i<4;i++)puff('lines',V(64+rnd(-.6,.6),1.9,-24.2),{s:.6,d:.7});cap('Gong!');
        if(aoi.state=='post'&&aoi.fix){const l=aoi.held;aoi.run((function*(){const n=aoi;n.state='fright';n.say('Eek! What’s that?!');S.sfx('oh');puff('lines',n.head(),{s:.9});if(l){aoi.held=null;E.scene.attach(l.mesh);l.mesh.position.set(60.75,2.1,-29.3);l.mesh.rotation.set(0,rnd(6),.3);l.state='ground';l.off=false;l.vy=1;l.floor=null;l.gt=E.T;cur++}yield*wait(n,1.6,'fright');if(l){n.say(`Oh no! My ${l.en}!`);yield*wait(n,2.4,'think')}idle(n)})())}
        if(atPost())lin.say('Lunch time?');if(taku.state=='post')taku.say('Wow! It’s loud!')}});
    // toys of the four gates
    ['tiger','dragon','bird','turtle'].forEach((k,i)=>item(k,k,T.toy(k),67.65+i*.63,.71,-26.85,.25,{lift:0,keep:true,reach:.9,r:1.9,hp:[0,-.2,.12],hr:[0,1.2,0],task3:1}));
    E.onDrop.push((i,p)=>{if(!i.task3)return;for(const g in c.gates){const o=c.gates[g];if(Math.hypot(p.x-o.x,p.z-o.z)<2.7){cap(`The ${i.en} is by the ${g} gate.`);if(i.id=='tiger'&&g=='west'){hearts(V(p.x,p.y+.5,p.z),3);complete('tiger')}else S.sfx('bad');return}}});
    // dragon dance
    const head=T.dragonHead(),bits=Array.from({length:7},(_,i)=>T.dragonBit(i));const dr=new THREE.Group();dr.add(head,...bits);c.group.add(dr);const rest=()=>{head.position.set(49.3,.84,-17.4);head.rotation.set(0,.6,0);bits.forEach((b,i)=>{b.position.set(48.95-i*.13,.80+(i%2)*.02,-17.5);b.rotation.set(0,1.3,0)})};rest();const dm=T.drumSmall();place(dm,50.75,0,-17.15);c.group.add(dm);solid(50.75,-17.15,.75,.75,.95);
    let trail=[],D=null;const crowd=(n,x,z)=>{if(!n.on||n.lock||n.gone)return;n.run((function*(){n.lock=true;n.state='look';n.say('A dragon dance! Let’s go!');if(n==aoi){n.fix=null;n.put(...reach(q,60.4,-29.2),0,0)}yield*wait(n,.6,'cheer');yield*go(n,x,z,2.8);n.lock=true;yield*turnTo(n,51,-19);while(D&&D.t<22)yield*lookCat(n,.4,'clap');n.lock=false;n.say('That was fun!');yield*wait(n,1.4,'clap');idle(n)})())};
    E.spots.push({w:'Dance',x:49.1,z:-17.4,r:2.1,ar:.95,h:.7,when:()=>!D,do(){D={t:0,m:0,beat:0};K.dragon=true;trail=[];cap('Dance! Walk and jump!',4);taku.run((function*(){const n=taku;n.lock=true;n.state='beat';n.say('Let’s dance!');yield*go(n,51.45,-17.55,2);yield*yawTo(n,-1.2);while(D){n.a.pose='beat';n.a.look=V(K.x,K.y+.5,K.z);yield}n.say('You are a good dancer!');yield*wait(n,2.5,'clap');idle(n)})());crowd(lin,54.0,-21.2);crowd(aoi,55.4,-20.2)}});
    taku.main=function*(){const n=taku;n.state='go';n.a.look=null;while(true){yield;yield*goPost(n);n.state='post';n.say(['One, two, three, four!','I can play the drum.'][rnd(2)|0]);yield*wait(n,5,'beat',s=>{if(n.dist(K)<11&&(s%.45)<E.DT&&E.playing&&E.area==3)S.sfx('lap')});yield*wait(n,4,'idle')}};
    // the lunch box, the bicycle and the north gate
    const lunch=item('lunch','lunch box',T.lunch(),51.75,.9,-26.85,.3,{owner:lin,reach:1.1,r:1.9,lift:0,dz:-1.1,off:true,hp:[0,-.2,.12],hr:[0,0,0]});lunch.mesh.visible=false;let fin=false;
    areas[3].lunch=()=>{lunch.off=false;lunch.mesh.visible=true;after(.5,()=>{lin.say('It’s lunch time! I’m hungry.',3.2)})};
    const clear=()=>{c.blockS.off=true;c.bike.position.set(-1.72,0,-.95);c.bike.rotation.y=1.45;if(!clear.d){clear.d=true;for(const x of[-1.6,1.55])solid(60+x,-40.2,.95,.3,.8)}dirty();mkGrid(q)};areas[3].open=clear;areas[3].lunchOff=()=>{lunch.off=true;lunch.mesh.visible=false};
    E.onDrop.push((i,p)=>{if(i!=lunch||fin||!isLast('gate2')||p.z>-35.6||Math.abs(p.x-60)>3)return;fin=true;lunch.state='npc';E.scripts.push((function*(){const x0=p.x,z0=p.z,m=lunch.mesh;for(let t=0;t<1;t+=E.DT){const e=Math.min(1,t);m.position.set(lerp(x0,60,e),Math.sin(e*Math.PI)*.1,lerp(z0,-41.7,e*e*(3-2*e)));m.rotation.set(0,m.rotation.y+.02,0);yield}cap('The lunch box is behind the bicycle!')})());
      lin.run((function*(){const n=lin;n.lock=true;n.state='look';n.say('Wait! My lunch box!');S.sfx('oh');yield*wait(n,.5,'fright');yield*go(n,60.2,-38.9,3.2);yield*yawTo(n,Math.PI);n.say('A bicycle? I can move it.');yield*wait(n,1.4,'think');S.sfx('gate');const b=c.bike;yield*wait(n,1.3,'bend',t=>{const e=Math.min(1,t/1.2);b.position.set(-1.72*e,0,-.95*e);b.rotation.y=1.45*e});clear();yield*go(n,60,-41.0,1.5);yield*wait(n,.6,'bend');give(n,lunch);S.sfx('get');n.say('My lunch box! I’m happy.');complete('gate2');yield*wait(n,1.4,'idle');n.say('The river is this way, cat. See you!',3.6);yield*go(n,61.3,-37.5,1.5,false);yield*go(n,...reach(q,CT.x,-27.95),1.6);n.a.carry=false;n.carry=null;areas[3].lunchOff();idle(n)})())});
    E.onStep.push((dt,t)=>{if(!c.group.visible)return;gT-=dt;c.gong.rotation.x=gT>0?Math.sin(gT*13)*.28*gT/2.4:0;sT-=dt;if(sT<0){sT=.45;for(const x of steam)puff('puff',V(x+rnd(-.2,.2),1.3,-27),{s:rnd(.3,.5),d:1.6,a:.28,v:V(rnd(-.1,.1),.6,0)})}
      if(D){D.t+=dt;D.m+=K.v*dt;const h=ground(K.x,K.z,K.y)[0];if((D.beat-=dt)<0){D.beat=.42;S.sfx('drum');if(rnd()<.5)puff('note',V(taku.x,2.2,taku.z),{s:.3,d:.9,v:V(rnd(-.4,.4),.7,0)})}const p=[K.x,K.y,K.z,K.yaw];if(!trail.length||Math.hypot(trail[0][0]-p[0],trail[0][2]-p[2])>.05||Math.abs(trail[0][1]-p[1])>.06)trail.unshift(p);if(trail.length>90)trail.length=90;const f=.02;head.position.set(K.x+Math.sin(K.yaw)*.18,K.y+.72+Math.sin(t*8)*.05,K.z+Math.cos(K.yaw)*.18);head.rotation.set(.1,K.yaw+Math.sin(t*5)*.25,Math.sin(t*6)*.12);
        bits.forEach((b,i)=>{const q0=trail[Math.min(trail.length-1,Math.round(5+i*6.2))]||p,behind=Math.max(0,5+i*6.2-trail.length+1)*.05;b.position.set(q0[0]-Math.sin(q0[3])*behind,q0[1]+.42+Math.sin(t*8-i*.8)*.1-i*.02,q0[2]-Math.cos(q0[3])*behind);b.rotation.set(0,q0[3],Math.sin(t*6-i)*.14)});
        if(D.m>14&&!D.ok){D.ok=true;hearts(V(K.x,K.y+1.4,K.z),5);complete('dance');cap('I can dance!')}
        if(D.t>22||K.x>57.5||K.x<40.5||K.z<-24.5||K.z>-14.3){D=null;K.dragon=false;rest();if(!done.has('dance'))cap('Dance in the park!')}}});
    for(const n of[lin,aoi,taku])n.run(n.main());return{h:c,q,npcs:[lin,aoi,taku],props:[]}}};

// =================================================================== 4. The river and Megane Bridge
areas[4]={name:'Megane Bridge',ja:'めがね橋',start:[60,-45.6,Math.PI],stop:{x:50.7,z:-54.2,px:50.8,pz:-52.4},
  tasks:[{id:'heart',en:'Find the heart stone.',ja:'ハートの 石を 見つけよう。',hint:'川の よこの かいだんを おりて、石の かべを 見よう。'},
    {id:'stones',en:'Cross the river on the stones.',ja:'石の 上を 歩いて 川を わたろう。',hint:'石から 石へ。ゆっくり まっすぐ。'},
    {id:'turtle',en:'Say hello to the turtle.',ja:'カメに あいさつしよう。',hint:'カメは 川の 中の 石に いるよ。ちかくで Meow！'},
    {id:'bread',en:'Give some bread to the fish.',ja:'さかなに パンを あげよう。',hint:'Okaさんが 川を 見ている 間に。パンを もって 川の そばへ。'},
    {id:'paint',en:'Make a picture with your feet.',ja:'足で 絵を かこう。',hint:'えのぐを ふんで、白い 紙の 上を 歩こう。Soraさんが さかなを 見ている 間に！'}],
  last:{id:'castella',en:'Take the big castella to the tram stop.',ja:'大きい カステラを でんしゃの えきに もって行こう。',hint:'みんなは 絵を 見ているよ。今！ おなかを すかせた だれかが まっている…',start(){areas[4].show()}},
  build(){const r=buildRiver(scene());r.id=4;r.sea=(x,z,h)=>h<-2.8;r.wy=WY;r.out=(x,z)=>[x<65.7?60.2:71.2,clamp(z,-86,-66.6),LY];r.cam=k=>({x:[46.5,73],z:[-84,-46]});const q=zone(r);mkGrid(q);E.cuts.push({...r.cut,test:k=>k.x>50&&k.z<-41&&k.z>-57},{...r.cut2,test:k=>k.x>40&&k.z<-50.2&&k.z>-57.5});const CT=r.CT;
    const kato=new Npc('kato','Mr. Kato',people.kato(),q,CT.x,-76.3,0,{fast:2.6,L:{hi:['Hello! Castella is sweet.','Welcome to Megane Bridge!']}}),sora=new Npc('sora','Sora',people.sora(),q,54.35,-68.1,2.14,{L:{hi:['Hello, cat. I’m an artist.','I like this bridge.']}}),oka=new Npc('oka','Mr. Oka',people.oka(),q,56.1,-62.5,0,{post:{x:56.1,z:-62.55,yaw:0,seat:.6},seat:.6,L:{hi:['Good morning, cat.','I come here every day.']}});
    // heart stone
    const hx=r.heart.position;let hT=0;E.spots.push({w:'Touch',x:59.7,z:hx.z,fx:59.5,y:LY,dy:.6,r:1.5,ar:.7,h:LY+.8,mode:'grab',t:.8,at:.4,do(){hT=6;S.sfx('get');hearts(V(59.8,-1.2,hx.z),7);cap('I found the heart stone!');complete('heart')}});
    // turtle
    const tu=place(T.turtle(),67.9,WY+.23,-71.0,2.6);r.group.add(tu);let tT=0;E.onMeow.push(()=>{if(Math.hypot(K.x-67.9,K.z+71)>3.9||K.y>-1.4)return false;tT=2.6;after(.5,()=>{hearts(V(67.9,WY+.9,-71),3);cap('Hello, turtle!');complete('turtle')});return true});
    // koi
    const F=[[0xf4f1e8,0xd8532f],[0xe8822f],[0xf4f1e8,0x3a3d42],[0xd8532f],[0xe9b93a],[0xf4f1e8,0xe8822f],[0x4a5054],[0xe8822f],[0xf4f1e8,0xd8532f],[0xd8532f,0xf4f1e8]].map((k,i)=>{const m=T.koi(...k);m.userData.p={a:i*.63,r:rnd(1.2,3),cx:rnd(63.5,68.5),cz:rnd(-85,-65.5),s:rnd(.25,.5)*(i%2?1:-1)};m.position.set(66,WY-.16,-70);r.group.add(m);return m});let food=null;
    // bread
    const bread=item('bread','bread',T.food('bread'),56.95,.56,-62.55,.4,{owner:oka,guard:oka,gr:2.9,no:'No, no. This is for the fish.',lift:0,reach:.9,r:1.9});
    const feed=()=>{if(K.hold!==bread)return;const i=K.hold;K.hold=null;E.scene.attach(i.mesh);i.state='npc';const e=K.x<65.7?1:-1,x=clamp(K.x+Math.sin(K.yaw)*1.4+(K.x<61.2||K.x>70.3?e*1.1:0),62,69.5),z=K.z+Math.cos(K.yaw)*1.2-(Math.abs(K.z-r.SZ)<.6?1:0);splashAt(x,WY,z,8);i.mesh.visible=false;food={x,z,t:18};cap('Here you are, fish!');after(1.6,()=>{complete('bread');gather()});after(30,()=>{if(i.state=='npc'){toHome(i);i.mesh.visible=true}})};
    E.specials.push(()=>K.hold==bread&&K.y<-1.3?{w:'Give',k:'do',fn(){K.want=K.yaw;K.busy=.5;K.mode='grab';after(.2,feed)}}:null);
    const look=(n,z,line)=>{if(n.lock||n.gone)return;n.run((function*(){yield*watch(n,58.75,z,14,line,'idle',62,z);n.a.look=null;n.say('Beautiful!');yield*wait(n,.8,'clap');idle(n)})())};
    const gather=()=>{oka.lock=false;look(sora,-70.2,'Wow! Look at the fish!');after(.7,()=>look(oka,-67.2,'So many fish!'))};
    oka.main=function*(){const n=oka;n.a.look=null;n.state='go';while(true){yield;yield*tidy(n);yield*goPost(n,1.1);n.state='post';yield*wait(n,9,'sitrest');if(lost(n))continue;n.say('I like the river.');yield*wait(n,1.4,'sitrest');n.state='river';yield*go(n,58.75,-67.4,1.25);yield*yawTo(n,1.57);n.say('Good morning, fish!');yield*wait(n,8,'idle')}};
    oka.L.stop=()=>'Oh! My bread!';oka.fast=2.1;
    // Sora, her easel, the paint and the big white paper
    const es=place(T.easel(),55.35,0,-68.9,2.14+Math.PI);r.group.add(es);solid(55.35,-68.9,.8,.7,1.6);const TR=[[0xd45b45,'red',52.6,-66.2],[0x3f7fc0,'blue',53.65,-65.9],[0xe0b23e,'yellow',54.7,-66.2]].map(([c,en,x,z])=>{const m=place(T.paintTray(c),x,0,z,rnd(-.2,.2));r.group.add(m);return{c,en,x,z}});
    const SH={x:51.6,z:-69.0,w:2.7,d:1.9,ry:.1},sheet=(()=>{const b=new Bag();b.add(box(SH.w,.02,SH.d,.004),0xfaf8f1,0,.012,0);for(const s of[-1,1])for(const k of[-1,1])b.add(box(.2,.05,.2,.02),0x8d8a80,s*(SH.w/2-.12),.04,k*(SH.d/2-.12));return b.mesh(flat,false,true)})();sheet.position.set(SH.x,.035,SH.z);sheet.rotation.y=SH.ry;r.group.add(sheet);
    const PN=110,pm=new THREE.InstancedMesh(T.pawPrint(),new THREE.MeshLambertMaterial({color:0xffffff}),PN);pm.count=0;pm.frustumCulled=false;r.group.add(pm);let pn=0,ink=null,left=0,lx=0,lz=0,foot=1,on=0;const M4=new THREE.Matrix4(),col=new THREE.Color();
    const onSheet=(x,z)=>Math.abs(x-SH.x)<SH.w/2-.05&&Math.abs(z-SH.z)<SH.d/2-.05;
    sora.main=function*(){const n=sora;n.a.look=null;n.state='go';while(true){yield;yield*goPost(n,1.5);n.state='post';for(let i=0;i<3;i++){yield*wait(n,5,i==1?'think':'paint')}n.say(['I like painting.','This bridge is very old.','I need blue and yellow.'][rnd(3)|0])}};
    const prints=()=>{const h=ground(K.x,K.z,K.y)[0];if(K.air)return;const tr=TR.find(t=>Math.abs(K.x-t.x)<.42&&Math.abs(K.z-t.z)<.34);if(tr){if(sora.state=='post'&&!sora.lock&&sora.dist(K)<4.4){sora.run(nono(sora,{no:'No, no! Not my paint!'}));return}if(ink!=tr){ink=tr;S.sfx('lap');cap(`My feet are ${tr.en}!`)}left=34}
      if(ink&&left>0&&Math.hypot(K.x-lx,K.z-lz)>.3){lx=K.x;lz=K.z;foot=-foot;left--;const os=onSheet(K.x,K.z);if(os&&sora.on&&!sora.lock&&sora.dist(K)<4.4){if(sora.state=='post')sora.run(nono(sora,{no:'No, no! Not my paper!'}));return}const c=Math.cos(K.yaw),s=Math.sin(K.yaw);M4.compose(V(K.x+c*.1*foot,h+(os?.066:.034),K.z-s*.1*foot),new THREE.Quaternion().setFromAxisAngle(V(0,1,0),K.yaw+Math.PI),V(1.35,1,1.35));const k=pn++%PN;pm.setMatrixAt(k,M4);pm.setColorAt(k,col.set(ink.c));pm.count=Math.min(PN,pn);pm.instanceMatrix.needsUpdate=true;pm.instanceColor.needsUpdate=true;if(os&&++on==9){hearts(V(SH.x,.8,SH.z),4);complete('paint');cap('My picture! I’m an artist.')}if(left==0)ink=null}};
    // Mr. Kato and the big castella
    const cas=item('cas','castella',T.castella(),50.75,.89,-75.2,0,{owner:kato,guard:kato,gr:3.4,no:'No, no! It’s for customers.',reach:1.1,r:1.9,lift:0,dz:-1.1,hp:[0,-.16,.12],hr:[0,0,0]});
    kato.main=function*(){const n=kato;n.a.look=null;n.state='go';while(true){yield;yield*tidy(n);if(show&&!done.has('castella')){n.state='art';yield*go(n,...reach(q,50.6,-71.0),1.6);yield*turnTo(n,SH.x,SH.z);n.say('What a cute picture!');for(let i=0;i<9&&!lost(n);i++){yield*wait(n,2.2,['idle','think','clap'][i%3]);if(i%3==2)n.say(['Who is the artist?','I like this picture!'][rnd(2)|0])}continue}
        yield*goPost(n,1.5);n.state='post';for(let i=0;i<4&&!lost(n)&&!(show&&!done.has('castella'));i++)yield*wait(n,4,i%2?'idle':'cook');if(rnd()<.5&&!show)n.say('Castella! It’s sweet!')}};
    let show=false,fin=false;areas[4].show=()=>{show=true;if(sora.lock)sora.lock=false;const gz=(n,x,z,line,d)=>after(d,()=>n.run((function*(){n.lock=true;n.state='art';n.say(line,3);yield*go(n,...reach(q,x,z),2);n.lock=true;yield*turnTo(n,SH.x,SH.z);while(!fin)yield*wait(n,3,['clap','think','idle'][rnd(3)|0])})()));gz(sora,53.4,-69.7,'Look at this picture! Whose is it?',.6);gz(oka,51.9,-67.3,'A picture? Let me see.',1.8);after(2.2,()=>kato.run(kato.main()))};
    let cN=new Set();E.onStep.push((dt,t)=>{if(!r.group.visible)return;r.update(t);hT-=dt;r.heart.material.color.set(hT>0?0xe58a8f:0xb9a89c);r.heart.scale.setScalar(1+(hT>0?Math.sin(t*7)*.05:0));tT-=dt;const th=tu.userData.head;th.rotation.x=damp(th.rotation.x,tT>0?-.5+Math.sin(tT*9)*.2:Math.sin(t*.7)*.1,8,dt);th.position.z=.26+(tT>0?.05:0);tu.rotation.y=damp(tu.rotation.y,tT>0?Math.atan2(K.x-67.9,K.z+71):2.6,4,dt);
      if(food&&(food.t-=dt)<0)food=null;F.forEach((m,i)=>{const p=m.userData.p,food_=food,food2=food_||(K.v<.4&&K.y<-1.3&&K.x>58&&!K.hush?{x:clamp(K.x+(K.x<62?1.6:K.x>69.6?-1.6:.9),62.2,69.3),z:K.z-(Math.abs(K.z-r.SZ)<.7?.9:0)}:null);p.a+=dt*p.s*(food?2.6:food2?1.4:1);let x,z;if(food2&&(food||i%2==0)){const food=food2;const R=.35+(i%4)*.22;x=food.x+Math.cos(p.a*2+i)*R;z=food.z+Math.sin(p.a*2+i)*R}else{x=p.cx+Math.cos(p.a)*p.r*.6;z=p.cz+Math.sin(p.a)*p.r}const ox=m.position.x,oz=m.position.z;m.position.x=damp(ox,clamp(x,61.8,69.6),1.4,dt);m.position.z=damp(oz,clamp(z,-87,-64),1.4,dt);m.position.y=WY-(food?.07:.13);const dx=m.position.x-ox,dz=m.position.z-oz;if(dx*dx+dz*dz>1e-8)m.rotation.y+=clamp(angDiff(m.rotation.y,Math.atan2(dx,dz)),-3*dt,3*dt);m.userData.tail.rotation.y=Math.sin(t*(food?14:6)+i)*.5});
      prints();const st=K.stand?.stone;if(st!=null)cN.add(st);if(!K.air&&Math.abs(K.y-LY)<.05&&K.stand==null){if(cN.size>=7&&!cross){cross=true;S.sfx('get');complete('stones');cap('I can cross the river!')}cN.clear()}
      if(!fin&&isLast('castella')&&cas.state=='cat'&&K.x>45.6&&K.x<56.5&&K.z>-56&&K.z<-51){fin=true;cas.friendly=true;cas.keep=true;complete('castella');E.tram.come(4);kato.run((function*(){const n=kato;n.lock=true;n.say('Wait! My castella!');yield*wait(n,.5,'fright');yield*go(n,49.2,-57.2,3);while(1){n.a.look=V(K.x,K.y+.5,K.z);yield*wait(n,2,'fist')}})());[[sora,51.4],[oka,53.6]].forEach(([n,x],i)=>n.run((function*(){n.lock=true;n.say(['Where are you going, cat?','Wait for me!'][i]);yield*go(n,x,-57.3,2.6);yield*yawTo(n,0);while(1)yield*wait(n,2,'wave')})()));E.tram.open=true}});let cross=false;
    for(const n of[kato,sora,oka])n.run(n.main());return{h:r,q,npcs:[kato,sora,oka],props:[]}}};

// =================================================================== 5. home again: three hungry kittens
areas[5]={name:'The Harbor',ja:'みなと',start:[-3.2,-10.3,1.2],stop:areas[2].stop,tasks:[],
  last:{id:'kittens',en:'Give the castella to the kittens.',ja:'カステラを 子ネコたちに あげよう。',hint:'子ネコは みなとの ボートに いるよ。'}};
