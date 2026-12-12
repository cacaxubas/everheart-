# Registro de decisões de desenvolvimento

## Origem do projeto
1. Documento inicial da criadora: jogo de plataforma em pixel art, presente de namorado, mundos baseados nos jogos favoritos dele, jardim romântico no final, NPC que representa a namorada, cartas colecionáveis com fotos reais, prioridade absoluta: **primeiro mundo jogável e estável até 25/12**.
2. Protótipo no Claude (Etapas 1–2): movimento, pulo duplo, abaixar, 18 minions, moedas e corações. Guardado em `archive/versoes-anteriores/00_...`.
3. A criadora continuou no ChatGPT, que criou hordas, loja, Gromp e aliados (`01_chatgpt_...`).
4. O desenvolvimento voltou ao Claude para corrigir erros e seguir (versões 02 a 04 guardam o estado antes de cada grande mudança).

## Correções importantes feitas sobre o código do ChatGPT
Mundo menor que as áreas; hordas 2–6 nunca ativadas; personagem não levantava depois de abaixar; morrer travava o jogo; loja não fechava e trancava para sempre; morrer zerava moedas/itens; pacote só com mouse.

## Decisões da criadora
- NPC chama-se **Cacau**; retrato dela ao lado de todas as falas (avisos curtos do topo sem foto).
- Dano dos minions: guerreiro ½ coração, mago 1, canhão 1½. **Encostar não machuca**; só ataques.
- Ritmo de ataque dos minions em 3 tempos (1-2-3) com janela de contra-ataque. Gostou da barrinha de timing.
- Shift: abaixa/desliza, **desvia de tiros** (mago, canhão, Gromp) mas **não ataca**; o golpe do guerreiro erra quem está abaixado.
- Área segura da loja com chão de cor diferente e proteção total.
- Regras de obstáculos (pulo bloqueia por baixo; portão vai até o topo; nada de portão em combate; arenas de miniboss livres; sem sobreposição).
- Gromp: especificação completa (3 ataques obrigatórios antes da morte, fuga reinicia, baú, pacote de 3 cartas só por clique, aliados só depois da 3ª carta e só com V).
- Lobos: especificação completa (dois lobos, 3 ataques alternados, fúria, baú, pacote de **5** cartas, funko raro). Texto do funko definido por ela.
- Ordem das falas do tutorial e frases da Cacau são exatas (não reescrever).
- Referências visuais enviadas: minions, Gromp, loja, retrato da Cacau, caixa de diálogo.

## Decisões do desenvolvedor (Claude), provisórias e a confirmar
- **Arte original:** personagens e objetos de outras franquias (minions, Gromp, loja, funko) **não são copiados**; foram feitas versões originais com a mesma função. Imagens de referência de terceiros não entram no repositório.
- Gromp: valores de dano, tempos, distância de fuga (230 px) e lentidão da espada (1,6×) provisórios; 2 das 3 dicas escritas sugeridas por mim.
- Lobos: arena 384 px, vidas 60/40, danos, tempos, fúria (ver `WOLF_CFG`); sair da arena reinicia; câmera presa à arena; recompensa em moedas 0.
- Posição dos Lobos: depois da loja da 4ª horda.
- Dano dos inimigos em aliados = dano em corações × 4.
- Textos com acento ("Parabéns, você…") mesmo onde a mensagem original foi digitada sem acento.
- Migração para o GitHub: projeto preservado **exatamente como estava** (sem reescrever sistemas); modularização do código deixada como tarefa futura.
