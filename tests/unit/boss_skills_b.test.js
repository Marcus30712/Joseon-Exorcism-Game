// v23.6 제6~8막 막 보스의 새 기술 열여덟: 숫자가 설계서 §3.2와 같은지, 끝나는지, 끊겨도 남는 것이 없는지, 피할 수 있는지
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
    ironPull: ['bulgasari', 1],
    spearFence: ['bulgasari', 1],
    lodestone: ['bulgasari', 1],
    moltenSpiral: ['bulgasari', 2],
    fireStride: ['bulgasari', 2],
    spitIron: ['bulgasari', 2],
    wineJars: ['jiha', 1],
    drunkStep: ['jiha', 1],
    drunkRage: ['jiha', 1],
    headOrbit: ['jiha', 2],
    pinwheel: ['jiha', 2],
    nineHoles: ['jiha', 2],
    waterFireWind: ['samdu', 1],
    hopRings: ['samdu', 1],
    threeDisasters: ['samdu', 1],
    cinnabar: ['samdu', 2],
    paperRain: ['samdu', 2],
    threeYears: ['samdu', 2]
  };
  const none = Object.keys(NEW).filter(k => !BSK[k]);
  ok(!none.length, none.map(k => 'BSK.' + k).join(' · ') + ' 없음');
  if (!none.length) {
    const {isLine, isArc, isDot, eq, times, mid, end, side, gap, turn, sorted, size, half, VIEWS, suite} = KIT;
    const log = (k, o) => skillLog(bossStage(NEW[k][0], NEW[k][1], 11), k, {max: 18, ...o}),
      all = (A, f) => A.every(f),
      list = A => A.map(v => (typeof v === 'number' ? +v.toFixed(2) : v)).join(', ');
    const SPEC = {
      /* ---------- 제6막 불가사리 ---------- */
      ironPull(k) {
        const L = log(k, {
            see: (t, e, L) => {
              for (const b of L.b) {
                const q = b.q,
                  v = Math.hypot(q.vx, q.vy);
                b.top = Math.max(b.top || 0, v);
                if (!q.ghost && b.go === undefined) [b.go, b.v0] = [t - b.at, v];
                if (q.life > 0) b.near = Math.hypot(q.x - e.x, q.y - e.y + 8);
              }
            }
          }),
          B = waves(L.b),
          W = waves(L.w);
        ok(B.length === 2 && all(B, g => g.length === 11), k + ' 두 번 열하나 (' + B.map(g => g.length) + ')');
        times(B, 0.12, 3.2, k);
        ok(new Set(L.b.map(b => b.spr)).size === 5, k + ' 연장 다섯 가지 ' + [...new Set(L.b.map(b => b.spr))]);
        for (const g of B) sorted(g, b => b.go).forEach((b, i) => eq(b.go, 1.2 + 0.13 * i, k + ' ' + (i + 1) + '번째가 날아오르는 때'));
        ok(all(L.b, b => b.v0 > 45 && b.v0 < 70 && b.top <= 320.1), k + ' 빠르기 50에서 320까지 (' + list([L.b[0].v0, Math.max(...L.b.map(b => b.top))]) + ')');
        ok(all(L.b, b => b.near < 24), k + ' 모두 불가사리에게 닿아 사라짐 (' + Math.max(...L.b.map(b => b.near)).toFixed(0) + ')');
        ok(W.length === 2 && all(W, g => g.length === 11 && all(g, w => isLine(w) && w.thin && !w.dmg)), k + ' 길은 점선');
        for (const g of W)
          for (const w of g) {
            const b = L.b.find(b => Math.abs(b.at - w.at) < 0.01 && gap([b.x, b.y], [w.x, w.y]) < 0.5);
            ok(b && Math.abs(b.go - w.max) < 0.03, k + ' 점선은 그 연장이 떠나는 때까지');
          }
      },
      spearFence(k) {
        const L = log(k),
          W = waves(L.w),
          Z = waves(L.z);
        ok(W.length === 4 && all(W, g => g.length === 1), k + ' 넷 (' + W.length + ')');
        times(W, 0.12, 1.25, k);
        ok(all(L.w, w => isLine(w) && w.w === 15 && w.len === 132 && Math.abs(w.max - 0.95) < 0.01), k + ' 폭 15 길이 132 예고 0.95');
        ok(Z.length === 4 && all(Z, g => g.length === 9 && all(g, z => z.r === 7 && Math.abs(z.life - 2.7) < 0.03)), k + ' 창 아홉이 2.7초 (' + Z.map(g => g.length) + ')');
        Z.forEach((g, i) => {
          eq(g[0].at, W[i][0].at + 0.95, k + ' 예고가 끝나면 솟음');
          ok(all(g, z => Math.abs(side(W[i][0], z)) < 0.5), k + ' 창은 줄 위에');
        });
        /* 걷는 사람에게는 가는 쪽 앞을 가로막는다 */
        const M = log(k, {drive: () => steer2(1, 0)});
        for (const w of M.w) ok(Math.abs(Math.cos(w.a)) < 0.45, k + ' 가는 길을 가로막음');
        let n = 0;
        log(k, {
          drive: () => steer2(1, 0),
          see: (t, e, L) => {
            for (const w of L.w)
              if (!w.seen) {
                w.seen = 1;
                n++;
                eq(mid(w)[0] - G.P.x, 34, k + ' 34칸 앞', 2);
              }
          }
        });
        ok(n === 4, k + ' 넷 모두 봄');
      },
      lodestone(k) {
        const pull = [];
        const L = log(k, {
            see: (t, e, L) => {
              if (L.w.length > pull.length) pull.push(G.pull && G.pull.spd);
              if (e.act !== k && G.pull) pull.push('남음');
            }
          }),
          W = waves(L.w);
        ok(W.length === 6, k + ' 여섯 번 (' + W.length + ')');
        times(W, 0.12, [1.95, 1.75, 1.95, 1.75, 1.95], k);
        ok(pull.join() === '31,-22,31,-22,31,-22', k + ' 당김 31, 밀어냄 22 (' + pull + ')');
        W.forEach(([w], i) => {
          if (i % 2) ok(isArc(w) && w.r0 === 76 && w.r === 200 && w.h >= Math.PI, k + ' 밀어낼 때 도넛 76~200');
          else ok(isDot(w) && w.r === 54, k + ' 당길 때 원 54');
          eq(w.max, i % 2 ? 1.85 : 1.65, k + ' 예고');
        });
      },
      moltenSpiral(k) {
        const e = bossStage('bulgasari', 2, 11),
          [x, y] = [e.x, e.y],
          L = skillLog(e, k),
          W = L.w,
          R = W.map(w => Math.hypot(w.x - x, w.y - y));
        ok(W.length > 55 && W.length < 75, k + ' 방울 수 ' + W.length);
        ok(all(W, w => w.r === 15 && Math.abs(w.max - 0.95) < 0.01), k + ' 원 15 예고 0.95');
        ok(all(R, (r, i) => !i || r > R[i - 1]) && R[0] < 30 && R[R.length - 1] > 190 && R[R.length - 1] <= 200.5, k + ' 반지름 200까지 (' + list([R[0], R[R.length - 1]]) + ')');
        let near = 1e9;
        for (let i = 0; i < W.length; i++) for (let j = i + 4; j < W.length; j++) if (R[i] > 45) near = Math.min(near, gap([W[i].x, W[i].y], [W[j].x, W[j].y]));
        ok(near > 56 && near < 66, k + ' 결 사이 62칸 (' + near.toFixed(0) + ')');
        ok(L.z.length === W.length && all(L.z, z => z.r === 11 && Math.abs(z.life - 2.3) < 0.03), k + ' 불 11칸 2.3초 (' + L.z.length + ')');
      },
      fireStride(k) {
        const V = {};
        let px, py;
        const L = log(k, {
          drive: (t, e) => {
            const a = Math.atan2(G.P.y - e.y, G.P.x - e.x);
            steer2(Math.cos(a), Math.sin(a));
            [px, py] = [e.x, e.y];
          },
          see: (t, e) => (V[t.toFixed(1)] = Math.hypot(e.x - px, e.y - py) * 60)
        });
        eq(L.end, 5.4, k + ' 5.4초', 0.06);
        eq(V['0.5'], 46.5, k + ' 처음 빠르기', 1);
        eq(V['5.3'], 70.5, k + ' 끝 빠르기', 1);
        ok(L.z.length >= 16 && all(L.z, z => z.r === 13 && Math.abs(z.life - 4) < 0.03), k + ' 불 13칸 4초 (' + L.z.length + ')');
        const B = waves(L.b);
        ok(B.length === 3 && all(B, g => g.length === 10 && all(g, b => Math.abs(b.v - 60) < 0.5)), k + ' 다섯 걸음마다 불꽃 10개');
      },
      spitIron(k) {
        const L = log(k),
          B = waves(L.b),
          W = waves(L.w);
        ok(B.map(g => g[0].spr + g.length).join() === 'needle39,spoon20,sickle12,plow10', k + ' 작은 것부터 (' + B.map(g => g[0].spr + g.length) + ')');
        times(B.concat(W), 0.12, [1.15, 1.7, 1.6, 1.5], k);
        const v = B.map(g => Math.max(...g.map(b => b.v)));
        ok(v[0] > v[1] && v[0] > v[2] && v[0] > v[3] && Math.min(...B[3].map(b => b.v)) < 90, k + ' 작은 쇠는 빠르고 큰 쇠는 느림 (' + list(v) + ')');
        ok(W.length === 1 && W[0].length === 7 && all(W[0], w => w.r === 24), k + ' 뚜껑 일곱 원 24');
        sorted(W[0], w => w.max).forEach((w, i) => eq(w.max, i ? 1.35 : 1.05, k + ' 가운데부터'));
      },
      /* ---------- 제7막 지하국대적 ---------- */
      wineJars(k) {
        const L = log(k),
          W = waves(L.w).map(g => g[0]),
          jar = W.slice(0, 5),
          fire = W.slice(5),
          pool = L.z.filter(z => z.q.slow),
          burn = L.z.filter(z => !z.q.slow);
        ok(W.length === 10 && all(jar, w => w.r === 20) && all(fire, w => w.r === 30) && all(W, w => Math.abs(w.max - 0.9) < 0.01), k + ' 술독 원 20 다섯, 불 원 30 다섯, 예고 0.9 (' + W.map(w => w.r) + ')');
        ok(pool.length === 5 && all(pool, z => z.r === 27) && burn.length === 5, k + ' 웅덩이 27, 불 다섯 (' + pool.length + ', ' + burn.length + ')');
        jar.forEach((w, i) => {
          const f = fire[i],
            z = pool[i],
            hot = f.at + f.max;
          ok(f.x === w.x && f.y === w.y && z.x === w.x, k + ' 깨진 차례대로 불이 붙음');
          ok(z.at + z.life >= hot - 0.05 && z.at + z.life <= hot + 1.3, k + ' 웅덩이는 불이 붙을 때까지 (' + list([z.at + z.life, hot]) + ')');
          ok(f.at > w.at + w.max, k + ' 깨진 뒤에 붉어짐');
        });
      },
      drunkStep(k) {
        const at = [];
        const L = log(k, {
            see: (t, e, L) => {
              for (const w of L.w)
                if (isDot(w) && !w.done && w.ref.t <= 0) {
                  w.done = 1;
                  at.push(gap([e.x, e.y], [w.x, w.y]));
                }
            }
          }),
          W = waves(L.w);
        ok(W.length === 2 && all(W, g => g.length === 6), k + ' 두 번, 다섯 줄과 원 (' + W.map(g => g.length) + ')');
        times(W, 0.12, 2.7, k);
        for (const g of W) {
          const l = g.filter(isLine),
            c = g.find(isDot);
          l.forEach((w, i) => {
            ok(w.w === 30, k + ' 폭 30');
            eq(w.max, 1 + 0.2 * i, k + ' ' + (i + 1) + '번째 걸음');
            if (i) ok(gap(end(l[i - 1]), [w.x, w.y]) < 0.01, k + ' 걸음이 이어짐');
            if (i > 1) ok(turn(w.a, l[i - 1].a) * turn(l[i - 1].a, l[i - 2].a) < 0, k + ' 갈지자');
          });
          ok(c.r === 32 && gap(end(l[4]), [c.x, c.y]) < 0.01, k + ' 끝에 원 32');
          eq(c.max, 2.1, k + ' 내려찍기');
        }
        ok(at.length === 2 && all(at, d => d < 3), k + ' 대적이 그 자리에 섬 (' + list(at) + ')');
      },
      drunkRage(k) {
        const L = log(k),
          W = waves(L.w),
          /* 붉어진 쪽: 줄의 가운데가 퇴마사의 어느 쪽인가 */
          dir = w => {
            const [x, y] = mid(w);
            return Math.abs(x - G.P.x) > Math.abs(y - G.P.y) ? (x > G.P.x ? '오른' : '왼') : y > G.P.y ? '아래' : '위';
          };
        ok(W.map(g => g.length).join() === '1,1,1,1,1,2', k + ' 여섯 번, 마지막은 두 쪽 (' + W.map(g => g.length) + ')');
        times(W, 0.12, [1.6, 1.6, 1.45, 1.45, 1.45], k);
        ok(all(L.w, w => isLine(w) && Math.abs(w.max - 1.3) < 0.01 && w.len >= 300), k + ' 예고 1.3');
        ok(new Set(W.slice(0, 4).map(g => dir(g[0]))).size === 4, k + ' 네 쪽을 한 번씩 (' + W.map(g => g.map(dir)) + ')');
        const two = W[5].map(dir);
        ok(['왼', '오른'].includes(two[0]) !== ['왼', '오른'].includes(two[1]), k + ' 마지막은 좌우 하나와 위아래 하나 (' + two + ')');
        /* 서 있는 자리는 붉고, 반대쪽으로 26칸이면 벗어난다 */
        for (const w of L.w) {
          const [x, y] = mid(w),
            s = Math.sign(x - G.P.x || y - G.P.y),
            off = Math.abs(x - G.P.x) > Math.abs(y - G.P.y) ? [-s * 26, 0] : [0, -Math.sign(y - G.P.y) * 26],
            hit = (X, Y) => segDist(X, Y - 3, w.x, w.y, ...end(w)) < w.w / 2 + G.P.r;
          ok(hit(G.P.x, G.P.y) && !hit(G.P.x + off[0], G.P.y + off[1]), k + ' 반대쪽으로 26칸이면 안전');
        }
      },
      headOrbit(k) {
        const D = [[], []];
        let ghost = 0;
        const L = log(k, {
            see: (t, e, L) => {
              const H = L.b.filter(b => b.spr === 'dhead');
              if (H.length && H.every(b => b.q.ghost)) ghost = t;
              for (const b of H) if (b.q.life > 0) D[0].push(gap([b.q.x, b.q.y], [G.P.x, G.P.y]));
            }
          }),
          H = L.b.filter(b => b.spr === 'dhead'),
          F = L.b.filter(b => b.spr === 'flame');
        ok(H.length === 9 && all(H, b => b.r === 8), k + ' 머리 아홉 (' + H.length + ')');
        eq(ghost, 1, k + ' 1초 동안은 흐리게 떠 있음', 0.05);
        ok(Math.max(...D[0]) <= 122.5 && Math.min(...D[0]) >= 41.5 && Math.max(...D[0]) > 115, k + ' 타원 122×42 (' + list([Math.min(...D[0]), Math.max(...D[0])]) + ')');
        eq(L.end, 6.4, k + ' 6.4초', 0.06);
        ok(F.length >= 18 && all(F, b => Math.abs(b.v - 70) < 0.5), k + ' 불꽃을 뱉음 (' + F.length + ')');
        ok(all(H, b => b.q.hold), k + ' 끊기면 함께 사라짐');
        ok(H.filter(b => b.q.w > 0).length === 5 && H.filter(b => b.q.w < 0).length === 4, k + ' 다섯과 넷이 거꾸로 돎');
      },
      pinwheel(k) {
        const e = bossStage('jiha', 2, 11),
          a0 = Math.atan2(G.P.y - e.y, G.P.x - e.x),
          L = skillLog(e, k),
          W = waves(L.w);
        ok(W.length === 5 && all(W, g => g.length === 3), k + ' 다섯 번 세 갈래');
        times(W, 0.12, 1.25, k);
        ok(all(L.w, w => isArc(w) && !w.r0 && w.r === 178 && w.h === 0.47 && Math.abs(w.max - 1.25) < 0.01), k + ' 반지름 178 반각 27도 예고 1.25');
        eq(turn(W[0][0].a, a0), 0, k + ' 첫 숨결은 퇴마사 쪽', 0.05);
        const st = W.slice(1).map((g, i) => turn(g[0].a, W[i][0].a));
        ok(all(st, s => Math.abs(s - st[0]) < 0.001 && Math.abs(Math.abs(s) - 0.6) < 0.001), k + ' 한쪽으로만 0.6씩 돎 (' + list(st) + ')');
        for (const g of W) eq(Math.abs(turn(g[1].a, g[0].a)), TAU / 3, k + ' 갈래 사이 120도', 0.001);
      },
      nineHoles(k) {
        const L = log(k),
          W = waves(L.w),
          {x, y} = G.P;
        ok(W.map(g => 9 - g.length).join() === '4,3,2,2,1', k + ' 빈 구멍 4 · 3 · 2 · 2 · 1 (' + W.map(g => 9 - g.length) + ')');
        times(W, 0.12, 1.55, k);
        ok(all(L.w, w => w.r === 28 && Math.abs(w.max - 1.35) < 0.01), k + ' 원 28 예고 1.35');
        for (const g of W) {
          ok(all(g, w => Math.abs(Math.round((w.x - x) / 46) * 46 - (w.x - x)) < 0.01 && Math.abs(w.x - x) < 47 && Math.abs(w.y - y) < 47), k + ' 간격 46');
          ok(g.some(w => w.x === x && w.y === y), k + ' 서 있는 구멍에서는 늘 솟음');
          let free = 0;
          for (let i = 0; i < 9; i++) {
            const X = x + ((i % 3) - 1) * 46,
              Y = y + (((i / 3) | 0) - 1) * 46;
            if (!g.some(w => w.x === X && w.y === Y) && all(g, w => gap([w.x, w.y], [X, Y]) > w.r + G.P.r + 8)) free++;
          }
          ok(free === 9 - g.length, k + ' 빈 구멍에 서면 닿지 않음 ' + free);
        }
      },
      /* ---------- 제8막 삼두일족응 ---------- */
      waterFireWind(k) {
        const wind = [];
        const L = log(k, {
            see: (t, e, L) => {
              if (G.wind && G.wind !== wind[wind.length - 1]) wind.push(G.wind);
              if (G.wind && G.wind.on === undefined) G.wind.on = [G.wind.x, G.wind.y];
            }
          }),
          W = waves(L.w),
          B = waves(L.b);
        ok(W.map(g => (isLine(g[0]) ? '물' + g.length : '불' + g[0].r)).join() === '물3,불27,물3,불27', k + ' 물 셋 → 불 → 바람을 두 번 (' + W.map(g => g.length) + ')');
        times([W[0], W[1], B[0], W[2], W[3], B[1]], 0.12, 1.05, k);
        for (const g of [W[0], W[2]]) sorted(g, w => w.max).forEach((w, i) => (ok(w.w === 17, k + ' 물 폭 17'), eq(w.max, 0.85 + 0.16 * i, k + ' 물줄기 차례')));
        ok(L.z.length === 2 && all(L.z, z => z.r === 27 && Math.abs(z.life - 2.4) < 0.03), k + ' 불 27칸 2.4초');
        ok(wind.length === 2 && all(wind, w => Math.abs(Math.hypot(...w.on) - 40) < 0.01 && w.hold), k + ' 바람 40 두 번 (' + wind.length + ')');
        ok(B.length === 2 && all(B, g => g.length === 9 && g[0].spr === 'feather'), k + ' 깃털 아홉');
        for (const g of B) {
          const c = [g.reduce((s, b) => s + b.x, 0) / 9 - G.P.x, g.reduce((s, b) => s + b.y, 0) / 9 - G.P.y];
          ok(c[0] * g[0].q.vx + c[1] * g[0].q.vy < 0, k + ' 깃털은 바람이 불어오는 쪽에서');
        }
      },
      hopRings(k) {
        const at = [];
        const L = log(k, {
            see: (t, e, L) => {
              for (const w of L.w)
                if (w.dmg && isDot(w) && !w.done && e.lp === null && t > w.at + 1.1) {
                  w.done = 1;
                  at.push(gap([e.x, e.y], [w.x, w.y]));
                }
            }
          }),
          W = waves(L.w.filter(w => w.dmg));
        ok(W.length === 2 && all(W, g => g.length === 3), k + ' 두 번 세 고리');
        times(W, 0.12, 3.8, k);
        W.forEach((g, i) => {
          const s = sorted(g, w => w.max);
          s.forEach((w, j) => {
            const n = i ? 2 - j : j;
            eq(w.max, 1.15 + 0.8 * j, k + ' ' + (j + 1) + '번째 고리');
            ok(n ? isArc(w) && w.r0 === [0, 46, 90][n] && w.r === [0, 90, 134][n] : isDot(w) && w.r === 46, k + (i ? ' 바깥부터' : ' 안부터') + ' 46·90·134 (' + [w.r0, w.r] + ')');
          });
          ok(all(s, w => w.x === s[0].x && w.y === s[0].y), k + ' 한 가운데');
        });
        ok(at.length === 2 && all(at, d => d < 2), k + ' 매가 가운데에 내려앉음 (' + list(at) + ')');
      },
      threeDisasters(k) {
        const dir = [],
          tell = [];
        let speed = 0,
          split = 0,
          wind = 0;
        const L = log(k, {
          see: (t, e) => {
            const g = G.ebul.filter(q => q.gale && q.life > 0);
            if (!g.length || e.act !== k) return;
            const A = g.map(q => Math.atan2(q.vy, q.vx));
            split = Math.max(split, ...A.map(a => Math.abs(turn(a, A[0]))));
            speed = Math.max(speed, ...g.map(q => Math.abs(Math.hypot(q.vx, q.vy) - 98)));
            wind = Math.max(wind, Math.abs(Math.hypot(G.wind.x, G.wind.y) - 14), Math.abs(turn(Math.atan2(G.wind.y, G.wind.x), A[0])));
            if (!dir.length || (Math.abs(Math.abs(turn(A[0], dir[dir.length - 1][1])) - Math.PI / 2) < 0.02 && t - dir[dir.length - 1][0] > 1)) dir.push([t, A[0]]);
            const n = G.bits.filter(f => f.spr === 'gust').length;
            if (n && (!tell.length || t - tell[tell.length - 1] > 1.5)) tell.push(t);
          }
        });
        eq(L.end, 9, k + ' 9초', 0.06);
        ok(speed < 0.5 && split < 0.001 && wind < 0.5, k + ' 모두 한쪽으로 98, 바람도 그쪽 14 (' + list([speed, split, wind]) + ')');
        ok(dir.length === 4 || dir.length === 5, k + ' 2.2초마다 90도 (' + dir.map(d => d[0].toFixed(1)) + ')');
        ok(all(dir.slice(1, 4), (d, i) => Math.abs(d[0] - 2.2 * (i + 1)) < 0.5 && tell[i] <= 2.2 * (i + 1) - 0.8), k + ' 돌기 0.8초 전에 화살표 (' + tell.map(t => t.toFixed(1)) + ')');
        ok(new Set(L.b.map(b => b.spr)).size === 3 && L.b.length > 55, k + ' 물방울·불꽃·깃털 (' + L.b.length + ')');
        /* 바람은 화살표 없이 돌지 않는다. 끝날 무렵에도, 쉬움에서도 */
        for (const diff of ['normal', 'easy']) {
          const turns = [],
            arrows = [];
          let was;
          skillLog(bossStage('samdu', 1, 11, {diff}), k, {
            max: 18,
            see: (t, e) => {
              if (was !== undefined && e.ga !== was && e.act === k) turns.push([t, e.ga]);
              was = e.ga;
              const f = G.bits.find(f => f.spr === 'gust' && !arrows.some(a => a[2] === f) && !arrows.some(a => t - a[0] < 1));
              if (f) arrows.push([t, f.rot, f]);
            }
          });
          const blind = turns.filter(q => !arrows.some(a => q[0] - a[0] > 0.7 && q[0] - a[0] < 1 && Math.abs(turn(a[1], q[1])) < 0.01));
          ok(turns.length >= 2 && !blind.length, k + ' ' + diff + ' 화살표 없이 돎 ' + blind.map(q => q[0].toFixed(1)) + ' (도는 때 ' + turns.map(q => q[0].toFixed(1)) + ')');
        }
      },
      cinnabar(k) {
        const L = log(k),
          W = waves(L.w);
        ok(W.map(g => g.length).join() === '3,4,5', k + ' 세모 · 네모 · 별 (' + W.map(g => g.length) + ')');
        times(W, 0.12, 2.05, k);
        ok(all(L.w, w => isLine(w) && w.w === 13), k + ' 폭 13');
        for (const g of W)
          g.forEach((w, i) => {
            eq(w.max, 1.05 + 0.14 * i, k + ' ' + (i + 1) + '번째 획');
            const n = g[(i + 1) % g.length];
            ok(gap(end(w), [n.x, n.y]) < 0.5, k + ' 한 붓으로 이어짐');
          });
        ok(Math.abs(Math.abs(turn(W[2][1].a, W[2][0].a)) - TAU * 0.4) < 0.01, k + ' 다섯 획은 별');
      },
      paperRain(k) {
        const L = log(k, {
            see: (t, e, L) => {
              for (const b of L.b) if (b.q.life > 0) (b.y0 ??= [t, b.q.y]), (b.y1 = [t, b.q.y]);
            }
          }),
          B = waves(L.b);
        ok(B.length === 9 && all(B, g => g.length === 11), k + ' 아홉 줄 (' + B.map(g => g.length) + ')');
        times(B, 0.12, 0.72, k);
        const x0 = B.map(g => sorted(g, b => b.q.x0).map(b => b.q.x0));
        ok(all(x0, X => X.every((x, i) => !i || Math.abs(x - X[i - 1] - 42) < 0.01)), k + ' 간격 42');
        for (let i = 1; i < 9; i++) eq(Math.abs(x0[i][0] - x0[i - 1][0]), 21, k + ' 줄이 엇갈림', 0.01);
        ok(all(L.b, b => Math.abs((b.y1[1] - b.y0[1]) / (b.y1[0] - b.y0[0]) - 74) < 1), k + ' 빠르기 74');
      },
      threeYears(k) {
        const R = [],
          out = [];
        const L = log(k, {
            see: (t, e, L) => {
              for (const b of L.b) {
                const d = gap([b.q.x, b.q.y], [G.P.x, G.P.y]);
                if (b.q.gone && !b.out) {
                  b.out = t;
                  out.push(b);
                  b.vo = Math.hypot(b.q.vx, b.q.vy);
                }
                if (!b.q.gone) R.push([t - b.at, d]);
                if (b.out) b.min = Math.min(b.min ?? 1e9, d);
              }
            }
          }),
          B = waves(L.b),
          c = L.w;
        ok(B.length === 2 && all(B, g => g.length === 18), k + ' 두 번 열여덟 장');
        eq(B[1][0].at - B[0][0].at, 7, k + ' 7초마다', 0.05);
        ok(R.some(q => q[0] < 0.05 && q[1] > 165 && q[1] <= 185) && Math.min(...R.map(q => q[1])) > 58, k + ' 185에서 66까지 모여듦 (' + Math.min(...R.map(q => q[1])).toFixed(0) + ')');
        ok(R.filter(q => q[0] > 2 && q[0] < 4.5).every(q => q[1] < 70), k + ' 둘레에 머묾');
        ok(out.length === 36 && all(out, b => Math.abs(b.vo - 132) < 0.5 && b.min < 8), k + ' 가로질러 나감 132 (' + out.length + ')');
        const t = sorted(out.slice(0, 18), b => b.out).map(b => b.out - B[0][0].at);
        ok(t[0] > 4.6 && all(t, (v, i) => !i || Math.abs(v - t[i - 1] - 0.1) < 0.03), k + ' 한 장씩 0.1초마다 (' + list(t.slice(0, 3)) + ')');
        ok(c.length >= 4 && all(c, w => w.r === 19 && Math.abs(w.max - 1.1) < 0.01), k + ' 그 사이 발밑 원 19 (' + c.length + ')');
      }
    };
    const beat = (L, q, k, n) => {
      const x = waves(L.b),
        y = waves(q.b);
      eq((y[1][0].at - y[0][0].at) / (x[1][0].at - x[0][0].at), 1.3, '① ' + k + ' 쉬움 사이', n || 0.05);
    };
    suite(NEW, SPEC, {
      moltenSpiral: {mul: [0.85]},
      fireStride: {easy: () => {}, body: 1},
      spitIron: {
        easy: (L, q) => {
          eq(q.w[0].max / L.w[0].max, 1.3, '① spitIron 쉬움 예고', 0.02);
          beat(L, q, 'spitIron');
        }
      },
      headOrbit: {easy: (L, q) => eq(q.b.find(b => b.spr === 'flame').at / L.b.find(b => b.spr === 'flame').at, 1.3, '① headOrbit 쉬움', 0.12)},
      threeDisasters: {easy: (L, q) => eq(L.b.length / q.b.length, 1.3, '① threeDisasters 쉬움: 성김', 0.08)},
      paperRain: {easy: (L, q) => beat(L, q, 'paperRain')},
      threeYears: {
        max: 14.5,
        easy: (L, q) => {
          eq(q.w[0].max / L.w[0].max, 1.3, '① threeYears 쉬움 예고', 0.02);
          ok(q.end < 17.5 && !q.left.some(Boolean), '② threeYears 쉬움에서도 끝남 (' + q.end + ')');
        }
      }
    });
    /* ⑦ 세 보스의 표: 이름·말·빠지는 기술·새 기술·필살기 */
    const TABLE = {
      bulgasari: ['온 마을 쇠를 삼킨 불가사리', '불덩이가 된 불가사리', ['ironPull', 'spearFence', 'lodestone'], ['moltenSpiral', 'fireStride', 'spitIron']],
      jiha: ['술독을 비운 대적', '목이 도로 붙는 대적', ['wineJars', 'drunkStep', 'drunkRage'], ['headOrbit', 'pinwheel', 'nineHoles']],
      samdu: ['삼재를 삼킨 매', '재앙이 된 부적', ['waterFireWind', 'hopRings', 'threeDisasters'], ['cinnabar', 'paperRain', 'threeYears']]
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
      const e = bossStage(id, 0, 5);
      ok(e.def === D && bossUlts(D, false).join() === '0.85,0.6,0.25', '⑦ ' + id + ' 필살기 85·60·25%');
      e.ults = bossUlts(D, false);
      e.hp = e.maxHp * 0.71;
      bossStep(e);
      ok(!G.morph, '⑦ ' + id + ' 71%에서는 그대로');
      e.act = null;
      e.ults = [0.6, 0.25];
      e.hp = e.maxHp * 0.7;
      bossStep(e);
      ok(G.morph && G.morph.to === p, '⑦ ' + id + ' 70%에서 변함');
      for (let i = 0; i < 100 && G.morph; i++) bossStep(e);
      ok(e.pn === 1 && e.skills.length === 4 && !e.skills.some(s => p.drop.includes(s)), '⑦ ' + id + ' 둘째 모습의 기술 ' + e.skills);
      e.ults = [];
      e.act = null;
      e.hp = e.maxHp * 0.4;
      bossStep(e);
      ok(G.morph && G.morph.to === q, '⑦ ' + id + ' 40%에서 변함');
      for (let i = 0; i < 100 && G.morph; i++) bossStep(e);
      ok(e.pn === 2 && e.skills.length === 4 && !e.skills.some(s => D.skills.includes(s)), '⑦ ' + id + ' 셋째 모습의 기술 ' + e.skills);
    }
    ok(Object.keys(NEW).every(k => !BORROW.includes(k)), '⑦ 빌려 쓰는 목록에 새 기술 없음');
    /* ⑧ 물·불·바람의 바람은 되살아나면 멎는다(끊긴 뒤에도 불던 것) · 묶인 자리로 불이 오지는 않는다 */
    for (const [w, h, z] of VIEWS) {
      size(w, h, z);
      const [hw, hh] = half();
      /* 맴도는 머리는 화면 안쪽에 있다 */
      const e = bossStage('jiha', 2, 4);
      let out = 0,
        n = 0;
      skillLog(e, 'headOrbit', {
        see: () => {
          for (const q of G.ebul)
            if (q.spr === 'dhead') {
              n++;
              if (Math.abs(q.x - G.P.x) > hw + 12 || Math.abs(q.y - G.P.y) > hh + 60) out++;
            }
        }
      });
      ok(n && !out, '⑧ ' + w + '×' + h + ' 머리가 화면 밖 ' + out + '/' + n);
    }
    size(800, 600);
  }
}
console.log(fails.length ? 'FAIL | ' + fails.slice(0, 24).join(' | ') + (fails.length > 24 ? ' | … ' + fails.length + '개' : '') : 'PASS boss_skills_b');
if (fails.length) process.exitCode = 1;
