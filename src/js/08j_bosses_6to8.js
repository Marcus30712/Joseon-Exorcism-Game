/* =================== v23.6 제6~8막 보스의 새 기술 ===================
   숫자와 이야기의 출처: docs/superpowers/specs/2026-12-25-6to10-design.md §3.2 · §10
   짜는 법은 08e와 같다(bRep · bBeam · bBul …). 여기서 새로 쓰는 도구는 08i에 있다.
   어느 모습이 어느 기술을 쓰는지는 맨 아래 표에 있다 */

/* ---------- 제6막 불가사리 ---------- */
const IRON = '#c8d0e0',
  IRON_BITS = ['sickle', 'homi', 'knife', 'plow', 'spoon'];
/* 땅에 꽂혀 떨다가(q.wait) 불가사리(q.to)에게 끌려간다. 닿으면 먹힌다 */
function ironPath(q, dt) {
  const e = q.to;
  q.wait -= dt;
  if (q.wait > 0) {
    if (q.wait < 0.35) q.x = q.bx + Math.sin(q.wait * 80) * 1.4;
    return;
  }
  if (q.ghost) {
    q.ghost = 0;
    q.face = 1;
    q.sp = 50;
    q.ta = Math.atan2(e.y - 8 - q.by, e.x - q.bx);
  }
  q.sp = Math.min(320, q.sp + 560 * dt);
  q.vx = Math.cos(q.ta) * q.sp * G.mods.eBul;
  q.vy = Math.sin(q.ta) * q.sp * G.mods.eBul;
  if ((e.x - q.x) ** 2 + (e.y - 8 - q.y) ** 2 < 260) {
    q.life = 0;
    particle(q.x, q.y, '#dfe4f0', 4, 50, 0.3);
  }
}
Object.assign(BSK, {
  ironPull: bRep('쇠붙이 끌어당기기', 2, 3.2, 1.8, 0, e => {
    const P = G.P,
      D = clamp(Math.hypot(P.x - e.x, P.y - e.y), 60, 140),
      a0 = angTo(e, P);
    for (let k = 0; k < 11; k++) {
      const a = a0 + (k - 5) * 0.19 + rnd(-0.05, 0.05),
        d = D + [14, 62, 34, 84, 6][k % 5],
        x = e.x + Math.cos(a) * d,
        y = e.y + Math.sin(a) * d,
        wait = ez(1.2) + ((k * 4) % 11) * 0.13; // 옆의 것과 이어서 날아오르지 않게 섞는다
      bBul(x, y, a + Math.PI, 0, {
        spr: IRON_BITS[k % 5],
        col: IRON,
        r: 6,
        life: 6,
        ghost: 1,
        wait,
        bx: x,
        by: y,
        to: e,
        path: ironPath
      });
      bBeam(x, y, Math.atan2(e.y - 8 - y, e.x - x), Math.hypot(e.x - x, e.y - 8 - y) - 12, 9, wait, {
        dmg: 0,
        thin: 1,
        col: '#ffd070'
      });
    }
  }),
  /* 걷고 있으면 34칸 앞을 가로막고, 서 있으면 발밑에 솟는다 */
  spearFence: bRep('창 울타리', 4, 1.25, 1.4, 0.6, () => {
    const P = G.P,
      m = P.moving ? Math.atan2(P.diry, P.dirx) : rand() * TAU,
      a = m + Math.PI / 2 + rnd(-0.4, 0.4),
      [x, y] = ahead(34);
    bCross(x, y, a, 132, 15, ez(0.95), {
      col: IRON,
      on2() {
        for (let k = -4; k <= 4; k++) {
          const X = x + Math.cos(a) * k * 14.5,
            Y = y + Math.sin(a) * k * 14.5;
          bZone(X, Y, 7, 2.7, '#8a8fa6');
          bBit({m: 'stand', spr: 'spearup', x: X, y: Y - 16, life: 2.7});
        }
      }
    });
  }),
  lodestone: bEnd(
    bRep(
      '지남철 뒤집기',
      6,
      i => (i % 2 ? 1.75 : 1.95),
      1.9,
      0,
      (e, i) => {
        const push = i % 2;
        G.pull = {src: e, spd: push ? -22 : 31, mag: 1};
        if (push) bArc(e.x, e.y, 76, 200, 0, Math.PI, ez(1.85), {col: '#ff7a5a'});
        else warn({x: e.x, y: e.y, r: 54, t: ez(1.65), dmg: bdmg(), col: '#7fa8ff', fx: 'slam'});
      },
      {hint: () => _t('당길 때는 원 밖으로, 밀어낼 때는 원 안으로 버티세요')}
    ),
    () => (G.pull = null)
  ),
  /* 불가사리를 가운데 두고 62칸씩 벌어지는 소용돌이로 쇳물이 떨어진다 */
  moltenSpiral: {
    label: '쇳물 분수',
    mv: 0,
    start(e) {
      e.kt = 0.2;
      e.th = 1.1;
      e.da = rand() * TAU;
      e.dir = rand() < 0.5 ? -1 : 1;
      [e.gx, e.gy] = [e.x, e.y];
    },
    tick(e, dt) {
      e.kt -= dt;
      while (e.kt <= 0) {
        const r = 12 + (e.th / TAU) * 62;
        if (r > 200) return e.kt < -1.5;
        const a = e.da + e.dir * e.th,
          x = e.gx + Math.cos(a) * r,
          y = e.gy + Math.sin(a) * r;
        bFall(
          'blob',
          x,
          y,
          15,
          ez(0.95),
          {dmg: bdmg() * 0.85, col: '#ff8a3a', on2: () => bFire(x, y, 11, 2.3)},
          {y: y + 4}
        );
        e.th += 31 / r; // 방울 사이는 언제나 31칸
        e.kt += ez(0.05);
      }
      return false;
    }
  },
  fireStride: {
    label: '불바다 걸음',
    mv: 0,
    start(e) {
      e.k = 5.4;
      e.kt = 0.5;
      e.n = 0;
    },
    tick(e, dt) {
      e.k -= dt;
      if (e.k < 5) chaseTick(e, dt, 46 + (5 - e.k) * 5); // 갈수록 빨라진다
      if ((e.kt -= dt) <= 0) {
        e.kt += 0.3;
        const a = angTo(e, G.P) + Math.PI / 2,
          s = e.n % 2 ? 11 : -11; // 왼발, 오른발
        bFire(e.x + Math.cos(a) * s, e.y + Math.sin(a) * s * 0.8, 13, 4);
        if (++e.n % 5 === 0) {
          bBurst(e.x, e.y - 8, 10, 60, {spr: 'flame', col: '#ff8a3a', r: 5});
          G.shake = Math.max(G.shake, 3);
        }
      }
      return e.k <= 0;
    }
  },
  spitIron: bRep(
    '삼킨 쇠를 토하다',
    5,
    i => [1.15, 1.7, 1.6, 1.5][i],
    1.5,
    0,
    (e, i) => {
      const y = e.y - 26, // 입
        a = Math.atan2(G.P.y - y, G.P.x - e.x),
        spit = (spr, a, sp, r, o) => bBul(e.x, y, a, sp, {spr, face: 1, r, col: '#dfe4f0', ...o});
      if (i === 0)
        for (let v = 0; v < 3; v++)
          for (let k = -6; k <= 6; k++) spit('needle', a + k * 0.12 + (v & 1) * 0.06, 128 + v * 26, 2.5);
      if (i === 1) for (let k = 0; k < 20; k++) spit('spoon', (k / 20) * TAU, 84, 4, {w: 0.7, path: bendPath});
      if (i === 2)
        for (let k = 0; k < 12; k++)
          spit('sickle', a + (k - 5.5) * 0.5, 112, 6, {w: k % 2 ? 0.9 : -0.9, path: bendPath});
      if (i === 3)
        for (let k = -2; k <= 2; k++) {
          spit('plow', a + k * 0.34, 82, 8);
          spit('plow', a + k * 0.34 + 0.17, 116, 8);
        }
      if (i === 4) {
        const a0 = rand() * TAU,
          P = G.P;
        for (let k = 0; k < 7; k++) {
          const d = k ? 58 : 0,
            b1 = a0 + (k / 6) * TAU;
          bFall('lid', P.x + Math.cos(b1) * d, P.y + Math.sin(b1) * d, 24, ez(k ? 1.35 : 1.05), {
            col: '#b0905a',
            fx: 'slam'
          });
        }
      }
    },
    {hint: () => _t('작은 쇠는 빠르고, 큰 쇠는 느립니다. 사이로 빠지세요')}
  )
});

/* ---------- 제7막 지하국대적 ---------- */
/* 기울어진 타원(q.A × q.B)을 돈다. 가운데 q.o는 여럿이 함께 쓴다 */
function ellPath(q, dt) {
  if (q.ghost && (q.wait -= dt) <= 0) q.ghost = 0;
  const d = dt * G.mods.eBul;
  q.oa += q.w * d;
  q.tilt += q.tw * d;
  const u = Math.cos(q.oa) * q.A,
    v = Math.sin(q.oa) * q.B,
    c = Math.cos(q.tilt),
    s = Math.sin(q.tilt);
  q.x = q.o.x + u * c - v * s;
  q.y = q.o.y + u * s + v * c;
}
Object.assign(BSK, {
  /* 술독 다섯이 차례로 깨져 웅덩이가 되고, 깨진 차례대로 불이 붙는다 */
  wineJars: {
    label: '술독 던지기',
    mv: 0.3,
    start(e) {
      e.k = 0;
      e.kt = 0.15;
      e.jar = [];
    },
    tick(e, dt) {
      const n = 5,
        P = G.P;
      if ((e.kt -= dt) > 0) return false;
      if (e.k < n) {
        const i = e.k++,
          [x, y] = i % 2 ? ahead(36) : [P.x + rnd(-34, 34), P.y + rnd(-30, 30)],
          wet = 1.9 + (n - i) * 0.34 + i * 0.27; // 제 불이 붙을 때까지
        e.jar.push([x, y]);
        bFall(
          'jar',
          x,
          y,
          20,
          ez(0.9),
          {col: '#b0905a', fx: 'slam', on2: () => bZone(x, y, 27, wet, '#5aa0d0', {slow: 1, dmg: 0})},
          {spin: i % 2 ? 2 : -2}
        );
        e.kt = ez(e.k === n ? 1.25 : 0.34);
        return false;
      }
      if (e.k < 2 * n) {
        const [x, y] = e.jar[e.k++ - n];
        warn({x, y, r: 30, t: ez(0.9), dmg: bdmg(), col: '#ff8a3a', on2: () => bFire(x, y, 24, 1.5)});
        e.kt = ez(e.k === 2 * n ? 1.5 : 0.27);
        return false;
      }
      return true;
    }
  },
  /* 퇴마사를 지나치는 갈지자. 줄마다 예고가 끝나는 때에 그 줄을 달리고, 끝에서 내려찍은 뒤에 기술이 끝난다 */
  drunkStep: bRep('비틀걸음', 2, 2.7, 2.2, 0, e => {
    const P = G.P,
      act = e.act,
      a = angTo(e, P),
      L = clamp(Math.hypot(P.x - e.x, P.y - e.y) * 1.7, 190, 300),
      N = 5,
      dir = rand() < 0.5 ? -1 : 1,
      p = [[e.x, e.y]];
    for (let k = 1; k <= N; k++) {
      const u = (k / N) * L,
        s = k === N ? 0 : (k % 2 ? 1 : -1) * dir * 44;
      p.push([e.x + Math.cos(a) * u - Math.sin(a) * s, e.y + Math.sin(a) * u + Math.cos(a) * s]);
    }
    for (let k = 0; k < N; k++) {
      const [x, y] = p[k],
        b1 = Math.atan2(p[k + 1][1] - y, p[k + 1][0] - x),
        len = Math.hypot(p[k + 1][0] - x, p[k + 1][1] - y);
      bBeam(x, y, b1, len, 30, ez(1) + k * 0.2, {
        col: '#d8a060',
        on2() {
          if (e.act === act) e.dash = {x, y, a: b1, len, sp: len / 0.18, d: 0, n: 0};
        }
      });
    }
    warn({x: p[N][0], y: p[N][1], r: 32, t: ez(1) + N * 0.2 + 0.1, dmg: bdmg(), col: '#ffb060', fx: 'slam'});
  }),
  /* 0 오른쪽 · 1 왼쪽 · 2 아래 · 3 위. 네 쪽을 한 번씩 치고, 마지막에는 좌우 하나와 위아래 하나를 함께 친다 */
  drunkRage: bRep(
    '술주정',
    6,
    i => (i < 2 ? 1.6 : 1.45),
    1.45,
    0,
    (e, i) => {
      const P = G.P,
        t = ez(1.3);
      if (!i) e.sd = bMix([0, 1, 2, 3]);
      const L = [e.sd[i % 4]];
      if (i === 5) L.push((L[0] < 2 ? 2 : 0) + (rand() < 0.5 ? 1 : 0));
      for (const d of L) {
        const s = d % 2 ? -1 : 1,
          wide = d < 2,
          [x, y] = wide ? [P.x + s * 62, P.y] : [P.x, P.y + s * 62];
        bCross(x, y, wide ? Math.PI / 2 : 0, 340, 160, t, {col: '#ff8a5a'});
        bBit({m: 'drop', spr: 'mace', x: x + (wide ? s * 14 : 0), y: y + (wide ? 20 : s * 14), at: t});
      }
    },
    {hint: () => _t('붉어진 쪽을 내려칩니다. 반대쪽으로!')}
  ),
  /* 머리 아홉이 두 타원으로 돌고, 가운데는 퇴마사를 천천히 따라온다 */
  headOrbit: {
    label: '아홉 머리 맴돌기',
    mv: 0.2,
    start(e) {
      const {x, y} = G.P,
        o = (e.or = {x, y}),
        t0 = rand() * Math.PI,
        A = Math.min(122, W / 2 + 8);
      e.kt = 6.4;
      for (let k = 0; k < 9; k++) {
        const g = k < 5 ? 0 : 1, // 다섯은 바로, 넷은 거꾸로
          i = g ? k - 5 : k;
        const q = bBul(x, y, 0, 0, {
          spr: 'dhead',
          col: '#ff8a5a',
          r: 8,
          life: 6.4,
          hold: e,
          ghost: 1,
          wait: ez(1),
          sd: k,
          o,
          A,
          B: 42,
          oa: (i / (g ? 4 : 5)) * TAU,
          w: g ? -1 : 1,
          tilt: t0 + (g * Math.PI) / 2,
          tw: 0.2,
          path: ellPath,
          ev: ez(2.1),
          et: ez(1.5) + k * 0.23,
          emit: q =>
            bBul(q.x, q.y, Math.atan2(G.P.y - q.y, G.P.x - q.x), 70, {spr: 'flame', col: '#ff8a5a', r: 4, life: 2.4})
        });
        ellPath(q, 0);
      }
    },
    tick(e, dt) {
      const P = G.P,
        o = e.or,
        d = Math.hypot(P.x - o.x, P.y - o.y) || 1,
        m = Math.min(d, 15 * dt);
      o.x += ((P.x - o.x) / d) * m;
      o.y += ((P.y - o.y) / d) * m;
      return (e.kt -= dt) <= 0;
    }
  },
  pinwheel: bRep('아홉 숨결', 5, 1.25, 1.3, 0, (e, i) => {
    if (!i) {
      e.da = angTo(e, G.P);
      e.dir = rand() < 0.5 ? -1 : 1;
    }
    const on2 = w => {
      for (let q = 1; q < 8; q++)
        for (const s of [-0.3, 0, 0.3])
          particle(
            w.x + Math.cos(w.a + s) * q * 22,
            w.y + Math.sin(w.a + s) * q * 22,
            q % 2 ? '#ffb84a' : '#ff6a2a',
            1,
            50,
            0.45
          );
    };
    for (let k = 0; k < 3; k++)
      bArc(e.x, e.y - 4, 0, 178, e.da + e.dir * i * 0.6 + (k / 3) * TAU, 0.47, ez(1.25), {col: '#ff8a3a', on2});
  }),
  /* 서 있는 자리를 가운데로 구멍 아홉. 머리가 솟지 않는 구멍이 4 · 3 · 2 · 2 · 1로 준다 */
  nineHoles: bRep(
    '아홉 구멍 아홉 머리',
    5,
    1.55,
    1.45,
    0.2,
    (e, i) => {
      const {x, y} = G.P,
        t = ez(1.35),
        free = new Set(bMix([0, 1, 2, 3, 5, 6, 7, 8]).slice(0, [4, 3, 2, 2, 1][i]));
      for (let k = 0; k < 9; k++) {
        if (free.has(k)) continue;
        const X = x + ((k % 3) - 1) * 46,
          Y = y + (((k / 3) | 0) - 1) * 46;
        warn({x: X, y: Y, r: 28, t, dmg: bdmg(), col: '#c86a4a', thing: 1, fx: 'slam'});
        bBit({m: 'pop', spr: 'dhead', x: X, y: Y, at: t});
      }
    },
    {hint: () => _t('머리가 솟지 않는 구멍으로 옮겨 서세요')}
  )
});

/* ---------- 제8막 삼두일족응 ---------- */
const FEATHER = {spr: 'feather', face: 1, r: 4, col: '#d8fff0'},
  CHARM = {spr: 'paper', col: '#f0d070', r: 6};
/* 바람(q.gale.gv)이 가는 쪽으로 함께 난다 */
function galePath(q) {
  const a = q.gale.gv,
    sp = 98 * G.mods.eBul;
  q.vx = Math.cos(a) * sp;
  q.vy = Math.sin(a) * sp;
}
/* 흔들리며 내린다 */
function paperPath(q, dt) {
  q.u += dt;
  q.x = q.x0 + Math.sin(q.u * 2.3) * 15;
  q.y += 74 * G.mods.eBul * dt;
}
/* 들삼재: 모여든다 → 누울삼재: 둘레에 머문다 → 날삼재: q.out초에 가운데를 가로질러 나간다 */
function yearsPath(q, dt) {
  q.u += dt;
  if (q.gone) return;
  if (q.u > q.out) {
    const a = Math.atan2(q.o.y - q.y, q.o.x - q.x);
    q.gone = 1;
    q.vx = Math.cos(a) * 132 * G.mods.eBul;
    q.vy = Math.sin(a) * 132 * G.mods.eBul;
    q.life = 1.7;
    return;
  }
  q.R = Math.max(66, q.R - 85 * G.mods.eBul * dt);
  q.oa += (q.R > 66 ? 0.15 : 0.45) * dt;
  q.x = q.o.x + Math.cos(q.oa) * q.R + (q.u > q.out - 0.35 ? Math.sin(q.u * 80) * 1.3 : 0); // 나가기 직전에 떤다
  q.y = q.o.y + Math.sin(q.oa) * q.R * 0.92;
}
Object.assign(BSK, {
  waterFireWind: bRep('물·불·바람', 6, 1.05, 1.1, 0.3, (e, i) => {
    const P = G.P;
    if (i % 3 === 0) {
      const a = angTo(e, P),
        s = rand() < 0.5 ? -1 : 1;
      for (let q = -1; q <= 1; q++)
        bBeam(e.x, e.y - 20, a + q * s * 0.27, 250, 17, ez(0.85) + (q + 1) * 0.16, {col: '#5ab0ff'});
    } else if (i % 3 === 1) {
      const [x, y] = ahead(10);
      [e.gx, e.gy] = [x, y];
      bFall('flame', x, y, 27, ez(0.95), {col: '#ff8a3a', on2: () => bFire(x, y, 27, 2.4)});
    } else {
      // 바람은 방금 붙은 불 쪽으로 떠민다
      const a = Math.atan2(e.gy - P.y, e.gx - P.x),
        c = Math.cos(a),
        s = Math.sin(a);
      G.wind = {x: c * 40, y: s * 40, t: 1.3, hold: 1};
      for (let q = 0; q < 9; q++) {
        const u = -170 - (q % 3) * 26,
          v = (q - 4) * 27;
        bBul(P.x + c * u - s * v, P.y + s * u + c * v, a, 132, FEATHER);
      }
      bBit({m: 'stand', spr: 'gust', x: P.x - c * 40, y: P.y - s * 40, rot: a, life: 1.2});
    }
  }),
  /* 외발로 내려찍으면 땅이 고리로 갈라진다. 두 번째는 바깥 고리부터 */
  hopRings: bRep('외발 구르기', 2, 3.8, 1.2, 0, (e, i) => {
    const P = G.P,
      a = rand() * TAU,
      x = P.x + Math.cos(a) * 34,
      y = P.y + Math.sin(a) * 34,
      t = ez(1.15),
      R1 = [0, 46, 90, 134];
    bLeap(e, x, y, 10, t, {dmg: 0, col: '#ffd070'}, 70);
    for (let k = 0; k < 3; k++) {
      const n = i ? 2 - k : k,
        tt = t + ez(0.8) * k;
      if (n) bArc(x, y, R1[n], R1[n + 1], 0, Math.PI, tt, {col: '#d8b070', fx: 'slam'});
      else warn({x, y, r: R1[1], t: tt, dmg: bdmg(), col: '#d8b070', fx: 'slam'});
    }
  }),
  /* 바람이 물방울·불꽃·깃털을 싣고 분다. 2.2초마다 90도 돌고, 0.85초 전에 화살표가 돌 쪽을 알린다 */
  threeDisasters: bEnd(
    {
      label: '수재·화재·풍재',
      hint: () => _t('바람이 돌면 물도 불도 함께 돕니다. 화살표를 보세요'),
      mv: 0,
      start(e) {
        e.kt = 9;
        e.et = 0;
        e.gt = ez(2.2);
        e.ga = e.gv = angTo(e, G.P); // 가려는 쪽 · 지금 부는 쪽
        e.nx = e.ga + (rand() < 0.5 ? 1 : -1) * (Math.PI / 2);
        e.n = 0;
        e.tell = 0;
      },
      tick(e, dt) {
        const P = G.P;
        e.kt -= dt;
        e.gt -= dt;
        if (e.gt < 0.85 && !e.tell && e.kt > 2) {
          const c = Math.cos(e.nx),
            s = Math.sin(e.nx);
          e.tell = 1;
          for (const v of [-44, 0, 44])
            bBit({
              m: 'stand',
              spr: 'gust',
              x: P.x - c * 34 - s * v,
              y: P.y - s * 34 + c * v,
              rot: e.nx,
              life: 1.1
            });
        }
        if (e.gt <= 0 && e.tell) {
          e.ga = e.nx;
          e.nx = e.ga + (rand() < 0.6 ? 1 : -1) * (Math.PI / 2);
          e.gt += ez(2.2);
          e.tell = 0;
        }
        const d = Math.atan2(Math.sin(e.ga - e.gv), Math.cos(e.ga - e.gv));
        e.gv += clamp(d, -5 * dt, 5 * dt);
        G.wind = {x: Math.cos(e.gv) * 14, y: Math.sin(e.gv) * 14, t: 0.1, hold: 1};
        if ((e.et -= dt) <= 0 && e.kt > 1.4) {
          e.et += ez(0.11);
          const k = e.n++ % 3,
            c = Math.cos(e.gv),
            s = Math.sin(e.gv),
            // 화면 가장자리 바로 밖에서
            u = -Math.min(230, (W / 2 + 12) / Math.max(0.01, Math.abs(c)), (H / 2 + 12) / Math.max(0.01, Math.abs(s))),
            v = rnd(-190, 190);
          bBul(P.x + c * u - s * v, P.y + s * u + c * v, e.gv, 0, {
            ...[{spr: 'drop', col: '#7fc0ff', r: 4}, {spr: 'flame', col: '#ff8a3a', r: 5}, FEATHER][k],
            gale: e,
            life: 6,
            sd: e.n,
            path: galePath
          });
        }
        return e.kt <= 0;
      }
    },
    () => (G.wind = null)
  ),
  /* 붉은 물감으로 세모 · 네모 · 별을 한 붓에 긋는다. 퇴마사는 획의 옆에 서게 된다 */
  cinnabar: bRep('주사 그물', 3, 2.05, 1.2, 0.4, (e, i) => {
    const P = G.P,
      n = 3 + i,
      R1 = [86, 80, 88][i],
      off = [43, 56, 27][i] * 0.7,
      a0 = rand() * TAU,
      m = rand() * TAU,
      cx = P.x + Math.cos(m) * off,
      cy = P.y + Math.sin(m) * off,
      p = Array.from({length: n}, (_, k) => [
        cx + Math.cos(a0 + (k / n) * TAU) * R1,
        cy + Math.sin(a0 + (k / n) * TAU) * R1
      ]),
      st = n === 5 ? 2 : 1; // 별은 하나씩 건너뛰며
    for (let k = 0, q = 0; k < n; k++, q = (q + st) % n) {
      const [x, y] = p[q],
        [X, Y] = p[(q + st) % n],
        t = ez(1.05) + k * 0.14;
      bBit({m: 'stand', spr: 'dot', x, y, life: t + 0.3, off: k * 0.06});
      bBeam(x, y, Math.atan2(Y - y, X - x), Math.hypot(X - x, Y - y), 13, t, {col: '#ff4a3a'});
    }
  }),
  paperRain: bRep('종이비', 9, 0.72, 2.8, 0.4, (e, i) => {
    const P = G.P;
    if (!i) e.gx = P.x;
    for (let k = -5; k <= 5; k++) {
      const x = e.gx + (k + (i % 2) / 2) * 42;
      bBul(x, P.y - 142, 0, 0, {...CHARM, life: 6, x0: x, u: i * 0.5, sd: k + 9, path: paperPath});
    }
  }),
  threeYears: {
    label: '들삼재·누울삼재·날삼재',
    hint: () => _t('들어오고, 머물고, 가로질러 나갑니다. 마지막을 조심하세요'),
    mv: 0.2,
    start(e) {
      e.k = 0;
      e.kt = 0.1;
      e.bt = 2.3;
    },
    tick(e, dt) {
      const {x, y} = G.P,
        stay = ez(4.7);
      if ((e.kt -= dt) <= 0) {
        if (e.k >= 2) return true;
        e.k++;
        e.kt = stay + 2.3; // 마지막 장이 나간 뒤에 다음 차례
        e.bt = 2.3;
        const o = {x, y},
          a0 = rand() * TAU,
          L = bMix([...Array(18).keys()]);
        for (let k = 0; k < 18; k++) {
          const q = bBul(x, y, 0, 0, {
            ...CHARM,
            life: stay + 4.3,
            o,
            oa: a0 + (k / 18) * TAU,
            R: 185,
            u: 0,
            out: stay + L[k] * 0.1,
            sd: k,
            path: yearsPath
          });
          yearsPath(q, 0);
        }
      }
      if ((e.bt -= dt) <= 0 && e.kt > 3.1) {
        e.bt = ez(1);
        warn({x, y, r: 19, t: ez(1.1), dmg: bdmg(), col: '#ff6a4a'});
      }
      return false;
    }
  }
});

/* ---------- 모습마다의 이름 · 빛깔 · 기술 ---------- */
BOSS.bulgasari.p2 = bForm(
  '온 마을 쇠를 삼킨 불가사리',
  '#c8d0e0',
  ['charge', 'slam'],
  ['ironPull', 'spearFence'],
  'lodestone',
  '바늘 하나로 시작했다. 이제 온 마을 쇠가 내 살이다!'
);
BOSS.bulgasari.p3 = bForm(
  '불덩이가 된 불가사리',
  '#ff8a3a',
  null,
  ['moltenSpiral', 'fireStride'],
  'spitIron',
  '태워 보아라. 내가 가는 곳마다 불바다다!'
);
BOSS.jiha.p2 = bForm(
  '술독을 비운 대적',
  '#e8b060',
  ['slam', 'ring'],
  ['wineJars', 'drunkStep'],
  'drunkRage',
  '좋은 술이로다! 한 독 더 가져오너라!'
);
BOSS.jiha.p3 = bForm(
  '목이 도로 붙는 대적',
  '#c86a8a',
  null,
  ['headOrbit', 'pinwheel'],
  'nineHoles',
  '목을 베어 보아라. 몇 번이고 도로 붙는다!'
);
BOSS.samdu.p2 = bForm(
  '삼재를 삼킨 매',
  '#8fe0ff',
  ['tailFan', 'foxOrbs'],
  ['waterFireWind', 'hopRings'],
  'threeDisasters',
  '물도, 불도, 바람도 내가 삼켰다!'
);
BOSS.samdu.p3 = bForm(
  '재앙이 된 부적',
  '#ffd860',
  null,
  ['cinnabar', 'paperRain'],
  'threeYears',
  '문 위에 붙여 두고 잊었더냐. 이제 내가 재앙이다!'
);
