/* Utilidades de colisão e matemática. Retângulos: {x,y,w,h} (y = topo). */
(function (B3) {
  'use strict';
  B3.overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  B3.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  B3.lerp = (a, b, t) => a + (b - a) * t;
})(globalThis.Boss03 = globalThis.Boss03 || {});
