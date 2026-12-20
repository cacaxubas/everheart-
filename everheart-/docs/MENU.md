# Menu: tela inicial, coleção, conquistas, pausa e volume

Fonte visual: proposta aprovada (HTML de demonstração). A imagem de fundo (1280x720) foi extraída do Base64 e salva sem alterações em `assets/images/menu/tela_inicial.jpg`.

## Como está ligado ao jogo
- Os painéis são HTML/CSS em 640x360 (exatamente 2x do jogo 320x180), dentro de `#stage`, sobrepostos aos dois canvas (`#ov`, estilos escopados em `#ov`). A escala acompanha o tamanho do palco.
- O bloco `MENU` do `src/index.html` (antes de `function frame`) guarda o estado. Com `MENU.block` o loop só deixa de chamar `update(dt)`; nada da lógica do jogo foi alterado.
- Sem DOM completo (testes em Node) `MENU.on` fica falso e o jogo começa direto, como antes.
- O tutorial inicial passou a ser `startTutorial()`: começa 350 ms depois do INICIAR (antes começava sozinho ao abrir).

## Telas
| Tela | Como abre | Observações |
|---|---|---|
| Inicial | ao abrir o jogo | INICIAR / COLEÇÃO / CONQUISTAS (imagem aprovada, botões como áreas clicáveis; setas e Enter funcionam) |
| Coleção | botão COLEÇÃO | abas **Cartinhas TCG** (8 espaços: 3 do Gromp + 5 dos Lobos) e **Bonecos** (Funko). Uma carta entra quando é *revelada* no pacote; o Funko entra quando é entregue. Mostra `?` nas que faltam |
| Conquistas | botão CONQUISTAS | "Em breve" (como na proposta; o jogo ainda não tem conquistas definidas) |
| Pausa | engrenagem (canto superior direito) ou ESC | Continuar · Reiniciar fase · Voltar ao menu inicial (os dois últimos pedem confirmação) · Volume. ESC com diálogo, loja ou pacote aberto continua com o comportamento antigo |

## Reiniciar fase / voltar ao menu
Recarregam a página para zerar **todo** o estado da fase (arenas, chefes, moedas, loja, aliados). `#jogar` na URL pula a tela inicial (reiniciar); sem hash abre a tela inicial. A coleção e o volume são guardados em `localStorage` (chave `everheart.meta.v1`, com cópia em `window.name` se o armazenamento estiver bloqueado), então sobrevivem ao reinício.

## Volume e mudo
5 barras + alto-falante. `VOLK = nível/3` (nível 3 = volume original). Vale para `snd()` e para os efeitos do Boss03 (envolvidos no `index.html`; o módulo continua intacto). Tecla M continua alternando o mudo.

## Fontes
O visual usa Pixelify Sans e DotGothic16 (Google Fonts, carregadas pela internet). Sem internet cai numa fonte monoespaçada do sistema; o layout tolera, mas o ideal é baixar as duas fontes para `assets/` se o jogo for ficar offline.

## Testes
`tests/09_menu_navegador.js` (navegador real): tela inicial primeiro e congelada, INICIAR, coleção/conquistas, pausa (jogo realmente parado), continuar, volume e mudo (conta osciladores de áudio), coleção real, reiniciar, voltar ao menu, persistência, tela pequena e ausência de erros JS.
