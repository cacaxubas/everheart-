# Economia de Runeterra do Amor

| Fonte | Moedas |
|---|---|
| Horda 1 / 2 / 3 / 4 / 5 / 6 | 40 / 50 / 50 / 60 / 70 / 90 = **360** |
| Gromp, Lobos, Sentinela Azul | 100 cada = **300** |
| **Total** | **660** |

Loja: 30 + 60 + 90 + 120 + 150 + 180 = 630. Sobram **30** para a ULT.

## Como funciona (sistema único, em `src/index.html`)
- `HORDES[h].reward` = total da horda, pago **ao derrotar o 3º inimigo** (por qualquer golpe, do jogador ou das aliadas). Abates individuais não pagam.
- `payReward(chave, n, x, y)` é o único ponto que soma moedas de combate. Cada chave (`horda0`…`horda5`, `gromp`, `lobos`, `sentinela`) é paga uma só vez (`paidRewards`), mesmo que a morte/evento se repita.
- Gromp: pago quando termina a animação de morte (`updateGromp`). Lobos: idem (`updateWolves`). Sentinela: no evento `defeated` do módulo (`COLOSSO_CFG.rewardCoins`); abrir o baú não paga de novo.
- Reiniciar a fase/voltar ao menu recarrega a página e zera tudo (moedas e `paidRewards`).

## Bug da Horda 3 (causa)
Antes, as moedas eram pagas por abate e só se `!e.lastHitByAlly`. Depois do Gromp as tropas aliadas entram (a partir da Horda 3), e qualquer inimigo que elas acertassem não pagava nada, mesmo que o jogador desse o golpe final. Agora a recompensa é da horda inteira, independente de quem bate.

Teste: `tests/11_economia.js`. Backup anterior: `archive/versoes-anteriores/10_antes_da_economia.html`.
