/* =================== v23.6 제9~10막 보스의 새 기술 ===================
   숫자와 이야기의 출처: docs/superpowers/specs/2026-12-25-6to10-design.md §3.2 · §10. 짜는 법은 08j와 같다 */

/* ---------- 제9막 저승사자 ---------- */
const BFIRE = {spr: 'bfire', col: '#5fb0ff'},
  RED_ROPE = {col: '#ff4a5a'};
/* 불 고리: 떠 있다가(q.wait) 뜨거워지며 천천히 돈다 */
function ringPath(q, dt) {
  if (q.ghost && (q.wait -= dt) <= 0) q.ghost = 0;
  q.oa += q.w * dt;
  q.x = q.ox + Math.cos(q.oa) * q.R;
  q.y = q.oy + Math.sin(q.oa) * q.Ry;
}
Object.assign(BSK, {
  /* 맞으면 그 자리에 3초 묶인다. 묶여도 둘레 30칸은 걸을 수 있다(08i tieTick) */
  redRope: bRep('오라 던지기', 4, 1.05, 1.3, 0.4, e => {
    const P = G.P,
      a0 = angTo(e, P),
      t = ez(0.95),
      x = e.x + Math.cos(a0) * 10,
      y = e.y - 10 + Math.sin(a0) * 10,
      a = Math.atan2(P.y - y, P.x - x);
    bBeam(x, y, a, 235, 17, t, {
      ...RED_ROPE,
      dmg: bdmg() * 0.7,
      onHit() {
        if (e.act === 'redRope') G.tie = {x: P.x, y: P.y, r: 30, t: 3, max: 3}; // 필살기로 넘어간 뒤에 남은 줄은 묶지 않는다
      }
    });
    bBit({
      m: 'fly',
      spr: 'rope',
      x,
      y,
      x1: x + Math.cos(a) * 225,
      y1: y + Math.sin(a) * 225,
      face: 1,
      life: 0.24,
      off: t - 0.16
    });
  }),
  /* 푸른 불의 고리에 가두고 저승말로 세 번 가로지른다 */
  ghostRide: {
    label: '저승말 달리기',
    mv: 0,
    start(e) {
      const {x, y} = G.P,
        n = 30,
        life = ez(1.1) * 4 + 0.7;
      e.k = 0;
      e.kt = ez(1.1);
      for (let k = 0; k < n; k++) {
        const q = bBul(x, y, 0, 0, {
          ...BFIRE,
          r: 6,
          life,
          hold: e,
          ghost: 1,
          wait: ez(0.95),
          sd: k,
          ox: x,
          oy: y,
          oa: (k / n) * TAU,
          R: vx6(104, 8),
          Ry: vy6(96, 8),
          w: 0.35,
          path: ringPath
        });
        ringPath(q, 0);
      }
    },
    tick(e, dt) {
      const P = G.P;
      if ((e.kt -= dt) > 0) return false;
      if (e.k >= 3) return !e.dash;
      const a = e.k ? rand() * TAU : angTo(e, P);
      e.k++;
      e.kt = ez(e.k === 3 ? 1.6 : 1.1);
      bDash(e, P.x - Math.cos(a) * 126, P.y - Math.sin(a) * 126, a, 252, 30, ez(1), 720, {col: '#7fb8ff'});
      return false;
    }
  },
  /* 차사가 하나 · 둘 · 셋 둘러서서 오라를 던지고, 그 뒤에 이름을 부른다. 부르는 순간에 걷고 있으면 다친다(08i callTick) */
  callName: {
    label: '세 번 부르는 이름',
    hint: () => _t('이름을 부르는 순간에는 멈춰 서세요. 움직이면 넋이 나갑니다'),
    mv: 0,
    start(e) {
      e.k = 0;
      e.kt = 0.4;
    },
    tick(e, dt) {
      const P = G.P;
      if ((e.kt -= dt) > 0) return false;
      if (e.k >= 3) return true; // e.kt가 부르는 때보다 길어 이름은 이미 다 불렀다
      const n = ++e.k,
        a0 = rand() * TAU,
        t = ez(2.35 - n * 0.15),
        at = a => [P.x + Math.cos(a) * vx6(112), P.y + Math.sin(a) * vy6(88, 24)];
      e.kt = t + 0.55;
      for (let k = 0; k < n; k++) {
        const [x, y] = at(a0 + (k / n) * Math.PI + 0.3),
          a = Math.atan2(P.y - y, P.x - x);
        bBit({m: 'stand', spr: 'reaper', x, y: y - 14, life: t + 0.3});
        bBeam(x, y, a, 250, 15, ez(1.05), RED_ROPE);
        if (n > 1) bBeam(x, y, a + (k % 2 ? 0.32 : -0.32), 250, 15, ez(1.05), RED_ROPE);
      }
      const [x, y] = at(a0 + 0.3);
      G.nameCall = {
        t,
        max: t,
        n,
        x,
        y: y - 38,
        px: P.x,
        py: P.y,
        txt: _t('{p} 아무개!', {p: CHARS[G.cid].name})
      };
      return false;
    }
  },
  /* 거울의 빛이 온 땅을 태운다. 비석의 그늘만 안전하다(08i lampSafe) */
  mirrorLight: bRep('업경 비추기', 3, 3.05, 0.7, 0, e => {
    const P = G.P,
      a0 = angTo(e, P),
      d0 = Math.hypot(P.x - e.x, P.y - e.y) || 1,
      D = clamp(d0, 60, 130),
      s = rand() < 0.5 ? -1 : 1,
      t = ez(2.4),
      near = Math.asin(Math.min(0.58, 66 / d0)), // 멀리 있어도 가까운 그늘까지 옆으로 66칸을 넘지 않게
      L = [
        [near, D * 0.8],
        [near * -1.53, D * 0.72],
        [2.6, 62]
      ].map(([a, d]) => ({
        x: clamp(e.x + Math.cos(a0 + a * s) * d, P.x - vx6(150, 20), P.x + vx6(150, 20)),
        y: clamp(e.y + Math.sin(a0 + a * s) * d, P.y - vy6(150), P.y + vy6(150)),
        r: 14
      }));
    for (const l of L) bBit({m: 'stand', spr: 'stele', x: l.x, y: l.y - 14, life: t + 0.3});
    G.lamp = {t, max: t, L, shade: e};
  }),
  /* 번호가 적힌 붉은 패 일곱. 가운데 하나와 둘레 여섯이 섞인 차례로 떨어진다 */
  redTags: bRep('적패지', 2, 5.1, 1.2, 0.2, () => {
    const {x, y} = G.P,
      a0 = rand() * TAU,
      order = bMix([0, 1, 2, 3, 4, 5, 6]);
    if (G.tie) order.push(...order.splice(order.indexOf(0), 1)); // 묶인 채로는 가운데의 원을 벗어날 수 없다. 풀린 뒤에 떨어지게 마지막으로
    for (let k = 0; k < 7; k++) {
      const d = k ? 47 : 0,
        X = x + Math.cos(a0 + (k / 6) * TAU) * d,
        Y = y + Math.sin(a0 + (k / 6) * TAU) * d,
        n = order.indexOf(k),
        t = ez(1.3 + n * 0.46);
      warn({x: X, y: Y, r: 28, t, dmg: bdmg(), col: '#ff4a5a', thing: 1});
      bBit({m: 'tag', spr: 'tag', x: X, y: Y - 6, at: t, num: n + 1});
    }
  }),
  /* 푸른 불의 벽이 줄지어 흘러온다. 폭 50의 길이 좌우로 굽이친다 */
  yellowRoad: {
    label: '황천길',
    hint: () => _t('푸른 불 사이로 난 길을 따라 걸으세요'),
    mv: 0,
    start(e) {
      const P = G.P;
      e.k = 0;
      e.kt = 0.1;
      e.da = angTo(e, P);
      e.sd = rand() < 0.5 ? -1 : 1;
      [e.gx, e.gy] = [P.x, P.y];
    },
    tick(e, dt) {
      const c = Math.cos(e.da),
        s = Math.sin(e.da);
      e.kt -= dt;
      if (e.k < 26 && e.kt <= 0) {
        e.kt += 0.3;
        const mid = e.sd * 46 * Math.sin(e.k++ * 0.3 * 0.85);
        for (let v = -112; v <= 112; v += 16) {
          if (Math.abs(v - mid) < 25) continue;
          bBul(e.gx - c * 170 - s * v, e.gy - s * 170 + c * v, e.da, 74, {
            ...BFIRE,
            r: 5,
            life: 4.7,
            sd: e.k + v + 112
          });
        }
      }
      return e.k >= 26 && e.kt < -2.6;
    }
  }
});

/* ---------- 제10막 그슨대 ---------- */
const NIGHT = {col: '#7a8ae8'};
/* 박자(0.62초)마다 dy만큼 껑충 다가온다. 첫 박자는 서 있다 */
function stepPath(q, dt) {
  q.u += dt / ez(0.62);
  const n = Math.floor(q.u);
  q.y = n < 1 ? q.y0 : q.y0 + (n - 1 + clamp((q.u - n) / 0.25, 0, 1)) * q.dy;
}
/* 해시계의 바늘을 이루는 점 하나 */
function handPath(q, dt) {
  if (!q.ghost) q.oa += q.w * G.mods.eBul * dt;
  else if ((q.wait -= dt) <= 0) q.ghost = 0;
  q.x = q.o.x + Math.cos(q.oa) * q.R;
  q.y = q.o.y + Math.sin(q.oa) * q.R;
}
/* 달은 58 × 44의 타원을 돈다. 가장 빠를 때도 1초에 36칸이라 걸어서 따라갈 수 있다 */
const MOON_W = 0.62;
function moonGo(l, dt) {
  l.u += l.dir * MOON_W * dt;
  l.x = l.cx + Math.cos(l.u) * 58;
  l.y = l.cy + Math.sin(l.u) * 44;
}
/* 그림자놀이의 줄: 그림 · 빠르기 · 나오는 사이(초) */
const SHADOWS = [
  ['stoad', 50, 1.7],
  ['sfox', 128, 1.05],
  ['sdog', 92, 1.2],
  ['sbird', 158, 1.3]
];
Object.assign(BSK, {
  darkEyes: bRep(
    '어둠 속의 눈',
    12,
    i => (i % 4 === 3 ? 0.95 : 0.34),
    1.5,
    0.3,
    (e, i) => {
      const P = G.P,
        a = e.da + (i % 4) * (Math.PI / 2) + (i >> 2) * 0.55,
        x = P.x + Math.cos(a) * vx6(104),
        y = P.y + Math.sin(a) * vy6(84, 24),
        t = ez(1);
      bBit({m: 'stand', spr: 'eye', x, y, life: t + 0.25, blink: 1});
      bBeam(x, y, Math.atan2(P.y - y, P.x - x), 240, 14, t, NIGHT);
    },
    {first: e => (e.da = rand() * TAU), each: () => (G.dark = Math.max(G.dark, 1.15))}
  ),
  /* 짐승의 그림자가 42칸 간격의 줄마다 다른 빠르기로 지나간다. 위아래로 달아나도 줄은 끝없이 이어진다 */
  shadowPlay: {
    label: '그림자놀이',
    mv: 0.3,
    start(e) {
      e.kt = 6.8;
      e.gy = G.P.y + 21; // 서 있는 자리는 줄과 줄 사이
      e.ln = {};
    },
    tick(e, dt) {
      const P = G.P,
        n = Math.floor((P.y - e.gy) / 42 + 0.5),
        far = Math.min(210, W / 2 + 14); // 화면 바로 밖에서 나와 맞은편으로 사라진다
      e.kt -= dt;
      if (e.kt > 1.6)
        for (let r = n - 2; r <= n + 2; r++) {
          const [spr, sp, gap] = SHADOWS[((r % 4) + 4) % 4],
            d = r & 1 ? 1 : -1;
          if (sp < 60 && e.kt < 3.6) continue; // 느린 두꺼비는 일찍 그친다(기술이 끝난 뒤에도 오래 걷지 않게)
          e.ln[r] = (e.ln[r] ?? 0.15 + hash(r, 7) * 0.5) - dt;
          if (e.ln[r] > 0) continue;
          e.ln[r] = ez(gap);
          bBul(P.x - d * far, e.gy + r * 42, d > 0 ? 0 : Math.PI, sp, {
            ...NIGHT,
            spr,
            face: 1,
            r: 9,
            life: Math.min(8, (far * 2 + 30) / sp),
            sd: (e.kt * 9) | 0
          });
        }
      return e.kt <= 0;
    }
  },
  /* 앞의 다섯 막에서 만난 보스들의 기술이 그림자로 되살아난다 */
  oldTales: bRep(
    '잊힌 이야기들',
    5,
    i => [2.5, 1.9, 2.3, 2.4][i],
    2,
    0.2,
    (e, i) => {
      const P = G.P,
        a0 = angTo(e, P),
        round = (spr, n, rx, ry, r, t) => {
          for (let k = 0; k < n; k++) {
            const a = a0 + (k / n) * TAU;
            bFall(spr, P.x + Math.cos(a) * rx, P.y + Math.sin(a) * ry, r, t(k), {...NIGHT, fx: 'slam'});
          }
        };
      if (i === 0) {
        // 도깨비의 절굿공이
        round('pestle', 5, 44, 40, 22, k => ez(1 + k * 0.13));
        bFall('pestle', P.x, P.y, 26, ez(1.75), {...NIGHT, fx: 'slam'});
      }
      if (i === 1)
        for (let k = -4; k <= 4; k++) {
          // 구미호의 아홉 꼬리
          const a = a0 + k * 0.32,
            t = ez(0.95 + Math.abs(k) * 0.07);
          bBeam(e.x, e.y, a, 165, 13, t, NIGHT);
          bBit({
            m: 'stand',
            spr: 'tail',
            x: e.x + Math.cos(a) * 66,
            y: e.y + Math.sin(a) * 66 - 4,
            rot: a + Math.PI / 2,
            life: 0.4,
            off: t - 0.1
          });
        }
      if (i === 2) {
        // 강철이의 갈라지는 땅: 한 번 갈라지고, 그 사이사이가 또 갈라진다
        const d = rand() * TAU;
        for (let k = 0; k < 6; k++) bCross(P.x, P.y, d + (k / 6) * Math.PI, 300, 13, ez(k % 2 ? 2 : 1), NIGHT);
      }
      if (i === 3) {
        // 이무기의 파도
        const c = Math.cos(a0),
          s = Math.sin(a0),
          hole = rnd(-40, 40);
        for (let q = -150; q <= 150; q += 13)
          if (Math.abs(q - hole) >= 24)
            bBul(e.x + c * 26 - s * q, e.y + s * 26 + c * q, a0, 86, {...NIGHT, spr: 'handdot', r: 5});
      }
      if (i === 4) round('palm', 5, 58, 52, 27, () => ez(1.25)); // 어둑시니의 손
    },
    {hint: () => _t('앞서 만난 보스들의 기술이 그림자로 되살아납니다')}
  ),
  /* 품계석 다섯 줄. 줄마다 하나가 빠져 있고, 다음 줄의 틈은 두 칸(62) 안에 있다 */
  rankStones: {
    label: '품계석 행렬',
    mv: 0.2,
    start(e) {
      const P = G.P,
        s = rand() < 0.5 ? 1 : -1, // 위에서 오는가 아래에서 오는가
        lim = Math.min(3, Math.floor(vx6(99, 20) / 31));
      let hole = 0;
      e.kt = 8.6;
      e.beat = 0;
      for (let r = 0; r < 5; r++) {
        hole = clamp(hole + (rand() < 0.5 ? -1 : 1) * (r ? 2 : 1), -lim, lim);
        for (let k = -6; k <= 6; k++) {
          if (k === hole) continue;
          const y = P.y - s * (118 + r * 56);
          bBul(P.x + k * 31, y, 0, 0, {
            spr: 'pum',
            col: '#b8b2c8',
            r: 8,
            life: 8.4,
            hold: e, // 필살기로 넘어가면 걷힌다. 달빛으로 가는 길을 막지 않게
            u: 0,
            y0: y,
            dy: s * 28,
            path: stepPath
          });
        }
      }
    },
    tick(e, dt) {
      e.kt -= dt;
      if ((e.beat -= dt) <= 0) {
        e.beat += ez(0.62);
        snd(150, 0.12, 'square', 0.04);
      }
      return e.kt <= 0;
    }
  },
  /* 짧은 바늘과 긴 바늘이 같은 쪽으로 돌고, 해시계는 퇴마사를 따라온다 */
  sundial: {
    label: '해시계 그림자',
    mv: 0.2,
    start(e) {
      const P = G.P,
        a = rand() * TAU,
        x = P.x + Math.cos(a) * 34,
        y = P.y + Math.sin(a) * 30,
        a0 = Math.atan2(P.y - y, P.x - x),
        dir = rand() < 0.5 ? -1 : 1,
        o = (e.or = {x, y});
      e.kt = 8;
      bBit({m: 'stand', spr: 'gnomon', x: 0, y: 0, on: o, life: 8, hold: e});
      for (const [n, w, off] of [
        [7, 0.5, -1.35],
        [12, 1.02, 2.2]
      ])
        for (let k = 1; k <= n; k++) {
          const q = bBul(x, y, 0, 0, {
            ...NIGHT,
            spr: 'handdot',
            r: 6,
            life: 8,
            hold: e,
            ghost: 1,
            wait: ez(1.2),
            sd: k,
            o,
            oa: a0 + dir * off,
            R: 10 + k * 13,
            w: dir * w,
            path: handPath
          });
          handPath(q, 0);
        }
    },
    tick(e, dt) {
      const o = e.or,
        P = G.P,
        d = Math.hypot(P.x - o.x, P.y - o.y) || 1,
        m = d > 24 && e.kt < 6.8 ? 30 * dt : 0;
      o.x += ((P.x - o.x) / d) * m;
      o.y += ((P.y - o.y) / d) * m;
      return (e.kt -= dt) <= 0;
    }
  },
  /* 달빛 안만 안전하다. 달은 움직이고, 두 번째부터는 해가 달이 지나갈 자리를 가로지른다 */
  sunMoon: bRep(
    '해와 달',
    5,
    2.05,
    0.9,
    0,
    (e, i) => {
      const P = G.P,
        t = ez(1.95),
        t1 = ez(1.15);
      if (!i) {
        const u = rand() * TAU;
        e.moon = {
          x: P.x,
          y: P.y,
          r: 31,
          u,
          cx: P.x - Math.cos(u) * 58,
          cy: P.y - Math.sin(u) * 44,
          dir: rand() < 0.5 ? -1 : 1,
          go: moonGo
        };
      }
      const l = e.moon;
      G.lamp = {t, max: t, L: [l], sky: 1};
      if (!i) return;
      const a = rand() * TAU,
        c = Math.cos(a) * 210,
        s = Math.sin(a) * 210,
        u = l.u + l.dir * MOON_W * t1, // 해가 지나갈 때 달이 있을 자리
        x = l.cx + Math.cos(u) * 58,
        y = l.cy + Math.sin(u) * 44;
      bCross(x, y, a, 420, 26, t1, {col: '#ff6a3a'});
      bBit({m: 'fly', spr: 'sun', x: x - c, y: y - s, x1: x + c, y1: y + s, life: 0.5, off: t1 - 0.25});
    },
    {hint: () => _t('달빛을 따라 걸으세요. 해가 지나갈 길은 비켜서야 합니다')}
  )
});

/* ---------- 모습마다의 이름 · 빛깔 · 기술 ---------- */
BOSS.saja.p2 = bForm(
  '오라를 푼 차사',
  '#ff5a6a',
  ['blink', 'ring2'],
  ['redRope', 'ghostRide'],
  'callName',
  '명부에 적힌 이름은 달아날 수 없다. 오라를 받아라!'
);
BOSS.saja.p3 = bForm(
  '업경을 연 대차사',
  '#8fd0e8',
  null,
  ['mirrorLight', 'redTags'],
  'yellowRoad',
  '업경 앞에 서라. 네가 걸어온 길이 모두 비칠 것이다.'
);
BOSS.geuseunde.p2 = bForm(
  '이야기를 삼킨 그림자',
  '#7a8ae8',
  ['ledger', 'grow'],
  ['darkEyes', 'shadowPlay'],
  'oldTales',
  '도깨비도, 여우도, 용도… 잊힌 것은 모두 내가 되었다.'
);
BOSS.geuseunde.p3 = bForm(
  '해와 달을 삼킨 밤',
  '#f0ecd8',
  null,
  ['rankStones', 'sundial'],
  'sunMoon',
  '아무도 이야기하지 않는 밤. 그 밤이 나다.'
);
