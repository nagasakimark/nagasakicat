// The cat and the two people: smooth bodies, posed by code every frame.
import * as THREE from 'three';
import {V,rig,limb,lerp,damp,clamp,angDiff,ball,cyl,Bag,flat,box,lathe,tube,rnd} from './kit.js';
const UP=V(0,0,1),BK=V(0,0,-1);
const bit=(par,at,g,c,x,y,z,sx=1,sy=sx,sz=sx,rz=0,rx=0)=>{const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z).sub(at);m.scale.set(sx,sy,sz);m.rotation.set(rx,0,rz);par.add(m);return m};
const B1=ball(1,16,12);

// ------------------------------------------------------------------ CAT
export function makeCat(look={}){
  const bones=[['hips',null,[0,.46,-.26]],['spine','hips',[0,.47,0]],['chest','spine',[0,.46,.24]],['neck','chest',[0,.54,.36]],['head','neck',[0,.70,.50]],
    ['earL','head',[.13,.86,.52]],['earR','head',[-.13,.86,.52]],
    ['t1','hips',[0,.54,-.42]],['t2','t1',[0,.68,-.53]],['t3','t2',[0,.83,-.58]],['t4','t3',[0,.96,-.56]]];
  const coat=[{a:[0,.45,-.25],b:[0,.46,-.05],r:.178,r2:.165,bone:'hips'},{a:[0,.46,-.05],b:[0,.46,.14],r:.165,r2:.165,bone:'spine'},{a:[0,.46,.14],b:[0,.47,.27],r:.165,r2:.165,bone:'chest'},
    {a:[0,.50,.29],b:[0,.66,.46],r:.14,r2:.125,bone:'neck'},{a:[0,.745,.54],e:[.24,.2,.2],bone:'head'},{a:[.075,.69,.65],b:[-.075,.69,.65],r:.1,bone:'head'},{a:[0,.69,.70],b:[0,.68,.71],r:.075,bone:'head'},
    {a:[0,.52,-.40],b:[0,.68,-.53],r:.052,r2:.044,bone:'t1'},{a:[0,.68,-.53],b:[0,.83,-.58],r:.043,bone:'t2'},{a:[0,.83,-.58],b:[0,.96,-.56],r:.043,bone:'t3'},{a:[0,.96,-.56],b:[.075,.985,-.50],r:.046,r2:.052,bone:'t4'}];
  for(const s of[1,-1]){const n=s>0?'L':'R';
    bones.push(['fu'+n,'chest',[s*.105,.42,.27]],['fl'+n,'fu'+n,[s*.105,.22,.27]],['fp'+n,'fl'+n,[s*.105,.05,.27]],['bu'+n,'hips',[s*.115,.42,-.29]],['bl'+n,'bu'+n,[s*.115,.22,-.29]],['bp'+n,'bl'+n,[s*.115,.05,-.29]]);
    coat.push({a:[s*.105,.42,.27],b:[s*.105,.22,.27],r:.085,r2:.06,bone:'fu'+n},{a:[s*.105,.22,.27],b:[s*.105,.07,.27],r:.06,r2:.05,bone:'fl'+n},{a:[s*.105,.055,.27],b:[s*.105,.05,.33],r:.056,bone:'fp'+n},
      {a:[s*.115,.42,-.29],b:[s*.115,.22,-.29],r:.12,r2:.066,bone:'bu'+n},{a:[s*.115,.22,-.29],b:[s*.115,.07,-.29],r:.062,r2:.05,bone:'bl'+n},{a:[s*.115,.055,-.29],b:[s*.115,.05,-.22],r:.056,bone:'bp'+n},
      {a:[s*.135,.86,.53],b:[s*.185,1.015,.50],r:.082,r2:.016,bone:'ear'+n})}
  const g=`float w=.022*sin(p.x*31.+p.y*17.)+.018*sin(p.z*27.+p.y*23.);
   vec3 O=hx(${look.o||'0xdd8b45'}),K=hx(${look.k||'0x4d4642'});
   #define PT(d,q) {float e=(d);c=mix(c,q,clamp(.5-e/max(fwidth(e),1e-4),0.,1.));}
   PT(length((p-vec3(.17,.90,.50))*vec3(1.,1.,.9))+w-.185,O)
   PT(length((p-vec3(-.2,.93,.46))*vec3(1.,1.,.9))+w-.16,K)
   PT(length((p-vec3(.10,.60,-.30))*vec3(1.,1.,.75))+w-.175,K)
   PT(length((p-vec3(-.12,.60,.02))*vec3(1.,1.1,.8))+w-.165,O)
   PT(length(p-vec3(.17,.46,.20))+w-.10,O)
   if(p.z<-.4)PT(.60+w-p.y,K) if(p.z<-.3)PT(.94+w-p.y,O)`;
  const R=rig(bones,[{c:look.c||0xf6f2e8,s:coat,k:.075,g}],look.h||.031),{root,B,W}=R;
  const H=B.head,h=W.head,eyes=[],F={};
  for(const s of[1,-1]){const e=bit(H,h,B1,0x26241f,s*.1,.775,.722,.034,.05,.02);e.rotation.y=s*.42;eyes.push(e);const gl=new THREE.Mesh(B1,new THREE.MeshBasicMaterial({color:0xffffff}));gl.position.set(.28,.42,.8);gl.scale.set(.26,.2,.3);e.add(gl);
    bit(B['ear'+(s>0?'L':'R')],W['ear'+(s>0?'L':'R')],B1,0xe7a8a0,s*.155,.92,.565,.034,.062,.012,-s*.3);
    for(const k of[0,1]){const m=bit(H,h,new THREE.BoxGeometry(.15,.005,.005),0xffffff,s*.205,.70-k*.032,.715,1,1,1,s*(.12-k*.2));m.rotation.y=s*.5}}
  bit(H,h,B1,0xd98a86,0,.722,.779,.026,.018,.014);F.mouth=bit(H,h,B1,0x8c3f3f,0,.655,.768,.03,.001,.02);
  F.hold=new THREE.Group();F.hold.position.set(0,.655,.83).sub(h);H.add(F.hold);
  const P={hy:.46,hp:0,hyaw:0,sb:0,sy:0,np:0,ny:0,rp:0,ry:0,rr:0,lid:1,tail:.1,tk:0,ear:0,mouth:0,puff:0,x:0};   // smoothed pose
  const C={root,B,P,F,phase:0,feet:{},t:0,act:'idle',actT:0,look:null,vy:0,sit:0};
  const LEG=[['bl','L',.5,-1,.115,-.30],['fr','L',.75,1,.105,.28],['bl','R',0,-1,-.115,-.30],['fr','R',.25,1,-.105,.28]];
  for(const l of LEG)C.feet[l[0]+l[1]]=V(l[4],.05,l[5]);
  // mode: walk | sit | sleep | drink | air | drum | grab | shake | scared
  C.update=(dt,o)=>{C.t+=dt;const t=C.t,v=o.speed,run=clamp((v-2)/2,0,1),mv=clamp(v/.4,0,1),m=o.mode;
    const T={hy:.435,hp:0,sb:0,sy:clamp(o.turn*.12,-.35,.35),np:0,ry:0,rp:0,rr:0,lid:1,tail:.0,tk:Math.sin(t*1.7)*.25,ear:0,mouth:0,x:0};
    const S=lerp(.15,.30,run),duty=lerp(.62,.42,run),step=2*S/duty;C.phase=(C.phase+(v/step)*dt)%1;const ph=C.phase*6.283;
    if(mv>0){T.hy=lerp(.435,.42,run)+mv*Math.abs(Math.sin(ph))*lerp(.012,.05,run);T.hp=run*Math.sin(ph)*.1;T.sb=-run*Math.sin(ph+.6)*.28;T.np=.1*mv-Math.sin(ph*2)*.03;T.tail=run?-.55*run:.25;T.tk=Math.sin(t*3)*.2;T.x=Math.sin(ph)*.012*(1-run)}
    if(o.sneak){T.hy=.33;T.np=.45;T.rp=-.3;T.tail=-.8;T.ear=.15}
    if(m=='sit'){T.hy=.23;T.hp=-.8;T.sb=.12;T.np=.35;T.rp=.33;T.tail=-1.5;T.tk=Math.sin(t*2)*.5}
    if(m=='sleep'){T.hy=.17+Math.sin(t*1.8)*.008;T.sy=.55;T.np=.75;T.ry=.55;T.rr=.5;T.rp=-.1;T.lid=.05;T.tail=-2.5;T.tk=1.1}
    if(m=='drink'){T.hy=.43;T.hp=.10*(1-o.th);T.np=1.0-o.th*1.15+Math.sin(t*17)*.035;T.rp=-.1;T.tail=.35;T.mouth=.35+.35*Math.sin(t*17);T.lid=.5}
    if(m=='grab'){T.hp=.2-o.th*.3;T.np=.85-o.th*1.05;T.rp=-.15;T.tail=.5}
    if(m=='drum'){T.hy=.33;T.hp=-.95;T.sb=.1;T.np=.4;T.rp=.45;T.tail=.4;T.ear=-.1}
    if(m=='air'){T.hy=.46;T.hp=clamp(-o.vy*.09,-.5,.4);T.sb=o.vy>0?-.12:.22;T.tail=.8;T.np=-T.hp*.6;T.ear=o.vy<0?.2:0}
    if(m=='land'){T.hy=.27;T.np=.3;T.tail=.7}
    if(m=='scared'){T.hy=.5;T.hp=0;T.sb=.0;T.np=-.1;T.tail=.9;T.ear=.6;T.lid=1.25}
    if(m=='shake'){T.rr=Math.sin(t*38)*.55;T.x=Math.sin(t*38)*.03;T.sy=Math.sin(t*38+1)*.22;T.lid=.1;T.tail=.6}
    if(o.meow>0){T.np-=.25;T.rp-=.38;T.mouth=1;T.lid=.35;T.ear=-.05}
    if(o.hold&&m=='walk')T.np-=.12;
    if(m=='sleep'||m=='shake'){}else if((t%4.1)<.11)T.lid=.05;
    if(C.look&&m!='sleep'&&m!='drink'&&m!='shake'){const p=root.worldToLocal(C.look.clone()),yaw=clamp(Math.atan2(p.x,p.z-.4),-1.15,1.15),pit=clamp(Math.atan2(p.y-.75,Math.hypot(p.x,p.z-.4)),-.5,.7);if(p.z>-.9||m=='sit'){T.ry+=yaw*.8;T.rp-=pit*.7;T.rr-=yaw*.12}}
    const fast={lid:28,mouth:26,ear:14,x:30,rr:m=='shake'?60:9,sy:m=='shake'?60:9,hy:m=='land'?30:13,sb:16};
    for(const k in T)P[k]=damp(P[k],T[k],fast[k]||10,dt);
    B.hips.position.set(P.x,P.hy,-.26);B.hips.rotation.set(P.hp,0,0,'YXZ');
    B.spine.rotation.set(P.sb*.5,P.sy*.5,0);B.chest.rotation.set(P.sb*.5,P.sy*.5,0);
    B.neck.rotation.set(P.np*.6,P.sy*.3+P.ry*.35,0);B.head.rotation.set(P.np*.4+P.rp,P.ry*.65,P.rr,'YXZ');
    B.earL.rotation.set(0,0,-P.ear+((t%5.3)<.09?-.35:0));B.earR.rotation.set(0,0,P.ear);
    B.t1.rotation.set(-.35-P.tail*.7,P.tk*.35,0);B.t2.rotation.set(.1-P.tail*.12,0,P.tk*.4);B.t3.rotation.set(.1,0,P.tk*.4);
    F.mouth.scale.y=.001+P.mouth*.034;F.mouth.position.y=.655-h.y-P.mouth*.016;eyes.forEach(e=>e.scale.y=.05*clamp(P.lid,.07,1.2));
    // paws
    const g=o.ground||0;
    for(const[a,n,off,pole,x,z]of LEG){const k=a+n,f=C.feet[k],pre=a=='bl'?'b':'f',front=pre=='f';let tx=x,ty=.05,tz=z,rate=22;
      if(m=='walk'||m=='sneak'){let q=(C.phase+(run>.5?(front?(n=='L'?.0:.12):(n=='L'?.5:.62)):off))%1;const am=S*mv;
        if(q<duty)tz=z+am-2*am*q/duty;else{const u=(q-duty)/(1-duty);tz=z-am+2*am*(u*u*(3-2*u));ty=.05+Math.sin(u*Math.PI)*lerp(.09,.13,run)*mv}rate=mv>.5?60:18;tx*=lerp(1,.75,mv)}
      else if(m=='sit'){tz=front?.16:-.10;tx=x*(front?.62:1.5)}
      else if(m=='sleep'){tz=front?.17:-.12;tx=x*1.1+(front?.1:.08);ty=.055}
      else if(m=='air'){tz=z+(o.vy>0?(front?.10:-.17):(front?.15:-.02));ty=o.vy>0?.14:.08}
      else if(m=='drum'){if(front){const s=Math.sin(t*19+(n=='L'?0:Math.PI));tz=.42;ty=.5+Math.max(0,s)*.17;rate=50}else tz=-.24}
      else if(m=='scared'){tz=z+(front?-.05:.05);ty=.05+Math.abs(Math.sin(t*30+x*9))*.02}
      f.x=damp(f.x,tx,rate,dt);f.y=damp(f.y,ty,rate,dt);f.z=damp(f.z,tz,rate,dt);
      limb(root,B[pre+'u'+n],B[pre+'l'+n],B[pre+'p'+n],.2,.17,f,front?BK:UP,front)}
  };return C}

// --------------------------------------------------------------- PEOPLE
export function makePerson(o){
  const bones=[['pelvis',null,[0,1.06,0]],['spine','pelvis',[0,1.22,0]],['chest','spine',[0,1.48,0]],['neck','chest',[0,1.84,0]],['head','neck',[0,1.96,.01]]];
  const w=o.w||1,shirt=[{a:[.08*w,1.12,0],b:[-.08*w,1.12,0],r:.165*w,bone:'pelvis'},{a:[.09*w,1.32,.02*w],b:[-.09*w,1.32,.02*w],r:.17*w,bone:'spine'},{a:[.11,1.56,0],b:[-.11,1.56,0],r:.165,bone:'chest'},{a:[.2,1.72,0],b:[-.2,1.72,0],r:.105,bone:'chest'}],
    legs=[{a:[.085*w,1.06,0],b:[-.085*w,1.06,0],r:.172*w,bone:'pelvis'}],hands=[],shoes=[],limbs=[];
  for(const s of[1,-1]){const n=s>0?'L':'R';
    bones.push(['au'+n,'chest',[s*.285,1.72,0]],['al'+n,'au'+n,[s*.285,1.38,0]],['ah'+n,'al'+n,[s*.285,1.05,0]],['lu'+n,'pelvis',[s*.12,1.0,0]],['ll'+n,'lu'+n,[s*.12,.56,0]],['lf'+n,'ll'+n,[s*.12,.11,0]]);
    limbs.push({c:o.shirt,k:.05,h:.034,g:o.shirtG,s:[{a:[s*.2,1.735,0],b:[s*.28,1.715,0],r:.098,r2:.094,bone:'chest',f:14},{a:[s*.285,1.70,0],b:[s*.285,1.38,0],r:.092,r2:.076,bone:'au'+n,f:20},{a:[s*.285,1.38,0],b:[s*.285,1.12,0],r:.076,r2:.066,bone:'al'+n,f:20}]});
    hands.push({a:[s*.285,1.14,0],b:[s*.285,1.06,0],r:.042,bone:'al'+n},{a:[s*.285,1.02,.005],e:[.045,.075,.06],bone:'ah'+n},{a:[s*.27,1.05,.04],b:[s*.255,1.0,.075],r:.022,r2:.018,bone:'ah'+n});
    limbs.push({c:o.legs,k:.05,h:.036,s:[{a:[s*.10,1.05,0],b:[s*.11,1.04,0],r:.15*w,bone:'pelvis',f:14},{a:[s*.12,1.0,0],b:[s*.12,.56,0],r:.142*w,r2:.1,bone:'lu'+n,f:18},{a:[s*.12,.56,0],b:[s*.12,o.crop||.2,0],r:.1,r2:o.flare||.088,bone:'ll'+n,f:18}]});
    shoes.push({a:[s*.12,.085,-.03],b:[s*.125,.07,.17],r:.082,r2:.07,bone:'lf'+n});if(o.boots)shoes.push({a:[s*.12,.42,0],b:[s*.12,.1,-.01],r:.122,r2:.095,bone:'ll'+n})}
  const parts=[{c:o.shirt,s:shirt,k:.09,g:o.shirtG},{c:o.legs,s:legs,k:.09},...limbs,{c:o.skin,s:hands,k:.03,h:.026},{c:o.shoes,s:shoes,k:.05},
    {c:o.skin,s:[{a:[0,2.10,.01],e:[.168,.205,.178],bone:'head'},{a:[0,1.84,-.01],b:[0,2.0,0],r:.068,bone:'neck'},{a:[0,2.0,.055],b:[0,2.0,.07],r:.1,bone:'head'},{a:[.17,2.09,0],b:[-.17,2.09,0],r:.038,bone:'head'},{a:[0,2.10,.18],b:[0,2.065,.205],r:.03,r2:.04,bone:'head'}],k:.045,h:.027,
      g:`if(length((vec3(abs(p.x),p.y,p.z)-vec3(.105,2.045,.15)))<.045)c=mix(c,hx(0xcf6f5c),.38);if(length(p-vec3(0.,2.065,.215))<.05)c=mix(c,hx(0xcf6f5c),.3);`},...(o.parts||[])];
  const R=rig(bones,parts,.042),{root,B,W}=R,h=W.head,H=B.head,eyes=[],brows=[];
  for(const s of[1,-1]){eyes.push(bit(H,h,B1,0x33302c,s*.068,2.118,.176,.0165,.024,.01));brows.push(bit(H,h,box(.075,.02,.02,.005),o.brow||0x4a3a30,s*.07,2.178,.172,1,1,1,0))}
  const mouth=bit(H,h,B1,0x7c3a38,0,1.985,.166,.035,.004,.012);
  o.extra&&o.extra({B,W,bit:(b,...a)=>bit(B[b],W[b],...a),B1});
  const st={py:1.02,px:0,pz:0,lean:0,sp:0,tw:0,hp:0,hy:0,hr:0,br:0,mo:0,lid:1,lh:V(.36,.98,.08),rh:V(-.36,.98,.08),lf:V(.13,.1,0),rf:V(-.13,.1,0)};
  const A={root,B,W,P:st,t:rnd(9),phase:0,look:null,pose:'idle',mouth};
  const pz=(o)=>({py:1.02,px:0,pz:0,lean:0,sp:.04,tw:0,hp:0,hy:0,hr:0,br:0,mo:0,lid:1,lh:[.35,.98,.08],rh:[-.35,.98,.08],lf:[.13,.1,0],rf:[-.13,.1,0],...o});
  A.poses={idle:t=>pz({py:1.015+Math.sin(t*1.8)*.006}),
    fish:t=>pz({py:.72,lean:.1,sp:.12,hp:.12+Math.sin(t*.7)*.04,lh:[.05,1.03+Math.sin(t*1.3)*.015,.50],rh:[-.09,.93+Math.sin(t*1.3)*.015,.32],lf:[.2,.1,.46],rf:[-.2,.1,.40]}),
    nap:t=>{const n=(t*.42)%1,d=n<.8?n/.8:1-(n-.8)/.2;return pz({py:.70,lean:.12,sp:.2+d*.12,hp:.28+d*.42,hr:.12,lid:.08,br:-.1,lh:[.09,.88,.40],rh:[-.09,.86,.36],lf:[.24,.1,.5],rf:[-.22,.1,.42]})},
    guard:t=>pz({py:.72,sp:.02,hp:.05,br:.35,lh:[.09,2.17,.12],rh:[-.09,.93,.32],lf:[.2,.1,.46],rf:[-.2,.1,.40]}),
    fright:t=>pz({py:1.0+Math.abs(Math.sin(t*16))*.05,lean:-.18,sp:-.12,hp:-.15,br:-.5,mo:1,lh:[.56,1.98+Math.sin(t*25)*.04,.16],rh:[-.56,1.98-Math.sin(t*25)*.04,.16],lf:[.2,.1,-.04],rf:[-.2,.16+Math.sin(t*22)*.05,.12]}),
    read:t=>pz({py:.72,lean:.16,sp:.24,hp:.36,hy:Math.sin(t*.8)*.2,lh:[.3,1.05,.52],rh:[-.3,1.05,.5],lf:[.12,.1,.36],rf:[-.12,.1,.44]}),
    sweep:t=>{const s=Math.sin(t*3.2);return pz({py:.99,sp:.2,tw:s*.3,hp:.24,lh:[.12+s*.16,1.24,.34],rh:[-.08+s*.2,.96,.40],lf:[.18,.1,.08],rf:[-.18,.1,-.08]})},
    cross:t=>pz({sp:-.03,hp:.08,br:.5,lh:[.27,1.04,.02],rh:[-.27,1.04,.02],lf:[.2,.1,0],rf:[-.2,.1,0]}),
    shoo:t=>{const s=Math.sin(t*13);return pz({py:.95,lean:.2,sp:.22,hp:-.1,br:.5,mo:.6+.4*s,lh:[.2+s*.12,1.02,.62],rh:[-.2+s*.12,1.02,.62],lf:[.16,.1,.14],rf:[-.16,.1,-.14]})},
    think:t=>pz({hp:-.12,hr:.22,hy:.2,br:-.2,lh:[.09,1.86,.24],rh:[-.05,1.3,.24]}),
    pat:t=>pz({hp:.05,hr:-.1,br:-.4,mo:.3,lh:[.08+Math.sin(t*9)*.06,2.30,.04],rh:[-.34,.98,.1]}),
    bend:t=>pz({py:.80,pz:-.12,lean:.62,sp:.5,hp:-.25,lh:[.14,.40,.62],rh:[-.14,.40,.62],lf:[.16,.1,.1],rf:[-.16,.1,-.12]}),
    pour:t=>pz({lean:.12,sp:.1,hp:.3,lh:[.06,1.12,.5],rh:[-.24,1.0,.3]}),
    fist:t=>{const s=Math.sin(t*11);return pz({sp:-.05,lean:.06,hp:-.05,br:.55,mo:.5+.5*s,lh:[.40,2.02+s*.1,.24],rh:[-.3,1.03,.04],lf:[.18,.1,.1],rf:[-.18,.1,-.06]})},
    photo:t=>pz({py:.98,sp:.08,hp:.05,lh:[.13,2.03,.27],rh:[-.13,2.03,.27],lf:[.15,.1,.08],rf:[-.15,.1,-.08]}),
    ice:t=>pz({py:1.01,sp:.03,hp:.1+Math.max(0,Math.sin(t*1.6))*.2,mo:Math.max(0,Math.sin(t*1.6))*.6,lh:[.08,1.62+Math.sin(t*1.6)*.05,.34],rh:[-.33,1.0,.1]}),
    hold:t=>pz({lh:[.14,1.36,.42],rh:[-.14,1.36,.42],hp:.12}),
    offer:t=>pz({lean:.1,sp:.1,hp:.1,lh:[.12,1.42,.55],rh:[-.3,1.05,.12]}),
    ladder:t=>pz({py:1.05,sp:-.1,hp:-.45,lh:[.2,2.42+Math.sin(t*2.4)*.05,.3],rh:[-.2,2.40+Math.sin(t*2.4+1)*.05,.3]}),
    juggle:t=>{const s=Math.max(0,Math.sin(t*4.2));return pz({py:.99,sp:.05,hp:.34,lh:[.45,1.2,.05],rh:[-.45,1.2,.05],lf:[.13,.1+s*.34,.06+s*.3]})},
    clap:t=>{const s=Math.abs(Math.sin(t*9));return pz({py:1.0+s*.02,hp:-.02,mo:.5,br:-.3,lh:[.05+s*.14,1.42,.40],rh:[-.05-s*.14,1.42,.40]})},
    cheer:t=>{const s=Math.sin(t*8);return pz({py:1.02+Math.abs(s)*.05,mo:.7,br:-.4,hp:-.12,lh:[.42,2.25+s*.08,.1],rh:[-.42,2.25-s*.08,.1]})},
    paint:t=>pz({sp:.05,hp:.02,tw:.1,lh:[.02+Math.sin(t*2.2)*.12,1.52+Math.cos(t*1.7)*.1,.52],rh:[-.32,1.2,.28],lf:[.16,.1,.05],rf:[-.16,.1,-.05]}),
    cook:t=>pz({lean:.06,sp:.1,hp:.3,lh:[.14+Math.cos(t*3)*.08,1.22,.44+Math.sin(t*3)*.07],rh:[-.24,1.08,.38]}),
    beat:t=>{const s=Math.sin(t*7);return pz({sp:.05,hp:.2,lh:[.16,1.12+Math.max(0,s)*.26,.42],rh:[-.16,1.12+Math.max(0,-s)*.26,.42]})},
    stroke:t=>{const s=Math.sin(t*4.5);return pz({py:.86,pz:-.08,lean:.48,sp:.34,hp:-.12,br:-.3,mo:.15,lh:[.1+s*.08,.86,.62+s*.06],rh:[-.24,.62,.3],lf:[.16,.1,.14],rf:[-.16,.1,-.12]})},
    peek:t=>pz({py:.93,lean:.3,sp:.25,hp:.12,lh:[.2,.82,.34],rh:[-.2,.82,.34],lf:[.15,.1,.05],rf:[-.15,.1,-.05]}),
    sitrest:t=>pz({py:.72,lean:-.06,sp:.04,hp:.05,lh:[.15,.86,.34],rh:[-.15,.86,.34],lf:[.15,.1,.46],rf:[-.15,.1,.44]}),
    wave:t=>pz({hp:-.06,mo:.2,lh:[.44+Math.sin(t*9)*.1,2.18,.14]})};
  A.update=(dt,v)=>{A.t+=dt;const t=A.t;let T=A.poses[A.pose](t),mv=clamp(v/.5,0,1),run=clamp((v-1.7)/1.2,0,1),rate=9;
    if(mv>.05){const S=lerp(.26,.42,run),duty=lerp(.6,.46,run);A.phase=(A.phase+v*duty/(2*S)*dt)%1;const ph=A.phase*6.283,c=Math.cos(ph);
      T=pz({py:lerp(1.0,.95,run)+Math.abs(Math.sin(ph+.4))*lerp(.02,.06,run),lean:lerp(.04,.2,run),sp:lerp(.05,.12,run),tw:c*lerp(.1,.18,run),br:run*.45,mo:run*.5,hp:-run*.18,px:Math.sin(ph)*.02});
      const arm=lerp(.2,.3,run);
      T.lh=run>.4?[.36,1.24+c*.12,.24-c*arm]:[.35,1.0,.08-c*arm];T.rh=run>.4?[-.36,1.24-c*.12,.24+c*arm]:[-.35,1.0,.08+c*arm];
      if(A.carry){T.lh=[.12,1.22,.42];T.rh=[-.12,1.22,.42]}
      if(A.tool&&run<.4){T.rh=[-.3,1.12,.2]}
      for(const[k,off,x]of[['lf',0,.11],['rf',.5,-.11]]){const q=(A.phase+off)%1;let z,y=.1;if(q<duty)z=S-2*S*q/duty;else{const u=(q-duty)/(1-duty);z=-S+2*S*u*u*(3-2*u);y=.1+Math.sin(u*Math.PI)*lerp(.1,.24,run)}T[k]=[x,y,z*mv]}rate=30}
    if(A.look){const p=root.worldToLocal(A.look.clone()),y=Math.atan2(p.x,p.z);if(Math.abs(y)<2.1){T.hy=clamp(y,-1.2,1.2);T.hp=clamp(-Math.atan2(p.y-2,Math.hypot(p.x,p.z))*.75,-.4,.62)-T.sp*.4}}
    const lids=T.lid*((t%3.7)<.12?.1:1);
    for(const k in T){const r=k=='br'||k=='mo'?16:k[1]=='f'&&k.length==2?rate:A.pose=='fright'?20:Math.min(rate,14);if(Array.isArray(T[k])){const d=st[k],q=T[k];d.x=damp(d.x,q[0],r,dt);d.y=damp(d.y,q[1],r,dt);d.z=damp(d.z,q[2],r,dt)}else st[k]=damp(st[k],k=='lid'?lids:T[k],k=='lid'?30:r,dt)}
    B.pelvis.position.set(st.px,st.py+.04,st.pz);B.pelvis.rotation.set(st.lean,0,0);B.spine.rotation.set(st.sp*.5,st.tw*.5,0);B.chest.rotation.set(st.sp*.5,st.tw*.5,0);
    B.neck.rotation.set(st.hp*.4-(st.lean+st.sp)*.35,st.hy*.4-st.tw*.6,0,'YXZ');B.head.rotation.set(st.hp*.6,st.hy*.6,st.hr,'YXZ');
    eyes.forEach(e=>e.scale.y=.024*clamp(st.lid,.12,1));brows.forEach((b,i)=>{const s=i?-1:1;b.rotation.z=s*st.br*.9;b.position.y=2.178-h.y-st.br*.03});mouth.scale.y=.004+st.mo*.03;mouth.scale.x=.035+st.mo*-.008;
    limb(root,B.auL,B.alL,B.ahL,.34,.33,st.lh,V(.6,-.3,-1),true);limb(root,B.auR,B.alR,B.ahR,.34,.33,st.rh,V(-.6,-.3,-1),true);
    limb(root,B.luL,B.llL,B.lfL,.44,.45,st.lf,UP,false);limb(root,B.luR,B.llR,B.lfR,.44,.45,st.rf,UP,false)};
  return A}

export const makeUmi=()=>makePerson({w:1.16,shirt:0xe6e1d2,legs:0x5b6a63,skin:0xd9a27c,shoes:0xe9e6dc,boots:1,crop:.46,brow:0xe8e4da,
  shirtG:`if(fract(p.y*8.2)<.42&&abs(p.x)<.6)c=hx(0x41597a);`,
  parts:[{c:0xc9683f,k:.08,s:[{a:[.1,1.2,0],b:[-.1,1.2,0],r:.215,bone:'spine'},{a:[.11,1.32,.012],b:[-.11,1.32,.012],r:.232,bone:'spine'},{a:[.11,1.46,0],b:[-.11,1.46,0],r:.215,bone:'chest'},{a:[.13,1.62,0],b:[-.13,1.62,0],r:.17,bone:'chest'}],g:`if(abs(p.x)<.012&&p.z>0.)c=hx(0x8f4327);if(abs(p.y-1.3)<.014||abs(p.y-1.5)<.014)c*=.8;`},
    {c:0xefece4,k:.05,h:.024,s:[{a:[.0,2.03,.2],b:[.1,2.0,.165],r:.04,r2:.024,bone:'head'},{a:[.0,2.03,.2],b:[-.1,2.0,.165],r:.04,r2:.024,bone:'head'},{a:[.15,2.12,-.07],b:[.12,2.04,-.12],r:.045,bone:'head'},{a:[-.15,2.12,-.07],b:[-.12,2.04,-.12],r:.045,bone:'head'}]}],
  extra:({B,W})=>{const g=new THREE.Mesh(tube([[0,2.29,0],[.02,2.37,.01],[.07,2.40,.05]],.007,8,5),new THREE.MeshLambertMaterial({color:0x8d8880}));g.position.sub(W.head);B.head.add(g)}});

export const makeHana=()=>makePerson({w:.94,shirt:0xe0b04c,legs:0x4d5f86,skin:0xe8bd9c,shoes:0x9b4a3c,crop:.3,brow:0x3b2a26,flare:.125,
  parts:[{c:0xeee9dc,k:.07,s:[{a:[.07,1.44,.085],b:[-.07,1.44,.085],r:.115,bone:'chest'},{a:[.09,1.16,.075],b:[-.09,1.16,.075],r:.128,bone:'pelvis'},{a:[.09,1.3,.08],b:[-.09,1.3,.08],r:.12,bone:'spine'}],g:`if(abs(p.y-1.18)<.02)c=hx(0xb9ad94);`},
    {c:0x3f2c29,k:.05,h:.027,s:[{a:[0,2.14,-.03],e:[.188,.2,.178],bone:'head'},{a:[0,2.30,-.15],b:[0,2.32,-.16],r:.092,bone:'head'},{a:[.11,2.22,.11],b:[-.02,2.265,.12],r:.05,r2:.05,bone:'head'},{a:[-.12,2.2,.1],b:[-.06,2.25,.12],r:.045,bone:'head'}]}],
  extra:({B,W})=>{const m=new THREE.MeshLambertMaterial({color:0xc4503f});const g=new THREE.Mesh(new THREE.TorusGeometry(.085,.02,8,18),m);g.position.set(0,2.262,-.125).sub(W.head);g.rotation.x=1.0;B.head.add(g);
    const gm=new THREE.MeshLambertMaterial({color:0x5a4038});for(const s of[1,-1]){const r=new THREE.Mesh(new THREE.TorusGeometry(.045,.0065,6,20),gm);r.position.set(s*.07,2.115,.19).sub(W.head);B.head.add(r)}}});

// ------------------------------------------------ the rest of the town
const H=(...s)=>s.map(o=>({...o,bone:o.bone||'head'}));
const hairShort=(c)=>({c,k:.05,h:.027,s:H({a:[0,2.15,-.035],e:[.186,.19,.175]},{a:[.1,2.22,.1],b:[-.06,2.255,.115],r:.05})});
const hairLong=(c)=>({c,k:.06,h:.028,s:H({a:[0,2.14,-.035],e:[.19,.2,.18]},{a:[.1,2.23,.1],b:[-.08,2.25,.11],r:.05},{a:[0,2.05,-.13],b:[0,1.74,-.15],r:.13,r2:.1})});
const apron=(c,w=1)=>({c,k:.07,s:[{a:[.08*w,1.44,.09*w],b:[-.08*w,1.44,.09*w],r:.12*w,bone:'chest'},{a:[.1*w,1.14,.08*w],b:[-.1*w,1.14,.08*w],r:.135*w,bone:'pelvis'},{a:[.1*w,1.3,.085*w],b:[-.1*w,1.3,.085*w],r:.128*w,bone:'spine'}]});
const cook=(c)=>({c,k:.04,h:.028,s:H({a:[0,2.30,-.01],b:[0,2.31,-.01],r:.165},{a:[.05,2.42,-.02],b:[-.05,2.42,-.02],r:.15})});
const specs=(B,W,c=0x5a4038)=>{const m=new THREE.MeshLambertMaterial({color:c});for(const s of[1,-1]){const r=new THREE.Mesh(new THREE.TorusGeometry(.045,.0065,6,20),m);r.position.set(s*.07,2.115,.19).sub(W.head);B.head.add(r)}};
export const people={
  yui:()=>{const a=makePerson({w:.94,shirt:0x4a6da8,legs:0x3a4a6b,skin:0xe9c0a0,shoes:0xd9574a,brow:0x3a2b27,crop:.6,flare:.11,shirtG:'if(p.y>1.62&&abs(p.x)<.2)c=hx(0xf4f0e4);',parts:[hairLong(0x3a2b27),{c:0xf0c53f,k:.04,h:.028,s:H({a:[0,2.29,-.02],e:[.2,.1,.195]},{a:[0,2.24,.12],b:[0,2.235,.2],r:.055,r2:.03})},{c:0xe9c0a0,k:.04,h:.034,s:[1,-1].map(s=>({a:[s*.12,.5,0],b:[s*.12,.18,0],r:.066,r2:.054,bone:s>0?'llL':'llR'}))}],
    extra:({B,W})=>{const g=new Bag();g.add(box(.36,.42,.2,.06,.02),0xc9382c,0,0,0);g.add(box(.37,.26,.05,.03),0xb02f25,0,.07,-.1);g.add(box(.07,.05,.02,.005),0xe0b23e,0,-.06,-.135);const m=g.mesh();m.position.set(0,1.5,-.27).sub(W.chest);B.chest.add(m)}});a.root.scale.setScalar(.76);return a},
  kiku:()=>makePerson({w:1.0,shirt:0xa48fc0,legs:0x6f6a78,skin:0xe0b494,shoes:0x5a4a44,brow:0xc9c4bb,flare:.12,crop:.28,shirtG:'if(abs(p.x)<.03&&p.z>0.)c=hx(0xf2ede0);',parts:[{c:0xd9d5cb,k:.05,h:.027,s:H({a:[0,2.14,-.03],e:[.187,.195,.177]},{a:[0,2.24,-.17],b:[0,2.25,-.18],r:.08},{a:[.1,2.22,.1],b:[-.06,2.255,.115],r:.045})}],
    extra:({B,W})=>{specs(B,W,0x8a6a4a);const g=new Bag();g.add(box(.3,.3,.14,.03,.01),0x5f8a63,0,-.27,.02);g.add(tube([[-.08,-.12,.02],[0,.02,.02],[.08,-.12,.02]],.012,8,5),0x47694b);for(let i=0;i<4;i++)g.add(cyl(.016,.02,.26,6),[0x8fb35a,0xa6c46e][i%2],-.07+i*.045,-.08,.02,.1*i,0,.12*(i-1.5));const m=g.mesh();m.position.set(-.285,1.02,.02).sub(W.ahR);B.ahR.add(m)}}),
  mori:()=>makePerson({w:1.04,shirt:0xf1eee4,legs:0x54688c,skin:0xe2b18e,shoes:0x6f8397,brow:0x8a857c,flare:.12,crop:.3,parts:[hairShort(0x9a958c),{c:0x3f7fc0,k:.05,h:.027,s:H({a:[0,2.20,-.05],e:[.196,.155,.18]},{a:[0,2.12,-.17],b:[0,2.0,-.2],r:.07,r2:.03})},apron(0x3f7fc0,1.05)]}),
  ken:()=>{const a=makePerson({w:.96,shirt:0xf0c23f,legs:0x4a6d8f,skin:0xe6b793,shoes:0xe8e4da,brow:0x3a2c26,crop:.62,flare:.1,shirtG:'if(abs(p.y-1.42)<.07)c=hx(0xf4efe2);',parts:[hairShort(0x3a2b27),{c:0xe6b793,k:.04,h:.034,s:[1,-1].map(s=>({a:[s*.12,.5,0],b:[s*.12,.18,0],r:.068,r2:.055,bone:s>0?'llL':'llR'}))}]});a.root.scale.setScalar(.78);return a},
  emma:()=>makePerson({w:.95,shirt:0x6fa58c,legs:0xd9cdb2,skin:0xf0c9ae,shoes:0x9b5a3c,brow:0xa8623a,flare:.1,crop:.28,parts:[hairLong(0xc4713c),{c:0xd9693f,k:.06,s:[{a:[.07,1.62,-.2],b:[-.07,1.62,-.2],r:.12,bone:'chest'},{a:[.08,1.38,-.21],b:[-.08,1.38,-.21],r:.14,bone:'chest'}]}],
    extra:({B,W})=>{const g=new Bag();g.add(box(.2,.13,.07,.02),0x3a3d42,0,0,0);g.add(cyl(.045,.05,.06,14),0x24272b,0,0,.05,Math.PI/2);const m=g.mesh();m.position.set(0,1.38,.24).sub(W.chest);B.chest.add(m);B.cam=m}}),
  lin:()=>makePerson({w:1.14,shirt:0xf3f0e6,legs:0x4c5157,skin:0xdba883,shoes:0x34373b,brow:0x33292a,parts:[hairShort(0x33292a),cook(0xf6f3ea),apron(0xb5402f,1.16),{c:0xb5402f,k:.05,h:.03,s:[{a:[.07,1.82,.03],b:[-.07,1.82,.03],r:.075,bone:'neck'}]}]}),
  aoi:()=>makePerson({w:.94,shirt:0xc9432f,legs:0x2f4468,skin:0xe4b791,shoes:0xe9e4d6,brow:0x2f2524,shirtG:'if(abs(p.x)<.035&&p.z>0.)c=hx(0xf3ecd8);if(p.y<1.12&&abs(p.x)<.3)c=hx(0xf3ecd8);',parts:[hairLong(0x2f2524),{c:0xf4f0e4,k:.03,h:.026,s:H({a:[.15,2.2,.0],b:[.05,2.215,.155],r:.03},{a:[-.15,2.2,.0],b:[-.05,2.215,.155],r:.03},{a:[.05,2.215,.155],b:[-.05,2.215,.155],r:.03})}]}),
  taku:()=>{const a=makePerson({w:.94,shirt:0x2f8a5b,legs:0xe8b93a,skin:0xdfae88,shoes:0x33373b,brow:0x2f2524,flare:.12,crop:.3,shirtG:'if(abs(p.x)<.03&&p.z>0.)c=hx(0xe8b93a);',parts:[hairShort(0x2f2524)]});a.root.scale.setScalar(.84);return a},
  kato:()=>makePerson({w:1.1,shirt:0xece6d6,legs:0x5c4a3d,skin:0xdba987,shoes:0x3d342e,brow:0x57493f,parts:[hairShort(0x57493f),{c:0xf3efe4,k:.04,h:.028,s:H({a:[0,2.29,-.01],e:[.185,.085,.18]})},apron(0x7a4e34,1.1)],extra:({B,W})=>specs(B,W)}),
  sora:()=>makePerson({w:.95,shirt:0x3d5784,legs:0x8e8576,skin:0xe9c0a0,shoes:0x6a4536,brow:0x3b2f2c,flare:.11,crop:.28,shirtG:'if(length(p.xy-vec2(.09,1.25))<.05)c=hx(0xe0b23e);if(length(p.xy-vec2(-.07,1.36))<.035)c=hx(0xd45b45);',parts:[hairLong(0x4a3630),{c:0xb5402f,k:.04,h:.028,s:H({a:[.03,2.32,-.03],e:[.215,.075,.2]},{a:[.05,2.38,-.03],b:[.05,2.42,-.03],r:.018})}]}),
  oka:()=>makePerson({w:1.02,shirt:0x7d8f6a,legs:0x77706a,skin:0xdcab88,shoes:0x4a4038,brow:0xe6e2d8,parts:[{c:0xe9e5db,k:.05,h:.027,s:H({a:[0,2.13,-.06],e:[.182,.17,.155]},{a:[.0,2.02,.19],b:[.0,1.9,.17],r:.055,r2:.035})}],extra:({B,W})=>specs(B,W,0x8a8378)})};
