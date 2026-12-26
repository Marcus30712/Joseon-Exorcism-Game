// v23.8 무너진 토막 마흔다섯: 길을 막는 물건의 절반 남짓이 그림만 바뀐다. 막는 자리와 크기는 그대로다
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
    LOW = false;
    meta.set.gore = 'on';
    meta.set.vfx = 'on';
  };
  if (typeof SC_RUIN === 'undefined' || typeof scRuinAt !== 'function' || typeof scRuinDraw !== 'function')
    fails.push('토막 표 SC_RUIN과 scRuinAt·scRuinDraw가 없음');
  else {
    start();
    // 1. 표: 막마다 셋, 너비 차례, 가장 좁은 것은 가장 작은 물건에도 선다. 이름표가 겹치지 않는다
    const all = SC_RUIN.flatMap((L, si) => L.map(s => ({s, si, n: si + 1 + '막 토막 ' + s.id}))),
      ids = [...all.map(q => q.s.id), ...SC_SCENE.flat().map(s => s.id)];
    ok(SC_RUIN.length === 15 && SC_RUIN.every(L => L.length === 3), '막마다 셋: ' + SC_RUIN.map(L => L.length));
    ok(new Set(ids).size === ids.length, '겹치는 이름표: ' + ids.filter((k, i) => ids.indexOf(k) !== i));
    SC_RUIN.forEach((L, si) => {
      ok(
        L.every((s, i) => !i || s.w >= L[i - 1].w),
        si + 1 + '막 너비 차례가 아님 ' + L.map(s => s.w)
      );
      ok(
        L[0].w <= 22 && L[2].w <= 34 && L.every(s => s.h <= 32 && s.w >= 14 && s.h >= 14),
        si + 1 + '막 토막의 크기 ' + L.map(s => s.w + 'x' + s.h)
      );
    });
    // 2. 그림: 비지 않고, 틀을 넘지 않고, 저마다 다르고, 싸움보다 어둡고, 경고와 헷갈리지 않는다
    const d0 = PX.prototype.d,
      r0 = RNG,
      seen = new Map();
    let out = 0,
      used = 0;
    PX.prototype.d = function (x, y, c) {
      const X = Math.round(x),
        Y = Math.round(y);
      if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) out++;
      return d0.call(this, x, y, c);
    };
    RNG = () => (used++, r0());
    for (const {s, si, n} of all) {
      out = 0;
      const g = new TrG(s.w, s.h);
      s.f(g);
      ok(!out, n + ' 틀 밖에 ' + out + '칸');
      const A = g.o.m.map((c, i) => g.v.m[i] || c || g.u.m[i]),
        full = A.filter(Boolean).length;
      ok(full > s.w * s.h * 0.2, n + ' 비어 있음 ' + ((full / s.w / s.h) * 100).toFixed(0) + '%');
      /* 굳힌 그림(테두리까지)의 밝기. 하네스의 가짜 캔버스에는 점이 없으므로, 굳힐 때만 점을 담는 캔버스를 끼운다 */
      const mk = document.createElement;
      let P = null,
        lum = 0,
        m = 0,
        near = 999;
      document.createElement = () => ({
        getContext: () => ({
          createImageData: (w, h) => ({data: new Uint8ClampedArray(w * h * 4)}),
          putImageData: im => (P = im.data)
        })
      });
      g.canvas();
      document.createElement = mk;
      for (let i = 0; i < P.length; i += 4) {
        if (P[i + 3] <= 40) continue;
        lum += 0.2126 * P[i] + 0.7152 * P[i + 1] + 0.0722 * P[i + 2];
        m++;
        near = Math.min(near, Math.hypot(P[i] - 255, P[i + 1] - 58, P[i + 2] - 42));
      }
      lum /= m;
      /* 눈과 얼음이 덮인 막은 땅이 밝으므로 그 막의 땅보다 어두우면 된다 */
      const land = pxHex(STAGES[si].gr[0]);
      ok(
        lum <= Math.max(80, 0.2126 * land[0] + 0.7152 * land[1] + 0.0722 * land[2]),
        n + ' 너무 밝음 ' + lum.toFixed(0)
      );
      ok(near >= 110, n + ' 경고색과 가까움 ' + near.toFixed(0));
      /* 맨 아랫줄까지 그려져 땅에 붙는다 */
      ok(
        g.o.m.some((c, i) => c && i >= s.w * (s.h - 4)),
        n + ' 땅에서 떠 있음'
      );
      const key = A.join();
      ok(!seen.has(key), n + ' = ' + seen.get(key));
      seen.set(key, n);
      /* 손자국은 벽 위에만 */
      if (s.hand) {
        const [hx, hy] = s.hand;
        let on = 0,
          k = 0;
        SC_HAND.forEach((r, j) =>
          [...r].forEach((c, i) => c !== '.' && (k++, (on += g.o.m[(hy + j) * s.w + hx + i] ? 1 : 0)))
        );
        ok(
          hx >= 0 && hy >= 0 && hx + 7 <= s.w && hy + SC_HAND.length <= s.h && on / k > 0.85,
          n + ' 손자국이 벽을 벗어남 ' + on + '/' + k
        );
      }
    }
    ok(all.filter(q => q.s.hand).length >= 8, '손자국이 찍히는 벽 ' + all.filter(q => q.s.hand).length);
    PX.prototype.d = d0;
    // 3. 고르기: 절반 남짓, 막는 너비보다 양쪽 5칸 넘게 넓지 않게, 같은 자리는 늘 같은 토막, 셋이 다 쓰인다. 막는 자리는 그대로
    const spots = [];
    for (let ty = -45; ty < 45; ty++)
      for (let tx = -45; tx < 45; tx++) if (obstAt(tx, ty)) spots.push([tx, ty, JSON.stringify(obstAt(tx, ty))]);
    for (let si = 0; si < 15; si++) {
      const c = {};
      let n = 0,
        wide = 0,
        diff = 0;
      for (const [tx, ty] of spots) {
        const o = obstAt(tx, ty),
          s = scRuinAt(si, tx, ty, o);
        if (scRuinAt(si, tx, ty, o) !== s) diff++;
        if (!s) continue;
        n++;
        c[s.id] = (c[s.id] || 0) + 1;
        if (s.w > 2 * (o.r + 5)) wide++;
      }
      const p = (n / spots.length) * 100;
      ok(p >= 50 && p <= 70, si + 1 + '막 토막으로 바뀐 물건 ' + p.toFixed(0) + '%');
      ok(!wide && !diff, si + 1 + '막 너무 넓은 토막 ' + wide + ' · 달라진 자리 ' + diff);
      ok(
        Object.keys(c).length === 3 && Math.min(...Object.values(c)) > n * 0.08,
        si + 1 + '막에 쓰인 토막 ' + JSON.stringify(c)
      );
    }
    {
      /* 손자국: 벽 열에 넷 */
      let walls = 0,
        hands = 0;
      for (let si = 0; si < 15; si++)
        for (const [tx, ty] of spots) {
          const s = scRuinAt(si, tx, ty, obstAt(tx, ty));
          if (!s || !s.hand) continue;
          walls++;
          if (scHandAt(s, tx, ty)) hands++;
        }
      ok(walls > 800 && hands / walls > 0.32 && hands / walls < 0.48, '손자국 ' + hands + '/' + walls);
    }
    ok(
      spots.every(([tx, ty, v]) => JSON.stringify(obstAt(tx, ty)) === v),
      '막는 자리가 달라짐'
    );
    // 4. 실제로 그리기: 토막 아니면 옛 그림 하나. 그림의 아래와 가운데가 막는 자리에 맞는다. 튄 피가 묻으면 다른 그림
    const D = [],
      di = Object.getOwnPropertyDescriptor(ctxP, 'drawImage'),
      ob0 = drawOb;
    let plain = [];
    ctxP.drawImage = (im, x, y) => D.push([im, x, y]);
    drawOb = (k, x, y) => plain.push(x + ',' + y);
    const at = (tx, ty) => {
      D.length = 0;
      plain = [];
      const o = obstAt(tx, ty),
        r = RNG;
      RNG = () => (used++, r()); // 새 판이 난수를 새로 심으므로, 부르는 동안에만 센다
      drawObstacles(R(o.x - W / 2), R(o.y - H / 2));
      RNG = r;
      const s = scRuinAt(vfxSi(), tx, ty, o),
        q = s && D.find(([im, x, y]) => x === R(o.x - s.w / 2) && Math.abs(y + s.h - o.y) <= 7);
      return {o, s, q, old: plain.includes(R(o.x) + ',' + R(o.y))};
    };
    for (const st of [0, 4, 11]) {
      start(st);
      let miss = 0,
        both = 0,
        soaked = 0,
        holy = 0;
      for (const [tx, ty] of spots.slice(0, 260)) {
        const a = at(tx, ty);
        if (!!a.s === a.old) both++;
        if (!a.s) continue;
        if (!a.q) {
          miss++;
          continue;
        }
        G.splat[tx + ':' + ty] = {n: 2, bl: TRB};
        const z = at(tx, ty);
        if (z.q && z.q[0] !== a.q[0] && z.q[1] === a.q[1] && z.q[2] === a.q[2]) a.s.pure ? holy++ : soaked++;
        delete G.splat[tx + ':' + ty];
        if (!a.s.hand) ok(!scHandAt(a.s, tx, ty), a.s.id + '에 손자국');
      }
      ok(!miss && !both, st + 1 + '막 어긋난 토막 ' + miss + ' · 겹쳐 그린 물건 ' + both);
      ok(soaked > (st === 4 ? 25 : 60), st + 1 + '막 피가 묻은 토막 ' + soaked);
      ok(!holy, st + 1 + '막 스님의 무덤이나 탑에 묻은 피 ' + holy);
    }
    // 5. 끔이면 옛 그림 그대로. 절약 모드에는 토막이 남는다
    const n0 = spots.filter(([tx, ty]) => scRuinAt(0, tx, ty, obstAt(tx, ty))).length;
    meta.set.gore = 'off';
    ok(!spots.some(([tx, ty]) => scRuinAt(0, tx, ty, obstAt(tx, ty))), '「끔」인데 토막');
    meta.set.gore = 'on';
    meta.set.vfx = 'off';
    ok(!spots.some(([tx, ty]) => scRuinAt(0, tx, ty, obstAt(tx, ty))), '분위기 효과를 껐는데 토막');
    meta.set.vfx = 'on';
    LOW = true;
    ok(spots.filter(([tx, ty]) => scRuinAt(0, tx, ty, obstAt(tx, ty))).length === n0, '절약 모드에 토막이 없음');
    LOW = false;
    drawOb = ob0;
    if (di) Object.defineProperty(ctxP, 'drawImage', di);
    else delete ctxP.drawImage;
    // 6. 장면은 토막과 등불 기둥도 비켜 놓인다
    let lamp = 0;
    for (let si = 0; si < 15; si++) {
      G.stage = si;
      for (let gy = -12; gy < 12; gy++)
        for (let gx = -12; gx < 12; gx++) {
          const q = scAt(si, gx, gy);
          if (!q) continue;
          vfxEachLamp(q.x - 40, q.y - 40, (x, y) => {
            if (x + 8 > q.x && x < q.x + q.s.w && y > q.y + 6 && y < q.y + q.s.h + 12) lamp++;
          });
        }
    }
    ok(!lamp, '장면 위에 선 등불 ' + lamp);
    RNG = r0;
    ok(!used, '게임 난수를 씀 ' + used);
  }
  console.log(fails.length ? 'FAIL ' + fails.length + ' | ' + fails.slice(0, 24).join(' | ') : 'PASS scene_ruins');
  if (fails.length) process.exitCode = 1;
}
