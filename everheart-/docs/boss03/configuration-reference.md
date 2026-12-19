# Referência de configuração (`src/config.js`)

`CONFIG.approved` é congelado (`Object.freeze`): valores **aprovados**. O restante é **provisório**: pode ser ajustado nos testes.

| Chave | Valor | Estado |
|---|---|---|
| `approved.hp` | 400 | aprovado |
| `approved.physicalDamageHearts` | 5 | aprovado |
| `approved.furyInstantKill` | true | aprovado |
| `approved.vulnerableSeconds` | 4 | aprovado |
| `approved.walkSpeedRatio` | 0,6 | aprovado |
| `approved.timing.*` | 1,5 / 1,2 / 1,5 / 1,2 / 1,8 / 1,0 / 2,0 / 1,5 | aprovado |
| `flash[0..2]` | {from,to,alpha}: (1,05;0,85;35%) (0,75;0,55;65%) (0,34;0,12;100%) — segundos antes do impacto | provisório (3 piscadas e 3ª mais forte: aprovado) |
| `dodge.preTolerance` / `postTolerance` | 0,10 s / 0,10 s | **provisório (janela)** |
| `swingLead` | 0,18 s (animação do golpe antes do impacto) | provisório |
| `attacks.atk1/2/3.zone` | {from,to,height}: (6;72;50) (18;96;50) (4;124;64) px a partir da borda do corpo | provisório |
| `fury.radius` | 78 px | **provisório (raio da área)** |
| `fury.jumpHeight` | 330 px | provisório |
| `fury.squat/rise/hang/fall` | 0,35 / 0,50 / 0,40 / 0,25 (soma = 1,5, validado) | provisório (soma aprovada) |
| `fury.pull` | 0,7 s (retirar o punho) | provisório |
| `chase.engageRange` | 60 px | provisório |
| `playerWalkSpeed` | 95 px/s (referência; o jogo pode informar via `getPlayerSpeed`) | provisório |
| `wake.*` | 0,6/0,6/0,6/0,6/0,5/0,9+0,4 (4,2 s) | provisório |
| `death.*` | 1,0 / 1,3 / 1,4 | provisório |
| `retreat` | velocidade 100%, invulnerável | provisório |
| `chest.*`, `interactRange` | 0,6 s / 0,8 s / alcance 34 e 46 px | provisório |
| `colors.core` / `colors.danger` | mint `[89,255,207]` / vermelho `#ff3b3b` | identidade visual |
| `body.halfWidth` / `height` | 32 / 104 px | provisório |
Arena temporária: `groundY 150`, `left 8`, `right 312`, `fightLeft 56`, `fightRight 312`, `homeX 246` (em `src/arena-interface.js`).
