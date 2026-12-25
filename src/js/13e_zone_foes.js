/* ======================= v23.1 요괴 장판과 경고의 새 그림 =======================
   설계: docs/superpowers/specs/2026-12-24-zone-visuals-design.md · 칠하는 도구와 테의 약속은 13d_zone_looks.js
   규칙은 읽기만 한다. 규칙 쪽이 그림을 위해 붙여 주는 표시는 둘뿐이다:
   by = 몸으로 치는 요괴(돌진하는 길, 길달이 내려앉는 자리) · leap = 범의 덮치기(내려앉을 때 그 원 안을 때린다) */
Object.assign(ZI, {
  // 요괴 쪽: 불꽃(큰 것·작은 것) · 원한의 손 · 우박 · 엽전 · 바위 · 파리 · 마른 풀
  flame: [
    zm('...y...', '..y....', '..oy.y.', '.ooy.o.', '.oyyoo.', 'royyyor', 'rowwyor', '.roOor.'),
    zm('....y..', '...yo..', '.y.oo..', '.o.oyo.', '.ooyyo.', 'royyyor', 'roywwor', '.rOoor.'),
    zm('..y....', '..oy...', '..oo.y.', '.oyo.o.', '.oyyoo.', 'royyyor', 'rowwyor', '.roOor.')
  ],
  flam: [
    zm('..y..', '.yo..', '.oyo.', 'oyyor', 'roOr.'),
    zm('...y.', '..oy.', '.oyo.', 'royyo', '.rOor'),
    zm('.y...', '.oy..', 'oyyo.', 'oywor', '.rOr.')
  ],
  hand: zm(
    'H.h.h..',
    'h.h.h.h',
    'h.h.h.h',
    'hhhhhhh',
    '.hhhhH.',
    '.HhhhH.',
    '..hhH..',
    '..hhH..',
    '..hhH..',
    '..HhH..'
  ),
  hail: zm('.cc.', 'cwcC', 'ccCC', '.CC.'),
  hailb: zm('..cc..', '.cwwc.', 'cwccCC', 'cccCCB', '.CCCB.', '..CB..'),
  coin: [zm('.yyy.', 'yYYYy', 'yYkYy', 'yYYYO', '.YYO.'), zm('.y.', 'yYO', 'yYO', 'yYO', '.Y.')],
  rock: zm('...tt....', '.ttTTTn..', 'tTTTnTnn.', 'tTnTTTnNn', 'TTTTnnNnN', '.nTnnNNN.', '..nNNNN..'),
  fly: [zm('k.k', '.k.'), zm('.k.')],
  weed: [zm('T..T.', '.T.T.', '.nT..', '..n..'), zm('..T', 'T.n', '.n.')],
  crys: [zm('c', 'w', 'c'), zm('.c.', 'cwC', '.C.'), zm('..c..', '.cwC.', 'cwwCC', '.cCC.', '..C..')] // 남은 얼음 조각
});

/* ======================= 요괴 장판과 경고: 무엇이 위험한가 ======================= */
const Z_RED = '#ff5040',
  Z_BLUE = '#6ac8ff',
  Z_GOLD = '#ffd070',
  Z_DARK = '#1c060a', // 테 바깥의 어두운 선(밝은 땅에서도 보이게)
  Z_HOT = '#fff6d0'; // 터지기 직전의 깜빡임
/* 퇴마사에게 무슨 뜻인가: hurt 다침 · slow 느려지기만 · sign 피해 없는 표시 · mine 내 기술.
   규칙(update의 장판, resolveWarn)이 읽는 값을 그대로 읽는다. 모르는 것은 다치는 것으로 본다 */
function zDanger(o) {
  if (o.friendly) return 'mine';
  if (o.slow) return 'slow';
  return o.dmg === 0 && !o.by && !o.leap && !o.hex ? 'sign' : 'hurt'; // hex = 짚 인형이 맞으면 내가 다치는 것(v23.5)
}
/* 그리는 크기 = 맞는 크기. 몸으로 치는 것(by)은 경고 자체의 피해가 0이고 그 요괴의 몸에 닿으면 다친다 */
const zHalfW = w => (w.by ? w.by.r : w.w / 2),
  zHitR = w => (w.by ? w.by.r : w.r),
  zGone = w => w.by && w.by.dead; // 몸으로 칠 요괴가 쓰러졌다

/* 만드는 곳이 많아 하나하나 고치지 않고, 이미 정해진 이름표와 색에서 재질을 읽는다 */
const Z_EKIND = {fire: 'ember', miasma: 'plague'},
  Z_ECOL = {
    '#7a3aa0': 'poison',
    '#7fa040': 'plague',
    '#8a9a3a': 'wither',
    '#7fe07f': 'poison',
    '#ffe060': 'spark',
    '#3a7aa0': 'water'
  },
  // 성난 엘리트의 경고는 색이 모두 같아 이름으로 가른다
  Z_WOWN = {
    gaekgwi: 'hand',
    beomnam: 'claw',
    gomnaru: 'crack',
    yeogwi: 'poison',
    hwama: 'ember',
    hyo: 'rock',
    bi: 'wither',
    go: 'coil'
  },
  Z_WCOL = {
    '#ffd040': 'gold',
    '#bfe0ff': 'hail',
    '#3a8aff': 'water',
    '#5aa0d0': 'water',
    '#7fe07f': 'poison',
    '#b0905a': 'rock',
    '#e0b048': 'coil',
    '#9a7cff': 'smoke'
  };
/* 표에 없는 색은 빛깔로 고른다 */
const Z_HUE = {};
function zHueMat(col) {
  if (Z_HUE[col]) return Z_HUE[col];
  const [r, g, bl] = pxHex(col),
    mx = Math.max(r, g, bl),
    d = mx - Math.min(r, g, bl);
  let h = 0;
  if (d) h = 60 * (mx === r ? ((g - bl) / d + 6) % 6 : mx === g ? (bl - r) / d + 2 : (r - g) / d + 4);
  const m =
    d < mx * 0.2
      ? 'smoke'
      : h >= 335 || h < 10
        ? 'blood'
        : h < 44
          ? 'ember'
          : h < 68
            ? 'spark'
            : h < 170
              ? 'poison'
              : h < 245
                ? 'water'
                : 'smoke';
  return (Z_HUE[col] = m);
}
const ezoneMat = z => Z_EKIND[z.kind] || Z_ECOL[z.col] || zHueMat(zHex(z.col, '#7a3aa0'));
function warnMat(w) {
  if (w.leap) return 'claw';
  if (zDanger(w) === 'sign') return 'mark';
  if (Z_WOWN[w.own]) return Z_WOWN[w.own];
  if (w.fx === 'bolt') return 'spark';
  if (Z_WCOL[w.col]) return Z_WCOL[w.col];
  const m = zHueMat(zHex(w.col, '#ff3a2a'));
  return m === 'blood' ? 'crack' : m;
}
const wLineMat = w => (w.col === '#ffe060' ? 'spark' : w.col === '#b070ff' ? 'shade' : w.dmg ? 'blade' : 'dash');

/* ---------- 요괴 장판의 바닥 ---------- 장판 자기 색으로 칠한다 */
/* 위쪽 가의 그늘: 움푹 팬 자리처럼 */
const zPit = (d, v, r) => v < 0 && (1 - d) * r < 2.6 - v * 2;
Object.assign(ZM, {
  e_poison: {
    k: 0.08,
    px: (q, c) => (u, v, d, a, x, y) => {
      if (d > 1) return null;
      if (zPit(d, v, q.r)) return [c[0], 0.85];
      const n = zNz(u * 2.4 + 9, v * 2.4 + 9, q.sd),
        w = Math.sin((u * 1.4 + v * 2) * 4 + n * 7 + q.sd) + (zB4(x, y) - 0.5) * 0.5;
      return [w > 0.55 ? c[2] : w < -0.8 ? c[0] : c[1], 0.8];
    }
  },
  e_plague: {
    // 역병: 곪은 자국이 돋은 땅
    k: 0.12,
    px(q, c) {
      const S = [];
      for (let i = 0; i < Math.max(4, q.r / 2.6); i++)
        S.push([...zSpot(q, i, 101, 0.8), 1.6 + hash(i, q.sd + 9) * 1.8]);
      return (u, v, d, a, x, y) => {
        if (d > 1) return null;
        let m = 9;
        for (const [sx, sy, s] of S) m = Math.min(m, Math.hypot(u * q.r - sx, v * q.r - sy) / s);
        if (m < 0.45) return ['#6a1c18', 0.95];
        if (m < 0.8) return ['#c85a3a', 0.92];
        if (m < 1.15) return [c[3], 0.9];
        return [zStain(x, y, q.sd, c), 0.78];
      };
    }
  },
  e_ember: {
    k: 0.14,
    px: q => (u, v, d, a, x, y) => {
      if (d > 1) return null;
      const h = (zNz(x / 3.2, y / 3.2, q.sd) + (zB4(x, y) - 0.5) * 0.25) * (1.15 - d * 0.7);
      return [h > 0.66 ? '#ffb84a' : h > 0.5 ? '#e0581c' : h > 0.34 ? '#7a2410' : '#1e0a08', 0.86];
    }
  },
  e_spark: {
    k: 0.14,
    px: q => (u, v, d, a, x, y) => {
      if (d > 1) return null;
      const n = zNz(x / 3, y / 3, q.sd);
      return [n > 0.7 ? '#8a7420' : n > 0.45 ? '#3a3114' : '#14100c', 0.8];
    }
  },
  e_wither: {
    // 말라 갈라진 풀밭: 가장 가까운 두 자리까지의 거리가 비슷한 곳이 금
    k: 0.1,
    px(q, c) {
      const S = [];
      for (let i = 0; i < 9; i++) S.push(zSpot(q, i, 111, 0.95));
      return (u, v, d, a, x, y) => {
        if (d > 1) return null;
        let m1 = 99,
          m2 = 99;
        for (const [sx, sy] of S) {
          const s = Math.hypot(u * q.r - sx, v * q.r - sy);
          if (s < m1) {
            m2 = m1;
            m1 = s;
          } else if (s < m2) m2 = s;
        }
        if (m2 - m1 < 0.9) return ['#17140a', 0.92];
        return [zNz(x / 4, y / 4, q.sd) > 0.55 ? c[2] : c[1], 0.84];
      };
    },
    bake(c, q) {
      const L = [];
      for (let i = 0; i < Math.max(3, q.r / 3); i++) L.push([ZI.weed[i % 2], ...zSpot(q, i, 121, 0.75)]);
      return zStamp(c, L);
    }
  },
  e_water: {
    k: 0.08,
    px: (q, c) => (u, v, d, a, x, y) => {
      if (d > 1) return null;
      if (zPit(d, v, q.r)) return [c[0], 0.85];
      const s = Math.sin(y * 1.1 + Math.sin(x * 0.45 + q.sd) * 1.4 + q.sd);
      if (s > 0.82) return [zNz(x / 4, y / 2, q.sd) > 0.45 ? c[4] : c[2], 0.85];
      return [s > 0.2 ? c[2] : c[1], 0.76];
    }
  },
  e_smoke: {
    k: 0.16,
    px: (q, c) => (u, v, d, a, x, y) => {
      const n = zNz(x / 6, y / 5, q.sd);
      if (d > 1 || 1.05 - d + (n - 0.5) * 0.4 < zB4(x, y) * 0.35) return null;
      return [n > 0.6 ? c[2] : n < 0.3 ? c[0] : c[1], 0.6];
    }
  },
  e_blood: {k: 0.1, a: 0.8}
});
/* 지직거리는 번개 줄기. off = 쉬는 비율 */
function zZig(z, q, n, off) {
  b.globalAlpha = 0.95 * q.f;
  for (let i = 0; i < n; i++) {
    const tk = Math.floor(G.time * 10 + i * 0.37),
      s = q.sd + tk * 7 + i * 13;
    if (hash(tk, i + q.sd) < off) continue;
    let a = hash(i, s) * TAU,
      x = -Math.cos(a) * q.r * 0.4,
      y = -Math.sin(a) * q.r * 0.4;
    b.fillStyle = i % 2 ? '#ffffff' : '#fff27a';
    b.beginPath();
    for (let k = 0; k < 4; k++) {
      a += (hash(k, s + 3) - 0.5) * 2;
      const nx = x + Math.cos(a) * q.r * 0.26,
        ny = y + Math.sin(a) * q.r * 0.26;
      if (nx * nx + ny * ny > 0.8 * q.r * q.r) break;
      zPxl(z.x + x, z.y + y, z.x + nx, z.y + ny);
      x = nx;
      y = ny;
    }
    b.fill();
  }
}
/* 요괴 장판에서 움직이는 것. q는 내 장판과 같다 */
const ZE = {
  poison(z, q) {
    if (q.r > 10) zWave(z, q, q.c[4], 2, 0.5);
    zBoil(z, q, zN(Math.max(2, q.r / 5), q), q.c[4]);
    if (q.r > 16)
      for (let i = 0; i < 3; i++) {
        const v = G.time * 0.35 + i / 3,
          t = v % 1,
          [x, y] = zIn(z, q, i + Math.floor(v) * 9, q.sd + 41, 0.6);
        b.globalAlpha = Math.sin(t * Math.PI) * 0.55 * q.f;
        zSpr(zPuff(4 + (i % 2), q.c[1], q.c[2], q.c[3]), x + Math.sin(t * 5 + i) * 2, y - t * 12);
      }
  },
  plague(z, q) {
    zBoil(z, q, zN(Math.max(1, q.r / 9), q), q.c[4]);
    b.globalAlpha = q.f;
    for (let i = 0; i < zN(Math.max(2, q.r / 6), q); i++) {
      // 꾀는 파리
      const a = G.time * (2 + (i % 3)) + i * 2.1;
      zSpr(
        ZI.fly[Math.floor(G.time * 16 + i) % 2],
        z.x + Math.cos(a) * q.r * 0.5 + Math.sin(G.time * 5 + i * 3) * 3,
        z.y - 5 + Math.sin(a * 1.3) * q.r * 0.45 + Math.cos(G.time * 7 + i) * 2
      );
    }
  },
  ember(z, q) {
    const fr = Math.floor(G.time * 9),
      n = q.r > 20 ? 4 : q.r > 11 ? 3 : 1,
      d = n === 1 ? 0 : 0.46 * q.r;
    b.globalAlpha = q.f;
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + q.sd;
      zStd((q.r > 11 ? ZI.flame : ZI.flam)[(fr + i + q.sd) % 3], z.x + Math.cos(a) * d, z.y + Math.sin(a) * d + 3);
    }
  },
  spark(z, q) {
    zZig(z, q, q.r > 14 ? 3 : 2, 0.35);
  },
  wither(z, q) {
    b.fillStyle = '#c8c070';
    for (let i = 0; i < 2; i++) {
      const v = G.time * 0.6 + i / 2,
        t = v % 1,
        [x, y] = zIn(z, q, i + Math.floor(v) * 3, q.sd + 41, 0.6);
      b.globalAlpha = (1 - t) * 0.9 * q.f;
      b.fillRect(R(x + Math.sin(t * 6) * 2), R(y - t * 8), 1, 1);
    }
  },
  water(z, q) {
    zWave(z, q, '#d8f4ff', 2, 0.55);
  },
  smoke(z, q) {
    const p = zPuff(Math.max(3, Math.round(z.r * 0.24)), q.c[1], q.c[2], q.c[3]);
    b.globalAlpha = 0.6 * q.f;
    for (let i = 0; i < zN(4, q); i++) {
      const a = G.time * 0.4 + (i / 4) * TAU + q.sd;
      zSpr(p, z.x + Math.cos(a) * q.r * 0.45, z.y + Math.sin(a) * q.r * 0.45 - 2);
    }
  },
  blood(z, q) {
    zWave(z, q, q.c[3], 2, 0.35);
  }
};
/* rims = 테도 함께 그리는가. 밤에는 테만 따로 어둠 위에 그린다(drawEZoneRims) */
function drawEZones(L = G.ezones, rims = true) {
  if (!L.length) return;
  const n = L.length > 8 ? 0.5 : 1,
    Q = L.map(z => {
      const mat = ezoneMat(z),
        col = zHex(z.col, '#7a3aa0'),
        age = zAge(z),
        g = zEase(Math.min(1, age / 0.2));
      return {z, mat, col, g, r: z.r * g, f: zFade(z), age, sd: zSeed(z), n, c: zRamp(col)};
    });
  for (const q of Q) {
    if (q.z.bare) continue; // v23.7 바닥 없이 테만(제 물건이 서 있는 것)
    b.globalAlpha = q.f;
    const top = q.z.R || q.z.r; // v23.7 번지는 늪은 가장 클 때의 그림 한 장을 늘였다 줄인다
    zPut(zFloor('e_' + q.mat, q.col, zR({r: top}), q.sd), q.z.x, q.z.y, (q.g * q.z.r) / top);
  }
  if (!LOW) for (const q of Q) if (!q.z.bare) ZE[q.mat](q.z, q);
  if (rims) drawEZoneRims(L);
  for (const q of Q) if (q.z.r >= 22) emblem('boss', q.z.x, q.z.y - q.z.r, q.f * 0.8);
  b.globalAlpha = 1; // 꼭 되돌린다(다음에 퇴마사와 요괴를 그린다)
}
/* 다치는 것끼리, 느려지는 것끼리만 테를 합친다. 다치는 것의 테가 위에 온다 */
function drawEZoneRims(L = G.ezones) {
  for (const [slow, col] of [
    [true, Z_BLUE],
    [false, Z_RED]
  ])
    zRims(
      L.filter(z => (zDanger(z) === 'slow') === slow),
      {same: () => true, al: zFade, out: Z_DARK, col: () => col}
    );
}

/* ======================= 경고 =======================
   붉은 테 = 진짜 맞는 범위. 가운데에서 커지는 밝은 속이 테에 닿으면 터지고, 60%부터 테가 깜빡인다.
   pass: 0 = 한 번에(어둠이 없을 때) · 1 = 바닥만(퇴마사와 요괴 밑) · 2 = 선만(어둠 위). 밤에 경고 바닥이 퇴마사를 덮지 않게 나눈다 */
function drawWarn(w, pass = 0) {
  if (zGone(w)) return;
  const k = clamp(1 - w.t / w.max, 0, 1),
    hot = k > 0.6 && Math.floor(G.time * 16) % 2,
    what = zDanger(w);
  if (w.rib)
    drawRibbon(w, pass); // v23.7 굽은 띠
  else if (w.thin)
    drawThin(w, k, pass); // v23.6 다치지 않는 길
  else if (w.kind === 'line') drawWarnLine(w, k, hot, pass);
  else if (w.kind === 'arc') drawWarnArc(w, k, hot, pass);
  else if (what === 'mine') {
    if (pass !== 1) fxLayer(() => drawFall(w, k)); // 「내 기술 효과 진하기」
  } else if (what === 'sign') {
    if (pass !== 1) drawSign(w);
  } else {
    const col = zHex(w.col, '#ff3a2a'),
      q = {
        mat: warnMat(w),
        col,
        c: zRamp(col),
        k,
        r: zHitR(w),
        f: 1,
        sd: zSeed(w),
        n: G.warns.length > 10 ? 0.5 : 1
      };
    q.art = !LOW && q.r >= 9;
    if (pass < 2) zWarnUnder(w, q, pass);
    if (pass !== 1) zWarnOver(w, q, pass, hot);
  }
  b.globalAlpha = 1; // 꼭 되돌린다: 바닥 다음에 퇴마사와 요괴를 그린다
}
/* 그릴 경고 모두. 범이 얼어서 덮치기가 늦어지면 표시 시간은 끝났어도 내려앉을 때까지 이어서 그린다 */
function zWarns() {
  const late = [];
  for (const e of G.enemies)
    if (e.eact && !e.dead && e.w && e.w.leap && e.w.t <= 0) late.push({...e.w, t: e.w.max * 0.03});
  return late.length ? G.warns.concat(late) : G.warns;
}
/* 발밑의 것: 옅은 바닥, 재질의 그림, 커지는 속 */
function zWarnUnder(w, q, night) {
  b.globalAlpha = 1;
  zPut(zWarnFloor(Math.round(q.r), q.col, night), w.x, w.y);
  if (q.art && WF[q.mat]) WF[q.mat](w, q);
  if (q.k < 0.02) return;
  b.globalAlpha = night ? 0.6 : 0.42;
  b.fillStyle = dith(q.col, true);
  b.beginPath();
  b.ellipse(w.x, w.y, q.r * q.k, q.r * q.k, 0, 0, TAU);
  b.fill();
}
/* 선으로 된 것: 커지는 속의 가, 솟거나 떨어지는 것, 붉은 테, 조여드는 화살표, 느낌표 */
const Z_LINE_ART = {crack: 1, rock: 1, hail: 1, spark: 1}; // 금·성에·번개처럼 선으로만 된 그림은 밤에 어둠 위에도 그린다
function zWarnOver(w, q, night, hot) {
  const r = Math.round(q.r),
    rr = Math.round(r * q.k);
  if (night && q.art && Z_LINE_ART[q.mat]) WF[q.mat](w, q);
  if (rr > 1) {
    const P = zRingPts(rr),
      X = R(w.x),
      Y = R(w.y);
    b.globalAlpha = 0.95;
    b.fillStyle = q.c[4];
    b.beginPath();
    for (let i = 0; i < P.length; i += 2) b.rect(X + P[i], Y + P[i + 1], 1, 1);
    b.fill();
  }
  if (q.art && WT[q.mat] && !w.thing) WT[q.mat](w, q); // thing: 제 물건이 따로 떨어지는 경고(v23.2 막 보스)
  if (w.num) drawHoleNum(w, q.k); // v23.5 체 구멍이 터지는 차례(절약 모드에서도)
  b.globalAlpha = 1;
  zPut(zRing(r, hot ? Z_HOT : Z_RED, {out: Z_DARK}), w.x, w.y);
  if (r >= 9)
    for (let i = 0; i < 4; i += q.n < 1 ? 2 : 1) {
      const a = (i + 0.5) * (Math.PI / 2),
        d = r + 2 + (1 - q.k) * 4;
      chev(w.x + Math.cos(a) * d, w.y + Math.sin(a) * d, a + Math.PI, hot ? Z_HOT : '#ffb0a0');
    }
  if (r >= 22 && !w.quiet) emblem('boss', w.x, w.y - r - 1, 0.95); // 상문살은 src가 요괴를 쓰러뜨린 내 무기라 src를 쓰지 않는다
}
/* 경고의 옅은 바닥과 점무늬 한 장 */
function zWarnFloor(r, col, night) {
  const lo = night ? 0.3 : 0.16,
    hi = night ? 0.58 : 0.4;
  return zMemo(`W|${r}|${col}|${lo}`, () =>
    zPaint(r, 0, 0, (u, v, d, a, x, y, D) => (D > 1 ? null : [col, y & 1 || ((x + 1 + (y & 2)) & 3) > 1 ? lo : hi]))
  );
}
/* 피해 없는 표시: 주황 점선 안으로 기운이 모여든다 */
function drawSign(w) {
  const col = zHex(w.col, '#ff8a3a');
  b.globalAlpha = 0.1;
  b.fillStyle = col;
  b.beginPath();
  b.ellipse(w.x, w.y, w.r, w.r, 0, 0, TAU);
  b.fill();
  b.globalAlpha = 0.95;
  pxRing(w.x, w.y, w.r, w.r, col, -G.time * 10, 7, 4);
  if (!LOW)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.2,
        t = (G.time * 1.7 + hash(i, 3)) % 1,
        d = w.r * (0.95 - 0.7 * t),
        e = d + 3 + w.r * 0.06;
      b.globalAlpha = Math.sin(t * Math.PI);
      b.fillStyle = '#ffd8a0';
      b.beginPath();
      zPxl(w.x + Math.cos(a) * d, w.y + Math.sin(a) * d, w.x + Math.cos(a) * e, w.y + Math.sin(a) * e);
      b.fill();
    }
  b.globalAlpha = 1;
}
/* 금이 뻗는 길: 마디 셋이 진행도만큼 드러난다 */
function zCracks(x0, y0, r, sd, k, n, col, al, t = b) {
  t.globalAlpha = al;
  t.fillStyle = col;
  t.beginPath();
  for (let i = 0; i < n; i++) {
    let a = (i / n) * TAU + hash(i, sd) * 0.9,
      x = x0,
      y = y0;
    for (let s = 0; s < 3 && k * 3 > s; s++) {
      const m = Math.min(1, k * 3 - s) * r * 0.31;
      a += (hash(i * 7 + s, sd + 2) - 0.5) * 1.1;
      const nx = x + Math.cos(a) * m,
        ny = y + Math.sin(a) * m;
      zPxl(x, y, nx, ny, t);
      if (s === 1 && k * 3 >= 2) zPxl(nx, ny, nx + Math.cos(a + 0.9) * r * 0.13, ny + Math.sin(a + 0.9) * r * 0.13, t); // 잔가지
      x = nx;
      y = ny;
    }
  }
  t.fill();
}
const zCrackN = r => clamp(Math.round(r / 5), 5, 9);
function zShadow(x, y, s) {
  b.globalAlpha = 0.45;
  b.fillStyle = '#000000';
  b.beginPath();
  b.ellipse(x, y, s, s * 0.55, 0, 0, TAU);
  b.fill();
  b.globalAlpha = 1;
}
/* 하늘에서 떨어지는 것의 높이(1 → 0). 진행도 at부터 떨어지고, 그 앞이면 -1 */
function zDrop(q, at) {
  const t = (q.k - at) / (1 - at);
  return t <= 0 ? -1 : (1 - t) * (1 - t * 0.35);
}
/* 둥근 경고의 바닥 그림 WF[재질](w, q). q.k = 진행도 */
const WF = {
  crack(w, q) {
    const n = zCrackN(q.r),
      k = Math.min(1, q.k * 1.15);
    zCracks(w.x, w.y + 1, q.r, q.sd, k, n, '#160406', 0.95);
    zCracks(w.x, w.y, q.r, q.sd, k, n, q.k > 0.6 ? '#fff0b0' : q.c[4], 0.55 + 0.45 * q.k);
  },
  rock(w, q) {
    WF.crack(w, q);
  },
  gold(w, q) {
    b.globalAlpha = 1;
    for (let i = 0; i < zN(5, q); i++) if (hash(i, q.sd + 3) < q.k) zSpr(ZI.spark, ...zIn(w, q, i, q.sd + 31, 0.7));
  },
  hail(w, q) {
    // 가에서 안으로 끼는 성에
    const m = Math.max(8, Math.round(q.r * 1.1));
    b.globalAlpha = 0.9;
    b.fillStyle = '#eefaff';
    b.beginPath();
    for (let i = 0; i < m; i++) {
      const a = (i / m) * TAU + hash(i, q.sd) * 0.3,
        n = 1 + Math.round(hash(i, q.sd + 2) * q.r * 0.34 * q.k);
      for (let s = 0; s < n; s++)
        b.rect(R(w.x + Math.cos(a) * (q.r - 2 - s)), R(w.y + Math.sin(a) * (q.r - 2 - s)), 1, 1);
    }
    b.fill();
  },
  spark(w, q) {
    zZig(w, q, zN(4, q), 0.7 - q.k * 0.7);
  },
  water(w, q) {
    zWave(w, q, '#e8faff', 3, 1);
    zBoil(w, q, zN(2 + q.k * 6, q), '#d8f4ff');
  },
  poison(w, q) {
    zBoil(w, q, zN(3 + q.k * q.r * 0.4, q), q.c[4]);
  },
  coil(w, q) {
    // 고: 용의 몸이 감아 도는 자국
    const n = Math.round(q.r * 3.4);
    b.globalAlpha = 0.9;
    for (let i = 0; i < n * Math.min(1, q.k * 1.2); i++) {
      const t = i / n,
        a = t * TAU * 1.9 + q.sd,
        d = (0.9 - t * 0.75) * q.r;
      b.fillStyle = i % 5 < 2 ? '#3a1c08' : i % 5 < 4 ? '#c8842c' : '#ffe08a';
      b.fillRect(R(w.x + Math.cos(a) * d), R(w.y + Math.sin(a) * d), 2, 2);
    }
  },
  smoke(w, q) {
    // 가운데로 감겨 드는 연기
    const n = zN(7, q),
      p = zPuff(Math.max(3, Math.round(q.r * 0.17)), q.c[1], q.c[2], q.c[4]),
      d = (0.16 + (1 - q.k) * 0.66) * q.r;
    b.globalAlpha = 0.8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + G.time * 1.2 + w.max * q.k * q.k + q.sd;
      zSpr(p, w.x + Math.cos(a) * d, w.y + Math.sin(a) * d);
    }
  },
  ember(w, q) {
    // 가운데로 모이는 불씨
    const n = zN(Math.min(14, q.r / 2), q);
    b.globalAlpha = 0.95;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + hash(i, q.sd) * 0.8 + G.time * 0.6,
        d = ((1 - q.k) * (0.6 + hash(i, q.sd + 3) * 0.35) + 0.1) * q.r;
      zStd(ZI.flam[(Math.floor(G.time * 9) + i) % 3], w.x + Math.cos(a) * d, w.y + Math.sin(a) * d + 2);
    }
  },
  wither(w, q) {
    zCracks(w.x, w.y, q.r, q.sd, q.k, 9, '#1a1408', 0.9);
    b.globalAlpha = 1;
    for (let i = 0; i < zN(q.r / 3, q); i++)
      if (hash(i, q.sd) < q.k * 1.3) zStd(ZI.weed[i % 2], ...zIn(w, q, i, q.sd + 31, 0.85));
  }
};
/* 둥근 경고에서 땅 위로 솟거나 하늘에서 떨어지는 것 WT[재질](w, q) */
const WT = {
  gold(w, q) {
    const h = zDrop(q, 0.3);
    if (h < 0) return;
    zShadow(w.x, w.y, 2 + q.k * 3);
    zSpr(ZI.coin[Math.floor(G.time * 12) % 4 === 3 ? 1 : 0], w.x, w.y - h * 80 - 2);
  },
  hail(w, q) {
    const h = zDrop(q, 0.35);
    if (h < 0) return;
    zShadow(w.x, w.y, 1 + q.k * 3);
    zSpr(q.r > 11.5 ? ZI.hailb : ZI.hail, w.x + h * 8, w.y - h * 84 - 2);
  },
  rock(w, q) {
    const h = zDrop(q, 0.25);
    if (h < 0) return;
    zShadow(w.x, w.y, 3 + q.k * 5);
    zSpr(ZI.rock, w.x, w.y - h * 90 - 3);
  },
  water(w, q) {
    // 솟기 직전의 물기둥
    if (q.k < 0.55) return;
    const h = Math.round(((q.k - 0.55) / 0.45) * q.r * 0.8);
    b.globalAlpha = 0.9;
    for (let i = -2; i <= 2; i++) {
      const hh = Math.max(1, h - Math.abs(i) * 3 + R(Math.sin(G.time * 22 + i * 2) * 2));
      b.fillStyle = i === 0 ? '#f4fcff' : Math.abs(i) === 1 ? '#a8dcff' : '#4a9ae8';
      b.fillRect(R(w.x + i * 2 - 1), R(w.y - hh), 2, hh);
    }
  },
  spark(w, q) {
    // 하늘에서 내려오는 실금
    const tk = Math.floor(G.time * 14);
    if (q.k < 0.5 || Math.floor(G.time * 18) % 3 === 0) return;
    b.globalAlpha = Math.min(1, (q.k - 0.5) * 1.6);
    b.fillStyle = '#ffffff';
    b.beginPath();
    let x = w.x + (hash(q.sd, tk) - 0.5) * 10,
      y = w.y - 60;
    for (let i = 0; i < 6; i++) {
      const nx = i === 5 ? w.x : w.x + (hash(i, tk + q.sd) - 0.5) * 10;
      zPxl(x, y, nx, y + 10);
      x = nx;
      y += 10;
    }
    b.fill();
  },
  hand(w, q) {
    // 땅에서 솟는 원한의 손
    const n = Math.max(4, Math.round(q.r / 5)),
      L = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + 0.5 + q.sd,
        d = (i % 2 ? 0.68 : 0.36) * q.r;
      L.push([w.x + Math.cos(a) * d, w.y + Math.sin(a) * d + 4, i]);
    }
    L.sort((p, o) => p[1] - o[1]);
    for (const [x, y, i] of L) {
      const h = Math.round(clamp((q.k * 1.35 - hash(i, q.sd) * 0.35) * 10, 0, 10)),
        sway = q.k > 0.5 ? Math.round(Math.sin(G.time * 6 + i * 2)) : 0;
      if (h < 1) continue;
      b.globalAlpha = 0.6;
      b.fillStyle = '#100810';
      b.fillRect(R(x - 4), R(y), 8, 1);
      b.globalAlpha = 1;
      b.drawImage(ZI.hand, 0, 0, 7, h, R(x - 3) + sway, R(y - h), 7, h);
    }
  },
  claw(w, q) {
    zClaws(w, q.r, q.k, q.k > 0.6 ? '#fff0c0' : '#ff8a6a', 1);
  }
};
/* 발톱 자국 세 줄이 차례로 그어진다 */
function zClaws({x, y}, r, k, col, al, t = b) {
  t.globalAlpha = al;
  for (let i = 0; i < 3; i++) {
    const m = clamp(k * 1.5 - i * 0.18, 0, 1),
      L = r * (i === 1 ? 1.5 : 1.2),
      x0 = x + (i - 1) * r * 0.42 + L * 0.32,
      y0 = y - L * 0.42;
    for (const dx of [-1, 1, 0]) {
      t.fillStyle = dx ? '#1c0406' : col;
      t.beginPath();
      for (let s = 0; s < Math.round(L * m); s++) {
        const wd = Math.sin(Math.min(1, (s / L) * 1.05) * Math.PI) * 1.6; // 가운데가 굵다
        if (dx && wd < 0.5) continue;
        t.rect(R(x0 - s * 0.64 + dx), R(y0 + s * 0.84), wd > 1.1 && !dx ? 2 : 1, 1);
      }
      t.fill();
    }
  }
}

/* ---------- 줄 모양 경고 ---------- */
function drawWarnLine(w, k, hot, pass) {
  const h = zHalfW(w),
    L = w.len,
    col = zHex(w.col, '#ff3a2a'),
    mat = wLineMat(w),
    q = {h, L, k, tip: L * k, sd: zSeed(w), n: clamp(Math.round(L / 14), 4, 22), c: zRamp(col)};
  b.save();
  b.translate(w.x, w.y);
  b.rotate(w.a);
  if (pass < 2) {
    b.fillStyle = col;
    b.globalAlpha = 0.2;
    b.fillRect(0, -h, L, h * 2);
    b.globalAlpha = 0.34;
    b.fillRect(0, -h, R(q.tip), h * 2);
  }
  // 어둠이 번지는 줄은 바닥에, 나머지는 선이라 어둠 위에
  if (!LOW && pass !== (mat === 'shade' ? 2 : 1)) WL[mat](q);
  if (pass !== 1) {
    b.globalAlpha = 1;
    b.fillStyle = Z_DARK;
    b.fillRect(0, R(-h) - 1, L, 1);
    b.fillRect(0, R(h), L, 1);
    b.fillStyle = hot ? Z_HOT : Z_RED;
    b.fillRect(0, R(-h), L, 1);
    b.fillRect(0, R(h) - 1, L, 1);
  }
  b.restore();
  b.globalAlpha = 1;
  if (pass === 1) return;
  if (mat !== 'shade')
    for (let d = (G.time * 60) % 24; d < L; d += 24) chev(w.x + Math.cos(w.a) * d, w.y + Math.sin(w.a) * d, w.a, Z_HOT);
  if (w.src === 'boss' && !w.quiet) emblem('boss', w.x + Math.cos(w.a) * 14, w.y + Math.sin(w.a) * 14 - h - 6, 0.9);
}
/* 줄의 그림 WL[재질](q). 줄을 따라 x가 0 → L인 자리에서 부른다. q.tip = 지금까지 찬 길이 */
const WL = {
  dash({h, L, tip, sd, n, c}) {
    // 달려올 쪽으로 흐르는 긁힌 자국과 가장자리의 흙먼지
    b.globalAlpha = 0.85;
    for (let i = 0; i < n * 1.6; i++) {
      const x = (i * (L / n) * 0.62 + G.time * 60 + hash(i, sd) * 9) % L,
        y = R((hash(i, sd + 1) - 0.5) * (h * 2 - 5)),
        m = Math.min(5 + hash(i, sd + 2) * 7, L - x);
      b.fillStyle = '#240808';
      b.fillRect(R(x), y + 1, m, 1);
      b.fillStyle = x < tip ? '#fff0c0' : c[4];
      b.fillRect(R(x), y, m, 1);
    }
    b.fillStyle = '#e8c8a0';
    for (let i = 0; i < n; i++) {
      const t = (G.time * 1.6 + hash(i, sd + 2)) % 1,
        s = t < 0.5 ? 2 : 1;
      b.globalAlpha = (1 - t) * 0.9;
      b.fillRect(R(hash(i, sd + 3) * (L - 4)), R((i % 2 ? 1 : -1) * (h - 1 - t * 4)), s, s);
    }
  },
  spark({h, L, k, sd}) {
    b.globalAlpha = 0.95;
    for (let j = 0; j < 2; j++) {
      const tk = Math.floor(G.time * 12 + j * 0.5);
      b.fillStyle = j ? '#ffffff' : '#fff27a';
      b.beginPath();
      for (let x = 0, y = 0; x < L - 8; x += 7) {
        const ny = (hash(x, tk + j * 9 + sd) - 0.5) * (h * 2 - 5);
        if (hash(x + 3, tk + sd) < 0.35 + k * 0.6) zPxl(x, y, x + 7, ny);
        y = ny;
      }
      b.fill();
    }
  },
  blade({h, L, tip, sd, n}) {
    // 달아오른 불칼이 밀려온다
    b.globalAlpha = 0.9;
    b.fillStyle = '#fff0b0';
    b.fillRect(0, -1, R(tip), 2);
    b.fillStyle = '#ff9a3a';
    b.fillRect(0, -2, R(tip * 0.96), 1);
    b.fillRect(0, 1, R(tip * 0.96), 1);
    for (let i = 0; i < n * 1.5; i++) {
      const t = (G.time * 2 + hash(i, sd + 1)) % 1;
      b.globalAlpha = 1 - t;
      b.fillStyle = t < 0.4 ? '#ffe08a' : '#ff6a2a';
      b.fillRect(R((hash(i, sd) * L + G.time * 30) % L), R((i % 2 ? 1 : -1) * (1 + t * (h - 2))), 2, 2);
    }
  },
  shade({h, L, tip, sd}) {
    // 먹이 번지듯 어둠이 줄을 따라 밀려온다
    for (let x = 0; x < L; x += 2) {
      const on = x < tip,
        e = zNz(x / 9 - G.time * 1.6, sd, 3),
        hh = on ? (h - 1.5) * (0.55 + e * 0.45) : (h - 2) * e * 0.35;
      b.globalAlpha = on ? 0.92 : 0.5;
      b.fillStyle = '#0c0614';
      b.fillRect(x, R(-hh), 2, Math.max(1, R(hh * 2)));
      if (on && (x >> 1) % 3 === 0) {
        b.fillStyle = '#c89aff';
        b.fillRect(x, R(-hh), 2, 1);
        b.fillRect(x, R(hh), 2, 1);
      }
    }
    b.globalAlpha = 1;
    for (let i = 0; i < Math.round(L / 34); i++) {
      // 줄 위로 도는 넋불
      const x = R((i * 34 + G.time * 26) % L),
        y = R(Math.sin(G.time * 5 + i * 1.7) * (h - 2));
      b.fillStyle = '#e0c8ff';
      b.fillRect(x, y, 2, 2);
      b.fillStyle = '#8a5ad0';
      b.fillRect(x - 3, y, 3, 1);
    }
  }
};

/* ======================= 내 기술: 하늘에서 떨어지는 것 =======================
   떨어지는 물건이 곧 이름표라 아이콘을 붙이지 않는다. 큰 물건은 도형으로 칠한다(붓: PX) */
function zPx(w, h, line, draw) {
  const g = new PX(w, h);
  draw(g);
  const m = g.m.slice(); // 둘레에 line 색 테를 두른다
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const k = y * w + x;
      if (!g.m[k] && ((x && g.m[k - 1]) || (x < w - 1 && g.m[k + 1]) || (y && g.m[k - w]) || (y < h - 1 && g.m[k + w])))
        m[k] = line;
    }
  return pxCanvas(m, w, h);
}
const zStar = (w, y, o) =>
  mk(
    [
      '......k......',
      '.....kyk.....',
      '.....kyk.....',
      '....kywyk....',
      'kkkkkywykkkkk',
      'kyyyywwwyyyok',
      '.kyywwwwwyok.',
      '..kyywwwyok..',
      '..kyywwwyok..',
      '.kyyywwyyook.',
      '.kyyokkkyyok.',
      'kyokk...kkyok',
      'kkk.......kkk'
    ],
    {k: '#1c1208', w, y, o}
  );
// prettier-ignore
Object.assign(ZI, {
  star: zStar('#fffbe8', '#ffd24a', '#e09a2a'),
  bstar: zStar('#ffffff', '#8fd3ff', '#4a8ad0'),
  // 금덩이
  ingot: zPx(17, 11, '#2a1604', g => g.p([[3, 3], [6, 1.4], [12, 1.4], [15, 3], [14, 6], [4, 6]], '#ffe27a').p([[1.4, 5], [4, 5], [14, 5], [15.6, 5], [14.6, 9.6], [2.6, 9.6]], '#f0b030').p([[2, 8], [15, 8], [14.6, 9.7], [2.6, 9.7]], '#b8741a').l(5, 2, 9, 2, '#fffbe0').l(3, 6, 6, 6, '#fff0a8')),
  // 불깃
  bfeather: zPx(9, 17, '#3a0c04', g => g.p([[4.5, 1], [7.4, 5], [7.8, 10], [5.4, 13], [3.6, 13], [1.2, 10], [1.6, 5]], '#ff7a2a').p([[4.5, 3], [6.2, 6], [6.2, 9], [4.5, 11.6], [2.8, 9], [2.8, 6]], '#ffc040').l(4, 2, 4, 15, '#fff0b0').d(2, 7, '#c83a14').d(6, 8, '#c83a14').d(2, 10, '#c83a14').d(6, 11, '#c83a14')),
  // 무쇠 추
  weight: zPx(15, 18, '#0c0a12', g => g.o(7, 4, 2.6, 2.6, '#8a92a4').r(6, 6, 3, 2, '#6a7286').p([[4, 8], [11, 8], [13.6, 16.4], [1.4, 16.4]], '#565e72').p([[4.4, 8.4], [7, 8.4], [5.6, 15.6], [2.4, 15.6]], '#9aa4b8').l(5, 9, 4, 13, '#dfe6f2').r(2, 15, 11, 1, '#363c4c')),
  // 거중기의 줄에 매단 큰 돌
  stone: zPx(21, 16, '#14121a', g => g.p([[3, 5], [7, 3], [18, 3], [19.4, 6], [19, 13], [15, 14.6], [2, 14.6], [1.4, 8]], '#8a8696').p([[3, 5], [7, 3], [18, 3], [15, 6], [3, 7]], '#c4c0cc').p([[15, 6], [19, 4], [19, 13], [15, 14.6]], '#5c5868').r(6, 10, 2, 1, '#6a6676').d(11, 12, '#6a6676').d(9, 9, '#a8a4b4').r(9, 0, 1, 15, '#b8824c').r(10, 0, 1, 15, '#7a5430')),
  // 행상의 짐 보따리
  bundle: zPx(17, 16, '#0c1424', g => g.e(8, 10, 6.6, 4.6, '#3f64a0').e(7, 9, 4.6, 3, '#6a92d0').p([[8, 5], [4, 1.6], [3, 3.6], [7, 6.4]], '#5a82c0').p([[8, 5], [13, 1.4], [14, 3.4], [9.4, 6.4]], '#33548a').r(7, 4, 3, 3, '#89aee4').d(5, 11, '#ffe08a').d(11, 9, '#ffe08a').d(9, 12, '#ffe08a').d(12, 12, '#ffe08a')),
  // 투호 화살 · 불화살
  tuho: zPx(7, 20, '#1a0c08', g => g.r(3, 2, 1, 15, '#c98f4e').r(1, 1, 2, 6, '#e8483a').r(4, 1, 2, 6, '#ff8a6a').r(3, 14, 1, 2, '#ffe08a').r(2, 16, 3, 1, '#c8ced8').r(3, 17, 1, 2, '#ffffff')),
  farrow: zPx(9, 21, '#2a0c04', g => g.r(4, 2, 1, 12, '#c98f4e').r(2, 1, 2, 5, '#fff6e0').r(5, 1, 2, 5, '#e8d8b8').e(4, 15, 2.6, 3.6, '#ff7a2a').e(4, 15.6, 1.4, 2.6, '#ffe08a').r(4, 18, 1, 2, '#ffffff')),
  // 포정의 큰 칼
  cleaver: zPx(17, 23, '#0c0a12', g => g.r(7, 1, 3, 7, '#7a4a2a').r(7, 1, 1, 7, '#a8744a').r(6, 7, 5, 1, '#d8a040').p([[3, 8], [14, 8], [15.4, 20], [2, 20]], '#c4ccd8').p([[3, 8], [6, 8], [5, 20], [2, 20]], '#eef4fc').p([[2, 18.4], [15.6, 18.4], [15.4, 21.4], [2, 21.4]], '#ffffff').r(12, 10, 1, 2, '#5a6272').d(11, 10, '#5a6272')),
  // 토정비결의 큰 엽전(앞, 옆)
  coinb: [
    zPx(11, 11, '#2a1604', g => g.e(5, 5, 4, 4, '#ffd040').o(5, 5, 4, 4, '#ffe890').r(4, 4, 3, 3, '#4a2c0a').d(2, 3, '#fffbe0').l(8, 7, 7, 8, '#b8741a')),
    zPx(7, 11, '#2a1604', g => g.e(3, 5, 1.4, 4, '#ffd040').l(2, 2, 2, 8, '#ffe890'))
  ]
});
const Z_FALL = {
    call: 'bfeather',
    mangeum: 'ingot',
    paldo: 'bundle',
    tuho: 'tuho',
    chilseong: 'star',
    yuseong: 'farrow',
    geojung: 'stone',
    tojeong: 'coinb',
    cheongi: 'bstar',
    jeoulchu: 'weight',
    pojeong: 'cleaver',
    f_gorichu: 'weight',
    f_singihwa: 'farrow'
  },
  Z_FALL_ULT = {seonbi: 'letter', sangin: 'ingot', baekjeong: 'cleaver'};
const zFallOf = w => (w.src === 'ult' ? Z_FALL_ULT[G.cid] : Z_FALL[w.src]) || 'star';
function drawFall(w, k) {
  const it = zFallOf(w),
    fire = it === 'farrow' || it === 'bfeather',
    x = R(w.x),
    y = R(w.y - Math.pow(1 - k, 1.25) * 96); // 떨어지는 물건의 밑동
  b.globalAlpha = 0.07;
  b.fillStyle = Z_GOLD;
  b.beginPath();
  b.ellipse(w.x, w.y, w.r, w.r, 0, 0, TAU);
  b.fill();
  zShadow(w.x, w.y, 2 + k * Math.min(9, w.r * 0.4));
  b.globalAlpha = 0.55 + 0.45 * k;
  zPut(zRing(zR(w), Z_GOLD), w.x, w.y);
  b.globalAlpha = 0.6;
  pxRing(w.x, w.y, w.r * (1 - k * 0.8), w.r * (1 - k * 0.8), '#fff2c0', 0, 4, 2); // 조여드는 과녁
  b.fillStyle = fire ? '#ff9a3a' : '#fff0b8';
  for (let i = 1; i < 6; i++) {
    // 꼬리
    b.globalAlpha = 0.5 - i * 0.08;
    b.fillRect(i < 3 ? x - 1 : x, y - 14 - i * 4, i < 3 ? 2 : 1, 4);
  }
  b.globalAlpha = 1;
  if (it === 'letter') {
    const ch = '天地開闢日月星辰光'[Math.abs(Math.round(w.x * 3 + w.y)) % 9];
    b.font = 'bold 15px ' + FD();
    b.textAlign = 'center';
    b.textBaseline = 'alphabetic';
    b.fillStyle = '#0a080c';
    for (const [dx, dy] of [
      [1, 1],
      [-1, 0],
      [0, -1],
      [1, 0]
    ])
      b.fillText(ch, x + dx, y + dy);
    b.fillStyle = '#ffd76a';
    b.fillText(ch, x, y);
  } else {
    const s = ZI[it];
    zStd(Array.isArray(s) ? s[Math.floor(G.time * 12) % 4 === 3 ? 1 : 0] : s, x, y + 1);
  }
}

/* ======================= 요괴 공격이 터진 자리 =======================
   보이기만 한다. 규칙은 G.scars를 읽지 않고, 저장하지도 않는다 */
const SCAR_MAX = 24,
  SCAR_LIFE = 2; // 초. 처음 0.7초는 달아올라 있다가 식는다
/* 규칙 쪽에서 공격이 터질 때 부른다. 피해 없는 표시와 내 기술은 남기지 않는다 */
function pushScar(w) {
  if (zDanger(w) !== 'hurt' || zGone(w)) return;
  const line = w.kind === 'line',
    s = {kind: w.kind, x: w.x, y: w.y, r: zHitR(w), a: w.a, len: w.len, t0: G.time, sd: zSeed(w)};
  s.mat = line ? wLineMat(w) : warnMat(w);
  s.h = line ? zHalfW(w) : 0;
  s.col = zHex(w.col, '#ff3a2a');
  G.scars.push(s);
  if (G.scars.length > SCAR_MAX) G.scars.shift();
}
const SCAR_CRACK = {crack: 1, rock: 1, coil: 1, spark: 1, gold: 1, wither: 1};
/* 자국 한 장. hot = 달아오른 금만 따로 */
function zScarArt({mat, r, sd, col}, hot) {
  const wet = mat === 'poison' || mat === 'water',
    r0 = Math.max(3, Math.round(r * 0.86));
  return zMemo(`S|${mat}|${r0}|${sd}|${wet ? col : ''}|${hot}`, () => {
    const [lo, hi] = mat === 'hail' ? ['#8ab8d0', '#cfeefb'] : wet ? zRamp(col).slice(1) : ['#0e0808', '#241612'],
      c = zPaint(
        r0,
        sd,
        0.24,
        (u, v, d, a, x, y) => {
          if (hot || d > 1 || 1 - d + (zNz(x / 4, y / 4, sd) - 0.5) * 0.4 < zB4(x, y) * 0.55) return null;
          return [zNz(x / 3, y / 3, sd + 2) > 0.55 ? hi : lo, 0.65];
        },
        {pad: 4}
      ),
      t = c.getContext('2d'),
      m = c.width / 2;
    if (SCAR_CRACK[mat])
      zCracks(m, m, r0, sd, 1, zCrackN(r), hot ? (mat === 'spark' ? '#fff27a' : '#ffb060') : '#0c0405', 1, t);
    else if (mat === 'claw') zClaws({x: m, y: m}, r, 1, hot ? '#ffb070' : '#2a0a08', 1, t);
    else if (mat === 'hail' && !hot) {
      const L = [];
      for (let i = 0; i < 5; i++) L.push([ZI.crys[i % 3], ...zSpot({r: r0, sd}, i, 7, 0.8)]);
      zStamp(c, L);
    }
    return c;
  });
}
function drawScars() {
  const S = G.scars;
  while (S.length && !(G.time - S[0].t0 < SCAR_LIFE)) S.shift(); // 먼저 생긴 것이 앞에 있다
  if (LOW) return;
  for (const s of S) {
    const age = G.time - s.t0,
      f = Math.min(1, (SCAR_LIFE - age) / 0.9),
      hot = Math.max(0, 1 - age / 0.7);
    if (s.kind === 'line') {
      drawScarLine(s, f, hot);
      continue;
    }
    b.globalAlpha = 0.9 * f;
    zPut(zScarArt(s, 0), s.x, s.y);
    if (hot > 0 && (SCAR_CRACK[s.mat] || s.mat === 'claw')) {
      b.globalAlpha = hot;
      zPut(zScarArt(s, 1), s.x, s.y);
    }
    const q = {r: s.r * 0.86, f, sd: s.sd};
    if (s.mat === 'poison' || s.mat === 'water') zBoil(s, q, 3, zRamp(s.col)[4]);
    else if (s.mat === 'ember') {
      // 남은 불씨
      b.globalAlpha = f;
      for (let i = 0; i < 4; i++) {
        const [x, y] = zIn(s, q, i, s.sd + 7, 0.7);
        if (hot > 0.1) zStd(ZI.flam[(Math.floor(G.time * 9) + i) % 3], x, y + 2);
        else {
          b.fillStyle = Math.sin(G.time * 7 + i * 2) > 0 ? '#ff9a3a' : '#a83a14';
          b.fillRect(R(x), R(y), 2, 1);
        }
      }
    }
  }
  b.globalAlpha = 1;
}
/* 줄 공격과 돌진이 긁고 간 자국 */
function drawScarLine(s, f, hot) {
  const n = clamp(Math.round(s.len / 16), 4, 16);
  b.save();
  b.translate(s.x, s.y);
  b.rotate(s.a);
  for (let i = 0; i < n; i++) {
    const x = R((i + hash(i, s.sd) * 0.7) * (s.len / n)),
      y = R((hash(i, s.sd + 1) - 0.5) * (s.h * 2 - 4)),
      m = Math.min(8 + hash(i, s.sd + 2) * 12, s.len - x);
    if (m <= 0) continue;
    b.globalAlpha = 0.75 * f;
    b.fillStyle = '#0c0606';
    b.fillRect(x, y, m, 1);
    if (hot > 0) {
      b.globalAlpha = hot;
      b.fillStyle = s.mat === 'shade' ? '#c89aff' : s.mat === 'spark' ? '#fff27a' : '#ffb060';
      b.fillRect(x, y - 1, m, 1);
    }
  }
  b.restore();
}
