// v23.6 제9~10막 막 보스의 새 기술 열둘: 숫자가 설계서 §3.2와 같은지, 끝나는지, 끊겨도 남는 것이 없는지, 피할 수 있는지. 그슨대의 바뀐 필살기 자리
// 설계: docs/superpowers/specs/2026-12-25-6to10-design.md §3
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
// @include tests/lib/tale_helpers.js
// @include tests/lib/boss_helpers.js
// @include tests/lib/skill_checks.js
{
  const NEW = {
    redRope: ['saja', 1],
    ghostRide: ['saja', 1],
    callName: ['saja', 1],
    mirrorLight: ['saja', 2],
    redTags: ['saja', 2],
    yellowRoad: ['saja', 2],
    darkEyes: ['geuseunde', 1],
    shadowPlay: ['geuseunde', 1],
    oldTales: ['geuseunde', 1],
    rankStones: ['geuseunde', 2],
    sundial: ['geuseunde', 2],
    sunMoon: ['geuseunde', 2]
  };
  const none = Object.keys(NEW).filter(k => !BSK[k]);
  ok(!none.length, none.map(k => 'BSK.' + k).join(' · ') + ' 없음');
  if (!none.length) {
    const {isLine, isArc, isDot, eq, times, mid, end, side, gap, turn, sorted, size, half, VIEWS, suite} = KIT;
    const stage = (k, seed = 11, o) => bossStage(NEW[k][0], NEW[k][1], seed, o),
      log = (k, o) => skillLog(stage(k), k, {max: 18, ...o}),
      all = (A, f) => A.every(f),
      list = A => A.map(v => (typeof v === 'number' ? +v.toFixed(2) : v)).join(', ');
    const SPEC = {
      /* ---------- 제9막 저승사자 ---------- */
      redRope(k, D) {
        const L = log(k),
          W = waves(L.w);
        ok(W.length === 4 && all(W, g => g.length === 1), k + ' 네 번 (' + W.length + ')');
        times(W, 0.12, 1.05, k);
        ok(all(L.w, w => isLine(w) && w.w === 17 && w.len === 235 && Math.abs(w.max - 0.95) < 0.01 && Math.abs(w.dmg - D * 0.7) < 0.01), k + ' 폭 17 길이 235 예고 0.95 피해 0.7배');
        ok(all(L.w, w => Math.abs(side(w, G.P)) < 0.5), k + ' 퇴마사를 겨눔');
        /* 맞으면 그 자리 30칸에 3초 묶인다. 안 맞으면 묶이지 않는다 */
        const e = stage(k, 5);
        e.act = k;
        BSK[k].start(e);
        let hit = 0;
        for (let i = 0; i < 90 && !G.tie; i++) {
          G.P.iframe = 0;
          if (bossStep(e)) hit++;
        }
        ok(hit === 1 && G.tie && G.tie.r === 30 && G.tie.t > 2.9 && G.tie.max === 3 && gap([G.tie.x, G.tie.y], [G.P.x, G.P.y]) < 0.01, k + ' 맞은 자리에 묶임');
        const e2 = stage(k, 5);
        e2.act = k;
        BSK[k].start(e2);
        for (let i = 0; i < 90; i++) {
          G.P.iframe = 1e9;
          bossStep(e2);
        }
        ok(!G.tie, k + ' 무적이면 묶이지 않음');
        /* 네 줄 모두 묶는다(마지막 줄도). 쉬움에서도 */
        for (const diff of ['normal', 'easy']) {
          const e = stage(k, 5, {diff});
          e.act = k;
          BSK[k].start(e);
          let n = 0;
          for (let i = 0; i < 60 * 9 && e.act; i++) {
            G.P.iframe = 0;
            bossStep(e);
            if (G.tie) {
              n++;
              G.tie = null;
            }
          }
          ok(n === 4, k + ' ' + diff + ' 네 줄 모두 맞으면 묶음 (' + n + ')');
        }
        /* 필살기로 끊긴 뒤에 남은 줄은 다치게 할 뿐 묶지 않는다 */
        {
          let tied = 0,
            hurt = 0;
          for (let t = 0.15; t < 4.4; t += 0.2) {
            const e = stage(k, 5);
            e.act = k;
            BSK[k].start(e);
            for (let i = 0; i < t * 60 && e.act; i++) {
              G.P.iframe = 1e9;
              bossStep(e);
            }
            G.tie = null;
            e.ults = [1];
            bossStep(e);
            ok(e.act === BOSS.saja.p2.ult.sk, k + ' 필살기로 넘어감');
            const u = BSK[e.act].tick;
            BSK[e.act].tick = () => false; // 필살기의 것이 섞이지 않게
            for (let i = 0; i < 70; i++) {
              G.P.iframe = 0;
              if (bossStep(e)) hurt++;
              if (G.tie) tied++;
            }
            BSK[e.act].tick = u;
          }
          ok(hurt > 5 && !tied, k + ' 끊긴 뒤 남은 줄에 묶임 ' + tied + ' (맞음 ' + hurt + ')');
        }
        /* 쓰러졌다가 부적·회생으로 살아나면 풀려 있고, 철갑이나 껍데기가 막아 주면 묶이지 않는다 */
        for (const how of ['부적', '회생', '철갑', '껍데기']) {
          const e = stage(k, 5),
            P = G.P;
          e.act = k;
          BSK[k].start(e);
          let n = 0,
            tied = 0;
          G.jw = {cd50: 1e9, cd20: 1e9}; // 전우치가 먼저 살려 내지 않게
          for (let i = 0; i < 80; i++) {
            G.spawnT = G.eliteT = G.potT = 1e9;
            G.queue.length = 0;
            P.iframe = n ? 1e9 : 0;
            P.maxHp = 100;
            P.hp = Math.min(P.hp, 100);
            if (how === '부적' || how === '회생') {
              if (!n) P.hp = 1;
              P.revive = !n && how === '부적' ? 1 : 0;
              if (!n && how === '회생' && !G.weapons.length) G.weapons.push({id: 'hoesaeng', lv: 1, t: 0});
            } else if (how === '철갑') G.guardT = 5;
            else if (!n) [P.shieldCd, P.shieldT] = [30, 0];
            const h = P.hp;
            update(1 / 60);
            if (P.hp > h + 5 || P.shieldT > 20) n++;
            if (G.tie) tied++;
          }
          ok((how === '철갑' || n > 0) && !G.over && !tied, k + ' ' + how + ': 묶여 있음 ' + tied + '장면 (일어난 일 ' + n + ')');
          G.guardT = 0;
        }
      },
      ghostRide(k) {
        for (const [w, h, z] of VIEWS) {
          size(w, h, z);
          const [hw, hh] = half();
          const R1 = Math.min(104, hw - 8);
          let ghost = 0,
            lo = 1e9,
            hi = 0,
            top = 0,
            x0,
            y0;
          const L = log(k, {
              see: (t, e, L) => {
                const F = L.b.filter(b => b.spr === 'bfire' && b.q.life > 0);
                x0 ??= G.P.x;
                y0 ??= G.P.y;
                if (F.length && F.every(b => b.q.ghost)) ghost = t;
                for (const b of F) (lo = Math.min(lo, Math.abs(b.q.x - x0))), (hi = Math.max(hi, Math.abs(b.q.x - x0))), (top = Math.max(top, Math.abs(b.q.y - y0)));
              }
            }),
            F = L.b.filter(b => b.spr === 'bfire'),
            W1 = waves(L.w);
          eq(hi, R1, k + ' ' + w + ': 불 고리의 반지름은 화면 안', 1);
          ok(top <= hh - 6, k + ' ' + w + '×' + h + (z || '') + ': 불 고리의 위아래가 화면 안 (' + top.toFixed(0) + ' / ' + hh + ')');
          ok(F.length === 30 && all(F, b => b.q.hold), k + ' 불 서른, 끊기면 사라짐 (' + F.length + ')');
          eq(ghost, 0.95, k + ' 0.95초 뒤부터 뜨거움', 0.04);
          /* 고리는 틈이 없다 */
          const g = Math.max(...F.map((b, i) => gap([b.x, b.y], [F[(i + 1) % 30].x, F[(i + 1) % 30].y])));
          ok(g < 2 * (6 + G.P.r) + 1, k + ' 불 사이로 빠져나갈 수 없음 (' + g.toFixed(1) + ')');
          ok(W1.length === 3 && all(L.w, w => isLine(w) && w.w === 30 && w.len === 252 && Math.abs(w.max - 1) < 0.01), k + ' 세 번 가로지름, 폭 30 예고 1초 (' + W1.length + ')');
          times(W1, 1.1, 1.1, k);
          ok(all(L.w, w => Math.abs(side(w, G.P)) < 0.5), k + ' 퇴마사를 지나감');
        }
        size(800, 600);
      },
      callName(k) {
        const C = [];
        const L = log(k, {
            see: (t, e, L) => {
              if (G.nameCall && !C.some(c => c.ref === G.nameCall)) C.push({ref: G.nameCall, at: t, max: G.nameCall.max, txt: G.nameCall.txt});
            }
          }),
          W = waves(L.w);
        ok(C.length === 3, k + ' 세 번 (' + C.length + ')');
        C.forEach((c, i) => eq(c.max, 2.2 - 0.15 * i, k + ' ' + (i + 1) + '번째 부르기까지'));
        ok(all(C, c => c.txt === CHARS.seonbi.name + ' 아무개!'), k + ' 부르는 말 ' + (C[0] && C[0].txt));
        ok(W.map(g => g.length).join() === '1,4,6', k + ' 그 전에 오라 1 · 4 · 6줄 (' + W.map(g => g.length) + ')');
        ok(all(L.w, w => isLine(w) && w.w === 15 && Math.abs(w.max - 1.05) < 0.01), k + ' 폭 15 예고 1.05');
        W.forEach((g, i) => ok(g[0].max < C[i].max - 0.7, k + ' 오라가 지나간 뒤에 부름'));
        eq(L.end - C[2].at, C[2].max, k + ' 마지막 이름까지 이어짐', 0.6);
        /* 다른 퇴마사는 제 직업으로 불린다 */
        newGame('mudang', null, 0, 'normal', 'normal', 3);
        show(null);
        G.stage = 8;
        G.enemies.length = 0;
        spawnBoss('saja', false);
        const e = G.boss;
        e.act = k;
        BSK[k].start(e);
        for (let i = 0; i < 40; i++) {
          G.P.iframe = 1e9;
          bossStep(e);
        }
        ok(G.nameCall && G.nameCall.txt === CHARS.mudang.name + ' 아무개!', k + ' 무당은 무당으로 (' + (G.nameCall && G.nameCall.txt) + ')');
        /* 부르는 차사는 화면 안에 선다 */
        for (const [w, h, z] of VIEWS) {
          size(w, h, z);
          const [hw, hh] = half();
          let out = 0,
            n = 0;
          log(k, {
            see: () => {
              for (const f of G.bits)
                if (f.spr === 'reaper') {
                  n++;
                  if (Math.abs(f.x - G.P.x) > hw - 10 || Math.abs(f.y - G.P.y) > hh - 8) out++;
                }
            }
          });
          ok(n && !out, k + ' ' + w + '×' + h + ' 차사가 화면 밖 ' + out + '/' + n);
        }
        size(800, 600);
      },
      mirrorLight(k) {
        const L = log(k);
        ok(L.lamp.length === 3, k + ' 세 번 (' + L.lamp.length + ')');
        times(L.lamp.map(q => [q]), 0.12, 3.05, k);
        ok(all(L.lamp, q => Math.abs(q.max - 2.4) < 0.01 && q.L.length === 3 && all(q.L, l => l.r === 14)), k + ' 비석 셋, 2.4초 뒤');
        /* 어느 화면에서든 비석은 화면 안에 있고, 그늘 하나는 0.9초 안에 닿는다 */
        for (const [w, h, z] of VIEWS) {
          size(w, h, z);
          const [hw, hh] = half();
          let far = 0,
            out = 0;
          for (let s = 1; s <= 12; s++) {
            const e = stage(k, s, {dx: Math.cos(s) * (50 + s * 9), dy: Math.sin(s) * (40 + s * 8)}),
              P = G.P;
            e.act = k;
            BSK[k].start(e);
            while (!G.lamp) {
              P.iframe = 1e9;
              bossStep(e);
            }
            const J = G.lamp;
            for (const l of J.L) if (Math.abs(l.x - P.x) > hw - 14 || Math.abs(l.y - P.y) > hh - 30) out++;
            /* 그늘 안의 가장 가까운 점까지 */
            let best = 1e9;
            for (let a = 0; a < 48; a++) for (let d = 0; d < 160; d += 4) if (d < best && lampSafe(J, P.x + Math.cos((a / 48) * TAU) * d, P.y + Math.sin((a / 48) * TAU) * d)) best = d;
            far = Math.max(far, (best + 5) / (62 * P.spd));
          }
          ok(!out, k + ' ' + w + '×' + h + ' 비석이 화면 밖 ' + out);
          ok(far < 0.95, k + ' ' + w + '×' + h + ' 가까운 그늘까지 ' + far.toFixed(2) + '초');
        }
        size(800, 600);
      },
      redTags(k) {
        const N = [];
        const L = log(k, {
            see: () => {
              for (const f of G.bits) if (f.num && !N.includes(f)) N.push(f);
            }
          }),
          W = waves(L.w);
        ok(W.length === 2 && all(W, g => g.length === 7), k + ' 두 번 일곱 (' + W.map(g => g.length) + ')');
        times(W, 0.12, 5.1, k);
        for (const g of W) {
          const s = sorted(g, w => w.max);
          s.forEach((w, i) => {
            ok(w.r === 28, k + ' 원 28');
            eq(w.max, 1.3 + 0.46 * i, k + ' ' + (i + 1) + '번 패');
            const f = N.find(f => f.x === w.x && Math.abs(f.y - w.y + 6) < 0.01 && Math.abs(f.at - w.max) < 0.01);
            ok(f && f.num === i + 1, k + ' 패에 적힌 차례 ' + (f && f.num));
          });
          /* 먼저 떨어진 자리로 가면 다음 패에 닿지 않는 이웃이 늘 있다 */
          ok(gap([s[0].x, s[0].y], [s[6].x, s[6].y]) > 40, k + ' 첫 자리와 마지막 자리가 떨어져 있음');
        }
        /* 오라에 묶인 채(30칸)로는 가운데의 원 28을 벗어날 수 없다. 그때는 가운데가 마지막에 떨어진다 */
        {
          let early = 0;
          for (let s = 1; s <= 24; s++) {
            const e = stage(k, s),
              P = G.P;
            G.tie = {x: P.x, y: P.y, r: 30, t: 3, max: 3};
            e.act = k;
            BSK[k].start(e);
            while (!G.warns.length) {
              P.iframe = 1e9;
              bossStep(e);
            }
            const mid = G.warns.find(w => gap([w.x, w.y], [P.x, P.y]) < 1);
            if (!mid || mid.max < 3.9) early++;
          }
          ok(!early, k + ' 묶여 있는데 가운데가 먼저 떨어짐 ' + early + '/24');
        }
      },
      yellowRoad(k) {
        const L = log(k, {
            see: (t, e, L) => {
              for (const b of L.b) b.dir ??= Math.atan2(b.q.vy, b.q.vx);
            }
          }),
          B = waves(L.b);
        ok(B.length === 26, k + ' 스물여섯 줄 (' + B.length + ')');
        times(B, 0.12, 0.3, k);
        ok(all(L.b, b => Math.abs(b.v - 74) < 0.5), k + ' 빠르기 74');
        /* 줄마다 폭 50의 길이 하나 있고, 이웃한 줄의 길과 이어진다 */
        const a = L.b[0].dir,
          at = b => -Math.sin(a) * (b.x - G.P.x) + Math.cos(a) * (b.y - G.P.y);
        let last = null,
          worst = 1e9,
          jump = 0,
          low = 1e9,
          high = -1e9;
        for (const g of B) {
          const s = g.map(at).sort((x, y) => x - y),
            i = s.findIndex((v, i) => i && v - s[i - 1] > 30),
            m = i < 0 ? NaN : (s[i] + s[i - 1]) / 2;
          worst = Math.min(worst, i < 0 ? 0 : s[i] - s[i - 1]);
          if (last !== null) jump = Math.max(jump, Math.abs(m - last));
          last = m;
          low = Math.min(low, m);
          high = Math.max(high, m);
        }
        ok(worst >= 48, k + ' 길 폭 50 (' + worst.toFixed(0) + ')');
        ok(jump < 62 * 0.3, k + ' 길이 걸음보다 빨리 옮겨 가지 않음 (' + jump.toFixed(1) + ')');
        ok(high - low > 50, k + ' 굽이침 (' + list([low, high]) + ')');
      },
      /* ---------- 제10막 그슨대 ---------- */
      darkEyes(k) {
        let dark = 0,
          n = 0;
        const L = log(k, {
            see: (t, e) => {
              if (e.act === k) {
                n++;
                if (G.dark > 1) dark++;
              }
            }
          }),
          W = waves(L.w);
        ok(W.length === 12 && all(W, g => g.length === 1), k + ' 열두 눈 (' + W.length + ')');
        times(W, 0.12, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => (i % 4 === 3 ? 0.95 : 0.34)), k);
        ok(all(L.w, w => isLine(w) && w.w === 14 && Math.abs(w.max - 1) < 0.01), k + ' 폭 14 예고 1초');
        ok(dark > n * 0.9, k + ' 그동안 어두움 (' + dark + '/' + n + ')');
        for (const [w, h, z] of VIEWS) {
          size(w, h, z);
          const [hw, hh] = half();
          let out = 0;
          const M = log(k);
          for (const q of M.w) if (Math.abs(q.x - G.P.x) > hw - 13 || Math.abs(q.y - G.P.y) > hh - 20) out++;
          ok(!out, k + ' ' + w + '×' + h + ' 눈이 화면 밖 ' + out);
        }
        size(800, 600);
      },
      shadowPlay(k) {
        const L = log(k),
          rows = {};
        eq(L.end, 6.8, k + ' 6.8초', 0.06);
        for (const b of L.b) (rows[Math.round(b.y * 10) / 10] ||= []).push(b);
        const Y = Object.keys(rows)
          .map(Number)
          .sort((a, c) => a - c);
        ok(Y.length === 5 && all(Y, (y, i) => !i || Math.abs(y - Y[i - 1] - 42) < 0.01), k + ' 줄 간격 42 (' + Y.length + ')');
        ok(all(Y, y => new Set(rows[y].map(b => b.spr + Math.sign(b.q.vx) + b.v.toFixed(0))).size === 1), k + ' 한 줄에는 한 가지 그림자가 한쪽으로');
        const v = [...new Set(L.b.map(b => Math.round(b.v)))].sort((a, c) => a - c);
        ok(v.join() === '50,92,128,158', k + ' 빠르기 50 · 92 · 128 · 158 (' + v + ')');
        ok(!Y.some(y => Math.abs(y - G.P.y) < 15), k + ' 서 있는 자리는 줄과 줄 사이');
        /* 위로 계속 달아나도 줄이 이어진다 */
        const M = log(k, {drive: () => steer2(0, -1)});
        ok(new Set(M.b.map(b => Math.round(b.y))).size > 9, k + ' 달아나도 줄이 이어짐');
      },
      oldTales(k) {
        const L = log(k),
          A = [...waves(L.w), ...waves(L.b)].sort((a, c) => a[0].at - c[0].at);
        ok(A.length === 5, k + ' 다섯 가지 (' + A.length + ')');
        times(A, 0.12, [2.5, 1.9, 2.3, 2.4], k);
        ok(A[0].length === 6 && A[0].filter(w => w.r === 22).length === 5 && A[0].some(w => w.r === 26), k + ' 절굿공이 여섯');
        ok(A[1].length === 9 && all(A[1], w => isLine(w) && w.w === 13), k + ' 아홉 꼬리');
        ok(A[2].length === 6 && all(A[2], w => isLine(w) && w.len === 300) && new Set(A[2].map(w => w.max.toFixed(1))).size === 2, k + ' 갈라지는 땅 두 번');
        ok(A[3].length > 15 && all(A[3], b => b.spr === 'handdot' && Math.abs(b.v - 86) < 0.5), k + ' 파도');
        ok(A[4].length === 5 && all(A[4], w => w.r === 27 && gap([w.x, w.y], [G.P.x, G.P.y]) > w.r + G.P.r + 8), k + ' 다섯 손, 가운데는 안전');
        const a = Math.atan2(A[3][0].q.vy, A[3][0].q.vx),
          s = A[3].map(b => -Math.sin(a) * b.x + Math.cos(a) * b.y).sort((x, y) => x - y),
          g = s.slice(1).map((v, i) => v - s[i]);
        ok(g.filter(v => v > 20).length === 1 && Math.max(...g) >= 48, k + ' 파도의 틈 하나 (' + Math.max(...g).toFixed(0) + ')');
      },
      rankStones(k) {
        for (const [w, h, z] of VIEWS) {
          size(w, h, z);
          const [hw, hh] = half();
          for (let s = 1; s <= 6; s++) {
            const Y = [],
              L = skillLog(stage(k, s), k, {
                see: (t, e, L) => {
                  const q = L.b[0].q;
                  if (t < 6) Y.push([t, q.y]);
                }
              }),
              P = G.P,
              rows = {};
            for (const b of L.b) (rows[Math.round(b.y)] ||= []).push(b.x - P.x);
            const R1 = Object.keys(rows)
              .map(Number)
              .sort((a, c) => Math.abs(a - P.y) - Math.abs(c - P.y));
            ok(R1.length === 5 && all(R1, (y, i) => !i || Math.abs(Math.abs(y - R1[i - 1]) - 56) <= 1), k + ' 다섯 줄, 간격 56 (' + R1.length + ')');
            let last = 0;
            for (const y of R1) {
              const X = rows[y].sort((a, c) => a - c),
                H = X.slice(1)
                  .map((v, i) => [v - X[i], (v + X[i]) / 2])
                  .filter(q => q[0] > 40);
              ok(H.length === 1 && Math.abs(H[0][0] - 62) < 0.01, k + ' 줄마다 틈 하나 (' + H.length + ')');
              ok(H.length && Math.abs(H[0][1]) <= hw - 18, k + ' ' + w + ': 틈이 화면 안 (' + (H[0] && H[0][1]) + ')');
              if (H.length) ok(Math.abs(H[0][1] - last) <= 62.5, k + ' 다음 틈까지 두 칸 이하');
              last = H.length ? H[0][1] : last;
            }
            /* 박자마다 28칸 */
            const v = at => Y.find(q => q[0] >= at)[1];
            eq(Math.abs(v(0.6 + 0.62 * 4) - v(0.6 + 0.62 * 3)), 28, k + ' 한 박자에 28칸', 1.5);
            if (s > 1) continue;
            const St = Y.filter((q, i) => i && Math.abs(q[1] - Y[i - 1][1]) < 1e-6).length / Y.length;
            ok(St > 0.6, k + ' 박자 사이에는 멈춰 있음 (' + St.toFixed(2) + ')');
          }
        }
        size(800, 600);
      },
      sundial(k) {
        let w0,
          ghost = 0;
        const A = {};
        const L = log(k, {
            see: (t, e, L) => {
              if (L.b.length && L.b.every(b => b.q.ghost)) ghost = t;
              for (const b of L.b) (A[b.q.sd + '/' + Math.sign(b.q.w) * Math.abs(b.q.w).toFixed(2)] ||= []).push([t, b.q.oa]);
            }
          }),
          n = {};
        for (const b of L.b) n[Math.abs(b.q.w).toFixed(2)] = (n[Math.abs(b.q.w).toFixed(2)] || 0) + 1;
        ok(n['0.50'] === 7 && n['1.02'] === 12, k + ' 짧은 바늘 일곱, 긴 바늘 열둘 (' + JSON.stringify(n) + ')');
        ok(all(L.b, b => b.q.hold), k + ' 끊기면 바늘도 사라짐');
        eq(L.end, 8, k + ' 8초', 0.06);
        eq(ghost, 1.2, k + ' 1.2초 동안은 흐림', 0.04);
        ok(Math.sign(L.b[0].q.w) === Math.sign(L.b[18].q.w), k + ' 두 바늘은 같은 쪽으로 돎');
        /* 처음에 바늘은 퇴마사 위에 있지 않다 */
        ok(all(L.b, b => gap([b.x, b.y], [G.P.x, G.P.y]) > 14), k + ' 바늘이 나를 덮고 시작하지 않음');
      },
      sunMoon(k) {
        const L = log(k),
          W = waves(L.w);
        ok(L.lamp.length === 5, k + ' 다섯 번 (' + L.lamp.length + ')');
        times(L.lamp.map(q => [q]), 0.12, 2.05, k);
        ok(all(L.lamp, q => q.L.length === 1 && q.L[0].r === 31 && Math.abs(q.max - 1.95) < 0.01), k + ' 달빛 하나 31칸');
        ok(W.length === 4 && all(W, g => g.length === 1 && isLine(g[0]) && g[0].w === 26 && Math.abs(g[0].max - 1.15) < 0.01), k + ' 해의 길 넷, 폭 26 예고 1.15 (' + W.length + ')');
        /* 달만 따라 걸으면 어둠에 다치지 않고, 달은 걸음보다 느리다 */
        for (const [w, h, z] of VIEWS) {
          size(w, h, z);
          const [hw, hh] = half();
          for (let s = 1; s <= 4; s++) {
            const e = stage(k, s, {dx: 150, dy: 150}),
              P = G.P;
            e.act = k;
            BSK[k].start(e);
            let hurt = 0,
              fast = 0,
              out = 0,
              px,
              py,
              lost = 0;
            for (let i = 0; i < 60 * 12 && e.act; i++) {
              const l = G.lamp && G.lamp.L[0];
              for (const w of G.warns) w.dmg = 0;
              if (l) {
                if (px !== undefined) fast = Math.max(fast, Math.hypot(l.x - px, l.y - py) * 60);
                [px, py] = [l.x, l.y];
                if (Math.abs(l.x - P.x) > hw || Math.abs(l.y - P.y) > hh) out++;
                const d = Math.hypot(l.x - P.x, l.y - P.y);
                if (i > 60 && d > 31) lost++;
                steer2(d > 3 ? (l.x - P.x) / d : 0, d > 3 ? (l.y - P.y) / d : 0);
              } else px = undefined;
              P.iframe = 0;
              e.x = P.x + 200;
              if (bossStep(e)) hurt++;
            }
            joy = null;
            ok(!hurt && !lost, k + ' ' + w + ': 달을 따라 걸으면 안전 (다침 ' + hurt + ', 벗어난 장면 ' + lost + ')');
            ok(fast < 50, k + ' 달은 걸음(62)보다 느림 (' + fast.toFixed(0) + ')');
            ok(!out, k + ' ' + w + ': 달이 화면 밖 ' + out);
          }
        }
        size(800, 600);
      }
    };
    const beat = (L, q, k, d = 0.05) => {
        const x = waves(L.b),
          y = waves(q.b);
        eq((y[1][0].at - y[0][0].at) / (x[1][0].at - x[0][0].at), 1.3, '① ' + k + ' 쉬움 사이', d);
      },
      lampEasy = k => (L, q) => {
        eq(q.lamp[0].max / L.lamp[0].max, 1.3, '① ' + k + ' 쉬움 예고', 0.02);
        eq((q.lamp[1].at - q.lamp[0].at) / (L.lamp[1].at - L.lamp[0].at), 1.3, '① ' + k + ' 쉬움 사이', 0.04);
      };
    suite(NEW, SPEC, {
      redRope: {mul: [0.7]},
      callName: {easy: (L, q) => eq(q.w[0].max / L.w[0].max, 1.3, '① callName 쉬움 예고', 0.02)},
      mirrorLight: {easy: lampEasy('mirrorLight')},
      yellowRoad: {easy: () => {}, max: 13},
      shadowPlay: {easy: (L, q) => eq(L.b.length / q.b.length, 1.3, '① shadowPlay 쉬움: 성김', 0.12)},
      rankStones: {easy: (L, q) => ok(q.end !== null && !q.left.some(Boolean), '② rankStones 쉬움에서도 끝남')},
      sundial: {easy: () => {}},
      sunMoon: {easy: lampEasy('sunMoon')}
    });
    /* ⑦ 두 보스의 표 */
    const TABLE = {
      saja: ['오라를 푼 차사', '업경을 연 대차사', ['redRope', 'ghostRide', 'callName'], ['mirrorLight', 'redTags', 'yellowRoad']],
      geuseunde: ['이야기를 삼킨 그림자', '해와 달을 삼킨 밤', ['darkEyes', 'shadowPlay', 'oldTales'], ['rankStones', 'sundial', 'sunMoon']]
    };
    for (const id in TABLE) {
      const D = BOSS[id],
        p = D.p2,
        q = D.p3,
        [n2, n3, s2, s3] = TABLE[id];
      ok(p && q, '⑦ ' + id + ' 표 없음');
      if (!p || !q) continue;
      ok(p.n === n2 && q.n === n3, '⑦ ' + id + ' 이름 ' + p.n + ' · ' + q.n);
      ok(p.drop.length === 2 && p.drop.every(s => D.skills.includes(s)) && !q.drop, '⑦ ' + id + ' 빠지는 기술은 첫 기술 가운데 둘');
      ok([...p.add, p.ult.sk].join() === s2.join() && [...q.add, q.ult.sk].join() === s3.join(), '⑦ ' + id + ' 새 기술 ' + p.add + ' ' + q.add);
      for (const r of [p, q]) ok(r.say && /^#[0-9a-f]{6}$/.test(r.col) && r.ult.n === BSK[r.ult.sk].label && BSK[r.ult.sk].hint, '⑦ ' + id + ' 말·빛깔·필살기 이름·피하는 법');
      ok(bossUlts(D, false).join() === '0.85,0.6,0.25', '⑦ ' + id + ' 필살기 85·60·25%');
    }
    ok(Object.keys(NEW).every(k => !BORROW.includes(k)), '⑦ 빌려 쓰는 목록에 새 기술 없음');
    ok(
      Object.keys(BOSS)
        .filter(id => BOSS[id].p2 || BOSS[id].p3)
        .sort()
        .join() === Object.keys(BST).sort().join(),
      '⑦ 두 번 변하는 보스는 제1~15막의 열다섯'
    );
    /* ⑧ 그슨대: 첫 모습의 필살기는 「그림자 장막」 하나, 커진 몸은 변신하며 제 크기로 */
    {
      const D = BOSS.geuseunde;
      ok(!D.thr && D.ults.length === 1 && D.ults[0].sk === 'eclipse', '⑧ 「칠흑」 없음, 자리 표 없음');
      const e = bossStage('geuseunde', 0, 6),
        A = [],
        t0 = toastUlt;
      ok(e.r === 14, '⑧ 처음 맞는 자리 14');
      for (let i = 0; i < 8; i++) BSK.grow.start(e);
      G.enemies = G.enemies.filter(q => q === e);
      ok(e.r === 22, '⑧ 커지기로 22까지 ' + e.r);
      toastUlt = (w, n) => A.push(n);
      e.ults = bossUlts(D, false);
      const at = h => {
        e.act = null;
        e.ulting = false;
        e.first = null;
        e.hp = e.maxHp * h;
        for (let i = 0; i < 100; i++) {
          G.P.iframe = 1e9;
          bossStep(e);
          if (!G.morph && i > 2) break;
        }
      };
      at(0.84);
      at(0.69);
      ok(e.pn === 1 && e.r === 14, '⑧ 변하면 맞는 자리가 14로 (' + e.r + ')');
      ok(!e.skills.includes('grow'), '⑧ 둘째 모습은 커지지 않음 ' + e.skills);
      at(0.59);
      at(0.39);
      at(0.24);
      toastUlt = t0;
      ok(A.join() === '그림자 장막,잊힌 이야기들,해와 달', '⑧ 필살기의 차례 ' + A);
      /* 어둑시니의 「칠흑」은 그대로 */
      ok(BOSS.eoduk.ults[0].sk === 'blackout' && BSK.blackout, '⑧ 어둑시니의 「칠흑」은 그대로');
    }
    /* ⑧ 필살기로 끊기면 다가오던 품계석도, 해시계의 그림도 걷힌다(달빛으로 가는 길을 막지 않게) */
    for (const [k, seen] of [
      ['rankStones', () => G.ebul.filter(q => q.spr === 'pum' && q.life > 0).length],
      ['sundial', () => G.bits.filter(f => f.spr === 'gnomon').length + G.ebul.filter(q => q.spr === 'handdot' && q.life > 0).length]
    ]) {
      const e = stage(k, 9);
      e.act = k;
      BSK[k].start(e);
      for (let i = 0; i < 100; i++) {
        G.P.iframe = 1e9;
        e.cd = 1e9;
        bossStep(e);
      }
      const had = seen();
      e.ults = [1];
      bossStep(e);
      ok(had > 0 && e.act === BOSS.geuseunde.p3.ult.sk && !seen(), '⑧ ' + k + ' 필살기로 끊긴 뒤 남음 ' + seen() + ' / ' + had);
    }
    /* ⑨ 불리는 동안 창이 열리면 시간도 멈춘다 */
    {
      const e = stage('callName', 4);
      e.act = 'callName';
      BSK.callName.start(e);
      while (!G.nameCall) {
        G.P.iframe = 1e9;
        bossStep(e);
      }
      const t = G.nameCall.t;
      openPause();
      for (let i = 0; i < 60; i++) {
        __t += 1000 / 60;
        frame(__t);
      }
      ok(modal && G.nameCall && G.nameCall.t === t, '⑨ 창이 열린 동안 부르는 시간이 멈춤');
      show(null);
    }
  }
}
console.log(fails.length ? 'FAIL | ' + fails.slice(0, 24).join(' | ') + (fails.length > 24 ? ' | … ' + fails.length + '개' : '') : 'PASS boss_skills_c');
if (fails.length) process.exitCode = 1;
