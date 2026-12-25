// v23.6 제6~10막 중간 보스의 새 기술 다섯: 숫자가 설계서 §4와 같은지, 끝나는지, 끊겨도 남는 것이 없는지, 피할 수 있는지
// 설계: docs/superpowers/specs/2026-12-25-6to10-design.md §4
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
// @include tests/lib/tale_helpers.js
// @include tests/lib/boss_helpers.js
// @include tests/lib/skill_checks.js
{
  const NEW = {
    horseLap: ['yeoksin', 1],
    snowRoll: ['baekdusan', 1],
    spitOrbs: ['bulgae', 1],
    footFire: ['jigwi', 1],
    yardSweep: ['jangjamari', 1]
  };
  const none = Object.keys(NEW).filter(k => !BSK[k]);
  ok(!none.length, none.map(k => 'BSK.' + k).join(' · ') + ' 없음');
  if (!none.length) {
    const {isLine, isDot, eq, times, mid, end, side, gap, turn, sorted, size, half, VIEWS, suite} = KIT;
    const stage = (k, seed = 11, o) => midStage(NEW[k][0], 1, seed, o),
      log = (k, o) => skillLog(stage(k), k, {max: 18, ...o}),
      all = (A, f) => A.every(f),
      list = A => A.map(v => (typeof v === 'number' ? +v.toFixed(2) : v)).join(', ');
    const SPEC = {
      horseLap(k) {
        const path = [];
        let c;
        const L = log(k, {
            see: (t, e) => {
              c ??= [e.gx, e.gy];
              if (e.ph === 1) path.push([t, e.x, e.y]);
            }
          }),
          D = L.w.filter(w => w.dmg);
        ok(L.z.length >= 20 && all(L.z, z => z.r === 11), k + ' 병든 안개 원 11 (' + L.z.length + ')');
        ok(all(L.z, z => Math.abs(((z.x - c[0]) / 86) ** 2 + ((z.y - c[1]) / 76) ** 2 - 1) < 0.02), k + ' 86×76 고리 위에');
        eq(path[path.length - 1][0] - path[0][0], 1.5, k + ' 한 바퀴 1.5초', 0.05);
        /* 고리의 열린 쪽: 안개와 안개 사이가 가장 넓은 곳 */
        const A = L.z.map(z => Math.atan2((z.y - c[1]) / 76, (z.x - c[0]) / 86)).sort((a, b) => a - b),
          G1 = A.map((a, i) => [(i ? a : a + TAU) - A[(i + A.length - 1) % A.length], a]),
          open = Math.max(...G1.map(g => g[0]));
        ok(open > 1.1 && open < 1.55, k + ' 70도쯤 열려 있음 (' + ((open * 180) / Math.PI).toFixed(0) + '도)');
        const m = G1.find(g => g[0] === open),
          a = m[1] - open / 2,
          out = Array.from({length: 30}, (_, i) => [c[0] + Math.cos(a) * i * 5, c[1] + Math.sin(a) * i * 5]);
        ok(all(L.z, z => all(out, p => gap(p, [z.x, z.y]) > 11 + 5)), k + ' 열린 쪽으로 곧장 나가면 안개에 닿지 않음');
        ok(D.length === 2 && all(D, w => isLine(w) && w.w === 24 && w.len === 185 && Math.abs(w.max - 0.78) < 0.01), k + ' 두 번 가로지름, 폭 24 길이 185 예고 0.78 (' + D.length + ')');
        ok(L.z.every(z => z.at + z.life > D[0].at + 0.5), k + ' 처음 가로지를 때 고리가 남아 있음');
        /* 막 보스 자리(원정·「바리공주」)에서는 몸이 14칸으로 커진다. 달려드는 줄도 그만큼 넓다 */
        const e = midStage('yeoksin', 1, 11, {main: true}),
          R1 = e.r,
          X = skillLog(e, k, {max: 18}).w.filter(w => w.dmg && isLine(w));
        ok(R1 === 14 && X.length === 2 && all(X, w => w.w >= R1 * 2), k + ' 막 보스 자리: 몸 ' + R1 * 2 + '보다 좁은 줄 ' + X.map(w => w.w));
      },
      snowRoll(k) {
        const S = new Map();
        const L = log(k, {
            see: (t, e, L) => {
              for (const b of L.b)
                if (b.q.a !== undefined && b.q.life > 0) {
                  const q = b.q,
                    o = S.get(b) || {r: [], v: []};
                  if (o.x !== undefined) o.v.push(Math.hypot(q.x - o.x, q.y - o.y) * 60);
                  [o.x, o.y] = [q.x, q.y];
                  o.r.push(q.r);
                  S.set(b, o);
                }
            }
          }),
          B = L.b.filter(b => S.has(b)),
          I = waves(L.b.filter(b => b.spr === 'ice')),
          W = waves(L.w);
        ok(W.length === 4 && all(L.w, w => w.thin && !w.dmg && Math.abs(w.max - 0.62) < 0.01), k + ' 길은 0.62초 먼저 점선 (' + W.length + ')');
        times(W, 0.12, 0.95, k);
        ok(B.length === 4, k + ' 눈덩이 넷 (' + B.length + ')');
        B.forEach((b, i) => {
          const o = S.get(b);
          eq(b.at, W[i][0].at + 0.62, k + ' 점선이 끝나면 구름');
          ok(Math.abs(side(L.w[i], b)) < 0.5, k + ' 점선을 따라');
          ok(o.r[0] >= 7 && o.r[0] < 7.5 && Math.max(...o.r) === 25, k + ' 원 7에서 25로 (' + list([o.r[0], Math.max(...o.r)]) + ')');
          eq(o.v[1], 74, k + ' 처음 빠르기 72', 3);
          eq(Math.max(...o.v), 160, k + ' 끝 빠르기 160', 1);
          ok(all(o.r, (r, j) => !j || r >= o.r[j - 1]), k + ' 작아지지 않음');
        });
        ok(I.length === 4 && all(I, g => g.length === 8 && all(g, b => Math.abs(b.v - 66) < 0.5)), k + ' 깨지며 얼음 조각 여덟 (' + I.map(g => g.length) + ')');
      },
      spitOrbs(k) {
        const L = log(k),
          W = waves(L.w),
          Z = L.z;
        ok(W.length === 5 && all(L.w, w => w.r === 35 && Math.abs(w.max - 1.25) < 0.01), k + ' 다섯 번 원 35 예고 1.25 (' + W.length + ')');
        times(W, 0.12, 1.05, k);
        ok(Z.map(z => (z.q.slow ? '달' + z.r : '해' + z.r)).join() === '해22,달29,해22,달29,해22', k + ' 해와 달을 번갈아 (' + Z.map(z => z.r) + ')');
        ok(all(Z, z => Math.abs(z.life - 2) < 0.03), k + ' 2초 남음');
        ok(all(Z, (z, i) => z.x === L.w[i].x && z.y === L.w[i].y), k + ' 떨어진 자리에');
        /* 달의 자리에 서 있으면 느려지기만 한다 */
        const e = stage(k, 5),
          P = G.P;
        G.ezones.push({...Z[1].q, x: P.x, y: P.y, life: 1});
        P.iframe = 0;
        P.slowT = 0;
        let hit = 0;
        for (let i = 0; i < 20; i++) if (bossStep(e)) hit++;
        ok(!hit && P.slowT > 0, k + ' 달의 자리는 느려지기만 함 (' + hit + ')');
      },
      footFire(k) {
        const foot = [];
        const L = log(k, {
          drive: t => steer2(1, 0),
          see: t => foot.push([t, G.P.x, G.P.y + 1])
        });
        ok(L.z.length >= 45 && L.z.length <= 48 && all(L.z, z => z.r === 11 && Math.abs(z.life - 2) < 0.03), k + ' 4.7초 동안 0.1초마다, 원 11 2초 (' + L.z.length + ')');
        for (const z of L.z) {
          const f = foot.find(f => f[0] >= z.at - 0.8 - 1e-6);
          ok(f && gap([f[1], f[2]], [z.x, z.y]) < 3.5, k + ' 0.8초 전에 밟은 자리');
        }
        /* 걸으면 안 맞고, 멈춰 서면 맞는다 */
        const go = f => {
            const e = stage(k, 6, {dx: 150, dy: 100});
            e.act = k;
            BSK[k].start(e);
            let hit = 0;
            for (let i = 0; i < 60 * 7; i++) {
              f(i);
              G.P.iframe = 0;
              e.cd = 1e9;
              e.x = G.P.x - 150;
              if (bossStep(e)) hit++;
            }
            joy = null;
            return hit;
          },
          walk = go(i => steer2(Math.cos(i / 160), Math.sin(i / 160))),
          stand = go(() => steer2(0, 0));
        ok(!walk, k + ' 걸으면 안 맞음 (' + walk + ')');
        ok(stand > 0, k + ' 멈춰 서면 맞음 (' + stand + ')');
      },
      yardSweep(k) {
        const T = [],
          V = [];
        let opp = 0,
          near = 1e9,
          n = 0,
          say = 0;
        const L = log(k, {
            see: (t, e) => {
              if (G.bits.some(f => f.say === '얼쑤!')) say++;
              if (!e.tw || e.ph < 1 || e.ph > 3) return;
              const {x, y} = G.P;
              n++;
              opp = Math.max(opp, gap([e.x + e.tw.x, e.y + e.tw.y], [2 * e.gx, 2 * e.gy]));
              for (const z of G.ezones) near = Math.min(near, gap([z.x, z.y], [e.gx, e.gy]));
              T.push([t, e.ga, e.ph]);
            }
          }),
          Z = L.z;
        ok(Z.length === 12 && all(Z, z => z.r === 7.5), k + ' 띠는 원 7.5씩 열둘 (' + Z.length + ')');
        ok(n > 200 && opp < 0.01, k + ' 짝은 늘 맞은편 (' + opp.toFixed(2) + ')');
        ok(near >= 12.2, k + ' 가운데 13칸 안에는 띠가 없음 (' + near.toFixed(1) + ')');
        for (let i = 1; i < T.length; i++) if (T[i][2] === T[i - 1][2]) V.push([T[i][2], turn(T[i][1], T[i - 1][1]) * 60]);
        const v = p => V.filter(q => q[0] === p).map(q => q[1]),
          len = p => {
            const a = T.filter(q => q[2] === p);
            return a[a.length - 1][0] - a[0][0];
          };
        eq(Math.max(...v(1).map(Math.abs)), 1.12, k + ' 1초에 1.12라디안까지', 0.02);
        eq(len(1), 2.1, k + ' 2.1초 돎', 0.05);
        eq(len(2), 0.55, k + ' 0.55초 멈칫', 0.05);
        eq(len(3), 2.1, k + ' 거꾸로 2.1초', 0.05);
        ok(all(v(2), x => Math.abs(x) < 1e-6) && Math.sign(v(1)[5]) === -Math.sign(v(3)[5]), k + ' 멈췄다가 거꾸로');
        ok(say > 20, k + ' 「얼쑤!」');
        const sg = L.w.find(w => !w.dmg);
        ok(sg && sg.thin && sg.len === 176, k + ' 띠가 놓일 자리를 점선으로');
        /* 한가운데에 가만히 서 있으면 띠에 닿지 않는다 */
        const e = stage(k, 9),
          P = G.P;
        e.act = k;
        BSK[k].start(e);
        let hit = 0;
        while (e.act) {
          P.iframe = 0;
          e.cd = 1e9;
          if (bossStep(e)) hit++;
        }
        ok(!hit, k + ' 한가운데는 안전 (' + hit + ')');
      }
    };
    const span = (L, q, k, d = 0.05) => eq(q.end / L.end, 1.3, '① ' + k + ' 쉬움의 길이', d);
    suite(NEW, SPEC, {
      horseLap: {easy: (L, q) => eq(q.w.find(w => w.dmg).max / L.w.find(w => w.dmg).max, 1.3, '① horseLap 쉬움 예고', 0.02), after: () => 0},
      snowRoll: {after: q => q.spr === 'ice'},
      spitOrbs: {after: q => q.life <= 2 && q.dmg !== undefined},
      footFire: {
        easy: (L, q) => {
          eq(q.z[0].at / L.z[0].at, 1.3, '① footFire 쉬움: 불이 붙는 때', 0.05);
          ok(Math.abs(q.z.length - L.z.length) <= 2, '① footFire 쉬움: 불의 수는 그대로 (' + q.z.length + ')');
        }
      },
      yardSweep: {easy: (L, q) => eq(q.w[0].max / L.w[0].max, 1.3, '① yardSweep 쉬움 예고', 0.02)}
    });
    /* ⑦ 다섯 보스의 표: 이름 · 말 · 피하는 법 */
    const TABLE = {
      yeoksin: ['싸리말을 탄 손님', '대접이 소홀하구나. 말머리를 돌려라!', '안개 고리의 열린 쪽으로 빠져나가기!'],
      baekdusan: ['얼음을 두른 설산 괴수', '이 산의 눈은 모두 내 것이다!', '눈덩이는 굴러갈수록 커진다. 일찍 비켜서기!'],
      bulgae: ['해를 문 불개', '뜨거워도 놓지 않는다!', '해는 태우고 달은 얼린다. 떨어질 자리 밖으로!'],
      jigwi: ['탑을 휘감은 불', '여왕님이 다녀가셨다… 나는 잠들어 있었다!', '내 발자국에 불이 붙는다. 멈추지 말기!'],
      jangjamari: ['둘이 된 장자마리', '얼쑤! 마당을 넓혀라!', '가운데 가까이에서 띠를 따라 돌기!']
    };
    for (const id in TABLE) {
      const m = BOSS[id].m2,
        [n, say, hint] = TABLE[id];
      ok(m && m.add.join() === MIDS2[id][1] && m.n === n && m.say === say && m.hint === hint && /^#[0-9a-f]{6}$/.test(m.col) && !m.ult && !m.drop, '⑦ ' + id + ' 표 ' + (m && m.n));
      if (!m) continue;
      /* 50%에서 한 번. 지금 기술은 빠지지 않는다. 막 보스 자리(설화·원정)에서도 */
      for (const main of [false, true]) {
        const e = midStage(id, 0, 5, {main}),
          had = e.skills.slice();
        e.hp = e.maxHp * 0.51;
        bossStep(e);
        ok(!G.morph, '⑦ ' + id + ' 51%에서는 그대로');
        e.act = null;
        e.hp = e.maxHp * 0.5;
        bossStep(e);
        ok(G.morph && G.morph.to === m && Math.abs(G.morph.max - 1.1) < 1e-9, '⑦ ' + id + (main ? ' 막 보스 자리에서도' : '') + ' 50%에서 변함');
        for (let i = 0; i < 100 && G.morph; i++) bossStep(e);
        ok(e.pn === 1 && had.every(s => e.skills.includes(s)) && e.skills.includes(m.add[0]) && e.first === m.add[0], '⑦ ' + id + ' 기술 ' + e.skills);
        e.hp = e.maxHp * 0.1;
        e.act = null;
        bossStep(e);
        ok(!G.morph, '⑦ ' + id + ' 한 번만 변함');
      }
      /* 어려움과 액운 8의 필살기는 25%로 */
      const e = midStage(id, 0, 5);
      G.mods.midUlt = true;
      ok(bossUlts(e.def, true).join() === '0.25', '⑦ ' + id + ' 필살기 25%');
    }
    ok(
      Object.keys(BOSS)
        .filter(id => BOSS[id].m2)
        .sort()
        .join() === Object.keys(MST).sort().join(),
      '⑦ 한 번 변하는 중간 보스는 제1~15막의 열다섯'
    );
    ok(Object.keys(NEW).every(k => !BORROW.includes(k)), '⑦ 빌려 쓰는 목록에 없음');
    /* ⑧ 마당 열기: 끊기면 띠와 짝이 함께 사라지고(되살아날 때는 기술이 이어지므로 남는다), 끝나면 아무것도 붙어 있지 않다 */
    {
      const up = () => {
        const e = stage('yardSweep', 8);
        e.act = 'yardSweep';
        BSK.yardSweep.start(e);
        for (let i = 0; i < 100; i++) {
          G.P.iframe = 1e9;
          e.cd = 1e9;
          bossStep(e);
        }
        return e;
      };
      let e = up();
      ok(e.sp.length === 12 && e.tw && G.bits.filter(f => f.hold).length >= 13, '⑧ 준비: 띠 열둘과 짝');
      const P = G.P;
      P.maxHp = 100;
      P.hp = 1;
      P.revive = 1;
      P.iframe = 0;
      damagePlayer(1e6);
      ok(e.sp && e.tw && G.ezones.length === 12 && G.bits.filter(f => f.hold).length === 13, '⑧ 되살아나면 띠와 그림이 함께 남음 (' + [G.ezones.length, G.bits.filter(f => f.hold).length] + ')');
      e = up();
      kill(e);
      bossStep(e);
      ok(!G.ezones.length && !G.bits.some(f => f.hold), '⑧ 쓰러지면 띠와 짝이 사라짐');
      e = up();
      while (e.act) {
        G.P.iframe = 1e9;
        e.cd = 1e9;
        bossStep(e);
      }
      bossStep(e);
      ok(!e.sp && !e.tw && !G.ezones.length && !G.bits.some(f => f.hold), '⑧ 끝나면 남지 않음');
    }
    /* ⑨ 고리와 띠는 좁은 휴대폰에서도 대부분 보인다: 열린 쪽의 자리와 짝이 화면 안 */
    for (const [w, h, z] of VIEWS) {
      size(w, h, z);
      const [hw, hh] = half();
      let out = 0;
      log('yardSweep', {
        see: (t, e) => {
          if (e.tw && (Math.abs(e.tw.x - G.P.x) > hw || Math.abs(e.tw.y - G.P.y) > hh)) out++;
        }
      });
      ok(!out, '⑨ ' + w + '×' + h + ' 짝이 화면 밖 ' + out);
    }
    size(800, 600);
  }
}
console.log(fails.length ? 'FAIL | ' + fails.slice(0, 24).join(' | ') + (fails.length > 24 ? ' | … ' + fails.length + '개' : '') : 'PASS mid_skills_b');
if (fails.length) process.exitCode = 1;
