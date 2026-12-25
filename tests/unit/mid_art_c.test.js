// v23.7 제11~15막 중간 보스 다섯의 두 모습: 크기, 서로 다름, 미리 만들기, 보는 쪽, 형천의 붉은 천, 쓰러진 자리
// 설계: docs/superpowers/specs/2026-12-25-11to15-design.md §2·4·6·7
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
// @include tests/lib/tale_helpers.js
// @include tests/lib/boss_helpers.js
{
  const IDS = Object.keys(MIDS3),
    none = IDS.filter(id => !bigBoss(id));
  ok(!none.length, '새 그림 없음: ' + none);
  if (!none.length) {
    const draws = f => {
        const L = [],
          d0 = drawSpr;
        drawSpr = (...a) => {
          L.push(a);
          return d0(...a);
        };
        f();
        drawSpr = d0;
        return L;
      },
      of = (id, n) => draws(render).filter(a => a[0] === bossPic(id, n, 0) || a[0] === bossPic(id, n, 1));
    /* ① 스무 장: 크기 · 서로 다름 · 잘린 곳 없음 · 둘째 모습이 더 큼 */
    {
      const RANGE = [
          [58, 72, 45, 65],
          [83, 105, 63, 100]
        ],
        all = {},
        pc = pxCanvas;
      let last = null;
      pxCanvas = (m, w, h) => {
        last = {m, w, h};
        return pc(m, w, h);
      };
      for (const id of IDS) {
        ok(BOSS_ART[id].length === 2, '① ' + id + ' 모습 둘');
        let was = 0;
        for (let n = 0; n < 2; n++)
          for (let f = 0; f < 2; f++) {
            BOSS_ART[id][n](f);
            const {m, w, h} = last,
              [a, c, d, g] = RANGE[n],
              k = id + (n + 1) + '-' + (f + 1),
              X = [],
              Y = [],
              E = [];
            m.forEach((q, i) => {
              if (q) {
                X.push(i % w);
                Y.push((i / w) | 0);
              }
            });
            const sw = Math.max(...X) - Math.min(...X) + 1,
              sh = Math.max(...Y) - Math.min(...Y) + 1,
              key = m.join();
            ok(sw >= a && sw <= c && sh >= d && sh <= g, `① ${k} 칠한 크기 ${sw}×${sh} (${a}~${c}×${d}~${g})`);
            for (let x = 0; x < w; x++) E.push(m[x], m[(h - 1) * w + x]);
            for (let y = 0; y < h; y++) E.push(m[y * w], m[y * w + w - 1]);
            ok(new Set(E.filter(Boolean)).size <= 1, `① ${k} 가장자리에서 잘림`);
            ok(!all[key], `① ${k} = ${all[key]} 같은 그림`);
            all[key] = k;
            if (!f) {
              ok(sw * sh > was, `① ${k} 앞 모습보다 큼`);
              was = sw * sh;
            }
          }
      }
      /* 형천: 머리가 없고, 목이 있던 자리는 붉은 천으로 덮는다. 몸통 위쪽 가운데에서 가장 높은 칠은 그 천이다 */
      const red = q => {
        const v = parseInt((q || '#000000').slice(1), 16),
          [r, g, bl] = [v >> 16, (v >> 8) & 255, v & 255];
        return r > 110 && r > g * 2 && r > bl * 2;
      };
      for (let n = 0; n < 2; n++) {
        BOSS_ART.hyeongcheon[n](0);
        const {m, w, h} = last;
        let cloth = 0;
        for (let y = 0; y < h * 0.5; y++) for (let x = Math.floor(w * 0.3); x < w * 0.62; x++) if (red(m[y * w + x])) cloth++;
        ok(cloth > 30, '① 형천 ' + (n + 1) + ' 목 자리의 붉은 천 ' + cloth + '칸');
      }
      pxCanvas = pc;
    }
    /* ② 한 장면에 한 장씩: 엘리트 → 중간 보스 → 그 뒤의 엘리트 → 막 보스 */
    {
      for (const k in BOSS_PICS) delete BOSS_PICS[k];
      for (const k in ELITE_PICS) delete ELITE_PICS[k];
      newGame('seonbi', null, 0, 'normal', 'normal', 3);
      show(null);
      G.stage = 10;
      G.enemies.length = 0;
      const have = () => Object.keys(BOSS_PICS).length + Object.keys(ELITE_PICS).length,
        N = [],
        at = {};
      for (let i = 0; i < 20; i++) {
        const m = have();
        bossWarm();
        N.push(have() - m);
        for (const id of ['mabok', 'sangryu']) if (at[id] === undefined && Object.keys(BOSS_PICS).some(k => k.startsWith(id))) at[id] = i;
      }
      const cnt = id => Object.keys(BOSS_PICS).filter(k => k.startsWith(id)).length;
      ok(N.every(n => n <= 1) && !N[19] && have() === 16, '② 엘리트 여섯 · 중간 보스 넷 · 막 보스 여섯, 한 장면에 한 장 (' + N.join('') + ')');
      ok(cnt('mabok') === 4 && cnt('sangryu') === 6 && at.mabok < at.sangryu, '② 차례 ' + [at.mabok, at.sangryu]);
    }
    /* ③ 보는 쪽 · 1배 · 크기 2배에서도 1배 · 피해 숫자 · 피의 크기. 몸이 양쪽으로 갈라진 비유는 정면이라 뒤집지 않는다 */
    for (const ent of [1, 2]) {
      meta.set.ent = ent;
      entOff = false;
      resize();
      for (const id of IDS)
        for (let n = 0; n < 2; n++) {
          const e = midStage(id, n, 2, {dx: 80, dy: 0}),
            side = id + n !== 'biyu1';
          let a = of(id, n);
          ok(a.length === 1 && !!a[0][3] === side && (a[0][5] ?? 1) === 1 && entK(e) === 1, '③ ' + id + (n + 1) + ' ' + (side ? '왼쪽을 봄' : '정면') + ', 1배 (크기 ' + ent + ', ' + a.length + ')');
          e.x = G.P.x - 80;
          a = of(id, n);
          ok(a.length === 1 && !a[0][3], '③ ' + id + (n + 1) + ' 오른쪽을 봄');
        }
    }
    meta.set.ent = 1;
    resize();
    for (const id of IDS)
      for (let n = 0; n < 2; n++) {
        const e = midStage(id, n, 2);
        meta.set.nums = true;
        const h = bossPic(id, n, 0).hgt;
        let bad = 0;
        for (let i = 0; i < 30; i++) {
          G.fx.length = 0;
          e.capT = G.time - 9;
          hurt(e, 1000, 0, 0, 0, true);
          const f = G.fx.find(q => q.t === 'num');
          if (!f || e.y - f.y < h * 0.3 || e.y - f.y > h * 0.75) bad++;
        }
        ok(!bad, '③ ' + id + (n + 1) + ' 피해 숫자가 그림 높이의 30~75% 밖 ' + bad + '/30');
        ok(blSizeOf(e) === 2, '③ ' + id + ' 피의 크기 ' + blSizeOf(e));
      }
    /* ⑤ 새 기술을 그려도 오류가 없고, 쓰는 물건의 그림이 모두 있고, 판의 난수를 쓰지 않는다. 분위기 끔·절약 모드에서도 */
    for (const [tag, set] of [
      ['보통', () => {}],
      ['분위기 끔', () => (meta.set.vfx = 'off')],
      ['절약', () => ((meta.set.perf = 'low'), applyPerf())]
    ]) {
      set();
      let n = 0,
        err = '';
      const used = new Set(),
        b0 = bBit;
      bBit = o => {
        if (o.spr) used.add(o.spr);
        b0(o);
      };
      for (const id of IDS)
        try {
          const L = skillLog(midStage(id, 1, 5), MIDS3[id][1], {
            after: 0.1,
            see: t => {
              if (Math.round(t * 60) % 15) return;
              const r0 = RNG;
              RNG = () => (n++, r0());
              render();
              RNG = r0;
            }
          });
          for (const q of L.b) if (q.spr) used.add(q.spr);
        } catch (x) {
          err = err || id + ': ' + x.message;
        }
      bBit = b0;
      const miss = [...used].filter(k => !BIT_ART[k]);
      ok(!err && !n && !miss.length && used.size >= 2, '⑤ ' + tag + ': 오류 ' + err + ', 난수 ' + n + ', 없는 그림 ' + miss + ' (' + [...used] + ')');
      meta.set.vfx = 'on';
      meta.set.perf = 'auto';
      applyPerf();
    }
    /* ④ 옛 표를 쓰던 곳은 첫 모습 · 옛 그림틀은 굽지 않는다 · 쓰러진 자리는 v23.4의 표 그대로 */
    for (const id of IDS) {
      ok(ESPR[id] === bossPic(id, 0, 0), '④ ESPR.' + id);
      ok(ESPR[id + '_s'] && ESPR[id + '_s'].hgt < bossPic(id, 0, 0).hgt * 0.8, '④ ' + id + ' 작은 그림');
      for (const q of ['_1', '_x', '_a']) ok(!ESPR[id + q], '④ ' + id + ' 옛 그림틀 ' + q);
    }
    ok(STAGES.every(s => bigBoss(s.mid)), '④ 중간 보스 열다섯이 모두 새 그림');
    {
      const rec = (id, pn) => ({kind: id, spr: id, boss: true, pn, sc: 1});
      for (const pn of [0, 1]) for (const id of ['mabok', 'myeongsa', 'jegeon', 'biyu']) ok(!LV_BODY.has(lvOf(id)[0]) || lvSrc(rec(id, pn)) === bossPic(id, pn, 0), '④ ' + id + (pn + 1) + ' 쓰러질 때의 모습');
      ok(lvOf('hyeongcheon')[0] === 'axe', '④ 형천은 도끼만 남음');
      meta.set.gore = 'max';
      ok(tnKind(rec('myeongsa', 0)) === 'flesh' && tnKind(rec('biyu', 0)) === 'flesh', '④ 진하게: 뱀 둘은 부서짐');
      ok(['mabok', 'jegeon', 'hyeongcheon'].every(id => !tnKind(rec(id, 0)) && !tnKind(rec(id, 1))), '④ 진하게: 사람 얼굴이 달린 것은 부서지지 않음');
      meta.set.gore = 'on';
    }
  }
}
console.log(fails.length ? 'FAIL | ' + fails.slice(0, 16).join(' | ') + (fails.length > 16 ? ' | … ' + fails.length + '개' : '') : 'PASS mid_art_c');
if (fails.length) process.exitCode = 1;
