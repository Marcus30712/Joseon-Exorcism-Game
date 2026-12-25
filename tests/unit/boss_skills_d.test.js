// v23.7 제11~13막 막 보스의 새 기술 열여덟: 숫자가 설계서 §3.2와 같은지, 끝나는지, 끊겨도 남는 것이 없는지, 피할 수 있는지, 나갈 길이 언제나 있는지
// 설계: docs/superpowers/specs/2026-12-25-11to15-design.md §3
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
// @include tests/lib/tale_helpers.js
// @include tests/lib/boss_helpers.js
// @include tests/lib/skill_checks.js
{
  const NEW = {
    neckWeb: ['sangryu', 1],
    marshSpread: ['sangryu', 1],
    coilMaze: ['sangryu', 1],
    terraceFall: ['sangryu', 2],
    cornerSnakes: ['sangryu', 2],
    fillThree: ['sangryu', 2],
    serpentRun: ['hwasa', 1],
    scoldPush: ['hwasa', 1],
    townFlood: ['hwasa', 1],
    tideLine: ['hwasa', 2],
    whirlpool: ['hwasa', 2],
    ferry: ['hwasa', 2],
    danceScore: ['jegang', 1],
    latticeDance: ['jegang', 1],
    hwimori: ['jegang', 1],
    fourSacks: ['jegang', 2],
    insideOut: ['jegang', 2],
    sevenHoles: ['jegang', 2]
  };
  const none = Object.keys(NEW).filter(k => !BSK[k]);
  ok(!none.length, none.map(k => 'BSK.' + k).join(' · ') + ' 없음');
  if (!none.length) {
    const {isLine, isArc, isDot, eq, times, mid, end, side, gap, turn, sorted, size, half, VIEWS, suite} = KIT;
    const at0 = (k, o, seed = 11) => bossStage(NEW[k][0], NEW[k][1], seed, o),
      log = (k, o, seed) => skillLog(at0(k, {}, seed), k, {max: 20, ...o}),
      all = (A, f) => A.every(f),
      list = A => A.map(v => (typeof v === 'number' ? +v.toFixed(2) : v)).join(', '),
      /* 기술을 쓰는 동안 보스가 선 자리(끝난 뒤에는 걸어 다닌다) */
      stand = (e, k, o) => {
        let p = [e.x, e.y];
        const L = skillLog(e, k, {max: 20, ...o, see: (t, q, Q) => (q.act === k && (p = [q.x, q.y]), o && o.see && o.see(t, q, Q))});
        L.p = p;
        return L;
      },
      /* 그 순간 붙어 있는 물건 */
      bits = (m, L) => (L.B = L.B || new Set(), G.bits.forEach(f => f.m === m && L.B.add(f))),
      zone = 6 + 3 * 10;
    const SPEC = {
      /* ---------- 제11막 상류 ---------- */
      neckWeb(k) {
        const L = log(k, {see: (t, e, L) => bits('daze', L)}),
          W = waves(L.w);
        ok(W.length === 9 && all(W, g => g.length === 1), k + ' 아홉 (' + W.length + ')');
        times(W, 0.12, 0.42, k);
        ok(all(L.w, w => isLine(w) && w.w === 13 && w.len >= 90 && w.len <= 220 && Math.abs(w.max - 0.78) < 0.01), k + ' 폭 13 길이 90~220 예고 0.78');
        ok(all(L.w, w => Math.abs(side(w, {x: G.P.x, y: G.P.y})) < 12), k + ' 퇴마사 쪽으로');
        ok(L.h.length === 9 && all(L.h, (h, i) => h.k === 'neck' && h.life === 2.3 && Math.abs(h.at - L.w[i].at - 0.78) < 0.04 && h.a === L.w[i].a && h.len === L.w[i].len), k + ' 뻗은 목은 줄 그대로 2.3초 (' + L.h.length + ')');
        ok(L.B.size === 1 && [...L.B][0].life === 1.4, k + ' 다 뻗으면 1.4초 멈춤 ' + L.B.size);
        ok(L.end - L.w[8].at - 0.78 > 1.38, k + ' 별이 도는 동안은 움직이지 않음 ' + (L.end - L.w[8].at - 0.78).toFixed(2));
      },
      marshSpread(k) {
        const top = new Map(),
          L = log(k, {
            see: () => {
              for (const z of G.ezones) top.set(z, [Math.max(z.r, (top.get(z) || [0])[0]), Math.min(z.r, (top.get(z) || [0, 1e9])[1])]);
            }
          }),
          W = waves(L.w);
        ok(W.length === 6, k + ' 여섯 (' + W.length + ')');
        times(W, 0.12, 0.64, k);
        ok(all(L.w, w => isDot(w) && w.r === 16 && Math.abs(w.max - 0.9) < 0.01), k + ' 원 16 예고 0.9');
        ok(L.z.length === 6 && all(L.z, (z, i) => Math.abs(z.life - 5.2) < 0.04 && z.x === L.w[i].x && z.r < 12), k + ' 떨어진 자리에 5.2초 (' + L.z.length + ')');
        ok(all([...top.values()], v => Math.abs(v[0] - 42) < 0.5), k + ' 42칸까지 커짐 (' + list([...top.values()].map(v => v[0])) + ')');
        /* 떨어지는 순간의 늪은 11칸: 원에서 벗어난 사람은 빠져나올 틈이 있다 */
        const e = at0(k),
          z = bossZoneAt(e);
        ok(z[0] < 12 && z[1] > 12 && z[1] < 24, k + ' 차츰 커짐 (떨어질 때 ' + z[0].toFixed(0) + ', 1초 뒤 ' + z[1].toFixed(0) + ')');
      },
      coilMaze(k) {
        const e = at0(k),
          {x, y} = G.P,
          L = stand(e, k),
          h = L.h[0];
        ok(L.h.length === 1 && h.k === 'coil' && h.x === x && h.y === y, k + ' 퇴마사를 가운데에 두고 감음');
        ok(h.r0 === 36 && h.pitch === 46 && h.t0 === 1.6 && h.t1 === 2.6 && Math.abs(h.t2 - 6.1) < 0.001 && Math.abs(h.life - 6.3) < 0.001, k + ' 안쪽 36, 사이 46, 1.6초에 감고 2.6~6.1초에 조임 ' + [h.r0, h.pitch, h.t0, h.t1, h.t2]);
        ok(L.w.length === 1 && L.w[0].r === 40 && L.w[0].x === x, k + ' 끝에 가운데 원 40');
        eq(L.w[0].at + L.w[0].max, 6.1, k + ' 다 조인 때에 터짐', 0.05);
        ok(Math.abs(L.p[0] - x) < 1 && L.p[1] < y - 90, k + ' 상류는 똬리 위쪽에 앉음 ' + (y - L.p[1]).toFixed(0));
        /* 두 바퀴 사이의 길은 몸 크기 5의 사람이 지나갈 만하다 */
        ok(46 - 2 * (COIL_R + 5) >= 20, k + ' 길의 너비');
        /* 나무와 바위 사이에서는 나갈 길이 가장 덜 막히는 쪽으로 감는다 */
        let pick = 0;
        for (let s = 1; s <= 24; s++) {
          const q = bossStage('sangryu', 1, s, {at: [((s * 313) % 1700) + 200, ((s * 577) % 1700) + 200]});
          q.act = k;
          BSK[k].start(q);
          const c = G.haz[0],
            R = [];
          for (let i = 0; i < 24; i++) R.push(coilRoom({...c, a: c.a + ((i >> 1) / 12) * TAU, dir: i % 2 ? -1 : 1}));
          if (Math.min(...R) < Math.max(...R) - 3) pick++; // 어느 쪽인지가 중요한 자리
          ok(coilRoom(c) > Math.max(...R) - 0.51, k + ' 씨앗 ' + s + ': 덜 막히는 쪽이 있음 ' + [coilRoom(c), Math.max(...R)].map(v => v.toFixed(1)));
        }
        ok(pick > 12, k + ' 나무 곁의 자리 ' + pick);
      },
      terraceFall(k) {
        const e = at0(k),
          [ex, ey] = [e.x, e.y],
          L = stand(e, k),
          H = L.h;
        ok(H.length === 5 && all(H, h => h.k === 'square' && h.v === 60 && h.on === 0.7 && Math.abs(h.life - 4.2) < 0.001 && h.x === ex && h.y === ey), k + ' 다섯 겹, 0.7초 기다렸다가 3.5초 동안 빠르기 60 (' + H.length + ')');
        H.forEach((h, i) => eq(h.at, 0.12 + 1.12 * i, k + ' ' + (i + 1) + '번째 때', 0.03));
        ok(SQ_DOOR * 2 === 48, k + ' 문 48칸');
        for (let i = 1; i < 5; i++) ok(all([0, 1, 2, 3], s => H[i].u[s] * H[i - 1].u[s] < 0), k + ' 다음 벽의 문은 반대쪽 ' + i);
        ok(all(H, h => all(h.u, u => Math.abs(u) >= 0.12 && Math.abs(u) <= 0.4)), k + ' 문은 귀퉁이에 걸리지 않음');
        /* 문이 날 자리를 먼저 보인다: 첫 벽은 닿기 1초 전부터, 다음 벽은 앞의 벽이 지나간 뒤부터. 한 번에 한 벽의 것만 */
        const q = at0(k),
          show = [],
          d0 = sqDoors;
        let now = 0,
          two = 0;
        skillLog(q, k, {
          after: 0,
          see: t => {
            let n = 0;
            sqDoors = (h, s) => s === SQ_SHOW && (n++, h !== show[show.length - 1]?.[0] && show.push([h, t]));
            for (const h of G.haz) if (h.k === 'square') sqAhead(h);
            now = t;
            if (n > 1) two++;
          }
        });
        sqDoors = d0;
        const reach = H.map(h => h.at + h.on + (SQ_SHOW - h.s0) / h.v);
        ok(show.length === 5 && !two, k + ' 문의 예고는 한 번에 하나, 모두 다섯 (' + show.length + ', 겹친 장면 ' + two + ')');
        ok(show.every((v, i) => reach[i] - v[1] > 1.05), k + ' 문을 보여 준 뒤 벽이 거기 닿기까지 ' + list(show.map((v, i) => reach[i] - v[1])));
      },
      cornerSnakes(k) {
        const e = at0(k),
          {x, y} = G.P,
          L = stand(e, k),
          h = L.h[0];
        ok(L.h.length === 1 && h.k === 'dais' && h.x === x && h.y === y && h.w === 84 && h.h === 84, k + ' 퇴마사를 가운데에 둔 대 168×168');
        eq(h.life - h.on, 6.9, k + ' 6.9초', 0.001);
        eq(h.on, 1.4, k + ' 예고 1.4', 0.001);
        ok(h.out === zone, k + ' 밖은 장판만큼 ' + h.out);
        ok(DAIS_SNAKES.map(q => Math.abs(q[1])).join() === '92,92,66,66', k + ' 뱀 넷의 빠르기 ' + DAIS_SNAKES.map(q => q[1]));
        ok(L.w.length === 3 && all(L.w, w => w.r === 25 && w.x === x && w.y === y && Math.abs(w.max - 1.15) < 0.01), k + ' 가운데에 원 25 세 번 (' + L.w.length + ')');
        ok(L.p[1] < y - 84, k + ' 상류는 대 밖에');
      },
      fillThree(k) {
        const e = at0(k),
          P = G.P,
          L = skillLog(e, k, {max: 22}),
          R = L.r;
        ok(R.map(r => r.k + r.life.toFixed(1)).join() === 'pits4.1,pits3.7,pits3.4', k + ' 세 번 4.1 → 3.7 → 3.4초 (' + R.map(r => r.k + r.life) + ')');
        for (const r of R) {
          ok(r.L.length === 3 && all(r.L, l => gap([l.x, l.y], [P.x, P.y]) > 26 && gap([l.x, l.y], [P.x, P.y]) < 58), k + ' 40칸 둘레에 셋 (' + list(r.L.map(l => gap([l.x, l.y], [P.x, P.y]))) + ')');
          for (const l of r.L) {
            const q = {x: l.x, y: l.y};
            pushOut(q, 8);
            ok(gap([q.x, q.y], [l.x, l.y]) < 4, k + ' 구덩이는 나무·바위 속이 아님');
          }
        }
        const big = L.w.filter(w => w.r === 40),
          small = L.w.filter(w => w.r === 16);
        ok(big.length === 9 && small.length >= 6 && big.length + small.length === L.w.length, k + ' 하나도 안 메우면 원 40이 아홉 (' + big.length + ', ' + small.length + ')');
        ok(L.b.length === 81 && L.z.length === 9 && all(L.z, z => z.q.R === 34), k + ' 하나마다 탄 아홉과 늪 (' + [L.b.length, L.z.length] + ')');
        /* 부지런히 메우면 터지지 않고 상류가 지친다 */
        const M = log(k, {
          max: 22,
          drive: () => {
            const l = G.rule && G.rule.k === 'pits' && G.rule.L.filter(q => !q.ok).sort((a, b1) => gap([a.x, a.y], [G.P.x, G.P.y]) - gap([b1.x, b1.y], [G.P.x, G.P.y]))[0];
            if (!l) return steer2(0, 0);
            const a = Math.atan2(l.y - G.P.y, l.x - G.P.x);
            steer2(Math.cos(a), Math.sin(a));
          },
          see: (t, e2, Q) => bits('daze', Q)
        });
        ok(!M.w.some(w => w.r === 40) && !M.b.length, k + ' 걷는 빠르기로 모두 메울 수 있음 (남은 것 ' + M.w.filter(w => w.r === 40).length + ')');
        ok(M.B.size === 1 && [...M.B][0].life === 2, k + ' 다 메우면 2초 멈춤 ' + M.B.size);
      },
      /* ---------- 제12막 화사 ---------- */
      serpentRun(k) {
        const e = at0(k),
          P = G.P,
          run = [],
          L = skillLog(e, k, {
            max: 20,
            see: (t, q) => {
              if (q.dash && !run.includes(q.dash)) run.push(q.dash);
            }
          }),
          R = [...new Set(L.w.map(w => w.ref.rib))];
        ok(R.length === 2 && all(L.w, w => isLine(w) && w.w === 30 && w.rib), k + ' 굽은 띠 둘, 폭 30 (' + R.length + ')');
        R.forEach((r, i) => {
          const g = L.w.filter(w => w.rib === r),
            [x, y] = r.P[0];
          eq(g[0].at, 0.12 + 2 * i, k + ' ' + (i + 1) + '번째 때');
          ok(all(g, w => Math.abs(w.max - 1 - 0.028 * w.n) < 0.001), k + ' 예고 1초, 앞에서부터 차례로');
          /* 굽이: 가운데 줄에서 좌우로 40칸까지, 132칸마다 되풀이 */
          const a = Math.atan2(P.y - y, P.x - x),
            O = r.P.map(([X, Y]) => -Math.sin(a) * (X - x) + Math.cos(a) * (Y - y));
          ok(Math.max(...O) > 34 && Math.max(...O) <= 40.1 && Math.min(...O) < -34 && Math.min(...O) >= -40.1, k + ' 좌우 40칸 (' + list([Math.min(...O), Math.max(...O)]) + ')');
          let near = 1e9;
          for (let j = 1; j < r.P.length; j++) near = Math.min(near, segDist(P.x, P.y, ...r.P[j - 1], ...r.P[j]));
          ok(near < 3, k + ' 퇴마사 자리를 지나감 ' + near.toFixed(1));
        });
        ok(run.length === 2 && all(run, d => d.sp === 330 && d.at), k + ' 빠르기 330으로 띠를 따라 달림');
      },
      scoldPush(k) {
        const L = log(k),
          W = waves(L.w);
        ok(L.r.length === 2 && all(L.r, r => r.k === 'shout' && r.push === 60 && Math.abs(r.at - (r.q === L.r[0].q ? 0.12 : 2.87)) < 0.03 && Math.abs(r.q.at - 1.65) < 0.001), k + ' 두 번, 1.65초 뒤 60칸 (' + L.r.map(r => [r.push, r.at, r.q.at]) + ')');
        ok(W.length === 2 && all(W, g => g.length === 2 && all(g, w => isArc(w) && w.r0 === 74 && w.r === 250)), k + ' 물은 74~250');
        times(W, 0.12, 2.75, k);
        for (const g of W) {
          const wet = 2 * (g[0].h + g[1].h);
          eq(TAU - wet, 2 * 0.84, k + ' 마른 틈 둘, 합쳐 96도', 0.01);
          eq(g[0].max, 1.65 + 0.42, k + ' 밀린 뒤에 덮침');
          /* 틈 하나하나가 48도 */
          const E = g.flatMap(w => [w.a - w.h, w.a + w.h]);
          const G1 = Math.abs(turn(E[1], E[2])),
            G2 = Math.abs(turn(E[3], E[0]));
          eq(G1, 0.84, k + ' 틈 48도', 0.01);
          eq(G2, 0.84, k + ' 틈 48도', 0.01);
        }
      },
      townFlood(k) {
        const V = new Map(),
          L = log(k, {
            see: () => {
              for (const q of G.ebul) V.set(q, [q.vx, q.vy]);
            }
          }),
          R = L.r[0];
        ok(L.r.length === 1 && R.k === 'flow' && Math.abs(R.life - 9.2) < 0.001 && R.on === 1.2, k + ' 1.2초 뒤부터 8초 ' + [R.life, R.on]);
        eq(L.end, 9.2, k + ' 끝나는 때', 0.05);
        ok(FLOW_H === 34, k + ' 줄 34칸');
        const v = [...Array(40).keys()].map(n => flowV(R, n - 20));
        ok(all(v, (q, i) => Math.abs(q) >= 26 && Math.abs(q) <= 34 && (!i || q * v[i - 1] < 0)), k + ' 물살 26~34, 줄마다 반대');
        ok(L.b.length > 30 && L.b.length < 60, k + ' 떠내려오는 것 (' + L.b.length + ')');
        for (const [q, [vx, vy]] of V) {
          const n = flowRow(R, q.y0);
          ok(Math.abs(vx) >= 84 && Math.abs(vx) <= 92.01 && !Math.round(vy) && vx * flowV(R, n) > 0, k + ' 제 줄의 물살 쪽으로 84~92 (' + vx.toFixed(0) + ')');
        }
        ok(new Set(L.b.map(b => b.spr)).size === 4, k + ' 항아리·통나무·지붕·문짝 ' + [...new Set(L.b.map(b => b.spr))]);
      },
      tideLine(k) {
        const L = log(k),
          P = G.P;
        ok(L.h.length === 3 && all(L.h, h => h.k === 'tide'), k + ' 세 번 (' + L.h.length + ')');
        L.h.forEach((h, i) => {
          eq(h.at, 0.12 + 2.3 * i, k + ' ' + (i + 1) + '번째 때', 0.03);
          eq(h.on, 1.35, k + ' 예고', 0.001);
          eq(h.c - (P.x * Math.cos(h.a) + P.y * Math.sin(h.a)), 36, k + ' 붉은 줄까지 36칸', 0.01);
          if (i) ok(Math.abs(turn(h.a, L.h[i - 1].a)) > Math.PI - 0.51, k + ' 다음은 반대쪽에서');
          let stay = 0;
          for (let t = h.on; t < h.life; t += 0.01) if (Math.abs(tideFront(h, t) - h.c) < 0.5) stay += 0.01;
          eq(stay, 0.75, k + ' 줄에 머무는 때', 0.06);
          ok(tideFront(h, h.life - 0.01) < h.c - 200, k + ' 물이 다 빠짐');
        });
      },
      whirlpool(k) {
        const e = at0(k),
          {x, y} = G.P,
          L = stand(e, k),
          R = L.r[0],
          reef = L.w.filter(w => w.r === 11),
          c = [R.x, R.y];
        ok(L.r.length === 1 && R.k === 'swirl' && R.v === 40 && Math.abs(R.life - R.on - 6.2) < 0.001 && R.on === 1.2, k + ' 6.2초, 도는 빠르기 40');
        eq(gap(c, [x, y]), 64, k + ' 가운데는 퇴마사에게서 예순 몇 칸', 4);
        ok(Math.hypot(L.p[0] - R.x, L.p[1] - R.y) < 2, k + ' 화사가 가운데에 듦');
        ok(reef.length === 5 && all(reef, w => gap([w.x, w.y], [x, y]) > 34 && Math.abs(w.max - 1.2) < 0.01), k + ' 암초 다섯, 퇴마사 자리는 비움 (' + list(reef.map(w => gap([w.x, w.y], [x, y]))) + ')');
        const Z = L.z.filter(z => z.q.bare);
        ok(Z.length === 5 && all(Z, z => z.r === 10) && L.z.length === 6, k + ' 암초 자리의 장판 (' + [Z.length, L.z.length] + ')');
        ok(L.b.length === 2 && all(L.b, b => b.spr === 'log'), k + ' 통나무 둘');
        const last = L.w.filter(isArc);
        ok(last.length === 1 && !last[0].r0 && last[0].r === 66 && last[0].h >= Math.PI && last[0].x === R.x, k + ' 끝에 가운데 원 66');
        eq(last[0].max, 1.3, k + ' 그 예고');
      },
      ferry(k) {
        const L = log(k),
          R = L.r[0],
          B = R.L;
        ok(L.r.length === 1 && R.k === 'ferry' && B.length === 4, k + ' 배 넷');
        B.forEach((l, i) => eq(l.a, 0.3 + 2.1 * i, k + ' ' + (i + 1) + '번째 배가 닿는 때', 0.001));
        for (let i = 0; i < 3; i++) eq(B[i].s - B[i + 1].a, 1.05, k + ' 다음 배가 닿고 1.05초 뒤에 가라앉음', 0.001);
        ok(B[3].s > R.life, k + ' 마지막 배는 가라앉지 않음');
        ok(R.on === 1.6 && B[0].a < R.on - 0.5, k + ' 물이 차기 전에 첫 배가 닿음');
        for (let i = 1; i < 4; i++) {
          const d = gap([B[i].x, B[i].y], [B[i - 1].x, B[i - 1].y]);
          ok(d < 62, k + ' 옆 배까지 ' + d.toFixed(0) + '칸');
        }
        /* 배와 배는 닿을 만큼 가깝다: 한 배의 끝에서 다음 배까지 물 위의 거리 */
        for (let s = 1; s < 30; s++) {
          const q = log(k, {after: 0}, s).r[0];
          for (let i = 1; i < 4; i++) {
            const [a, b1] = [q.L[i - 1], q.L[i]],
              dx = Math.abs(a.x - b1.x) / BOAT[0],
              dy = Math.abs(a.y - b1.y) / BOAT[1];
            ok(Math.hypot(dx, dy) < 2, k + ' 배끼리 맞닿음 (씨앗 ' + s + ', ' + Math.hypot(dx, dy).toFixed(2) + ')');
          }
        }
      },
      /* ---------- 제13막 제강 ---------- */
      danceScore(k) {
        const e = at0(k),
          L = skillLog(e, k, {max: 20}),
          W = waves(L.w),
          M = L.r.flatMap(r => r.q.seq.map((m, i) => ({m, t: r.at + 1.1 + (i + 1) * 1, r})));
        ok(L.r.map(r => r.k + r.seq.length).join() === 'score4,score5', k + ' 넷과 다섯 (' + L.r.map(r => r.seq.length) + ')');
        ok(all(L.r, r => r.lead === 1.1 && r.beat === 1 && r.seq.every((m, i) => !i || m !== r.seq[i - 1])), k + ' 1.1초 보여 주고 1초마다, 같은 춤이 이어지지 않음');
        ok(W.length === 9, k + ' 그림마다 하나씩 (' + W.length + ')');
        W.forEach((g, i) => {
          const {m, t, r} = M[i],
            w = g[0];
          eq(w.at + w.max, t, k + ' ' + (i + 1) + '번째 박자', 0.04);
          eq(w.max, 0.62, k + ' 바닥의 예고');
          /* 그림에서 붉은 쪽이 다치는 쪽 */
          const hit = (x, y) =>
              isArc(w) ? arcHit(w, r.x + x, r.y + y, 5) : isLine(w) ? segDist(r.x + x, r.y + y - 3, w.x, w.y, ...end(w)) < w.w / 2 + 5 : gap([r.x + x, r.y + y], [w.x, w.y]) < w.r + 5,
            want = {L: [1, 0, 0, 0], R: [0, 1, 0, 0], U: [0, 0, 1, 0], D: [0, 0, 0, 1]}[m],
            pts = [[-30, 0], [30, 0], [0, -30], [0, 30]];
          if (want) ok(all(want, (v, j) => !v || (hit(...pts[j]) && !hit(-pts[j][0], -pts[j][1] + (m === 'U' ? 6 : 0)))), k + ' 「' + m + '」 붉은 쪽만 다침');
          else ok(m === 'I' ? hit(0, 0) && !hit(60, 0) && !hit(0, 60) : !hit(0, 0) && hit(60, 0) && hit(0, -60), k + ' 「' + m + '」 ' + (m === 'I' ? '가운데' : '바깥'));
        });
        const S = new Set();
        for (let s = 1; s < 12; s++) for (const r of log(k, {after: 0}, s).r) r.seq.forEach(m => S.add(m));
        ok(S.size === 6, k + ' 춤 여섯 가지가 모두 나옴 ' + [...S]);
      },
      latticeDance(k) {
        const O = [];
        let o = null,
          px = 0;
        const e = at0(k),
          x0 = e.x - G.P.x,
          L = skillLog(e, k, {
            max: 20,
            see: (t, q) => {
              o = q.lat;
              if (!O.length || O[O.length - 1][0] !== q.k) O.push([q.k, o.x, o.y, o.a, t]);
              if (q.act === k) px = Math.max(px, Math.abs(q.x - (o.x + x0)));
            }
          }),
          B = L.b,
          X = [...new Set(B.map(b => b.q.gx))].sort((a, b1) => a - b1);
        ok(all(X, (x, i) => !i || Math.abs(x - X[i - 1] - 46) < 0.01) && X.includes(23), k + ' 음표 사이 46, 퇴마사는 넷의 한가운데');
        const S = O.filter(q => q[0] >= 1);
        ok(S.length === 8, k + ' 여덟 걸음 (' + S.length + ')');
        S.forEach((q, i) => {
          eq(q[4], 1.1 + 1.12 * i, k + ' ' + (i + 1) + '번째 때', 0.05);
          const n = S[i + 1] || [0, o.x, o.y];
          eq(Math.hypot(n[1] - q[1], n[2] - q[2]), 62, k + ' 한 걸음 62칸', 2.2);
          eq(Math.abs(turn(q[3], Math.round(q[3] / (TAU / 8)) * (TAU / 8))), 0, k + ' 여덟 쪽 가운데 하나', 0.001);
          if (i) ok(Math.abs(turn(q[3], S[i - 1][3])) <= 2.61 && Math.abs(turn(q[3], S[i - 1][3])) > 0.1, k + ' 곧바로 되돌아가지 않음');
        });
        ok(px < 2, k + ' 제강도 함께 움직임 ' + px.toFixed(1));
        ok(L.b.length < 200, k + ' 음표 수 ' + L.b.length);
        /* 화살표 쪽으로 함께 걸으면 닿지 않는다 */
        let near = 1e9;
        const q = at0(k);
        skillLog(q, k, {
          max: 20,
          after: 0,
          drive: () => {
            const l = q.lat,
              go = q.k && 1 - q.kt / 1.12 > 0.2;
            steer2(go ? Math.cos(l.a) : 0, go ? Math.sin(l.a) : 0);
          },
          see: () => {
            for (const z of G.ebul) if (!z.ghost && z.life > 0) near = Math.min(near, gap([z.x, z.y], [G.P.x, G.P.y - 3]));
          }
        });
        ok(near > 14, k + ' 함께 걸으면 닿지 않음 (가장 가까운 음표 ' + near.toFixed(0) + '칸)');
      },
      hwimori(k) {
        const e = at0(k),
          P = G.P,
          said = [],
          L = skillLog(e, k, {
            max: 20,
            see: () => {
              for (const f of G.bits) if (f.say && !said.includes(f.say)) said.push(f.say);
            }
          }),
          W = waves(L.w);
        ok(W.length === 10 && all(L.w, w => isDot(w) && w.r === 24), k + ' 열 번, 원 24 (' + W.length + ')');
        W.forEach((g, i) => eq(g[0].max, [1.5, 1.25, 1.1, 1, 0.95, 0.9, 0.86, 0.82, 0.8, 0.78][i], k + ' ' + (i + 1) + '번째 장단'));
        times(W, 0.2, [1.5, 1.25, 1.1, 1, 0.95, 0.9, 0.86, 0.82, 0.8], k);
        ok(said.join() === '진양조,중모리,자진모리,휘모리', k + ' 장단 이름 ' + said);
        for (const g of W) {
          /* 걸어서 닿을 만한 곳에 늘 빈자리가 있다(0.7초에 43칸) */
          let best = 1e9;
          for (let x = -48; x <= 48; x += 4) for (let y = -48; y <= 48; y += 4) if (all(g, w => gap([w.x, w.y], [P.x + x, P.y + y]) > 24 + 5)) best = Math.min(best, Math.hypot(x, y));
          ok(best <= 34, k + ' 빈자리까지 ' + best.toFixed(0) + '칸');
          const n = [];
          for (const w of g) for (const v of g) if (v !== w) n.push(gap([w.x, w.y], [v.x, v.y]));
          eq(Math.min(...n), 44, k + ' 벌집 44칸', 0.01);
        }
      },
      fourSacks(k) {
        const L = log(k),
          W = waves(L.w);
        ok(W.map(g => g.length + ':' + g[0].r).join() === '4:26,4:26,1:38,8:24,4:26,4:26,1:38,8:24', k + ' 넷 → 엇갈려 넷 → 가운데 → 여덟 (' + W.map(g => g.length + ':' + g[0].r) + ')');
        times(W, 0.12, 1, k);
        ok(all(L.w, w => Math.abs(w.max - 1) < 0.01), k + ' 예고 1초');
        /* 다음 박자에는 방금 떨어진 자리가 빈다 */
        for (let i = 1; i < 8; i++)
          if (i % 4)
            ok(W[i - 1].some(v => all(W[i], w => gap([w.x, w.y], [v.x, v.y]) > w.r + 5)), k + ' ' + (i + 1) + '번째에는 앞의 자리 가운데 빈 곳이 있음');
      },
      insideOut(k) {
        const L = log(k),
          W = waves(L.w);
        ok(W.length === 3 && all(W, g => g.length === 4 && all(g, w => isDot(w) && w.r === 31 && Math.abs(w.max - 1.2) < 0.01)), k + ' 세 번, 원 31 넷, 예고 1.2');
        times(W, 0.12, 2.75, k);
        ok(L.lamp.length === 3 && all(L.lamp, (J, i) => Math.abs(J.max - 0.95) < 0.001 && Math.abs(J.at - W[i][0].at - 1.2) < 0.04 && all(J.L, (l, j) => l.x === W[i][j].x && l.y === W[i][j].y && l.r === 31)), k + ' 곧이어 같은 원 밖이 0.95초 뒤에 (' + L.lamp.length + ')');
        ok(all(W, g => gap([g[0].x, g[0].y], [G.P.x, G.P.y]) < 1), k + ' 첫 원은 퇴마사 자리');
      },
      sevenHoles(k) {
        const e = at0(k),
          said = [],
          L = skillLog(e, k, {
            max: 20,
            see: (t, q, Q) => {
              bits('daze', Q);
              for (const f of G.bits) if (f.say && !said.some(s => s[0] === f.say)) said.push([f.say, t]);
            }
          }),
          W = waves(L.w),
          B = waves(L.b);
        ok(said.map(s => s[0]).join() === '하루,이틀,사흘,나흘,닷새,엿새,이레', k + ' 하루에 하나 ' + said.map(s => s[0]));
        said.forEach((s, i) => eq(s[1], 0.3 + 1.35 * i, k + ' ' + s[0], 0.05));
        for (const g of B) {
          const day = 1 + said.filter(s => s[1] <= g[0].at + 0.001).length - 1;
          ok(g.length === day && day <= 6, k + ' ' + day + '째 날은 빛줄기 ' + g.length);
        }
        const A = B.slice(-8).map(g => Math.atan2(g[0].q.vy, g[0].q.vx));
        const dt = B[B.length - 1][0].at - B[B.length - 8][0].at;
        eq((Math.abs(turn(A[7], A[0])) / dt) * (180 / Math.PI), 25, k + ' 1초에 25도', 1.2);
        ok(W.length === 1 && W[0].length === 7 && all(W[0], w => isLine(w) && w.w === 18 && Math.abs(w.max - 1.4) < 0.01), k + ' 이레째 일곱 줄, 폭 18 예고 1.4');
        ok(L.B.size === 1 && [...L.B][0].life === 1.9, k + ' 끝나면 1.9초 멈춤');
      }
    };
    /* 늪 하나가 떨어진 순간과 1초 뒤의 크기 */
    function bossZoneAt(e) {
      let r0 = null,
        r1 = null,
        at = 0;
      skillLog(e, 'marshSpread', {
        after: 0,
        see: t => {
          const z = G.ezones[0];
          if (z && r0 === null) [r0, at] = [z.r, t];
          if (z && r1 === null && t - at >= 1) r1 = z.r;
        }
      });
      return [r0, r1];
    }
    const by = (k, f, d = 0.05) => ({easy: (L, q) => eq(f(q) / f(L), 1.3, '① ' + k + ' 쉬움', d)});
    suite(NEW, SPEC, {
      neckWeb: {hmul: []},
      coilMaze: {hmul: [0.7], ...by('coilMaze', L => L.h[0].t2, 0.001)},
      terraceFall: {hmul: [0.8], ...by('terraceFall', L => L.h[1].at - L.h[0].at)},
      cornerSnakes: {hmul: [0.8], ...by('cornerSnakes', L => L.h[0].on, 0.001)},
      fillThree: {max: 17, mul: [1, 0.8], ...by('fillThree', L => L.r[0].life, 0.001)},
      serpentRun: {hit: 1},
      scoldPush: {},
      townFlood: {...by('townFlood', L => L.r[0].on, 0.001)},
      tideLine: {hmul: [1], ...by('tideLine', L => L.h[0].on, 0.001)},
      whirlpool: {...by('whirlpool', L => L.r[0].on, 0.001)},
      ferry: {...by('ferry', L => L.r[0].L[2].a, 0.001)},
      danceScore: {max: 14, late: 2.6, ...by('danceScore', L => L.r[0].beat, 0.001)},
      latticeDance: {...by('latticeDance', L => L.end)},
      hwimori: {mul: [0.85]},
      sevenHoles: {max: 13}
    });
    /* ⑦ 세 보스의 표: 이름·말·빠지는 기술·새 기술·필살기 */
    const TABLE = {
      sangryu: ['산을 삼킨 상류', '대를 무너뜨린 상류', ['neckWeb', 'marshSpread', 'coilMaze'], ['terraceFall', 'cornerSnakes', 'fillThree']],
      hwasa: ['큰물을 부른 화사', '물길이 된 화사', ['serpentRun', 'scoldPush', 'townFlood'], ['tideLine', 'whirlpool', 'ferry']],
      jegang: ['흥이 오른 제강', '일곱 구멍이 뚫린 혼돈', ['danceScore', 'latticeDance', 'hwimori'], ['fourSacks', 'insideOut', 'sevenHoles']]
    };
    KIT.forms(TABLE);
    ok(Object.keys(NEW).every(k => !BORROW.includes(k)), '⑦ 빌려 쓰는 목록에 새 기술 없음');
    /* ⑧ 걷는 빠르기로 나갈 길이 언제나 있다(나무·바위가 있어도). 0.35초는 멍하니 서 있는다 */
    for (const k of ['coilMaze', 'terraceFall', 'cornerSnakes']) {
      const bad = [];
      for (let s = 1; s <= 16; s++) {
        const r = wayOut(bossStage(NEW[k][0], NEW[k][1], s, {at: [((s * 313) % 1700) + 200, ((s * 577) % 1700) + 200], dx: Math.cos(s * 2.4) * 90, dy: Math.sin(s * 2.4) * 70}), k);
        if (!r.ok) bad.push(s + '번 ' + r.t.toFixed(1) + '초');
      }
      ok(!bad.length, '⑧ ' + k + ' 막다른 판 ' + bad);
    }
    /* ⑨ 화면: 가장 좁은 화면에서도 대는 화면 안, 상류와 화사는 위쪽에 보인다 */
    for (const [w, h, z] of VIEWS) {
      size(w, h, z);
      const [hw, hh] = half(),
        q = at0('cornerSnakes', {}, 4),
        L = skillLog(q, 'cornerSnakes', {after: 0, max: 20});
      ok(L.h[0].w <= hw - 12 && L.h[0].h <= hh - 12 && L.h[0].w >= 60, '⑨ ' + w + '×' + h + ' 대가 화면 안 ' + [L.h[0].w, L.h[0].h].map(v => v.toFixed(0)) + ' / ' + [hw, hh].map(v => v.toFixed(0)));
      for (const k of ['coilMaze', 'ferry']) {
        const e = at0(k, {}, 4);
        let far = 0;
        let i = 0;
        dodgeReact = 0;
        skillLog(e, k, {after: 0, max: 20, drive: () => i++ % 6 || dodge(e), see: t => t > 1 && (k === 'ferry' || t < 1.7) && (far = Math.max(far, Math.abs(G.P.y - e.y)))}); // 똬리에서 나간 사람은 스스로 멀어진다
        ok(far < hh + 4, '⑨ ' + w + '×' + h + ' ' + k + ' 보스가 화면 안 ' + far.toFixed(0) + '/' + hh.toFixed(0));
      }
    }
    size(800, 600);
  }
}
console.log(fails.length ? 'FAIL | ' + fails.slice(0, 24).join(' | ') + (fails.length > 24 ? ' | … ' + fails.length + '개' : '') : 'PASS boss_skills_d');
if (fails.length) process.exitCode = 1;
