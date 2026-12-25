/* ======================= v23.2 제1~5막 보스의 새 기술 =======================
   숫자와 이야기의 출처: docs/superpowers/specs/2026-12-24-act-bosses-design.md §4.4 · §7
   hint = 필살기로 쓸 때 이름 밑에 함께 띄우는 피하는 법(따로 띄우면 이름이 지운다)
   어느 단계가 어느 기술을 쓰는지는 맨 아래 표에 있다 */
const COIN = {spr: 'coin', col: '#ffd040'},
  PETAL = {spr: 'petal', col: '#ffb0d8', r: 3, face: 1};
/* 퇴마사가 가는 쪽으로 d칸 앞(서 있으면 제자리) */
const ahead = d => {
  const P = G.P,
    k = P.moving ? d : 0;
  return [P.x + P.dirx * k, P.y + P.diry * k];
};
const HOUSE_BITS = ['lid', 'sieve', 'winnow', 'shoe', 'poker', 'pestle'];

/* ---------- 제1막 대장 도깨비 ---------- */
Object.assign(BSK, {
  goldClub: bRep('금방망이 내려치기', 3, 1.05, 1, 0, e => {
    const P = G.P,
      a = angTo(e, P),
      L = clamp(Math.hypot(P.x - e.x, P.y - e.y) + 6, 60, 150),
      t = ez(0.9);
    bBit({m: 'swing', spr: 'club', x: e.x, y: e.y - 14, a, len: Math.max(70, L), at: t});
    bBeam(e.x, e.y, a, L, 18, t, {col: '#ffd040'});
    warn({
      x: e.x + Math.cos(a) * L,
      y: e.y + Math.sin(a) * L,
      r: 27,
      t,
      dmg: bdmg(),
      col: '#ffd040',
      fx: 'slam',
      on2: w => bBurst(w.x, w.y, 10, 66, COIN)
    });
  }),
  /* 나갔다가 되돌아오는 엽전. 두 번째는 반대로 돈다 */
  coinSpin: bRep('엽전 회오리', 2, 0.9, 2.2, 0.45, (e, i) => {
    for (let k = 0; k < 14; k++) {
      const oa = (k / 14) * TAU + i * 0.22,
        o = {ox: e.x, oy: e.y - 6, oa, R: 0, vr: 118, ar: -76, w: i ? -0.55 : 0.55, min: 6};
      bBul(e.x, e.y - 6, 0, 0, {...COIN, ...o, sd: k, life: 6, path: orbitPath});
    }
  }),
  /* 금 기둥이 화면을 메우고 한 줄만 빈다. 빈 줄은 처음에는 서 있는 자리이고, 거기서 세 칸 안을 한 칸씩 옮겨 다닌다 */
  goldBolt: bRep(
    '금벼락',
    4,
    1.35,
    1.1,
    0.5,
    (e, i) => {
      const n = Math.ceil(W / 92) + 2,
        len = Math.min(H, 380) + 40,
        y = G.P.y - len / 2,
        d = rand() < 0.5 ? -1 : 1;
      if (i) e.hole += Math.abs(e.hole + d) > 3 ? -d : d;
      else [e.gx, e.hole] = [G.P.x, 0];
      const on2 = w => {
        for (let q = -1; q <= 1; q++) {
          const x = w.x + vrnd(-14, 14),
            y1 = w.y + len / 2 + q * 60 + vrnd(-20, 20);
          bBit({m: 'fly', spr: 'coin', x, y: y1 - 45, x1: x + vrnd(-8, 8), y1, life: 0.35});
        }
      };
      for (let k = -n; k <= n; k++)
        if (k !== e.hole)
          bBeam(e.gx + k * 46, y, Math.PI / 2, len, 40, ez(1.3), {dmg: bdmg() * 0.8, col: '#ffd040', on2});
    },
    {hint: () => _t('금 기둥 사이 빈 줄로 옮겨 다니세요')}
  ),
  pestle: bRep(
    '절굿공이 찧기',
    5,
    i => (i === 3 ? 0.75 : 0.5),
    1.2,
    0.7,
    (e, i) => {
      const big = i === 4,
        t = ez(big ? 1.1 : 0.95),
        [x, y] = ahead(i % 2 ? 26 : 0);
      const on2 = big ? w => bBurst(w.x, w.y, 14, 62, {col: '#d8b070'}) : null;
      bFall('pestle', x, y, big ? 42 : 23, t, {col: '#b0905a', fx: 'slam', on2});
    }
  ),
  /* 보스 쪽에서부터, 두 번째는 반대쪽에서부터 차례로 쓸어 온다 */
  broom: bRep('빗자루 쓸기', 2, 2.4, 1, 0.6, (e, i) => {
    const P = G.P,
      s = e.x < P.x === !i ? 1 : -1,
      t = ez(1);
    for (let k = 0; k < 6; k++)
      bBeam(P.x + s * (k - 2.5) * 34, P.y - 110, Math.PI / 2, 220, 32, t + ez(k * 0.28), {col: '#d8b060'});
    for (const y of [P.y - 70, P.y - 10, P.y + 50]) {
      const o = {x: P.x - s * 120, y, x1: P.x + s * 120, y1: y, rot: s * 0.35};
      bBit({m: 'fly', spr: 'broom', ...o, life: ez(1.68) + 0.1, off: t - 0.12});
    }
  }),
  /* 바둑판처럼 번갈아 떨어진다. 세 번째부터는 지금 서 있는 곳을 가운데로 다시 잡는다 */
  household: bRep(
    '살림살이 한마당',
    4,
    1.15,
    1.1,
    0.5,
    (e, i) => {
      const t = ez(1.05);
      if (i % 2 === 0) [e.gx, e.gy] = [G.P.x, G.P.y];
      for (let a = -4; a <= 4; a++)
        for (let c = -3; c <= 3; c++) {
          if ((a + c + i) & 1) continue;
          const spr = HOUSE_BITS[(a * 7 + c * 3 + i + 40) % 6];
          bFall(spr, e.gx + a * 46, e.gy + c * 46, 20, t, {col: '#b0905a', fx: 'slam'}, {spin: a & 1 ? 2 : -2});
        }
    },
    {hint: () => _t('버려진 살림살이가 쏟아진다. 빈칸으로!')}
  )
});

/* ---------- 제2막 구미호 ---------- */
Object.assign(BSK, {
  /* 두 번째는 첫 번째의 사이사이를 거꾸로 */
  nineTails: bRep('아홉 꼬리 채찍', 2, 1.35, 1.1, 0, (e, i) => {
    if (!i) e.da = angTo(e, G.P);
    for (let k = 0; k < 9; k++) {
      const a = e.da + (k - 4 + i / 2) * 0.34,
        t = ez(0.85 + (i ? 8 - k : k) * 0.055);
      bBeam(e.x, e.y, a, 155, 13, t, {col: '#ff9ac8'});
      const o = {x: e.x + Math.cos(a) * 66, y: e.y + Math.sin(a) * 66 - 4, rot: a + Math.PI / 2};
      bBit({m: 'stand', spr: 'tail', ...o, life: 0.4, off: t - 0.1});
    }
  }),
  /* 둘러싸고 떠 있다가(이때는 닿지 않음) 하나씩 달려든다 */
  foxFire: bRep('여우불 홀리기', 2, 2.9, 1.9, 0.7, () => {
    const P = G.P,
      a0 = rand() * TAU;
    for (let k = 0; k < 8; k++) {
      const o = {ox: P.x, oy: P.y, oa: a0 + (k / 8) * TAU, wait: ez(1 + k * 0.24), sd: k, life: 6};
      foxWait(bBul(P.x, P.y, 0, 0, {spr: 'fire', col: '#ff9ac8', r: 5, ghost: 1, path: foxWait, ...o}), 0, P);
    }
  }),
  /* 구슬이 쫓아오며 끌어당긴다. 구슬에 닿으면 거기서 끝난다 */
  foxBead: {
    label: '여우구슬',
    hint: () => _t('여우구슬이 기운을 빨아들인다. 구슬에서 멀어지세요'),
    mv: 0.5,
    start(e) {
      const a = angTo(e, G.P);
      e.kt = 6;
      e.bead = bBul(e.x + Math.cos(a) * 20, e.y - 14, a, 36, {
        spr: 'bead',
        col: '#ff5aa0',
        r: 9,
        hom: 1,
        life: 6.1,
        ev: ez(1.1),
        et: ez(1.1),
        emit: q => bBurst(q.x, q.y, 9, 56, PETAL)
      });
      G.pull = {src: e.bead, spd: 16};
    },
    tick(e, dt) {
      const q = e.bead,
        on = q.life > 0 && G.ebul.includes(q); // 「혼백 부적」으로 되살아나면 탄이 모두 지워진다
      if ((e.kt -= dt) > 0 && on) {
        if (vrand() < 0.5) particle(G.P.x, G.P.y - 6, '#ff9ac8', 1, 20, 0.4);
        return false;
      }
      G.pull = null;
      if (on) bBurst(q.x, q.y, 16, 74, PETAL);
      q.life = 0;
      return true;
    }
  },
  pounce3: bRep('세 번 덮치기', 3, 1.2, 0.9, 0, e =>
    bLeap(e, G.P.x, G.P.y, 31, ez(0.95), {col: '#ff8a7a', on2: w => bBurst(w.x, w.y, 9, 66, PETAL)})
  ),
  /* 가운데를 찍고 둘레 여덟을 돌아가며 찍는다. 두 번째는 반대로 돈다 */
  tailSlam: bRep('아홉 꼬리 내려찍기', 2, 2.1, 1.4, 0.5, (e, i) => {
    const {x, y} = G.P,
      a0 = angTo(e, G.P),
      one = (x, y, t) => bFall('tail', x, y, 19, t, {col: '#ff8a7a', fx: 'slam'}, {rot: Math.PI});
    one(x, y, ez(0.85));
    for (let k = 0; k < 8; k++) {
      const a = a0 + ((i ? -k : k) / 8) * TAU;
      one(x + Math.cos(a) * 44, y + Math.sin(a) * 42, ez(1 + k * 0.1));
    }
  }),
  /* 여우 셋씩 가로 · 세로 · 비스듬히 두 번 */
  nineFoxes: bRep(
    '아홉 여우가 달린다',
    4,
    1.2,
    1.2,
    0.5,
    (e, i) => {
      const P = G.P,
        a = [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4][i] + (rand() < 0.5 ? Math.PI : 0),
        L = i === 1 ? Math.min(H, 380) + 60 : W + 80,
        t = ez(1),
        cx = (Math.cos(a) * L) / 2,
        cy = (Math.sin(a) * L) / 2;
      for (let k = -1; k <= 1; k++) {
        const x = P.x - Math.sin(a) * k * 62,
          y = P.y + Math.cos(a) * k * 62;
        bCross(x, y, a, L, 28, t, {col: '#ff9ac8'});
        const o = {x: x - cx, y: y - cy - 6, x1: x + cx, y1: y + cy - 6, face: 1};
        bBit({m: 'fly', spr: 'fox', ...o, life: 0.42, off: t - 0.14 + (k + 1) * 0.05});
      }
    },
    {hint: () => _t('여우 사이의 틈으로 피하세요')}
  )
});
/* 여우불 하나의 길: 둘레를 천천히 돌다가 차례가 되면 그때의 퇴마사 쪽으로 곧게 달려든다 */
function foxWait(q, dt, P) {
  q.wait -= dt;
  if (q.wait > 0) {
    q.oa += 0.5 * dt;
    q.x = q.ox + Math.cos(q.oa) * 92;
    q.y = q.oy + Math.sin(q.oa) * 78;
    return;
  }
  const a = Math.atan2(P.y - q.y, P.x - q.x),
    sp = 165 * G.mods.eBul;
  q.vx = Math.cos(a) * sp;
  q.vy = Math.sin(a) * sp;
  q.life = 1.3;
  q.ghost = 0;
  q.path = null;
}

/* ---------- 제3막 강철이 ---------- */
Object.assign(BSK, {
  /* 셋에 하나는 퇴마사가 가는 앞, 나머지는 둘레에 떨어지고 떨어진 자리가 탄다 */
  fireRain: bRep('불비', 12, 0.17, 1.2, 0.7, (e, i) => {
    const P = G.P,
      t = ez(0.85),
      [x, y] = i % 3 ? [P.x + rnd(-72, 72), P.y + rnd(-56, 56)] : ahead(14);
    const o = {dmg: bdmg() * 0.8, col: '#ff8a3a', on2: w => bFire(w.x, w.y, 11, 2.2)};
    bFall('flame', x, y, 14, t, o, {y: y + 4});
  }),
  /* 처음은 제자리에서, 다음부터는 화면 밖에서 퇴마사를 가로지른다 */
  skyBurn: bRep('타는 하늘 질주', 3, 1.45, 1, 0, (e, i) => {
    const P = G.P,
      a = i ? rand() * TAU : angTo(e, P),
      x = i ? P.x - Math.cos(a) * 180 : e.x,
      y = i ? P.y - Math.sin(a) * 150 : e.y;
    bDash(e, x, y, a, 380, 26, ez(0.95), 900, {col: '#ff8a3a'}, (x, y) => bFire(x, y, 11, 1.9));
  }),
  drought: bRep(
    '갈라지는 땅',
    5,
    1.1,
    1.2,
    0.5,
    (e, i) => {
      const on2 = w => {
        for (let q = 20; q < w.len; q += 42)
          particle(w.x + Math.cos(w.a) * q, w.y + Math.sin(w.a) * q, '#ffb060', 2, 40, 0.4);
      };
      for (let k = 0; k < 3; k++)
        bCross(G.P.x, G.P.y, e.da + ((i % 2) / 6 + k / 3) * Math.PI, 300, 13, ez(1), {col: '#ff8a3a', on2});
    },
    {hint: () => _t('금과 금 사이에 서세요'), first: e => (e.da = rand() * TAU)}
  ),
  /* 바위가 떨어져 두 쪽으로 갈라져 구른다. 구를 길은 금빛 줄로 미리 보인다(그 줄은 다치지 않음) */
  rockSplit: bRep('바위 두 쪽 내기', 2, 1.9, 1.4, 0.6, () => {
    const {x, y} = G.P,
      t = ez(1.1),
      a = rand() * Math.PI,
      half = {r: 10, life: 2.4, col: '#a8a29c'};
    const on2 = () => {
      bBul(x, y, a, 118, {...half, spr: 'rockR'});
      bBul(x, y, a + Math.PI, 118, {...half, spr: 'rockL'});
      bBurst(x, y, 8, 60, {col: '#a8a29c'}, a + Math.PI / 8);
    };
    bFall('rock', x, y, 33, t, {col: '#b0905a', fx: 'slam', on2}, {y: y + 6});
    bCross(x, y, a, 250, 22, t, {dmg: 0, col: '#ffd070'});
  }),
  hornBolt: bRep('벼락 뿔', 3, 1.05, 1.1, 0, (e, i) => {
    const a0 = angTo(e, G.P);
    for (const q of i === 1 ? [-0.24, 0.24] : [-0.48, 0, 0.48])
      for (let k = 1; k <= 9; k++) {
        const x = e.x + Math.cos(a0 + q) * k * 25,
          y = e.y + Math.sin(a0 + q) * k * 25;
        warn({x, y, r: 12, t: ez(0.7 + k * 0.06), dmg: bdmg(), col: '#ffe060', fx: 'bolt'});
      }
  }),
  /* 넷이 빈 불 고리가 돌며 조여 오고, 그사이 벼락이 떨어진다 */
  skyFire: bRep(
    '하늘 가득 불',
    2,
    3.4,
    3.2,
    0.4,
    (e, i) => {
      const {x, y} = G.P,
        a0 = rand() * TAU;
      for (let k = 4; k < 24; k++) {
        const o = {ox: x, oy: y, oa: a0 + (k / 24) * TAU, R: 150, vr: -36, w: i ? -0.42 : 0.42, min: 26},
          q = bBul(x, y, 0, 0, {spr: 'flame', col: '#ff8a3a', r: 7, sd: k, life: 7, path: orbitPath, ...o});
        orbitPath(q, 0);
      }
    },
    {
      hint: () => _t('불 고리가 조여 온다. 터진 쪽으로 빠져나가세요'),
      first: e => (e.bt = 0.6),
      each(e, dt) {
        if ((e.bt -= dt) > 0) return;
        e.bt += ez(0.85);
        warn({x: G.P.x, y: G.P.y, r: 14, t: ez(1), dmg: bdmg(), col: '#ff8a3a', fx: 'bolt'});
      }
    }
  )
});

/* ---------- 제4막 이무기 ---------- */
const DROP = {spr: 'drop', col: '#7fc0ff', r: 3};
/* 여의주의 길: 퇴마사가 보는 화면의 끝에서 튕긴다 */
function pearlPath(q, dt, P) {
  const X = W / 2 - 10,
    Y = Math.min(H / 2 - 10, 150),
    dx = q.x - P.x,
    dy = q.y - P.y;
  if (Math.abs(dx) >= X && dx * q.vx > 0) q.vx *= -1;
  if (Math.abs(dy) >= Y && dy * q.vy > 0) q.vy *= -1;
  q.x = P.x + clamp(dx, -X, X);
  q.y = P.y + clamp(dy, -Y, Y);
}
Object.assign(BSK, {
  pearl: bRep('여의주 굴리기', 2, 0.8, 3.4, 0.6, (e, i) => {
    const a = angTo(e, G.P) + (i ? 0.7 : -0.25),
      o = {spr: 'pearl', col: '#ffd24a', r: 9, life: 5.4, path: pearlPath},
      ev = ez(1.35);
    bBul(e.x + Math.cos(a) * 14, e.y - 10, a, 112, {...o, ev, et: ev, emit: q => bBurst(q.x, q.y, 6, 50, DROP)});
  }),
  /* 물의 벽. 벽마다 퇴마사가 서 있는 줄 가까이에 48칸 빈틈이 하나 있다 */
  wave3: bRep('파도 세 겹', 3, 1.05, 2.2, 0.3, (e, i) => {
    const P = G.P;
    if (!i) e.da = angTo(e, P);
    const c = Math.cos(e.da),
      s = Math.sin(e.da),
      lane = (P.y - e.y) * c - (P.x - e.x) * s,
      hole = rnd(-46, 46);
    for (let q = -168; q <= 168; q += 13) {
      if (Math.abs(q - hole) < 24) continue;
      bBul(e.x + c * 26 - s * (q + lane), e.y + s * 26 + c * (q + lane), e.da, 84, {...DROP, r: 4});
    }
  }),
  /* 물기둥 셋이 돌며 좁혔다 벌어진다. 가운데는 퇴마사를 천천히 따라온다 */
  waterspout: {
    label: '용오름',
    hint: () => _t('용오름이 돈다. 기둥 사이로 빠져나가세요'),
    mv: 0.5,
    start(e) {
      e.kt = 6.2;
      e.bt = ez(1.25);
      [e.gx, e.gy] = [G.P.x, G.P.y];
      e.sp = [0, 1, 2].map(() => {
        const z = {x: 0, y: 0, r: 16, life: 6.2, max: 6.2, dmg: 6 + G.stage * 3, col: '#3a7aa0'};
        G.ezones.push(z);
        bBit({m: 'stand', spr: 'spout', x: 0, y: -30, on: z, life: 6.2});
        return z;
      });
      this.turn(e);
    },
    turn(e) {
      const u = 6.2 - e.kt,
        d = 72 + Math.cos(u * 1.7) * 34;
      e.sp.forEach((z, i) => {
        const a = (i / 3) * TAU + u * 0.95;
        z.x = e.gx + Math.cos(a) * d;
        z.y = e.gy + Math.sin(a) * d * 0.9;
      });
    },
    tick(e, dt) {
      e.kt -= dt;
      e.gx += (G.P.x - e.gx) * 0.5 * dt;
      e.gy += (G.P.y - e.gy) * 0.5 * dt;
      this.turn(e);
      if ((e.bt -= dt) <= 0) {
        e.bt += ez(1.25);
        const z = e.sp[(rand() * 3) | 0];
        bBurst(z.x, z.y, 8, 54, DROP);
      }
      return e.kt <= 0;
    }
  },
  clawSwipe: bRep('매 발톱', 4, 1.05, 1.1, 0.7, (e, i) => {
    const P = G.P,
      a = angTo(e, P) + (i % 2 ? 0.8 : -0.8);
    for (let k = -1; k <= 1; k++) {
      const x = P.x - Math.sin(a) * k * 25,
        y = P.y + Math.cos(a) * k * 25;
      bCross(x, y, a, k ? 116 : 140, 10, ez(1), {col: '#e8c078'});
    }
  }),
  stormCloud: bRep('벼락 구름', 4, 0.75, 1.7, 0.6, () => {
    const [x, y] = ahead(16),
      t = ez(1),
      on2 = () => {
        for (const a of [Math.PI / 4, -Math.PI / 4]) bCross(x, y, a, 130, 9, ez(0.75), {col: '#ffe060'});
      };
    bBit({m: 'stand', spr: 'cloud', x, y: y - 58, life: t + 0.5, bob: 1});
    warn({x, y, r: 23, t, dmg: bdmg(), col: '#ffe060', fx: 'bolt', on2});
  }),
  /* 네 번 가로지르고 다섯 번째에 크게 내리꽂힌다 */
  lastAscend: bRep(
    '마지막 승천',
    5,
    i => (i === 3 ? 1.6 : 1.25),
    1.2,
    0,
    (e, i) => {
      const P = G.P;
      if (i === 4) {
        const on2 = w => bBurst(w.x, w.y, 18, 72, DROP);
        bLeap(e, P.x, P.y, 46, ez(1.25), {col: '#8ad07a', dmg: bdmg() * 1.3, on2}, 120);
        return;
      }
      const a = i ? rand() * TAU : angTo(e, P),
        L = Math.min(W, 420) + 60,
        cx = Math.cos(a) * L,
        cy = Math.sin(a) * L,
        x = P.x - cx / 2,
        y = P.y - cy / 2;
      const go = () => {
        const o = {m: 'fly', spr: 'dragon', x, y: y - 4, x1: x + cx, y1: y + cy - 4, face: 1, life: L / 820};
        for (let k = 0; k < 9; k++) bBit({...o, off: k * 0.05});
      };
      bDash(e, x, y, a, L, 30, ez(1.08), 820, {col: '#8ad07a', go});
    },
    {hint: () => _t('용이 하늘을 가로지른다. 지나갈 길에서 비켜서세요')}
  )
});

/* ---------- 제5막 어둑시니 ---------- */
Object.assign(BSK, {
  /* 보스를 보거나 다가가면 원이 커지고, 등지고 물러나면 작아진다 */
  dontLook: {
    label: '올려다보지 마라',
    mv: 0,
    start(e) {
      e.kt = ez(3.2);
      e.lr = 46;
      const {x, y} = e;
      warn({x, y, r: 46, t: e.kt, dmg: bdmg() * 1.25, col: '#9a7cff', fx: 'slam', on2: () => ringB(e, 14, 62)});
      e.eye = G.warns[G.warns.length - 1];
      toast(_t('쳐다보면 커진다. 등을 돌리고 물러나세요'), 'red');
    },
    tick(e, dt) {
      const P = G.P,
        a = angTo(P, e),
        look = P.moving ? P.dirx * Math.cos(a) + P.diry * Math.sin(a) : P.face > 0 === e.x > P.x ? 1 : -1;
      e.kt -= dt;
      e.lr = clamp(e.lr + (look > 0.15 ? 34 : look < -0.15 ? -17 : 8) * dt, 26, 130);
      e.eye.r = Math.round(e.lr / 3) * 3; // 세 칸씩: 크기마다 경고 그림을 새로 굽지 않게
      e.eye.x = e.x;
      e.eye.y = e.y;
      return e.kt <= -0.3;
    }
  },
  footTrail: bRep('발밑 그림자', 14, 0.2, 1.3, 0.8, () => {
    const {x, y} = G.P,
      t = ez(0.95);
    warn({x, y, r: 12, t, dmg: bdmg() * 0.8, col: '#9a7cff'});
    bBit({m: 'stand', spr: 'palm', x, y: y - 12, life: 0.35, off: t - 0.08});
  }),
  lampsOut: bRep(
    '불 꺼진 산사',
    3,
    2.75,
    0.6,
    0.4,
    () => {
      const P = G.P,
        a0 = rand() * TAU,
        at = (k, d) => ({x: P.x + Math.cos(a0 + (k / 3) * TAU) * d, y: P.y + Math.sin(a0 + (k / 3) * TAU) * d, r: 25});
      lampStart([at(0, 50), at(1, 78), at(2, 78)], ez(2.15));
    },
    {hint: () => _t('등불 아래로! 어둠 속에 있으면 다칩니다')}
  ),
  /* 바깥 띠부터 안쪽으로 닫혀 온다. 처음은 좌우, 다음은 위아래 */
  doors: bRep('문짝 닫기', 2, 1.9, 1.2, 0.6, (e, i) => {
    const P = G.P,
      t = ez(1.15);
    for (let k = -3; k <= 3; k++) {
      const d = k * 27,
        [x, y] = i ? [P.x, P.y + d] : [P.x + d, P.y];
      bCross(x, y, i ? 0 : Math.PI / 2, 116, 25, t + ez((3 - Math.abs(k)) * 0.2), {col: '#c07a4a'});
    }
    for (const s of [-1, 1])
      for (const q of [-29, 29]) {
        const from = i ? {x: P.x + q, y: P.y + s * 110} : {x: P.x + s * 110, y: P.y + q},
          to = i ? {x1: P.x + q, y1: P.y + s * 14} : {x1: P.x + s * 14, y1: P.y + q};
        bBit({m: 'fly', spr: 'door', ...from, ...to, rot: i ? Math.PI / 2 : 0, life: ez(0.62), off: t - 0.04});
      }
  }),
  windBell: bRep('풍경 소리', 6, 0.55, 1.9, 0.4, (e, i) => {
    const x = e.x + (i % 2 ? 48 : -48),
      y = e.y - 44;
    bBurst(x, y + 6, 13, 66, {spr: 'bell', col: '#d8b050'}, (i >> 1) * 0.24);
    bBit({m: 'stand', spr: 'bell', x, y, life: 0.4});
    snd(i % 2 ? 1320 : 1180, 0.5, 'triangle', 0.05);
  }),
  /* 다섯 번 쫓아온 뒤 다섯이 한꺼번에 둘러싼다. 마지막은 가운데가 빈다 */
  eaveHands: bRep(
    '처마 밑 그림자 손',
    6,
    i => (i === 4 ? 1.2 : 0.66),
    1.3,
    0.5,
    (e, i) => {
      const P = G.P,
        one = (x, y, r, t) => bFall('palm', x, y, r, t, {col: '#9a7cff', fx: 'slam'}, {y: y + 4});
      if (i < 5) return one(...ahead(24), 25, ez(1.15));
      const a0 = rand() * TAU;
      for (let k = 0; k < 5; k++) {
        const a = a0 + (k / 5) * TAU;
        one(P.x + Math.cos(a) * 58, P.y + Math.sin(a) * 52, 27, ez(1.3));
      }
    },
    {hint: () => _t('걸음을 멈추지 말고, 마지막에는 가운데에 가만히 서세요')}
  )
});

/* ---------- 다섯 보스의 두 번째·세 번째 모습 ---------- */
const bForm = (n, col, drop, add, ult, say) => ({
  n,
  col,
  ...(drop ? {drop} : {}),
  add,
  ult: {n: BSK[ult].label, sk: ult},
  say
});
BOSS.dokchief.p2 = bForm(
  '금에 눈먼 대장',
  '#ffd24a',
  ['ring', 'summon'],
  ['goldClub', 'coinSpin'],
  'goldBolt',
  '금 나와라, 더 나와라! 세상 금은 다 내 것이다!'
);
BOSS.dokchief.p3 = bForm(
  '손때 묻은 본모습',
  '#7fc8ff',
  null,
  ['pestle', 'broom'],
  'household',
  '버려진 솥, 닳은 빗자루… 그것이 우리다!'
);
BOSS.gumiho.p2 = bForm(
  '탈을 벗은 여우',
  '#ff8ac0',
  ['foxOrbs', 'tailFan'],
  ['nineTails', 'foxFire'],
  'foxBead',
  '들켰네. 이제 이 고운 얼굴도 소용없지!'
);
BOSS.gumiho.p3 = bForm(
  '천 년 묵은 본모습',
  '#ffe0ee',
  null,
  ['pounce3', 'tailSlam'],
  'nineFoxes',
  '하루만 더 참았으면 사람이 되었을 것을!'
);
BOSS.gangcheol.p2 = bForm(
  '하늘에 불 지른 꽝철이',
  '#ff8a3a',
  ['hail', 'ring'],
  ['fireRain', 'skyBurn'],
  'drought',
  '비는 없다. 한 방울도 내리지 않는다!'
);
BOSS.gangcheol.p3 = bForm(
  '용이 못 된 한',
  '#6a9ae0',
  null,
  ['rockSplit', 'hornBolt'],
  'skyFire',
  '그 기침 한 번만 아니었으면, 나는 용이었다!'
);
BOSS.imugi.p2 = bForm(
  '여의주를 문 이무기',
  '#8fe0ff',
  ['spiral', 'fog'],
  ['pearl', 'wave3'],
  'waterspout',
  '여의주를 얻었다. 이제 하늘이 멀지 않다!'
);
BOSS.imugi.p3 = bForm(
  '오르다 만 용',
  '#a8f0a0',
  null,
  ['clawSwipe', 'stormCloud'],
  'lastAscend',
  '천 년을 기다렸다. 여기서 떨어질 수는 없다!'
);
BOSS.eoduk.p2 = bForm(
  '올려다본 어둠',
  '#a07ae0',
  ['foxOrbs', 'summon'],
  ['dontLook', 'footTrail'],
  'lampsOut',
  '올려다보아라. 볼수록 커질 것이다!'
);
BOSS.eoduk.p3 = bForm(
  '산사를 삼킨 어둠',
  '#ffcf5a',
  null,
  ['doors', 'windBell'],
  'eaveHands',
  '절도, 종소리도, 등불도 모두 내 배 속에 있다.'
);
