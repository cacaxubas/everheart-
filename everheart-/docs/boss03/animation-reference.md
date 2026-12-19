# Referência de animações (geradas do código)

Cada animação é uma sequência de poses (quadros-chave) interpolada, exportada como folha PNG em `assets/sprites/` e descrita em `assets/animations/*.json`.

- Quadro: **240×200 px**, origem do chão em **x=120, y=160**.
- Orientação: desenhadas **olhando para a direita**; para a esquerda, espelhar horizontalmente (o renderizador faz isso).
- Coordenadas na base **320×180**.

| Nº | Animação | Duração | Loop | Quadros | Fps | Quadros-chave | Descrição |
|---|---|---|---|---|---|---|---|
| 1 | `rock_sleep` | 1s | sim | 12 | 12 | 2 | Rocha adormecida (disfarce). |
| 2 | `rock_shake` | 0.6s | sim | 7 | 12 | 2 | Rocha tremendo, partículas de pedra. |
| 3 | `crack_glow` | 0.6s | não | 7 | 12 | 2 | Primeiras rachaduras luminosas. |
| 4 | `rock_split` | 0.6s | não | 7 | 12 | 2 | Pedras se separam. |
| 5 | `arms_form` | 0.6s | não | 7 | 12 | 2 | Torso e braços se formam e se desprendem. |
| 6 | `legs_form` | 0.5s | não | 6 | 12 | 2 | Pernas se posicionam. |
| 7 | `awaken_complete` | 1.3s | não | 16 | 12 | 4 | Corpo se ergue, núcleo totalmente aceso, urro e postura de combate. |
| 8 | `idle` | 2.4s | sim | 16 | 7 | 3 | Respiração pesada (loop). |
| 9 | `walk` | 1.1s | sim | 13 | 12 | 5 | Passos pesados, balanço discreto dos braços (loop). |
| 10 | `turn_left` | 0.28s | não | 4 | 14 | 3 | Giro do corpo para a esquerda. |
| 11 | `turn_right` | 0.28s | não | 4 | 14 | 3 | Giro do corpo para a direita. |
| 12 | `atk1_prep` | 1s | não | 12 | 12 | 2 | Braço ESQUERDO (próximo) recua. |
| 13 | `atk1_strike` | 0.2s | não | 4 | 20 | 2 | Golpe horizontal com o braço esquerdo. |
| 14 | `atk1_recover` | 0.5s | não | 6 | 12 | 3 | Recuperação da postura. |
| 15 | `atk2_prep` | 1s | não | 12 | 12 | 2 | Braço DIREITO (distante) sobe alto (visualmente diferente do 1). |
| 16 | `atk2_strike` | 0.2s | não | 4 | 20 | 2 | Varredura diagonal baixa com o braço direito. |
| 17 | `atk2_recover` | 0.5s | não | 6 | 12 | 3 | Recuperação. |
| 18 | `atk3_prep` | 1s | não | 12 | 12 | 3 | Os dois braços sobem acima da cabeça. |
| 19 | `atk3_strike` | 0.22s | não | 4 | 18 | 2 | Pancada pesada com os dois braços. |
| 20 | `atk3_recover` | 0.6s | não | 7 | 12 | 3 | Recuperação lenta. |
| 21 | `fury_enter` | 2s | não | 16 | 8 | 3 | Núcleo brilha, corpo vibra (2 s). |
| 22 | `jump_prep` | 0.35s | não | 4 | 11 | 2 | Agacha para o salto. |
| 23 | `jump` | 0.5s | não | 6 | 12 | 2 | Impulso para o alto. |
| 24 | `fall` | 0.25s | não | 4 | 16 | 2 | Queda com punhos juntos. |
| 25 | `impact` | 0.3s | não | 4 | 13 | 3 | Punho esquerdo bate no chão. |
| 26 | `fist_stuck` | 0.4s | não | 5 | 13 | 3 | Punho preso no chão (esforço). |
| 27 | `vulnerable` | 1.6s | sim | 16 | 10 | 3 | Vulnerável, cansado (loop). |
| 28 | `recover_posture` | 0.7s | não | 8 | 11 | 3 | Retira o punho e recupera a postura. |
| 29 | `hurt` | 0.18s | não | 4 | 22 | 2 | Recuo e flash branco ao receber dano. |
| 30 | `death` | 1s | não | 12 | 12 | 2 | Núcleo se apaga, corpo cede. |
| 31 | `crumble` | 1.3s | não | 16 | 12 | 2 | Desmoronamento. |
| 32 | `to_rock` | 1.4s | não | 16 | 11 | 2 | Pedras se juntam e voltam a ser a rocha. |

## Como cada golpe é usado no jogo
- Aviso: `atkN_prep` é esticada para durar (aviso − 0,18 s); depois `atkN_strike` (0,18 s) termina exatamente no impacto; em seguida `atkN_recover`.
- Salto: `jump_prep` 0,35 s → `jump` 0,5 s → suspenso 0,4 s (fora da tela) → `fall` 0,25 s → `impact`.
- Despertar: `rock_shake` 0,6 → `crack_glow` 0,6 → `rock_split` 0,6 → `arms_form` 0,6 → `legs_form` 0,5 → `awaken_complete` 1,3 (total 4,2 s).
- Morte: `death` 1,0 → `crumble` 1,3 → `to_rock` 1,4.
