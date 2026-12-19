/* Inteligência do chefe: máquina de estados.
   rock → wake → chase → tele(1,2,3) → after → … → fury → jump → vuln → pull → chase (ciclo)
   Saídas: retreat → reform → rock (jogador fugiu) | dying → dead (morreu; baú). */
(function (B3) {
  'use strict';
  const C = B3.CONFIG, A = B3.APPROVED, M = B3.Movement, K = B3.Combat, AT = B3.Attacks;
  const ease = (u) => u * u * (3 - 2 * u);

  function startTele(b) {
    b.atk = B3.ATTACKS[b.step]; b.zone = AT.zoneRect(b, b.atk); b.swung = false; b.flashSeen = -1;
    b.state = 'tele'; b.t = 0; const w = AT.dodgeWindow(b.atk, b.time); b.dodge.arm(w[0], w[1]);
    b.play(b.atk.prep, { duration: b.atk.tele - C.swingLead, restart: true }); b.emit('telegraph', { attack: b.atk.id, window: w });
  }
  function startFury(b) { b.state = 'fury'; b.t = 0; b.dodge.disarm(); b.play('fury_enter', { duration: A.timing.furyPrep, restart: true }); B3.Sound.play('roar'); b.emit('fury_start', {}); }
  function wakeStages() { const W = C.wake; return [['rock_shake', W.rockShake], ['crack_glow', W.crackGlow], ['rock_split', W.rockSplit], ['arms_form', W.armsForm], ['legs_form', W.legsForm], ['awaken_complete', W.awaken + W.roar]]; }

  const AI = {
    wakeDuration() { return wakeStages().reduce((s, x) => s + x[1], 0); },
    update(b, dt) {
      const F = C.fury, half = C.body.halfWidth, pc = b.playerCenterX();
      B3.Movement.updateTurn(b, dt); if (b.hurtT > 0) b.hurtT -= dt;
      switch (b.state) {
        case 'rock': b.play('rock_sleep'); break;
        case 'wake': {
          let acc = 0, cur = null, local = 0; for (const st of wakeStages()) { if (b.t < acc + st[1]) { cur = st; local = b.t - acc; break; } acc += st[1]; }
          if (!cur) { b.state = 'chase'; b.t = 0; b.play('idle'); b.hooks.setCombatLocked(false); b.emit('awakened', {}); B3.Effects.shake(4, .4); B3.Sound.play('roar'); break; }
          if (b.wakeStage !== cur[0]) { b.wakeStage = cur[0]; b.play(cur[0], { duration: cur[1], restart: true }); if (cur[0] === 'crack_glow') B3.Sound.play('crack'); if (cur[0] === 'legs_form') B3.Sound.play('thud'); if (cur[0] === 'rock_split') B3.Sound.play('rumble'); }
          if (Math.random() < dt * 22) B3.Effects.burst(b.x + (Math.random() - .5) * 70, b.arena.groundY - 4, 1, '#8a82b4', 60, .6);
          b.dir = -1; b.renderDir = -1; break;
        }
        case 'chase': {
          if (b.outsideFight(pc)) { b.startRetreat(); break; }
          M.faceToward(b, pc); if (b.turn) { break; }
          const dist = Math.abs(pc - b.x) - half;
          if (dist <= C.chase.engageRange) { b.play('idle'); startTele(b); break; }
          b.play(M.walkToward(b, pc, M.speed(b), dt) ? 'walk' : 'idle');
          break;
        }
        case 'tele': {
          const a = b.atk, f = AT.flashAt(a, b.t); b.flash = f;
          if (f.index !== b.flashSeen) { b.flashSeen = f.index; if (f.index >= 0) B3.Sound.play(f.index === 2 ? 'warn3' : 'warn'); }
          if (!b.swung && b.t >= a.tele - C.swingLead) { b.swung = true; b.play(a.strike, { duration: C.swingLead, blend: .03, restart: true }); B3.Sound.play('whoosh'); }
          if (b.t >= a.tele) { K.resolveStrike(b); b.state = 'after'; b.t = 0; b.flash = { index: -1, alpha: 0 }; b.play(a.recover, { restart: true }); }
          break;
        }
        case 'after': {
          const a = b.atk; if (b.anim.done && b.anim.name === a.recover) b.play('idle');
          if (b.t >= a.after) { if (b.step < 2) { b.step++; b.state = 'chase'; b.t = 0; } else { b.step = 0; startFury(b); } }
          break;
        }
        case 'fury': { if (b.t >= A.timing.furyPrep) { b.state = 'jump'; b.t = 0; b.jumpPhase = ''; B3.Effects.shake(2, .3); } break; }
        case 'jump': {
          const t = b.t, s1 = F.squat, s2 = s1 + F.rise, s3 = s2 + F.hang, s4 = s3 + F.fall;
          if (t < s1) { b.play('jump_prep', { duration: F.squat }); b.air = 0; }
          else if (t < s2) { if (b.jumpPhase !== 'rise') { b.jumpPhase = 'rise'; B3.Sound.play('whoosh'); B3.Effects.burst(b.x, b.arena.groundY - 4, 14, '#8a82b4', 130, .6); B3.Effects.shake(3, .25); } b.play('jump', { duration: F.rise }); b.air = -F.jumpHeight * ease((t - s1) / F.rise); }
          else if (t < s3) { b.air = -F.jumpHeight; }
          else if (t < s4) { b.play('fall', { duration: F.fall }); const u = (t - s3) / F.fall; b.air = -F.jumpHeight * (1 - u * u); }
          else { b.air = 0; K.resolveFury(b); b.state = 'vuln'; b.t = 0; b.play('impact', { restart: true }); b.emit('fury_impact', {}); }
          break;
        }
        case 'vuln': {
          if (b.t >= .3 && b.t < .7) b.play('fist_stuck'); else if (b.t >= .7) b.play('vulnerable');
          if (Math.random() < dt * 4) B3.Effects.burst(b.x + b.dir * 30, b.arena.groundY - 4, 1, '#8a82b4', 40, .5);
          if (b.t >= A.vulnerableSeconds) { b.state = 'pull'; b.t = 0; b.play('recover_posture', { restart: true }); b.emit('vulnerability_end', {}); }
          break;
        }
        case 'pull': { if (b.t >= C.fury.pull) { b.state = 'chase'; b.t = 0; b.step = 0; b.play('idle'); } break; }
        case 'retreat': {
          M.faceToward(b, b.arena.homeX); if (b.turn) break;
          if (Math.abs(b.x - b.arena.homeX) <= 2) { b.x = b.arena.homeX; b.hp = A.hp; b.state = 'reform'; b.t = 0; b.reformStage = ''; b.emit('reset_encounter', {}); break; }
          M.walkToward(b, b.arena.homeX, M.speed(b) * C.retreat.speedRatio, dt); b.play('walk'); break;
        }
        case 'reform': {
          if (b.t < .7) b.play('crumble', { duration: .7 }); else b.play('to_rock', { duration: .8 });
          if (b.t >= 1.5) { b.state = 'rock'; b.t = 0; b.step = 0; b.dir = -1; b.renderDir = -1; b.air = 0; }
          break;
        }
        case 'dying': {
          const D = C.death; if (b.t < D.death) b.play('death', { duration: D.death }); else if (b.t < D.death + D.crumble) { if (b.dyingStage !== 'c') { b.dyingStage = 'c'; B3.Sound.play('rumble'); B3.Effects.shake(4, D.crumble); } b.play('crumble', { duration: D.crumble }); if (Math.random() < dt * 30) B3.Effects.burst(b.x + (Math.random() - .5) * 60, b.arena.groundY - 20, 2, '#8a82b4', 90, .8); } else if (b.t < D.death + D.crumble + D.toRock) { b.play('to_rock', { duration: D.toRock }); }
          else { b.state = 'dead'; b.t = 0; b.chest.appear(b.x + C.chest.offsetX); b.emit('defeated', {}); }
          break;
        }
        case 'dead': b.play('rock_sleep'); break;
      }
    }
  };
  B3.BossAI = AI;
})(globalThis.Boss03 = globalThis.Boss03 || {});
