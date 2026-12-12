import re
p='/mnt/user-data/outputs/runeterra_corrigido.html'
s=open(p,encoding='utf-8').read()
def rep(old,new,n=1):
    global s
    assert s.count(old)==n,(s.count(old),old[:80])
    s=s.replace(old,new)
# 1) obstáculos desligados (temporário)
rep("(function layoutObstacles(){","const OBSTACLES=false; /* TEMPORÁRIO: troque para true para voltar os obstáculos */\n(function layoutObstacles(){if(!OBSTACLES)return;")
# 2) hordas: perseguem pela área toda, sem amontoar
rep("patrolMin:x-2*T,patrolMax:x+5*T,ret:false","patrolMin:a.x1+8,patrolMax:a.x2-24,slot:i,ret:false")
rep("near=ad<150&&Math.abs(P.y-e.y)<45","near=ad<260&&Math.abs(P.y-e.y)<45")
rep("e.flash-=dt;e.cd-=dt;e.stun-=dt;","e.flash-=dt;e.cd-=dt;e.stun-=dt;e.atk-=dt;")
rep("if(e.type===0){e.dir=Math.sign(dx)||1;if(near&&ad>18){const nx=e.x+e.dir*spec.speed*dt;e.x=clamp(nx,e.patrolMin,e.patrolMax);}}",
"if(e.type===0){e.dir=Math.sign(dx)||1;const stopD=16+e.slot*13;if(near&&ad>stopD){e.x=clamp(e.x+e.dir*spec.speed*dt,e.patrolMin,e.patrolMax);}\n  if(e.wind>0){e.wind-=dt;if(e.wind<=0){e.atk=.18;if(ad<28&&Math.abs(P.y-e.y)<30)hurt(spec.damage,Math.sign(dx)||1);}}\n  else if(e.cd<=0&&near&&ad<26){e.cd=1.4;e.wind=.3;}}")
rep("if(ad<3*T)e.x=clamp(e.x-e.dir*spec.speed*.7*dt,e.patrolMin,e.patrolMax);","if(ad<3*T)e.x=clamp(e.x-e.dir*spec.speed*.7*dt,e.patrolMin,e.patrolMax);else if(ad>6*T)e.x=clamp(e.x+e.dir*spec.speed*.8*dt,e.patrolMin,e.patrolMax);")
rep("if(ad<5*T)e.x=clamp(e.x-e.dir*spec.speed*.7*dt,e.patrolMin,e.patrolMax);","if(ad<5*T)e.x=clamp(e.x-e.dir*spec.speed*.7*dt,e.patrolMin,e.patrolMax);else if(ad>8*T)e.x=clamp(e.x+e.dir*spec.speed*.8*dt,e.patrolMin,e.patrolMax);")
rep("if(hitRect(P,e))hurt(spec.damage,Math.sign(dx)||1,e.type===2?'cannon':'normal');",
"for(const o of enemiesList){if(o===e||o.dead||!o.active||o.horde!==e.horde)continue;const sep=(e.x+e.w/2)-(o.x+o.w/2);if(Math.abs(sep)<13)e.x=clamp(e.x+(sep===0?(e.slot<o.slot?-1:1):Math.sign(sep))*45*dt,e.patrolMin,e.patrolMax);}\n if(hitRect(P,e))hurt(spec.damage,Math.sign(dx)||1,e.type===2?'cannon':'normal');")
rep("if(!e.dead){R(x,y-6,e.w,3,'#351c2b');","if(e.type===0){if(e.wind>0)R(x+(e.dir>0?11:-7),y+3,5,2,'#ffd54a');if(e.atk>0)R(x+(e.dir>0?10:-12),y+4,12,3,'#ffe9a8');}\n if(!e.dead){R(x,y-6,e.w,3,'#351c2b');")
# 3) Shift desvia dos tiros (mago, canhão, Gromp)
rep("y:e.y+5,vx:e.dir*75","y:e.y+1,vx:e.dir*75")
rep("y:e.y+7,vx:e.dir*55","y:e.y+3,vx:e.dir*55")
rep("s.life-=dt;if(s.x>P.x&&s.x<P.x+P.w&&s.y>P.y&&s.y<P.y+P.h){","s.life-=dt;const sa=areaAt(s.x).type;if(sa==='shop'||sa==='shopPath')s.life=0;if(s.life>0&&s.x>P.x&&s.x<P.x+P.w&&s.y>P.y&&s.y<P.y+P.h-3){")
rep("<b>Shift:</b> abaixar/deslizar","<b>Shift:</b> abaixar/deslizar (desvia dos tiros)")
# 4) alcance da espada
rep("const hb={x:P.face>0?P.x+P.w:P.x-18,y:P.y-2,w:18,h:P.h+4};","const hb={x:P.face>0?P.x+P.w:P.x-30,y:P.y-2,w:30,h:P.h+4};")
rep("const sx=f>0?x+8:x-17;R(sx,y+5,17,3,'#e3e9f1');R(sx+(f>0?14:0),y+3,3,6,'#fff');","const sx=f>0?x+8:x-28;R(sx,y+5,28,3,'#e3e9f1');R(sx+(f>0?25:0),y+3,3,6,'#fff');")
rep("R(f>0?x+9:x-9,y+3,10,2,'#e3e9f1')","R(f>0?x+9:x-21,y+3,22,2,'#e3e9f1')")
rep("R(f>0?x+10:x-10,y+3,10,2,'#e3e9f1')","R(f>0?x+10:x-22,y+3,22,2,'#e3e9f1')")
# 5) área segura da loja: nada machuca lá
rep("function hurt(d,sx=1,source='normal'){if(P.inv>0||P.dead)return;","function hurt(d,sx=1,source='normal'){if(P.inv>0||P.dead)return;const sz=currentArea().type;if(sz==='shop'||sz==='shopPath')return;")
rep("function updateAreas(){const ca=currentArea();","let wasSafe=false;\nfunction updateAreas(){const ca=currentArea();const safe=ca.type==='shop'||ca.type==='shopPath';if(safe&&!wasSafe)sayToast('Área segura',2);wasSafe=safe;")
# 6) texto nítido: camada 3x só para textos
rep("canvas{width:min(100%,960px);aspect-ratio:16/9;image-rendering:pixelated;border:4px solid var(--fg);border-radius:4px;background:#101923}",
"#stage{position:relative;width:min(100%,960px);aspect-ratio:16/9;border:4px solid var(--fg);border-radius:4px;background:#101923;overflow:hidden}\n#stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block}\n#c{image-rendering:pixelated}\n#ui{pointer-events:none}")
rep('<canvas id="c" width="320" height="180"></canvas>','<div id="stage"><canvas id="c" width="320" height="180"></canvas><canvas id="ui" width="960" height="540"></canvas></div>')
rep("g.imageSmoothingEnabled=false;","g.imageSmoothingEnabled=false;\nconst u=document.getElementById('ui').getContext('2d');\nfunction uiReset(){u.setTransform(3,0,0,3,0,0);u.clearRect(0,0,W,H);u.shadowColor='rgba(0,0,0,.9)';u.shadowOffsetX=2;u.shadowOffsetY=2;u.shadowBlur=0;}")
rep("draw();requestAnimationFrame(frame);","uiReset();draw();requestAnimationFrame(frame);")
for name in ['drawHUD','drawDialogue','wrapText','drawShopUI','drawPackUI']:
    m=re.search(r"^function "+name+r"\(.*$",s,re.M); assert m,name
    line=m.group(0); new=line.replace('g.','u.'); assert 'g.' not in new.replace('u.','')
    s=s.replace(line,new)
s=s.replace("px monospace'","px Verdana,Tahoma,sans-serif'")
rep("u.fillText(coins,15,5);","if(!shopOpen)u.fillText(coins,15,5);")
rep("u.fillText(`Minions ${kills}/18`,6,17);","if(!shopOpen)u.fillText(`Minions ${kills}/18`,6,17);")
rep("u.fillText(h.label,6,28);","if(!shopOpen)u.fillText(h.label,6,28);")
rep("if(toastT>0){u.textAlign","if(toastT>0&&!shopOpen){u.textAlign")
open(p,'w',encoding='utf-8').write(s);print('ok')
