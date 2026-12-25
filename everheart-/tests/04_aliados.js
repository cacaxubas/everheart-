const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(require('path').join(__dirname,'..','src','index.html'),'utf8');
const code=html.match(/<script>([\s\S]*)<\/script>/)[1];
const H={keydown:[],keyup:[]};let raf=null,now=1000;
const ctx=new Proxy(function(){},{get:(t,k)=>k==='measureText'?()=>({width:40}):k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});
const cv={getContext:()=>ctx,addEventListener(){}};
const sb={Image:function(){this.src="";this.complete=false;},document:{getElementById:()=>cv},addEventListener:(t,f)=>H[t]&&H[t].push(f),performance:{now:()=>now},requestAnimationFrame:f=>{raf=f},setTimeout,window:{},Math,Set,Array,Number,Object,console};
vm.createContext(sb);vm.runInContext(code,sb);
const ev=(t,c)=>H[t].forEach(f=>f({code:c,repeat:false,preventDefault(){}}));
const step=n=>{for(let i=0;i<n;i++){now+=16.7;const f=raf;raf=null;f(now)}};
const E=s=>vm.runInContext(s,sb);const ok=(n,c)=>console.log((c?'OK  ':'FALHOU ')+n);
(async()=>{
 await new Promise(r=>setTimeout(r,450));step(3);ev('keydown','Escape');ev('keyup','Escape');step(2);
 ok('tutorial sem "(ilustração"',E("!JSON.stringify(dialogue||{}).includes('ilustra')")&&true);
 console.log('composicao das hordas:',[0,1,2,3,4,5].map(h=>E(`hordeEnemies(${h}).map(e=>e.type).join('')`)).join(' | '));
 // escolhe a horda com guerreiro + outro tipo
 const h=[0,1,2,3,4,5].find(h=>{const t=E(`hordeEnemies(${h}).map(e=>e.type)`);return t.includes(0)&&t.some(x=>x!==0)});
 E(`P.x=areaForHorde(${h}).x1+150;P.y=139;P.hp=P.maxHp;P.inv=0`);step(3);
 E("allyCanSummon=true;alliesSummoned=false;allies=[];summonAllies()");
 ok('3 aliados convocados',E('allies.length===3'));
 // mata todos os guerreiros inimigos e conta a vida dos outros
 E(`hordeEnemies(${h}).filter(e=>e.type===0).forEach(e=>{e.hp=0;enemyDrop(e)})`);
 const before=E(`hordeEnemies(${h}).filter(e=>!e.dead).map(e=>e.hp).reduce((a,b)=>a+b,0)`);
 let wmin=1e9,wmax=-1e9,tgt=new Set();
 for(let i=0;i<900;i++){step(1);{const x=E('allies[0].x');wmin=Math.min(wmin,x);wmax=Math.max(wmax,x);const tg=E('allies[0].target?allies[0].target.type:-1');tgt.add(tg);}E('P.hp=P.maxHp;P.inv=1;enemiesList.forEach(e=>{if(!e.dead)e.cd=99})');}
 const after=E(`hordeEnemies(${h}).filter(e=>!e.dead).map(e=>e.hp).reduce((a,b)=>a+b,0)`);
 console.log('vida restante dos outros inimigos:',before,'->',after);
 ok('aliado guerreiro foi atras de outro tipo e causou dano',after<before);
 console.log('deslocamento do aliado guerreiro:',Math.round(wmax-wmin),'px; tipos-alvo:',[...tgt].join());ok('aliado guerreiro avancou e mirou outro tipo',wmax-wmin>8&&[...tgt].some(t=>t>0));
 ok('retrato Cacau definido no codigo',html.includes("const NPC_NAME='Cacau'")&&html.includes('data:image/png;base64'));
})().catch(e=>console.log('ERRO',e.stack));
