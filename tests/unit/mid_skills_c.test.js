// v23.7 제11~15막 중간 보스의 새 기술 다섯: 숫자가 설계서 §4와 같은지, 끝나는지, 끊겨도 남는 것이 없는지, 피할 수 있는지, 표와 변하는 때
// 설계: docs/superpowers/specs/2026-12-25-11to15-design.md §4
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
// @include tests/lib/tale_helpers.js
// @include tests/lib/boss_helpers.js
// @include tests/lib/skill_checks.js
{
  const NEW = {reedCry: ['mabok', 1], stoneChime: ['myeongsa', 1], tailWheel: ['jegeon', 1], twinSweep: ['biyu', 1], shieldAxe: ['hyeongcheon', 1]},
    none = Object.keys(NEW).filter(k => !BSK[k]);
  ok(!none.length, none.map(k => 'BSK.' + k).join(' · ') + ' 없음');
  if (!none.length) {
    const {isLine, isArc, eq, times, end, side, gap, turn, size, half, VIEWS, suite} = KIT;
    const stage = (k, seed = 11, o) => midStage(NEW[k][0], 1, seed, o),
      log = (k, o, seed) => skillLog(stage(k, seed), k, {max: 16, ...o}),
      all = (A, f) => A.every(f),
      list = A => A.map(v => (typeof v === 'number' ? +v.toFixed(2) : v)).join(', ');
    const SPEC = {
      /* ---------- 제11막 마복 ---------- */
      reedCry(k) {
        for (let s = 1; s < 9; s++) {
          const hop = [],
            shown = [];
          let vis = 0,
            eyes = null;
          const e = stage(k, s),
            [px, py] = [G.P.x, G.P.y],
            L = skillLog(e, k, {
              max: 16,
              see: (t, q) => {
                if (q.act !== k) return;
                const i = q.tuft.findIndex(l => gap([l.x, l.y], [q.x, q.y]) < 1);
                if (i >= 0 && hop[hop.length - 1] !== i && q.hidden) hop.push(i);
                /* 흔들리는 수풀 = 지금 숨은 수풀 */
                const sh = q.tuft.filter(l => l.shake > G.time);
                if (q.hidden && sh.length) shown.push(sh.includes(q.tuft[q.ti]));
                if (q.hidden && !q.dash) vis++;
                const y = q.tuft.findIndex(l => l.eyes > G.time);
                if (y >= 0) eyes = y;
              }
            }),
            w = L.w[0],
            T = e.tuft;
          ok(T.length === 5 && all(T, l => Math.abs(gap([l.x, l.y], [px, py]) - 68) < 3), k + ' 수풀 다섯이 둘레에 (' + list(T.map(l => gap([l.x, l.y], [px, py]))) + ')');
          ok(hop.length === 5, k + ' 네 번 옮김 (씨앗 ' + s + ', ' + (hop.length - 1) + ')');
          ok(shown.length > 60 && all(shown, Boolean), k + ' 흔들리는 수풀에 숨어 있음');
          ok(L.w.length === 1 && isLine(w) && w.w === 26 && Math.abs(w.max - 0.78) < 0.01, k + ' 튀어나오는 줄 폭 26 예고 0.78');
          ok(eyes === hop[4] && gap([w.x, w.y], [T[eyes].x, T[eyes].y]) < 0.01, k + ' 눈이 빛나는 수풀에서 튀어나옴 (씨앗 ' + s + ')');
          ok(Math.abs(side(w, {x: px, y: py})) < 0.5 && gap(end(w), [px, py]) > 50, k + ' 퇴마사 자리를 지나 50칸 넘게');
        }
      },
      /* ---------- 제12막 명사 ---------- */
      stoneChime(k) {
        const hung = new Set(),
          L = log(k, {
            see: () => {
              for (const f of G.bits) if (f.m === 'chime') hung.add(f);
            }
          }),
          W = waves(L.w),
          H = [...hung];
        ok(W.length === 12 && all(W, g => g.length === 2), k + ' 열두 번 두 줄기씩 (' + W.length + ')');
        times(W, 0.12, 0.5, k);
        ok(all(L.w, w => isLine(w) && w.w === 14 && w.len === 210 && Math.abs(w.max - 1) < 0.01), k + ' 폭 14 길이 210 예고 1초');
        ok(H.length === 12, k + ' 경돌 여섯씩 두 번 (' + H.length + ')');
        for (const g of W) {
          const f = H.find(q => q.x === g[0].x && q.y === g[0].y),
            down = f && !f.flip ? Math.PI / 2 : -Math.PI / 2;
          ok(f && all(g, w => Math.abs(Math.abs(turn(w.a, down)) - 0.72) < 0.001) && turn(g[0].a, down) * turn(g[1].a, down) < 0, k + ' 경돌의 두 다리 쪽으로');
          /* 울리는 경돌은 하얘진다: 그림의 때와 터지는 때가 같다 */
          eq(f.at + (H.indexOf(f) < 6 ? 0.12 : 3.12), g[0].at + g[0].max, k + ' 하얗게 울리는 때', 0.05);
        }
      },
      /* ---------- 제13막 제건 ---------- */
      tailWheel(k) {
        for (let s = 1; s < 7; s++) {
          const run = [],
            e = stage(k, s);
          let stop = null,
            daze = null;
          const L = skillLog(e, k, {
              max: 16,
              drive: t => steer2(Math.cos(t * 2) * 0.6, Math.sin(t * 1.4) * 0.6),
              see: (t, q) => {
                if (q.dash && !run.some(r => r[0] === q.dash)) run.push([q.dash, t]);
                const d = G.bits.find(f => f.m === 'daze');
                if (d && !daze) (daze = d), (stop = gap([q.x, q.y], [G.P.x, G.P.y]));
              }
            }),
            path = L.w.filter(w => w.wide);
          ok(run.length === 3 && path.length === 3 && all(run, r => r[0].sp === 205), k + ' 세 번 구름, 빠르기 205 (' + [run.length, path.length] + ')');
          ok(all(path, w => w.thin && !w.dmg && w.w === 30), k + ' 길은 다치지 않는 점선, 폭 30');
          run.forEach(([d, t], i) => {
            const w = path[i],
              [x, y] = d.at(0),
              [X, Y] = d.at(d.len);
            ok(gap([x, y], [w.x, w.y]) < 0.01 && gap([X, Y], end(w)) < 0.01, k + ' 보인 길 그대로 구름 ' + (i + 1));
            ok(t - w.at > (i ? 0.25 : 1), k + ' 구르기 전에 보임 ' + (t - w.at).toFixed(2));
            if (i) ok(gap([x, y], run[i - 1][0].at(run[i - 1][0].len)) < 0.01, k + ' 길이 이어짐');
          });
          ok(L.h.length === 1 && L.h[0].k === 'wheel' && L.h[0].r === 15, k + ' 바퀴의 몸 15');
          ok(daze && daze.life === 1.7 && stop < 90, k + ' 끝나면 곁에서 1.7초 어지러움 (씨앗 ' + s + ', ' + (stop && stop.toFixed(0)) + '칸)');
        }
      },
      /* ---------- 제14막 비유 ---------- */
      twinSweep(k) {
        const L = log(k),
          h = L.h[0];
        ok(L.h.length === 1 && h.k === 'twin' && Math.abs(h.life - h.on - 4.4) < 0.001 && h.on === 1.3, k + ' 4.4초 ' + [h.life - h.on, h.on]);
        eq((h.w * 180) / Math.PI, 58, k + ' 1초에 58도', 0.6);
        ok(TWIN_GAP.join() === '40,72,80,112' && TWIN_LEN === 168, k + ' 아치 40~72, 80~112, 길이 168');
        /* 두 몸은 앞에서 엇갈려 서로의 자리를 지나 뒤쪽까지 간다 */
        const a = i => t => turn(twinAng(h, i, t), h.a);
        ok(a(0)(h.on) < -2 && a(1)(h.on) > 2 && a(0)(h.life) > 1.9 && a(1)(h.life) < -1.9, k + ' 양옆 뒤에서 앞으로 엇갈림');
        /* 달아나면 따라온다 */
        const e = stage(k, 5);
        let far = 0;
        skillLog(e, k, {max: 16, after: 0, drive: () => steer2(1, 0), see: () => (far = Math.max(far, gap([e.x, e.y], [G.P.x, G.P.y])))});
        ok(far < 165, k + ' 달아나도 몸 길이 안에 (' + far.toFixed(0) + ')');
      },
      /* ---------- 제15막 형천 ---------- */
      shieldAxe(k) {
        for (let s = 1; s < 7; s++) {
          const guard = [],
            e = stage(k, s),
            pos = [];
          const L = skillLog(e, k, {
              max: 16,
              drive: () => steer2(0.5, 0.2),
              see: (t, q, Q) => {
                for (const f of G.bits) if (f.m === 'guard' && !guard.includes(f)) guard.push(f), pos.push([G.P.x, G.P.y]);
              }
            }),
            W = waves(L.w);
          ok(W.length === 5 && all(W, g => g.length === 1 && isArc(g[0])), k + ' 다섯 번 (' + W.length + ')');
          W.forEach(([w], i) => {
            eq(w.max, i % 4 ? 1.2 : 1.35, k + ' ' + (i + 1) + '번째 예고');
            if (i < 4) {
              ok(!w.r0 && w.r === 140 && w.h === Math.PI / 2, k + ' 반 바퀴, 반지름 140');
              ok(Math.abs(Math.abs(turn(guard[i].a, w.a)) - Math.PI) < 0.001, k + ' 방패는 안전한 쪽에');
              /* 방패 쪽 반은 어디나 안전하다 */
              for (const q of [-1.2, 0, 1.2]) ok(!arcHit(w, w.x + Math.cos(guard[i].a + q) * 60, w.y + Math.sin(guard[i].a + q) * 60, 5), k + ' 방패 쪽 반쪽은 안전');
              /* 퇴마사 곁에서 벤다: 멀면 뛰어든다 */
              ok(gap([w.x, w.y], pos[i]) < 80, k + ' 곁에서 벰 ' + gap([w.x, w.y], pos[i]).toFixed(0));
            } else ok(w.r0 === 46 && w.r === 140 && w.h >= Math.PI, k + ' 마지막은 46칸 밖을 모두');
          });
          for (const i of [1, 3]) eq(Math.abs(turn(W[i][0].a, W[i - 1][0].a)), 0.6, k + ' 한 번에 34도', 0.01);
          ok(turn(W[1][0].a, W[0][0].a) * turn(W[3][0].a, W[2][0].a) < 0, k + ' 두 번마다 거꾸로');
        }
      }
    };
    suite(NEW, SPEC, {
      reedCry: {hit: 0.6},
      tailWheel: {hmul: [1], easy: (L, q) => eq(q.w[0].max / L.w[0].max, 1.3, '① tailWheel 쉬움 예고', 0.01)},
      twinSweep: {hmul: [0.9], easy: (L, q) => eq(q.h[0].on / L.h[0].on, 1.3, '① twinSweep 쉬움 예고', 0.001)}
    });
    /* ⑦ 다섯 보스의 표: 이름 · 말 · 피하는 법 */
    const TABLE = {
      mabok: ['아기 울음을 내는 마복', '응애… 응애… 이리 온, 가까이.', '흔들리는 수풀을 눈으로 좇기!'],
      myeongsa: ['가뭄을 울리는 명사', '경쇠가 울리면 강바닥이 드러난다!', '경돌의 두 다리가 가리키는 쪽을 비키기!'],
      jegeon: ['꼬리를 문 제건', '으허엉! 꼬리를 물었으니 멈출 수가 없다!', '튕겨서 되돌아온다. 주황 점선 밖으로!'],
      biyu: ['머리 하나에 몸이 둘인 비유', '한 머리에 두 몸이니, 갈 곳이 없으리라!', '몸이 솟은 아치 밑으로 지나가기!'],
      hyeongcheon: ['방패와 도끼로 춤추는 형천', '머리가 없어도 춤은 멈추지 않는다!', '도끼는 벤다. 방패 쪽으로 돌아서기!']
    };
    for (const id in TABLE) {
      const m = BOSS[id].m2,
        [n, say, hint] = TABLE[id];
      ok(m && m.add.join() === MIDS3[id][1] && m.n === n && m.say === say && m.hint === hint && /^#[0-9a-f]{6}$/.test(m.col) && !m.ult && !m.drop, '⑦ ' + id + ' 표 ' + (m && m.n));
      if (!m) continue;
      /* 50%에서 한 번. 지금 기술은 빠지지 않는다 */
      const e = midStage(id, 0, 5),
        had = e.skills.slice();
      e.hp = e.maxHp * 0.51;
      bossStep(e);
      ok(!G.morph, '⑦ ' + id + ' 51%에서는 그대로');
      e.act = null;
      e.hp = e.maxHp * 0.5;
      bossStep(e);
      ok(G.morph && G.morph.to === m && Math.abs(G.morph.max - 1.1) < 1e-9, '⑦ ' + id + ' 50%에서 변함');
      for (let i = 0; i < 100 && G.morph; i++) bossStep(e);
      ok(e.pn === 1 && had.every(s => e.skills.includes(s)) && e.skills.includes(m.add[0]) && e.first === m.add[0], '⑦ ' + id + ' 기술 ' + e.skills);
      e.hp = e.maxHp * 0.1;
      e.act = null;
      bossStep(e);
      ok(!G.morph, '⑦ ' + id + ' 한 번만 변함');
      /* 어려움과 액운 8의 필살기는 25%로 */
      const q = midStage(id, 0, 5);
      G.mods.midUlt = true;
      ok(bossUlts(q.def, true).join() === '0.25', '⑦ ' + id + ' 필살기 25%');
    }
    ok(STAGES.every(s => BOSS[s.mid].m2), '⑦ 중간 보스 열다섯이 모두 한 번 변함');
    // 설화의 전우치 분신은 그림만 새것이고 변신하지 않는다(v23.12 설계서 §2)
    ok(Object.keys(BOSS_ART).every(id => BOSS[id].p2 || BOSS[id].m2 || EN[id].tale), '⑦ 새 그림이 있는 보스는 모두 변신한다');
    ok(Object.keys(NEW).every(k => !BORROW.includes(k)), '⑦ 빌려 쓰는 목록에 없음');
    /* ⑧ 좁은 화면에서도 수풀 다섯과 경돌 여섯은 모두 화면 안 */
    for (const [w, h, z] of VIEWS) {
      size(w, h, z);
      const [hw, hh] = half(),
        e = stage('reedCry', 4);
      let out = -1e9;
      skillLog(e, 'reedCry', {after: 0, see: () => (out = Math.max(out, ...e.tuft.map(l => Math.max(Math.abs(l.x - G.P.x) - hw, Math.abs(l.y - G.P.y) - hh))))});
      ok(out < -10, '⑧ ' + w + '×' + h + ' 수풀이 화면 안 ' + out.toFixed(0));
      const c = stage('stoneChime', 4);
      out = -1e9;
      skillLog(c, 'stoneChime', {after: 0, see: () => c.ston && (out = Math.max(out, ...c.ston.map(l => Math.max(Math.abs(l.x - G.P.x) - hw, Math.abs(l.y - G.P.y) - hh))))});
      ok(out < -6, '⑧ ' + w + '×' + h + ' 경돌이 화면 안 ' + out.toFixed(0));
    }
    size(800, 600);
  }
}
console.log(fails.length ? 'FAIL | ' + fails.slice(0, 24).join(' | ') + (fails.length > 24 ? ' | … ' + fails.length + '개' : '') : 'PASS mid_skills_c');
if (fails.length) process.exitCode = 1;
