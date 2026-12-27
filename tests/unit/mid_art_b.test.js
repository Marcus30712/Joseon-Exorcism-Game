// v23.6 제6~10막 중간 보스 다섯의 두 모습: 크기, 서로 다름, 미리 만들기, 보는 쪽, 둘이 된 장자마리, 새 기술의 물건
// 설계: docs/superpowers/specs/2026-12-25-6to10-design.md §4·6·7
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
// @include tests/lib/tale_helpers.js
// @include tests/lib/boss_helpers.js
{
  const IDS = Object.keys(MIDS2),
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
      of = (id, n) => draws(render).filter(a => a[0] === bossPic(id, n, 0) || a[0] === bossPic(id, n, 1)),
      blits = f => {
        const L = [],
          b0 = blitPic;
        blitPic = (s, ...a) => {
          L.push([Object.keys(BIT_PICS).find(k => BIT_PICS[k] === s), ...a]);
          return b0(s, ...a);
        };
        f();
        blitPic = b0;
        return L;
      },
      run = (e, k, sec) => {
        e.act = k;
        BSK[k].start(e);
        for (let i = 0; i < sec * 60; i++) {
          G.P.iframe = 1e9;
          e.cd = 1e9;
          bossStep(e);
        }
      };
    /* ① 스무 장: 크기 · 서로 다름 · 잘린 곳 없음 · 둘째 모습이 더 큼 */
    {
      const RANGE = [
          [44, 62, 48, 66],
          [58, 96, 53, 94]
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
      /* 물건 아홉 가지. 그슨대의 해·달과 이름도 그림도 겹치지 않는다 */
      const seen = {};
      for (const n of ['snow0', 'snow1', 'snow2', 'snow3', 'ice', 'sunball', 'moonball', 'step', 'weed0', 'weed1', 'sun', 'moon']) {
        ok(BIT_ART[n], '① 물건 ' + n + ' 없음');
        for (const fn of [].concat(BIT_ART[n] || [])) {
          fn();
          const key = last.m.join();
          ok(last.m.some(Boolean) && (!seen[key] || seen[key] === n), '① ' + n + ' 그림이 비었거나 ' + seen[key] + '와 같음');
          seen[key] = n;
        }
      }
      pxCanvas = pc;
    }
    /* ② 한 장면에 한 장씩: 중간 보스 넷이 막 보스 여섯보다 먼저 */
    {
      for (const k in BOSS_PICS) delete BOSS_PICS[k];
      for (const k in ELITE_PICS) delete ELITE_PICS[k];
      newGame('seonbi', null, 0, 'normal', 'normal', 3);
      show(null);
      G.stage = 5;
      G.enemies.length = 0;
      const have = () => Object.keys(BOSS_PICS).length + Object.keys(ELITE_PICS).length,
        N = [],
        at = {};
      for (let i = 0; i < 20; i++) {
        const m = have();
        bossWarm();
        N.push(have() - m);
        for (const id of ['yeoksin', 'bulgasari']) if (at[id] === undefined && Object.keys(BOSS_PICS).some(k => k.startsWith(id))) at[id] = i;
      }
      const cnt = id => Object.keys(BOSS_PICS).filter(k => k.startsWith(id)).length;
      ok(N.every(n => n <= 1) && !N[19] && have() === 16, '② 엘리트 여섯 · 중간 보스 넷 · 막 보스 여섯, 한 장면에 한 장 (' + N.join('') + ')');
      ok(cnt('yeoksin') === 4 && cnt('bulgasari') === 6 && at.yeoksin < at.bulgasari, '② 차례 ' + [at.yeoksin, at.bulgasari]);
    }
    /* ③ 보는 쪽 · 1배 · 크기 2배에서도 1배 · 변신 중 모습 · 피해 숫자 · 피의 크기 */
    {
      for (const ent of [1, 2]) {
        meta.set.ent = ent;
        entOff = false;
        resize();
        for (const id of IDS)
          for (let n = 0; n < 2; n++) {
            const e = midStage(id, n, 2, {dx: 80, dy: 0});
            let a = of(id, n);
            ok(a.length === 1 && a[0][3] === true && (a[0][5] ?? 1) === 1 && entK(e) === 1, '③ ' + id + (n + 1) + ' 왼쪽을 봄, 1배 (크기 ' + ent + ', ' + a.length + ')');
            e.x = G.P.x - 80;
            a = of(id, n);
            ok(a.length === 1 && !a[0][3], '③ ' + id + (n + 1) + ' 오른쪽을 봄');
          }
      }
      meta.set.ent = 1;
      resize();
      const e = midStage('jigwi', 0, 2, {dx: 80, dy: 0});
      G.P.iframe = 1e9;
      e.hp = e.maxHp * 0.49;
      bossStep(e);
      ok(G.morph && of('jigwi', 0).length === 1, '③ 변신 앞쪽은 앞 모습');
      while (G.morph && G.morph.t > MORPH_MID * 0.4) bossStep(e);
      bossStep(e);
      ok(G.morph && of('jigwi', 1).length === 1, '③ 40% 남으면 새 모습');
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
    }
    /* ④ 장자마리: 띠를 돌리는 동안에는 둘이 갈라져 하나씩 선다. 짝은 맞은편, 띠는 그 사이 */
    {
      const e = midStage('jangjamari', 1, 4, {dx: 60, dy: 20});
      ok(of('jangjamari', 1).length === 1, '④ 평소에는 둘이 함께인 그림');
      for (const f of [0, 1]) bitPic('jang', f);
      run(e, 'yardSweep', 1.6);
      ok(e.tw && e.sp.length === 12, '④ 준비');
      ok(of('jangjamari', 0).length === 1 && !of('jangjamari', 1).length, '④ 띠를 돌리는 동안은 하나');
      for (const n of ['weed0', 'weed1']) for (const f of [0, 1]) bitPic(n, f);
      const B = blits(render),
        J = B.filter(q => q[0] && q[0].startsWith('jang')),
        Z = B.filter(q => q[0] && q[0].startsWith('weed'));
      ok(J.length === 1 && Math.abs(J[0][1] - e.tw.x) < 1 && Math.abs(J[0][2] - e.tw.y) < 30, '④ 짝은 맞은편에 (' + J.length + ')');
      ok(Z.length === 12 && Z.every(q => e.sp.some(z => Math.abs(z.x - q[1]) < 1 && Math.abs(z.y - q[2]) < 7)), '④ 띠 열둘이 장판 위에 (' + Z.length + ')');
      while (e.act) {
        G.P.iframe = 1e9;
        e.cd = 1e9;
        bossStep(e);
      }
      ok(of('jangjamari', 1).length === 1, '④ 끝나면 다시 둘');
      /* 「얼쑤!」는 짝의 머리 위에 */
      const q = midStage('jangjamari', 1, 4, {dx: 60, dy: 20});
      run(q, 'yardSweep', 3.4);
      render();
      const s = BUBQ.find(z => z.txt === '얼쑤!');
      ok(s && Math.abs(s.x + RCX - q.tw.x) < 1 && s.y + RCY < q.tw.y - 40, '④ 「얼쑤!」 ' + (s && [s.x + RCX - q.tw.x, s.y + RCY - q.tw.y]));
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
          const L = skillLog(midStage(id, 1, 5), MIDS2[id][1], {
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
      ok(!err && !n && !miss.length && used.size >= 7, '⑤ ' + tag + ': 오류 ' + err + ', 난수 ' + n + ', 없는 그림 ' + miss + ' (' + used.size + ')');
      meta.set.vfx = 'on';
      meta.set.perf = 'auto';
      applyPerf();
    }
    /* ⑥ 옛 표를 쓰던 곳은 첫 모습 · 새 그림이 있는 중간 보스는 변신 표도 있음 */
    for (const id of IDS) {
      ok(ESPR[id] === bossPic(id, 0, 0), '⑥ ESPR.' + id);
      ok(ESPR[id + '_s'] && ESPR[id + '_s'].hgt < bossPic(id, 0, 0).hgt * 0.8, '⑥ ' + id + ' 작은 그림');
      ok(BOSS[id].m2, '⑥ ' + id + ' 변신 표');
    }
    // 설화의 전우치 분신은 그림만 새것이고 변신하지 않는다(v23.12 설계서 §2)
    ok(Object.keys(BOSS_ART).every(id => BOSS[id].p2 || BOSS[id].m2 || EN[id].tale), '⑥ 새 그림이 있는 보스는 모두 변신한다');
    /* ⑦ 쓰러진 자리: 몸이 남는 것은 쓰러질 때의 모습. 일어선 설산 괴수(둘째 모습)는 부서지지 않는다 */
    {
      const rec = (id, pn) => ({kind: id, spr: id, boss: true, pn, sc: 1});
      for (const pn of [0, 1]) ok(lvSrc(rec('baekdusan', pn)) === bossPic('baekdusan', pn, 0), '⑦ 설산 괴수 ' + (pn + 1));
      ok(lvOf('yeoksin')[0] === 'mask' && lvOf('jangjamari')[0] === 'mask' && lvOf('bulgae')[0] === 'ash', '⑦ 남는 것은 v23.4의 표 그대로');
      meta.set.gore = 'max';
      ok(tnKind(rec('baekdusan', 0)) === 'flesh' && !tnKind(rec('baekdusan', 1)), '⑦ 진하게: 네발 모습만 부서짐');
      ok(['yeoksin', 'bulgae', 'jigwi', 'jangjamari'].every(id => !tnKind(rec(id, 0)) && !tnKind(rec(id, 1))), '⑦ 진하게: 나머지는 부서지지 않음');
      meta.set.gore = 'on';
    }
  }
}
console.log(fails.length ? 'FAIL | ' + fails.slice(0, 16).join(' | ') + (fails.length > 16 ? ' | … ' + fails.length + '개' : '') : 'PASS mid_art_b');
if (fails.length) process.exitCode = 1;
