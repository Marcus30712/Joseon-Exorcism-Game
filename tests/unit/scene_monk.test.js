// v23.8 가사를 덮은 스님과 쓰러진 석탑: 싸우다 흘린 피도 닿지 않는다 (설계서 §2 「스님에 묻은 피는 그리지 않는다」)
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  const start = (st, gore = 'on') => {
    G = null;
    newGame('seonbi', null, 0, 'normal');
    G.queue.length = 0;
    show(null);
    G.stage = st;
    G.enemies.length = 0;
    LOW = false;
    meta.set.gore = gore;
    meta.set.vfx = 'on';
    VFXS.chunks.clear();
    VFXS.chunkSi = vfxSi();
    CUR_SRC = null;
    HSRC = null;
  };
  if (typeof scClean !== 'function') fails.push('피가 닿지 않는 자리를 묻는 scClean이 없음');
  else {
    // 1. 가사를 그리는 장면에는 깨끗한 네모(clean)가 있고, 가사와 그 둘레 세 칸이 그 안에 든다
    const gasa = TrG.prototype.gasa;
    let at = null;
    TrG.prototype.gasa = function (x, y, flip) {
      at = [x, y];
      return gasa.call(this, x, y, flip);
    };
    const monks = [];
    SC_SCENE.forEach((L, si) =>
      L.forEach(s => {
        at = null;
        s.f(new TrG(s.w, s.h));
        const c = s.clean;
        if (s.id === 'tower5') {
          monks.push([si, s]);
          return ok(
            c && c[0] <= 4 && c[1] <= 6 && c[0] + c[2] >= 84 && c[1] + c[3] >= 44,
            '석탑이 깨끗한 자리 밖으로 나감 ' + c
          );
        }
        if (!at) return ok(!c, s.id + ': 스님이 없는데 깨끗한 자리가 있음');
        monks.push([si, s]);
        ok(
          c &&
            c[0] <= at[0] - 3 &&
            c[1] <= at[1] - 3 &&
            c[0] + c[2] >= at[0] + SC_GASA[0].length + 3 &&
            c[1] + c[3] >= at[1] + SC_GASA.length + 3,
          `${s.id}: 가사 ${at}가 깨끗한 자리 ${c} 안에 들지 않음`
        );
      })
    );
    TrG.prototype.gasa = gasa;
    ok(monks.length === 2, '가사를 덮은 스님과 쓰러진 석탑이 아님 ' + monks.map(q => q[1].id));

    const T = {kill: 0, wet: 0, big: 0, small: 0, far: 0};
    for (const [si, s] of monks)
      for (const gore of ['on', 'max'])
        for (const flip of [false, true]) {
          start(si, gore);
          let q = null;
          for (let gy = -30; gy < 30 && !q; gy++)
            for (let gx = -30; gx < 30 && !q; gx++) {
              const a = scAt(si, gx, gy);
              if (a && a.s === s && a.flip === flip) q = a;
            }
          ok(q, `${s.id}: ${flip ? '뒤집힌' : '바로 선'} 자리를 못 찾음`);
          if (!q || !s.clean) continue;
          const [cx, cy, cw, ch] = s.clean,
            B = {x: q.x + (flip ? s.w - cx - cw : cx), y: q.y + cy, w: cw, h: ch},
            mx = B.x + B.w / 2,
            my = B.y + B.h / 2,
            on = (x, y, im) => x < B.x + B.w && x + im.width > B.x && y < B.y + B.h && y + im.height > B.y,
            blood = () => new Set(BL_IMG.values()),
            P = G.P,
            CX = R(mx - W / 2),
            CY = R(my - H / 2);
          /* 젖은 피가 스님 위에 그려지는가. 화면은 스님을 비춘다 */
          const dI = b.drawImage;
          const run = secs => {
            for (let i = 0; i < secs * 12; i++) {
              G.time += 1 / 12;
              const D = [];
              b.drawImage = (im, x, y) => D.push([im, x + CX, y + CY]);
              drawFallen(CX, CY);
              b.drawImage = dI;
              const S = blood();
              for (const [im, x, y] of D)
                if (S.has(im)) {
                  T.wet++;
                  if (on(x, y, im)) return ok(false, `${s.id} ${gore} ${flip}: 젖은 피가 스님에게 닿음`);
                }
            }
          };
          const marks = () => [...G.blood.values()].flatMap(L => [...L.big, ...L.small]);
          // 2. 스님 위와 둘레 여덟 쪽에서, 퇴마사가 어느 쪽에 있어도
          for (const [kind, o] of [
            ['sikingyeon', {}],
            ['heukho', {elite: true}],
            [STAGES[si].mid, {boss: true}],
            [STAGES[si].boss, {boss: true}]
          ])
            for (const d of [0, 16, 34, 60])
              for (let k = 0; k < 8; k++) {
                const a = (k * Math.PI) / 4,
                  x = mx + Math.cos(a) * d,
                  y = my + Math.sin(a) * d;
                P.x = x + Math.cos(a) * 50; // 스님 쪽으로 튀게
                P.y = y + Math.sin(a) * 50;
                const e = Object.assign(spawnEnemy(kind, x, y, {novr: 1}), {elite: false, boss: false}, o);
                e.x = x;
                e.y = y;
                trFall(e);
                T.kill++;
                G.enemies.length = 0;
                if (k % 4 === 3) run(k === 7 ? 3.4 : 0.5);
              }
          // 3. 피를 밟은 발로 스님 위를 걸어가고, 다친 엘리트가 지나감
          G.wet = 99;
          G.wetC = TRB;
          G.step = null;
          const e = Object.assign(spawnEnemy('heukho', mx - 60, my, {novr: 1}), {elite: true, hp: 1});
          for (let i = -70; i <= 70; i += 5) {
            P.x = e.x = mx + i;
            P.y = my + 2;
            e.y = my - 2;
            run(1 / 12);
          }
          G.enemies.length = 0;
          const M = marks(),
            hit = M.filter(m => on(m.x, m.y, m.im));
          T.big += M.length;
          T.small += [...G.blood.values()].reduce((n, L) => n + L.small.length, 0);
          ok(
            !hit.length,
            `${s.id} ${gore} ${flip ? '뒤집힘' : '바로'}: 스님에게 새겨진 피 ${hit.length} / ${M.length}`
          );
          // 4. 스님에게서 떨어진 곳의 피는 그대로다
          const n0 = marks().length;
          P.x = mx + 250;
          P.y = my;
          const f = spawnEnemy('sikingyeon', mx + 200, my, {novr: 1});
          f.x = mx + 200;
          f.y = my;
          f.elite = false;
          trFall(f);
          G.enemies.length = 0;
          run(0.6);
          T.far += marks().length - n0;
        }
    ok(
      T.kill >= 128 && T.wet > 100 && T.big > 100 && T.small > 20,
      '시험이 피를 충분히 흘리지 않음: ' + JSON.stringify(T)
    );
    ok(T.far >= monks.length * 4 * 2, '떨어진 곳의 피까지 사라짐: ' + T.far);
    // 5. 스님이 없는 막에서는 늘 아니라고 답한다
    for (let st = 0; st < 15; st++) {
      if (monks.some(([si]) => si === st)) continue;
      start(st);
      ok(!scClean(-3000, -3000, 6000, 6000), `${st + 1}막에 깨끗한 자리가 있음`);
    }
    meta.set.gore = 'on';
  }
  console.log(fails.length ? 'FAIL scene_monk\n  ' + fails.slice(0, 12).join('\n  ') : 'PASS scene_monk');
  if (fails.length) process.exitCode = 1;
}
