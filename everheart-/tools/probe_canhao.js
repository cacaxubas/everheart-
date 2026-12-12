const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(require('path').join(__dirname,'..','src','index.html'),'utf8');
const code=html.match(/<script>([\s\S]*)<\/script>/)[1];
const H={keydown:[],keyup:[]};let raf=null,now=1000;
const ctx=new Proxy(function(){},{get:(t,k)=>k==='measureText'?()=>({width:40}):k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});
const cv={getContext:()=>ctx,addEventListener(){}};
const sb={document:{getElementById:()=>cv},addEventListener:(t,f)=>H[t]&&H[t].push(f),performance:{now:()=>now},requestAnimationFrame:f=>{raf=f},setTimeout,window:{},Math,Set,Array,Number,Object,console};
vm.createContext(sb);vm.runInContext(code,sb);
const ev=(t,c)=>H[t].forEach(f=>f({code:c,repeat:false,preventDefault(){}}));
const step=n=>{for(let i=0;i<n;i++){now+=16.7;const f=raf;raf=null;f(now)}};
const E=s=>vm.runInContext(s,sb);
(async()=>{await new Promise(r=>setTimeout(r,450));step(3);ev('keydown','Escape');ev('keyup','Escape');step(2);
 const h=4; E(`P.x=areaForHorde(${h}).x1+60;P.y=146;P.hp=P.maxHp;P.inv=0`);step(3);
 let log=[];for(let i=0;i<500;i++){step(1);E('P.hp=P.maxHp;P.inv=1');const c=E(`hordeEnemies(${h}).map(e=>e.type+':'+Math.round(e.x-P.x)+':'+(e.st||'-')+':'+Math.round(e.cd*10)/10).join(' ')`);if(i%60===0)log.push(c+' shots='+E('shots.length'));}
 console.log(log.join('\n'));
 console.log('area',E('JSON.stringify(areaForHorde(4))'),'P',E('P.x'));
})();
