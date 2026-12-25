// v23.5 중간 보스 다섯의 두 모습: 크기, 서로 다름, 미리 만들기, 보는 쪽, 굴과 명주실, 짚 인형, 체 구멍의 숫자
// 설계: docs/superpowers/specs/2026-12-25-mids-and-elites-design.md §5.1·5.3·5.7
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
// @include tests/lib/tale_helpers.js
// @include tests/lib/boss_helpers.js
{
  const IDS = Object.keys(MIDS),
    none = IDS.filter(id => !bigBoss(id));
  ok(!none.length, '새 그림 없음: ' + none);
  if (!none.length) {
    const start = st => {
        newGame('seonbi', null, 0, 'normal', 'normal', 3);
        show(null);
        G.stage = st;
        G.enemies.length = 0;
      },
      draws = f => {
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
    /* ① 칠한 크기 · 스무 장이 서로 다름 · 잘린 곳 없음 */
    {
      const RANGE = [
          [42, 61, 40, 56],
          [52, 69, 50, 67]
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
        for (let n = 0; n < 2; n++)
          for (let f = 0; f < 2; f++) {
            BOSS_ART[id][n](f);
            const {m, w, h} = last,
              [a, c, d, g] = RANGE[n],
              k = id + (n + 1) + '-' + (f + 1),
              X = [],
              Y = [];
            m.forEach((q, i) => {
              if (q) {
                X.push(i % w);
                Y.push((i / w) | 0);
              }
            });
            const sw = Math.max(...X) - Math.min(...X) + 1,
              sh = Math.max(...Y) - Math.min(...Y) + 1;
            ok(sw >= a && sw <= c && sh >= d && sh <= g, `① ${k} 칠한 크기 ${sw}×${sh} (설계 ${a}~${c}×${d}~${g})`);
            const edge = [];
            for (let x = 0; x < w; x++) edge.push(m[x], m[(h - 1) * w + x]);
            for (let y = 0; y < h; y++) edge.push(m[y * w], m[y * w + w - 1]);
            const line = [...new Set(edge.filter(Boolean))];
            ok(line.length <= 1, `① ${k} 가장자리에서 잘림 (${line})`);
            const key = m.join();
            ok(!all[key], `① ${k} = ${all[key]} 같은 그림`);
            all[key] = k;
          }
      }
      /* 기술이 쓰는 물건 아홉 가지 */
      const seen = {};
      for (const n of ['mask0', 'mask1', 'mask2', 'bubble', 'bristle', 'goldspike', 'mound', 'curse', 'dollS']) {
        ok(BIT_ART[n], '① 물건 ' + n + ' 없음');
        for (const fn of [].concat(BIT_ART[n] || [])) {
          fn();
          const key = last.m.join();
          ok(last.m.some(Boolean) && !seen[key], '① ' + n + ' 그림이 비었거나 ' + seen[key] + '와 같음');
          seen[key] = n;
        }
      }
      pxCanvas = pc;
    }
    /* ② 막이 시작되면 한 장면에 한 장씩: 중간 보스 넷이 막 보스 여섯보다 먼저 */
    {
      for (const k in BOSS_PICS) delete BOSS_PICS[k];
      if (typeof ELITE_PICS !== 'undefined') for (const k in ELITE_PICS) delete ELITE_PICS[k];
      start(0);
      const have = () =>
          Object.keys(BOSS_PICS).length + (typeof ELITE_PICS === 'undefined' ? 0 : Object.keys(ELITE_PICS).length),
        N = [],
        at = {};
      for (let i = 0; i < 20; i++) {
        const m = have();
        bossWarm();
        N.push(have() - m);
        for (const id of ['yagwang', 'dokchief'])
          if (at[id] === undefined && Object.keys(BOSS_PICS).some(k => k.startsWith(id))) at[id] = i;
      }
      ok(
        N.every(n => n <= 1) && N[19] === 0,
        '② 한 장면에 한 장까지 (' + N + ')'
      );
      const cnt = id => Object.keys(BOSS_PICS).filter(k => k.startsWith(id)).length;
      ok(cnt('yagwang') === 4 && cnt('dokchief') === 6 && at.yagwang < at.dokchief, '② 중간 보스 4 → 막 보스 6 (' + [cnt('yagwang'), cnt('dokchief'), at.yagwang, at.dokchief] + ')');
      // 막 보스가 나온 뒤에는 그 보스의 것만
      start(1);
      spawnBoss('gumiho', false);
      for (let i = 0; i < 20; i++) bossWarm();
      ok(cnt('gumiho') === 6 && !cnt('jangsan'), '② 막 보스가 나와 있으면 그 보스만 (' + cnt('gumiho') + ', ' + cnt('jangsan') + ')');
    }
    /* ③ 보는 쪽 · 1배 · 크기 2배에서도 1배 · 변신 중 모습 */
    {
      const setEnt = v => {
        meta.set.ent = v;
        entOff = false;
        resize();
      };
      for (const ent of [1, 2]) {
        setEnt(ent);
        for (const id of IDS)
          for (let n = 0; n < 2; n++) {
            const e = midStage(id, n, 2, {dx: 80, dy: 0});
            let a = of(id, n);
            ok(a.length === 1 && a[0][3] === true && (a[0][5] === undefined || a[0][5] === 1), '③ ' + id + (n + 1) + ': 오른쪽에 있으면 왼쪽을 봄, 1배 (크기 ' + ent + ', ' + a.length + ')');
            ok(entK(e) === 1, '③ ' + id + ' entK 1');
            e.x = G.P.x - 80;
            a = of(id, n);
            ok(a.length === 1 && !a[0][3], '③ ' + id + (n + 1) + ': 왼쪽에 있으면 오른쪽을 봄');
          }
      }
      setEnt(1);
      const e = midStage('jangsan', 0, 2, {dx: 80, dy: 0});
      G.P.iframe = 1e9;
      e.hp = e.maxHp * 0.49;
      bossStep(e);
      ok(G.morph && of('jangsan', 0).length === 1, '③ 변신 앞쪽은 앞 모습');
      while (G.morph && G.morph.t > MORPH_MID * 0.4) bossStep(e);
      bossStep(e);
      ok(G.morph && of('jangsan', 1).length === 1, '③ 40% 남으면 새 모습');
    }
    /* ④ 피해 숫자는 그림 높이의 30~75% · 피의 크기는 중간 보스 단계 그대로 */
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
        ok(!bad, '④ ' + id + (n + 1) + ' 피해 숫자가 그림 높이의 30~75% 밖 ' + bad + '/30');
        ok(blSizeOf(e) === 2, '④ ' + id + ' 피의 크기 ' + blSizeOf(e));
      }
    ok(blSizeOf({boss: true, kind: 'gumiho'}) === 3, '④ 큰 막 보스의 피는 그대로');
    /* 화면에 그려진 물건 그림의 이름과 자리 */
    const blits = f => {
      const L = [],
        b0 = blitPic;
      blitPic = (s, ...a) => {
        L.push([Object.keys(BIT_PICS).find(k => BIT_PICS[k] === s), ...a]);
        return b0(s, ...a);
      };
      f();
      blitPic = b0;
      return L;
    };
    const rects = f => {
      const L = [],
        r0 = b.rect,
        f0 = b.fillRect;
      b.rect = function (...a) {
        L.push([...a, b.fillStyle]);
        return r0.call(b, ...a);
      };
      b.fillRect = function (...a) {
        L.push([...a, b.fillStyle]);
        return f0.call(b, ...a);
      };
      f();
      b.rect = r0;
      b.fillRect = f0;
      return L;
    };
    /* ⑤ 땅속이면 몸 대신 봉긋한 흙과 명주실. 실의 끝이 흙에 닿는다 */
    for (const vf of ['on', 'off']) {
      meta.set.vfx = vf;
      const e = midStage('geumdwaeji', 1, 4, {dx: 150, dy: 40});
      e.act = 'goldBurrow';
      BSK.goldBurrow.start(e);
      for (let i = 0; i < 60; i++) {
        G.P.iframe = 1e9;
        bossStep(e);
      }
      ok(e.hidden, '⑤ 준비');
      for (const k of [0, 1]) bitPic('mound', k);
      const B = blits(render).filter(q => q[0].startsWith('mound'));
      ok(B.length === 1 && !of('geumdwaeji', 1).length, '⑤ 몸 대신 흙 (' + B.length + ', 분위기 ' + vf + ')');
      const S = rects(() => drawBurrow()).filter(q => q[2] === 1 && q[3] === 1);
      ok(S.length > 25, '⑤ 명주실 ' + S.length + '칸');
      const d = (x, y) => Math.min(...S.map(q => Math.hypot(q[0] - x, q[1] - y)));
      ok(d(e.x, e.y) < 4 && d(e.silk[0][0], e.silk[0][1]) < 4, '⑤ 실이 들어간 자리에서 흙까지 이어짐');
      e.hidden = false;
      ok(!rects(() => drawBurrow()).length, '⑤ 드러나면 실이 없음');
    }
    meta.set.vfx = 'on';
    /* ⑥ 인형이 서 있으면 인형과 붉은 실. 맞으면 깜빡임. 없으면 안 그림 */
    for (const vf of ['on', 'off']) {
      meta.set.vfx = vf;
      const e = midStage('yeommae', 1, 4, {dx: 120, dy: -40});
      ok(!rects(() => drawDoll()).length, '⑥ 인형이 없으면 안 그림');
      e.act = 'dollHex';
      BSK.dollHex.start(e);
      for (const k of [0, 1]) bitPic('dollS', k);
      const B = blits(render).filter(q => q[0].startsWith('dollS'));
      ok(B.length === 1, '⑥ 인형 (' + B.length + ', 분위기 ' + vf + ')');
      const S = rects(() => drawDoll()).filter(q => q[2] === 1 && q[3] === 1),
        xs = S.map(q => q[0]);
      ok(S.length >= 10 && Math.min(...xs) <= Math.min(G.P.x, G.doll.x) + 9 && Math.max(...xs) >= Math.max(G.P.x, G.doll.x) - 9, '⑥ 나와 인형을 잇는 실 ' + S.length + '칸');
    }
    meta.set.vfx = 'on';
    /* ⑦ 체 구멍의 숫자: 스물이 모두, 퇴마사가 선 구멍만 옅게. 분위기 끔·절약 모드·「내 기술 효과 진하기」 40%에서도 */
    for (const [tag, set] of [
      ['보통', () => {}],
      ['분위기 끔', () => (meta.set.vfx = 'off')],
      ['절약', () => ((meta.set.perf = 'low'), applyPerf())],
      ['진하기 40%', () => (meta.set.fxA = 0.4)]
    ]) {
      set();
      const e = midStage('yagwang', 1, 4, {dx: 150, dy: -60});
      e.act = 'sieveCount';
      BSK.sieveCount.start(e);
      for (let i = 0; i < 20; i++) {
        G.P.iframe = 1e9;
        bossStep(e);
      }
      ok(G.warns.length === 20, '⑦ 준비 ' + G.warns.length);
      const w0 = G.warns[12];
      G.P.x = w0.x;
      G.P.y = w0.y;
      const L = [],
        n0 = holeNum;
      holeNum = (...a) => {
        L.push([a[0], b.globalAlpha]);
        return n0(...a);
      };
      render();
      holeNum = n0;
      const got = [...new Set(L.map(q => q[0]))].sort((x, y) => x - y);
      ok(got.join() === [...Array(20)].map((_, i) => i + 1).join() && L.length === 20, '⑦ ' + tag + ': 숫자 ' + got.length + '가지 ' + L.length + '번');
      const under = L.filter(q => q[1] < 0.6);
      ok(under.length === 1 && under[0][0] === w0.num, '⑦ ' + tag + ': 선 구멍만 옅음 (' + under + ')');
      meta.set.vfx = 'on';
      meta.set.fxA = 1;
      meta.set.perf = 'auto';
      applyPerf();
    }
    {
      // 숫자는 도트 숫자 하나하나가 다르다
      const D = {};
      for (let n = 0; n < 10; n++) {
        const k = rects(() => holeNum(n, 100, 100, '#fff')).join('|');
        ok(k && !D[k], '⑦ 숫자 ' + n + ' 그림');
        D[k] = 1;
      }
      ok(rects(() => holeNum(17, 100, 100, '#fff')).length > rects(() => holeNum(7, 100, 100, '#fff')).length, '⑦ 두 자리 숫자');
    }
    /* ⑧ 부르는 말은 말풍선으로 탈 위에 */
    {
      const e = midStage('jangsan', 1, 4, {dx: 150, dy: -60});
      e.act = 'voiceCall';
      BSK.voiceCall.start(e);
      for (let i = 0; i < 40; i++) {
        G.P.iframe = 1e9;
        bossStep(e);
      }
      render();
      const q = BUBQ.filter(z => BOSS.jangsan.m2.calls.includes(z.txt));
      ok(q.length === 3 && new Set(q.map(z => z.txt)).size === 3, '⑧ 말풍선 셋 (' + q.map(z => z.txt) + ')');
      ok(
        q.every(z => G.warns.some(w => Math.abs(w.x - RCX - z.x) < 2 && z.y < w.y - RCY)),
        '⑧ 부르는 곳 위에'
      );
    }
    /* ⑨ 그리면서 판의 난수를 쓰지 않음 */
    {
      let n = 0;
      const r0 = RNG,
        m0 = Math.random;
      for (const id of IDS) {
        const e = midStage(id, 1, 5);
        e.act = MIDS[id][1];
        BSK[e.act].start(e);
        for (let i = 0; i < 70; i++) {
          G.P.iframe = 1e9;
          bossStep(e);
        }
        RNG = () => {
          n++;
          return r0();
        };
        Math.random = () => {
          n++;
          return m0();
        };
        for (let k = 0; k < 2; k++) BOSS_ART[id][k](0);
        for (let i = 0; i < 4; i++) render();
        RNG = r0;
        Math.random = m0;
      }
      ok(!n, '⑨ 그리면서 판 난수를 ' + n + '번 씀');
    }
    /* ⑩ 분위기 효과를 꺼도 경고의 테는 큰 중간 보스 위에 */
    {
      const vf = meta.set.vfx,
        S = [],
        dw = drawWarn,
        db = drawBigBoss;
      meta.set.vfx = 'off';
      const e = midStage('yeommae', 1, 2);
      warn({x: e.x, y: e.y - 20, r: 17, t: 1, dmg: 1});
      drawWarn = (w, k) => S.push('w' + k);
      drawBigBoss = () => {
        S.push('B');
        return 0;
      };
      render();
      drawWarn = dw;
      drawBigBoss = db;
      meta.set.vfx = vf;
      const s = S.join(' ');
      ok(s === 'w1 B w2', '⑩ 테는 중간 보스 위에 (' + s + ')');
    }
    /* ⑪ 옛 표를 쓰던 곳은 첫 모습을 받는다 · 작은 분신 그림도 있다 */
    for (const id of IDS) {
      ok(ESPR[id] === bossPic(id, 0, 0), '⑪ ESPR.' + id);
      ok(ESPR[id + '_s'] && ESPR[id + '_s'].hgt < bossPic(id, 0, 0).hgt * 0.8, '⑪ ' + id + ' 분신 그림');
    }
    ok(!bigBoss('mabok') || BOSS.mabok.m2, '⑪ 새 그림이 있는 중간 보스는 변신 표도 있음');
  }
}
console.log(fails.length ? 'FAIL | ' + fails.slice(0, 16).join(' | ') + (fails.length > 16 ? ' | … ' + fails.length + '개' : '') : 'PASS mid_art');
if (fails.length) process.exitCode = 1;
