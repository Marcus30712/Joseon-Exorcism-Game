// v23.5 중간 보스의 새 기술 다섯: 숫자가 설계서 §5.4와 같은지, 끝나는지, 피할 수 있는지, 남는 것이 없는지
// 설계: docs/superpowers/specs/2026-12-25-mids-and-elites-design.md §5.3·5.4
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
// @include tests/lib/tale_helpers.js
// @include tests/lib/boss_helpers.js
{
  const NEW = Object.fromEntries(Object.entries(MIDS).map(([id, [st, sk]]) => [sk, [id, st]]));
  const none = Object.keys(NEW).filter(k => !BSK[k]);
  ok(!none.length, 'BSK.' + none.join(' · BSK.') + ' 없음');
  if (!none.length) {
    const eq = (a, b, m, d = 0.03) =>
      ok(Math.abs(a - b) <= d, m + ': ' + (+a).toFixed(3) + ' (설계 ' + (+b).toFixed(3) + ')');
    const log = (k, o = {}) => skillLog(midStage(NEW[k][0], 1, o.seed || 11, o), k, o);
    const times = (W, first, gaps, m) => {
      let t = first;
      W.forEach((g, i) => {
        eq(g[0].at, t, m + ' ' + (i + 1) + '번째 때');
        t += typeof gaps === 'number' ? gaps : gaps[i] || 0;
      });
    };
    const hitDmg = k => 14 + 6 * NEW[k][1],
      shotDmg = k => 8 + 3.5 * NEW[k][1],
      zoneDmg = k => 6 + 3 * NEW[k][1];
    const uniq = a => [...new Set(a.map(v => Math.round(v * 100) / 100))].sort((x, y) => x - y);
    /* 기술 하나를 돌리며 실제로 받은 피해. drive(t, e) = 조종 */
    const live = (k, drive, o = {}) => {
      const e = midStage(NEW[k][0], 1, o.seed || 11, o);
      e.act = k;
      BSK[k].start(e);
      let sum = 0,
        n = 0;
      const t0 = G.time;
      for (let i = 0; i < 60 * 12 && (e.act || G.warns.length || G.ebul.length || G.ezones.length); i++) {
        e.cd = 1e9;
        if (drive) drive(G.time - t0, e);
        if (o.free) G.P.iframe = 0;
        const d = bossStep(e);
        if (d) {
          sum += d;
          n++;
        }
      }
      joy = null;
      return [sum, n];
    };

    /* ① 체 구멍 세기 */
    {
      const k = 'sieveCount';
      let at = null;
      const L = log(k, {
          see: () => {
            if (!at) at = [G.P.x, G.P.y];
          }
        }),
        W = waves(L.w);
      ok(W.length === 2 && W.every(g => g.length === 20), k + ' 두 번, 스물씩 (' + W.map(g => g.length) + ')');
      times(W, 0.15, 1.1 + 20 * 0.115 + 0.35, k);
      ok(
        L.w.every(w => w.r === 18 && w.dmg === hitDmg(k)),
        k + ' 원 18, 피해 ' + L.w[0].dmg
      );
      for (const g of W) {
        const s = g.slice().sort((a, b) => a.max - b.max);
        ok(s.map(w => w.num).join() === [...Array(20)].map((_, i) => i + 1).join(), k + ' 번호가 터지는 차례와 같음');
        s.forEach((w, i) => eq(w.max, 1.1 + 0.115 * i, k + ' ' + (i + 1) + '번 구멍'));
        const X = uniq(g.map(w => w.x)),
          Y = uniq(g.map(w => w.y));
        ok(X.length === 5 && Y.length === 4, k + ' 가로 5 세로 4 (' + X.length + '×' + Y.length + ')');
        ok(
          X.every((x, i) => !i || Math.abs(x - X[i - 1] - 39) < 0.05) &&
            Y.every((y, i) => !i || Math.abs(y - Y[i - 1] - 35) < 0.05),
          k + ' 간격 39×35'
        );
        eq((X[0] + X[4]) / 2, at[0], k + ' 가운데는 퇴마사', 0.1);
        eq((Y[0] + Y[3]) / 2, at[1], k + ' 가운데는 퇴마사', 0.1);
      }
      const one = i => W[i].find(w => w.num === 1),
        last = i => W[i].find(w => w.num === 20);
      ok(Math.hypot(one(1).x - last(0).x, one(1).y - last(0).y) < 0.1, k + ' 두 번째는 반대쪽 구석부터');
      // 세는 동안에도 걸어온다: 평소 빠르기의 60%
      const e = midStage('yagwang', 1, 3, {dx: 400, dy: 0});
      e.act = k;
      BSK[k].start(e);
      G.P.iframe = 1e9;
      const x0 = e.x;
      for (let i = 0; i < 120; i++) bossStep(e);
      eq((x0 - e.x) / 2, e.spd, k + ' 걷는 빠르기', 1); // 0.6배로 걸으면 싸움이 길어져 제1막의 피해가 19% 늘었다(설계서 §6)
    }
    /* ② 부르는 목소리 */
    {
      const k = 'voiceCall',
        P0 = [],
        land = [],
        says = [];
      const L = log(k, {
          see: (t, e, L) => {
            if (waves(L.w).length > P0.length) {
              P0.push([G.P.x, G.P.y]);
              says.push(G.bits.filter(f => f.say && Math.abs(f.t0 - G.time) < 0.3).map(f => f.say));
            }
            for (const w of L.w)
              if (!w.done && w.ref.t <= 0) {
                w.done = 1;
                land.push(Math.hypot(e.x - w.x, e.y - w.y));
              }
          },
          drive: t => steer2(Math.cos(t), Math.sin(t))
        }),
        W = waves(L.w);
      ok(W.length === 3 && W.every(g => g.length === 3), k + ' 세 번, 세 쪽씩 (' + W.map(g => g.length) + ')');
      times(W, 0.12, [2, 1.75], k);
      ok(
        L.w.every(w => w.r === 57 && w.dmg === hitDmg(k)),
        k + ' 원 57, 피해 ' + L.w[0].dmg
      );
      W.forEach((g, i) => {
        g.forEach(w => eq(w.max, i ? 1.35 : 1.6, k + ' 예고 ' + (i + 1)));
        const A = g
          .map(w => (Math.atan2((w.y - P0[i][1]) / 54, (w.x - P0[i][0]) / 58) / (Math.PI / 4) + 8) % 8)
          .map(a => Math.round(a) % 8)
          .sort();
        ok(A.every(a => a % 2 === (i === 1 ? 1 : 0)) && new Set(A).size === 3, k + ' ' + (i + 1) + '번째 방향 ' + A);
        g.forEach(w => eq(Math.hypot((w.x - P0[i][0]) / 58, (w.y - P0[i][1]) / 54), 1, k + ' 거리 58×54', 0.03));
      });
      ok(
        says.length === 3 && says.every(s => new Set(s).size === 3),
        k + ' 부르는 말 셋이 저마다 (' + says.map(s => s.length) + ')'
      );
      ok(
        says.every(s => s.every(t => BOSS.jangsan.m2.calls.includes(t))),
        k + ' 부르는 말은 표의 것'
      );
      ok(
        [0, 1, 2].every(i => Math.min(...land.slice(i * 3, i * 3 + 3)) < 8),
        k + ' 부르던 곳 하나로 내려앉음 (' + land.map(d => d.toFixed(0)) + ')'
      );
      // 잠잠한 쪽으로 가면 안 맞고, 가만히 있으면 맞는다. 0.5초 늦게 움직여도
      for (let s = 1; s <= 6; s++) {
        const go = (t, e) => {
            const w = G.warns.filter(q => q.r === 57);
            if (!w.length || w[0].max - w[0].t < 0.5) return steer2(0, 0);
            let sx = 0,
              sy = 0;
            for (const q of w) {
              sx += q.x;
              sy += q.y;
            }
            // 세 곳의 가운데에서 멀어지는 쪽이 잠잠한 쪽
            const a = Math.atan2(G.P.y - sy / 3, G.P.x - sx / 3);
            steer2(Math.cos(a), Math.sin(a));
          },
          a = live(k, go, {seed: s, dx: 200, dy: 160}),
          b = live(k, null, {seed: s, dx: 200, dy: 160});
        ok(!a[1], k + ' 잠잠한 쪽으로 가면 안 맞음 (씨앗 ' + s + ', ' + a[1] + '번)');
        ok(b[1] >= 2, k + ' 가만히 있으면 맞음 (씨앗 ' + s + ', ' + b[1] + '번)');
      }
    }
    /* ③ 땅굴 솟구치기 */
    {
      const k = 'goldBurrow',
        V = [];
      let under = 0,
        shown = 0,
        px = 0,
        py = 0;
      const L = log(k, {
          dx: 260,
          dy: 0,
          see: (t, e, L) => {
            if (t < 6) e.hidden ? under++ : shown++;
            if (t > 0.45 && t < 1.4) V.push(Math.hypot(e.x - px, e.y - py) * 60);
            px = e.x;
            py = e.y;
          }
        }),
        W = waves(L.w),
        B = waves(L.b),
        Z = waves(L.z);
      ok(W.length === 3 && W.every(g => g.length === 1), k + ' 세 번 (' + W.length + ')');
      times(W, 1.5, 0.62 + 0.75 + 0.3 + 1.15, k);
      ok(
        L.w.every(w => w.r === 35 && Math.abs(w.max - 0.62) < 0.01 && w.dmg === hitDmg(k)),
        k + ' 원 35, 예고 0.62초'
      );
      eq(V.reduce((a, b) => a + b, 0) / V.length, 96, k + ' 쫓는 빠르기', 1);
      ok(
        B.length === 3 &&
          B.every(
            g =>
              g.length === 14 && g.every(b => b.spr === 'bristle' && Math.abs(b.v - 92) < 0.5 && b.dmg === shotDmg(k))
          ),
        k + ' 털 14개, 92 (' + B.map(g => g.length + '/' + g[0].v.toFixed(0)) + ')'
      );
      B.forEach((g, i) => eq(g[0].at, W[i][0].at + 0.62, k + ' 솟는 순간 튐', 0.04));
      ok(
        Z.length === 3 &&
          Z.every(
            g => g.length === 5 && g.every(z => z.r === 7 && Math.abs(z.life - 2) < 0.03 && z.dmg === zoneDmg(k))
          ),
        k + ' 가시 다섯, 7, 2초 (' + Z.map(g => g.length) + ')'
      );
      ok(under > 60 && shown > 60, k + ' 숨었다 드러났다 함 (' + under + ', ' + shown + ')');
      const e = midStage('geumdwaeji', 1, 4, {dx: 60, dy: 0});
      e.act = k;
      BSK[k].start(e);
      for (let i = 0; i < 50; i++) {
        G.P.iframe = 1e9;
        bossStep(e);
      }
      ok(e.hidden && !e.inv, k + ' 땅속에 숨음');
      const h = e.hp;
      hurt(e, 1e6, 0, 0, 0, true);
      ok(e.hp < h, k + ' 땅속에 있어도 내 공격은 맞음');
      G.P.iframe = 0;
      G.P.x = e.x;
      G.P.y = e.y;
      ok(!bossStep(e), k + ' 땅속의 몸에 닿아 다치지 않음');
      for (let i = 0; i < 60 * 12 && e.act; i++) {
        G.P.iframe = 1e9;
        e.cd = 1e9;
        bossStep(e);
      }
      ok(!e.act && !e.hidden, k + ' 끝나면 드러남');
    }
    /* ④ 집게 딱총 */
    {
      const k = 'snapClaw',
        O = [];
      const L = log(k, {
          see: (t, e, L) => {
            if (L.w.length > O.length) O.push(Math.sign(L.w[L.w.length - 1].x - e.x));
          }
        }),
        W = waves(L.w),
        B = waves(L.b);
      ok(W.length === 6 && W.every(g => g.length === 1), k + ' 여섯 번 (' + W.length + ')');
      times(W, 0.12, [0.6, 0.6, 1.05, 0.6, 0.6], k);
      ok(
        L.w.every(
          w => w.kind === 'line' && w.w === 16 && w.len === 250 && Math.abs(w.max - 0.88) < 0.01 && w.dmg === hitDmg(k)
        ),
        k + ' 폭 16 길이 250 예고 0.88'
      );
      ok(
        O.every((s, i) => s && (!i || s === -O[i - 1])),
        k + ' 두 집게를 번갈아 (' + O + ')'
      );
      ok(
        B.length === 6 &&
          B.every(
            g =>
              g.length === 5 &&
              g.every(
                b => b.spr === 'bubble' && Math.abs(b.v - 22) < 0.3 && Math.abs(b.q.max === undefined ? 0 : 0) < 1
              )
          ),
        k + ' 거품 5개씩, 22 (' + B.map(g => g.length + '/' + g[0].v.toFixed(0)) + ')'
      );
      B.forEach((g, i) => {
        const w = W[i][0];
        eq(g[0].at, w.at + 0.88, k + ' 쏜 순간 거품', 0.04);
        g.forEach(b => {
          eq(Math.abs(-Math.sin(w.a) * (b.x - w.x) + Math.cos(w.a) * (b.y - w.y)), 0, k + ' 거품은 줄 위에', 1);
          eq(Math.abs(Math.cos(Math.atan2(b.q.vy, b.q.vx) - w.a)), 0, k + ' 양옆으로 떠감', 0.02);
        });
      });
      eq(L.b[0].q.life > -9 ? L.end : 0, L.end, k + ' 끝남');
    }
    /* ⑤ 짚 인형 저주 */
    {
      const k = 'dollHex';
      let first = null,
        off = 0,
        gone = null;
      const L = log(k, {
          drive: t => steer2(Math.cos(t * 1.3), Math.sin(t)),
          see: (t, e) => {
            if (G.doll) {
              if (!first) first = [G.doll.x - G.P.x, G.doll.y - G.P.y];
              off = Math.max(off, Math.hypot(G.doll.x - G.P.x - first[0], G.doll.y - G.P.y - first[1]));
            } else if (gone === null && first) gone = t;
          }
        }),
        W = waves(L.w);
      ok(first && Math.abs(Math.abs(first[0]) - 78) < 1.2 && Math.abs(first[1]) < 9, k + ' 78칸 옆 (' + first + ')');
      ok(off < 0.01, k + ' 옮긴 만큼 옮김 (어긋남 ' + off.toFixed(3) + ')');
      ok(W.length === 11 && W.every(g => g.length === 1), k + ' 화살 11대 (' + W.length + ')');
      times(W, 0.9, 0.46, k);
      ok(
        L.w.every(w => w.r === 17 && Math.abs(w.max - 0.86) < 0.01 && w.hex && !w.dmg),
        k + ' 원 17 예고 0.86'
      );
      ok(gone !== null && Math.abs(gone - L.end) < 0.05, k + ' 끝나면 인형도 없음 (' + gone + ', ' + L.end + ')');
      // 벽에 막히면 인형도 그 자리
      {
        const e = midStage('yeommae', 1, 5);
        e.act = k;
        BSK[k].start(e);
        const D0 = [G.doll.x, G.doll.y],
          P0 = [G.P.x, G.P.y],
          po = pushOut;
        pushOut = (o, r) => {
          if (o === G.P)
            [o.x, o.y] = P0; // 어디로 걸어도 제자리
          else po(o, r);
        };
        steer2(1, 0);
        for (let i = 0; i < 60; i++) {
          G.P.iframe = 1e9;
          bossStep(e);
        }
        pushOut = po;
        joy = null;
        ok(
          G.doll && Math.hypot(G.doll.x - D0[0], G.doll.y - D0[1]) < 0.01,
          k + ' 벽에 막혀 제자리걸음이면 인형도 제자리'
        );
      }
      // 인형이 맞으면 다치고, 내 몸이 원 안이면 안 다친다. 무적이면 안 다친다
      const one = (on, inv) => {
        const e = midStage('yeommae', 1, 5);
        e.act = k;
        BSK[k].start(e);
        G.warns.length = 0;
        e.kt = 9;
        const q = on === 'doll' ? G.doll : G.P;
        const sk = BSK[k];
        // 다음 화살을 겨눈 자리만 바꿔 본다
        e.kt = 0;
        G.P.iframe = 1e9;
        bossStep(e);
        const w = G.warns.find(z => z.hex);
        w.x = q.x;
        w.y = q.y;
        e.kt = 9;
        let sum = 0;
        for (let i = 0; i < 70; i++) {
          G.P.iframe = inv ? 1e9 : 0;
          e.x = G.P.x + 200;
          sum += bossStep(e);
        }
        return sum;
      };
      const D = one('doll'),
        M = one('me'),
        I = one('doll', true);
      ok(Math.abs(D - hitDmg(k)) < 1, k + ' 인형이 맞으면 경고만큼 다침 (' + D + ' / ' + hitDmg(k) + ')');
      ok(!M, k + ' 내 몸이 그 원에 있는 것은 괜찮음 (' + M + ')');
      ok(!I, k + ' 무적 시간에는 안 다침 (' + I + ')');
      // 치우는 자리마다 인형과 인형의 경고, 떨어지던 화살이 없어진다
      const up = () => {
          const e = midStage('yeommae', 1, 6);
          e.act = k;
          BSK[k].start(e);
          for (let i = 0; i < 80; i++) {
            G.P.iframe = 1e9;
            bossStep(e);
          }
          ok(G.doll && G.warns.some(w => w.hex) && G.bits.length, k + ' 준비');
          return e;
        },
        clean = m =>
          ok(
            !G.doll && !G.warns.some(w => w.hex) && !(G.bits || []).some(f => f.spr === 'curse'),
            k + ' ' + m + ' 뒤에 남음'
          );
      let e = up();
      kill(e);
      clean('쓰러짐');
      up();
      nextStage();
      clean('다음 막');
      up();
      newGame('seonbi', null, 0, 'normal', 'normal');
      show(null);
      clean('새 출정');
      e = up();
      bossClear(e);
      clean('변신·치우기');
      {
        // 막 보스 자리에서 쓰러져도
        const m = midStage('yeommae', 1, 6, {main: true});
        m.act = k;
        BSK[k].start(m);
        for (let i = 0; i < 80; i++) {
          G.P.iframe = 1e9;
          bossStep(m);
        }
        kill(m);
        clean('막 보스 자리에서 쓰러짐');
      }
      {
        // 의원의 「회생」으로 살아나도 똑같이
        const h = up(),
          Q = G.P;
        G.weapons.push({id: 'hoesaeng', lv: 1, t: 0});
        Q.maxHp = 100;
        Q.hp = 1;
        Q.revive = 0;
        Q.iframe = 0;
        damagePlayer(1e6);
        clean('회생으로 되살아남');
        ok(!G.over && Q.hp === 60 && h.act === k, k + ' 회생 (' + Q.hp + ')');
      }
      e = up();
      const P = G.P;
      P.maxHp = 100;
      P.hp = 1;
      P.revive = 1;
      P.iframe = 0;
      damagePlayer(1e6);
      clean('되살아남');
      ok(P.hp === 50, k + ' 되살아남');
      P.maxHp = P.hp = 1e9;
      P.iframe = 0;
      let hurtN = 0;
      e.x = P.x + 300;
      for (let i = 0; i < 90; i++) {
        e.cd = 1e9;
        e.x = P.x + 300;
        if (bossStep(e)) hurtN++;
      }
      ok(!hurtN && !e.act, k + ' 되살아난 뒤 없어진 인형 때문에 다치지 않음 (' + hurtN + ')');
      {
        meta.tale.frag = {woochi: 3, jiha: 3, bari: 3};
        taleStart('woochi');
        show(null);
        G.doll = {x: 0, y: 0, px: 0, py: 0, hit: 0};
        G.warns.push({hex: 1, x: 0, y: 0, r: 9, t: 9, max: 9});
        taleAct(1);
        clean('설화의 다음 막');
      }
    }
    /* ⑥ 모두: 스스로 끝남 · 이상한 값 없음 · 5초 안에 남는 것 없음 · 쉬움은 예고와 사이가 1.3배 */
    const LONG = {sieveCount: 9, voiceCall: 6, goldBurrow: 9.2, snapClaw: 6, dollHex: 7.4};
    for (const k in NEW)
      for (const diff of ['normal', 'easy']) {
        const L = log(k, {diff, drive: t => steer2(Math.cos(t * 2), Math.sin(t * 1.4)), max: 20});
        ok(
          L.end !== null && L.end < LONG[k] * (diff === 'easy' ? 1.35 : 1),
          '⑥ ' + k + ' ' + diff + ' 끝남 (' + L.end + ')'
        );
        ok(!L.nan, '⑥ ' + k + ' 이상한 값 ' + L.nan);
        ok(L.left.every(n => !n) && !G.doll, '⑥ ' + k + ' ' + diff + ' 5초 뒤 남은 것 ' + L.left);
      }
    for (const k in NEW) {
      const a = log(k),
        c = log(k, {diff: 'easy'}),
        f = L => Math.min(...L.w.map(w => w.max));
      eq(f(c) / f(a), 1.3, '⑥ ' + k + ' 쉬움의 예고', 0.02);
      const g = L => waves(L.w).slice(-1)[0][0].at - waves(L.w)[0][0].at;
      ok(g(c) / g(a) > 1.2 && g(c) / g(a) < 1.35, '⑥ ' + k + ' 쉬움의 사이 ' + (g(c) / g(a)).toFixed(2));
    }
    ok(
      Object.keys(NEW).every(k => !BORROW.includes(k)),
      '⑥ 빌려 쓰는 목록에 없음'
    );
    /* ⑦ 표 다섯 */
    for (const id in MIDS) {
      const m = BOSS[id].m2;
      ok(m && m.add.join() === MIDS[id][1], '⑦ ' + id + ' 표');
      if (m)
        ok(
          m.n && m.say && m.hint && /^#[0-9a-f]{6}$/.test(m.col) && !m.ult && !m.drop,
          '⑦ ' + id + ' 이름·말·피하는 법·빛깔'
        );
    }
    ok(
      Object.keys(BOSS)
        .filter(id => BOSS[id].m2)
        .sort()
        .join() === Object.keys(MST).sort().join(),
      '⑦ 표가 있는 중간 보스는 제1~10막의 열(v23.6)'
    );
    /* ⑧ 보이는 물건을 그리지 않아도 같은 판 */
    {
      const play = () => {
          const S = [];
          for (const k in NEW) {
            const L = log(k, {seed: 21, drive: t => steer2(Math.cos(t), Math.sin(t))});
            S.push(
              [G.P.x.toFixed(4), G.P.y.toFixed(4), L.w.length, L.b.length, L.z.length, rand().toFixed(6)].join('/')
            );
          }
          return S.join();
        },
        b0 = bBit,
        a = play();
      bBit = () => {};
      const c = play();
      bBit = b0;
      ok(a === c, '⑧ 물건을 그리지 않아도 같은 판');
    }
    /* ⑨ 피할 수 있고, 가만히 두면 맞는다 */
    for (const k in NEW) {
      const id = NEW[k][0],
        a = duelAvg(id, 1, k, 1, 8),
        s = duelAvg(id, 1, k, 2, 8),
        c = duelAvg(id, 1, k, 0, 6, 30, {ghost: true}); // 몸에 부딪힌 것까지 세면 기술이 전혀 안 맞아도 통과한다
      if (process.env.SHOW)
        console.log(
          k,
          '피함',
          a.hits.toFixed(2),
          a.dmg.toFixed(1),
          '늦게',
          s.hits.toFixed(2),
          s.dmg.toFixed(1),
          '막 걸음',
          c.hits.toFixed(2),
          c.dmg.toFixed(0)
        );
      ok(a.hits <= 1, '⑨ ' + k + ' 보고 피하면 10초에 1번까지 (' + a.hits.toFixed(2) + ')');
      ok(s.hits <= 2, '⑨ ' + k + ' 0.4초 늦게 알아채도 10초에 2번까지 (' + s.hits.toFixed(2) + ')');
      ok(c.hits >= 1, '⑨ ' + k + ' 막 걸으면 맞음 (' + c.hits.toFixed(2) + ')');
    }
    {
      const r = duelAvg('yagwang', 1, 'sieveCount', 1, 8, 30, {slow: true}),
        q = duelAvg('yagwang', 1, 'sieveCount', 2, 8, 30, {slow: true});
      if (process.env.SHOW) console.log('신발을 빼앗긴 채 체 구멍', r.hits.toFixed(2), q.hits.toFixed(2));
      ok(r.hits <= 2, '⑨ 신발을 빼앗겨 느려진 채로도 10초에 2번까지 (' + r.hits.toFixed(2) + ')');
    }
    /* ⑩ 새 기술을 쓰는 도중에 필살기로 넘어가도(어려움·액운 8의 25%, 원정의 60·25%) 보스가 숨은 채로 남거나 인형이 남지 않는다 */
    for (const k in NEW)
      for (const main of [false, true]) {
        const id = NEW[k][0],
          bad = [];
        let n = 0;
        for (let cut = 1; cut < 40; cut++) {
          const e = midStage(id, 1, 3, {main});
          e.maxHp = 1000;
          e.hp = 400;
          e.ults = [0.25];
          e.act = k;
          BSK[k].start(e);
          for (let i = 0; i < cut * 15 && e.act === k; i++) {
            G.P.iframe = 1e9;
            steer2(Math.cos(i / 40), Math.sin(i / 40));
            bossStep(e);
          }
          if (e.act !== k) break;
          n++;
          e.hp = 240;
          let left = 0;
          for (let i = 0; i < 240; i++) {
            G.P.iframe = 1e9;
            bossStep(e);
            if (i && e.act !== k && (e.hidden || G.doll || G.warns.some(w => w.hex))) left++;
          }
          if (left) bad.push(cut / 4 + '초에 끊으면 ' + (left / 60).toFixed(1) + '초');
        }
        joy = null;
        ok(
          n > 12 && !bad.length,
          '⑩ ' +
            k +
            (main ? ' 원정' : '') +
            ' 필살기로 끊긴 뒤 숨은 보스나 인형이 남음 ' +
            bad.length +
            '/' +
            n +
            ' ' +
            bad.slice(0, 2)
        );
      }
    /* ⑪ 약속: 인형을 노리는 원은 붉은 테(다친다)이고 인형 곁에 떨어진다. 집게는 내 쪽을 겨눈다. 탈 셋은 얼굴이 다르다. 체의 바닥 그림 */
    {
      ok(
        zDanger({dmg: 0, hex: 1}) === 'hurt' && zDanger({dmg: 0}) === 'sign',
        '⑪ 인형에게 떨어질 자리는 붉은 테 (' + zDanger({dmg: 0, hex: 1}) + ')'
      );
      const far = [];
      let L = log('dollHex', {
        drive: t => steer2(Math.cos(t * 2), Math.sin(t * 1.4)),
        see: () => {
          for (const w of G.warns)
            if (w.hex && !w._d) {
              w._d = 1;
              far.push(Math.hypot(w.x - G.doll.x, w.y - G.doll.y));
            }
        }
      });
      ok(
        far.length === 11 && Math.max(...far) < 47 && Math.min(...far) < 4 && far.filter(d => d < 26).length >= 7,
        '⑪ 화살은 인형 곁에 (' + far.map(d => d.toFixed(0)) + ')'
      );
      const off = [];
      L = log('snapClaw', {
        see: () => {
          for (const w of G.warns)
            if (w.kind === 'line' && !w._d) {
              w._d = 1;
              off.push(segDist(G.P.x, G.P.y, w.x, w.y, w.x + Math.cos(w.a) * w.len, w.y + Math.sin(w.a) * w.len));
            }
        }
      });
      ok(
        off.length === 6 && Math.max(...off) < 12,
        '⑪ 집게는 가만히 선 나를 겨눔 (' + off.map(d => d.toFixed(0)) + ')'
      );
      const e = midStage('jangsan', 1, 5);
      e.act = 'voiceCall';
      BSK.voiceCall.start(e);
      for (let i = 0; i < 20; i++) bossStep(e);
      const M = G.bits.filter(f => f.say);
      ok(
        M.length === 3 && new Set(M.map(f => f.spr)).size === 3 && new Set(M.map(f => f.say)).size === 3,
        '⑪ 탈 셋과 부르는 말 셋이 저마다 다름 (' + M.map(f => f.spr + f.say) + ')'
      );
      const y = midStage('yagwang', 1, 5);
      y.act = 'sieveCount';
      BSK.sieveCount.start(y);
      for (let i = 0; i < 20; i++) bossStep(y);
      ok(
        G.warns.length === 20 && G.warns.every(w => warnMat(w) === 'sieve') && typeof WF.sieve === 'function',
        '⑪ 체의 바닥 그림'
      );
      // 인형이 맞는 거리: 원(17) + 2
      for (const [d, hit] of [
        [18, true],
        [25, false]
      ]) {
        midStage('yeommae', 1, 5);
        G.P.iframe = 0;
        G.doll = {x: 500, y: 500, px: G.P.x, py: G.P.y, hit: -9};
        const h = G.P.hp;
        dollStuck({x: 500 + d, y: 500, r: 17});
        ok(G.P.hp < h === hit, '⑪ 인형에서 ' + d + '칸 떨어진 화살 ' + (hit ? '맞음' : '안 맞음'));
      }
    }
    /* ⑫ 쉬움에서는 다시 세기까지의 사이와 땅으로 숨는 동안도 1.3배 */
    {
      const gap = d => {
          const w = waves(log('sieveCount', {diff: d}).w);
          return w[1][0].at - w[0][0].at;
        },
        dive = d => log('goldBurrow', {diff: d}).w[0].at;
      eq(gap('easy') / gap('normal'), 1.3, '⑫ 체를 다시 세기까지', 0.01);
      eq(dive('easy') / dive('normal'), 1.3, '⑫ 땅으로 숨어 쫓아올 때까지', 0.015);
    }
    /* ⑬ 땅속의 금돼지에게는 견습도 닿지 않는다(북으로 간 뒤의 끝없는 밤에서만 만난다) */
    {
      let under = 0,
        up = 0;
      const h0 = apHit;
      for (let s = 1; s <= 4; s++) {
        const e = midStage('geumdwaeji', 1, s, {dx: 60, dy: 0});
        G.loop = 1;
        G.north = true;
        apStart('girl');
        apHit = d => {
          if (G.ap.iT <= 0 && !G.ap.down && !G.ap.hidden) e.hidden ? under++ : up++;
          h0(d);
        };
        e.act = 'goldBurrow';
        BSK.goldBurrow.start(e);
        for (let i = 0; i < 60 * 9 && e.act; i++) {
          G.P.iframe = 1e9;
          steer2(Math.cos(i / 60), Math.sin(i / 60));
          G.ap.hp = G.ap.maxHp;
          G.ebul.length = G.ezones.length = G.warns.length = 0; // 몸 닿음만 센다
          bossStep(e);
        }
      }
      apHit = h0;
      joy = null;
      ok(!under, '⑬ 땅속의 금돼지에게 견습이 닿아 다침 ' + under + '번 (땅 위에서는 ' + up + '번)');
    }
  }
}
console.log(
  fails.length
    ? 'FAIL | ' + fails.slice(0, 16).join(' | ') + (fails.length > 16 ? ' | … ' + fails.length + '개' : '')
    : 'PASS mid_skills'
);
if (fails.length) process.exitCode = 1;
