# Everheart (Runeterra do Amor)

Jogo de plataforma 2D em pixel art, feito para rodar no navegador, criado como presente de Natal (entrega prevista: **25/12**).
Mundo 1: floresta inspirada em MOBA, com hordas de minions, loja, miniboss Gromp, miniboss Lobos, miniboss Sentinela Azul, aliados, pacotes de cartas colecionáveis e a NPC **Cacau**.

## Como jogar
- Abra `src/index.html` em um navegador moderno (Chrome, Edge, Firefox). Não precisa instalar nada.
- Para hospedar: GitHub → Settings → Pages → "Deploy from a branch" → `main` / `(root)`. O `index.html` da raiz redireciona para `src/index.html`.

## Controles (somente teclado + mouse nos pacotes)
| Tecla | Ação |
|---|---|
| A / D ou setas | Andar |
| Espaço | Pular (aperte de novo no ar: pulo duplo) |
| J | Atacar com a espada (não ataca abaixado) |
| Shift (ou S / ↓) | Abaixar; correndo vira deslize. Desvia de tiros altos, não ataca |
| C | Interagir (arbusto do Gromp, baús) |
| P | Abrir/fechar a loja (só na área da loja) |
| 1 a 6 | Comprar item na loja aberta |
| V | Convocar aliados (depois de revelar a 3ª carta do 1º pacote) |
| Espaço / Esc | Avançar / pular diálogo |
| Enter | Continuar depois de morrer |
| M | Silenciar sons |
| Mouse | Abrir pacotes de cartas e revelar uma carta por clique |

## Estrutura do repositório
```
src/index.html           O jogo (arquivo único, com sprites desenhados em código e o retrato da Cacau embutido)
src/boss03/              Módulo do miniboss Sentinela Azul (13 scripts entregues prontos, não editar; ver docs/SENTINELA.md)
assets/images/           Imagens usadas pelo jogo (retrato da Cacau), a arte original e a tela inicial (menu/tela_inicial.jpg; ver docs/MENU.md)
docs/                    Documentação (mecânicas, parâmetros, bugs, decisões, próximos passos)
docs/screenshots/        Prints do jogo
tests/                   Testes automáticos que simulam teclado/mouse (npm test)
tools/                   Utilitários de desenvolvimento
archive/                 Versões anteriores e scripts de patch usados no desenvolvimento (histórico, não apagar)
index.html               Redireciona para src/index.html (necessário para GitHub Pages)
```

## Documentação
- [docs/PERSONAGEM.md](docs/PERSONAGEM.md): aparência e animação do personagem
- [docs/MECANICAS.md](docs/MECANICAS.md): tudo que já está implementado
- [docs/PARAMETROS.md](docs/PARAMETROS.md): onde ajustar cada valor no código
- [docs/BUGS_E_PENDENCIAS.md](docs/BUGS_E_PENDENCIAS.md): bugs conhecidos e o que falta
- [docs/DECISOES.md](docs/DECISOES.md): registro de decisões do desenvolvimento
- [docs/PROXIMOS_PASSOS.md](docs/PROXIMOS_PASSOS.md): plano até a entrega
- [docs/COMO_PUBLICAR.md](docs/COMO_PUBLICAR.md): como enviar este repositório ao GitHub

## Testes
`npm test` (ou `node tests/run-all.js`) roda 10 suítes que simulam teclado e mouse (a 09 abre o menu num navegador real e é pulada se o Playwright não estiver instalado). Elas verificam a lógica, **não o visual**: o jogo precisa ser olhado e jogado no navegador.

## Sobre artes de terceiros
Minions, Gromp, lobos, baús e o funko são desenhos **originais** em pixel art, inspirados apenas na função de cada personagem. Imagens de referência de outros jogos/marcas ficam **fora** do repositório.
