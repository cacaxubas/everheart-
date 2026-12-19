# Guia de integração (para o Claude 01)

O módulo é independente: nada aqui acessa o Everheart, o GitHub ou arquivos externos.

## 1. Dependências
- Nenhuma biblioteca. JavaScript puro (scripts clássicos, sem módulos ES, funciona abrindo o HTML direto do disco).
- Navegador com Canvas 2D. Áudio opcional (WebAudio; se não existir, fica mudo).
- Tudo vive no namespace global `Boss03` (`globalThis.Boss03`).

## 2. Ordem de inicialização (cada arquivo depende dos anteriores)
```
config → collision → animation-controller → golem-renderer → effects → dodge-system → attacks
→ movement → combat → arena-interface → reward-chest → boss-ai → colosso
```
(`main.js` é só a demonstração; **não** copie para o jogo.) `config.js` valida a configuração ao criar o chefe.

## 3. Como usar
```js
const boss = new Boss03.Colosso({
  arena,                       // ver seção 5
  hooks: {                     // a ponte com o jogo (todos opcionais, mas os marcados * são necessários)
    getPlayer:      () => ({ getRect: () => ({x, y, w, h}) }),   // * retângulo do jogador (y = topo), coordenadas base 320x180
    getPlayerSpeed: () => 95,                                     // velocidade do jogador (o chefe anda a 60% disso)
    damageHearts:   (n) => player.hurt(n),                        // * chamado com 5 em cada golpe físico mal esquivado
    instantKill:    () => player.die(),                           // * ataque de fúria (morte instantânea)
    setCombatLocked:(v) => player.combatLocked = v,               // * true durante o despertar (bloquear ataque/esquiva)
    onDodgeSuccess: () => player.forceCrouch(0.5),                // esquiva válida: faça o jogador abaixar
    onReward:       (r) => inventory.give(r),                     // chamado UMA vez ao abrir o baú (r = null enquanto indefinida)
    onEvent:        (nome, dados) => {}                           // telemetria: telegraph, dodged, player_hit, fury_impact, defeated...
  }
});
// a cada frame:
boss.update(dt);                       // dt em segundos
boss.draw(ctx, tempoSegundos);         // ctx já escalado para a base 320x180 (ver seção 4)
// entradas do jogador:
boss.dodge.press();                    // CADA APERTO de SHIFT (evento keydown, ignorar repeat). Segurar não conta.
boss.interact();                       // tecla C (acorda a rocha / abre o baú) -> true se consumiu
boss.takeDamage(n);                    // golpe do jogador; antes teste overlap com boss.hurtbox()
boss.showMarker();                     // true quando deve aparecer o "!" (o módulo já desenha)
// progresso:
boss.getSaveState();  boss.setSaveState(estado);   // { defeated, chest:{appeared, opened} }
boss.reset();                          // reinicia o encontro (ex.: jogador morreu)
```
Atalho para ligar o SHIFT: `boss.dodge.bindKeyboard(window)` (só dispara em keydown sem repeat).
Mantenha também o próprio agachar do jogador: a esquiva "válida" é decidida pelo **aperto** na janela, não pelo estado agachado.

## 4. Resolução 640×360 → 320×180
- **O módulo inteiro trabalha em coordenadas da base 320×180** (a mesma do Everheart). Nada precisa ser convertido para integrar.
- A demonstração exibe em 640×360 com `ctx.setTransform(2,0,0,2,0,0)` e `imageSmoothingEnabled=false`: **escala inteira 2×**, sem distorção, proporção 16:9.
- Para o Everheart: use o mesmo `ctx` que ele já usa (320×180) e simplesmente não aplique a escala 2×.
- Os sprites são exportados em 240×200 px por quadro na escala base (origem do chão em x=120, y=160). Em 640×360, cada pixel vira 2×2.
- Constantes de resolução: `CONFIG.resolution`.

## 5. Trocar a arena temporária pela arena oficial
A arena temporária (`Boss03.TempArena`, em `src/arena-interface.js`, marcada `ARENA TEMPORÁRIA — SUBSTITUIR PELA ARENA OFICIAL DO EVERHEART`) só implementa um contrato. Crie um objeto equivalente:
| Membro | Significado |
|---|---|
| `groundY` | y do chão onde pisam chefe e jogador |
| `left`, `right` | limites andáveis |
| `fightLeft`, `fightRight` | região de combate; se o jogador sair dela o chefe desiste, volta para casa e recupera os 400 HP |
| `homeX` | posição da rocha |
| `resolveX(oldX,newX,half)` | devolve o x permitido (limites + paredes/obstáculos) |
| `draw(ctx,time)` | desenha o cenário |
Depois: `new Boss03.Colosso({ arena: minhaArena, hooks })`. `Boss03.validateArena(minhaArena)` avisa o que faltar. **Nenhuma lógica do chefe foi alterada** para isso: IA, ataques, indicadores e colisões do chefe não dependem do cenário.

## 6. Recompensas (baú)
Nenhuma recompensa está definida. Quando for definida:
```js
boss.rewards.configure({ id: 'x', name: 'Nome', qty: 1, type: 'item', icon: null, deliver(host){ /* entrega */ } });
```
O baú abre uma única vez (`used` + `delivered`) e persiste via `getSaveState/setSaveState`.

## 7. Arquivos que o Claude 01 precisa conectar ou substituir
- **Conectar:** os `hooks` (jogador, vida, bloqueio de comandos, recompensa), a tecla SHIFT → `boss.dodge.press()`, a tecla C → `boss.interact()`, o golpe do jogador → `boss.takeDamage()`, o progresso → `getSaveState/setSaveState`.
- **Substituir:** `src/arena-interface.js` → `TempArena` pela arena oficial (manter `validateArena`).
- **Opcional:** `Boss03.Sound.play(nome)` (trocar por os sons do Everheart), `CONFIG.colors` (identidade de cor).
- **Não copiar:** `src/main.js`, `index.html`, `tests/` (demonstração e testes).
- **Cuidado com `globalThis.Boss03`:** é o único símbolo global criado.
