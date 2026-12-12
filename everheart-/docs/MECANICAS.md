# Mecânicas implementadas

Tela lógica 320×180 (escala 3×); textos desenhados numa camada 960×540 para ficarem nítidos.

## Jogador
- 10 corações (+2 com Peitoral = 12). Dano em meios corações. Invulnerável por ~1,2 s depois de levar dano.
- Andar 95 px/s (115 com a Bota); abaixado 42 px/s. Pulo + pulo duplo (recarrega no chão), pulo variável, tolerância de pulo (coyote/buffer).
- Espada (J): 3 de dano (5 com Autocura), alcance 30 px, intervalo 0,4 s (0,25 com Adaga). Não ataca abaixado/deslizando.
- Abaixar (Shift): hitbox menor (8 px de altura). Só levanta se houver espaço. Correndo, vira **deslize** de 0,45 s (começa a 120 px/s e freia).
- Fumaça de passos, poeira ao pular/aterrissar, câmera suave.
- Morrer: tela "Você caiu!", Enter continua no **checkpoint** (início da área atual de combate/loja/Gromp/lobos). Mantém moedas, itens e progresso; inimigos vivos recuperam a vida.

## Mundo (ordem das áreas)
`tutorial → [combate N → caminho da loja → loja]×6`, com **transição** (hordas 1, 3, 4, 5), **arena do Gromp** (depois da loja da horda 2), **arena dos Lobos** (depois da loja da horda 4), **caminho final** e **porta**.
- **Área segura:** caminho da loja + loja (chão dourado). Ninguém causa dano ali, tiros somem ao entrar.
- **Obstáculos:** *pulo* = bloco de pedra de 1–2 blocos (não passa por baixo); *abaixar* = portão do topo da tela até 10 px acima do chão. Tutorial: pulo, portão, bloco alto (com dicas). Transições e caminho da loja: pulo + portão. Combate: só pulo. Loja, Gromp, Lobos e caminho final: livres. Interruptor `OBSTACLES` no código.

## Hordas e minions
| Horda | Composição (G=guerreiro, M=mago, C=canhão) | Moedas por minion |
|---|---|---|
| 1 | G G G | 10 |
| 2 | G G G | 20 |
| 3 | G G M | 30 |
| 4 | M M C | 40 |
| 5 | C C C | 50 |
| 6 | M M M | 60 |
18 minions, 630 moedas no total. Cada horda começa quando o jogador entra na área; só ataca dentro da área de combate.
- Tipos: Guerreiro (15 HP, dano 0,5), Mago (10 HP, dano 1, tiro alto), Canhão (20 HP, dano 1,5, bola baixa).
- **Encostar não causa dano.** Só os ataques causam.
- **Ritmo 1-2-3:** o minion para, três bolinhas acendem acima da cabeça (1, 2, 3 em vermelho), ataca no 3, e fica parado em recuperação (bolinhas azuis = hora de contra-atacar). Tempos por tipo em `TYPES` (`beat`, `rec`, `gap`).
- Guerreiro erra quem está abaixado ou se afastou. Mago e canhão atiram; o tiro alto do mago passa por cima de quem está abaixado (Shift). Bola do canhão e tiro baixo só se desviam pulando.
- Guerreiros formam fila (distâncias diferentes) e se afastam uns dos outros para não amontoar.
- Recuo e atordoamento ao serem atingidos (canhão recua menos).

## Aliados (tecla V)
- 3 aliados: guerreiro, mago, canhão (azuis; inimigos são vermelhos). Liberados ao revelar a **3ª carta do 1º pacote**; só aparecem ao apertar V.
- Cada um prioriza o inimigo do **mesmo tipo**; sem par, vai atrás do **mais próximo**. Mago e canhão disparam projéteis visíveis; o guerreiro dá um golpe visível.
- Inimigos priorizam atacar aliados quando há aliados em campo (dano aos aliados = dano em corações × 4, `ALLY_DMG_SCALE`).
- Aliados não participam dos minibosses (Gromp/Lobos não são alvos deles).

## Loja (tecla P, só na área da loja, com a horda correspondente derrotada)
| # | Item | Preço | Efeito real no código |
|---|---|---|---|
| 1 | Espada de Dano em Área | 30 | Um golpe pode atingir até 2 inimigos |
| 2 | Autocura | 60 | Cura ½ coração por abate; dano da espada 3 → 5 |
| 3 | Peitoral de Proteção | 90 | +2 corações máximos; −25% dano dos canhões |
| 4 | Adaga da Maldade | 120 | Intervalo de golpe 0,4 → 0,25 s |
| 5 | Bota Babadeira | 150 | Velocidade 95 → 115 |
| 6 | Poção do Matador de Monstros | 150 | **Sem efeito ainda** (reservada ao chefe final, que não existe) |
Compras únicas; sem moedas suficientes não compra. Esc/P fecham. Inventário de 6 espaços no HUD.

## Miniboss 1: Gromp (sapo)
- Escondido no arbusto da arena. "!" vermelho perto; **C** inicia: arbusto treme, folhas, ele pula, câmera aproxima e volta, a luta começa.
- 100 HP; golpe de espada = 10. Espada do jogador 1,6× mais lenta durante a luta (volta ao normal depois).
- 3 ataques, cada um com preparação, sinal, reação, execução e recuperação: **Língua** (boca brilha, ~1 s; pular), **Salto** (corpo treme, área vermelha no chão; sair da área), **Cuspe venenoso** (bochechas inflam, boca roxa; pular, abaixar não adianta).
- Só pode morrer depois de executar os 3 ataques (fica com 1 HP até lá).
- Fugir (230 px do ponto inicial) reinicia: volta ao arbusto com 100 HP.
- Morte: animação, baú, fala da Cacau (texto exato do documento), C abre o baú → 3 falas → pacote de 3 cartas por clique do mouse.

## Miniboss 2: Lobos
- Arena de floresta misteriosa (24 blocos = 384 px). Dois lobos: grande (60 HP, resistente) e pequeno (40 HP, rápido). Barras individuais. A luta começa ao entrar na arena (intro de 1,8 s).
- Ataques em rodízio **mordida com avanço → investida cruzada → uivo com onda**, sempre um de cada vez; mordida/uivo alternam entre os lobos. Todos se desviam **pulando** (abaixar não adianta). Cada um tem preparação visual própria (faixa vermelha / faixa laranja com setas / anéis roxos).
- **Fúria:** quando um morre, o outro fica mais rápido, ataca mais seguido, com aura e olhos vermelhos, mesmos 3 ataques (na investida cruzada faz duas passadas).
- Vitória: baú ornamentado, aviso "A passagem foi liberada!", C abre → pacote de **5 cartas** → animação do **funko** (embrulho cai, chacoalha 2 s, abre) → "Parabéns, você adquiriu um funko pra sua coleção" + "Funko pop: Homem Aranha" + "RARO" dourado brilhante.
- Sair da arena durante a luta reinicia o encontro. A câmera fica presa à arena durante a luta.

## Cartas, NPC e diálogos
- Pacote: clique no pacote → treme → abre → cartas empilhadas → um clique revela uma carta por vez → próximo clique passa para a seguinte. Cartas atuais são **placeholders** ("Carta 1–8", "foto do casal", "texto em breve").
- NPC **Cacau**: retrato ao lado de todas as caixas de diálogo (com etiqueta do nome). Avisos curtos do alto da tela não têm foto.
- Diálogos: um por vez, Espaço avança, Esc pula tudo; o jogador fica parado durante o diálogo. Tutorial com 6 falas (texto "símbolo !" ajustado).

## HUD
Moedas, contador de minions, nome da horda, 10(+2) corações, 6 espaços de inventário, 3 espadas (ainda apagadas, sem lógica), barra do Gromp, barras individuais dos lobos.

## Som
Efeitos simples gerados no navegador (WebAudio). **M** silencia. Não há músicas nem arquivos de áudio ainda.
