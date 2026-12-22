# Dragão do Everheart — chefe final (reconstruído)

Valores em `DRAGON_CFG` (src/index.html). Módulo: bloco `DR` antes de `DESENHO`. Testes: `tests/12_dragao.js` (81 verificações).

## Fluxo
Loja final (P, ULT = 30) → caminho de 15 blocos → porta (C, exige os 6 itens) → diálogo da Cacau → jogador entra → rugido → demonstração da chama (sem dano) → luta. Minions e aliados não participam.

## Atributos
1000 HP · espada 50 (Poção ×1,25) · ULT 60 + 5 s de paralisia · fase 2 em ≤ 250 HP (sem curar).

## Máquina de estados (temporizadores, sem sorteio por frame)
`IDLE → PREPARING → MELEE_ATTACK → RECOVERY` ×3 (golpes de 2, 2 e 3* corações) `→ SPECIAL_CHARGE → SPECIAL_ATTACK (5 s) → RECOVERY (3 s) → IDLE`.
Estados extras: SLEEP/OPENING/WALKIN/ROAR (introdução), ENRAGE (transição da fase 2), STUNNED (ULT), DEATH/DEAD.
- Dano só no instante do golpe (um teste por golpe); preparação e recuperação não causam dano; não existe dano por contato.
- IDLE: o dragão anda até o jogador (limites da arena), vira de frente; se o jogador foge > 3,5 s, parte para a chama.
- Chama: persegue a posição ATUAL do jogador por 5 s, respeita `P.inv`, teto de 8 corações.
- Fase 2: ENRAGE (rugido), carga da chama 0,7 s (antes 1,8 s), chama maior/mais veloz, preparo/recuperação 25% mais curtos.

## Espada — por que antes caía em ~4 s
Não era dano repetido: cada golpe já aplicava 1 teste de 50. O problema era o dragão ser acertável em TODOS os estados (20 golpes ≈ 5 s). Agora **só RECOVERY e STUNNED aceitam dano**; nos outros o golpe é "BLOQUEADO" (sem dano, 1 vez por golpe). Há indicador "VULNERÁVEL — ATAQUE!" e seta. Segurar a espada encostada = 1 golpe.

## ULT
R (uma vez): cancela golpe/carga/chama, corpo congelado 5 s, +60 no fim, depois IDLE (ou ENRAGE se cruzou 250). Ignorada durante ENRAGE.

## Animação
`tools/dragao_rig.py` gera `assets/images/dragao/dragao_sheet.png` (67 quadros, 13 clipes) e `dragao_clips.json` a partir de UMA arte de referência (`dragao_alta.png`), deformando asas/cabeça/cauda/corpo. Cada estado tem seu clipe; no jogo somam-se avanço/recuo do corpo, brilho, tremor, efeitos.
**Recurso ideal que falta:** quadros desenhados à mão (pelo menos ataque, chama e morte). Os atuais são deformações procedurais de uma imagem estática.

\* O dano do 3º golpe (3 corações) é PROVISÓRIO — aguardando definição.
