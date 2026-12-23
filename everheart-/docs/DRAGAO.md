# Dragão do Everheart — chefe final (reconstruído)

Valores em `DRAGON_CFG` (src/index.html). Módulo: bloco `DR` antes de `DESENHO`. Testes: `tests/12_dragao.js` (~100 verificações).

## Fluxo
Loja final (P, ULT = 30) → caminho de 15 blocos → porta (C, exige os 6 itens) → diálogo da Cacau → jogador entra → rugido → demonstração da chama (sem dano) → luta. Minions e aliados não participam.

## Atributos
1000 HP · espada 50 (Poção ×1,25) · ULT 60 + 5 s de paralisia · fase 2 em ≤ 250 HP (sem curar).

## Máquina de estados (temporizadores, sem sorteio por frame)
`IDLE → PREPARING → MELEE_ATTACK → RECOVERY` ×3 (golpes de 2, 2 e 3* corações) `→ SPECIAL_CHARGE → SPECIAL_ATTACK (5 s) → RECOVERY (3 s) → IDLE`.
Estados extras: SLEEP/OPENING/WALKIN/ENTER/WAKE/ROAR (introdução), ENRAGED (transição da fase 2), STUNNED (ULT), DEATH/DEAD.
- Dano só no instante do golpe (um teste por golpe); preparação e recuperação não causam dano; não existe dano por contato.
- IDLE: o dragão FICA no centro do selo e gira para o jogador; só começa golpes com o jogador a ≤ 110 px; se ele fica fora do alcance > 3,5 s, parte para a chama.
- Chama: persegue a posição ATUAL do jogador por 5 s, respeita `P.inv`, teto de 8 corações.
- Fase 2: ENRAGED (rugido + a arena desperta, uma única vez), carga da chama 0,7 s (antes 1,8 s), chama maior/mais veloz, preparo/recuperação 25% mais curtos.

## Espada — por que antes caía em ~4 s
Não era dano repetido: cada golpe já aplicava 1 teste de 50. O problema era o dragão ser acertável em TODOS os estados (20 golpes ≈ 5 s). Agora **só RECOVERY e STUNNED aceitam dano**; nos outros o golpe é "BLOQUEADO" (sem dano, 1 vez por golpe). Há indicador "VULNERÁVEL — ATAQUE!" e seta. Segurar a espada encostada = 1 golpe.

## ULT
R (uma vez): cancela golpe/carga/chama, corpo congelado 5 s, +60 no fim, depois IDLE (ou ENRAGE se cruzou 250). Ignorada durante ENRAGE.

## Animação
`tools/dragao_rig.py` gera `assets/images/dragao/dragao_sheet.png` (67 quadros, 13 clipes) e `dragao_clips.json` a partir de UMA arte de referência (`dragao_alta.png`), deformando asas/cabeça/cauda/corpo. Cada estado tem seu clipe; no jogo somam-se avanço/recuo do corpo, brilho, tremor, efeitos.
**Recurso ideal que falta:** quadros desenhados à mão (pelo menos ataque, chama e morte). Os atuais são deformações procedurais de uma imagem estática.

\* O dano do 3º golpe (3 corações) é PROVISÓRIO — aguardando definição.

## Arena em profundidade (só na arena do Dragão)
- Arena de UMA tela (20 blocos, câmera fixa). Imagens em `assets/images/dragao/arena_sheet.png` (3 camadas 320×180: adormecida, fúria, brilho), feitas a partir das duas referências (dragão adormecido removido do piso; cristais, fissuras e runas adaptados). `DR.dm` liga o modo profundidade ao entrar.
- Movimento: A/D ou ←/→ lateral; W/S ou ↑/↓ profundidade; **sem pulo e sem agachar**; Espaço/Shift = esquiva (impulso curto, 0,22 s de janela sem dano, recarga 0,9 s). Velocidade vertical ×0,62 (perspectiva). Fora da arena nada muda.
- Colisão: piso = elipse (`arena.floor`: cx160 cy93 rx124 ry53) com limite de fundo y=98 (região vermelha provisória); o dragão é uma elipse sólida no centro do selo → não dá para chegar atrás dele. Depois da vitória abre um corredor até o portal.
- Profundidade: escala do personagem 0,86 (fundo) → 1,08 (frente), sombra no piso, ordem de desenho pelo y do piso (quem está mais ao fundo fica atrás do dragão).
- Combate em profundidade: golpe do dragão = meia-elipse no piso (alcance horizontal + |Δy| ≤ 30); chama persegue em x e em profundidade; golpe da espada exige alcance horizontal + |Δy| ≤ 30.
- Fúria: ao cruzar 250 HP uma onda magenta sai do selo (fissuras, runas e cristais brilham e pulsam, chamas violetas acendem em 6 pontos, brasas, luz geral mais pesada). Se o jogador morre, o chefe reinicia e a arena volta ao estado adormecido.
- ULT: energia azul-escura/violeta nasce sob o jogador, percorre o piso até o dragão e o prende por 5 s.
- Portal: arco do fundo, separado do selo; acende depois da vitória; atravessá-lo mostra "FASE CONCLUÍDA" (espaço reservado para a próxima fase).
- **Pendente:** a imagem com as regiões branca/vermelha não chegou; a área caminhável é a elipse do piso das referências. Ajustar em `DRAGON_CFG.arena.floor`.
