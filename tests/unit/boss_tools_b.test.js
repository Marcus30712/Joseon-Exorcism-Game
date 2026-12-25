// v23.7 제11~15막 새 기술의 도구: 움직이며 다치게 하는 모양(G.haz) 열, 판의 규칙(G.rule) 아홉, 굽은 띠와 굽은 달리기, 치우기, 그리기
// 설계: docs/superpowers/specs/2026-12-25-11to15-design.md §2·3.2·4·9
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
// @include tests/lib/tale_helpers.js
// @include tests/lib/boss_helpers.js
{
  const need = 'bHaz hazTick bRule ruleTick ruleCalm ruleMove bClear bView bDaze bRun bRibbon coilRoom drawHaz drawRule drawRibbon plantTurn beastTurn'.split(' '),
    none = need.filter(n => {
      try {
        return typeof eval(n) !== 'function';
      } catch (e) {
        return true;
      }
    }),
    has = (t, k) => {
      try {
        return typeof eval(t)[k] === 'function';
      } catch (e) {
        return false;
      }
    },
    SHAPES = 'neck coil square dais tide wall gaze twin wheel icewall'.split(' '),
    RULES = 'ice heat shout flow swirl ferry pits straight score'.split(' ');
  none.push(...SHAPES.filter(k => !has('HAZ', k)).map(k => 'HAZ.' + k), ...RULES.filter(k => !has('RULE', k)).map(k => 'RULE.' + k));
  ok(!none.length, none.join(' · ') + ' 없음');
  if (!none.length) {
    const stage = (o = {}) => bossStage('saja', 0, o.seed || 3, {dx: 160, dy: -120, ...o}),
      near = (a, b, m, d = 0.5) => ok(Math.abs(a - b) <= d, m + ': ' + (+a).toFixed(2) + ' (맞는 값 ' + (+b).toFixed(2) + ')'),
      go = (e, sec, x = 0, y = 0, see) => {
        let sum = 0;
        for (let i = 0; i < Math.round(sec * 60); i++) {
          steer2(x, y);
          e.cd = 1e9;
          sum += bossStep(e);
          if (see) see((i + 1) / 60);
        }
        joy = null;
        return sum;
      },
      /* 나무·바위가 없는 넓은 자리 */
      open = P => {
        for (let k = 1; k < 4000; k++) {
          const x = (k * 137) % 2600,
            y = (k * 211) % 2600;
          let far = true;
          for (let i = -3; i <= 3 && far; i++) for (let j = -3; j <= 3; j++) if (obstAt(Math.floor(x / OT) + i, Math.floor(y / OT) + j)) far = false;
          if (far) return ([P.x, P.y] = [x, y]);
        }
      };
    /* ① 모양: 테 안에서만 다친다. 퇴마사의 몸 크기는 5, 몸통은 발보다 3칸 위 */
    {
      const O = {x: 0, y: 0},
        T = (k, o, t, inn, out) => {
          const h = {k, x: 0, y: 0, on: 0, life: 10, ...o};
          for (const [x, y] of inn) ok(HAZ[k](h, x, y, 5, t) === true, '① ' + k + ' ' + t + '초 (' + x.toFixed(0) + ',' + y.toFixed(0) + ') 맞아야');
          for (const [x, y] of out) ok(!HAZ[k](h, x, y, 5, t), '① ' + k + ' ' + t + '초 (' + x.toFixed(0) + ',' + y.toFixed(0) + ') 안 맞아야');
        },
        at = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
      T('neck', {a: 0, len: 100, life: 3}, 1, [[50, 3], [50, 12], [104, 3]], [[50, 14], [50, -8], [112, 3], [-12, 3]]);
      T('neck', {a: 0, len: 100, life: 3}, 2.85, [[45, 3]], [[70, 3]]); // 끝나기 0.3초 전부터 도로 들어간다
      const coil = {a: 0, dir: 1, r0: 36, pitch: 46, t0: 1.6, t1: 2.6, t2: 6.1};
      T('coil', coil, 1.8, [at(Math.PI, 59), at(0, 36), at(0.4, 85)], [at(Math.PI / 2, 70.5), at(Math.PI, 82 + 13), [0, 0]]);
      T('coil', coil, 0.2, [], [at(Math.PI, 59), at(0, 36)]); // 아직 머리가 오지 않았다
      T('coil', coil, 6.1, [at(0, 36 * 0.28)], [at(0, 36 * 0.28 + 26)]); // 다 조인 뒤
      const sq = {s0: 14, v: 60, u: [0.2, 0.2, 0.2, 0.2]};
      T('square', sq, 1, [[74, 40], [66, 40], [-74, -20], [30 + 12, 74]], [[74, 15], [74, 30], [60, 40], [90, 40], [0, 0]]);
      T('tide', {a: 0, c: 100, on: 1, life: 3}, 0.9, [], [[-400, 0]]);
      T('tide', {a: 0, c: 100, on: 1, life: 3}, 1.8, [[99, 50], [-200, 0]], [[104, 0]]);
      T('tide', {a: 0, c: 100, on: 1, life: 3}, 2.8, [], [[60, 0], [0, 0]]); // 물이 빠졌다
      T('wall', {a: 0, len: 200, w: 20}, 1, [[100, 3], [100, 17]], [[100, 19], [100, -13], [220, 3]]);
      T('gaze', {e: O, a: 0, w: 24}, 1, [[100, -5], [100, 11], [400, -5]], [[100, 13], [-30, -5]]);
      T('twin', {e: O, a: 0, w: 1.02}, 0, [at(-2.2, 100), at(2.2, 56), at(-2.2, 25), at(2.2, 160)], [at(-2.2, 56), at(2.2, 96), at(0, 100), at(-2.2, 180)]);
      T('twin', {e: O, a: 0, w: 1.02}, 2.2 / 1.02, [at(0, 25), at(0, 56)], [at(-2.2, 100)]); // 앞에서 엇갈린다
      T('wheel', {e: O, r: 15}, 1, [[19, 0], [0, -19]], [[21, 0]]);
      T('icewall', {y: 50}, 1, [[0, 46], [500, 80]], [[0, 44]]);
      /* 네모난 대: 밖은 장판만큼, 안은 뱀에게 닿을 때만 */
      const D = {k: 'dais', x: 0, y: 0, w: 84, h: 84, on: 1, life: 10, out: 7};
      ok(HAZ.dais(D, 90, 0, 5, 2) === 7 && HAZ.dais(D, 0, -86, 5, 2) === 7, '① 대 밖은 늪');
      let hit = 0,
        free = 0;
      for (let j = 0; j < 70; j++) {
        const t = j / 10;
        for (let i = 0; i < 4; i++) hit += HAZ.dais(D, ...daisSeg(D, i, 0, t), 5, t) === true;
        free += !HAZ.dais(D, 0, 0, 5, t); // 한가운데로는 뱀이 지나가지 않는다
      }
      ok(hit === 280 && free === 70, '① 대 위의 뱀 넷 ' + [hit, free]);
      const [ax, ay] = daisSeg(D, 0, 0, 2),
        [bx, by] = daisSeg(D, 0, 0, 2.5),
        [cx, cy] = daisSeg(D, 2, 0, 2),
        [dx, dy] = daisSeg(D, 2, 0, 2.5);
      ok((ax * by - ay * bx) * (cx * dy - cy * dx) < 0, '① 두 겹 길을 마주 돈다');
      near(Math.hypot(bx - ax, by - ay) + (ax !== bx && ay !== by ? 99 : 0) > 60 ? 46 : Math.hypot(bx - ax, by - ay), 46, '① 바깥 뱀의 빠르기 92', 20);
    }
    /* ② 게임에서: on 전과 때가 다한 뒤에는 안 다침 · 무적이면 안 다침 · 제 피해 */
    {
      const e = stage(),
        P = G.P,
        rows = [];
      P.iframe = 0;
      const h = bHaz(e, 'wall', 1, {x: P.x - 50, y: P.y - 3, a: 0, len: 100, w: 20, on: 0.5, dmg: 11});
      ok(G.haz[0] === h && h.t === 0, '② bHaz가 돌려주는 것');
      for (let i = 0; i < 90; i++) {
        P.iframe = Math.max(0, P.iframe);
        const d = bossStep(e);
        if (d) rows.push([(i + 1) / 60, Math.round(d)]);
      }
      ok(rows.length >= 1 && Math.abs(rows[0][0] - 0.5) < 0.03 && rows.every(q => q[0] <= 1.02), '② 다치는 때 ' + JSON.stringify(rows));
      ok(!G.haz.length, '② 때가 다하면 사라짐');
      const by = (dmg, o) => {
        const e2 = stage({seed: 4});
        G.P.iframe = o || 0;
        bHaz(e2, 'wheel', 1, {e: {x: G.P.x, y: G.P.y}, r: 15, ...(dmg ? {dmg} : {})});
        return bossStep(e2);
      };
      ok(by(20) > 0 && by(40) > by(20) * 1.7, '② 저마다의 피해 ' + [by(20), by(40)]);
      ok(Math.abs(by(0) - by(bdmg())) < 0.01, '② 따로 없으면 지금 식(bdmg)');
      ok(by(20, 5) === 0, '② 무적이면 안 다침');
      const e3 = stage({seed: 4});
      G.P.iframe = 0;
      bHaz(e3, 'dais', 5, {x: G.P.x + 200, y: G.P.y, w: 84, h: 84, out: 9, dmg: 60});
      const a = bossStep(e3),
        e4 = stage({seed: 4});
      G.P.iframe = 0;
      bHaz(e4, 'wheel', 1, {e: {x: G.P.x, y: G.P.y}, r: 15, dmg: 9});
      near(a, bossStep(e4), '② 대 밖은 장판만큼만', 0.01);
    }
    /* ③ 얼음: 늦게 붙고 늦게 멈춘다. 벽에 막히면 속에 들지 않는다 */
    {
      const e = stage(),
        P = G.P;
      open(P);
      P.iframe = 1e9;
      const x0 = P.x;
      go(e, 0.3, 1);
      const free = P.x - x0;
      const e2 = stage();
      open(G.P);
      G.P.iframe = 1e9;
      const R = bRule(e2, 'ice', 6, {on: 0.1, grip: 2.7, vx: 0, vy: 0});
      const x1 = G.P.x;
      go(e2, 0.1);
      go(e2, 0.3, 1);
      const slow = G.P.x - x1;
      ok(slow < free * 0.55 && slow > 1, '③ 얼음: 늦게 붙음 ' + [free, slow].map(v => v.toFixed(1)));
      go(e2, 1.2, 1);
      ok(R.vx > 55 && R.vx < 63, '③ 얼음: 곧 제 빠르기 ' + R.vx.toFixed(1));
      const x2 = G.P.x;
      go(e2, 1.5);
      const slide = G.P.x - x2;
      ok(slide > 16 && slide < 27, '③ 얼음: 손을 떼도 미끄러짐 ' + slide.toFixed(1));
      ok(Math.abs(R.vx) < 3, '③ 얼음: 끝내 멈춤 ' + R.vx.toFixed(1));
      /* 나무에 부딪히며 미끄러진다 */
      let deep = 0,
        n = 0;
      for (let k = 0; k < 200 && n < 6; k++) {
        const ob = obstAt(20 + k, 31);
        if (!ob) continue;
        n++;
        const e3 = stage({seed: 5}),
          Q = G.P;
        [Q.x, Q.y] = [ob.x - 60, ob.y + 1];
        Q.iframe = 1e9;
        const q = bRule(e3, 'ice', 6, {on: 0, grip: 2.7, vx: 62, vy: 0});
        go(e3, 2, 1, 0, () => {
          for (let i = -1; i <= 1; i++)
            for (let j = -1; j <= 1; j++) {
              const o = obstAt(Math.floor(Q.x / OT) + i, Math.floor(Q.y / OT) + j);
              if (o) deep = Math.max(deep, o.r + Q.r - Math.hypot(Q.x - o.x, Q.y - o.y));
            }
        });
        ok(Number.isFinite(q.vx + q.vy), '③ 얼음: 숫자');
      }
      ok(n === 6 && deep < 0.6, '③ 얼음: 나무 속에 들지 않음 ' + [n, deep.toFixed(2)]);
    }
    /* ④ 겨울과 여름: 한쪽에 2.1초면 다치고, 줄을 오가면 다치지 않는다 */
    {
      const run = (swap, sec = 8) => {
        const e = stage(),
          P = G.P;
        open(P);
        const R = bRule(e, 'heat', 20, {x: P.x - 20, y: P.y, a: 0, w: 0, v: 0, full: 2.1, on: 0.5}),
          at = [];
        for (let i = 0; i < sec * 60; i++) {
          P.iframe = 0;
          if (swap) P.x = R.x + (Math.floor(i / 60 / swap) % 2 ? -20 : 20);
          e.x = P.x + 500; // 보스의 몸에 부딪히지 않게
          e.cd = 1e9;
          if (bossStep(e)) at.push((i + 1) / 60);
        }
        return [at, R, e];
      };
      const [a, R] = run(0);
      near(a[0], 0.5 + 2.1, '④ 한쪽에 서 있으면 2.1초 뒤 다침', 0.05);
      ok(a.length >= 3 && a[1] - a[0] > 1, '④ 다치고 나면 눈금이 내려감 ' + a.map(v => v.toFixed(1)));
      ok(R.v > 0 && R.v <= 1, '④ 여름 쪽은 더워짐');
      ok(!run(1.2)[0].length, '④ 1.2초마다 오가면 다치지 않음');
      const e = stage();
      const q = bRule(e, 'heat', 20, {x: G.P.x, y: G.P.y, a: 1, w: 0.26, v: 0, full: 2.1, on: 0});
      G.P.iframe = 1e9;
      go(e, 2);
      near(q.a, 1.52, '④ 줄이 돈다', 0.02);
    }
    /* ⑤ 꾸짖는 소리: 정한 때에 보스 반대쪽으로 정한 칸만큼. 미리 보여 준 자리와 같다 */
    {
      const e = stage(),
        P = G.P;
      open(P);
      [e.x, e.y] = [P.x - 90, P.y - 30];
      P.iframe = 1e9;
      const [x0, y0] = [P.x, P.y],
        R = bRule(e, 'shout', 1.26, {at: 1, push: 60}),
        [tx, ty] = shoutTo(R, x0, y0);
      go(e, 0.98);
      ok(Math.hypot(P.x - x0, P.y - y0) < 0.01, '⑤ 외치기 전에는 가만히');
      go(e, 0.4);
      near(Math.hypot(P.x - x0, P.y - y0), 60, '⑤ 60칸 밀림', 4);
      ok(Math.hypot(P.x - tx, P.y - ty) < 5, '⑤ 보여 준 자리 ' + [P.x - tx, P.y - ty].map(v => v.toFixed(1)));
      ok(!G.rule, '⑤ 끝남');
    }
    /* ⑥ 물길: 줄마다 번갈아 반대쪽으로, 26~34 */
    {
      const e = stage(),
        P = G.P;
      open(P);
      P.iframe = 1e9;
      const R = bRule(e, 'flow', 30, {y: P.y, dir: 1, sd: 7, on: 0}),
        V = [];
      go(e, 0.8);
      for (let n = -2; n <= 2; n++) {
        open(P);
        P.y = R.y + n * FLOW_H;
        const x = P.x,
          y = P.y;
        ok(flowRow(R, y) === n, '⑥ 줄 번호 ' + flowRow(R, y));
        go(e, 0.5);
        V.push((P.x - x) * 2);
        ok(Math.abs(P.y - y) < 0.01, '⑥ 옆으로만');
      }
      ok(V.every((v, i) => !i || v * V[i - 1] < 0), '⑥ 번갈아 ' + V.map(v => v.toFixed(0)));
      ok(V.every(v => Math.abs(v) > 25 && Math.abs(v) < 35), '⑥ 빠르기 ' + V.map(v => v.toFixed(0)));
    }
    /* ⑦ 소용돌이: 가운데를 돌며 조금씩 끌려든다. 멀면 닿지 않는다 */
    {
      const e = stage(),
        P = G.P;
      open(P);
      P.iframe = 1e9;
      const R = bRule(e, 'swirl', 30, {x: P.x - 80, y: P.y, dir: 1, v: 40, on: 0});
      go(e, 1);
      const a = Math.atan2(P.y - R.y, P.x - R.x),
        d = Math.hypot(P.y - R.y, P.x - R.x);
      near(a * 80, 40, '⑦ 1초에 40칸쯤 돈다', 5);
      ok(d < 78 && d > 60, '⑦ 끌려듦 ' + d.toFixed(1));
      R.dir = -1;
      const a1 = Math.atan2(P.y - R.y, P.x - R.x);
      go(e, 0.5);
      ok(Math.atan2(P.y - R.y, P.x - R.x) < a1, '⑦ 반대로도 돈다');
      /* 그린 물은 반지름 168칸이다. 물 밖에서는 돌지도 끌리지도 않는다 */
      const pull = d => Math.hypot(...swirlV(R, R.x + d, R.y));
      ok(pull(160) > 30, '⑦ 물 안에서는 돈다 ' + pull(160).toFixed(1));
      ok([181, 220, 260, 400].every(d => pull(d) === 0), '⑦ 물 밖에서는 끌리지 않음 ' + [181, 220, 260, 400].map(d => pull(d).toFixed(1)));
    }
    /* ⑧ 나룻배: 물은 젖을수록 아프고 느리다. 배 위는 안전하고 배가 싣고 간다 */
    {
      const run = (dx, sec = 3) => {
        const e = stage(),
          P = G.P;
        open(P);
        const R = bRule(e, 'ferry', 20, {L: [{x: P.x, y: P.y, a: 0.3, s: 2.2, from: [-230, 0]}], on: 1, vx: 11, vy: 0, wet: 0}),
          at = [];
        P.x += dx;
        const x = P.x;
        let slow = 0,
          early = 0,
          moved = 0;
        for (let i = 0; i < sec * 60; i++) {
          P.iframe = 0;
          e.x = P.x + 500;
          e.cd = 1e9;
          const d = bossStep(e);
          if (d) at.push([(i + 1) / 60, d]);
          if (P.slowT > 0) (slow++, i < 126 && early++); // 2.1초까지는 배가 떠 있다
          if (i === 119) moved = P.x - x;
        }
        return {at, slow, early, moved, R};
      };
      const on = run(0),
        off = run(120);
      ok(!on.at.filter(q => q[0] < 2.2).length && !on.at.some(q => q[0] < 2.3), '⑧ 배 위는 안전 ' + JSON.stringify(on.at.slice(0, 2)));
      ok(!on.early && off.early > 60, '⑧ 배 위에서는 느려지지 않음 ' + [on.early, off.early]);
      near(on.moved, 11 * (2 - 0.3), '⑧ 배가 싣고 간다', 2);
      ok(on.at.length && on.at[0][0] > 2.2, '⑧ 가라앉으면 물속');
      ok(off.at.length && Math.abs(off.at[0][0] - 1) < 0.05 && Math.abs(off.at[1][0] - off.at[0][0] - 0.55) < 0.05, '⑧ 물속은 0.55초마다 ' + off.at.map(q => q[0].toFixed(2)));
      ok(off.slow > 100, '⑧ 물속에서는 느려짐 ' + off.slow);
      const R = on.R,
        l = {x: 100, y: 50, a: 2, s: 5, from: [-230, 0]};
      ok(boatAt(R, l, 0)[0] < -60 && Math.abs(boatAt(R, l, 2)[0] - (100 + 22)) < 0.01, '⑧ 배가 와 닿는 때');
      ok(!boatOn(R, l, ...boatAt(R, l, 1), 1) && boatOn(R, l, ...boatAt(R, l, 3), 3) && !boatOn(R, l, ...boatAt(R, l, 5.1), 5.1), '⑧ 닿은 뒤부터 가라앉을 때까지만');
    }
    /* ⑨ 구덩이: 밟으면 메워지고, 때가 되면 end를 한 번 부른다 */
    {
      const e = stage(),
        P = G.P;
      open(P);
      P.iframe = 1e9;
      let n = 0,
        left = null;
      const R = bRule(e, 'pits', 2, {
        L: [
          {x: P.x + 40, y: P.y, ok: 0},
          {x: P.x - 60, y: P.y, ok: 0}
        ],
        end: q => (n++, (left = q.L.filter(l => !l.ok).length))
      });
      go(e, 1, 1);
      ok(R.L[0].ok > 0.3 && R.L[0].ok < 0.7 && !R.L[1].ok, '⑨ 밟은 것만 메워짐 ' + R.L.map(l => l.ok));
      go(e, 1.5);
      ok(n === 1 && left === 1 && !G.rule, '⑨ 끝날 때 한 번 ' + [n, left]);
    }
    /* ⑩ 곧은 걸음: 50칸을 곧게 걸으면, 또는 1.2초를 서 있으면. 순간 이동은 걸은 것이 아니다 */
    {
      const run = (drive, sec = 3, o = {}) => {
        const e = stage(),
          P = G.P,
          B = [];
        open(P);
        P.iframe = 1e9;
        const R = bRule(e, 'straight', 30, {a: null, len: 0, still: 0, on: 0, max: 50, bite: (q, still) => B.push([G.time, !!still, q.a, q.len]), ...o}),
          t0 = G.time;
        for (let i = 0; i < sec * 60; i++) {
          drive(i, P);
          e.cd = 1e9;
          bossStep(e);
        }
        joy = null;
        return [B.map(q => [q[0] - t0, ...q.slice(1)]), R];
      };
      const [a] = run(() => steer2(0.6, 0.8), 2);
      ok(a.length === 2 && !a[0][1], '⑩ 곧게 걸으면 ' + a.length + '번');
      near(a[0][0], 50 / 62, '⑩ 50칸에', 0.08);
      near(a[0][2], Math.atan2(0.8, 0.6), '⑩ 걷던 쪽', 0.05);
      ok(!run(i => steer2(...[[1, 0], [0, 1], [-1, 0], [0, -1]][Math.floor(i / 30) % 4]), 4)[0].length, '⑩ 0.5초마다 꺾으면 물지 않음');
      const s = run(() => steer2(0, 0), 2)[0];
      ok(s.length === 1 && s[0][1] && Math.abs(s[0][0] - 1.2) < 0.05, '⑩ 가만히 서 있으면 ' + JSON.stringify(s));
      const blink = run((i, P) => {
        steer2(...[[1, 0], [0, 1], [-1, 0], [0, -1]][Math.floor(i / 30) % 4]);
        if (i % 40 === 20) P.x += 80;
      }, 4)[0];
      ok(!blink.length, '⑩ 순간 이동은 세지 않음 ' + blink.length);
      ok(!run(() => steer2(1, 0), 0.9, {on: 1})[0].length, '⑩ 시작하기 전에는 재지 않음');
    }
    /* ⑪ 춤사위: 박자마다 0.62초 전에 바닥이 붉어진다 */
    {
      const e = stage(),
        P = G.P,
        t0 = G.time;
      P.iframe = 1e9;
      bRule(e, 'score', 6, {x: P.x, y: P.y, seq: ['L', 'I', 'O'], beat: 1, lead: 1.1, i: 0});
      const L = [],
        w0 = warn;
      warn = q => {
        w0(q);
        L.push({...G.warns[G.warns.length - 1], at: G.time - t0});
      };
      go(e, 5);
      warn = w0;
      ok(L.length === 3, '⑪ 셋 ' + L.length);
      L.forEach((w, i) => {
        near(w.at + w.t, 1.1 + (i + 1), '⑪ ' + (i + 1) + '번째 박자에 터짐', 0.04);
        near(w.t, 0.62, '⑪ 예고', 0.001);
      });
      /* 그림의 붉은 쪽 = 실제로 터지는 쪽. 가운데에서 본 [왼, 오른, 위, 아래, 한가운데, 먼 곳] */
      const SPOT = [[-30, 0], [30, 0], [0, -30], [0, 30], [0, 0], [70, 0]],
        /* 반쪽을 치는 것은 가운데 줄이 경계라 맞은편끼리만 본다(-는 보지 않음) */
        WANT = {L: '10----', R: '01----', U: '--10--', D: '--01--', I: '111110', O: '000001'};
      for (const m in WANT) {
        G.warns.length = 0;
        danceHit({x: P.x, y: P.y}, m);
        const w = G.warns[0],
          hit = SPOT.map(([dx, dy]) => {
            const [x, y] = [P.x + dx, P.y + dy];
            return +(w.kind === 'arc' ? arcHit(w, x, y, 0) : w.kind === 'line' ? segDist(x, y, w.x, w.y, w.x + Math.cos(w.a) * w.len, w.y + Math.sin(w.a) * w.len) < w.w / 2 : Math.hypot(x - w.x, y - w.y) < w.r);
          }).join('');
        ok([...WANT[m]].every((c, i) => c === '-' || c === hit[i]), '⑪ ' + m + ' 터지는 쪽 ' + hit);
        /* 그림: 18칸 네모 안에서 붉게 칠한 자리 */
        const red = [],
          f0 = b.fillRect,
          a0 = b.arc;
        b.fillRect = (x, y, w1, h1) => b.fillStyle === '#d8301c' && red.push([x, y, w1, h1]);
        b.arc = (x, y) => red.push(['원', b.fillStyle]);
        danceIcon(m, 0, 0, 18);
        b.fillRect = f0;
        b.arc = a0;
        const pic = {L: '0,0,9,18', R: '9,0,9,18', U: '0,0,18,9', D: '0,9,18,9', I: '원,#d8301c', O: '0,0,18,18|원,#f4ecd4'}[m];
        ok(red.join('|') === pic, '⑪ ' + m + ' 그림의 붉은 데 ' + red.join('|'));
      }
      G.warns.length = 0;
    }
    /* ⑫ 규칙은 한 번에 하나 · 남의 것은 치우지 않음 · 끊기면 end를 부르지 않음 · 되살아나면 쌓인 것만 지움 */
    {
      const e = stage(),
        other = {x: 0, y: 0};
      let n = 0;
      bRule(e, 'pits', 5, {L: [], end: () => n++});
      const R = bRule(e, 'heat', 5, {x: 0, y: 0, a: 0, w: 0, v: 0.7, full: 2, on: 0});
      ok(G.rule === R, '⑫ 하나뿐');
      bHaz(e, 'wall', 5, {x: 0, y: 0, a: 0, len: 10, w: 5});
      bHaz(other, 'wall', 5, {x: 0, y: 0, a: 0, len: 10, w: 5});
      bossHold(other);
      ok(G.rule === R && G.haz.length === 1 && G.haz[0].e === e, '⑫ 남의 것은 그대로 ' + G.haz.length);
      bossHold();
      ok(G.rule === R && R.v === 0 && G.haz.length === 1, '⑫ 되살아나면 눈금만 0으로 ' + R.v);
      for (const [k, o, f] of [
        ['ferry', {L: [], wet: 0}, q => q.wet >= 1],
        ['shout', {at: 1, push: 60}, q => q.push === 0],
        ['straight', {a: 1, len: 40, still: 1}, q => q.a === null && !q.len && !q.still]
      ]) {
        const q = bRule(e, k, 5, o);
        bossHold();
        ok(G.rule === q && f(q), '⑫ 되살아나면 ' + k);
      }
      bRule(e, 'pits', 5, {L: [], end: () => n++});
      bossHold(e);
      ok(!G.rule && !G.haz.length && !n, '⑫ 끊기면 제 것은 모두 사라짐 ' + [!!G.rule, G.haz.length, n]);
      /* 새 등불 셋도 */
      for (const f of ['flip', 'wing', 'night']) {
        G.lamp = {t: 1, max: 1, L: [{x: 0, y: 0, r: 20}], [f]: 1};
        bossHold(e);
        ok(!G.lamp, '⑫ 등불 ' + f + ' 치움');
      }
    }
    /* ⑬ 새 출정 · 다음 막 · 설화의 다음 막으로 넘어가면 사라짐 */
    {
      const up = () => {
          const e = stage({seed: 8});
          bRule(e, 'ice', 9, {on: 0, grip: 2.7, vx: 40, vy: 0});
          bHaz(e, 'wheel', 9, {r: 15});
          return e;
        },
        gone = m => ok(!G.rule && G.haz.length === 0, '⑬ ' + m + ' 뒤에 남음 ' + [!!G.rule, G.haz.length]);
      up();
      newGame('seonbi', null, 0, 'normal', 'normal');
      show(null);
      gone('새 출정');
      up();
      nextStage();
      gone('다음 막');
      let e = up();
      bossClear(e);
      gone('변신');
      e = up();
      kill(e);
      gone('쓰러짐');
      meta.tale.frag = {woochi: 3, jiha: 3, bari: 3};
      taleStart('woochi');
      show(null);
      bRule({}, 'ice', 9, {on: 0, grip: 2.7, vx: 40, vy: 0});
      G.haz = [{k: 'wheel', e: {x: 0, y: 0}, t: 0, life: 9, on: 0, r: 5}];
      taleAct(1);
      gone('설화의 다음 막');
    }
    /* ⑭ 굽은 달리기와 굽은 띠 */
    {
      const e = stage(),
        P = G.P,
        at = d => [P.x - 100 + d, P.y - 60 + Math.sin(d / 20) * 30],
        T = [];
      P.iframe = 1e9;
      bRun(e, at, 200, 300, (x, y) => T.push([x, y]));
      let off = 0,
        n = 0;
      while (e.dash && n++ < 200) {
        const d0 = e.dash;
        e.cd = 1e9;
        bossStep(e);
        const [x, y] = at(d0.d);
        off = Math.max(off, Math.hypot(e.x - x, e.y - y));
      }
      near(n / 60, 200 / 300, '⑭ 달리는 시간', 0.05);
      ok(off < 1, '⑭ 굽은 길 위로 달림 ' + off.toFixed(2)); // 걷는 한 걸음까지
      ok(T.length === 11 && T.every(([x, y]) => Math.abs(y - at(x - P.x + 100)[1]) < 0.01), '⑭ 지나간 자리 ' + T.length);
      G.warns.length = 0;
      const Q = [0, 40, 80, 120].map(at);
      let cb = 0;
      bRibbon(Q, 30, 1, 0.05, {col: '#8f7ad8'}, () => cb++);
      ok(G.warns.length === 3 && G.warns.every((w, i) => w.w === 30 && w.kind === 'line' && Math.abs(w.t - (1 + 0.05 * i)) < 1e-9 && w.rib === G.warns[0].rib && w.n === i), '⑭ 띠의 마디 ' + G.warns.length);
      ok(G.warns.every((w, i) => Math.hypot(w.x - Q[i][0], w.y - Q[i][1]) < 0.01 && Math.hypot(w.x + Math.cos(w.a) * w.len - Q[i + 1][0], w.y + Math.sin(w.a) * w.len - Q[i + 1][1]) < 3.01), '⑭ 마디가 이어짐');
      ok(typeof G.warns[0].on2 === 'function' && !G.warns[1].on2, '⑭ 부르는 것은 첫 마디만');
    }
    /* ⑮ 되풀이 기술은 제가 건 규칙이 풀린 뒤에 끝난다 */
    {
      const e = stage(),
        S = bRep('시험', 1, 1, 0.2, 0, () => bRule(e, 'shout', 1.5, {at: 1, push: 0}));
      let t = 0;
      S.start(e);
      G.P.iframe = 1e9;
      while (!S.tick(e, 1 / 60) && t < 5) {
        if (G.rule) ruleTick(1 / 60, G.P.x, G.P.y);
        t += 1 / 60;
      }
      near(t, 0.12 + 1.5, '⑮ 끝나는 때', 0.06);
    }
    /* ⑯ 자리 고르기: 나무·바위 속이 아닌 자리, 화면 안의 네모, 똬리의 나가는 길 */
    {
      stage();
      let bad = 0;
      for (let i = 0; i < 400; i++) {
        const [x, y] = bClear((i * 37) % 900, (i * 91) % 900);
        const q = {x, y};
        pushOut(q, 11.5);
        if (Math.hypot(q.x - x, q.y - y) > 0.5) bad++;
      }
      ok(bad <= 4, '⑯ bClear ' + bad + '/400');
      const [W0, H0] = [W, H];
      [W, H] = [195, 422];
      const v = bView(112),
        q = bView(60);
      [W, H] = [W0, H0];
      ok(v[0] === 85.5 && v[1] === 112 && q[0] === 60, '⑯ bView ' + v);
      const O = {r0: 36, pitch: 46, a: 0, dir: 1},
        P = G.P;
      open(P);
      ok(coilRoom({...O, x: P.x, y: P.y}) === 23, '⑯ 빈 터의 똬리 길');
      let tight = 0;
      for (let k = 0; k < 60; k++) {
        const ob = obstAt(20 + k, 31);
        if (ob) tight = Math.max(tight, 23 - coilRoom({...O, x: ob.x - Math.cos(1.2) * 68, y: ob.y - Math.sin(1.2) * 68}));
      }
      ok(tight > 20, '⑯ 길 위의 나무를 알아봄 ' + tight.toFixed(1));
    }
    /* ⑱ 끊긴 기술의 장판은 걷힌다. 되살아날 때는 기술이 이어지므로 그대로 */
    {
      const e = stage(),
        other = {};
      G.ezones.length = 0;
      for (const o of [{hold: e}, {hold: other}, {}]) bZone(0, 0, 10, 5, '#ffffff', o);
      bossHold();
      ok(G.ezones.length === 3, '⑱ 되살아날 때 남은 장판 ' + G.ezones.length);
      bossHold(e);
      ok(G.ezones.length === 2 && !G.ezones.some(z => z.hold === e), '⑱ 끊긴 뒤 남은 장판 ' + G.ezones.length);
    }
    /* ⑲ 지쳐 멈춘 보스는 정말 멈춘다. 기술이 끊기면 다시 걷는다 */
    {
      const e = stage(),
        walk = sec => {
          const [x, y] = [e.x, e.y];
          G.P.iframe = 1e9;
          go(e, sec);
          return Math.hypot(e.x - x, e.y - y);
        };
      ok(walk(0.5) > 5, '⑲ 여느 때는 걷는다');
      bDaze(e, 1);
      const a = walk(0.95),
        c = (walk(0.1), walk(0.5));
      ok(a < 0.01 && c > 5, '⑲ 멈춘 동안 걸은 칸 ' + a.toFixed(2) + ', 그 뒤 ' + c.toFixed(2));
      bDaze(e, 9);
      bossHold(e);
      ok(walk(0.5) > 5, '⑲ 끊기면 다시 걷는다');
    }
    /* ⑳ 네모 물결은 on초까지 제자리에서 기다린 뒤에 번진다 */
    {
      const h = {s0: 14, v: 60, on: 0.7},
        S = [0, 0.69, 0.7, 1.7].map(t => sqHalf(h, t));
      ok(S.every((s, i) => Math.abs(s - [14, 14, 14, 74][i]) < 0.01), '⑳ 네모의 크기 ' + S.map(s => s.toFixed(1)));
    }
    /* ㉑ 차례표에서 밝은 카드 = 다음에 터질 춤사위 */
    {
      const e = stage(),
        P = G.P,
        R = bRule(e, 'score', 9, {x: P.x, y: P.y, seq: ['L', 'I', 'O', 'R'], beat: 1, lead: 1.1, i: 0}),
        lit = t => {
          const L = [],
            f0 = b.fillRect;
          R.t = t;
          R.i = R.seq.filter((_, i) => t >= R.lead + (i + 1) * R.beat - DANCE_WARN).length; // 게임에서처럼: 예고를 이미 깐 수
          b.fillRect = (x, y, w1, h1) => w1 === 24 && h1 === 23 && L.push(x);
          RD.score[1](R);
          b.fillRect = f0;
          return L;
        },
        x0 = lit(1.2)[0];
      let bad = [];
      for (let i = 0; i < 4; i++)
        for (const d of [-0.95, -0.61, -0.3, -0.02]) {
          const L = lit(R.lead + (i + 1) * R.beat + d);
          if (L.length !== 1 || Math.round((L[0] - x0) / 24) !== i) bad.push(i + 1 + '번째 ' + -d + '초 전');
        }
      ok(!bad.length, '㉑ 엉뚱한 카드가 밝음: ' + bad.slice(0, 5));
      ok(!lit(R.lead + 4 * R.beat + 0.1).length, '㉑ 다 터진 뒤에는 밝은 카드가 없음');
    }
    /* ㉒ 얼음은 번지는 동안에만 둥글다. 다 번진 뒤에는 멀리 미끄러져 가도 끝이 없다 */
    {
      const e = stage(),
        R = bRule(e, 'ice', 6, {on: 0.9, grip: 2.7, vx: 0, vy: 0, ox: e.x - 600, oy: e.y}),
        cut = t => {
          let n = 0;
          const c0 = b.clip;
          b.clip = () => n++;
          R.t = t;
          RD.ice[0](R);
          b.clip = c0;
          return n;
        };
      ok(cut(0.4) === 1 && cut(2) === 0, '㉒ 얼음의 끝 ' + [cut(0.4), cut(2)]);
    }
    /* ⑰ 그리기: 모든 모양과 규칙을 처음부터 끝까지 그려도 판의 난수를 쓰지 않고 판이 바뀌지 않는다 */
    {
      const e = stage(),
        P = G.P,
        r0 = RNG;
      let used = 0;
      RNG = () => (used++, r0());
      const H1 = {
          neck: {a: 1, len: 100, n: 3},
          coil: {a: 1, dir: -1, r0: 36, pitch: 46, t0: 1, t1: 1.6, t2: 3},
          square: {s0: 14, v: 60, u: [0.2, 0.3, 0.2, 0.3]},
          dais: {w: 84, h: 84, out: 9},
          tide: {a: 1, c: P.x * Math.cos(1) + P.y * Math.sin(1) + 30},
          wall: {a: 1, len: 300, w: 20, n: 2},
          gaze: {a: 2, w: 24},
          twin: {a: 1, w: 1.02},
          wheel: {r: 15},
          icewall: {y: P.y + 60}
        },
        R1 = {
          ice: {on: 0.5, grip: 2.7, vx: 30, vy: 10, ox: e.x, oy: e.y},
          heat: {x: P.x, y: P.y, a: 1, w: 0.2, v: 0.8, full: 2, on: 0.5},
          shout: {at: 1.5, push: 60},
          flow: {y: P.y, dir: 1, sd: 3, on: 0.5},
          swirl: {x: P.x + 60, y: P.y, dir: 1, v: 40, on: 0.5},
          ferry: {L: [{x: P.x, y: P.y, a: 0.3, s: 2.4, from: [-230, 0]}, {x: P.x + 60, y: P.y, a: 1.4, s: 9, from: [230, 0]}], on: 0.5, vx: 11, vy: 0, wet: 0},
          pits: {L: [{x: P.x + 40, y: P.y, ok: 0}, {x: P.x - 40, y: P.y, ok: 0.4}]},
          straight: {a: 1, len: 30, still: 0, on: 0, max: 50, bite: () => {}},
          score: {x: P.x, y: P.y, seq: ['L', 'R', 'U', 'D', 'I', 'O'], beat: 1, lead: 1, i: 1}
        },
        sum = () => JSON.stringify([P.x, P.y, P.hp, e.x, e.y, G.haz, G.rule, G.warns.length, G.ebul.length], (k, v) => (k === 'e' ? 0 : v));
      let same = true;
      const draw = tag => {
        const a = sum();
        try {
          render();
        } catch (err) {
          ok(false, '⑰ ' + tag + ' 그리다 멈춤: ' + err.message);
        }
        if (sum() !== a) (same = false), ok(false, '⑰ ' + tag + ' 그리기가 판을 바꿈');
      };
      for (const low of [false, true]) {
        const L0 = LOW;
        LOW = low;
        for (const k of SHAPES)
          for (const t of [0.1, 0.6, 1.4, 2.9]) {
            G.rule = null;
            G.haz = [{k, e, x: P.x - 40, y: P.y - 30, t, on: 0.5, life: 3, dmg: 10, ...H1[k]}];
            draw(k + ' ' + t);
          }
        G.haz = [];
        for (const k of RULES)
          for (const t of [0.1, 0.6, 1.4, 2.9]) {
            G.rule = {k, e, t, life: 3, ...R1[k]};
            draw(k + ' ' + t);
          }
        G.rule = null;
        for (const o of [{flip: 1}, {wing: e}, {night: 1}]) {
          G.lamp = {t: 0.6, max: 2, L: [{x: P.x, y: P.y, r: 30}], ...o};
          draw('등불 ' + Object.keys(o));
        }
        G.lamp = null;
        LOW = L0;
      }
      bRibbon([[P.x, P.y], [P.x + 30, P.y + 10], [P.x + 60, P.y]], 30, 1, 0.05, {col: '#8f7ad8'});
      bBeam(P.x, P.y, 0, 100, 26, 1, {dmg: 0, thin: 1, wide: 1, col: '#ffd070'});
      draw('띠와 넓은 점선');
      RNG = r0;
      ok(!used, '⑰ 그리며 쓴 난수 ' + used);
    }
  }
}
console.log(fails.length ? 'FAIL | ' + fails.slice(0, 16).join(' | ') + (fails.length > 16 ? ' | … ' + fails.length + '개' : '') : 'PASS boss_tools_b');
if (fails.length) process.exitCode = 1;
