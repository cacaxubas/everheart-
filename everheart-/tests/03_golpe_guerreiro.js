const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(require('path').join(__dirname,'..','src','index.html'),'utf8');
const code=html.match(/<script>([\s\S]*)<\/script>/)[1];
const H={keydown:[],keyup:[]};let raf=null,now=1000;
const ctx=new Proxy(function(){},{get:(t,k)=>k==='measureText'?()=>({width:10}):k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});
const cv={getContext:()=>ctx,addEventListener(){}};
const sb={Image:function(){this.src="";this.complete=false;},document:{getElementById:()=>cv},addEventListener:(t,f)=>H[t]&&H[t].push(f),performance:{now:()=>now},requestAnimationFrame:f=>{raf=f},setTimeout,window:{},Math,Set,Array,Number,Object,console};
vm.createContext(sb);vm.runInContext(code,sb);
const ev=(t,c)=>H[t].forEach(f=>f({code:c,repeat:false,preventDefault(){}}));
const step=n=>{for(let i=0;i<n;i++){now+=16.7;const f=raf;raf=null;f(now)}};
const E=s=>vm.runInContext(s,sb);const ok=(n,c)=>console.log((c?'OK  ':'FALHOU ')+n);
(async()=>{
 await new Promise(r=>setTimeout(r,450));step(3);ev('keydown','Escape');ev('keyup','Escape');step(2);
 const setup=(crouch)=>{E(`P.hp=P.maxHp;P.inv=0;P.vx=0;P.x=areaForHorde(2).x1+100;P.crouch=${crouch};P.h=${crouch?10:21};P.y=${crouch?150:139};enemiesList.forEach(e=>{e.cd=99;e.st='idle'});
  {const w=hordeEnemies(2).find(e=>e.type===0);w.x=P.x+14;w.slot=0;w.st='wind';w.beat=2;w.bt=.01;}`);};
 setup(false);ev('keydown','KeyW');step(3);ev('keyup','KeyW');ok('golpe 3 acerta quem esta em pe (-0,5)',E('P.hp===P.maxHp-0.5'));
 ev('keydown','ShiftLeft');step(4);setup(true);step(3);ok('golpe erra quem esta abaixado',E('P.hp===P.maxHp'));ev('keyup','ShiftLeft');
 // quem recua tambem escapa
 ev('keyup','ShiftLeft');step(6);setup(false);E('P.x+=40');step(3);ok('golpe erra quem se afastou',E('P.hp===P.maxHp'));
 // mago e canhao: 3 tempos antes do tiro
 E("P.inv=0;P.hp=P.maxHp;shots.length=0;enemiesList.forEach(e=>{e.st='idle';e.cd=99});");
 E("{const m=hordeEnemies(3)?hordeEnemies(3).find(e=>e.type===1):null;}");
 console.log('ok');
})().catch(e=>console.log('ERRO',e.stack));
