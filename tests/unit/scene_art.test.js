// v23.8 막마다의 장면 아흔 가지: 막마다 여섯, 비지 않고 서로 다르며, 제 틀을 넘지 않고, 싸움보다 어둡고, 그리지 않기로 한 것을 그리지 않는다
// 설계: docs/superpowers/specs/2026-12-25-battle-traces-design.md §2·5.1
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  const KINDS = ['dog', 'wolf', 'snow', 'boar', 'rat', 'fox'];
  if (typeof SC_SCENE === 'undefined' || typeof SC_FEED === 'undefined') fails.push('장면 표 SC_SCENE·SC_FEED가 없음');
  else {
    const all = SC_SCENE.flatMap((L, si) => L.map((s, i) => ({s, si, i, n: si + 1 + '막 ' + s.id}))),
      ids = all.map(q => q.s.id);
    ok(SC_SCENE.length === 15 && SC_SCENE.every(L => L.length === 6), '막마다 여섯: ' + SC_SCENE.map(L => L.length));
    ok(new Set(ids).size === ids.length, '겹치는 이름표: ' + ids.filter((k, i) => ids.indexOf(k) !== i));
    ok(
      all.every(q => q.s.w <= 130 && q.s.h <= 74 && q.s.w >= 30 && q.s.h >= 18),
      '크기가 벗어남: ' + all.filter(q => q.s.w > 130 || q.s.h > 74 || q.s.w < 30 || q.s.h < 18).map(q => q.n)
    );
    ok(
      SC_SCENE.every(L => L.every(s => s.w * s.h <= L[0].w * L[0].h)),
      '첫째가 가장 크지 않은 막: ' +
        SC_SCENE.map((L, i) => (L.every(s => s.w * s.h <= L[0].w * L[0].h) ? '' : i + 1)).filter(Boolean)
    );
    /* 그리며 부른 부품, 틀 밖에 찍은 칸, 난수를 센다 */
    const d0 = PX.prototype.d,
      r0 = RNG,
      PART = ['man', 'mat', 'gasa', 'bones', 'gash', 'ox', 'pony', 'roe', 'pig', 'dog'],
      keep = {};
    let out = 0,
      used = 0,
      call = [];
    PX.prototype.d = function (x, y, c) {
      const X = Math.round(x),
        Y = Math.round(y);
      if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) out++;
      return d0.call(this, x, y, c);
    };
    RNG = () => (used++, r0());
    for (const k of PART) {
      keep[k] = TrG.prototype[k];
      TrG.prototype[k] = function (...a) {
        call.push([k, a]);
        return keep[k].apply(this, a);
      };
    }
    /* 하네스의 가짜 캔버스에는 점이 없으므로, 굳힐 때만 점을 담는 캔버스를 끼운다 */
    const solid = g => {
        const mk = document.createElement;
        let D = null;
        document.createElement = () => ({
          getContext: () => ({
            createImageData: (w, h) => ({data: new Uint8ClampedArray(w * h * 4)}),
            putImageData: im => (D = im.data)
          })
        });
        g.canvas();
        document.createElement = mk;
        return D;
      },
      paint = s => {
        out = 0;
        call = [];
        const g = new TrG(s.w, s.h);
        s.f(g);
        for (const [x, y, a, z] of (SC_FEED[s.id] || {gash: []}).gash) g.gash(x, y, a, z);
        return g;
      },
      lum = (r, g, b1) => 0.2126 * r + 0.7152 * g + 0.0722 * b1,
      red = c => {
        const [r, g, b1] = pxHex(c);
        return r > 48 && g < r * 0.42 && b1 < r * 0.5;
      },
      seen = new Map();
    for (const {s, si, i, n} of all) {
      const g = paint(s);
      ok(!out, n + ' 틀 밖에 ' + out + '칸');
      const A = g.u.m.map((c, j) => g.v.m[j] || g.o.m[j] || c),
        full = A.filter(Boolean).length;
      ok(full > s.w * s.h * 0.12, n + ' 거의 비어 있음 ' + ((full / s.w / s.h) * 100).toFixed(0) + '%');
      /* 틀이 그림보다 턱없이 크면 놓을 자리만 줄어든다 */
      const xs = [],
        ys = [];
      A.forEach((c, j) => {
        if (c) {
          xs.push(j % s.w);
          ys.push((j / s.w) | 0);
        }
      });
      const x0 = xs.reduce((a, c) => Math.min(a, c), 999),
        x1 = xs.reduce((a, c) => Math.max(a, c), 0),
        y0 = ys.reduce((a, c) => Math.min(a, c), 999),
        y1 = ys.reduce((a, c) => Math.max(a, c), 0);
      ok(
        x0 <= 12 && y0 <= 12 && s.w - 1 - x1 <= 9 && s.h - 1 - y1 <= 9,
        n + ' 빈 가장자리 ' + [x0, y0, s.w - 1 - x1, s.h - 1 - y1]
      );
      ok(
        x0 >= 1 && y0 >= 1 && s.w - 1 - x1 >= 1 && s.h - 1 - y1 >= 1,
        n + ' 가장자리가 잘림 ' + [x0, y0, s.w - 1 - x1, s.h - 1 - y1]
      );
      /* 굳힌 그림(테두리까지)의 밝기와, 경고의 붉은색에서 떨어진 만큼 */
      const D = solid(g);
      let L = 0,
        m = 0,
        near = 999;
      for (let j = 0; j < D.length; j += 4) {
        if (D[j + 3] <= 40) continue;
        L += lum(D[j], D[j + 1], D[j + 2]);
        m++;
        near = Math.min(near, Math.hypot(D[j] - 255, D[j + 1] - 58, D[j + 2] - 42));
      }
      /* 75 이하. 눈과 얼음이 덮인 막(7 · 15)은 땅이 그보다 밝으므로 그 막의 땅보다 어두우면 된다 */
      const land = lum(...pxHex(STAGES[si].gr[0]));
      ok(m >= full && L / m <= Math.max(75, land), n + ' 너무 밝음 ' + (L / m).toFixed(0));
      ok(near >= 110, n + ' 경고색과 가까움 ' + near.toFixed(0));
      const key = A.join();
      ok(!seen.has(key), n + ' = ' + seen.get(key) + ' 같은 그림');
      seen.set(key, n);
      const again = paint(s);
      ok(again.o.m.join() === g.o.m.join() && again.u.m.join() === g.u.m.join(), n + ' 다시 그리면 달라짐');
      /* 부품 */
      const names = call.map(c => c[0]);
      if (si === 8)
        ok(!names.some(k => ['man', 'mat', 'gasa', 'gash'].includes(k)), n + ' 저승길에 갓 쓰러진 사람: ' + names);
      else if (i === 1)
        ok(
          call.some(([k, a]) => k === 'man' && a[0] === 'crawl'),
          n + ' 둘째는 기어가다 쓰러진 사람'
        );
      for (const [k, a] of call)
        if (k === 'gasa') {
          let bad = 0;
          for (let y = a[1] - 9; y < a[1] + 18; y++)
            for (let x = a[0] - 12; x < a[0] + 38; x++) {
              if (x < 0 || y < 0 || x >= s.w || y >= s.h) continue;
              const j = y * s.w + x,
                c = g.u.m[j];
              if (c && red(c)) bad++;
            }
          ok(!bad, n + ' 스님 둘레에 피 ' + bad + '칸');
        }
      /* 새가 앉는 자리 */
      ok(Array.isArray(s.crow), n + ' crow 없음');
      ok(
        (s.crow || []).every(([x, y]) => x >= 4 && y >= 4 && x <= s.w - 4 && y <= s.h - 2),
        n + ' 새가 그림 밖에 앉음'
      );
      if (!i) ok(s.crow.length, n + ' 큰 장면에 새가 없음');
      if (['tower5', 'gull8'].includes(s.id)) ok(s.crow.length >= 3, n + ' 새 떼인데 ' + s.crow.length + '마리');
      /* 짐승의 몸과 거적에는 앉아도, 드러난 사람 위에는 앉지 않는다 */
      for (const [k, a] of call)
        if (k === 'man') {
          const B = SC_POSE[a[0]],
            w = Math.max(...B.map(r => r.length));
          for (const [x, y] of s.crow)
            ok(
              x + 5 <= a[1] || x - 5 >= a[1] + w || y + 5 <= a[2] || y >= a[2] + B.length,
              n + ' 쓰러진 사람 위에 앉은 새 ' + [x, y]
            );
        }
    }
    PX.prototype.d = d0;
    RNG = r0;
    for (const k of PART) TrG.prototype[k] = keep[k];
    ok(!used, '그리며 쓴 난수 ' + used);
    /* 더 어둡게 굳히라고 적은 장면은 게임이 쓰는 그림도 그만큼 어둡다 */
    {
      const bright = f => {
          const mk = document.createElement;
          let D = null;
          document.createElement = () => ({
            getContext: () => ({
              createImageData: (w, h) => ({data: new Uint8ClampedArray(w * h * 4)}),
              putImageData: im => (D = im.data)
            })
          });
          f();
          document.createElement = mk;
          let L = 0,
            m = 0;
          for (let j = 0; j < D.length; j += 4) if (D[j + 3] > 200) (L += lum(D[j], D[j + 1], D[j + 2])), m++;
          return L / m;
        },
        dims = all.filter(q => q.s.dim);
      ok(dims.length >= 8, '더 어둡게 굳히는 장면 ' + dims.length);
      for (const {s, n} of dims) {
        SC_IMG.clear();
        const now = bright(() => scImg(s, false, false)),
          was = bright(() => {
            const g = new TrG(s.w, s.h);
            s.f(g);
            g.canvas();
          });
        ok(now < was * 0.96, n + ' 더 어둡게 굳지 않음 ' + now.toFixed(1) + ' / ' + was.toFixed(1));
      }
      SC_IMG.clear();
    }
    /* 뜯는 짐승 */
    for (const id in SC_FEED) {
      const F = SC_FEED[id],
        q = all.find(o => o.s.id === id);
      ok(q, '없는 장면에 짐승: ' + id);
      if (!q) continue;
      ok(KINDS.includes(F.k) && F.at.length >= 1 && F.at.length <= 2, id + ' 짐승 ' + F.k + ' ' + F.at.length);
      ok(
        F.at.every(([x, y]) => x > 0 && y > 0 && x < q.s.w && y < q.s.h) &&
          F.gash.every(([x, y, a, z]) => x - a > 0 && y - z > 0 && x + a < q.s.w && y + z < q.s.h),
        id + ' 뜯는 자리가 그림 밖'
      );
      /* 주둥이가 뜯긴 자리에 닿는다(무덤을 파는 여우는 구덩이라 뜯긴 자리가 없다) */
      ok(
        F.k === 'fox'
          ? !F.gash.length
          : F.gash.length &&
              F.at.every(([x, y]) =>
                F.gash.some(([X, Y, a, z]) => Math.abs(x - X) <= a + 5 && Math.abs(y - Y) <= z + 5)
              ),
        id + ' 주둥이가 뜯긴 자리에 닿지 않음'
      );
    }
    ok(new Set(Object.values(SC_FEED).map(F => F.k)).size === KINDS.length, '쓰이지 않는 짐승이 있음');
    ok(
      SC_SCENE.filter(L => L.some(s => SC_FEED[s.id])).length >= 12,
      '뜯는 짐승이 있는 막 ' + SC_SCENE.filter(L => L.some(s => SC_FEED[s.id])).length
    );
  }
  console.log(fails.length ? 'FAIL ' + fails.length + ' | ' + fails.slice(0, 40).join(' | ') : 'PASS scene_art');
  if (fails.length) process.exitCode = 1;
}
