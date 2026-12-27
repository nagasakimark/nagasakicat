// Run with Node 24: node tests/story.mjs
// Exercise game actions, NPC routines and travel in one continuous game.
// Position the cat by each puzzle. Rendering, audio and input devices are stubbed.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';

let seed=77;
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32);
const three=new URL('../lib/three.module.min.js',import.meta.url).href;
registerHooks({
  resolve(id,ctx,next){
    if(id==='three')return {shortCircuit:true,url:'file:///mock-three.mjs'};
    return next(id,ctx);
  },
  load(url,ctx,next){
    if(url==='file:///mock-three.mjs')return {
      shortCircuit:true,format:'module',source:`
        export * from '${three}';
        export class WebGLRenderer {
          shadowMap={};
          setClearColor(){} setPixelRatio(){} setSize(){}
        }`
    };
    return next(url,ctx);
  }
});

const noop=()=>stub;
const stub=new Proxy(noop,{get(_,key){
  if(key==='querySelectorAll')return ()=>[];
  if(key==='contains')return ()=>false;
  if(key===Symbol.toPrimitive)return ()=>0;
  return stub;
}});
const iceTest=process.argv.includes('--ice');
const elements={};
const document={
  createElement:()=>Object.create(stub),
  querySelector:id=>elements[id]??=Object.create(stub),
  documentElement:{},addEventListener(){}
};
Object.assign(globalThis,{
  window:globalThis,document,devicePixelRatio:1,matchMedia:()=>({matches:false}),
  ResizeObserver:class{observe(){}},location:{hash:iceTest?'#test2':'#test'},addEventListener(){},
  localStorage:{getItem:()=>null,setItem(){}}
});
await import('../js/main.js');
await new Promise(resolve=>setTimeout(resolve,100));
const {E,K,items,step,ground,play}=globalThis;
function tick(seconds){
  for(let j=0;j<Math.round(seconds*30);j++)step(1/30);
}
function until(test){
  for(let j=0;j<160&&!test();j++)tick(.25);
  assert.ok(test(),String(test));
}
function near(x,z,dx=0,dz=1,y=ground(x+dx,z+dz,6)[0]){
  Object.assign(K,{x:x+dx,z:z+dz,y,yaw:Math.atan2(-dx,-dz),air:false,v:0,vy:0,pushT:0,sit:false});
  tick(.067);
}
function act(word,seconds=.6){
  assert.equal(E.option()?.w,word,`Expected ${word} at ${K.x}, ${K.z}`);
  E.doAct();
  tick(seconds);
}
function check(id){
  assert.ok(E.done.has(id),id);
  console.log('PASS',id);
}
function ride(area){
  K.yaw=Math.PI;
  act('Get on',21);
  K.yaw=Math.PI;
  assert.equal(E.area,area);
  assert.notEqual(E.option()?.w,'Get on');
  tick(8);
}

play();
tick(1);
// node tests/story.mjs --ice checks earlier meows than the main route.
if(iceTest){
  const emma=items.bag.owner,ice=items.ice;
  // Ring while Emma is occupied. Leaving the flowers cancels her photo.
  near(7.7,-33,-1.5,0);act('Sit',1.2);
  until(()=>emma.state==='pic');
  for(const delay of [0,4]){
    near(3.79,-19.6,0,1.1);act('Ring',1);
    until(()=>ice.state==='npc');
    tick(delay);
    assert.equal(emma.state,'buy');
    if(delay)near(emma.x,emma.z);
    E.meow();tick(1);
    assert.equal(ice.state,'ground');
    const p=ice.mesh.position;
    E.goto(p.x,p.z);tick(2);
    act('Eat',2);check('ice');
    assert.equal(ice.state,'home');
    tick(6);
  }
  process.exit(0);
}

// Harbor
near(-6.74,-2.02);act('Drink',2); check('milk');
near(-3.58,-2.8,0,0);act('Sit',1); check('news');
tick(4);
near(7.6,-2.7);act('Play',3); check('drum');
const umi=items.hat.owner;until(()=>umi.asleep);
near(3.55,2.95,0,0);K.yaw=-1.2;act('Get'); check('hat');E.meow();tick(1);
near(.87,3.36,0,-1);act('Get',.3);
near(-6.7,1,0,-1);tick(.2);act('Put in',1); check('fish');
near(1.32,3.28,0,-1);act('Get',.3);
near(-3.6,-2.5,0,1.3);tick(.2);act('Put on',14); check('table');
near(-3.58,-2.8,0,1.6);act('Get',.3);
near(1.5,-5.2);tick(.2);act('Put down',20); check('gate1');
E.goto(1.5,-10.6);tick(4);assert.equal(E.area,2);tick(3);

// Oura Church
const em=items.bag.owner,ken=items.cap.owner;
until(()=>em.state==='post');
near(3.79,-19.6,0,1.1);act('Ring',1.2); check('bell');
near(2.7,-21.7,-1,0);until(()=>items.can.owner.state==='serve');act('Get');
near(3,-31.95);act('Get water',1.6);
near(-3.4,-33.3,0,1.5);act('Give water',2); check('water');E.meow();tick(.6);
until(()=>em.state==='ice');
near(em.x,em.z);E.meow();tick(1);let p=items.ice.mesh.position;
near(p.x,p.z,0,.55);act('Eat',2); check('ice');
near(7.7,-33,-1.5,0);act('Sit',1);until(()=>E.done.has('photo')); check('photo');
near(.2,-31.6,0,-1);until(()=>E.option()?.w==='Push');act('Push');until(()=>ken.state==='crouch');
near(ken.x,ken.z,.55,0);act('Get'); check('cap');E.meow();tick(4);
near(5.5,-25.75,0,1);act('Get',.3);
near(-4.9,-10.3,0,0);tick(22); check('bag');ride(3);

// Chinatown
near(67.65,-26.85);act('Get');
near(47.7,-26);act('Put down'); check('tiger');
for(let j=0;j<3;j++){
  near(64,-24.2);act('Hit',1.5);
  near(60.75,-29.3);act('Get');
  near(58.7,-27.5);act('Put in',3);
}
check('lantern');
near(49.1,-17.4);act('Dance');
for(let j=0;j<3;j++){E.goto(45,-19);tick(2);E.goto(51,-19);tick(2)}
check('dance');
near(52.45,-27,0,1.3);act('Eat',2); check('bun');
near(65.5,-17.6);act('Get');
// Meowing before the animation finishes used to crash both food actions.
near(54.65,-27,0,1.3);act('Put in',.05);E.meow();tick(4); check('shrimp');
near(51.75,-26.85,0,1.3);act('Get',.3);
near(60,-37);tick(.2);act('Put down',18); check('gate2');
E.goto(60,-46);tick(5);assert.equal(E.area,4);

// Megane Bridge
near(59.7,-71.2,.7,0,-2.3);act('Touch',1); check('heart');
near(60.5,-68.4,0,0,-2.3);E.goto(71,-68.4);tick(4); check('stones');
near(70.7,-69.8,0,0,-2.3);E.meow();tick(1); check('turtle');
until(()=>items.bread.owner.state==='river');
near(56.95,-62.55);act('Get');
near(60.2,-68,0,0,-2.3);act('Give',.05);E.meow();tick(5); check('bread');
near(52.6,-66.2,0,0);
for(let j=0;j<3;j++){E.goto(50.6,-69);tick(1.6);E.goto(52.6,-69);tick(1.6)}
check('paint');
tick(7);
near(50.75,-75.2,0,1.3);act('Get');
near(50.8,-52.4,0,0);tick(6); check('castella');ride(5);assert.equal(K.hold,items.cas);

// Homecoming
E.goto(1.5,-9.8);tick(3);
E.goto(1.5,-3.8);tick(4);assert.ok(K.z>=-5,'return gate');
near(5,3,0,0);act('Give',.05);E.meow();tick(40); check('kittens');
assert.equal(document.querySelector('#end').hidden,false);
document.querySelector('#keep').onclick();tick(3);
assert.equal(E.done.size,26);assert.equal(E.free,true);assert.equal(K.hold,null);
