// v23.6 제6~10막 새 기술이 함께 쓰는 도구: 부채꼴·도넛 경고, 오라에 묶기, 이름 부르기, 비석의 그늘과 달빛, 안 다치는 점선, 치우기
// 설계: docs/superpowers/specs/2026-12-25-6to10-design.md §2·3.2·7
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
// @include tests/lib/tale_helpers.js
// @include tests/lib/boss_helpers.js
{
  const need = ['bArc', 'arcHit', 'tieTick', 'callTick', 'lampSafe', 'bossHold', 'vx6', 'vy6', 'drawThin', 'drawWarnArc', 'drawSafe', 'drawHold'],
    none = need.filter(n => {
      try {
        return typeof eval(n) !== 'function';
      } catch (e) {
        return true;
      }
    });
  ok(!none.length, none.join(' · ') + ' 없음');
  if (!none.length) {
    const stage = (o = {}) => bossStage('saja', 0, o.seed || 3, {dx: 160, dy: -120, ...o}),
      /* 경고 하나를 터뜨렸을 때 받은 피해 */
      hurtBy = (w, x, y, o = {}) => {
        const e = stage(o);
        G.P.iframe = o.iframe || 0;
        const h = G.P.hp;
        let n = 0;
        w = {kind: 'arc', dmg: 20, t: 1 / 60, max: 1, col: '#ff8a3a', onHit: () => n++, ...w, x: G.P.x + x, y: G.P.y + y};
        resolveWarn(w);
        return [Math.round(h - G.P.hp), n, e];
      };
    /* ① 부채꼴과 도넛: 두 반지름과 각도, 몸 크기(5)까지 */
    {
      const w = {x: 0, y: 0, r0: 0, r: 100, a: 0, h: 0.5};
      for (const [x, y, hit] of [
        [50, 0, 1],
        [104, 0, 1],
        [106, 0, 0],
        [50 * Math.cos(0.55), 50 * Math.sin(0.55), 1], // 테에서 몸 크기만큼
        [50 * Math.cos(0.65), 50 * Math.sin(0.65), 0],
        [-50, 0, 0],
        [2, 0, 1],
        [-3, 0, 1] // 한가운데에 겹치면 맞는다
      ])
        ok(arcHit(w, x, y, 5) === !!hit, '① 부채꼴 (' + x.toFixed(0) + ',' + y.toFixed(0) + ') ' + (hit ? '맞아야' : '안 맞아야'));
      const d = {x: 0, y: 0, r0: 76, r: 200, a: 0, h: Math.PI};
      for (const [x, hit] of [
        [60, 0],
        [70, 0],
        [72, 1],
        [140, 1],
        [204, 1],
        [206, 0]
      ])
        for (const [c, q] of [
          [1, 0],
          [0, 1],
          [-0.6, 0.8]
        ])
          ok(arcHit(d, x * c, x * q, 5) === !!hit, '① 도넛 ' + x + ' ' + (hit ? '맞아야' : '안 맞아야'));
      // 게임이 터뜨려도 똑같이. onHit은 맞았을 때 한 번
      let q = hurtBy({r0: 0, r: 100, a: 0, h: 0.5}, -50, 0);
      ok(q[0] > 0 && q[1] === 1, '① 부채꼴 안 피해 ' + q[0] + ' onHit ' + q[1]);
      q = hurtBy({r0: 0, r: 100, a: Math.PI, h: 0.5}, -50, 0);
      ok(!q[0] && !q[1], '① 부채꼴 밖 ' + q[0] + ' ' + q[1]);
      q = hurtBy({r0: 76, r: 200, a: 0, h: Math.PI}, 40, 0);
      ok(!q[0] && !q[1], '① 도넛의 구멍 ' + q[0]);
      q = hurtBy({r0: 76, r: 200, a: 0, h: Math.PI}, 100, 0, {iframe: 1});
      ok(!q[0] && !q[1], '① 무적이면 onHit도 없음 ' + q[1]);
      // 줄과 원에도 onHit
      q = hurtBy({kind: 'line', a: 0, len: 200, w: 20}, -100, 0);
      ok(q[0] > 0 && q[1] === 1, '① 줄의 onHit ' + q);
      stage();
      bArc(G.P.x, G.P.y, 10, 50, 1, 0.4, 2, {col: '#123456'});
      const z = G.warns[0];
      ok(z.kind === 'arc' && z.r0 === 10 && z.r === 50 && z.a === 1 && z.h === 0.4 && z.t === 2 && z.max === 2 && z.dmg === bdmg() && z.col === '#123456', '① bArc의 값');
      ok(zDanger(z) === 'hurt', '① 부채꼴은 다치는 것');
    }
    /* ② 오라에 묶임: 30칸 안에서는 마음대로, 밖으로는 못 나감. 3초 뒤 풀림. 끌려가도 떨리지 않음 */
    {
      const e = stage(),
        P = G.P,
        x0 = P.x,
        y0 = P.y;
      G.tie = {x: x0, y: y0, r: 30, t: 3, max: 3};
      let far = 0,
        t = 0;
      for (let i = 0; i < 60 * 4 && G.tie; i++) {
        steer2(1, 0.2);
        P.iframe = 1e9;
        bossStep(e);
        t += 1 / 60;
        if (G.tie) far = Math.max(far, Math.hypot(P.x - x0, P.y - y0));
      }
      ok(far > 28 && far < 30.01, '② 묶인 동안 가장 멀리 ' + far.toFixed(2));
      ok(Math.abs(t - 3) < 0.05, '② 풀리는 때 ' + t.toFixed(2));
      for (let i = 0; i < 40; i++) bossStep(e);
      ok(Math.hypot(P.x - x0, P.y - y0) > 45, '② 풀린 뒤에는 나감 ' + Math.hypot(P.x - x0, P.y - y0).toFixed(1));
      joy = null;
      const e2 = stage({seed: 4}),
        Q = G.P,
        X = Q.x;
      G.tie = {x: X, y: Q.y, r: 30, t: 3, max: 3};
      let last = null,
        shake = 0;
      for (let i = 0; i < 150; i++) {
        G.pull = {src: {x: X + 400, y: Q.y}, spd: 60};
        Q.iframe = 1e9;
        bossStep(e2);
        if (i > 60 && last !== null) shake = Math.max(shake, Math.abs(Q.x - last));
        last = Q.x;
      }
      G.pull = null;
      ok(Math.abs(Q.x - X - 30) < 0.6 && shake < 0.05, '② 끌려가도 30칸에서 가만히 (' + (Q.x - X).toFixed(1) + ', 떨림 ' + shake.toFixed(3) + ')');
    }
    /* ③ 이름 부르기: 0이 되는 순간에 걷고 있을 때만 */
    {
      const call = (drive, o = {}) => {
        const e = stage({seed: o.seed || 5}),
          P = G.P;
        P.iframe = o.iframe || 0;
        G.nameCall = {t: 0.5, max: 0.5, n: 1, x: P.x, y: P.y, txt: '선비 아무개!', px: P.x, py: P.y};
        if (o.wall) G.obs = [{x: P.x + 14, y: P.y, r: 9}];
        const h = P.hp;
        let sum = 0;
        for (let i = 0; i < 40; i++) {
          drive(i, e);
          sum += bossStep(e);
        }
        joy = null;
        return [Math.round(sum), G.nameCall, h];
      };
      const D = bdmg => Math.round(bdmg);
      let r = call(() => steer2(1, 0));
      ok(Math.abs(r[0] - D((14 + 6 * 8) * 1.1)) <= 1 && !r[1], '③ 걷다가 불리면 다침 ' + r[0]);
      r = call(() => steer2(0, 0));
      ok(!r[0] && !r[1], '③ 멈춰 있으면 안 다침 ' + r[0]);
      r = call(i => steer2(i < 28 ? 1 : 0, 0));
      ok(!r[0], '③ 부르기 직전에 손을 떼도 안 다침 ' + r[0]);
      r = call(i => steer2(i < 31 ? 0 : 1, 0));
      ok(!r[0], '③ 부른 다음에 걸으면 안 다침 ' + r[0]);
      r = call(() => steer2(1, 0), {iframe: 5});
      ok(!r[0], '③ 무적이면 안 다침 ' + r[0]);
      // 벽에 막혀 제자리걸음: 옮긴 거리가 없으면 멈춘 것
      const e = stage({seed: 5}),
        P = G.P,
        po = pushOut;
      pushOut = () => {
        [P.x, P.y] = [100, 100];
      };
      [P.x, P.y] = [100, 100];
      P.iframe = 0;
      G.nameCall = {t: 0.3, max: 0.3, n: 1, x: 0, y: 0, txt: '', px: 100, py: 100};
      let sum = 0;
      for (let i = 0; i < 30; i++) {
        steer2(1, 0);
        sum += bossStep(e);
      }
      pushOut = po;
      joy = null;
      ok(!sum, '③ 벽에 막혀 제자리걸음이면 안 다침 ' + sum);
      // 바람에 밀리기만 한 것은 걸은 것이 아니다
      r = call(() => {
        steer2(0, 0);
        G.wind = {x: 60, y: 0, t: 0.1};
      });
      ok(!r[0], '③ 바람에 밀리기만 하면 안 다침 ' + r[0]);
    }
    /* ④ 안전한 곳: 비석의 그늘은 거울의 반대쪽, 달빛은 원 안. 예전 등불은 그대로 */
    {
      const e = {x: 0, y: 0},
        J = {shade: e, L: [{x: 60, y: 0, r: 14}]};
      for (const [x, y, safe] of [
        [80, 0, 1],
        [120, 0, 1],
        [120, 24, 1], // 멀어질수록 그늘이 넓다(14 × 120 / 60 = 28)
        [120, 32, 0],
        [50, 0, 0], // 거울과 비석 사이
        [-80, 0, 0]
      ])
        ok(lampSafe(J, x, y) === !!safe, '④ 그늘 (' + x + ',' + y + ')');
      const M = {sky: 1, L: [{x: 10, y: 0, r: 31}]};
      ok(lampSafe(M, 40, 0) && !lampSafe(M, 46, 0), '④ 달빛 원');
      const get = (J, x, y) => {
        const e = stage({seed: 6});
        G.P.iframe = 0;
        G.lamp = {t: 0.2, max: 0.2, ...J, L: J.L.map(l => ({...l, x: l.x + G.P.x - x, y: l.y + G.P.y - y}))};
        if (J.shade) G.lamp.shade = {x: J.shade.x + G.P.x - x, y: J.shade.y + G.P.y - y};
        let sum = 0;
        for (let i = 0; i < 20; i++) sum += bossStep(e);
        return Math.round(sum);
      };
      ok(!get(J, 90, 5) && get(J, 90, 40) > 0, '④ 게임에서도 그늘은 안전, 밖은 다침 ' + [get(J, 90, 5), get(J, 90, 40)]);
      ok(!get(M, 20, 5) && get(M, 60, 0) > 0, '④ 게임에서도 달빛 안은 안전 ' + [get(M, 20, 5), get(M, 60, 0)]);
      ok(!get({L: [{x: 0, y: 0, r: 26}]}, 10, 0) && get({L: [{x: 0, y: 0, r: 26}]}, 40, 0) > 0, '④ 등불은 그대로');
      // 달은 제 길로 움직인다
      const e2 = stage({seed: 7});
      const l = {x: 0, y: 0, r: 31, go: (q, dt) => (q.x += 30 * dt)};
      G.lamp = {t: 1, max: 1, L: [l], sky: 1};
      G.P.iframe = 1e9;
      for (let i = 0; i < 30; i++) bossStep(e2);
      ok(Math.abs(l.x - 15) < 0.6, '④ 움직이는 달 ' + l.x.toFixed(1));
    }
    /* ⑤ 안 다치는 줄은 가는 점선: 붉은 테가 없다 */
    {
      stage();
      bBeam(G.P.x, G.P.y - 40, 0, 120, 14, 1, {dmg: 0, thin: 1, col: '#ff8a3a'});
      ok(zDanger(G.warns[0]) === 'sign', '⑤ 표시');
      const cols = [],
        fs = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(b), 'fillStyle');
      let n = 0;
      const l0 = drawWarnLine,
        t0 = drawThin;
      drawWarnLine = () => n--;
      drawThin = (...a) => {
        n += 10;
        return t0(...a);
      };
      drawWarn(G.warns[0]);
      drawWarnLine = l0;
      drawThin = t0;
      ok(n === 10, '⑤ 가는 점선으로만 그림 (' + n + ')');
    }
    /* ⑥ 치우기: dollClear를 부르는 자리마다 묶임·부르기·그늘도 */
    {
      const up = () => {
          const e = stage({seed: 8});
          G.tie = {x: G.P.x, y: G.P.y, r: 30, t: 3, max: 3};
          G.nameCall = {t: 3, max: 3, n: 1, x: 0, y: 0, txt: '', px: 0, py: 0};
          G.lamp = {t: 3, max: 3, L: [{x: 0, y: 0, r: 20}], sky: 1};
          return e;
        },
        gone = m => ok(!G.tie && !G.nameCall && !G.lamp, '⑥ ' + m + ' 뒤에 남음 ' + [G.tie && '묶임', G.nameCall && '이름', G.lamp && '그늘'].filter(Boolean));
      let e = up();
      bossClear(e);
      gone('변신·치우기');
      e = up();
      kill(e);
      gone('쓰러짐');
      up();
      nextStage();
      gone('다음 막');
      up();
      newGame('seonbi', null, 0, 'normal', 'normal');
      show(null);
      gone('새 출정');
      for (const how of ['부적', '회생']) {
        up();
        const P = G.P;
        P.maxHp = 100;
        P.hp = 1;
        P.iframe = 0;
        P.revive = how === '부적' ? 1 : 0;
        if (how === '회생') G.weapons.push({id: 'hoesaeng', lv: 1, t: 0});
        damagePlayer(1e6);
        gone(how);
      }
      e = up();
      e.maxHp = 1000;
      e.hp = 240;
      e.ults = [0.25];
      e.act = 'gate';
      G.P.iframe = 1e9;
      bossStep(e);
      gone('필살기로 넘어감');
      meta.tale.frag = {woochi: 3, jiha: 3, bari: 3};
      taleStart('woochi');
      show(null);
      G.tie = {x: 0, y: 0, r: 30, t: 3, max: 3};
      G.nameCall = {t: 3, max: 3, n: 1, x: 0, y: 0, txt: '', px: 0, py: 0};
      G.lamp = {t: 3, max: 3, L: [], sky: 1};
      taleAct(1);
      gone('설화의 다음 막');
    }
    /* ⑦ 화면 안에 두기: 휴대폰을 세우면 반폭 97칸쯤 */
    {
      const W0 = W,
        H0 = H;
      W = 195;
      H = 422;
      ok(vx6(112) === 195 / 2 - 14 && vx6(60) === 60 && vx6(104, 8) === 195 / 2 - 8 && vy6(300) === 211 - 60, '⑦ ' + [vx6(112), vx6(60), vy6(300)]);
      W = W0;
      H = H0;
    }
    /* ⑧ 그리기: 움직이는 것에 붙은 말풍선은 그 자리에. 그려도 판의 난수를 쓰지 않는다 */
    {
      stage();
      const on = {x: 300, y: 200};
      G.bits.length = 0;
      bBit({m: 'stand', spr: 'moon', on, x: 4, y: -50, life: 2, say: '얼쑤!'});
      G.time += 0.5;
      BUBQ.length = 0;
      drawBits();
      const q = BUBQ.find(z => z.txt === '얼쑤!');
      ok(q && Math.abs(q.x - (304 - RCX)) < 0.1 && Math.abs(q.y - (140 - RCY)) < 0.1, '⑧ 말풍선의 자리 ' + (q && [q.x + RCX, q.y + RCY]));
      G.tie = {x: G.P.x, y: G.P.y, r: 30, t: 2, max: 3};
      G.nameCall = {t: 1, max: 2, n: 1, x: G.P.x, y: G.P.y, txt: '선비 아무개!', px: 0, py: 0};
      G.pull = {src: G.boss, spd: 31, mag: 1};
      bArc(G.P.x, G.P.y, 0, 100, 0, 0.5, 1, {});
      bArc(G.P.x, G.P.y, 76, 200, 0, Math.PI, 1, {});
      bBeam(G.P.x, G.P.y, 0, 100, 10, 1, {dmg: 0, thin: 1});
      const r0 = RNG;
      let used = 0;
      RNG = () => {
        used++;
        return r0();
      };
      for (const J of [
        {t: 1, max: 2, L: [{x: 50, y: 50, r: 14}], shade: {x: 0, y: 0}},
        {t: 0.3, max: 2, L: [{x: 50, y: 50, r: 31}], sky: 1}
      ]) {
        G.lamp = J;
        render();
      }
      RNG = r0;
      ok(!used, '⑧ 그리며 쓴 난수 ' + used);
      const names = BUBQ.length;
      render();
      ok(G.tie && G.nameCall && G.lamp, '⑧ 그리기는 판을 바꾸지 않음');
      /* 이름 고리의 빛은 규칙과 같다: 걷는 중이면 붉고, 조이스틱을 밀어도 자리가 옮겨지지 않으면(벽 · 오라의 끝) 푸르다 */
      const lit = () => {
          const L = [],
            p0 = pxRing;
          pxRing = (...a) => {
            L.push(a[4]);
            return p0(...a);
          };
          const T0 = G.tie;
          G.tie = null;
          drawHold();
          G.tie = T0;
          pxRing = p0;
          return L.includes('#ff5040') ? '붉음' : L.includes('#7fd8ff') ? '푸름' : '없음';
        },
        put = far => {
          const e = stage({seed: 6}),
            P = G.P;
          G.nameCall = {t: 3, max: 3, n: 1, x: P.x, y: P.y, txt: '', px: P.x, py: P.y};
          if (far) G.tie = {x: P.x - 30, y: P.y, r: 30, t: 3, max: 3};
          steer2(1, 0);
          for (let i = 0; i < 12; i++) {
            P.iframe = 1e9;
            bossStep(e);
          }
          joy = null;
          return P.moving;
        };
      ok(put(false) && lit() === '붉음', '⑧ 걷는 동안의 이름 고리 ' + lit());
      ok(put(true) && lit() === '푸름', '⑧ 묶인 끝에서 밀기만 할 때의 이름 고리 ' + lit());
    }
    /* ⑧ 「지게 행렬」의 구해 주기는 오라에 묶인 동안에는 아낀다(업고 뛰어도 도로 끌려온다) */
    {
      const e = stage({seed: 6}),
        P = G.P,
        w = {id: 'jigehaeng', lv: 5, t: 0},
        go = () => {
          [P.x, P.y, P.hp] = [500, 500, P.maxHp * 0.1];
          [e.x, e.y] = [520, 500];
          G.enemies = [e];
          buildGrid();
          WD.jigehaeng.upd(w, 1 / 60, P);
          return Math.hypot(P.x - 500, P.y - 500);
        };
      G.tie = {x: 500, y: 500, r: 30, t: 3, max: 3};
      const a = go(),
        t = w.esc;
      G.tie = null;
      const c = go();
      ok(a === 0 && !(t > 0) && c > 40 && w.esc > 5, '⑧ 묶인 채 업고 뜀 ' + [a.toFixed(0), t, c.toFixed(0), w.esc]);
    }
    /* ⑨ 견습(끝없는 밤에서 함께 만난다): 도넛의 구멍과 부채꼴 옆에서는 다치지 않고, 그쪽으로 비켜선다 */
    {
      const e = stage({seed: 5}),
        h0 = apHit;
      G.north = true;
      apStart('girl');
      let hit = 0;
      apHit = () => hit++;
      const at = (w, x, y) => {
        G.warns = [{kind: 'arc', dmg: 20, max: 1, t: 1e-4, col: '#ff8a3a', ...w, x: 1000, y: 0}];
        [G.ap.x, G.ap.y, G.ap.iT, hit] = [1000 + x, y, 0, 0];
        [G.P.x, G.P.y, e.x] = [1000 + x + 16, y, -500];
        G.enemies.length = G.ebul.length = G.ezones.length = 0;
        apTick(1 / 60);
        return hit;
      };
      const ring = {r0: 76, r: 200, a: 0, h: Math.PI},
        fan = {r0: 0, r: 178, a: 0, h: 0.47};
      ok(!at(ring, 40, 0) && at(ring, 120, 0) === 1, '⑨ 도넛: 구멍 안전·띠에서 맞음 ' + [at(ring, 40, 0), at(ring, 120, 0)]);
      ok(!at(fan, -60, 0) && !at(fan, 60, 60) && at(fan, 90, 0) === 1, '⑨ 부채꼴 ' + [at(fan, -60, 0), at(fan, 60, 60), at(fan, 90, 0)]);
      G.boss = G.mid = null;
      for (const [w, x, y] of [
        [ring, 100, 10],
        [ring, 190, -20],
        [fan, 90, 5],
        [fan, 90, -30],
        [fan, 3, 0]
      ]) {
        const W1 = {kind: 'arc', dmg: 20, t: 1, max: 1, ...w, x: 0, y: 0};
        G.warns = [W1];
        const [X, Y] = apSafe({x, y}, x, y, false);
        ok(!arcHit(W1, X, Y, 5) && Math.hypot(X - x, Y - y) < 70, '⑨ (' + x + ',' + y + ')에서 비켜섬 → ' + [X.toFixed(0), Y.toFixed(0)]);
      }
      apHit = h0;
    }
  }
}
console.log(fails.length ? 'FAIL | ' + fails.slice(0, 16).join(' | ') + (fails.length > 16 ? ' | … ' + fails.length + '개' : '') : 'PASS boss_tools');
if (fails.length) process.exitCode = 1;
