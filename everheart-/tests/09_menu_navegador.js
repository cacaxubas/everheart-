// Menu (tela inicial, coleção, conquistas, pausa, volume) em NAVEGADOR REAL (Playwright/Chromium).
// Sem Playwright instalado, o teste é pulado (os demais testes rodam sem menu, como sempre).
let chromium;try{({chromium}=require('playwright'));}catch(e){console.log('PULADO: playwright não instalado (teste de menu precisa de navegador real)');process.exit(0);}
const path=require('path');const URL='file://'+path.join(__dirname,'..','src','index.html');
const ok=(n,c)=>console.log((c?'OK  ':'FALHOU ')+n);
(async()=>{
 const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:980,height:600}});
 await ctx.addInitScript(()=>{window.__osc=0;const A=window.AudioContext;window.AudioContext=function(){const c=new A();const co=c.createOscillator.bind(c);c.createOscillator=()=>{window.__osc++;return co();};return c;};});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 const E=(f,a)=>p.evaluate(f,a),vis=s=>p.locator(s).isVisible(),wait=ms=>p.waitForTimeout(ms);
 await p.goto(URL);await wait(700);
 // --- 1. tela inicial primeiro
 ok('abre na TELA INICIAL (imagem original carregada, 1280x720)',await vis('#sc-title')&&await E(()=>document.querySelector('#ov-plate').naturalWidth===1280));
 ok('jogo congelado e sem tutorial enquanto a tela inicial está aberta',await E(()=>{const x=P.x;return MENU.on&&MENU.block&&!dialogue;}));
 const x0=await E(()=>P.x);await p.keyboard.down('KeyD');await wait(400);await p.keyboard.up('KeyD');
 ok('teclas não mexem no jogo na tela inicial',(await E(()=>P.x))===x0&&!(await E(()=>!!dialogue)));
 const r=await E(()=>{const s=document.getElementById('stage').getBoundingClientRect(),i=document.querySelector('#ov-plate').getBoundingClientRect();return [s.width-8,i.width,s.height-8,i.height];});
 ok('imagem ocupa o palco todo (escala 640x360 → palco)',Math.abs(r[0]-r[1])<2&&Math.abs(r[2]-r[3])<2);
 // --- 2. coleção vazia / conquistas
 await p.click('[aria-label="Coleção"]');await wait(100);
 ok('COLEÇÃO abre (0/8, 8 espaços)',await vis('#sc-col')&&(await p.textContent('#ov-cnt'))==='0/8'&&(await p.locator('#ov-slots .slot').count())===8);
 await p.click('[data-tab="toys"]');ok('aba Bonecos 0/1',(await p.textContent('#ov-cnt'))==='0/1');
 await p.keyboard.press('Escape');await wait(80);ok('ESC na coleção volta à tela inicial',await vis('#sc-title')&&!(await vis('#sc-col')));
 await p.click('[aria-label="Conquistas"]');await wait(100);ok('CONQUISTAS abre',await vis('#sc-ach')&&/Em breve/.test(await p.textContent('#sc-ach')));
 await p.click('#sc-ach .back');await wait(80);ok('Voltar → tela inicial',await vis('#sc-title'));
 // --- 3. iniciar
 await p.click('#ov-start');await wait(700);
 ok('INICIAR entra no jogo (tela some, engrenagem aparece, tutorial abre)',!(await vis('#sc-title'))&&await vis('#ov-gear')&&await E(()=>!!dialogue&&MENU.screen==='play'&&!MENU.block));
 await p.keyboard.press('Escape');await wait(100);
 ok('ESC no diálogo pula o diálogo e NÃO abre a pausa (comportamento antigo)',await E(()=>!dialogue&&!MENU.pause));
 const xa=await E(()=>P.x);await p.keyboard.down('KeyD');await wait(500);await p.keyboard.up('KeyD');
 ok('gameplay normal: jogador anda',(await E(()=>P.x))>xa+10);
 // --- 4. pausa
 await p.click('#ov-gear');await wait(100);
 ok('engrenagem abre PAUSA (Continuar / Reiniciar fase / Voltar ao menu / Volume)',await vis('#ov-pm')&&await vis('#ov-resume')&&await vis('#ov-restart')&&await vis('#ov-tomenu')&&await E(()=>MENU.pause&&MENU.block));
 const xp=await E(()=>P.x);await p.keyboard.down('KeyD');await wait(400);await p.keyboard.up('KeyD');
 ok('jogo pausado de verdade (tecla não move, tempo não corre)',(await E(()=>P.x))===xp);
 await p.keyboard.press('Escape');await wait(80);ok('ESC fecha a pausa',!(await vis('#ov-pm'))&&await E(()=>!MENU.block));
 await p.keyboard.press('Escape');await wait(80);ok('ESC abre a pausa em gameplay',await vis('#ov-pm'));
 await p.click('#ov-resume');await wait(80);
 await E(()=>{P.x=300;P.vx=0});await wait(100);const xb=await E(()=>P.x);await p.keyboard.down('KeyD');await wait(400);await p.keyboard.up('KeyD');
 ok('CONTINUAR retoma o jogo',!(await vis('#ov-pm'))&&(await E(()=>P.x))>xb+8);
 // --- 5. volume e mudo de verdade
 await p.click('#ov-gear');await wait(80);
 await p.click('#ov-pm .vol .b[data-v="5"]');ok('barra 5 → volume máximo',await E(()=>SET.lvl===5&&Math.abs(VOLK-5/3)<1e-9&&!MUTE));
 await p.click('#ov-pm .vol .b[data-v="1"]');ok('barra 1 → volume baixo',await E(()=>SET.lvl===1&&Math.abs(VOLK-1/3)<1e-9));
 await p.click('#ov-pm .vol .b[data-v="3"]');
 let o0=await E(()=>window.__osc);await E(()=>snd(440,.05));const som=(await E(()=>window.__osc))>o0;
 await p.click('#ov-pm .vol .sk');ok('MUDO liga',await E(()=>MUTE)&&await p.locator('#ov-pm .vol.m').count()===1);
 o0=await E(()=>window.__osc);await E(()=>snd(440,.05));await E(()=>Boss03.Sound.tone(300,.05));
 ok('com volume: toca som; mudo: nenhum som (jogo e Boss03)',som&&(await E(()=>window.__osc))===o0);
 await p.click('#ov-pm .vol .sk');ok('MUDO desliga',await E(()=>!MUTE));
 await p.click('#ov-resume');
 // --- 6. coleção real: cartas reveladas e Funko
 for(const [pk,n] of [['gromp',0],['gromp',1],['gromp',2],['wolves',0]]){await E(([pk,n])=>{curPack=PACKS[pk];packState='opened';cardUp=true;cardIndex=n;},[pk,n]);await wait(60);}
 await E(()=>{packState='none';funkoOwned=true;});await wait(80);
 ok('cartas reveladas entram na coleção (3 do Gromp + 1 dos Lobos) e o Funko também',await E(()=>Object.keys(COLL.cards).sort().join()==='g0,g1,g2,w0'&&COLL.funko));
 // --- 7. reiniciar fase
 await E(()=>{P.x=900;coins=77;});await p.click('#ov-gear');await p.click('#ov-restart');
 ok('REINICIAR pede confirmação',await vis('#ov-cf')&&/Reiniciar/.test(await p.textContent('#ov-cft')));
 await p.click('#ov-no');ok('NÃO cancela (nada muda)',await vis('#ov-resume')&&(await E(()=>P.x))===900);
 await p.click('#ov-restart');await Promise.all([p.waitForNavigation({waitUntil:'load'}),p.click('#ov-yes')]);await wait(900);
 ok('SIM reinicia a fase: direto no jogo (sem tela inicial), tudo zerado, tutorial de novo',!(await vis('#sc-title'))&&await E(()=>P.x<100&&coins===0&&!!dialogue&&MENU.screen==='play'));
 ok('coleção e volume sobrevivem ao reinício',await E(()=>COLL.cards.g0&&COLL.cards.w0&&COLL.funko&&SET.lvl===3));
 // --- 8. voltar ao menu
 await p.click('#ov-gear');await p.click('#ov-tomenu');ok('VOLTAR AO MENU pede confirmação',await vis('#ov-cf')&&/menu/.test(await p.textContent('#ov-cft')));
 await Promise.all([p.waitForNavigation({waitUntil:'load'}),p.click('#ov-yes')]);await wait(800);
 ok('SIM volta à tela inicial (jogo congelado, sem tutorial)',await vis('#sc-title')&&await E(()=>MENU.block&&!dialogue&&MENU.screen==='title'));
 await p.click('[aria-label="Coleção"]');await wait(100);
 ok('coleção persistida: 4/8 cartas com arte e Funko em Bonecos',(await p.textContent('#ov-cnt'))==='4/8'&&(await p.locator('#ov-slots .slot.has').count())===4);
 await p.click('[data-tab="toys"]');await wait(60);ok('aba Bonecos: Funko 1/1',(await p.textContent('#ov-cnt'))==='1/1'&&(await p.locator('#ov-slots canvas').count())===1);
 await p.screenshot({path:process.env.SHOTS?process.env.SHOTS+'/menu_colecao_bonecos.png':undefined}).catch(()=>{});
 // --- 9. telas pequenas
 await p.setViewportSize({width:420,height:800});await wait(200);
 const r2=await E(()=>{const s=document.getElementById('stage').getBoundingClientRect(),o=document.getElementById('ov').getBoundingClientRect();return [s.width-8,o.width];});
 ok('painel acompanha o tamanho do palco em tela pequena',Math.abs(r2[0]-r2[1])<2);
 ok('nenhum erro de JavaScript durante toda a navegação',errs.length===0);
 if(errs.length)console.log(errs.join('\n'));
 await b.close();
})().catch(e=>{console.log('ERRO '+e.message);process.exit(1);});
