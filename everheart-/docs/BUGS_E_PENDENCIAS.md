# Bugs conhecidos, limitações e funcionalidades pendentes

> Importante: o jogo foi verificado por **testes automáticos que simulam teclado e mouse** (lógica), mas **ninguém olhou o resultado na tela durante o desenvolvimento assistido**. Visual, proporções, sensação de jogo e legibilidade precisam ser conferidos no navegador.

## Itens sem efeito ou incompletos
1. **Poção do Matador de Monstros** não faz nada (o efeito é contra o chefe final, que não existe).
2. **3 espadas do HUD** (canto inferior direito) estão sempre apagadas: não há lógica ligada aos monstros da selva.
3. **Chefe final, chave, porta do próximo mundo e caminho final** não existem de fato. A porta só mostra um aviso.
4. **Miniboss 3** (Azuporã / terceiro acampamento) não foi implementado.
5. **Persistência:** nada é salvo (sem `localStorage`). Fechar a página perde itens, moedas, cartas, funko e progresso. Salvamento manual e pontos de salvamento visíveis não existem.
6. **Checkpoint** é o início da área atual (combate/loja/Gromp/Lobos), sem marcador visual.
7. **Álbum de cartas**, **conquistas**, **easter eggs/áreas secretas** e **músicas** (por mundo, combate, chefe, final romântico) não existem. Só há bipes simples (M silencia; sem controle de volume).
8. **Cartas:** são placeholders ("Carta 1 a 8", "foto do casal", "texto em breve"). Faltam fotos e textos reais.
9. **Funko:** a caixinha é arte **provisória e original** (um bonequinho de lobo), mas o texto diz "Homem Aranha". A imagem definitiva deve ser colocada em `FUNKO_CFG.imgSrc`. Não há tela de coleção que mostre o funko depois.
10. **NPC Cacau:** existe só o retrato nas falas; não há sprite no mapa nem animações.
11. **Moedas do baú dos Lobos:** 0 (valor pendente).
12. Lobos: "liberar a progressão" é só um aviso/variável (`wolvesDone`); nada bloqueia nem libera a passagem.

## Arte provisória
- Lobos, cenário dos lobos, Gromp, baús e minions são desenhos originais em código e **não são a arte final**. Os lobos e o cenário têm borda dura onde a arena começa/termina.

## Limitações de comportamento
- Jogo só com teclado (sem toque/celular).
- Minions e aliados atravessam os blocos de pulo (sem colisão com tiles). Contornado limitando a patrulha das hordas.
- Com aliados vivos, inimigos os priorizam, mas tiros perdidos ainda podem acertar o jogador; sem aliados, o jogador volta a ser o alvo.
- Aliados não lutam nos minibosses.
- Valores de Gromp e Lobos (dano, tempos, distâncias, fúria) são **provisórios**, aguardando balanceamento.
- Sair da arena dos Lobos reinicia a luta; câmera presa à arena durante a luta (decisões não confirmadas).
- Código em um único HTML (~118 KB, retrato da Cacau embutido em base64), não dividido em módulos.

## Divergências entre o documento original e a implementação atual (decisão pendente)
- Original: 18 minions × 10 moedas = 180; 6 itens × 30. **Atual:** recompensa crescente (10 a 60 por horda, 630 no total) e itens de 30 a 150 (600 no total).
- Os 6 itens atuais (Espada em Área, Autocura, Peitoral, Adaga, Bota, Poção) diferem dos do documento original (Bota Babadeira, Isqueiro do Fumante, Pedacinho do Meu Coração, Aliança do Nosso Amor, Adaga da Maldade, Poção do Maravilhamento).
- Original: 3 monstros da selva (Gromp, lobos, Azuporã) + chefe final; hoje há Gromp e Lobos.
- Original: minions apareciam soltos pelo mapa; hoje são hordas em arenas.

## Testes
- Cobrem lógica (movimentação, minions 1-2-3, Gromp, Lobos, aliados, pacote, funko). **Não** cobrem aparência, som, desempenho em navegadores diferentes nem a sensação de jogo.
