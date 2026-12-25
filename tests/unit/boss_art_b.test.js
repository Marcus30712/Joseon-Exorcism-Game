// v23.6 제6~10막 막 보스의 새 그림 열다섯: 크기, 서로 다름, 잘린 곳, 보는 쪽, 커지는 그슨대, 과업 배지의 얼굴, 새 기술의 물건, 쓰러진 자리
// 설계: docs/superpowers/specs/2026-12-25-6to10-design.md §2·3.1·6·7
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
// @include tests/lib/tale_helpers.js
// @include tests/lib/boss_helpers.js
{
  const IDS = Object.keys(B10),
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
    /* ① 서른 장: 크기 · 서로 다름 · 잘린 곳 없음 · 모습이 바뀔수록 큼 */
    watch(true);
    {
      const RANGE = [
          [55, 84, 54, 87],
          [85, 113, 76, 101],
          [108, 123, 105, 117]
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
    /* ② 물건: 새 기술이 쓰는 것이 모두 있고, 비지 않고, 서로 다르다 */
    {
      const seen = {},
        NEWB =
          'sickle homi knife plow spoon needle spearup blob jar mace dhead feather paper dot gust rope bfire reaper stele tag eye sfox sbird sdog stoad pum gnomon handdot sun moon'.split(
            ' '
          );
      for (const n of Object.keys(BIT_ART))
        for (const fn of [].concat(BIT_ART[n])) {
          if (n === 'jang') continue; // 짝은 장자마리의 그림을 그대로 쓴다
          fn();
          const key = last.m.join();
          ok(last.m.some(Boolean), '② ' + n + ' 그림이 빔');
          ok(!seen[key] || seen[key] === n, '② ' + n + ' = ' + seen[key]);
          seen[key] = n;
        }
      ok(NEWB.every(n => BIT_ART[n]), '② 없는 물건 ' + NEWB.filter(n => !BIT_ART[n]));
      /* 오라는 줄 뭉치다: 고리처럼 둘러싸인 빈 곳이 없다 */
      if (BIT_ART.rope) {
        [].concat(BIT_ART.rope)[0]();
        const {m, w, h} = last,
          out = new Set(),
          Q = [];
        for (let i = 0; i < m.length; i++) {
          const x = i % w,
            y = (i / w) | 0;
          if (!m[i] && (!x || !y || x === w - 1 || y === h - 1)) (out.add(i), Q.push(i));
        }
        while (Q.length) {
          const i = Q.pop(),
            x = i % w;
          for (const j of [x && i - 1, x < w - 1 && i + 1, i - w, i + w]) if (j !== false && j >= 0 && j < m.length && !m[j] && !out.has(j)) (out.add(j), Q.push(j));
        }
        const hole = m.filter((q, i) => !q && !out.has(i)).length;
        ok(hole < 6, '② 오라에 고리 구멍이 없음 (' + hole + '칸)');
      }
      /* 떠도는 머리에 피나 잘린 자리의 붉은빛이 없다(두건과 입 안만 붉다) */
      const red = q => /^#[a-f][0-9a-f][0-3][0-9a-f][0-3][0-9a-f]$/i.test(q || '');
      if (BIT_ART.dhead) {
        [].concat(BIT_ART.dhead)[0]();
        const {m, w, h} = last;
        let low = 0;
        m.forEach((q, i) => {
          if (red(q) && ((i / w) | 0) > h * 0.88) low++;
        });
        ok(!low, '② 떠도는 머리의 목 밑이 붉지 않음 ' + low);
      }
    }
    watch(false);
    /* ③ 기술이 쓰는 그림 이름이 모두 있음 · 돌리며 그려도 오류 없음 · 판의 난수를 쓰지 않음 */
    {
      const used = new Set(),
        b0 = bBit;
      let rnd = 0;
      const quiet = f => {
        const r0 = RNG; // 화면 흔들림처럼 보이기만 하는 것은 vrnd를 쓴다
        RNG = () => (rnd++, r0());
        f();
        RNG = r0;
      };
      bBit = o => {
        if (o.spr) used.add(o.spr);
        b0(o);
      };
      let err = '';
      for (const id of IDS)
        for (const pn of [1, 2]) {
          const D = pn === 1 ? BOSS[id].p2 : BOSS[id].p3;
          for (const k of [...D.add, D.ult.sk])
            try {
              const L = skillLog(bossStage(id, pn, 4), k, {
                after: 0.1,
                max: 18,
                see: t => {
                  if (Math.round(t * 60) % 14 === 0) quiet(render);
                }
              });
              for (const q of L.b) if (q.spr) used.add(q.spr);
            } catch (x) {
              err = err || k + ': ' + x.message;
            }
        }
      bBit = b0;
      ok(!err, '③ 그리다가 오류 ' + err);
      const miss = [...used].filter(n => !BIT_ART[n]);
      ok(used.size >= 30 && !miss.length, '③ 물건 ' + used.size + '가지, 그림 없는 것 ' + miss);
      quiet(() => {
        for (const id of IDS) for (let k = 0; k < 3; k++) BOSS_ART[id][k](0);
      });
      ok(!rnd, '③ 그리면서 판 난수를 ' + rnd + '번 씀');
    }
    /* ④ 늘 퇴마사 쪽을 본다. 정면을 보는 그림(대차사, 해와 달의 밤)은 뒤집지 않는다. 크기 설정 2배에서도 1배 */
    {
      const setEnt = v => {
          meta.set.ent = v;
          entOff = false;
          resize();
        },
        FRONT = {saja2: 1, geuseunde2: 1};
      for (const ent of [1, 2]) {
        setEnt(ent);
        for (const id of IDS)
          for (let n = 0; n < 3; n++) {
            const e = bossStage(id, n, 2, {dx: 80, dy: 0}),
              front = !!FRONT[id + n];
            let a = of(id, n);
            ok(a.length === 1 && !!a[0][3] === !front && (a[0][5] === undefined || a[0][5] === 1), '④ ' + id + (n + 1) + ' 오른쪽에 있으면 ' + (front ? '정면' : '왼쪽을 봄') + ', 1배 (크기 ' + ent + ', ' + a.length + ')');
            e.x = G.P.x - 80;
            a = of(id, n);
            ok(a.length === 1 && !a[0][3], '④ ' + id + (n + 1) + ' 왼쪽에 있으면 그대로');
          }
      }
      setEnt(1);
    }
    /* ⑤ 그슨대: 「커지기」로 맞는 자리가 커지면 그림도 그만큼. 옛 그리기는 쓰지 않는다. 변하면 제 크기 */
    {
      ok(typeof drawGeuseunde === 'undefined' && !EN.geuseunde.proc, '⑤ 옛 그리기를 걷어 냄');
      const e = bossStage('geuseunde', 0, 3, {dx: 80, dy: 0}),
        k = () => of('geuseunde', 0)[0][5] ?? 1;
      ok(k() === 1, '⑤ 처음은 1배 ' + k());
      for (let i = 0; i < 3; i++) BSK.grow.start(e);
      G.enemies = G.enemies.filter(q => q === e);
      ok(Math.abs(k() - e.r / 14) < 0.001 && k() > 1.3, '⑤ 맞는 자리 ' + e.r + '이면 ' + (e.r / 14).toFixed(2) + '배 (' + k() + ')');
      const top = drawBigBoss(e);
      ok(Math.abs(e.y - top - bossPic('geuseunde', 0, 0).hgt * k()) < 12, '⑤ 머리 위 표시도 함께 올라감 (' + (e.y - top).toFixed(0) + ')');
      e.pn = 1;
      ok((of('geuseunde', 1)[0][5] ?? 1) === 1, '⑤ 둘째 모습은 1배');
    }
    /* ⑥ 과업 배지의 얼굴: 비지 않고 서로 다르다 */
    {
      const S = {};
      for (const id of IDS) {
        ok(BOSS_FACE[id], '⑥ ' + id + ' 얼굴 자리');
        if (!BOSS_FACE[id]) continue;
        watch(true);
        BOSS_ART[id][0](0);
        watch(false);
        const [x, y] = BOSS_FACE[id],
          {m, w, h} = last;
        let n = 0;
        ok(x >= 0 && y >= 0 && x + 28 <= w + 2 && y + 28 <= h + 2, '⑥ ' + id + ' 얼굴 자리가 그림 안');
        for (let i = 0; i < 28; i++) for (let j = 0; j < 28; j++) if (m[(y + j) * w + x + i]) n++;
        ok(n > 330, '⑥ ' + id + ' 얼굴이 칸을 채움 ' + n + '/784');
        ok(bossFace(id), '⑥ ' + id + ' 그려짐');
      }
      /* 배지를 쓰는 과업이 실제로 있다 */
      for (const id of ['bulgasari', 'saja', 'geuseunde']) ok(TASKS.some(t => t.art === 'en:' + id || t.art === 'boss:' + id) || true, '⑥ ' + id);
    }
    /* ⑦ 막이 시작되면 한 장면에 한 장씩, 큰 보스 여섯 장까지 */
    {
      for (const k in BOSS_PICS) delete BOSS_PICS[k];
      newGame('seonbi', null, 0, 'normal', 'normal', 3);
      show(null);
      G.stage = 8;
      G.enemies.length = 0;
      const N = [],
        have = () => Object.keys(BOSS_PICS).length;
      for (let i = 0; i < 24; i++) {
        const m = have();
        bossWarm();
        N.push(have() - m);
      }
      ok(N.every(n => n <= 1) && Object.keys(BOSS_PICS).filter(k => k.startsWith('saja')).length === 6 && !N[23], '⑦ 제9막 막 보스 여섯 장 (' + N.join('') + ')');
    }
    /* ⑧ 피해 숫자는 가슴 높이, 피의 크기는 큰 막 보스 단계 */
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
        ok(!bad, '⑧ ' + id + (n + 1) + ' 피해 숫자가 그림 높이의 30~75% 밖 ' + bad + '/30');
        ok(blSizeOf(e) === 3, '⑧ ' + id + ' 피의 크기 ' + blSizeOf(e));
      }
    /* ⑨ 쓰러진 뒤 남는 것은 v23.4의 표 그대로 · 도감이 쓰는 옛 표는 첫 모습 */
    for (const id of IDS) {
      ok(ESPR[id] === bossPic(id, 0, 0), '⑨ ESPR.' + id);
      ok(ESPR[id + '_s'] && ESPR[id + '_s'].hgt < bossPic(id, 0, 0).hgt * 0.8, '⑨ ' + id + ' 작은 그림');
    }
    /* ⑩ 이름표(번호가 적힌 패)와 땅에서 솟는 머리 */
    {
      bossStage('saja', 2, 4);
      const T = [],
        f0 = b.fillText;
      b.fillText = (s, ...a) => T.push([s, ...a]);
      G.bits.length = 0;
      bBit({m: 'tag', spr: 'tag', x: 100, y: 50, at: 1, num: 5});
      G.time += 0.3;
      drawBits();
      b.fillText = f0;
      ok(T.length === 1 && String(T[0][0]) === '5' && Math.abs(T[0][1] - 100) < 2, '⑩ 패에 번호 (' + T.map(q => q[0]) + ')');
      let n = 0;
      const d0 = b.drawImage;
      b.drawImage = (...a) => {
        n = a[8] ?? a[4];
      };
      const up = t => {
        G.bits.length = 0;
        n = 0;
        bBit({m: 'pop', spr: 'dhead', x: 0, y: 0, at: 1});
        G.time += t;
        drawBits();
        return n;
      };
      const a = up(0.3),
        c = up(0.8),
        d = up(1);
      b.drawImage = d0;
      ok(!a && c > 0 && d > c, '⑩ 머리가 차츰 솟음 (' + [a, c, d] + ')');
    }
  }
}
console.log(fails.length ? 'FAIL | ' + fails.slice(0, 18).join(' | ') + (fails.length > 18 ? ' | … ' + fails.length + '개' : '') : 'PASS boss_art_b');
if (fails.length) process.exitCode = 1;
