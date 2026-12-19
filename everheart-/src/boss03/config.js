/* CONFIGURAÇÃO CENTRAL: todos os valores de balanceamento ficam aqui.
   APPROVED = valores aprovados no briefing (NÃO alterar, congelados).
   O resto é PROVISÓRIO (não definido no briefing) e pode ser ajustado nos testes. */
(function (B3) {
  'use strict';
  const APPROVED = Object.freeze({
    hp: 400,                       // vida total
    physicalDamageHearts: 5,       // dano de cada golpe físico mal esquivado
    furyInstantKill: true,         // ataque de fúria mata na hora
    vulnerableSeconds: 4.0,        // punho preso após o impacto
    walkSpeedRatio: 0.6,           // 60% da velocidade do jogador
    flashesPerAttack: 3,           // três piscadas por aviso
    timing: Object.freeze({        // segundos
      atk1Telegraph: 1.5, atk1After: 1.2,
      atk2Telegraph: 1.5, atk2After: 1.2,
      atk3Telegraph: 1.8, atk3After: 1.0,
      furyPrep: 2.0, jumpAndImpact: 1.5
    })
  });

  const CONFIG = {
    approved: APPROVED,
    name: 'Colosso Rúnico',                       // nome original do miniboss
    resolution: { baseW: 320, baseH: 180, scale: 2 }, // coordenadas do jogo na base 320x180; exibição 640x360 (escala 2)
    playerWalkSpeed: 95,                          // PROVISÓRIO: referência do Everheart (px/s na base). Pode vir do hook getPlayerSpeed
    body: { halfWidth: 32, height: 104 },
    chase: { engageRange: 60 },                   // PROVISÓRIO: distância da borda do corpo até o jogador para iniciar um golpe
    turn: { time: 0.28 },
    retreat: { speedRatio: 1.0, invulnerable: true },   // PROVISÓRIO: ao voltar para casa não recebe dano
    swingLead: 0.18,                              // PROVISÓRIO: duração da animação do golpe antes do impacto
    // Três piscadas: cada uma ocupa [impacto - from, impacto - to] segundos. A 3ª é a que vale para o SHIFT.
    flash: [ { from: 1.05, to: 0.85, alpha: 0.35 }, { from: 0.75, to: 0.55, alpha: 0.65 }, { from: 0.34, to: 0.12, alpha: 1.0 } ],
    // PROVISÓRIO: janela de esquiva = [início da 3ª piscada - pre, fim da 3ª piscada + post]
    dodge: { preTolerance: 0.10, postTolerance: 0.10 },
    // PROVISÓRIO: zonas de impacto à frente do corpo (px da base 320x180): de/até a partir da borda do corpo
    attacks: {
      atk1: { arm: 'L',    zone: { from: 6,  to: 72,  height: 50 } },
      atk2: { arm: 'R',    zone: { from: 18, to: 96,  height: 50 } },
      atk3: { arm: 'both', zone: { from: 4,  to: 124, height: 64 } }
    },
    // PROVISÓRIO: fúria. squat+rise+hang+fall = 1,5 s (jumpAndImpact aprovado)
    fury: { radius: 78, jumpHeight: 330, squat: 0.35, rise: 0.50, hang: 0.40, fall: 0.25, pull: 0.7, shockwaveSpeed: 260, shake: 7 },
    wake: { rockShake: 0.6, crackGlow: 0.6, rockSplit: 0.6, armsForm: 0.6, legsForm: 0.5, awaken: 0.9, roar: 0.4 },
    death: { death: 1.0, crumble: 1.3, toRock: 1.4 },
    chest: { offsetX: -40, appear: 0.6, open: 0.8, interactRange: 34 },
    interactRange: 46,
    colors: { core: [89, 255, 207], danger: '#ff3b3b' }   // cor do brilho (núcleo, runas, olhos). Troque aqui para mudar a identidade
  };

  CONFIG.validate = function () {
    const f = CONFIG.fury, t = APPROVED.timing;
    const sum = f.squat + f.rise + f.hang + f.fall;
    if (Math.abs(sum - t.jumpAndImpact) > 1e-9) throw new Error('fury.squat+rise+hang+fall deve ser ' + t.jumpAndImpact + ' (é ' + sum + ')');
    if (CONFIG.flash.length !== APPROVED.flashesPerAttack) throw new Error('são necessárias ' + APPROVED.flashesPerAttack + ' piscadas');
    return true;
  };
  B3.APPROVED = APPROVED; B3.CONFIG = CONFIG;
})(globalThis.Boss03 = globalThis.Boss03 || {});
