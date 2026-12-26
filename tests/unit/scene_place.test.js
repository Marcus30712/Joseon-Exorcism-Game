// v23.8 장면을 놓는 법: 막 번호와 눈금으로만 자리가 정해지고, 겹치지 않고, 땅 조각에 이어서 새겨지고, 그림은 한 장면에 한 장씩만 만든다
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
    trReset();
  };
  if (typeof scAt !== 'function' || typeof scBake !== 'function' || typeof scImg !== 'function')
    fails.push('놓는 scAt·scBake·scImg가 없음');
  else {
    const CELL = 190,
      r0 = RNG;
    let used = 0;
    start();
    RNG = () => (used++, r0());
    // 1. 자리: 눈금 천 개마다 열에 일곱, 제 칸 안, 길을 막는 물건을 비킴, 첫 자리는 비움, 이웃은 다른 장면
    const put = [];
    for (let si = 0; si < 15; si++) {
      let n = 0,
        over = 0,
        hit = 0,
        twin = 0,
        echo = 0,
        mirror = 0;
      const kinds = new Set(),
        L = [];
      for (let gy = -16; gy < 16; gy++)
        for (let gx = -16; gx < 16; gx++) {
          const q = scAt(si, gx, gy);
          L.push(q ? q.s.id + q.x + ',' + q.y : '');
          /* 휴대폰 한 화면에는 눈금이 가로 둘 × 세로 네댓, PC에는 둘 × 하나쯤 보인다. 가까이에는 같은 장면이 없다 */
          const near = [0, 1, 2]
            .flatMap(dy => [scAt(si, gx, gy + dy), scAt(si, gx + 1, gy + dy)])
            .filter(Boolean)
            .map(z => z.s.id);
          if (new Set(near).size < near.length) echo++;
          /* 세 칸 위아래에는 같은 장면이 온다(여섯 가지뿐이라). 그때는 서로 거울이다 */
          const far = scAt(si, gx, gy + 3);
          if (q && far && (far.s !== q.s || far.flip === q.flip)) mirror++;
          if (!q) continue;
          n++;
          kinds.add(q.s.id);
          if (q.x < gx * CELL || q.y < gy * CELL || q.x + q.s.w > (gx + 1) * CELL || q.y + q.s.h > (gy + 1) * CELL)
            over++;
          /* 바닥이 장면 안에 있거나 바로 아래에 서서 장면을 가리는 물건 */
          for (let ty = Math.floor(q.y / OT) - 1; ty <= Math.floor((q.y + q.s.h + 20) / OT) + 1; ty++)
            for (let tx = Math.floor(q.x / OT) - 1; tx <= Math.floor((q.x + q.s.w) / OT) + 1; tx++) {
              const o = obstAt(tx, ty);
              if (o && o.x + o.r > q.x && o.x - o.r < q.x + q.s.w && o.y > q.y + 4 && o.y < q.y + q.s.h + 20) hit++;
            }
          for (const [dx, dy] of [
            [1, 0],
            [0, 1]
          ]) {
            const z = scAt(si, gx + dx, gy + dy);
            if (z && z.s === q.s) twin++;
          }
        }
      const p = (n / 1024) * 100;
      ok(p >= 66 && p <= 76, si + 1 + '막 ' + p.toFixed(0) + '%에 놓임');
      ok(!over, si + 1 + '막 칸을 넘은 장면 ' + over);
      ok(!hit, si + 1 + '막 물건과 겹친 장면 ' + hit);
      ok(!twin, si + 1 + '막 이웃한 같은 장면 ' + twin);
      ok(!echo, si + 1 + '막 가로 둘 × 세로 셋 칸 안에 같은 장면이 둘 보이는 곳 ' + echo);
      ok(!mirror, si + 1 + '막 세 칸 떨어진 같은 장면이 같은 쪽을 봄 ' + mirror);
      ok(kinds.size === 6, si + 1 + '막에 놓인 장면 ' + kinds.size + '가지');
      ok(scAt(si, 0, 0) === null, si + 1 + '막 첫 자리가 비지 않음');
      put.push(L);
    }
    // 2. 같은 막의 같은 눈금은 늘 같다(기억해 둔 것이 지워진 뒤에도). 막이 다르면 다르다
    for (const si of [0, 7, 14]) {
      const L = [];
      for (let gy = -16; gy < 16; gy++)
        for (let gx = -16; gx < 16; gx++) {
          const q = scAt(si, gx, gy);
          L.push(q ? q.s.id + q.x + ',' + q.y : '');
        }
      ok(L.join() === put[si].join(), si + 1 + '막의 자리가 다시 물으면 달라짐');
    }
    for (let si = 1; si < 15; si++) {
      const same = put[si].filter((v, i) => !!v === !!put[si - 1][i]).length / 1024;
      ok(same < 0.75, si + '막과 ' + (si + 1) + '막의 빈자리가 같음 ' + same.toFixed(2));
    }
    ok(
      [0, 1].every(v => [...Array(400).keys()].some(i => (scAt(3, i, 5) || {}).flip === !!v)),
      '뒤집힌 장면과 바로 선 장면이 함께 있지 않음'
    );
    {
      const F = [...Array(2000).keys()]
          .map(i => scAt(9, i % 50, 20 + ((i / 50) | 0)))
          .filter(q => q && SC_FEED[q.s.id]),
        k = F.filter(q => q.fed).length / F.length;
      ok(k > 0.5 && k < 0.7, '짐승이 와 있는 장면의 몫 ' + k.toFixed(2));
      ok(
        ![...Array(2000).keys()].some(i => (q => q && q.fed && !SC_FEED[q.s.id])(scAt(9, i % 50, 20 + ((i / 50) | 0)))),
        '뜯을 것이 없는 장면에 짐승'
      );
    }
    // 3. 땅 조각: 경계에서 이어진다. 걸친 조각마다 같은 그림을 같은 자리에
    const rec = (si, ix, iy) => {
      const D = [];
      scBake({drawImage: (im, x, y) => D.push([im, x + ix * VFX_CH, y + iy * VFX_CH])}, si, ix * VFX_CH, iy * VFX_CH);
      return D;
    };
    let torn = 0,
      seen = 0;
    for (let gy = -4; gy < 4; gy++)
      for (let gx = -4; gx < 4; gx++) {
        const q = scAt(4, gx, gy);
        if (!q) continue;
        seen++;
        const im = scImg(q.s, q.flip, q.fed);
        for (let iy = Math.floor(q.y / VFX_CH) - 1; iy <= Math.floor((q.y + q.s.h) / VFX_CH) + 1; iy++)
          for (let ix = Math.floor(q.x / VFX_CH) - 1; ix <= Math.floor((q.x + q.s.w) / VFX_CH) + 1; ix++) {
            const inside =
                q.x < (ix + 1) * VFX_CH &&
                q.x + q.s.w > ix * VFX_CH &&
                q.y < (iy + 1) * VFX_CH &&
                q.y + q.s.h > iy * VFX_CH,
              n = rec(4, ix, iy).filter(([a, x, y]) => a === im && x === q.x && y === q.y).length;
            if (n !== (inside ? 1 : 0)) torn++;
          }
      }
    ok(seen > 30 && !torn, '조각 경계에서 어긋난 장면 ' + torn + '/' + seen);
    // 4. 끔 · 분위기 효과 끔 · 절약에서는 없다. 싸우는 도중에 바꾸면 바로 따라온다
    const bake0 = scBake;
    let D = [];
    scBake = (g, si, ox, oy) => bake0({drawImage: im => D.push(im)}, si, ox, oy);
    const walk = (n = 60) => {
      D = [];
      let on = 0;
      for (let i = 0; i < n; i++) on += vfxGroundChunks(700, 900) ? 1 : 0;
      return on;
    };
    start(2);
    walk();
    const base = D.length;
    ok(base > 0, '켜면 땅에 장면이 새겨짐');
    openSettings('title');
    const pick = v => $('#setGore').onchange({target: {value: v}});
    pick('off');
    walk();
    ok(!D.length && VFXS.chunks.size > 0, '「끔」으로 바꾸면 사라짐 ' + D.length);
    pick('on');
    walk();
    ok(D.length === base, '「보통」으로 바꾸면 다시 나타남 ' + D.length + '/' + base);
    meta.set.vfx = 'off';
    trReset();
    ok(walk() === 0 && !D.length, '분위기 효과 끔');
    meta.set.vfx = 'on';
    LOW = true;
    trReset();
    ok(walk() === 0 && !D.length, '절약 모드');
    LOW = false;
    // 5. 그림은 한 장면에 한 장까지. 아직 만들지 않은 그림이 걸린 조각은 기다린다
    let made = 0,
      inside = 0;
    const cv0 = TrG.prototype.canvas;
    TrG.prototype.canvas = function (...a) {
      made++;
      return cv0.apply(this, a);
    };
    scBake = (g, si, ox, oy) => {
      const n = made;
      bake0(g, si, ox, oy);
      inside += made - n;
    };
    for (const st of [6, 7]) {
      start(st);
      const per = [];
      let full = 0;
      for (let i = 0; i < 90; i++) {
        const n = made;
        vfxGroundChunks(-1300 + st * 40, 500);
        per.push(made - n);
        if (
          !full &&
          [0, 1, 2].every(v =>
            VFXS.chunks.has(
              vfxSi() + ':' + (Math.floor((-1300 + st * 40) / VFX_CH) + v) + ':' + Math.floor(500 / VFX_CH)
            )
          )
        )
          full = i + 1;
      }
      ok(Math.max(...per) === 1, st + 1 + '막 한 장면에 만든 그림 ' + Math.max(...per));
      ok(
        per.slice(-20).every(n => !n),
        st + 1 + '막 그림 만들기가 끝나지 않음'
      );
      ok(per.reduce((a, c) => a + c, 0) >= 6, st + 1 + '막 미리 만든 그림 ' + per.reduce((a, c) => a + c, 0));
      ok(full && full <= 40, st + 1 + '막 보이는 땅이 다 구워지기까지 ' + full + '장면');
      /* 다 만든 뒤에는 처음 가는 곳에서도 그림을 새로 만들지 않는다 */
      const n = made;
      for (let i = 0; i < 40; i++) vfxGroundChunks(3000 + i * 40, -2000);
      ok(made === n, st + 1 + '막 처음 가는 곳에서 만든 그림 ' + (made - n));
    }
    ok(!inside, '조각을 굽다가 만든 그림 ' + inside);
    ok(
      [...SC_IMG.keys()].every(k => SC_SCENE[7].some(s => k.startsWith(s.id))) && SC_IMG.size <= 24,
      '앞 막의 그림이 남음 ' + SC_IMG.size
    );
    TrG.prototype.canvas = cv0;
    scBake = bake0;
    // 6. 설화 출정은 빌려 쓰는 막의 장면
    start(3);
    ok(vfxSi() === 3 && scAt(vfxSi(), 2, 3) === scAt(3, 2, 3), '막 번호를 vfxSi로 읽음');
    RNG = r0;
    start(1);
    RNG = () => (used++, r0());
    used = 0;
    for (let i = 0; i < 30; i++) vfxGroundChunks(i * 90, i * 50);
    RNG = r0;
    ok(!used, '게임 난수를 씀 ' + used);
    // 7. 풀은 장면의 그림 위에서 돋지 않는다(지붕과 옹기에 풀). 앞에서 돋는 것과 다른 곳은 예전 그대로
    {
      const tuft0 = vfxTuft,
        draw0 = b.drawImage;
      let v = 0,
        at = [];
      vfxTuft = (gp, k, ph) => ((v = k), tuft0(gp, k, ph));
      const grass = (si, cx, cy) => {
        at = [];
        G.stage = si;
        G.P.x = G.P.y = 1e6;
        b.drawImage = (im, x, y) => at.push([x + 8 + (v % 3) + cx, y + 7 + cy]);
        vfxGrass(cx, cy, 1);
        b.drawImage = draw0;
        return at.map(p => p.join());
      };
      start(0);
      let on = 0,
        gone = 0,
        bad = 0,
        lost = 0;
      for (let si = 0; si < 15; si++) {
        if (!STAGE_VFX[si].grass) continue;
        for (let k = 0; k < 12; k++) {
          const cx = -900 + k * 170,
            cy = 400 + k * 90,
            box = scIn(si, cx - 40, cy - 40, W + 80, H + 80);
          meta.set.gore = 'off';
          const all = grass(si, cx, cy);
          meta.set.gore = 'on';
          const now = new Set(grass(si, cx, cy));
          on += now.size;
          for (const p of all) {
            const [x, y] = p.split(',').map(Number),
              roof = box.some(q => x > q.x + 3 && x < q.x + q.s.w - 3 && y > q.y + 3 && y < q.y + q.s.h - 5),
              far = !box.some(q => x > q.x - 3 && x < q.x + q.s.w + 3 && y > q.y - 3 && y < q.y + q.s.h - 1);
            if (!now.has(p)) gone++;
            if (roof && now.has(p)) bad++;
            if (far && !now.has(p)) lost++;
          }
          if ([...now].some(p => !all.includes(p))) lost++;
        }
      }
      vfxTuft = tuft0;
      ok(!bad, '장면의 그림 위에 돋은 풀 ' + bad);
      ok(!lost, '장면과 먼 곳의 풀이 달라짐 ' + lost);
      ok(on > 500 && gone > 50, '재 본 풀 ' + on + ' · 사라진 풀 ' + gone);
    }
  }
  console.log(fails.length ? 'FAIL ' + fails.length + ' | ' + fails.slice(0, 20).join(' | ') : 'PASS scene_place');
  if (fails.length) process.exitCode = 1;
}
