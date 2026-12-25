// v23.7 제11~15막 막 보스의 새 그림 열다섯: 크기, 서로 다름, 잘린 곳, 보는 쪽, 과업 배지의 얼굴, 새 기술의 물건, 옛 그림틀, 쓰러진 자리
// 설계: docs/superpowers/specs/2026-12-25-11to15-design.md §2·3.1·6·7
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
// @include tests/lib/tale_helpers.js
// @include tests/lib/boss_helpers.js
{
  const IDS = Object.keys(B15),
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
      pc = pxCanvas;
    let last = null;
    const watch = on =>
      (pxCanvas = on
        ? (m, w, h) => {
            last = {m, w, h};
            return pc(m, w, h);
          }
        : pc);
    const box = () => {
        const {m, w} = last,
          X = [],
          Y = [];
        m.forEach((q, i) => {
          if (q) {
            X.push(i % w);
            Y.push((i / w) | 0);
          }
        });
        return [Math.max(...X) - Math.min(...X) + 1, Math.max(...Y) - Math.min(...Y) + 1];
      },
      cut = () => {
        const {m, w, h} = last,
          E = [];
        for (let x = 0; x < w; x++) E.push(m[x], m[(h - 1) * w + x]);
        for (let y = 0; y < h; y++) E.push(m[y * w], m[y * w + w - 1]);
        return new Set(E.filter(Boolean)).size > 1;
      };
    /* ① 서른 장: 크기 · 서로 다름 · 잘린 곳 없음 · 모습이 바뀔수록 큼. 앞의 열 막과 같은 크기 띠 안 */
    watch(true);
    {
      const RANGE = [
          [68, 88, 57, 88],
          [105, 118, 86, 122],
          [118, 128, 97, 130]
        ],
        all = {};
      for (const id of IDS) {
        ok(BOSS_ART[id].length === 3, '① ' + id + ' 모습 셋');
        let was = 0;
        for (let n = 0; n < 3; n++)
          for (let f = 0; f < 2; f++) {
            BOSS_ART[id][n](f);
            const [w, h] = box(),
              [a, c, d, g] = RANGE[n],
              k = id + (n + 1) + '-' + (f + 1),
              key = last.m.join();
            ok(w >= a && w <= c && h >= d && h <= g, `① ${k} 칠한 크기 ${w}×${h} (${a}~${c}×${d}~${g})`);
            ok(!cut(), `① ${k} 가장자리에서 잘림`);
            ok(!all[key], `① ${k} = ${all[key]} 같은 그림`);
            all[key] = k;
            if (!f) {
              ok(w * h > was, `① ${k} 앞 모습보다 큼`);
              was = w * h;
            }
          }
      }
    }
    /* ② 물건: 새 기술이 쓰는 것이 모두 있고, 비지 않고, 서로 다르다(앞의 열 막 것까지) */
    {
      const seen = {},
        NEWB =
          'srhead srneck srseg bogglob brick tghead tgseg heap log roof boat reef splash note0 note1 note2 note3 note4 ray0 ray1 ray2 ray3 ray4 sack beoseon quill icequill oxghost tgghost eyebul eyeshut snow ember icespike cesg cehead pillar sole bysg byhead reeds chime shield axe'.split(
            ' '
          );
      ok(NEWB.every(n => BIT_ART[n]), '② 없는 물건 ' + NEWB.filter(n => !BIT_ART[n]));
      for (const n of Object.keys(BIT_ART))
        for (const fn of [].concat(BIT_ART[n])) {
          if (n === 'jang') continue; // 짝은 장자마리의 그림을 그대로 쓴다
          fn();
          const key = last.m.join();
          ok(last.m.some(Boolean), '② ' + n + ' 그림이 빔');
          ok(!seen[key] || seen[key] === n, '② ' + n + ' = ' + seen[key]);
          seen[key] = n;
        }
    }
    watch(false);
    /* ③ 늘 퇴마사 쪽을 본다. 정면을 보는 그림은 뒤집지 않는다(촉음의 얼음 쪽과 불 쪽이 서로 바뀌지 않게). 크기 설정 2배에서도 1배 */
    {
      const setEnt = v => {
          meta.set.ent = v;
          entOff = false;
          resize();
        },
        SIDE = {hwasa0: 1, gunggi0: 1, gunggi1: 1};
      for (const ent of [1, 2]) {
        setEnt(ent);
        for (const id of IDS)
          for (let n = 0; n < 3; n++) {
            const e = bossStage(id, n, 2, {dx: 80, dy: 0}),
              side = !!SIDE[id + n];
            let a = of(id, n);
            ok(a.length === 1 && !!a[0][3] === side && (a[0][5] === undefined || a[0][5] === 1), '③ ' + id + (n + 1) + ' 오른쪽에 있으면 ' + (side ? '왼쪽을 봄' : '정면') + ', 1배 (크기 ' + ent + ', ' + a.length + ')');
            e.x = G.P.x - 80;
            a = of(id, n);
            ok(a.length === 1 && !a[0][3], '③ ' + id + (n + 1) + ' 왼쪽에 있으면 그대로');
          }
      }
      setEnt(1);
    }
    /* ④ 과업 배지의 얼굴: 비지 않고 서로 다르다 */
    for (const id of IDS) {
      ok(BOSS_FACE[id], '④ ' + id + ' 얼굴 자리');
      if (!BOSS_FACE[id]) continue;
      watch(true);
      BOSS_ART[id][0](0);
      watch(false);
      const [x, y] = BOSS_FACE[id],
        {m, w, h} = last;
      let n = 0;
      ok(x >= 0 && y >= 0 && x + 28 <= w + 2 && y + 28 <= h + 2, '④ ' + id + ' 얼굴 자리가 그림 안');
      for (let i = 0; i < 28; i++) for (let j = 0; j < 28; j++) if (m[(y + j) * w + x + i]) n++;
      ok(n > 330, '④ ' + id + ' 얼굴이 칸을 채움 ' + n + '/784');
      ok(bossFace(id), '④ ' + id + ' 그려짐');
    }
    /* ⑤ 막이 시작되면 한 장면에 한 장씩, 큰 보스 여섯 장까지 */
    {
      for (const k in BOSS_PICS) delete BOSS_PICS[k];
      newGame('seonbi', null, 0, 'normal', 'normal', 3);
      show(null);
      G.stage = 12;
      G.enemies.length = 0;
      const N = [],
        have = () => Object.keys(BOSS_PICS).length;
      for (let i = 0; i < 24; i++) {
        const m = have();
        bossWarm();
        N.push(have() - m);
      }
      ok(N.every(n => n <= 1) && Object.keys(BOSS_PICS).filter(k => k.startsWith('jegang')).length === 6 && !N[23], '⑤ 제13막 막 보스 여섯 장 (' + N.join('') + ')');
    }
    /* ⑥ 피해 숫자는 가슴 높이, 피의 크기는 큰 막 보스 단계 */
    for (const id of IDS)
      for (let n = 0; n < 3; n++) {
        const e = bossStage(id, n, 2);
        meta.set.nums = true;
        const h = bossPic(id, n, 0).hgt;
        let bad = 0;
        for (let i = 0; i < 30; i++) {
          G.fx.length = 0;
          e.capT = G.time;
          e.capD = e.capApD = -1e12;
          hurt(e, 1000, 0, 0, 0, true);
          const f = G.fx.find(q => q.t === 'num');
          if (!f || e.y - f.y < h * 0.3 || e.y - f.y > h * 0.75) bad++;
        }
        ok(!bad, '⑥ ' + id + (n + 1) + ' 피해 숫자가 그림 높이의 30~75% 밖 ' + bad + '/30');
        ok(blSizeOf(e) === 3, '⑥ ' + id + ' 피의 크기 ' + blSizeOf(e));
      }
    /* ⑧ 새 기술을 그려도 오류가 없고, 쓰는 물건의 그림이 모두 있고, 판의 난수를 쓰지 않는다. 분위기 끔·절약 모드에서도 */
    for (const [tag, step, set] of [
      ['보통', 13, () => {}],
      ['분위기 끔', 31, () => (meta.set.vfx = 'off')],
      ['절약', 31, () => ((meta.set.perf = 'low'), applyPerf())]
    ]) {
      set();
      let n = 0,
        err = '';
      const used = new Set(),
        b0 = bBit,
        quiet = f => {
          const r0 = RNG; // 화면 흔들림처럼 보이기만 하는 것은 vrnd를 쓴다
          RNG = () => (n++, r0());
          f();
          RNG = r0;
        };
      bBit = o => {
        if (o.spr) used.add(o.spr);
        b0(o);
      };
      for (const id of IDS)
        for (const pn of [1, 2]) {
          const D = pn === 1 ? BOSS[id].p2 : BOSS[id].p3;
          for (const k of [...D.add, D.ult.sk])
            try {
              const L = skillLog(bossStage(id, pn, 4), k, {after: 0.1, max: 18, see: t => Math.round(t * 60) % step === 0 && quiet(render)});
              for (const q of L.b) if (q.spr) used.add(q.spr);
            } catch (x) {
              err = err || k + ': ' + x.message;
            }
        }
      bBit = b0;
      const miss = [...used].filter(k => !BIT_ART[k]);
      ok(!err && !n && !miss.length && used.size >= 30, '⑧ ' + tag + ': 오류 ' + err + ', 난수 ' + n + ', 없는 그림 ' + miss + ' (' + used.size + ')');
      meta.set.vfx = 'on';
      meta.set.perf = 'auto';
      applyPerf();
    }
    /* ⑦ 옛 표는 첫 모습 · 옛 그림틀은 굽지 않는다 · 신은 잠든 모습으로 남고 부서지지 않는다 */
    for (const id of IDS) {
      ok(ESPR[id] === bossPic(id, 0, 0), '⑦ ESPR.' + id);
      ok(ESPR[id + '_s'] && ESPR[id + '_s'].hgt < bossPic(id, 0, 0).hgt * 0.8, '⑦ ' + id + ' 작은 그림');
      for (const q of ['_1', '_x', '_a']) ok(!ESPR[id + q], '⑦ ' + id + ' 옛 그림틀 ' + q);
    }
    ok(Object.keys(STAGES).every(i => bigBoss(STAGES[i].boss)), '⑦ 막 보스 열다섯이 모두 새 그림');
    ok(lvOf('jegang')[0] === 'sack' && lvOf('chokeum')[0] === 'sleep', '⑦ 제강은 빈 자루, 촉음은 잠든 몸 ' + [lvOf('jegang')[0], lvOf('chokeum')[0]]);
    {
      meta.set.gore = 'max';
      const rec = (id, pn) => ({kind: id, spr: id, boss: true, pn, sc: 1});
      ok(IDS.every(id => [0, 1, 2].every(pn => !tnKind(rec(id, pn)))), '⑦ 진하게: 부서지지 않음 ' + IDS.filter(id => [0, 1, 2].some(pn => tnKind(rec(id, pn)))));
      meta.set.gore = 'on';
      for (const id of ['chokeum']) for (const pn of [0, 1, 2]) ok(lvSrc(rec(id, pn)) === bossPic(id, pn, 0), '⑦ ' + id + (pn + 1) + ' 쓰러질 때의 모습');
    }
  }
}
console.log(fails.length ? 'FAIL | ' + fails.slice(0, 18).join(' | ') + (fails.length > 18 ? ' | … ' + fails.length + '개' : '') : 'PASS boss_art_c');
if (fails.length) process.exitCode = 1;
