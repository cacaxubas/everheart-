/* Combate: recebimento de dano, hitbox e resolução dos golpes (esquiva/dano) e da fúria (morte instantânea). */
(function (B3) {
  'use strict';
  const C = B3.CONFIG, A = B3.APPROVED;
  const HITTABLE = ['chase', 'tele', 'after', 'fury', 'vuln', 'pull'];
  const Combat = {
    hurtbox(b) { return { x: b.x - 30, y: b.arena.groundY - C.body.height + b.air, w: 60, h: C.body.height }; },
    canBeHit(b) { if (b.state === 'retreat' && C.retreat.invulnerable) return false; return HITTABLE.indexOf(b.state) >= 0 || (b.state === 'jump' && b.air > -30); },
    damage(b, n) {
      if (!Combat.canBeHit(b) || n <= 0) return 0;
      b.hp = Math.max(0, b.hp - n); b.hurtT = .18; B3.Effects.burst(b.x + b.dir * 8, b.arena.groundY - 50 + b.air, 6, '#b9c4ff', 90, .4); B3.Sound.play('hit'); b.emit('boss_damaged', { hp: b.hp });
      if (b.hp <= 0) b.die(); return n;
    },
    // impacto de um golpe físico: dano de 5 corações se o jogador estiver na zona e NÃO tiver esquivado no momento certo
    resolveStrike(b) {
      const ok = b.dodge.consume(), pl = b.hooks.getPlayer(), z = b.zone, g = b.arena.groundY;
      const zoneBox = { x: z.x0, y: g - z.height, w: z.x1 - z.x0, h: z.height };
      const hit = !!pl && B3.overlap(pl.getRect(), zoneBox);
      B3.Effects.burst((z.x0 + z.x1) / 2, g - 2, 14, '#8a82b4', 120, .6); B3.Effects.shake(2.5, .25); B3.Sound.play('thud');
      if (hit && ok) { b.emit('dodged', { attack: b.atk.id }); }
      else if (hit) { b.hooks.damageHearts(A.physicalDamageHearts); b.emit('player_hit', { attack: b.atk.id, hearts: A.physicalDamageHearts }); }
      else b.emit('strike_missed', { attack: b.atk.id });
      return { hit, dodged: hit && ok };
    },
    // impacto da fúria: dentro do raio = MORTE INSTANTÂNEA (a colisão usa o raio real, não o desenho)
    resolveFury(b) {
      const pl = b.hooks.getPlayer(), r = C.fury.radius; let killed = false;
      if (pl) { const rc = pl.getRect(), cx = rc.x + rc.w / 2; if (Math.abs(cx - b.x) <= r && A.furyInstantKill) { b.hooks.instantKill(); killed = true; b.emit('instant_kill', {}); } }
      B3.Effects.ring(b.x, b.arena.groundY, r, .55, '#9ffff0'); B3.Effects.ring(b.x, b.arena.groundY, r * .7, .4, '#ffffff');
      B3.Effects.burst(b.x, b.arena.groundY - 4, 34, '#8a82b4', 220, .9); B3.Effects.burst(b.x, b.arena.groundY - 6, 18, '#59ffcf', 160, .7, 120);
      B3.Effects.shake(C.fury.shake, .6); B3.Sound.play('impact'); return killed;
    }
  };
  B3.Combat = Combat;
})(globalThis.Boss03 = globalThis.Boss03 || {});
