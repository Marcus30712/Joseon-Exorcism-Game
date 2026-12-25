// v23.7 제14~15막 막 보스의 새 기술 열둘: 숫자가 설계서 §3.2와 같은지, 끝나는지, 끊겨도 남는 것이 없는지, 피할 수 있는지. 촉음의 필살기 자리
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
    eatStraight: ['gunggi', 1],
    twoBeasts: ['gunggi', 1],
    quillField: ['gunggi', 1],
    northWind: ['gunggi', 2],
    fourBeast: ['gunggi', 2],
    underWing: ['gunggi', 2],
    winterBreath: ['chokeum', 1],
    blinkStep: ['chokeum', 1],
    seasons: ['chokeum', 1],
    straightGaze: ['chokeum', 2],
    thousandLi: ['chokeum', 2],
    dayNight: ['chokeum', 2]
  };
  const none = Object.keys(NEW).filter(k => !BSK[k]);
  ok(!none.length, none.map(k => 'BSK.' + k).join(' · ') + ' 없음');
  if (!none.length) {
    const {isLine, isArc, isDot, eq, times, mid, end, side, gap, turn, sorted, size, half, VIEWS, suite} = KIT;
    const at0 = (k, o, seed = 11) => bossStage(NEW[k][0], NEW[k][1], seed, o),
      log = (k, o, seed) => skillLog(at0(k, {}, seed), k, {max: 20, ...o}),
      all = (A, f) => A.every(f),
      list = A => A.map(v => (typeof v === 'number' ? +v.toFixed(2) : v)).join(', '),
      bits = (m, L) => (L.B = L.B || new Set(), G.bits.forEach(f => f.m === m && L.B.add(f))),
      TURN = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    const SPEC = {
      /* ---------- 제14막 궁기 ---------- */
      eatStraight(k) {
        const walk = (drive, seed) => log(k, {drive}, seed),
          L = walk(() => steer2(1, 0)),
          R = L.r[0],
          B = L.w.filter(isLine);
        ok(L.r.length === 1 && R.k === 'straight' && R.life === 6.4 && R.max === 50 && R.on === 0.9, k + ' 6.4초 동안 50칸 ' + [R.life, R.max, R.on]);
        ok(B.length >= 3 && all(B, w => w.w === 30 && Math.abs(w.max - 0.68) < 0.01 && Math.abs(turn(w.a, 0)) < 0.6), k + ' 곧게 걸으면 그 길로 덮침, 폭 30 예고 0.68 (' + B.length + ')');
        ok(!L.w.some(isDot), k + ' 걷는 동안 원은 없음');
        const M = walk(t => steer2(...TURN[Math.floor(t / 0.6) % 4]));
        ok(!M.w.length, k + ' 0.6초마다 꺾어 걸으면 덮치지 않음 ' + M.w.length);
        const S = walk(() => steer2(0, 0));
        ok(S.w.length >= 3 && all(S.w, w => isDot(w) && w.r === 24 && Math.abs(w.max - 0.9) < 0.01), k + ' 서 있으면 원 24 (' + S.w.length + ')');
        const F = waves(M.b);
        ok(F.length >= 3 && all(F, g => g.length === 4), k + ' 어슬렁거리며 가시 넷씩 (' + F.map(g => g.length) + ')');
      },
      twoBeasts(k) {
        /* 서로 만나지 못하게 붙들어 두면 끝까지 남아 가시를 뿌린다 */
        const V = {},
          L = log(k, {
            see: (t, e) => {
              const [a, b1] = e.duo;
              if (a.life > 0 && b1.life > 0 && gap([a.x, a.y], [b1.x, b1.y]) < 60) [b1.x, b1.y] = [G.P.x * 2 - a.x + 90, G.P.y * 2 - a.y];
              for (const q of e.duo) if (!q.ghost && q.life > 0) V[q.spr] = Math.hypot(q.vx, q.vy);
            }
          }),
          D = L.b.slice(0, 2),
          Q = waves(L.b.slice(2));
        ok(D.map(b => b.spr).join() === 'oxghost,tgghost' && all(D, b => b.r === 11), k + ' 소의 넋과 범의 넋 ' + D.map(b => b.spr));
        eq(V.oxghost, 80, k + ' 소의 빠르기', 0.5);
        eq(V.tgghost, 54, k + ' 범의 빠르기', 0.5);
        ok(D[1].q.turn > D[0].q.turn * 3, k + ' 범이 훨씬 날래게 돎');
        ok(Q.length >= 1 && L.b.length === 24 && all(L.b.slice(2), b => b.spr === 'quill'), k + ' 끝까지 남으면 가시 열하나씩 (' + (L.b.length - 2) + ')');
        eq(Q[0][0].at, 1 + 7.1, k + ' 그때', 0.12);
        /* 부딪히면 사라지고 궁기가 멈춘다 */
        let at = null;
        const M = log(k, {
          see: (t, e, L2) => {
            bits('daze', L2);
            if (t > 2 && at === null) {
              const [a, b1] = e.duo;
              [b1.x, b1.y] = [a.x + 15, a.y];
              at = t;
            }
          }
        });
        ok(M.B.size === 1 && [...M.B][0].life === 1.7 && M.b.length === 2, k + ' 부딪히면 저희끼리 싸우다 사라짐 (가시 ' + (M.b.length - 2) + ')');
        ok(M.end - at > 1.7 && M.end - at < 2.1, k + ' 궁기는 1.7초 멈춤 ' + (M.end - at).toFixed(2));
      },
      quillField(k) {
        const V = [],
          L = log(k, {
            see: () => {
              for (const q of G.ebul) if (q.fly) V.push([Math.hypot(q.vx, q.vy), Math.abs(turn(Math.atan2(q.vy, q.vx), q.a))]);
            }
          }),
          B = waves(L.b);
        ok(B.length === 3 && all(B, g => g.length > 40), k + ' 세 번 (' + B.map(g => g.length) + ')');
        times(B, 0.12, 3, k);
        ok(all(L.b, b => Math.abs(b.q.go - b.q.on - 1.15) < 0.001 && Math.abs(b.q.on - 0.85) < 0.001), k + ' 꽂히고 1.15초 뒤에 날아감');
        ok(all(V, v => Math.abs(v[0] - 190) < 0.5 && v[1] < 0.01), k + ' 누운 쪽으로 190');
        for (const g of B) {
          const a = g[0].q.a,
            row = [...new Set(g.map(b => (-Math.sin(a) * b.x + Math.cos(a) * b.y).toFixed(1)))].map(Number).sort((p, q) => p - q);
          ok(all(row, (v, i) => !i || Math.abs(v - row[i - 1] - 40) < 0.2), k + ' 줄 사이 40칸 ' + list(row.slice(0, 4)));
          const t = L.w.filter(w => Math.abs(w.at - g[0].at) < 0.01);
          ok(t.length === 5 && all(t, w => w.thin && !w.dmg && row.some(v => Math.abs(side(w, {x: 0, y: 0}) + v) < 0.5 || Math.abs(-side(w, {x: 0, y: 0}) - v) < 0.5)), k + ' 점선은 가시가 지나갈 줄 위에 (' + t.length + ')');
        }
      },
      northWind(k) {
        const e = at0(k),
          P = G.P,
          y0 = P.y,
          V = [],
          L = skillLog(e, k, {max: 20, drive: () => steer2(0, 0), see: t => G.wind && V.push([t, G.wind.y])}),
          h = L.h[0];
        ok(L.h.length === 1 && h.k === 'icewall' && Math.abs(h.y - y0 - 74) < 0.01 && Math.abs(h.life - h.on - 7) < 0.001, k + ' 7초, 벽은 74칸 아래 ' + (h.y - y0));
        const lo = V.filter(v => Math.abs(v[1] - 14) < 0.01).length / 60,
          hi = V.filter(v => v[1] > 51.9).length / 60,
          n = V.length / 60;
        eq(lo / n, 1.35 / 2.3, k + ' 잔바람 14가 1.35초씩', 0.06);
        ok(hi > 1.8 && Math.max(...V.map(v => v[1])) === 52, k + ' 센 바람 52 ' + hi.toFixed(1));
        ok(P.y > h.y - 6, k + ' 가만히 있으면 벽까지 밀림');
        const B = waves(L.b);
        ok(B.length >= 4 && all(L.b, b => b.spr === 'icequill' && Math.abs(b.v - 92) < 0.5), k + ' 위에서 얼음 가시 줄 (' + B.length + ')');
        /* 가시 줄마다 지나갈 틈이 있다 */
        for (const g of B) {
          const X = sorted(g, b => b.x).map(b => b.x);
          ok(Math.max(...X.slice(1).map((x, i) => x - X[i])) > 60, k + ' 줄마다 빈틈');
        }
        /* 잔바람과 센 바람을 합쳐도 걸어 올라갈 수 있다 */
        const q = at0(k),
          y1 = G.P.y;
        skillLog(q, k, {max: 20, after: 0, drive: () => steer2(0, -1)});
        ok(G.P.y < y1 - 80, k + ' 위로 걸으면 올라감 ' + (G.P.y - y1).toFixed(0));
      },
      fourBeast(k) {
        const L = log(k),
          W = waves(L.w),
          B = waves(L.b);
        ok(W.map(g => (isArc(g[0]) ? '날개' : g[0].w) + '×' + g.length).join() === '30×1,10×3,날개×2,30×1,10×3,날개×2', k + ' 뿔 → 발톱 셋 → (가시) → 날개 둘을 두 번 (' + W.map(g => (isArc(g[0]) ? '날개' : g[0].w) + '×' + g.length) + ')');
        times([W[0], W[1], B[0], W[2], W[3], W[4], B[1], W[5]], 0.12, 0.98, k);
        ok(B.length === 2 && all(B, g => g.length === 32 && new Set(g.map(b => Math.round(b.v))).size === 2), k + ' 가시 열여섯씩 두 겹 (' + B.map(g => g.length) + ')');
        for (const g of [W[2], W[5]]) {
          ok(all(g, w => Math.abs(w.h * 2 * (180 / Math.PI) - 71) < 0.5), k + ' 날개 71도');
          const a = Math.atan2(G.P.y - g[0].y, G.P.x - g[0].x);
          ok(all(g, w => Math.abs(turn(w.a, a)) - w.h > 0.4), k + ' 정면은 빔');
        }
      },
      underWing(k) {
        const pos = [],
          e = at0(k),
          L = skillLog(e, k, {
            max: 20,
            see: (t, q) => {
              if (G.lamp && G.lamp.t < 0.1 && pos.length < L0.n) pos.push([q.x, q.y]);
              L0.n = L0.seen(G.lamp);
            }
          }),
          bite = L.w.filter(w => w.r === 56);
        ok(L.lamp.map(J => J.max.toFixed(1)).join() === '2.5,2.2,2.0', k + ' 2.5 → 2.2 → 2초 ' + L.lamp.map(J => J.max));
        ok(all(L.lamp, J => J.L.length === 1 && J.L[0].r === 47), k + ' 날개 밑 원 47');
        for (const J of L.lamp) {
          const d = gap([J.L[0].x, J.L[0].y], [J.px, J.py]);
          ok((d - 47 + 7) / 62 < 0.8, k + ' 0.8초 안에 들어갈 수 있음 (' + d.toFixed(0) + '칸)');
        }
        ok(bite.length === 3 && bite.length === L.w.length && all(bite, (w, i) => Math.abs(w.max - 1.05) < 0.01 && gap([w.x, w.y], [L.lamp[i].L[0].x, L.lamp[i].L[0].y]) < 2 && Math.abs(w.at - L.lamp[i].at - L.lamp[i].max - 0.05) < 0.05), k + ' 비가 그치자마자 그 자리를 물음, 원 56 예고 1.05 (' + bite.length + ')');
        ok((56 + 5) / 62 < 1.05, k + ' 한가운데에서도 걸어 나올 수 있음');
      },
      /* ---------- 제15막 촉음 ---------- */
      winterBreath(k) {
        const L = log(k, {drive: t => steer2(...TURN[Math.floor(t / 1.1) % 4]), see: () => (V.at.push([G.time, G.P.x, G.P.y]))}),
          R = L.r[0],
          W = waves(L.w);
        ok(L.r.length === 1 && R.k === 'ice' && R.life === 6.7 && R.on === 0.9 && R.grip === 2.7, k + ' 6.7초');
        ok(W.length >= 6 && W.length <= 9 && all(L.w, w => isDot(w) && w.r === 19 && Math.abs(w.max - 1.08) < 0.01), k + ' 고드름 원 19 예고 1.08 (' + W.length + ')');
        times(W, 0.9 + 0.35, 0.66, k);
      },
      blinkStep(k) {
        const S = [],
          pos = new Map();
        let stay = 0;
        const L = log(k, {
            see: (t, e) => {
              const o = e.lid;
              if (e.act !== k) return;
              if (!S.length || S[S.length - 1][0] !== o.go) S.push([o.go, t]);
              for (const q of G.ebul) {
                const p = pos.get(q);
                if (p && !o.go && !p[2]) stay = Math.max(stay, gap([q.x, q.y], p));
                pos.set(q, [q.x, q.y, o.go]);
              }
            }
          }),
          B = waves(L.b);
        ok(B.length === 5 && B.map(g => g.length).join() === '18,9,18,9,18', k + ' 고리와 줄이 번갈아 (' + B.map(g => g.length) + ')');
        ok(stay < 0.01, k + ' 뜬 동안에는 한 칸도 움직이지 않음 ' + stay.toFixed(3));
        const open = S.filter(s => !s[0]),
          shut = S.filter(s => s[0]);
        ok(open.length === 6 && shut.length === 6, k + ' 여섯 번 (' + [open.length, shut.length] + ')');
        for (let i = 1; i < 6; i++) {
          eq(open[i][1] - shut[i - 1][1], 0.5, k + ' 감은 동안 0.5초', 0.04);
          eq(shut[i][1] - open[i][1], 1.12, k + ' 뜬 동안 1.12초', 0.04);
        }
        ok(all(L.b, b => b.q.sp * 0.5 === 88), k + ' 한 번에 88칸');
      },
      seasons(k) {
        const e = at0(k),
          L = skillLog(e, k, {max: 20}),
          R = L.r[0],
          B = waves(L.b);
        ok(L.r.length === 1 && R.k === 'heat' && Math.abs(R.life - R.on - 9.4) < 0.001 && R.full === 2.1, k + ' 9.4초, 한쪽에 2.1초 ' + [R.life - R.on, R.full]);
        eq((Math.abs(R.w) * 180) / Math.PI, 15, k + ' 줄은 1초에 15도', 0.2);
        ok(B.length >= 5 && all(B, g => g.length === 14), k + ' 열넷씩 (' + B.map(g => g.length) + ')');
        times(B, 1.2 + 0.5, 1.45, k);
        ok(all(B, g => new Set(g.map(b => b.spr)).size === 2 && g.filter(b => b.spr === 'snow').length >= 5 && g.filter(b => b.spr === 'ember').length >= 5), k + ' 겨울 쪽은 눈, 여름 쪽은 불');
        const d = gap([R.x, R.y], [G.P.x, G.P.y]);
        ok(d > 55 && d < 82, k + ' 가운데 줄은 가까이에 ' + d.toFixed(0));
      },
      straightGaze(k) {
        /* 보스 둘레를 r칸 떨어져 빠르게 돌아 빛을 끝까지 돌게 한다 → [기록, 1초에 돈 각] */
        const spin = r => {
            let rate = 0,
              was = null;
            const e = at0(k),
              L = skillLog(e, k, {
                max: 20,
                drive: (t, q) => {
                  const a = Math.atan2(G.P.y - q.y, G.P.x - q.x) + 0.03;
                  [G.P.x, G.P.y] = [q.x + Math.cos(a) * r, q.y + Math.sin(a) * r];
                },
                see: (t, q) => {
                  const h = q.gz && q.gz[0];
                  if (h && was !== null && q.act === k && h.t > h.on + 0.1) rate = Math.max(rate, Math.abs(turn(h.a, was)) * 60);
                  was = h ? h.a : null;
                }
              });
            return [L, rate];
          },
          [L, near] = spin(60),
          [a, b1] = L.h;
        ok(L.h.length === 2 && all(L.h, h => h.k === 'gaze' && h.w === 24), k + ' 두 줄기, 폭 24 (' + L.h.length + ')');
        eq(a.life - a.on, 5.4, k + ' 5.4초', 0.001);
        eq(a.on, 1.15, k + ' 예고', 0.001);
        eq(b1.at, a.on + 2.7, k + ' 절반이 지나면 뒤로도', 0.05);
        ok(b1.on === 0.9, k + ' 뒤쪽 빛의 예고 ' + b1.on);
        eq((near * 180) / Math.PI, 34, k + ' 1초에 34도까지', 1);
        /* 멀수록 천천히: 어디에 있든 빛은 퇴마사의 걸음(1초에 62칸)보다 느리다 */
        for (const r of [100, 150, 220]) {
          const v = spin(r)[1] * r;
          ok(v > 44 && v < 55, k + ' ' + r + '칸 떨어진 곳에서 빛의 빠르기 ' + v.toFixed(0));
        }
      },
      thousandLi(k) {
        const e = at0(k),
          L = skillLog(e, k, {max: 20}),
          W = waves(L.w);
        ok(W.length === 7 && all(L.w, w => isLine(w) && w.w === 24 && w.len === 420 && Math.abs(w.max - 1.2) < 0.01), k + ' 일곱, 폭 24 예고 1.2 (' + W.length + ')');
        times(W, 0.12, 1.16, k);
        ok(L.h.length === 7 && all(L.h, (h, i) => h.k === 'wall' && h.life === 1.6 && h.a === L.w[i].a && h.x === L.w[i].x && h.w <= 24), k + ' 지나간 몸이 1.6초 벽이 됨 (' + L.h.length + ')');
        ok(all(L.w, w => Math.abs(side(w, {x: G.P.x, y: G.P.y})) <= 15.1), k + ' 퇴마사 자리를 지남');
        /* 비켜설 쪽(가까운 쪽으로 26칸)이 아직 남은 벽 속이 아니다 */
        let tight = 0;
        for (let s = 1; s < 14; s++) {
          const q = log(k, {after: 0}, s);
          q.w.forEach(w => {
            const n = Math.sign(side(w, {x: G.P.x, y: G.P.y})) || 1,
              x = G.P.x - Math.sin(w.a) * 26 * n,
              y = G.P.y + Math.cos(w.a) * 26 * n;
            for (const h of q.h) if (h.at < w.at + 0.6 && h.at + h.life > w.at + 0.6 && segDist(x, y, h.x, h.y, h.x + Math.cos(h.a) * h.len, h.y + Math.sin(h.a) * h.len) < h.w / 2 + 5) tight++;
          });
        }
        ok(tight <= 4, k + ' 비켜설 자리가 막힌 것 ' + tight + '/91');
      },
      dayNight(k) {
        const e = at0(k),
          L = skillLog(e, k, {max: 22}),
          J = L.lamp;
        ok(J.map(j => j.max.toFixed(1)).join() === '2.7,2.3,2.3,2.0,2.0,1.8', k + ' 여섯 번 2.7 → 1.8초 ' + J.map(j => j.max));
        ok(all(J, j => j.L.length === 3) && all(J, (j, i) => all(j.L, l => l.r === (i % 2 ? 23 : 13))), k + ' 낮은 기둥 셋, 밤은 등불 셋(원 23)');
        /* 셋 가운데 하나는 1.1초 안에 닿는다(가장 짧은 때가 1.8초). 여러 판, 부지런히 피하는 사람으로 */
        let late = 0,
          worst = 0,
          n = 0;
        for (let s = 1; s < 8; s++) {
          const q = at0(k, {}, s);
          let i = 0,
            last = null;
          skillLog(q, k, {
            max: 22,
            after: 0,
            drive: () => i++ % 6 || dodge(q),
            see: () => {
              if (!G.lamp || G.lamp === last) return;
              last = G.lamp;
              n++;
              const to = Math.min(
                ...last.L.map(l => {
                  if (!last.shade) return Math.max(0, gap([l.x, l.y], [G.P.x, G.P.y]) - l.r + 5);
                  /* 그늘은 기둥 뒤로 길게 뻗는다 */
                  let best = 1e9;
                  for (let u = 14; u < 90; u += 4) {
                    const D = gap([l.x, l.y], [q.x, q.y]),
                      x = l.x + ((l.x - q.x) / D) * u,
                      y = l.y + ((l.y - q.y) / D) * u;
                    best = Math.min(best, Math.max(0, gap([x, y], [G.P.x, G.P.y]) - l.r * (1 + u / D) + 5));
                  }
                  return best;
                })
              );
              worst = Math.max(worst, to / 62);
              if (to / 62 > 1.1) late++;
            }
          });
        }
        ok(n >= 40 && !late, k + ' 안전한 곳까지 1.1초 넘게 걸리는 것 ' + late + '/' + n + ', 가장 멀 때 ' + worst.toFixed(2) + '초');
      }
    };
    const V = {at: []},
      L0 = {n: 0, last: null, k: 0, seen: J => (J && J !== L0.last && ((L0.last = J), L0.k++), L0.k)};
    const by = (k, f, d = 0.05) => ({easy: (L, q) => eq(f(q) / f(L), 1.3, '① ' + k + ' 쉬움', d)});
    suite(NEW, SPEC, {
      eatStraight: {...by('eatStraight', L => L.r[0].on, 0.001), hit: 1},
      twoBeasts: {hit: 1, ...by('twoBeasts', L => L.b[0].q.life0 || L.b[0].q.wait0 || 1, 9)},
      quillField: {...by('quillField', L => L.b[0].q.go, 0.001)},
      northWind: {hmul: [1], ...by('northWind', L => L.h[0].on, 0.001)},
      underWing: {max: 13, ...by('underWing', L => L.lamp[0].max, 0.001)},
      winterBreath: {},
      blinkStep: {...by('blinkStep', L => waves(L.b)[1][0].at - waves(L.b)[0][0].at, 0.15)},
      seasons: {mul: [0.8], ...by('seasons', L => L.r[0].full, 0.001)},
      straightGaze: {mul: [0.8], hmul: [0.8], ...by('straightGaze', L => L.h[0].on, 0.001)},
      thousandLi: {hmul: [0.7], late: 2.6},
      dayNight: {max: 18, ...by('dayNight', L => L.lamp[0].max, 0.001)}
    });
    /* ⑦ 두 보스의 표 */
    KIT.forms({
      gunggi: ['날개를 편 궁기', '북풍에서 난 궁기', ['eatStraight', 'twoBeasts', 'quillField'], ['northWind', 'fourBeast', 'underWing']],
      chokeum: ['겨울을 불고 여름을 내쉬는 촉음', '아홉 어둠을 비추는 촉룡', ['winterBreath', 'blinkStep', 'seasons'], ['straightGaze', 'thousandLi', 'dayNight']]
    });
    ok(Object.keys(NEW).every(k => !BORROW.includes(k)), '⑦ 빌려 쓰는 목록에 새 기술 없음');
    /* ⑦ 촉음: 첫 모습의 필살기는 「눈을 감다」 하나, 「눈을 뜨다」는 보통 기술로 남는다. 막 보스 열다섯이 모두 두 번 변한다 */
    {
      const D = BOSS.chokeum;
      ok(D.ults.length === 1 && D.ults[0].n === '눈을 감다 · 밤' && !D.thr, '⑦ 촉음의 필살기 ' + D.ults.map(u => u.n) + ' ' + D.thr);
      ok(D.skills.length === 4 && D.skills.some(s => BSK[s].label === '눈을 뜨다'), '⑦ 「눈을 뜨다」는 보통 기술 ' + D.skills.map(s => BSK[s].label));
      ok(STAGES.every(s => BOSS[s.boss].p2 && BOSS[s.boss].p3), '⑦ 막 보스 열다섯이 모두 두 번 변함');
      const e = bossStage('chokeum', 0, 5);
      e.ults = bossUlts(D, false);
      e.hp = e.maxHp * 0.84;
      bossStep(e);
      ok(e.ulting && e.act === D.ults[0].sk, '⑦ 촉음 85%에서 「눈을 감다」');
    }
    /* ⑨ 부적으로 되살아나면 두 넋도 다른 탄과 함께 사라진다. 없어진 자리에서 가시가 터지거나 없는 넋끼리 다투지 않는다 */
    {
      const e = at0('twoBeasts', {}, 3),
        P = G.P,
        run = n => {
          let most = 0,
            daze = false;
          for (let i = 0; i < n && e.act; i++) {
            P.iframe = e.cd = 1e9;
            steer2(Math.cos(i / 50), Math.sin(i / 50));
            bossStep(e);
            most = Math.max(most, G.ebul.length);
            daze = daze || G.bits.some(f => f.m === 'daze');
          }
          return [most, daze];
        };
      e.act = 'twoBeasts';
      BSK.twoBeasts.start(e);
      ok(run(150)[0] === 2, '⑨ 두 넋');
      P.maxHp = 100;
      P.hp = P.revive = 1;
      P.iframe = 0;
      damagePlayer(1e6);
      P.maxHp = 1e9;
      const [n, d] = run(900);
      ok(!n && !d && !e.act, '⑨ 되살아난 뒤 생긴 탄 ' + n + ' · 없는 넋끼리 다툼 ' + d + ' · 남은 기술 ' + e.act);
    }
    /* ⑨ 멈춘 눈의 점선은 정말 나아갈 만큼. 액운으로 탄이 빨라져도 */
    for (const m of [1, 1.4]) {
      const e = at0('blinkStep');
      let q = null,
        from = null,
        dot = 0,
        go = 0;
      G.mods.eBul = m;
      skillLog(e, 'blinkStep', {
        see: () => {
          if (go || e.act !== 'blinkStep') return;
          if (!q && !e.lid.go && G.ebul.length) {
            const all0 = G.ebul,
              r0 = b.rect;
            q = all0[0];
            from = [q.x, q.y];
            G.ebul = [q];
            b.rect = (x, y) => (dot = Math.max(dot, gap([x, y], from)));
            BIT_DRAW.lids({o: e.lid, on: e});
            b.rect = r0;
            G.ebul = all0;
          } else if (q && !e.lid.go && gap([q.x, q.y], from) > 1) go = gap([q.x, q.y], from);
        }
      });
      ok(go > 80 && dot < go + 2 && dot > go - 12, '⑨ 눈의 점선 ' + dot.toFixed(0) + '칸, 정말 가는 길 ' + go.toFixed(0) + '칸(탄 빠르기 ' + m + '배)');
    }
    /* ⑧ 화면: 가장 좁은 화면에서도 기둥과 등불, 날개 밑이 화면 안(부지런히 피하는 사람 기준) */
    for (const [w, h, z] of VIEWS) {
      size(w, h, z);
      const [hw, hh] = half();
      for (const k of ['dayNight', 'underWing']) {
        const e = at0(k, {}, 4);
        let out = 0,
          n = 0,
          i = 0,
          last = null;
        skillLog(e, k, {
          after: 0,
          max: 22,
          drive: () => i++ % 6 || dodge(e),
          see: () => {
            if (!G.lamp || G.lamp === last) return;
            last = G.lamp;
            n++;
            if (!last.L.some(l => Math.abs(l.x - G.P.x) < hw - 6 && Math.abs(l.y - G.P.y) < hh - 6)) out++;
          }
        });
        ok(n && !out, '⑧ ' + w + '×' + h + ' ' + k + ' 안전한 곳이 하나도 안 보임 ' + out + '/' + n);
      }
    }
    size(800, 600);
  }
}
console.log(fails.length ? 'FAIL | ' + fails.slice(0, 24).join(' | ') + (fails.length > 24 ? ' | … ' + fails.length + '개' : '') : 'PASS boss_skills_e');
if (fails.length) process.exitCode = 1;
