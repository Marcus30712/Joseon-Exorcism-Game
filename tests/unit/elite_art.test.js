// v23.5 제1~5막 엘리트 열의 새 그림: 크기, 세 장면, 행동 장면이 나오는 때, 보는 쪽, 체력 막대, 쓰러진 모습. 규칙은 그대로
// 설계: docs/superpowers/specs/2026-12-25-mids-and-elites-design.md §5.1·5.5·5.6
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
// @include tests/lib/tale_helpers.js
{
  const IDS = [
      'geolgwi',
      'gaekgwi',
      'samjokgu',
      'juktong',
      'heukho',
      'beomnam',
      'tanju',
      'gomnaru',
      'palcheok',
      'gildal'
    ],
    has = typeof newElite === 'function';
  ok(has && IDS.every(newElite), '새 엘리트 그림 없음');
  if (has) {
    const fresh = (id, o = {}) => {
        newGame('seonbi', null, 0, 'normal', 'normal', 7);
        show(null);
        G.queue.length = 0;
        G.stage = EN[id].st - 1;
        G.st = 30;
        G.enemies.length = 0;
        G.weapons.length = 0;
        god();
        const e = spawnEnemy(id, G.P.x + (o.dx === undefined ? 60 : o.dx), G.P.y + (o.dy || 0));
        e.elite = true;
        e.hp = e.maxHp = 1e6;
        e.et = 2;
        return e;
      },
      quiet = () => {
        G.queue.length = 0;
        G.spawnT = G.eliteT = G.potT = 1e9;
        G.anom = G.trace = G.shrine = G.dk = null;
        G.skyAt = G.tmAt = undefined;
        G.P.hp = G.P.maxHp;
        G.P.iframe = 1e9;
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
      of = id => draws(render).filter(a => [0, 1, 2].some(k => a[0] === elitePic(id, k)));
    /* ① 칠한 크기 · 세 장면이 서로 다름 · 잘린 곳 없음 */
    {
      const all = {},
        pc = pxCanvas;
      let last = null;
      pxCanvas = (m, w, h) => {
        last = {m, w, h};
        return pc(m, w, h);
      };
      for (const id of IDS)
        for (const f of [0, 1, 2]) {
          ELITE_ART[id](f);
          const {m, w, h} = last,
            X = [],
            Y = [],
            [a, c, d, g] = id === 'palcheok' ? [31, 35, 56, 60] : [28, 45, 28, 41];
          m.forEach((q, i) => {
            if (q) {
              X.push(i % w);
              Y.push((i / w) | 0);
            }
          });
          const sw = Math.max(...X) - Math.min(...X) + 1,
            sh = Math.max(...Y) - Math.min(...Y) + 1;
          ok(sw >= a && sw <= c && sh >= d && sh <= g, `① ${id} ${f} 칠한 크기 ${sw}×${sh} (설계 ${a}~${c}×${d}~${g})`);
          const edge = [];
          for (let x = 0; x < w; x++) edge.push(m[x], m[(h - 1) * w + x]);
          for (let y = 0; y < h; y++) edge.push(m[y * w], m[y * w + w - 1]);
          const line = [...new Set(edge.filter(Boolean))];
          ok(line.length <= 1, `① ${id} ${f} 가장자리에서 잘림 (${line})`);
          const key = m.join();
          ok(!all[key], `① ${id} ${f} = ${all[key]} 같은 그림`);
          all[key] = id + f;
        }
      // 새끼를 잃은 암곰의 등에는 새끼가 없다. 쓰러진 여우에게는 푸른 불이 없고 관모는 하나뿐이다
      const has = (id, f, col) => {
        ELITE_ART[id](f);
        return last.m.some(q => q === col);
      };
      ok(
        has('gomnaru', 0, '#8a6242') && has('gomnaru', 1, '#8a6242') && !has('gomnaru', 2, '#8a6242'),
        '① 곰나루 암곰의 행동 장면에 새끼가 있음'
      );
      ok(
        has('gildal', 2, '#7cc8ff') &&
          !has('gildal', 3, '#7cc8ff') &&
          has('gildal', 3, '#16141e') &&
          has('gildal', 3, '#8a3a1c'),
        '① 쓰러진 길달: 불 없는 여우와 관모'
      );
      pxCanvas = pc;
    }
    /* ② 켤 때는 만들지 않는다 · 걷는 두 장면은 0.25초마다 */
    {
      const e = fresh('gaekgwi');
      e.eact = null;
      G.time = 0.1;
      const a = eliteFrame(e);
      G.time = 0.35;
      const c = eliteFrame(e);
      G.time = 0.6;
      ok(a !== c && a === eliteFrame(e) && [a, c].sort().join() === '0,1', '② 걷기 0.25초마다 ' + [a, c]);
    }
    /* ③ 행동 장면: 제 행동이 있는 다섯은 그 행동 동안 */
    {
      const go = {
        gaekgwi: q => (q.cd = 0),
        juktong: q => (q.sT = 0),
        gildal: q => (q.bT = 0),
        beomnam: q => (q.pT = 0)
      };
      for (const id in go) {
        const e = fresh(id, {dx: 40});
        go[id](e);
        let on = 0,
          bad = 0;
        for (let i = 0; i < 60 * 5; i++) {
          quiet();
          if (id === 'gaekgwi') G.P.iframe = 0; // 무적이면 들러붙지 않는다
          update(1 / 60);
          if (modal) show(null);
          const f = eliteFrame(e);
          if (e.eact) {
            on++;
            if (f !== 2) bad++;
          } else if (f === 2) bad++;
        }
        ok(on > 5 && !bad, '③ ' + id + ' 행동하는 동안에만 행동 장면 (' + on + '장면, 어긋남 ' + bad + ')');
      }
      const e = fresh('gomnaru');
      e.eact = 'rage';
      ok(eliteFrame(e) === 2, '③ 곰나루 암곰은 성난 동안');
    }
    /* ④ 탄만 뿌리는 다섯은 뿌리기 0.35초 전부터 0.3초 뒤까지 */
    for (const id of ['geolgwi', 'samjokgu', 'heukho', 'tanju', 'palcheok']) {
      const e = fresh(id, {dx: 90});
      let t = 0,
        shot = null;
      const S = [];
      for (let i = 0; i < 60 * 4; i++) {
        quiet();
        const n = G.ebul.length;
        update(1 / 60);
        t += 1 / 60;
        if (modal) show(null);
        if (G.ebul.length > n && shot === null) shot = t;
        S.push([t, eliteFrame(e)]);
      }
      const T = S.filter(q => q[1] === 2 && Math.abs(q[0] - shot) < 1).map(q => q[0] - shot);
      ok(
        shot !== null && Math.abs(Math.min(...T) + 0.35) < 0.04 && Math.abs(Math.max(...T) - 0.3) < 0.04,
        '④ ' + id + ' 탄 앞뒤 (' + Math.min(...T).toFixed(2) + '~' + Math.max(...T).toFixed(2) + ')'
      );
      ok(S.filter(q => q[1] === 2).length < 60 * 1.5, '④ ' + id + ' 나머지는 걷는 장면');
      const q = fresh(id);
      q.elite = false;
      q.et = 0.1;
      ok(eliteFrame(q) !== 2, '④ ' + id + ' 엘리트가 아니면 걷는 장면만');
    }
    /* ⑤ 가는 쪽을 본다 · 1배 · 크기 2배에서도 1배 · 발이 땅에 */
    {
      const setEnt = v => {
        meta.set.ent = v;
        entOff = false;
        resize();
      };
      for (const ent of [1, 2]) {
        setEnt(ent);
        for (const id of IDS) {
          const e = fresh(id);
          e.vx = 5;
          let a = of(id);
          ok(
            a.length === 1 && !a[0][3],
            '⑤ ' + id + ' 오른쪽으로 가면 오른쪽을 봄 (' + a.length + ', 크기 ' + ent + ')'
          );
          ok(a[0] && a[0][5] === 1 && entK(e) * e.sc === 1, '⑤ ' + id + ' 1배 (' + (a[0] && a[0][5]) + ')');
          ok(
            a[0] && a[0][2] - elitePic(id, 0).foot - e.y >= 0 && a[0][2] - elitePic(id, 0).foot - e.y <= 5,
            '⑤ ' + id + ' 발이 땅에 (' + (a[0] && (a[0][2] - e.y).toFixed(1)) + ')'
          );
          e.vx = -5;
          a = of(id);
          ok(a.length === 1 && a[0][3], '⑤ ' + id + ' 왼쪽으로 가면 왼쪽을 봄');
        }
      }
      setEnt(1);
    }
    /* ⑥ 체력 막대는 발밑 6칸, 너비 22. 옛 그림의 엘리트는 2칸, 16 그대로 */
    {
      const bars = id => {
        const e = fresh(id),
          L = [],
          f0 = b.fillRect;
        b.fillRect = (...a) => {
          if (b.fillStyle === '#e0b048' || b.fillStyle === '#000') L.push([...a, b.fillStyle]);
          return f0.call(b, ...a);
        };
        e.hp = e.maxHp / 2;
        render();
        b.fillRect = f0;
        const k = L.find(q => q[4] === '#000' && q[3] === 2 && Math.abs(q[1] - e.y) < 9),
          y = L.find(q => q[4] === '#e0b048' && q[3] === 2 && Math.abs(q[1] - e.y) < 9);
        return [k && k[2], k && k[1] - R(e.y), y && y[2]];
      };
      for (const id of IDS) ok(bars(id).join() === '22,6,11', '⑥ ' + id + ' 체력 막대 ' + bars(id));
      ok(
        bars('daein').join() === (newElite('daein') ? '22,6,11' : '16,2,8'),
        '⑥ 옛 그림의 엘리트는 그대로 ' + bars('daein')
      );
    }
    /* ⑦ 얼림과 표적 표시가 새 그림의 꼭대기에 맞음 */
    {
      const e = fresh('palcheok'),
        L = [],
        s0 = drawFoeSigns;
      drawFoeSigns = (q, top) => {
        L.push([q, top]);
        return s0(q, top);
      };
      render();
      drawFoeSigns = s0;
      const top = e.y - elitePic('palcheok', 0).hgt;
      ok(
        L.length === 1 && L[0][1] >= top && L[0][1] <= top + 8,
        '⑦ 꼭대기 ' + (L[0] && L[0][1] - e.y).toFixed(0) + ' / 그림 ' + -elitePic('palcheok', 0).hgt
      );
    }
    /* ⑧ 쓰러지면 새 그림으로 눕는다. 길달은 여우. 키다리귀는 갓과 도포. 중간 보스는 쓰러질 때의 모습 */
    {
      const rec = (id, o = {}) => ({kind: id, spr: id, boss: false, pn: 0, sc: 1, ...o});
      for (const id of ['samjokgu', 'heukho', 'tanju']) ok(lvSrc(rec(id)) === elitePic(id, 0), '⑧ ' + id);
      ok(lvSrc(rec('gomnaru')) === elitePic('gomnaru', 2), '⑧ 곰나루 암곰은 새끼가 없는 장면으로');
      ok(lvSrc(rec('gildal')) === elitePic('gildal', 3) && !LV_PLUS.gildal, '⑧ 길달은 불 없는 여우로, 관모는 하나');
      ok(
        lvOf('palcheok')[0] === 'robe' && lvOf('palcheok')[2] !== lvOf('saja')[2], // v23.11 몽달귀는 이제 갓을 남기지 않는다
        '⑧ 키다리귀는 갓과 도포 (' + lvOf('palcheok') + ')'
      );
      for (const id of ['jangsan', 'geumdwaeji', 'geodaeha'])
        for (const pn of [0, 1]) ok(lvSrc(rec(id, {boss: true, pn})) === bossPic(id, pn, 0), '⑧ ' + id + (pn + 1));
      ok(lvScale(rec('heukho')) === 1 && lvScale(rec('jangsan', {boss: true})) === 1, '⑧ 1배로');
      // 진짜로 쓰러뜨려서
      for (const id of ['heukho', 'gomnaru']) {
        const e = fresh(id);
        e.vx = -3;
        kill(e);
        const q = G.fallen.find(z => z.e.kind === id);
        ok(
          q && q.flip === true && lvScale(q.e) === 1,
          '⑧ ' + id + ' 쓰러진 자리에 남음, 보던 쪽 (' + (q && q.flip) + ')'
        );
      }
      meta.set.gore = 'max';
      for (const id of ['samjokgu', 'heukho', 'tanju']) ok(tnKind(rec(id)) === 'flesh', '⑧ 진하게: ' + id + ' 부서짐');
      ok(!tnKind(rec('gomnaru')) && !tnKind(rec('gildal')), '⑧ 진하게에서도 곰나루 암곰과 길달은 부서지지 않음');
      meta.set.gore = 'on';
    }
    /* ⑨ 그림이 있든 없든 같은 판 */
    {
      const META0 = JSON.stringify(meta);
      const play = () => {
        meta = JSON.parse(META0);
        meta.set.story = false;
        const pn = performance.now;
        let wall = 0;
        performance.now = () => (wall += 0.4);
        const out = [];
        try {
          for (const st of [0, 1, 2, 3, 4]) {
            newGame('jangsu', null, 0, 'normal', 'normal', 900 + st);
            show(null);
            G.stage = st;
            G.midDone = true;
            for (const id of [STAGES[st].elite, STAGES[st].elite2]) {
              const e = spawnEnemy(id, G.P.x + 50, G.P.y + 30);
              e.elite = true;
              e.hp = e.maxHp *= 10;
              e.et = 2;
            }
            for (let i = 0; i < 60 * 25; i++) {
              G.queue.length = 0;
              if (modal) show(null);
              G.P.hp = G.P.maxHp;
              joy = {id: 1, active: true, ox: 0, oy: 0, x: Math.cos(i / 50) * 40, y: Math.sin(i / 50) * 40};
              update(1 / 60);
              if (i % 3 === 0) render();
            }
            joy = null;
            out.push(
              [
                G.kills,
                G.P.x.toFixed(4),
                G.P.y.toFixed(4),
                G.enemies.map(e => e.kind + e.x.toFixed(2) + e.hp.toFixed(1)).join(),
                G.ebul.length,
                rand().toFixed(6)
              ].join('/')
            );
          }
        } finally {
          performance.now = pn;
        }
        return out.join('|');
      };
      const a = play(),
        keep = {...ELITE_ART};
      for (const id in ELITE_ART) delete ELITE_ART[id];
      ok(!newElite('heukho'), '⑨ 준비');
      const c = play();
      Object.assign(ELITE_ART, keep);
      ok(a === c && a.length > 500, '⑨ 새 그림이 판을 바꿈');
    }
  }
}
console.log(
  fails.length
    ? 'FAIL | ' + fails.slice(0, 16).join(' | ') + (fails.length > 16 ? ' | … ' + fails.length + '개' : '')
    : 'PASS elite_art'
);
if (fails.length) process.exitCode = 1;
