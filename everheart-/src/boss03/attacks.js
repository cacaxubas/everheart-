/* Definição dos 3 ataques físicos e utilitários de zona/piscadas/janela de esquiva. */
(function (B3) {
  'use strict';
  const C = B3.CONFIG, T = B3.APPROVED.timing;
  const ATTACKS = [
    { id: 'atk1', label: 'Golpe do braço esquerdo', arm: 'L',    tele: T.atk1Telegraph, after: T.atk1After, prep: 'atk1_prep', strike: 'atk1_strike', recover: 'atk1_recover', zone: C.attacks.atk1.zone },
    { id: 'atk2', label: 'Golpe do braço direito',  arm: 'R',    tele: T.atk2Telegraph, after: T.atk2After, prep: 'atk2_prep', strike: 'atk2_strike', recover: 'atk2_recover', zone: C.attacks.atk2.zone },
    { id: 'atk3', label: 'Pancada com os dois braços', arm: 'both', tele: T.atk3Telegraph, after: T.atk3After, prep: 'atk3_prep', strike: 'atk3_strike', recover: 'atk3_recover', zone: C.attacks.atk3.zone }
  ];
  // zona de perigo no chão, à frente do corpo (x0..x1) e altura
  function zoneRect(boss, atk) {
    const z = atk.zone, front = boss.x + boss.dir * C.body.halfWidth;
    return boss.dir > 0 ? { x0: front + z.from, x1: front + z.to, height: z.height } : { x0: front - z.to, x1: front - z.from, height: z.height };
  }
  // qual piscada está acesa agora (t = segundos desde o início do aviso)
  function flashAt(atk, t) {
    for (let i = 0; i < C.flash.length; i++) { const f = C.flash[i]; if (t >= atk.tele - f.from && t <= atk.tele - f.to) return { index: i, alpha: f.alpha }; }
    return { index: -1, alpha: 0 };
  }
  // janela de esquiva (tempo absoluto) para um aviso que começou em t0
  function dodgeWindow(atk, t0) { const f = C.flash[C.flash.length - 1]; return [t0 + atk.tele - f.from - C.dodge.preTolerance, t0 + atk.tele - f.to + C.dodge.postTolerance]; }
  B3.ATTACKS = ATTACKS; B3.Attacks = { zoneRect, flashAt, dodgeWindow };
})(globalThis.Boss03 = globalThis.Boss03 || {});
