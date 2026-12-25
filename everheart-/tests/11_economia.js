/* Economia de Runeterra do Amor: 6 hordas (360) + 3 minibosses (300) = 660 = 630 (loja) + 30 (ULT). Cada pagamento acontece uma única vez. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const ORDER=['config','collision','animation-controller','golem-renderer','effects','dodge-system','attacks','movement','combat','arena-interface','reward-chest','boss-ai','colosso'];
const modDir=path.join(__dirname,'..','src','boss03');
const html=fs.readFileSync(require('path').join(__dirname,'..','src','index.html'),'utf8');
const code=html.match(/<script>([\s\S]*)<\/script>/)[1];
const H={keydown:[],keyup:[]};let raf=null,now=1000;
const ctx=new Proxy(function(){},{get:(t,k)=>k==='measureText'?()=>({width:40}):k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});
const cv={width:240,height:200,getContext:()=>ctx,addEventListener(){}};
const sb={Image:function(){this.src="";this.complete=false;},document:{getElementById:()=>cv,createElement:()=>cv},ImageData:class{constructor(d){this.data=d;}},addEventListener:(t,f)=>H[t]&&H[t].push(f),performance:{now:()=>now},requestAnimationFrame:f=>{raf=f},setTimeout,window:{},Math,Set,Array,Number,Object,console};
sb.Image=function(){this.complete=true;this.naturalWidth=5456;this.naturalHeight=180;};
vm.createContext(sb);
for(const f of ORDER)vm.runInContext(fs.readFileSync(path.join(modDir,f+'.js'),'utf8'),sb,{filename:f+'.js'});
sb.Boss03.GolemRenderer.render=()=>{};
vm.runInContext(code,sb);
const step=n=>{for(let i=0;i<n;i++){now+=16.7;const f=raf;raf=null;f(now)}};
const E=s=>vm.runInContext(s,sb);let fails=0;const ok=(n,c)=>{if(!c)fails++;console.log((c?'OK  ':'FALHOU ')+n)};
(async()=>{
 await new Promise(r=>setTimeout(r,450));step(3);
 ok('preços da loja: 30+60+90+120+150+180 = 630',JSON.stringify(E('SHOP_ITEMS.map(i=>i.price)'))==='[30,60,90,120,150,180]'&&E('SHOP_ITEMS.reduce((a,i)=>a+i.price,0)')===630);
 ok('recompensas das hordas: 40,50,50,60,70,90 = 360',JSON.stringify(E('HORDES.map(h=>h.reward)'))==='[40,50,50,60,70,90]'&&E('HORDES.reduce((a,h)=>a+h.reward,0)')===360);
 ok('minibosses: Gromp, Lobos e Sentinela = 100 cada',E('GROMP_CFG.rewardCoins')===100&&E('WOLF_CFG.rewardCoins')===100&&E('COLOSSO_CFG.rewardCoins')===100);
 E('coins=0');
 // hordas: matar um a um não paga nada até o último; o último paga o total, uma vez
 const exp=[40,50,50,60,70,90];let total=0;
 for(let h=0;h<6;h++){
  const n=E(`hordeEnemies(${h}).length`);ok(`horda ${h+1}: 3 inimigos (inalterado)`,n===3);
  // horda 3 em diante: os aliados também derrotam (bug antigo: golpe de aliado não pagava)
  const viaAliado=h===2||h===4;
  for(let i=0;i<3;i++){
   const antes=E('coins');
   if(viaAliado&&i>=1)E(`allyDamage(hordeEnemies(${h})[${i}],9999)`);else E(`(()=>{const e=hordeEnemies(${h})[${i}];e.active=true;e.hp=0;enemyDrop(e);})()`);
   if(i<2)ok(`horda ${h+1}: abate ${i+1}/3 ainda não paga`,E('coins')===antes);
  }
  total+=exp[h];
  ok(`horda ${h+1}${viaAliado?' (abates por aliados)':''}: pagou ${exp[h]} ao concluir (total ${total})`,E('coins')===total);
  // repetir: reabater/chamar de novo não duplica
  E(`hordeEnemies(${h}).forEach(e=>enemyDrop(e))`);E(`payReward('horda${h}',999,0,0)`);
  ok(`horda ${h+1}: repetir o abate não duplica`,E('coins')===total);
 }
 ok('hordas somam exatamente 360',E('coins')===360);
 // Gromp
 E("G.state='dying';G.pt=2;updateGromp(.016)");ok('Gromp derrotado: +100 uma única vez',E('coins')===460);
 E("G.state='dying';G.pt=2;updateGromp(.016)");ok('Gromp: repetir a morte não paga de novo',E('coins')===460);
 // Lobos
 E("WV.state='dying';WV.t=2;updateWolves(.016)");ok('Lobos derrotados: +100 uma única vez',E('coins')===560);
 E("WV.state='dying';WV.t=2;updateWolves(.016)");ok('Lobos: repetir a morte não paga de novo',E('coins')===560);
 // Sentinela
 E("COL.boss.emit('defeated',{})");ok('Sentinela derrotada: +100',E('coins')===660);
 E("COL.boss.emit('defeated',{})");E("COLOSSO_CFG.rewardCoins&&payReward('sentinela',100,0,0)");ok('Sentinela: repetir o evento não paga de novo',E('coins')===660);
 ok('TOTAL = 660 (360 hordas + 300 minibosses)',E('coins')===660);
 // loja: comprar os seis itens deixa exatamente 30 para a ULT
 for(const it of E('SHOP_ITEMS.map(i=>i.id)'))E(`buyItem('${it}')`);
 ok('seis itens comprados',E('allItemsBought()'));
 ok('sobram exatamente 30 moedas para a ULT',E('coins')===30);
 console.log(fails?'\n'+fails+' falha(s)':'\nEconomia fecha em 660.');process.exit(fails?1:0);
})();
