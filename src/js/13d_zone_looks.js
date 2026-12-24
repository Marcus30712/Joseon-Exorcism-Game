/* ======================= v23.1 장판과 경고의 새 그림 =======================
   설계: docs/superpowers/specs/2026-12-24-zone-visuals-design.md
   · 바닥은 도트 한 칸씩 한 번만 칠해 ZB에 기억해 두고 다시 붙인다. 매 장면 그리는 것은 그 위에서 움직이는 것뿐이다.
   · 그린 둘레 = 진짜 맞는 범위(둥근 원). 여기서는 규칙을 읽기만 하고 판의 난수를 쓰지 않는다(hash와 G.time만).
   · 테의 약속: 붉은 실선 = 다침 · 푸른 실선 = 느려지기만 · 주황 점선 = 피해 없는 표시 · 밝은 점선 = 내 장판 · 가는 금빛 선 = 내 기술이 떨어질 자리
   고증(한국민족문화대백과사전 encykorea.aks.ac.kr, 2026-12-24 확인): 금줄 E0008002 · 서낭당의 오색 천 E0027672 ·
   오방신장기 E0033329, E0032713 · 뜸 E0017223 · 고리 E0003539, E0016222 · 인삼 E0046918 · 도라지 E0015576 · 십전대보탕 E0034036 · 형평사 E0063567 */

/* ---------- 도트로 칠하기 ---------- */
/* 4×4 점무늬의 문턱값(0~1): 두 색을 점으로 섞거나 끝을 흩을 때 쓴다 */
const Z_BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16),
  zB4 = (x, y) => Z_BAYER[(y & 3) * 4 + (x & 3)];
/* 부드러운 얼룩(0~1). 64×64 격자 값을 이어 붙여 쓴다. sd = 모양 씨앗 */
const Z_LAT = Float32Array.from({length: 4096}, (_, i) => hash(i & 63, i >> 6));
function zNz(x, y, sd) {
  const xi = Math.floor(x),
    yi = Math.floor(y),
    fx = x - xi,
    fy = y - yi,
    sx = fx * fx * (3 - 2 * fx),
    sy = fy * fy * (3 - 2 * fy),
    c0 = (xi + sd * 31) & 63,
    c1 = (c0 + 1) & 63,
    r0 = ((yi + sd * 17) & 63) << 6,
    r1 = (r0 + 64) & 4095,
    p = Z_LAT[r0 | c0],
    q = Z_LAT[r1 | c0];
  return (p + (Z_LAT[r0 | c1] - p) * sx) * (1 - sy) + (q + (Z_LAT[r1 | c1] - q) * sx) * sy;
}
/* 도트마다 부르는 사인은 표로(1024등분) */
const Z_SIN = Float32Array.from({length: 1024}, (_, i) => Math.sin((i / 1024) * TAU)),
  zSin = v => Z_SIN[(v * (1024 / TAU)) & 1023];
/* 칠해 둔 그림. 가득 차면 오래 쓰지 않은 것부터 넷 중 하나를 비운다 */
const ZB = new Map(),
  ZB_MAX = 400;
function zMemo(key, make) {
  let c = ZB.get(key);
  if (c)
    ZB.delete(key); // 방금 쓴 것은 맨 뒤로
  else {
    if (ZB.size >= ZB_MAX) for (const k of [...ZB.keys()].slice(0, ZB_MAX / 4)) ZB.delete(k);
    c = make();
  }
  ZB.set(key, c);
  return c;
}
const Z_RGB = new Map();
function zRgb(col) {
  let q = Z_RGB.get(col);
  if (!q) Z_RGB.set(col, (q = pxHex(col)));
  return q;
}
/* 큰 바닥은 가운데부터 여러 장면에 나누어 칠한다. 장판은 어차피 가운데에서 퍼지며 깔리므로 티가 나지 않고,
   범위 보너스를 끝까지 모은 큰 장판(반지름 300)이 깔리는 순간에도 화면이 멈칫하지 않는다 */
const Z_STEP = 8000, // 한 장면에 칠하는 도트 수
  Z_SMALL = 4000, // 이보다 작은 그림(반지름 34까지)은 늘 그 자리에서 다 칠한다
  Z_JOBS = [];
let Z_LEFT = Z_STEP; // 이번 장면에 남은 몫
/* 한 장면에 한 번: 몫을 새로 받고, 칠하던 것을 이어서 칠한다 */
function zWork() {
  Z_LEFT = Z_STEP;
  while (Z_JOBS.length && Z_LEFT > 0) if (Z_JOBS[0]()) Z_JOBS.shift();
}
/* 둥근 그림 한 장을 도트 단위로 칠한다.
   px(u, v, d, a, x, y, D) → [색, 진하기] 또는 null.
   u·v = 자리(둘레가 1) · a = 각도 · D = 둘레까지의 비율 · d = 들쭉날쭉한 가까지의 비율(k = 들어가는 정도, 늘 안쪽으로만)
   sd = 모양 씨앗 · pad = 둘레 밖에 남길 칸 · th = 전체 진하기
   flat = 가에서만 a와 d를 보는 그림(가운데에서는 각도를 셈하지 않아 큰 바닥이 빨리 칠해진다)
   split = 크면 나누어 칠함(덜 칠한 동안 그림의 todo가 참) · done(그림) = 다 칠한 뒤 할 일 */
function zPaint(r, sd, k, px, {pad = 2, th = 1, flat = false, split = false, done} = {}) {
  const m = Math.ceil(r + pad),
    n = 2 * m,
    end = r + 1, // 칠하는 것은 둘레까지. 그 밖의 pad는 새길 물건이 삐져나올 자리다
    c = document.createElement('canvas');
  c.width = c.height = n;
  const t = c.getContext('2d'),
    im = t.createImageData(n, n);
  if (!im) return c; // 화면 없는 시험
  const out = im.data,
    mid = flat ? Math.max(0, r - k * r - 4) ** 2 : 0,
    p = [1, 2, 3].map(i => hash(i, sd + 5) * TAU),
    edge = new Float32Array(129); // 가의 굴곡은 128등분 표로 한 번만 셈한다
  for (let i = 0; i <= 128; i++) {
    const a = (i / 128) * TAU - Math.PI,
      w = 0.5 + 0.26 * Math.sin(2 * a + p[0]) + 0.16 * Math.sin(3 * a + p[1]) + 0.08 * Math.sin(5 * a + p[2]);
    edge[i] = 1 / (1 - k * w);
  }
  let last = '',
    rgb = null;
  /* 가운데에서의 거리가 r0 이상 r1 미만인 도트를 칠한다 */
  const ring = (r0, r1) => {
    const q0 = r0 * r0,
      q1 = r1 * r1;
    for (let y = Math.max(0, Math.floor(m - r1)), Y = Math.min(n - 1, Math.ceil(m + r1)); y <= Y; y++) {
      const dy = y + 0.5 - m,
        dy2 = dy * dy,
        half = q1 > dy2 ? Math.sqrt(q1 - dy2) : 0;
      for (let x = Math.max(0, Math.floor(m - half)), X = Math.min(n - 1, Math.ceil(m + half)); x <= X; x++) {
        const dx = x + 0.5 - m,
          s = dx * dx + dy2;
        if (s >= q1) continue;
        if (s < q0) {
          x = n - 1 - x; // 이미 칠한 가운데는 건너뛴다(좌우가 같으므로 맞은편으로)
          continue;
        }
        const D = Math.sqrt(s) / r,
          a = s < mid ? 0 : Math.atan2(dy, dx),
          o = px(dx / r, dy / r, s < mid ? D : D * edge[((a + Math.PI) * (128 / TAU)) | 0], a, x, y, D);
        if (!o) continue;
        if (o[0] !== last) rgb = zRgb((last = o[0]));
        const i = (y * n + x) * 4;
        out[i] = rgb[0];
        out[i + 1] = rgb[1];
        out[i + 2] = rgb[2];
        out[i + 3] = Math.min(255, 255 * o[1] * th);
      }
    }
    const e = Math.min(m, Math.ceil(r1));
    t.putImageData(im, 0, 0, m - e, m - e, 2 * e, 2 * e);
  };
  const area = q => Math.PI * q * q;
  if (!split || area(end) <= Z_SMALL) {
    ring(0, end);
    Z_LEFT -= area(end);
    if (done) done(c);
    return c;
  }
  let r0 = 0;
  /* 남은 몫만큼 바깥으로 한 겹 더 칠한다. 다 칠했으면 참 */
  const job = () => {
    const r1 = Math.sqrt(r0 * r0 + Z_LEFT / Math.PI);
    if (r1 < end) {
      ring(r0, r1);
      r0 = r1;
      Z_LEFT = 0;
      return false;
    }
    ring(r0, end);
    Z_LEFT -= area(end) - area(r0);
    c.todo = false;
    if (done) done(c);
    return true;
  };
  c.todo = true;
  if (Z_LEFT < 1 || !job()) Z_JOBS.push(job);
  return c;
}
/* 칠한 그림 위에 작은 그림을 새겨 넣는다. L = [그림, x, y(밑동)] */
function zStamp(c, L) {
  const t = c.getContext('2d');
  L.sort((p, q) => p[2] - q[2]);
  for (const [s, x, y] of L)
    t.drawImage(s, Math.round(c.width / 2 + x - s.width / 2), Math.round(c.height / 2 + y - s.height));
  return c;
}
/* 가운데를 맞춰 붙인다. g = 퍼지는 정도(0~1) */
function zPut(c, x, y, g = 1) {
  if (g >= 1) b.drawImage(c, R(x) - c.width / 2, R(y) - c.height / 2);
  else if (g > 0.02) b.drawImage(c, x - (c.width * g) / 2, y - (c.height * g) / 2, c.width * g, c.height * g);
}
const zSpr = (s, x, y) => b.drawImage(s, R(x - s.width / 2), R(y - s.height / 2)), // 가운데 맞춤
  zStd = (s, x, y) => b.drawImage(s, R(x - s.width / 2), R(y - s.height)); // 바닥에 세움
/* 한 칸 굵기의 도트 선. beginPath와 fill 사이에 부른다. t = 그릴 붓(칠해 두는 그림에 새길 때) */
function zPxl(x0, y0, x1, y1, t = b) {
  x0 = R(x0);
  y0 = R(y0);
  x1 = R(x1);
  y1 = R(y1);
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) t.rect(R(x0 + ((x1 - x0) * i) / n), R(y0 + ((y1 - y0) * i) / n), 1, 1);
}

/* ---------- 테 ---------- */
const zR = z => Math.max(1, Math.round(z.r));
/* 둘레의 점 자리 [x, y, x, y …]. 점의 바깥 모서리가 반지름 r(진짜 범위)에 닿는다 */
const Z_PTS = new Map();
function zRingPts(r) {
  let L = Z_PTS.get(r);
  if (L) return L;
  L = [];
  const seen = new Set(),
    n = Math.ceil((TAU * r) / 0.6);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU,
      x = Math.round(Math.cos(a) * (r - 0.5) - 0.5),
      y = Math.round(Math.sin(a) * (r - 0.5) - 0.5),
      k = x * 4096 + y;
    if (seen.has(k)) continue;
    seen.add(k);
    L.push(x, y);
  }
  Z_PTS.set(r, L);
  return L;
}
/* 테의 겹. up = 위쪽 절반의 색(고인 것의 가: 위는 땅 그늘, 아래는 빛) · o.out = 바깥에 두르는 어두운 선 */
function zRimLayers(r, col, o, up) {
  const P = zRingPts(r);
  if (up)
    return [
      {P, col: up, top: true, h: 2},
      {P, col, top: false, h: 1}
    ];
  return o.out
    ? [
        {P: zRingPts(r + 1), col: o.out, h: 1, wide: 1},
        {P, col, h: 1}
      ]
    : [{P, col, h: 1}];
}
/* 테를 이루는 점마다 put(x, y, 높이)를 부른다. o.dash = 점선(dash칸마다 on칸) */
function zRimDots({P, top, h}, r, o, put) {
  for (let i = 0; i < P.length; i += 2) {
    if (o.dash && (i >> 1) % o.dash >= o.on) continue;
    if (top !== undefined && P[i + 1] < -0.12 * r !== top) continue;
    put(P[i], P[i + 1], h);
  }
}
/* 테 한 장. N = 겹친 장판들 [가운데까지 가로, 세로, 반지름]: 그 안에 든 점은 뺀다 */
const Z_HIDE = 1.25; // 도트로 맞추느라 어긋나는 최대치(0.5 + 0.71). 이보다 깊이 든 점만 숨겨야 테가 끊기지 않는다
function zRingArt(r, col, o, up, N = []) {
  const c = document.createElement('canvas'),
    m = r + 3;
  c.width = c.height = 2 * m;
  const t = c.getContext('2d');
  for (const y of zRimLayers(r, col, o, up)) {
    const H = N.map(([ex, ey, er]) => [ex - 0.5, ey - 0.5, Math.max(0, er + (y.wide || 0) - Z_HIDE) ** 2]);
    t.fillStyle = y.col;
    t.globalAlpha = y.wide ? 0.75 : 1;
    zRimDots(y, r, o, (dx, dy, h) => {
      for (const [ex, ey, d2] of H) if ((dx - ex) ** 2 + (dy - ey) ** 2 < d2) return;
      t.fillRect(m + dx, m + dy, 1, h);
    });
  }
  return c;
}
/* 온전한 테 */
function zRing(r, col, o = {}, up = '') {
  return zMemo(`R|${r}|${col}|${o.dash || 0}|${o.on || 0}|${o.out || ''}|${up}`, () => zRingArt(r, col, o, up));
}
/* 겹친 장판의 테를 하나로: 다른 장판 안에 든 점은 그리지 않아 바깥 둘레만 남는다.
   o = {same(다른 것, 이것), col(z), al(z), up(z), in(안쪽으로 몇 칸), dash, on, out} */
const Z_CUT = [new WeakMap(), new WeakMap()]; // 장판마다 이가 빠진 테 한 장씩(바깥 테, 안쪽 테). 이웃이 바뀔 때만 다시 그린다
function zRims(Z, o) {
  const cut = o.in || 0,
    memo = Z_CUT[cut ? 1 : 0];
  for (const z of Z) {
    const r = zR(z) - cut;
    if (r < 2) continue;
    const col = o.col(z),
      up = o.up ? o.up(z) : '',
      N = [];
    for (const e of Z)
      if (e !== z && o.same(e, z) && (e.x - z.x) ** 2 + (e.y - z.y) ** 2 < (e.r + r) ** 2)
        N.push([R(e.x) - R(z.x), R(e.y) - R(z.y), zR(e) - cut]);
    b.globalAlpha = o.al(z);
    if (!N.length) {
      zPut(zRing(r, col, o, up), z.x, z.y);
      continue;
    }
    const key = `${r}|${col}|${up}|${N.join('|')}`;
    let m = memo.get(z);
    if (!m || m.key !== key) memo.set(z, (m = {key, c: zRingArt(r, col, o, up, N)}));
    zPut(m.c, z.x, z.y);
  }
  b.globalAlpha = 1;
}

/* ---------- 두루 쓰는 것 ---------- */
const zEase = t => 1 - (1 - t) * (1 - t),
  zFade = z => clamp(z.life / 0.5, 0, 1), // 끝나기 0.5초 전부터 옅어진다
  zAge = z => (z.max > 0 ? Math.max(0, z.max - z.life) : 9),
  zSeed = z => Math.abs(Math.round(z.x * 7 + z.y * 3)) % (z.r > 60 ? 2 : 8), // 모양은 여덟 벌, 큰 것은 두 벌만 칠해 다시 쓴다
  zN = (n, q) => Math.max(1, Math.round(n * q.n)); // 장식 개수(q.n = 많이 겹치면 절반)
/* i번째 장식의 자리(장판 안). s = 장식 종류마다 다른 씨앗 */
function zIn(z, q, i, s, k = 0.8) {
  const a = hash(i, s) * TAU,
    d = Math.sqrt(hash(i, s + 1)) * k * q.r;
  return [z.x + Math.cos(a) * d, z.y + Math.sin(a) * d];
}
/* 바닥에 새겨 두는 물건의 자리(가운데 기준) */
function zSpot(q, i, s, k) {
  const a = hash(i, q.sd + s) * TAU,
    d = Math.sqrt(hash(i, q.sd + s + 1)) * k * q.r;
  return [Math.cos(a) * d, Math.sin(a) * d];
}
const zHex = (col, def) => (/^#[0-9a-f]{6}$/i.test(col || '') ? col : def); // 이상한 색은 기본색으로
/* 색 하나에서 뽑은 다섯 톤: [가장 짙음, 바닥, 밝은 얼룩, 제 색, 밝은 색] */
const Z_RAMP = {};
function zRamp(col) {
  if (!Z_RAMP[col]) Z_RAMP[col] = [...[0.82, 0.6, 0.38].map(t => pxMix(col, '#0a0610', t)), col, lite(col)];
  return Z_RAMP[col];
}

/* ---------- 작은 물건 ---------- */
const Z_PAL = {
    k: '#15101a',
    w: '#fff8e4',
    W: '#efe6d2',
    y: '#ffd86a',
    Y: '#e0a030',
    o: '#ff9a3a',
    O: '#c85a1a',
    r: '#ff5a3a',
    R: '#b02a1c',
    g: '#8fdc6a',
    G: '#4a9a3e',
    D: '#25602c',
    p: '#c4a0ff',
    P: '#7a4ad0',
    q: '#ff9ac0',
    Q: '#d05a8c',
    n: '#a87444',
    N: '#6a4424',
    s: '#c8ced8',
    S: '#7a8290',
    t: '#e8d8a8',
    T: '#b89a5a',
    c: '#e8faff',
    C: '#8fd0ea',
    B: '#3a7ad0',
    h: '#d8c8e8',
    H: '#9a86b8'
  },
  zm = (...rows) => mk(rows, Z_PAL);
const ZI = {
  // 약초밭: 삼(붉은 열매) · 도라지(다섯 쪽 꽃) · 쑥. 자라는 차례대로 세 장
  sam: [
    zm('g.g', '.G.', '.D.'),
    zm('..r..', 'g.G.g', '.gGg.', '..D..', '..D..'),
    zm('..rRr..', '..rrr..', 'gg.G.gg', '.gGGGg.', 'g..D..g', '...D...', '...D...')
  ],
  dora: [
    zm('.g.', '.G.', '.D.'),
    zm('.p.', 'pPp', '.G.', 'gG.', '.D.'),
    zm('p.p.p', '.pwp.', 'ppPpp', '..G..', 'g.Gg.', '.GG..', '..D..')
  ],
  ssuk: [zm('g.g', '.G.'), zm('g.g.g', '.gGg.', '..D..'), zm('g.g.g', '.gGg.', 'g.G.g', '.gGg.', '..D..')],
  // 약재: 감초 · 대추 · 인삼 뿌리
  gam: zm('.tt.', 'tTTt', '.tt.'),
  dae: zm('.rR.', 'rRRR', '.RR.'),
  root: zm('.g.g..', '..G...', '..ww..', '.wWWw.', '..WW..', '.W.W.W', 'W..W..'),
  // 쑥뜸
  cone: [
    zm('...y...', '..yoy..', '..oOo..', '.sTTTs.', '.TTnTT.', 'sTnTTnS', 'TTTnTTS', '.NNNNN.'),
    zm('...o...', '..oyo..', '..OoO..', '.sTTTs.', '.TTnTT.', 'sTnTTnS', 'TTTnTTS', '.NNNNN.')
  ],
  plus: zm('.w.', 'wgw', '.w.'), // 회복 반짝임
  spark: zm('.w.', 'www', '.w.'),
  // 땅에 꽂힌 화살
  arrow: [
    zm('w..w..', 'wn.w..', '.wnw..', '..nw..', '..n...', '...n..', '...n..', '...N..', '..kNk.'),
    zm('..r..r', '..r.nr', '..rnr.', '..rn..', '...n..', '..n...', '..n...', '..N...', '.kNk..'),
    zm('w.w', 'wnw', 'wnw', '.n.', '.n.', '.n.', '.n.', '.N.', 'kNk')
  ],
  grain: [zm('w'), zm('ww'), zm('w', 'W'), zm('t')],
  heap: zm('....w....', '..wwWww..', '.wwWwwWw.', 'wWwwWwwWT', 'TTTTTTTTT'),
  petal: [zm('q'), zm('qw'), zm('q', 'Q'), zm('.q', 'qQ'), zm('qq', '.Q')],
  feather: [zm('...w', '..wW', '.wWn', 'wWn.', 'Wn..', 'n...'), zm('wWWn', '.wWn', '..n.')]
};

/* ======================= 내 장판 =======================
   재질 ZM[이름] = {c: [가장 짙음, 바닥, 밝은 얼룩, 고인 것의 가, 점선] (없으면 장판 색에서 뽑음), k: 가의 들쭉날쭉함, a: 진하기,
   rim: 고인 것, fr: 돌려 쓰는 장수, px(q, c): 도트 하나의 색을 정하는 식, bake(그림, q): 다 칠한 뒤 새길 물건, pad·flat: zPaint에 넘기는 것}  */
const ZM = {
  herbal: {
    c: ['#141c0c', '#2f4418', '#4a6a26', '#a8d870', '#d8ffa8'],
    k: 0.02,
    a: 0.78,
    rim: 1,
    bake(c, q) {
      const L = [];
      for (let i = 0; i < Math.max(3, q.r / 5); i++) L.push([i % 3 ? ZI.gam : ZI.dae, ...zSpot(q, i, 71, 0.68)]);
      return zStamp(c, L);
    }
  },
  bigtonic: {
    c: ['#2a1608', '#7a4a16', '#a06c24', '#ffd070', '#fff0b0'],
    k: 0.02,
    a: 0.7,
    rim: 1,
    bake(c, q) {
      const L = [[ZI.root, -q.r * 0.3, q.r * 0.05]];
      for (let i = 0; i < Math.max(4, q.r / 5); i++) L.push([i % 3 ? ZI.dae : ZI.gam, ...zSpot(q, i, 73, 0.72)]);
      return zStamp(c, L);
    }
  },
  poison: {
    // 천독지: 여러 독이 섞여 도는 못
    c: ['#1a0c2c', '#381c5a', '#4c2a78', '#a47ae0', '#dcb4ff'],
    k: 0.02,
    rim: 1,
    flat: 1,
    px: (q, c) => (u, v, d, a, x, y) => {
      if (d > 1 || (1 - d) * q.r < 0.8) return null;
      const w = zSin(x * 0.1 + y * 0.24 + zNz(x / 15, y / 11, q.sd) * 8 + q.sd) + (zB4(x, y) - 0.5) * 0.6;
      return [w > 1.05 ? '#5f8644' : w > 0.72 ? '#5a3a86' : w < -0.7 ? c[0] : w > 0 ? c[2] : c[1], 0.72];
    }
  },
  meadow: {
    // 약초밭: 고랑을 낸 흙
    c: ['#1c140c', '#4a3420', '#6a4c2c', '#7fc86a', '#c8ffb0'],
    k: 0.1,
    flat: 1,
    px: (q, c) => (u, v, d, a, x, y) => {
      if (d > 1) return null;
      const f = (((y + Math.round(Math.sin(x * 0.22 + q.sd) * 0.8)) % 5) + 5) % 5,
        n = zNz(x / 3, y / 3, q.sd);
      if (d > 1 - 1.4 / q.r) return n > 0.4 ? ['#4a8a3e', 0.9] : null;
      return [f === 0 ? c[0] : f < 3 ? (n > 0.7 ? '#7e5c36' : c[2]) : c[1], 0.86];
    }
  },
  smoke: {
    // 비상: 덩이진 독 연기
    c: ['#241a34', '#4a3a66', '#6a5690', '#a88ad8', '#d8c0f8'],
    k: 0.14,
    px: (q, c) => (u, v, d, a, x, y) => {
      const n = zNz(x / 9, y / 7, q.sd);
      if (d > 1 || 1.05 - d + (n - 0.5) * 0.5 < zB4(x, y) * 0.42) return null;
      return [n > 0.62 ? c[2] : n < 0.3 ? c[0] : c[1], 0.55];
    }
  },
  ember: {c: ['#160a08', '#3a1a10', '#70301a', '#c85a24', '#ffd0a0'], k: 0.12, a: 0.86},
  inkring: {
    // 묵향 결계: 붓으로 한 번에 그은 원. 늘 따라다니므로 안은 비워 둔다
    c: ['#0a080e', '#1a1424', '#3a3050', '#8a78b4', '#b8a8dc'],
    k: 0,
    px: (q, c) => (u, v, d, a, x, y, D) => {
      if (D > 1) return null;
      const st = ((a + Math.PI) / TAU + 0.62) % 1, // 붓을 댄 곳(0)에서 뗀 곳(1)까지
        n = zNz(a * 2.2 + 20, D * q.r * 0.9, q.sd),
        wd = (1.6 + 4.2 * Math.pow(1 - st, 0.8) + (n - 0.5) * 1.6) * Math.min(1, st * 30 + 0.3),
        e = (0.965 - D) * q.r; // 바깥 선에서 안쪽으로 몇 칸인가
      if (e > 0 && e < wd) {
        if (st > 0.45 && zNz(a * 9 + 40, D * q.r * 1.6, q.sd + 3) < (st - 0.45) * 1.1) return null; // 비백: 끝으로 갈수록 붓이 마른다
        return [e < 1 ? c[2] : c[1], 0.92];
      }
      return e >= wd && e < wd + 9 && zB4(x, y) > 0.45 + ((e - wd) / 9) * 0.55 ? [c[2], 0.32] : null;
    }
  },
  ink: {
    // 대일필: 종이에 번진 먹
    c: ['#0a080e', '#16121c', '#2c2638', '#6a6080', '#b8b0c8'],
    k: 0.16,
    px: (q, c) => (u, v, d, a, x, y) => {
      const n = zNz(x / 4, y / 4, q.sd),
        f = 1.1 - d + (n - 0.5) * 0.3;
      if (d > 1 || f < zB4(x, y) * 0.26) return null;
      if (f > 0.16 && f < 0.24) return ['#050408', 0.95]; // 마르며 진해진 먹 테
      return [n > 0.7 && f > 0.3 ? c[2] : c[1], f < 0.14 ? 0.7 : 0.9];
    }
  },
  whirl: {
    // 울돌목 회오리: 감겨 드는 물살. 열두 장을 돌려 쓴다
    c: ['#050f1c', '#12385c', '#20689c', '#8fd4f8', '#e0f8ff'],
    k: 0.03,
    fr: 12,
    px: (q, c) => (u, v, d, a, x, y) => {
      if (d > 1) return null;
      if (d < 0.13) return ['#020810', 0.95];
      const s = Math.sin(3 * a + 7.5 * Math.pow(d, 0.7) + (q.ph / 12) * TAU) + (zNz(x / 4, y / 4, q.sd) - 0.5) * 0.7,
        t = s + (zB4(x, y) - 0.5) * 0.35;
      if (t > 0.92) return [c[4], 0.95];
      if (t > 0.62) return [c[3], 0.92];
      return [t > -0.1 ? c[2] : t > -0.7 ? c[1] : c[0], 0.86];
    }
  },
  arrowf: {
    c: ['#18120e', '#4a3c2e', '#645240', '#c9a06a', '#ffe0a8'],
    k: 0.12,
    a: 0.6,
    pad: 8,
    bake(c, q) {
      const L = [];
      for (let i = 0; i < Math.max(6, q.r / 2.4); i++) L.push([ZI.arrow[i % 3], ...zSpot(q, i, 31, 0.82)]);
      return zStamp(c, L);
    }
  },
  obang: {
    // 오방신장기: 방위의 색과 둘레의 괘
    mix: col => [
      '#120e18',
      pxMix(col, '#2a2430', 0.55),
      pxMix(col, '#3a3444', 0.25),
      pxMix(col, '#ffffff', 0.3),
      '#fff6d0'
    ],
    k: 0.04,
    px: (q, c) => (u, v, d, a, x, y, D) => {
      if (d > 1) return null;
      const t = (a / TAU) * 8 + 8.5, // 여덟 방위
        i = Math.floor(t) % 8,
        w = Math.abs((t % 1) - 0.5) * (TAU / 8) * D * q.r,
        e = (1 - D) * q.r;
      for (let j = 0; j < 3; j++) {
        const g = 2 + j * 2.2;
        if (e >= g && e < g + 1.1 && w < 3.4) return (i >> j) & 1 || w > 0.9 ? ['#fff0b8', 0.92] : null; // 괘의 효 셋
      }
      if (d > 0.72 + zB4(x, y) * 0.1) return [c[1], 0.62];
      return [zB4(x, y) > 0.55 ? c[2] : c[1], 0.62 - d * 0.2];
    }
  },
  geumjul: {
    // 성황 결계: 흰 종이를 끼운 왼새끼 금줄이 둘레를 두른다
    c: ['#3a1410', '#6a2418', '#8a3624', '#e8d8a8', '#fff6d0'],
    k: 0,
    pad: 6,
    px: (q, c) => (u, v, d, a, x, y, D) => {
      if (D > 1) return null;
      const e = (1 - D) * q.r,
        tw = ((((a / TAU) * Math.round(q.r * 1.25) - e * 0.34) % 1) + 1) % 1; // 새끼의 꼬임
      if (e < 0.6 || (e > 4.2 && e < 5)) return ['#2a1a0c', 0.85];
      if (e <= 4.2) return [tw < 0.18 ? '#6a4c24' : tw < 0.55 ? '#d8b870' : '#b08a48', 0.96];
      if (zB4(x, y) >= 0.3 - (1 - D) * 0.32) return null;
      return [zNz(x / 8, y / 8, q.sd) > 0.5 ? c[2] : c[1], 0.5];
    },
    bake(c, q) {
      const t = c.getContext('2d'),
        n = Math.max(8, Math.round(q.r / 5));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + 0.2,
          x = Math.round(c.width / 2 + Math.cos(a) * (q.r - 2.6)),
          y = Math.round(c.height / 2 + Math.sin(a) * (q.r - 2.6));
        t.fillStyle = '#b8a890';
        t.fillRect(x - 1, y, 4, 7);
        t.fillStyle = '#fffaf0';
        t.fillRect(x - 1, y, 3, 3);
        t.fillRect(x, y + 3, 3, 3);
      }
      return c;
    }
  },
  petals: {
    c: ['#34162a', '#5a2a46', '#7c4062', '#ff9ac0', '#ffd8e8'],
    k: 0.1,
    px: (q, c) => (u, v, d, a, x, y) => {
      const n = zNz(x / 6, y / 6, q.sd);
      if (d > 1 || 1.02 - d + (n - 0.5) * 0.3 < zB4(x, y) * 0.35) return null;
      return [n > 0.6 ? c[2] : c[1], 0.5];
    },
    bake(c, q) {
      const L = [];
      for (let i = 0; i < Math.min(130, (q.r * q.r) / 7); i++) L.push([ZI.petal[i % 5], ...zSpot(q, i, 21, 0.94)]);
      return zStamp(c, L);
    }
  },
  rice: {
    c: ['#1c1610', '#5a4a34', '#76624a', '#c8b080', '#fff4d8'],
    k: 0.1,
    a: 0.66,
    bake(c, q) {
      const L = [];
      for (let i = 0; i < Math.min(150, (q.r * q.r) / 6); i++) L.push([ZI.grain[i % 4], ...zSpot(q, i, 11, 0.93)]);
      L.push([ZI.heap, -0.34 * q.r, -0.04 * q.r], [ZI.heap, 0.36 * q.r, 0.22 * q.r], [ZI.heap, 0.02 * q.r, 0.56 * q.r]);
      return zStamp(c, L);
    }
  },
  gori: {
    // 버들고리: 결이 번갈아 엮인 고리짝
    c: ['#1c1408', '#5e4622', '#8a6a38', '#d8b878', '#fff0c0'],
    k: 0,
    px: (q, c) => (u, v, d, a, x, y, D) => {
      if (D > 1) return null;
      const e = D * q.r,
        j = Math.floor(e / 3.1), // 가운데에서 몇 번째 줄
        n = Math.max(5, Math.round(((j + 0.5) * 3.1 * TAU) / 5.2)), // 그 줄의 코
        s = (a / TAU + 1) * n + (j % 2) * 0.5,
        t = s % 1,
        f = (e / 3.1) % 1;
      if (e < 3.4) return [c[0], 0.9];
      if (f < 0.2 || t < 0.13) return [c[0], 0.88];
      if (D > 1 - 3.2 / q.r) return [t < 0.5 ? '#e8cc90' : c[2], 0.95]; // 둘레에 댄 테
      return [Math.floor(s) % 2 ? (f > 0.72 ? c[2] : c[3]) : f > 0.6 ? c[1] : c[2], 0.9];
    }
  },
  hyeong: {
    // 형평의 깃발: 고르게 놓인 저울
    c: ['#2a1a10', '#6a4a24', '#8a6430', '#ffd070', '#fff0b8'],
    k: 0.02,
    flat: 1,
    px: (q, c) => (u, v, d, a, x, y, D) => {
      if (D > 1) return null;
      const X = u * q.r,
        Y = v * q.r,
        arm = q.r * 0.6, // 저울대 반쪽
        beam = -q.r * 0.2,
        dish = q.r * 0.22;
      if (Math.abs(Y - beam) < 0.7 && Math.abs(X) < arm + 0.5) return [c[3], 0.9];
      for (const s of [-1, 1]) {
        const dx = X - s * arm,
          t = (Y - beam) / (dish - beam);
        if (t > 0 && t < 1 && Math.abs(Math.abs(dx) - t * q.r * 0.17) < 0.6) return [c[3], 0.6]; // 접시를 맨 끈
        const pp = Math.hypot(dx / (q.r * 0.2), (Y - dish) / (q.r * 0.09));
        if (pp < 1 && Y > dish - 1) return [pp > 0.8 ? c[4] : c[3], 0.85];
      }
      if (Math.abs(D - 0.86) * q.r < 0.55) return zB4(x, y) > 0.2 ? [c[3], 0.6] : null;
      if (zB4(x, y) >= 0.34 + (1 - D) * 0.25) return null;
      return [zNz(x / 8, y / 8, q.sd) > 0.5 ? c[2] : c[1], 0.5];
    }
  },
  gust: {
    c: ['#16222e', '#2c485e', '#4a7088', '#bfe0ff', '#e8f6ff'],
    k: 0.06,
    px: (q, c) => (u, v, d, a, x, y) => {
      if (d > 1) return null;
      const s = Math.sin(2 * a + d * 6 + q.sd) + (zNz(x / 7, y / 7, q.sd) - 0.5);
      return zB4(x, y) < 0.23 + s * 0.22 ? [s > 0.6 ? c[2] : c[1], 0.5] : null;
    }
  },
  plain: {k: 0.02, a: 0.7, rim: 1} // 표에 없는 것: 장판 색의 물결
};
/* 두루 쓰는 바탕: 얼룩 세 톤을 점으로 섞는다. 고인 것이 아니면 끝이 흩어진다 */
const zStain = (x, y, sd, c) => {
  const m = zNz(x / 7, y / 5.8, sd) + (zB4(x, y) - 0.5) * 0.28;
  return m > 0.6 ? c[2] : m < 0.14 ? c[0] : c[1];
};
const zStainPx = M => (q, c) => (u, v, d, a, x, y) => {
  if (d > 1 || (M.rim ? (1 - d) * q.r < 0.8 : zB4(x, y) < (d - 0.94) * 14)) return null;
  return [zStain(x, y, q.sd, c), M.a || 0.8];
};
function zCols(M, col) {
  if (M.c) return M.c;
  if (!M.mix) return zRamp(col);
  if (!M.memo) M.memo = {};
  return M.memo[col] || (M.memo[col] = M.mix(col));
}
/* 재질의 바닥 그림. ph = 돌려 쓰는 그림에서 몇째 장.
   내 장판은 클수록 옅다(넓은 바닥이 화면을 덮지 않게: 반지름 21까지 그대로, 68부터 70%) */
const zFloorKey = (key, col, r, sd, ph) => `F|${key}|${ZM[key].c ? '' : col}|${r}|${sd}|${ph}`;
function zFloor(key, col, r, sd, ph = 0) {
  return zMemo(zFloorKey(key, col, r, sd, ph), () => {
    const M = ZM[key],
      q = {r, sd, ph};
    return zPaint(r, sd, Math.min(M.k, 3 / r), (M.px || zStainPx(M))(q, zCols(M, col)), {
      pad: M.pad,
      th: key.startsWith('e_') ? 1 : clamp(1.14 - r * 0.0065, 0.7, 1),
      flat: M.flat || !M.px,
      split: true,
      done: M.bake && (c => M.bake(c, q))
    });
  });
}
/* 지금 보일 바닥. 돌려 쓰는 그림은 이번 장을 아직 다 못 칠했으면 앞서 다 칠한 장을 쓴다 */
function zPic({key, col, M, z, sd}) {
  const r = zR(z),
    n = M.fr || 1,
    ph = n > 1 ? Math.floor(G.time * 14) % n : 0,
    c = zFloor(key, col, r, sd, ph);
  for (let i = 1; c.todo && i < n; i++) {
    const e = ZB.get(zFloorKey(key, col, r, sd, (ph + n - i) % n));
    if (e && !e.todo) return e;
  }
  return c;
}

/* 장판의 이름표(kind)나 만든 기술(src)에서 재질을 고른다 */
const ZKIND = {
    pool: 'poison',
    herb: 'meadow',
    fire: 'ember',
    gust: 'gust',
    rice: 'rice',
    arrows: 'arrowf',
    flag: 'obang',
    petal: 'petals'
  },
  ZSRC = {
    bisang: 'smoke',
    ilpil: 'ink',
    mukhyang: 'inkring',
    uldolmok: 'whirl',
    gorideonji: 'gori',
    gorideot: 'gori',
    f_gorichu: 'gori',
    gitbal: 'hyeong',
    call: 'geumjul'
  };
function zoneMat(z) {
  if (z.src === 'yaktang' || z.src === 'f_yakbang') return z.heal ? 'bigtonic' : 'herbal'; // 십전대보탕(진화)만 회복된다. f_yakbang = 합공 「약방울」
  return (z.kind ? ZKIND[z.kind] : ZSRC[z.src]) || 'plain';
}

/* ---------- 움직이는 것 ----------
   ZD[재질](z, q). q = {r: 지금 퍼진 반지름, f: 진하기, age: 깔린 지 몇 초, sd: 모양 씨앗, n: 장식 비율, c: 재질의 색, col: 장판의 색} */
/* 퍼지는 물결 most개(많이 겹치면 절반) */
function zWave(z, q, col, most, sp) {
  const n = zN(most, q);
  for (let i = 0; i < n; i++) {
    const v = G.time * sp + i / n,
      t = v % 1,
      [x, y] = zIn(z, q, i + Math.floor(v) * 7, q.sd + 61, 0.55),
      r = 2 + t * Math.min(9, q.r * 0.34);
    b.globalAlpha = (1 - t) * 0.75 * q.f;
    pxRing(x, y, r, r * 0.8, col, 0, 0, 0);
  }
}
/* 끓어오르는 기포: 부풀다 터진다 */
function zBoil(z, q, n, col) {
  b.globalAlpha = q.f;
  for (let i = 0; i < n; i++) {
    const v = G.time * (0.6 + hash(i, q.sd + 3) * 0.5) + hash(i, q.sd),
      t = v % 1,
      [px, py] = zIn(z, q, i + Math.floor(v) * 13, q.sd + 11, 0.8),
      x = R(px),
      y = R(py);
    b.fillStyle = col;
    if (t > 0.8) {
      const s = 1 + (t - 0.8) * 4;
      for (const [dx, dy] of [
        [-2, -1],
        [2, -1],
        [0, -3]
      ])
        b.fillRect(R(px + dx * s), y + dy, 1, 1);
    } else if (t < 0.54) {
      const s = t < 0.27 ? 1 : 2;
      b.fillRect(x - 1, y - 1, s, s);
    } else {
      b.fillRect(x - 1, y - 2, 2, 1);
      b.fillRect(x - 1, y + 1, 2, 1);
      b.fillRect(x - 2, y - 1, 1, 2);
      b.fillRect(x + 1, y - 1, 1, 2);
      b.fillStyle = '#ffffff';
      b.fillRect(x - 1, y - 1, 1, 1);
    }
  }
}
/* 연기 덩이: 작은 덩이 다섯이 뭉친 뭉게구름. 색 셋 = 그늘, 몸, 빛 */
const Z_PUFF = [
  [-0.42, 0.12, 0.5],
  [0.4, 0.16, 0.48],
  [0.02, -0.22, 0.56],
  [-0.16, 0.34, 0.42],
  [0.26, 0.38, 0.36]
];
function zPuff(s, dark, body, light, i = s) {
  const sd = i % 3;
  return zMemo(`U|${s}|${body}|${sd}`, () => {
    const B = Z_PUFF.map(([x, y, r], j) => [x + (hash(j, sd) - 0.5) * 0.24, y + (hash(j, sd + 9) - 0.5) * 0.2, r]);
    return zPaint(s, 1, 0, (u, v0, d, a, x, y) => {
      const v = v0 / 0.82; // 조금 납작하게
      let f = 0,
        top = 0;
      for (const [bx, by, r] of B) {
        const h = 1 - Math.sqrt((u - bx) ** 2 + (v - by) ** 2) / r;
        if (h > f) {
          f = h;
          top = (by - v) / r + ((bx - u) / r) * 0.35;
        }
      }
      if (f < zB4(x, y) * 0.34) return null;
      return [top > 0.3 && f > 0.12 ? light : top < -0.35 ? dark : body, 0.85];
    });
  });
}
const zFume = (s, i) => zPuff(s, '#3e3058', '#6e5a9a', '#a894d4', i); // 비상의 독 연기
/* 서 있으면 체력이 차는 장판의 표시: 십자 반짝임이 오른다 */
function zPlus(z, q) {
  const n = q.r > 30 ? 5 : 4;
  for (let i = 0; i < n; i++) {
    const v = G.time * 0.5 + i / n,
      t = v % 1,
      [x, y] = zIn(z, q, i + Math.floor(v) * 5, q.sd + 81, 0.7);
    b.globalAlpha = Math.min(1, (1 - t) * 2) * q.f;
    zSpr(ZI.plus, x, y - 3 - t * 14);
  }
}
function zSteam(z, q) {
  for (let i = 0; i < 3; i++) {
    const t = (G.time * 0.4 + i / 3 + q.sd * 0.13) % 1;
    b.globalAlpha = Math.sin(t * Math.PI) * 0.42 * q.f;
    zSpr(
      zPuff(3 + (i % 2), '#b8b0a0', '#e8e0d0', '#ffffff'),
      z.x + Math.cos(i * 2.1) * q.r * 0.4 + Math.sin(t * 5 + i) * 3,
      z.y - 4 - t * 18
    );
  }
}
/* 땅에 박아 세운 깃발. o = {h: 깃대 높이, n: 깃발 폭, s: 깃발 높이, col, top, low: 위아래 가의 색, wave: 나부낌, cut: 끝을 뾰족하게, mark(i, x, y): 무늬} */
function zFlag(z, q, o) {
  const X = R(z.x),
    Y = R(z.y) + 1,
    up = Math.min(1, q.age / 0.28), // 깃대가 솟은 뒤 깃발이 펴진다
    h = R(o.h * up),
    top = Y - o.h;
  b.globalAlpha = q.f;
  b.fillStyle = 'rgba(0,0,0,.45)';
  b.fillRect(X - 3, Y, 8, 1);
  b.fillStyle = '#6a4424';
  b.fillRect(X, Y - h, 1, h);
  b.fillStyle = '#b8824c';
  b.fillRect(X + 1, Y - h, 1, h);
  if (up < 1) return;
  b.fillStyle = '#ffd86a';
  b.fillRect(X, top - 3, 2, 3);
  b.fillRect(X - 1, top - 2, 4, 1);
  for (let i = 0; i < o.n; i++) {
    const x = X + 2 + i,
      cut = o.cut && i > o.n - 3 ? (i - o.n + 3) * 2 : 0,
      y = top + Math.round(Math.sin(G.time * o.wave - i * 0.5 + z.x) * (0.35 + i * 0.125)) + cut,
      s = o.s - cut * 2;
    b.fillStyle = o.col;
    b.fillRect(x, y, 1, s);
    b.fillStyle = o.top;
    b.fillRect(x, y, 1, 1);
    b.fillStyle = o.low;
    b.fillRect(x, y + s - 1, 1, 1);
    o.mark(i, x, y - cut);
  }
}
const ZD = {
  herbal(z, q) {
    zWave(z, q, '#d0ffa0', 2, 0.6);
    zBoil(z, q, zN(5, q), '#c8f090');
    zSteam(z, q);
  },
  bigtonic(z, q) {
    zWave(z, q, '#fff0b0', 2, 0.6);
    zBoil(z, q, zN(6, q), '#ffe08a');
    zSteam(z, q);
  },
  poison(z, q) {
    zWave(z, q, '#d8b0ff', 3, 0.45);
    zBoil(z, q, zN(Math.min(16, 3 + q.r / 7), q), '#dcb8ff');
    for (let i = 0; i < zN(q.r / 16 + 2, q); i++) {
      const v = G.time * 0.28 + i * 0.37,
        t = v % 1,
        [x, y] = zIn(z, q, i + Math.floor(v) * 9, q.sd + 41, 0.7);
      b.globalAlpha = Math.sin(t * Math.PI) * 0.5 * q.f;
      zSpr(zPuff(4 + (i % 3), '#3a1e5c', '#7a4ab8', '#b48af0'), x + Math.sin(t * 5 + i) * 3, y - t * 14);
    }
  },
  meadow(z, q) {
    // 고랑에 줄 맞춰 돋아 자란다
    const n = Math.min(26, Math.max(7, zN((z.r * z.r) / 24, q))),
      L = [];
    for (let i = 0; i < n; i++) {
      const [x, y] = zIn(z, z, i, q.sd + 51, 0.86);
      L.push([x, z.y + Math.round((y - z.y) / 5) * 5 + 2, i]);
    }
    L.sort((p, o) => p[1] - o[1]);
    b.globalAlpha = q.f;
    for (const [x, y, i] of L) {
      const age = (q.age - hash(i, q.sd + 7) * 0.5) / 0.22;
      if (age < 0) continue;
      const K = i % 5 < 2 ? ZI.sam : i % 5 < 4 ? ZI.dora : ZI.ssuk;
      zStd(K[Math.min(2, Math.floor(age))], x + (Math.sin(G.time * 2 + i) > 0.75 ? 1 : 0), y + 1);
    }
  },
  smoke(z, q) {
    const big = z.r > 50, // 큰 장판은 덩이를 키우지 않고 수를 늘려 고르게 흩는다(칠해 둔 덩이를 다시 쓰려고)
      n = zN(big ? Math.min(40, 8 + z.r / 5) : 8 + z.r / 9, q);
    b.globalAlpha = 0.55 * q.f;
    for (let i = 0; i < n; i++) {
      const a = G.time * (0.3 + (i % 3) * 0.09) + i * (big ? 2.4 : (TAU * 2) / n),
        d = 0.16 + 0.62 * Math.sqrt((i + 0.5) / n) + 0.06 * Math.sin(G.time * 0.7 + i),
        s = 2 * clamp(Math.round((z.r * (0.2 + 0.12 * hash(i, 9)) * (1.15 - ((i + 0.5) / n) * 0.35)) / 2), 3, 8); // 크기는 여섯 가지만
      zSpr(zFume(s, i), z.x + Math.cos(a) * q.r * d, z.y + Math.sin(a) * q.r * d - 2);
    }
    b.fillStyle = '#fffaff'; // 흩날리는 흰 가루
    for (let i = 0; i < zN(7, q); i++) {
      const v = G.time * 0.5 + i * 0.31,
        t = v % 1,
        [x, y] = zIn(z, q, i + Math.floor(v) * 7, q.sd + 31, 0.8);
      b.globalAlpha = Math.sin(t * Math.PI) * q.f;
      b.fillRect(R(x + Math.sin(t * 6 + i) * 3), R(y - 8 + t * 10), 1, 1);
    }
  },
  ember(z, q) {
    b.globalAlpha = q.f;
    for (let i = 0; i < zN(Math.max(5, q.r / 2.4), q); i++) {
      const [x, y] = zIn(z, q, i, q.sd + 21, 0.86),
        v = Math.sin(G.time * (4 + hash(i, q.sd) * 5) + i * 2.3);
      if (v < -0.35) continue;
      b.fillStyle = v > 0.6 ? '#ffe08a' : v > 0.1 ? '#ff9a3a' : '#c8481c';
      b.fillRect(R(x), R(y), v > 0.35 ? 2 : 1, 1);
    }
    if (q.age > 0.15) zStd(ZI.cone[Math.floor(G.time * 7) % 2], z.x, z.y + 5);
    for (let i = 0; i < 4; i++) {
      const t = (G.time * 0.55 + i / 4) % 1;
      b.globalAlpha = (1 - t) * 0.75 * q.f;
      b.fillStyle = t < 0.4 ? '#e8dcc8' : '#a89c90';
      b.fillRect(
        R(z.x + Math.sin(t * 7 + G.time) * (1 + t * 3)),
        R(z.y - 4 - t * 17),
        t < 0.5 ? 1 : 2,
        t < 0.5 ? 2 : 1
      );
    }
  },
  inkring(z, q) {
    // 피어오르는 먹 향 가닥
    for (let i = 0; i < zN(6, q); i++) {
      const v = G.time * 0.32 + i / 6,
        t = v % 1,
        a = i * 1.05 + Math.floor(v) * 2.4,
        x = z.x + Math.cos(a) * q.r * 0.9,
        y = z.y + Math.sin(a) * q.r * 0.9;
      b.fillStyle = i % 2 ? '#b8a8dc' : '#6a5a8a';
      for (let k = 0; k < 8; k++) {
        b.globalAlpha = Math.sin(t * Math.PI) * (1 - k / 9) * 0.8 * q.f;
        b.fillRect(R(x + Math.sin(k * 0.8 + G.time * 2 + i) * 2), R(y - t * 9 - k * 1.6), k < 3 ? 2 : 1, 1);
      }
    }
  },
  ink(z, q) {
    b.globalAlpha = q.f;
    for (let i = 0; i < zN(3, q); i++) {
      // 튀는 먹 방울
      const v = G.time * 0.9 + i / 3 + q.sd * 0.11,
        t = v % 1,
        [x, y] = zIn(z, q, i + Math.floor(v) * 5, q.sd + 51, 0.7),
        X = R(x + (t - 0.5) * 7),
        Y = R(y - Math.sin(t * Math.PI) * 8);
      b.fillStyle = '#0a080e';
      b.fillRect(X, Y, 2, 2);
      b.fillStyle = '#8a80a8';
      b.fillRect(X, Y, 1, 1);
    }
    b.fillStyle = '#7a7098'; // 젖은 윤기
    for (let i = 0; i < zN(4, q); i++) {
      const [x, y] = zIn(z, q, i, q.sd + 45, 0.55);
      b.globalAlpha = Math.max(0, Math.sin(G.time * 2 + i * 1.9)) * 0.8 * q.f;
      b.fillRect(R(x), R(y), 3, 1);
    }
  },
  whirl(z, q) {
    b.fillStyle = '#ffffff';
    for (let i = 0; i < zN(8, q); i++) {
      const t = (G.time * 1.1 + i / 8) % 1,
        a = i * 2.4 + G.time * 3;
      b.globalAlpha = (1 - t) * q.f;
      b.fillRect(
        R(z.x + Math.cos(a) * q.r * 0.86),
        R(z.y + Math.sin(a) * q.r * 0.86 - Math.sin(t * Math.PI) * 8),
        1,
        2
      );
    }
  },
  arrowf(z, q) {
    for (let i = 0; i < zN(5, q); i++) {
      const v = G.time * 2.4 + i / 5,
        t = v % 1,
        [x0, y0] = zIn(z, q, i + Math.floor(v) * 7, q.sd + 41, 0.75),
        x = x0 + (1 - t) * 9,
        y = y0 - (1 - t) * 40;
      b.globalAlpha = 0.95 * q.f;
      b.fillStyle = '#ffe9b8';
      b.beginPath();
      zPxl(x, y, x + 2, y - 9);
      b.fill();
      b.fillStyle = '#ffffff';
      b.fillRect(R(x), R(y), 1, 2);
    }
  },
  obang(z, q) {
    const black = q.col === '#4a4552', // 흑기는 바탕을 더 짙게
      white = q.col === '#efe6d2',
      col = black ? '#2c2836' : q.col;
    zFlag(z, q, {
      h: 27,
      n: 14,
      s: 12,
      col,
      top: black ? '#8a8494' : lite(q.col),
      low: pxMix(col, '#140c18', 0.45),
      wave: 5,
      cut: 1,
      mark(i, x, y) {
        // 부적 글씨
        if (i < 4 || i > 9) return;
        b.fillStyle = white ? '#6a5a4a' : '#fff6d0';
        if (i === 6) b.fillRect(x, y + 3, 1, 6);
        else if (i === 4 || i === 8) b.fillRect(x, y + 4, 1, 4);
        else b.fillRect(x, y + 5, 1, 1);
      }
    });
    if (q.age < 0.28) return;
    b.fillStyle = '#d8483a'; // 붉은 술
    b.fillRect(R(z.x) + 2, R(z.y) - 13, 1, 5 + R(Math.sin(G.time * 4)));
    b.fillStyle = '#e0b048';
    b.fillRect(R(z.x) - 1, R(z.y) - 13, 1, 4);
  },
  geumjul(z, q) {
    // 나부끼는 오색 천
    const C = ['#3a6fd0', '#e8483a', '#ffd040', '#fff6e8', '#4fb060'];
    b.globalAlpha = q.f;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + 0.35,
        x = z.x + Math.cos(a) * (q.r - 2),
        y = z.y + Math.sin(a) * (q.r - 2);
      b.fillStyle = C[i % 5];
      for (let k = 0; k < 11; k++) b.fillRect(R(x + Math.sin(G.time * 4 + i + k * 0.45) * k * 0.28), R(y + k), 2, 1);
    }
  },
  petals(z, q) {
    for (let i = 0; i < zN(10, q); i++) {
      const v = G.time * 0.55 + i / 10,
        t = v % 1,
        [x, y] = zIn(z, q, i + Math.floor(v) * 3, q.sd + 41, 0.8);
      b.globalAlpha = Math.min(1, t * 5) * q.f;
      zSpr(ZI.petal[Math.sin(t * 16 + i) > 0 ? 1 : 3], x + Math.sin(t * 7 + i) * 5, y - (1 - t) * 26);
    }
  },
  rice(z, q) {
    b.globalAlpha = q.f;
    b.fillStyle = '#ffffff';
    for (let i = 0; i < zN(8, q); i++) {
      const v = G.time * 1.3 + i / 8,
        t = v % 1,
        [x, y] = zIn(z, q, i + Math.floor(v) * 3, q.sd + 91, 0.6);
      b.fillRect(R(x + (t - 0.5) * 8), R(y - Math.sin(t * Math.PI) * 11), 1, 2);
    }
  },
  gori(z, q) {
    // 안으로 조여드는 빛
    const t = (G.time * 0.8 + q.sd * 0.1) % 1,
      r = q.r * (0.95 - t * 0.55);
    b.globalAlpha = (1 - t) * 0.85 * q.f;
    pxRing(z.x, z.y, r, r, '#fff4c8', 0, 0, 0);
    b.globalAlpha = q.f;
    for (let i = 0; i < 4; i++) {
      const a = i * 1.7 + 0.4;
      if (Math.sin(G.time * 3 + i * 1.7) >= 0.4)
        zSpr(ZI.spark, z.x + Math.cos(a) * q.r * 0.9, z.y + Math.sin(a) * q.r * 0.9);
    }
  },
  hyeong(z, q) {
    zFlag(z, q, {
      h: 40,
      n: 20,
      s: 15,
      col: '#c23b2a',
      top: '#ff7a5a',
      low: '#7a1c14',
      wave: 4,
      mark(i, x, y) {
        // 저울
        b.fillStyle = '#fff0c0';
        if (i >= 4 && i <= 16) b.fillRect(x, y + 4, 1, 1);
        if (i === 10) b.fillRect(x, y + 2, 1, 9);
        if ((i >= 3 && i <= 6) || (i >= 14 && i <= 17)) b.fillRect(x, y + 9, 1, 1);
        if (i === 4 || i === 16) b.fillRect(x, y + 5, 1, 4);
        if (i >= 8 && i <= 12) b.fillRect(x, y + 11, 1, 1);
      }
    });
  },
  gust(z, q) {
    for (let i = 0; i < zN(5, q); i++) {
      // 도는 바람 줄기
      const k = 0.3 + i * 0.15,
        a0 = G.time * (4.4 - i * 0.4) + i * 1.9,
        n = Math.round(q.r * k * 1.5);
      b.globalAlpha = 0.85 * q.f;
      b.fillStyle = i % 2 ? '#a8d4f4' : '#f0faff';
      b.beginPath();
      for (let j = 0; j < n; j++) {
        const a = a0 + (j / n) * 1.6;
        b.rect(R(z.x + Math.cos(a) * q.r * k), R(z.y + Math.sin(a) * q.r * k), j > n * 0.6 ? 2 : 1, 1);
      }
      b.fill();
    }
    b.globalAlpha = q.f;
    for (let i = 0; i < zN(5, q); i++) {
      const a = G.time * 3 + i * 1.26,
        d = (0.45 + 0.35 * hash(i, 3)) * q.r;
      zSpr(ZI.feather[Math.floor(G.time * 5 + i) % 2], z.x + Math.cos(a) * d, z.y + Math.sin(a) * d - 3);
    }
  },
  plain(z, q) {
    zWave(z, q, q.c[4], 2, 0.5);
  }
};

/* 켜고 나서 첫 장면에 한 번 미리 칠해 둔다. 처음 칠할 때가 가장 느려서, 싸우다가 첫 장판이 깔리는 순간에 멈칫하지 않게 */
Z_JOBS.push(() => {
  for (let s = 6; s <= 16; s += 2) for (let i = 0; i < 3; i++) zFume(s, i);
  for (const key of ['herbal', 'poison']) zFloor(key, '', 22, 0);
  zRing(22, '#ffffff', {dash: 5, on: 2});
  return true;
});
/* 내 장판 모두. 바닥을 먼저 다 깔고, 합친 테, 그 위에 움직이는 것과 아이콘. 넓은 것부터 그려 큰 장판이 작은 장판을 덮지 않는다 */
const zOrder = L => (L.length < 2 ? L : L.slice().sort((p, q) => q.r - p.r));
function drawZones(L = zOrder(G.zones)) {
  zWork();
  if (!L.length) return;
  const n = L.length > 6 ? 0.5 : 1,
    Q = L.map(z => {
      const key = zoneMat(z),
        col = zHex(z.col, '#8fd3ff'),
        M = ZM[key],
        age = zAge(z),
        g = zEase(Math.min(1, age / 0.35)); // 가운데에서 퍼지며 깔린다
      return {z, key, col, M, g, r: z.r * g, f: zFade(z), age, sd: z.follow ? 5 : zSeed(z), n, c: zCols(M, col)};
    });
  for (const q of Q) {
    b.globalAlpha = q.f;
    zPut(zPic(q), q.z.x, q.z.y, q.g);
  }
  // 테는 재질과 색이 같은 것끼리 합친다
  const at = new Map(Q.map(q => [q.z, q])),
    same = (o, z) => at.get(o).key === at.get(z).key && at.get(o).col === at.get(z).col,
    tone = i => z => at.get(z).c[i],
    rims = (f, o) =>
      zRims(
        Q.filter(f).map(q => q.z),
        {same, ...o}
      );
  rims(q => q.M.rim && q.age > 0.35, {col: tone(3), up: tone(0), al: z => 0.85 * at.get(z).f, in: 2});
  rims(q => q.key !== 'geumjul', {col: tone(4), al: z => 0.8 * at.get(z).f, dash: 5, on: 2}); // 금줄은 새끼줄이 곧 테다
  for (const q of Q) {
    const z = q.z,
      low = q.key === 'obang' || q.key === 'hyeong'; // 깃발을 가리지 않게 아래쪽에
    if (z.r >= 14 && q.age < 1) emblem(z.src, z.x, z.y + (low ? z.r : -z.r), Math.min(1, (1 - q.age) * 3) * q.f);
    if (LOW) continue;
    ZD[q.key](z, q);
    if (z.heal) zPlus(z, q);
  }
  b.globalAlpha = 1;
}
