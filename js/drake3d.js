'use strict';
// ===== Drake do Shadow Blade com pele contínua =====
// O corpo vem de modelos3d/drake-*.glb. Tamanho, vida, golpes e alcance continuam em herois.js; aqui só mudam o corpo e o jeito de andar.
// Se o arquivo faltar, o jogo usa o corpo antigo (MODELO.drakeAntigo).
HEROIS3D.drake = { tarde: 1, bicho: 1 };
MODELO.drakeAntigo = MODELO.drake;
MODELO.drake = () => {
  const M = M3D.drake; if (!M) return MODELO.drakeAntigo(); const r = bicho3d(M), J = r.J, V = r.vai; r.tipo = 'drake'; r.altura = 2.1; r.ritmo = v => v > .4 ? 3.2 + v * 1.05 : 1.5; r.vMax = 6; const S = Array.from({ length: 10 }, (_, i) => J['r' + i]);
  r.animaP = (u, dt, f, L, at, t) => {
    const noAr = u.pos.y > .25 && !u.apoiado, an = noAr ? 0 : L, tiro = at && at.k === 'sopro' ? Math.sin(Math.pow(t, .5) * Math.PI) : 0, bat = at && !tiro ? Math.sin(Math.pow(t, .6) * Math.PI) : 0, res = Math.sin(f * (an > .1 ? .5 : 1)), tonto = u.st && u.st.stun > 0 ? 1 : 0, gi = clamp(angDif(r.ya === undefined ? u.yaw || 0 : r.ya, u.yaw || 0) / Math.max(dt, .001), -5, 5); r.ya = u.yaw || 0; r.gi = damp(r.gi || 0, gi, 6, dt);
    const balanco = Math.sin(f * 2) * .035 * an; let desce = 0;
    // trote: as patas andam em diagonal; no meio do passo a junta de baixo dobra e o pé volta a ficar plano no chão
    for (const [l, q] of [['E', 0], ['D', Math.PI]]) {
      const a = Math.sin(f + q), b = Math.max(0, Math.cos(f + q)), c = Math.sin(f + q + Math.PI + .25), d = Math.max(0, Math.cos(f + q + Math.PI + .25)), ar = noAr ? 1 : 0;
      const f1 = -a * .52 * an - ar * .45 - bat * .5 * (l === 'D' ? 1 : 0), f2 = -b * .55 * an - ar * .5, t1 = -c * .50 * an + ar * .5, t2 = d * .60 * an - ar * .2, t3 = -d * .45 * an;
      V('F' + l, f1 + tonto * .25, 0, 0, 18); V('F' + l + '2', f2 - tonto * .5, 0, 0, 18); V('F' + l + '3', b * 1.1 * an - (f1 + f2) * .75 * (1 - b), 0, 0, 18);
      V('T' + l, t1 - tonto * .3, 0, 0, 18); V('T' + l + '2', t2 + tonto * .55, 0, 0, 18); V('T' + l + '3', t3 + d * .5 * an - (t1 + t2 + t3) * .7 * (1 - d), 0, 0, 18);
    }
    desce = tonto * .12 + tiro * .05; V('corpo', Math.sin(f * 2 + .6) * .028 * an + tiro * .05 - (noAr ? .12 : 0), 0, -r.gi * .018 + Math.sin(f) * .02 * an, 12); J.corpo.position.y = damp(J.corpo.position.y, 1.15 - desce + balanco + res * .008 * (1 - an), 14, dt);
    const pit = u.pitch || 0; V('pesc', .06 - tiro * .10 + an * .16 + tonto * .5 - balanco - res * .015, r.gi * .03, 0, 10); V('pes2', -.04 + tiro * .16 - an * .04 - pit * .2, r.gi * .035, 0, 11); V('cab', .02 - tiro * .10 - an * .10 - pit * .35 + balanco * .6 + tonto * .3, r.gi * .03 + Math.sin(f * .37) * .05 * (1 - an), Math.sin(f * .29) * .03, 12); V('mand', .05 + (res * .5 + .5) * .05 + tiro * .62 + bat * .5 + tonto * .2, 0, 0, 24);
    S.forEach((c, i) => { c.rotation.y = damp(c.rotation.y, Math.sin(f * .7 - i * .5) * (.05 + .055 * an) - r.gi * .02, 9, dt); c.rotation.x = (i < 4 ? -.06 : .115) + Math.sin(f * .5 - i * .45) * .022; });
    if (J.peito) { const a = res * .5 + .5; J.peito.scale.set(1 + a * .03, 1 + a * .022, 1); }
  };
  return r;
};
