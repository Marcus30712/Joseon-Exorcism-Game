// v23.8 살아 있는 것: 다가가면 날아가는 까마귀와 갈매기, 달아나는 짐승, 오래된 사체의 파리. 보이기만 한다
// 설계: docs/superpowers/specs/2026-12-25-battle-traces-design.md §5.2
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  const start = (st = 0) => {
    G = null;
    newGame('seonbi', null, 0, 'normal');
    G.queue.length = 0;
    show(null);
    G.stage = st;
    G.enemies.length = 0;
    G.time = 50;
    LOW = false;
    meta.set.gore = 'on';
    meta.set.vfx = 'on';
    VFXS.chunks.has = () => true; // 땅은 다 구워져 있다(9에서만 따로 본다)
  };
  if (typeof scLive !== 'function' || typeof scBirdImg !== 'function' || typeof scBeastImg !== 'function')
    fails.push('scLive·scBirdImg·scBeastImg가 없음');
  else {
    let used = 0,
      D = [],
      F = [];
    const di = Object.getOwnPropertyDescriptor(ctxP, 'drawImage'),
      fr = Object.getOwnPropertyDescriptor(ctxP, 'fillRect');
    ctxP.drawImage = (im, x, y) => D.push([im, x, y]);
    ctxP.fillRect = (x, y, w, h) => F.push([ctxP.fillStyle, x, y, w, h]);
    const KINDS = ['dog', 'wolf', 'snow', 'boar', 'rat', 'fox'],
      name = new Map(),
      look = () => {
        /* 그림 → 이름. 그림은 처음 쓸 때 만들어 두고 같은 것을 돌려준다 */
        for (const sea of [false, true])
          for (const f of ['sit', 'peck', 'f0', 'f1', 'f2'])
            for (const v of [false, true]) name.set(scBirdImg(f, sea, v), [sea ? 'gull' : 'crow', f, v]);
        for (const k of KINDS)
          for (const f of ['eat0', 'eat1', 'up', 'run0', 'run1'])
            for (const v of [false, true]) name.set(scBeastImg(k, f, v), [k, f, v]);
      };
    start();
    look();
    ok(name.size === 2 * 5 * 2 + 6 * 5 * 2, '서로 다른 그림 ' + name.size);
    /* (px, py)에 퇴마사를 두고 한 프레임. 화면은 장면 q를 비춘다(없으면 퇴마사). 보이는 것들 */
    const frame1 = (px, py, q) => {
      D = [];
      F = [];
      G.P.x = px;
      G.P.y = py;
      const cx = R((q ? q.x + q.s.w / 2 : px) - W / 2),
        cy = R((q ? q.y + q.s.h / 2 : py) - H / 2);
      /* 새 판(newGame)이 난수를 새로 심으므로, 부르는 동안에만 센다 */
      const r = RNG;
      RNG = () => (used++, r());
      scLive(cx, cy);
      RNG = r;
      return D.filter(q => name.has(q[0])).map(([im, x, y]) => ({
        n: name.get(im),
        x: x + cx,
        y: y + cy,
        w: im.width,
        h: im.height
      }));
    };
    const find = (st, f) => {
      for (let r = 2; r < 40; r++)
        for (let gy = -r; gy <= r; gy++)
          for (let gx = -r; gx <= r; gx++) {
            const q = Math.max(Math.abs(gx), Math.abs(gy)) === r && scAt(st, gx, gy);
            if (q && f(q)) return {q, gx, gy};
          }
      return null;
    };
    const mine = (L, q) =>
      L.filter(v => v.x + v.w > q.x - 12 && v.x < q.x + q.s.w + 12 && v.y + v.h > q.y - 12 && v.y < q.y + q.s.h + 12);
    // 1. 까마귀: 멀면 앉아 있고, 46칸 안이면 날아가 사라지고, 그 막에는 돌아오지 않는다
    for (const st of [0, 7]) {
      start(st);
      const kind = st === 7 ? 'gull' : 'crow',
        a = find(st, q => q.s.crow.length === 1 && !q.fed);
      if (!a) {
        fails.push(st + 1 + '막에 새 하나인 장면이 없음');
        continue;
      }
      const {q} = a,
        [cx, cy] = q.s.crow[0],
        bx = q.x + (q.flip ? q.s.w - cx : cx),
        by = q.y + cy;
      let L = mine(frame1(bx + 60, by, q), q);
      ok(
        L.length === 1 && L[0].n[0] === kind && ['sit', 'peck'].includes(L[0].n[1]),
        st + 1 + '막 멀리서는 앉아 있음 ' + JSON.stringify(L.map(v => v.n))
      );
      ok(
        L.length && Math.abs(L[0].x + L[0].w / 2 - bx) < 4 && Math.abs(L[0].y + L[0].h / 2 - by) < 7,
        st + 1 + '막 앉은 자리가 어긋남'
      );
      ok(!Object.keys(G.flown).length, st + 1 + '막 60칸에서는 날아가지 않음');
      L = mine(frame1(bx + 40, by, q), q);
      ok(
        L.length === 1 && /^f/.test(L[0].n[1]) && Object.keys(G.flown).length === 1,
        st + 1 + '막 40칸에서 날아오름 ' + JSON.stringify(L.map(v => v.n))
      );
      const y0 = L[0] && L[0].y;
      G.time += 0.6;
      L = frame1(bx + 40, by, q).filter(v => /^f/.test(v.n[1]));
      ok(L.length && L[0].y < y0 - 15, st + 1 + '막 위로 날아감');
      G.time += 1.6;
      ok(!mine(frame1(bx + 40, by, q), q).length, st + 1 + '막 날아가 사라짐');
      frame1(bx + 900, by);
      G.time += 40;
      ok(!mine(frame1(bx + 70, by, q), q).length, st + 1 + '막 그 막에는 돌아오지 않음');
      /* 다음 막과 새 판에서는 돌아온다 */
      G.fled.x = 1;
      trClear();
      ok(!Object.keys(G.flown).length && !Object.keys(G.fled).length, '다음 막에서 비움');
      ok(mine(frame1(bx + 70, by, q), q).length === 1, st + 1 + '막 막이 바뀐 뒤에는 돌아와 있음');
    }
    start();
    ok(G.flown && G.fled && !Object.keys(G.flown).length && !Object.keys(G.fled).length, '새 판에서 비움');
    // 2. 짐승: 멀면 뜯고, 120칸이면 고개를 들고, 84칸이면 퇴마사의 반대쪽으로 달아나 사라진다
    const met = new Set();
    for (let st = 0; st < 15; st++) {
      start(st);
      const ids = [...new Set(SC_SCENE[st].filter(s => SC_FEED[s.id]).map(s => s.id))];
      for (const id of ids) {
        const a = find(st, q => q.fed && q.s.id === id),
          k = SC_FEED[id].k;
        if (!a) {
          fails.push(id + ' 짐승이 온 장면이 없음');
          continue;
        }
        const {q} = a,
          n = SC_FEED[id].at.length,
          only = L => mine(L, q).filter(v => KINDS.includes(v.n[0])),
          [mx, my] = SC_FEED[id].at[0],
          X = q.x + (q.flip ? q.s.w - mx : mx),
          Y = q.y + my,
          poses = new Set();
        for (let i = 0; i < 40; i++) {
          G.time += 0.21;
          only(frame1(X + 40, Y + 135, q)).forEach(v => poses.add(v.n[1]));
        }
        ok(
          poses.has('eat0') && poses.has('eat1') && !Object.keys(G.fled).length,
          id + ' 멀리서는 뜯고 있음 ' + [...poses]
        );
        let L = only(frame1(X + 40, Y + 135, q));
        ok(L.length === n && L.every(v => v.n[0] === k), id + ' 짐승의 수와 종류 ' + JSON.stringify(L.map(v => v.n)));
        met.add(k);
        /* 주둥이가 닿는 자리: 그림이 뜯긴 자리에 붙어 있고, 보는 쪽이 맞다 */
        SC_FEED[id].at.forEach(([ax, ay, r]) => {
          const gx = q.x + (q.flip ? q.s.w - ax : ax),
            gy = q.y + ay,
            right = !!r !== q.flip;
          ok(
            L.some(
              v =>
                v.n[2] === right &&
                Math.abs((right ? v.x + v.w - 1 : v.x + 1) - gx) <= 3 &&
                gy >= v.y &&
                gy <= v.y + v.h
            ),
            id + ' 주둥이가 어긋남'
          );
        });
        let up = true;
        for (let i = 0; i < 20; i++) {
          G.time += 0.27;
          L = only(frame1(X, Y + 98, q));
          up = up && L.length === n && L.every(v => v.n[1] === 'up');
        }
        ok(up && !Object.keys(G.fled).length, id + ' 98칸에서는 고개를 듦');
        L = only(frame1(X - 30, Y + 40, q));
        ok(Object.keys(G.fled).length === 1, id + ' 50칸에서 달아남');
        G.time += 0.5;
        const run = frame1(X - 30, Y + 40, q).filter(v => v.n[0] === k && /^run/.test(v.n[1]));
        ok(
          run.length >= 1 && run.every(v => v.x + v.w / 2 > X - 8 && v.n[2] === false),
          id + ' 퇴마사의 반대쪽으로 ' + JSON.stringify(run.map(v => [v.n, R(v.x - X)]))
        );
        G.time += 2.4;
        ok(
          !frame1(X - 30, Y + 40, q).some(v => v.n[0] === k && Math.hypot(v.x - X, v.y - Y) < 60),
          id + ' 달아난 뒤에는 없음'
        );
        G.time += 60;
        frame1(X + 1200, Y);
        ok(!only(frame1(X + 40, Y + 135, q)).length, id + ' 그 막에는 돌아오지 않음');
        trClear();
      }
    }
    ok(met.size === KINDS.length, '나온 짐승 ' + [...met]);
    // 3. 규칙에는 없다: 요괴 목록에 들어가지 않고, 판의 다른 것을 바꾸지 않는다
    start(1);
    {
      const keys = JSON.stringify(Object.keys(G).sort()),
        num = () =>
          JSON.stringify([
            G.enemies.length,
            G.projs.length,
            G.ebul.length,
            G.gems.length,
            G.items.length,
            G.zones.length,
            G.warns.length,
            G.fx.length,
            G.P.hp,
            G.P.x,
            G.P.y,
            G.kills
          ]);
      for (let i = 0; i < 60; i++) {
        G.P.x = 40 * i;
        G.P.y = 25 * i;
        const n = num();
        G.time += 0.1;
        scLive(R(G.P.x - W / 2), R(G.P.y - H / 2));
        ok(num() === n, '판이 달라짐');
      }
      ok(JSON.stringify(Object.keys(G).sort()) === keys, '판에 새 칸이 생김');
      ok(Object.keys(G.flown).length > 0, '걸어 다니면 새가 날아감');
    }
    // 4. 멈춘 화면(시간이 멎음)에서는 움직이지 않는다
    {
      start(5);
      const a = find(5, q => q.fed),
        x = a.q.x + 100,
        y = a.q.y + 60,
        s = () => JSON.stringify(frame1(x, y).map(v => [v.n, v.x, v.y]));
      G.time += 0.7;
      const one = s();
      ok(one === s() && one.length > 4, '멈춘 화면에서 움직임');
    }
    // 5. 파리: 4초 지난 몸 여덟까지. 숯과 피 없는 것에는 없다
    {
      start(2);
      const kinds = Object.keys(EN).filter(k => lvOf(k) && LV_BODY.has(lvOf(k)[0]) && lvOf(k)[1]),
        dry = Object.keys(EN).find(k => lvOf(k) && !lvOf(k)[1]),
        lay = (k, n, o = {}) => {
          G.fallen.length = 0;
          for (let i = 0; i < n; i++)
            G.fallen.push({
              e: {kind: k, spr: k, sc: 1, pn: 0, ...o},
              x: G.P.x + ((i % 5) - 2) * 20,
              y: G.P.y + ((i / 5) | 0) * 15,
              t: G.time,
              life: 60,
              flip: false
            });
        },
        flies = () => {
          frame1(3000, 3000);
          return F.filter(q => SC_FLY.includes(q[0]) && q[3] === 1 && q[4] === 1).length;
        };
      G.P.x = G.P.y = 3000;
      lay(kinds[0], 14);
      G.time += 3.5;
      ok(flies() === 0, '3.5초에는 파리가 없음 ' + flies());
      G.time += 1;
      const n = flies();
      ok(n > 0 && n <= 32 && n % 8 === 0, '4초 뒤 여덟 구까지 ' + n);
      lay(kinds[0], 2);
      G.time += 5;
      ok(flies() === n / 4, '두 구에는 그만큼만 ' + flies());
      lay(kinds[0], 6, {burn: true});
      G.time += 5;
      ok(flies() === 0, '숯에는 파리가 없음');
      lay(dry, 6);
      G.time += 5;
      ok(flies() === 0, '피가 없는 것에는 파리가 없음');
      lay(kinds[0], 6);
      G.time += 5;
      LOW = true;
      ok(flies() === 0, '절약 모드에는 파리가 없음');
      LOW = false;
    }
    // 6. 끔 · 분위기 효과 끔 · 절약에서는 없다
    {
      start(0);
      const a = find(0, q => q.s.crow.length),
        see = () => frame1(a.q.x + 120, a.q.y + 120).length;
      ok(see() > 0, '켜면 보임');
      meta.set.gore = 'off';
      ok(see() === 0, '「끔」');
      meta.set.gore = 'on';
      meta.set.vfx = 'off';
      ok(see() === 0, '분위기 효과 끔');
      meta.set.vfx = 'on';
      LOW = true;
      ok(see() === 0, '절약 모드');
      LOW = false;
      ok(see() > 0, '다시 켜면 보임');
      ok(!Object.keys(G.flown).length, '꺼진 동안 날아간 것으로 적힘');
    }
    // 7. drawFallen이 부른다
    {
      start(0);
      let n = 0;
      const l0 = scLive;
      scLive = () => n++;
      drawFallen(0, 0);
      scLive = l0;
      ok(n === 1, 'drawFallen이 scLive를 부르지 않음 ' + n);
    }
    // 9. 막이 시작한 바로 뒤, 아직 굽지 않은 땅 위에는 새와 짐승도 보이지 않는다(맨땅에 먼저 나타나지 않게)
    {
      start(2);
      delete VFXS.chunks.has;
      VFXS.chunks.clear();
      const {q} = find(2, q => q.fed && q.s.crow.length),
        see = () => mine(frame1(q.x + 40, q.y + 190, q), q).length;
      ok(see() === 0, '땅보다 먼저 보임 ' + see());
      for (let iy = -1; iy <= 1; iy++)
        for (let ix = -1; ix <= 2; ix++) vfxChunk(2, Math.floor(q.x / VFX_CH) + ix, Math.floor(q.y / VFX_CH) + iy);
      ok(see() >= 2, '땅을 구운 뒤에 보임 ' + see());
      ok(!Object.keys(G.flown).length && !Object.keys(G.fled).length, '보이기 전에 달아남');
    }
    ok(!used, '게임 난수를 씀 ' + used);
    if (di) Object.defineProperty(ctxP, 'drawImage', di);
    else delete ctxP.drawImage;
    if (fr) Object.defineProperty(ctxP, 'fillRect', fr);
    else delete ctxP.fillRect;
    // 8. 산 요괴로 헷갈리지 않게 더 어둡다(75 이하, 갈매기만 90 이하). 경고의 붉은색과 멀다
    {
      const mk = document.createElement;
      for (const [n, rows, pal, lim] of [
        ...KINDS.flatMap(k =>
          ['eat0', 'eat1', 'up', 'run0', 'run1'].map(p => [k + ' ' + p, SC_BEAST[k][p], SC_BEAST[k].pal, 75])
        ),
        ...Object.keys(SC_BIRD).flatMap(p => [
          ['까마귀 ' + p, SC_BIRD[p], SC_CROW, 75],
          ['갈매기 ' + p, SC_BIRD[p], SC_GULL, 90]
        ])
      ]) {
        const g = new TrG(Math.max(...rows.map(r => r.length)) + 2, rows.length + 2);
        g.rows(1, 1, rows, pal);
        ok(
          rows.every(r => [...r].every(c => c === '.' || pal[c])),
          n + '에 색이 없는 글자'
        );
        let P = null;
        document.createElement = () => ({
          getContext: () => ({
            createImageData: (w, h) => ({data: new Uint8ClampedArray(w * h * 4)}),
            putImageData: im => (P = im.data)
          })
        });
        g.canvas(1);
        document.createElement = mk;
        let s = 0,
          m = 0,
          near = 999;
        for (let i = 0; i < P.length; i += 4)
          if (P[i + 3] > 40) {
            s += 0.2126 * P[i] + 0.7152 * P[i + 1] + 0.0722 * P[i + 2];
            m++;
            near = Math.min(near, Math.hypot(P[i] - 255, P[i + 1] - 58, P[i + 2] - 42));
          }
        ok(s / m <= lim, n + ' 너무 밝음 ' + (s / m).toFixed(0));
        ok(near >= 110, n + ' 경고색과 가까움 ' + near.toFixed(0));
      }
    }
  }
  console.log(fails.length ? 'FAIL ' + fails.length + ' | ' + fails.slice(0, 24).join(' | ') : 'PASS scene_life');
  if (fails.length) process.exitCode = 1;
}
