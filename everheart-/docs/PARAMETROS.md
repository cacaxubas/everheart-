# Onde ajustar cada valor (tudo em `src/index.html`)

Procure pelo nome da constante com Ctrl+F.

| Constante | O que controla |
|---|---|
| `HORDES` | Composição de cada horda e recompensa por minion |
| `TYPES` | Vida, dano, velocidade e ritmo 1-2-3 (`beat`, `rec`, `gap`) dos minions |
| `ALLY_TYPES` | Vida, dano, intervalo e alcance dos aliados |
| `ALLY_DMG_SCALE` | Multiplicador do dano dos inimigos sobre aliados (provisório: 4) |
| `SHOP_ITEMS` | Nome, preço e descrição dos 6 itens da loja |
| `GROMP_CFG` | Vida, dano, tempos dos 3 ataques, distância de fuga, lentidão da espada, textos de dica (valores provisórios marcados) |
| `WOLF_CFG` | Arena (largura), distâncias, vidas 60/40, velocidades, danos, tempos dos 3 ataques, fúria, moedas da recompensa (0 = pendente) |
| `FUNKO_CFG` | Textos do funko e `imgSrc` (coloque aqui a imagem definitiva) |
| `PACK_CARDS` / `WOLF_CARDS` | Cartas dos pacotes (título/texto; fotos reais pendentes) |
| `NPC_NAME`, `NPC_IMG`, `DLG_BOX` | Nome, arte da caixa de diálogo (retrato + moldura) e área do texto |
| `OBSTACLES` e `layoutObstacles` | Liga/desliga e posiciona obstáculos por tipo de área |
| `areas` / `addArea` | Ordem e tamanho das áreas do mundo |
