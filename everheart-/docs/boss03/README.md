# Miniboss 03 — Colosso Rúnico (módulo independente)

Golem colossal de pedra, com núcleo de energia, que se disfarça de rocha. Módulo completo e jogável em **640×360**, pronto para ser integrado ao Everheart.

> **Nota sobre o visual:** o briefing citava o Blue Sentinel de outro jogo como referência. Este módulo **não recria esse personagem**: o Colosso Rúnico é um design **original** (nome, silhueta, cores e animações próprias). Todas as **mecânicas** do briefing foram mantidas exatamente. O brilho do núcleo (hoje mint) é uma única linha em `CONFIG.colors.core`.

## Como rodar
Abra `index.html` no navegador (Chrome/Edge/Firefox). Não precisa de servidor nem de instalação.
- Vá até a rocha (direita), aperte **C**. Esquive com **SHIFT apertando na 3ª piscada** do aviso vermelho.
- A/D andar · Espaço pular · J atacar (10 de dano) · C interagir · R reiniciar · F2 debug · M som.

## Testes
```
node tests/run-tests.js     # lógica: 82 verificações (despertar, ataques, esquiva, fúria, morte, baú, animações, arquivos)
node tests/smoke-demo.js    # demonstração completa com navegador simulado
```
Exportar sprites/animações: `node tools/export-spritesheets.js` · gerar a doc de animações: `node tools/gen-animation-doc.js`.

## Estrutura
```
index.html                demonstração 640x360 (ordem de carregamento dos scripts)
src/config.js             TODA a configuração (aprovada congelada + provisória)
src/colosso.js            classe principal (API para o jogo)
src/boss-ai.js            máquina de estados (despertar, perseguição, golpes, fúria, vulnerabilidade, retorno, morte)
src/attacks.js            os 3 golpes, zonas, piscadas, janela de esquiva
src/dodge-system.js       esquiva com SHIFT (só aperto na janela)
src/combat.js             dano recebido/causado, golpe físico, fúria (morte instantânea)
src/movement.js           caminhada (60%), giro, limites
src/animation-controller.js  32 animações (quadros-chave) + transições suaves
src/golem-renderer.js     desenho em pixel art (sem DOM; roda também em Node)
src/effects.js            partículas, tremor, indicadores, sons (WebAudio)
src/reward-chest.js       baú + sistema de recompensas (vazio por enquanto)
src/arena-interface.js    contrato da arena + ARENA TEMPORÁRIA
src/main.js               demonstração (jogador de teste) — NÃO faz parte do módulo
assets/                   sprites PNG, animações JSON (exportados do renderizador)
docs/                     guia de integração e referências
tests/  tools/
```
Documentação: `docs/integration-guide.md`, `docs/mechanics-reference.md`, `docs/configuration-reference.md`, `docs/animation-reference.md`.
