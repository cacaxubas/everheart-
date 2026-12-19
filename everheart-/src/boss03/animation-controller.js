/* Animações por quadros-chave (keyframes). Cada clipe é uma lista de poses interpoladas.
   Coordenadas em px da base 320x180, origem = chão sob o corpo, +x = frente, -y = cima. */
(function (B3) {
  'use strict';
  const BASE = Object.freeze({
    tx: 0, ty: -46, trx: 23, try: 19,          // centro e raios do tronco
    hx: 7, hy: -68, hdx: 11, hdy: 8,           // cabeça (integrada ao corpo)
    aLx: 22, aLy: -26, aRx: -6, aRy: -24,      // mãos: L = braço próximo (frente), R = braço distante
    fLx: 9, fLy: -5, fRx: -13, fRy: -5,        // pés
    glow: 0.55, shake: 0, flash: 0, crack: 0,  // brilho, tremor, flash branco de dano, rachaduras
    body: 1, armGrow: 1, legGrow: 1,           // escala do corpo e crescimento dos membros (despertar)
    rock: 0, split: 0, collapse: 0             // presença da rocha, separação das pedras, desmoronamento
  });
  const FIELDS = Object.keys(BASE);
  const O = (o) => Object.assign({}, BASE, o);

  const POSE = {
    idle: {},
    wind1: { aLx: -22, aLy: -64, tx: -4, ty: -47, hx: 3, glow: .85, aRx: -8, aRy: -28 },
    hit1:  { aLx: 58, aLy: -40, tx: 6, ty: -45, hx: 12, glow: 1, aRx: -8, aRy: -28 },
    wind2: { aRx: -16, aRy: -86, tx: -6, ty: -48, hx: 1, hy: -69, glow: .85, aLx: 10, aLy: -24 },
    hit2:  { aRx: 64, aRy: -24, tx: 8, ty: -43, hx: 14, hy: -66, glow: 1, aLx: 10, aLy: -24 },
    wind3: { aLx: 8, aLy: -98, aRx: -4, aRy: -96, ty: -52, hx: 6, hy: -74, glow: .9, fLx: 12, fRx: -16 },
    hit3:  { aLx: 48, aLy: -4, aRx: 34, aRy: -6, tx: 9, ty: -38, hx: 19, hy: -54, glow: 1 },
    fury:  { ty: -44, trx: 25, aLx: 24, aLy: -40, aRx: -18, aRy: -40, glow: 1, shake: 1 },
    furyMax: { ty: -43, trx: 26, aLx: 26, aLy: -42, aRx: -20, aRy: -42, glow: 1, shake: 3 },
    squat: { ty: -34, trx: 25, try: 17, hy: -56, hx: 6, aLx: -8, aLy: -30, aRx: -16, aRy: -28, glow: 1, shake: 1, fLx: 14, fRx: -16 },
    air:   { ty: -52, try: 21, trx: 21, aLx: 12, aLy: -92, aRx: -8, aRy: -94, fLx: 6, fLy: -26, fRx: -8, fRy: -24, hy: -72, glow: 1 },
    drop:  { ty: -48, aLx: 26, aLy: -14, aRx: 18, aRy: -12, fLx: 10, fLy: -18, fRx: -10, fRy: -16, glow: 1 },
    slam:  { tx: 8, ty: -38, hx: 18, hy: -54, aLx: 36, aLy: 3, aRx: 26, aRy: 2, glow: 1, shake: 2 },
    stuck: { tx: 8, ty: -40, hx: 16, hy: -56, aLx: 36, aLy: 4, aRx: -8, aRy: -30, glow: .35, shake: .8 },
    stuck2:{ tx: 9, ty: -41, hx: 17, hy: -55, aLx: 36, aLy: 4, aRx: -12, aRy: -33, glow: .3, shake: 1.2 },
    dead:  { ty: -40, hy: -60, aLy: -18, aRy: -16, trx: 22, glow: 0, shake: 2 },
    rock:  { body: 0, rock: 1, glow: 0 }
  };
  const P = POSE;
  const m = (...a) => Object.assign({}, ...a);

  // [numero no briefing, nome, duração(s), loop, [[t, pose, easing?], ...]]
  const DEF = [
    [1, 'rock_sleep', 1, true, [[0, P.rock], [1, P.rock]]],
    [2, 'rock_shake', .6, true, [[0, m(P.rock, { shake: 1.6 })], [1, m(P.rock, { shake: 1.6 })]]],
    [3, 'crack_glow', .6, false, [[0, m(P.rock, { shake: 1.6 })], [1, m(P.rock, { crack: 1, shake: 2.6, glow: .15 })]]],
    [4, 'rock_split', .6, false, [[0, m(P.rock, { crack: 1, shake: 2.6, glow: .15 })], [1, m(P.rock, { crack: 1, split: 1, shake: 3, glow: .2 })]]],
    [5, 'arms_form', .6, false, [[0, m(P.rock, { crack: 1, split: 1, armGrow: 0, legGrow: 0, glow: .2, shake: 2.5 })], [1, { body: .7, rock: .75, crack: 1, split: 1, armGrow: 1, legGrow: 0, glow: .45, shake: 2.5 }]]],
    [6, 'legs_form', .5, false, [[0, { body: .7, rock: .75, crack: 1, split: 1, armGrow: 1, legGrow: 0, glow: .45, shake: 2.5 }], [1, { body: .85, rock: .35, crack: 1, split: 1, armGrow: 1, legGrow: 1, glow: .6, shake: 2.5, ty: -36 }]]],
    [7, 'awaken_complete', 1.3, false, [[0, { body: .85, rock: .35, crack: 1, split: 1, glow: .6, shake: 2.5, ty: -36 }], [.45, { body: 1, rock: .05, crack: 1, split: 1, glow: .9, shake: 1.5, ty: -46 }], [.7, m(P.fury, { hy: -72, hdy: 9, trx: 25, glow: 1, shake: 2, rock: 0 })], [1, { glow: .8 }]]],
    [8, 'idle', 2.4, true, [[0, P.idle], [.5, { ty: -47.5, aLy: -25, aRy: -23, glow: .62 }], [1, P.idle]]],
    [9, 'walk', 1.1, true, [
      [0, { fLx: 16, fLy: -5, fRx: -14, fRy: -5, ty: -45, aLx: 22, aRx: -12 }],
      [.25, { fLx: 6, fLy: -15, fRx: -6, fRy: -5, ty: -48, aLx: 15, aRx: -6 }],
      [.5, { fLx: -12, fLy: -5, fRx: 15, fRy: -5, ty: -45, aLx: 6, aRx: 4 }],
      [.75, { fLx: -6, fLy: -5, fRx: 6, fRy: -15, ty: -48, aLx: 15, aRx: -6 }],
      [1, { fLx: 16, fLy: -5, fRx: -14, fRy: -5, ty: -45, aLx: 22, aRx: -12 }]]],
    [10, 'turn_left', .28, false, [[0, P.idle], [.5, { ty: -49, trx: 20, aLx: 10, aLy: -34, aRx: -10, aRy: -26 }], [1, P.idle]]],
    [11, 'turn_right', .28, false, [[0, P.idle], [.5, { ty: -49, trx: 20, aLx: 10, aLy: -26, aRx: -10, aRy: -34 }], [1, P.idle]]],
    [12, 'atk1_prep', 1, false, [[0, P.idle], [1, P.wind1]]],
    [13, 'atk1_strike', .2, false, [[0, P.wind1], [1, P.hit1, 'in']]],
    [14, 'atk1_recover', .5, false, [[0, P.hit1], [.35, m(P.hit1, { glow: .8 })], [1, P.idle]]],
    [15, 'atk2_prep', 1, false, [[0, P.idle], [1, P.wind2]]],
    [16, 'atk2_strike', .2, false, [[0, P.wind2], [1, P.hit2, 'in']]],
    [17, 'atk2_recover', .5, false, [[0, P.hit2], [.35, m(P.hit2, { glow: .8 })], [1, P.idle]]],
    [18, 'atk3_prep', 1, false, [[0, P.idle], [.6, m(P.wind3, { ty: -50, glow: .8 })], [1, m(P.wind3, { shake: 1 })]]],
    [19, 'atk3_strike', .22, false, [[0, P.wind3], [1, P.hit3, 'in']]],
    [20, 'atk3_recover', .6, false, [[0, P.hit3], [.5, m(P.hit3, { ty: -40, glow: .7 })], [1, P.idle]]],
    [21, 'fury_enter', 2, false, [[0, P.idle], [.25, P.fury], [1, P.furyMax]]],
    [22, 'jump_prep', .35, false, [[0, P.furyMax], [1, P.squat]]],
    [23, 'jump', .5, false, [[0, P.squat], [1, P.air]]],
    [24, 'fall', .25, false, [[0, P.air], [1, P.drop, 'in']]],
    [25, 'impact', .3, false, [[0, P.drop], [.4, P.slam], [1, P.stuck]]],
    [26, 'fist_stuck', .4, false, [[0, P.stuck], [.5, P.stuck2], [1, P.stuck]]],
    [27, 'vulnerable', 1.6, true, [[0, P.stuck], [.5, P.stuck2], [1, P.stuck]]],
    [28, 'recover_posture', .7, false, [[0, P.stuck], [.5, { tx: 4, ty: -44, aLx: 30, aLy: -14, aRx: -6, aRy: -26, glow: .5 }], [1, P.idle]]],
    [29, 'hurt', .18, false, [[0, { tx: -3, flash: 1 }], [1, { flash: 0 }]]],
    [30, 'death', 1, false, [[0, P.idle], [1, P.dead]]],
    [31, 'crumble', 1.3, false, [[0, P.dead], [1, { collapse: 1, body: .4, rock: .5, glow: 0, shake: 1, split: 1 }]]],
    [32, 'to_rock', 1.4, false, [[0, { collapse: 1, body: .4, rock: .5, glow: 0, shake: 1, split: 1 }], [1, { collapse: 1, body: 0, rock: 1, glow: 0, split: 0 }]]]
  ];

  const CLIPS = {};
  DEF.forEach(([n, name, dur, loop, keys]) => { CLIPS[name] = { spec: n, name, dur, loop, keys: keys.map(k => ({ t: k[0], p: O(k[1]), e: k[2] })) }; });

  function sample(c, u) {
    const k = c.keys; if (u <= k[0].t) return Object.assign({}, k[0].p);
    for (let i = 1; i < k.length; i++) if (u <= k[i].t) {
      const a = k[i - 1], b = k[i]; let f = (u - a.t) / Math.max(1e-9, b.t - a.t);
      f = b.e === 'in' ? f * f : f * f * (3 - 2 * f);
      const o = {}; for (const key of FIELDS) o[key] = a.p[key] + (b.p[key] - a.p[key]) * f; return o;
    }
    return Object.assign({}, k[k.length - 1].p);
  }

  class Animator {
    constructor() { this.name = null; this.clip = null; this.t = 0; this.dur = 1; this.loop = false; this.pose = Object.assign({}, BASE); this.from = null; this.blend = 1; this.blendDur = .1; }
    // play(nome, {duration, loop, restart}); duration reescala o clipe inteiro
    play(name, o) {
      o = o || {}; const c = CLIPS[name]; if (!c) throw new Error('clipe inexistente: ' + name);
      if (this.name === name && !o.restart) return;
      this.from = Object.assign({}, this.pose); this.blend = 0;
      this.name = name; this.clip = c; this.t = 0; this.dur = o.duration || c.dur; this.loop = o.loop !== undefined ? o.loop : c.loop;
      this.blendDur = o.blend !== undefined ? o.blend : .1; this._eval();
    }
    get done() { return !this.loop && this.t >= this.dur; }
    update(dt) { this.t += dt; if (this.loop) this.t %= this.dur; else this.t = Math.min(this.t, this.dur); this.blend += dt; this._eval(); }
    _eval() {
      if (!this.clip) return; let p = sample(this.clip, this.t / this.dur);
      if (this.from && this.blend < this.blendDur) { const f = this.blend / this.blendDur; for (const k of FIELDS) p[k] = this.from[k] + (p[k] - this.from[k]) * f; }
      this.pose = p;
    }
  }
  B3.BASE_POSE = BASE; B3.POSE = POSE; B3.CLIPS = CLIPS; B3.Animator = Animator; B3.sampleClip = sample;
})(globalThis.Boss03 = globalThis.Boss03 || {});
