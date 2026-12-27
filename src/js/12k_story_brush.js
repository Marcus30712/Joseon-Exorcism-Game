/* ======================= v23.13 막 이야기의 삽화: 붓과 함께 쓰는 물건 =======================
   설계: docs/superpowers/specs/2026-12-27-act-stories-design.md §4 · §7
   옛 책의 종이에 먹과 물감으로 그린 160×176칸의 그림. 칸의 색을 글자가 아니라 수로 담아 빠르게 섞고(-1은 빈 칸), 다 그린 뒤 종이로 굳힌다.
   자리는 hash()로만 정한다(게임 난수를 쓰지 않는다). 보스와 퇴마사와 견습의 그림은 게임의 것을 불러 쓴다. */
const STW = 160,
  STH = 176,
  ST_DOTS = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16),
  stInk = new Map();
/* '#rrggbb' → 수. 같은 글자는 한 번만 읽는다 */
function stInt(c) {
  let v = stInk.get(c);
  if (v === undefined) stInk.set(c, (v = parseInt(c.slice(1), 16)));
  return v;
}
/* 두 색(수)을 t(0~1)만큼 섞는다. pxMix와 같은 셈 */
function stMix(a, b, t) {
  const r = (a >> 16) & 255,
    g = (a >> 8) & 255,
    u = a & 255;
  return (
    (Math.round(r + (((b >> 16) & 255) - r) * t) << 16) |
    (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
    Math.round(u + ((b & 255) - u) * t)
  );
}
/* 엇갈린 점의 문턱(0~1): 색의 겹 사이가 줄로 보이지 않게 */
const stDot = (x, y) => ST_DOTS[(y & 3) * 4 + (x & 3)];
/* 게임의 그림 한 장을 칸으로 읽는다. 같은 그림은 한 번만 */
const stSeen = new WeakMap();
function stRead(cv) {
  let q = stSeen.get(cv);
  if (q) return q;
  const w = cv.width,
    h = cv.height,
    im = cv.getContext('2d').getImageData(0, 0, w, h).data,
    px = new Int32Array(w * h);
  for (let i = 0; i < px.length; i++)
    px[i] = im[i * 4 + 3] < 110 ? -1 : (im[i * 4] << 16) | (im[i * 4 + 1] << 8) | im[i * 4 + 2];
  stSeen.set(cv, (q = {w, h, px}));
  return q;
}
class StoryPx extends PX {
  constructor() {
    super(0);
    this.w = STW;
    this.h = STH;
    this.m = new Int32Array(STW * STH).fill(-1);
  }
  d(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < STW && y < STH) this.m[y * STW + x] = typeof c === 'string' ? stInt(c) : c;
    return this;
  }
  /* 한 칸을 c로 t만큼 물들인다 */
  mix(x, y, c, t) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= STW || y >= STH || t <= 0) return this;
    const i = y * STW + x;
    this.m[i] = stMix(Math.max(0, this.m[i]), typeof c === 'string' ? stInt(c) : c, Math.min(1, t));
    return this;
  }
  /* 위에서 아래로 바뀌는 하늘(물): 빛깔들 사이를 엇갈린 점으로 잇는다 */
  sky(cols, y0 = 0, y1 = STH, x0 = 0, x1 = STW) {
    const n = cols.length - 1,
      C = cols.slice(1).map((c, i) => [0, 1, 2, 3, 4, 5].map(t => stMix(stInt(cols[i]), stInt(c), t / 5)));
    for (let y = Math.max(0, y0); y < Math.min(STH, y1); y++)
      for (let x = x0; x < x1; x++) {
        const v = ((y - y0) / (y1 - y0)) * n,
          i = Math.min(n - 1, Math.floor(v));
        this.m[y * STW + x] = C[i][Math.min(5, Math.floor((v - i) * 5 + stDot(x, y)))];
      }
    return this;
  }
  /* 빛 둥치 */
  glow(cx, cy, r, c, t, ry = r) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    r = Math.round(r);
    ry = Math.round(ry);
    for (let y = -ry; y <= ry; y++)
      for (let x = -r; x <= r; x++) {
        const d = Math.hypot(x / r, y / ry);
        if (d < 1)
          this.mix(cx + x, cy + y, c, (Math.floor((1 - d) * (1 - d * 0.35) * 7 + stDot(cx + x, cy + y)) / 7) * t);
      }
    return this;
  }
  /* 다각형을 옅게 덮는다 */
  veil(pts, c, t) {
    const g = new StoryPx().p(pts, 0),
      k = stInt(c);
    for (let i = 0; i < g.m.length; i++) if (!g.m[i]) this.m[i] = stMix(Math.max(0, this.m[i]), k, t);
    return this;
  }
  /* 다각형 안에 다른 그림을 넣는다(창 · 뚫린 벽 너머 · 펼친 책 속). 빈 칸은 back */
  inset(pts, v, back) {
    const g = new StoryPx().p(pts, 0);
    for (let i = 0; i < g.m.length; i++) if (!g.m[i]) this.m[i] = v.m[i] < 0 ? stInt(back) : v.m[i];
    return this;
  }
  moon(cx, cy, r, c = '#f0e6c4', dim = 0) {
    const d = pxMix(c, '#a89a88', 0.4);
    return this.glow(cx, cy, Math.round(r * 2.6), c, 0.2 - dim * 0.1)
      .e(cx, cy, r, r, c)
      .e(cx - r * 0.3, cy - r * 0.25, r * 0.26, r * 0.2, d)
      .e(cx + r * 0.32, cy + r * 0.3, r * 0.3, r * 0.22, d)
      .e(cx + r * 0.1, cy - r * 0.52, r * 0.14, r * 0.12, d)
      .e(cx - r * 0.42, cy + r * 0.36, r * 0.16, r * 0.12, d);
  }
  stars(n, y1, sd = 1) {
    for (let i = 0; i < n; i++)
      this.mix(hash(i, sd) * STW, hash(sd, i + 9) * y1, '#e6e4f4', 0.35 + hash(i, i + sd) * 0.6);
    return this;
  }
  /* 물결치는 안개 띠 */
  fog(y, h, c, t, sd = 1, x0 = 0, x1 = STW) {
    for (let j = -h; j <= h; j++)
      for (let x = x0; x < x1; x++) {
        const w = Math.sin(x * 0.05 + sd) * h * 0.35 + Math.sin(x * 0.13 + sd * 2) * h * 0.18,
          d = Math.abs(j + w) / h,
          Y = Math.round(y + j);
        if (d < 1) this.mix(x, Y, c, (Math.floor((1 - d) * 5 + stDot(x, Y)) / 5) * t);
      }
    return this;
  }
  /* 산등성이: P = [가운데(0~1), 높이, 너비]의 봉우리들, L = 등성이의 밝은 줄 */
  ridge(y0, P, c, salt = 1, L) {
    for (let x = 0; x < STW; x++) {
      let h = 0;
      for (const [a, b, w] of P) h = Math.max(h, b * Math.max(0, 1 - Math.pow(Math.abs(x / STW - a) / w, 1.3)));
      h += Math.sin(x * 0.19 + salt) * 1.3 + Math.sin(x * 0.07 + salt * 2) * 2 + (hash(x >> 1, salt) - 0.5) * 2;
      const y = Math.round(y0 - h);
      this.r(x, y, 1, STH - y, c);
      if (L) this.d(x, y, L);
    }
    return this;
  }
  /* 게임의 그림을 k배로 얹는다. o: flip 뒤집기 · rot 눕히기(1 · -1) · tint와 t 물들이기 · al 비치는 정도 */
  put(cv, x, y, k = 1, o = {}) {
    const {w, h, px} = stRead(cv),
      W2 = Math.round(w * k),
      H2 = Math.round(h * k),
      tint = o.tint && stInt(o.tint);
    for (let j = 0; j < H2; j++)
      for (let i = 0; i < W2; i++) {
        let a = Math.min(w - 1, Math.floor(i / k)),
          X = x + i,
          Y = y + j;
        if (o.flip) a = w - 1 - a;
        if (o.rot) {
          X = o.rot < 0 ? x + j : x + (H2 - 1 - j);
          Y = o.rot < 0 ? y + (W2 - 1 - i) : y + i;
        }
        let c = px[Math.min(h - 1, Math.floor(j / k)) * w + a];
        if (c < 0) continue;
        if (o.tint) c = stMix(c, tint, o.t);
        if (o.al) this.mix(X, Y, c, o.al);
        else this.d(X, Y, c);
      }
    return this;
  }
  /* 게임의 그림의 그림자만: 기울여 늘인 실루엣. (x, y) = 발 자리, sy가 음수면 아래로 눕는다 */
  cast(cv, x, y, sx, sy, c, t = 1, skew = 0, flip = 0) {
    const {w, h, px} = stRead(cv),
      H2 = Math.round(h * Math.abs(sy)),
      W2 = Math.round(w * sx);
    for (let j = 0; j < H2; j++)
      for (let i = 0; i < W2; i++) {
        let a = Math.min(w - 1, Math.floor(i / sx));
        if (flip) a = w - 1 - a;
        if (px[(h - 1 - Math.min(h - 1, Math.floor(j / Math.abs(sy)))) * w + a] < 0) continue;
        const Y = sy > 0 ? y - j : y + j,
          X = x - W2 / 2 + i + j * skew;
        if (t < 1) this.mix(X, Y, c, t);
        else this.d(X, Y, c);
      }
    return this;
  }
  /* 종이로 굳히기 전의 칸: 가장자리를 붓자국처럼 들쭉날쭉하게 비운다 */
  leafCells(seed = 1) {
    const E = (u, s) =>
        5 +
        Math.sin(u * 0.11 + s) * 2.2 +
        Math.sin(u * 0.29 + s * 3) * 1.3 +
        (hash(u >> 1, s * 7 + seed) - 0.5) * 3.6 +
        (hash(u >> 3, s * 13 + seed) - 0.5) * 4,
      L = this.m.slice();
    for (let y = 0; y < STH; y++)
      for (let x = 0; x < STW; x++) {
        const d = Math.min(x - E(y, 1), STW - 1 - x - E(y, 2), y - E(x, 3), STH - 1 - y - E(x, 4)),
          a = d >= 3 ? 1 : d <= -1 ? 0 : (d + 1) / 4;
        if (a < 1 && a <= stDot(x, y)) L[y * STW + x] = -1;
      }
    return L;
  }
  /* 종이 위의 그림(캔버스) */
  leaf(seed) {
    const c = document.createElement('canvas');
    c.width = STW;
    c.height = STH;
    const g = c.getContext('2d'),
      im = g.createImageData(STW, STH),
      L = this.leafCells(seed);
    if (!im) return c; // 화면 없는 시험(하네스)에서는 빈 종이
    for (let i = 0; i < L.length; i++) {
      if (L[i] < 0) continue;
      im.data[i * 4] = L[i] >> 16;
      im.data[i * 4 + 1] = (L[i] >> 8) & 255;
      im.data[i * 4 + 2] = L[i] & 255;
      im.data[i * 4 + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    return c;
  }
}

/* ── 함께 쓰는 물건 ── 모두 첫 인자가 붓이고, 그 붓을 돌려준다 */
const STB = {
  /* 기와지붕(앞에서 봄): 위 너비 a, 아래 너비 b, 높이 h. 처마 끝이 들린다. c = {t 기와, l 골, r 마루, u 그늘} */
  roof(g, cx, y, a, b, h, c = {}) {
    const T = c.t || '#1c1a30',
      L = c.l || '#2c2a48',
      R = c.r || '#3c3a5c';
    for (let j = 0; j < h; j++) {
      const hw = a / 2 + ((b - a) / 2) * Math.pow(j / (h - 1), 1.7);
      g.r(cx - hw, y + j, hw * 2, 1, j < 1 ? R : j > h - 3 ? L : T);
      if (j > 1 && j < h - 2) for (let x = -hw + 2; x < hw - 1; x += 3) g.d(cx + x, y + j, L);
    }
    g.r(cx - a / 2, y - 1, a, 1, R)
      .r(cx - a / 2 - 2, y - 2, 3, 3, R)
      .r(cx + a / 2 - 1, y - 2, 3, 3, R);
    for (const s of [-1, 1]) {
      const X = cx + (s * b) / 2;
      g.r(s < 0 ? X - 3 : X, y + h - 4, 3, 2, L).r(s < 0 ? X - 4 : X + 2, y + h - 6, 2, 2, L);
    }
    return g.r(cx - b / 2 + 2, y + h, b - 4, 1, c.u || '#0c0b16');
  },
  /* 초가지붕(앞에서 봄). c = {t 이엉, l 밝은 줄, d 어두운 줄} */
  thatch(g, cx, y, w, h, c = {}) {
    const T = c.t || '#4a4038',
      L = c.l || '#6a5c4a',
      D = c.d || '#332c2a';
    for (let j = 0; j < h; j++) {
      const hw = w * 0.2 + w * 0.3 * Math.pow(j / (h - 1), 0.6);
      g.r(cx - hw, y + j, hw * 2, 1, j < 2 ? L : j % 3 === 2 ? D : T);
    }
    for (let i = 0; i < w; i += 3) g.r(cx - w / 2 + i, y + h, 2, 1 + ((i * 7) % 3), D);
    return g;
  },
  /* 종이등: on 0 꺼짐 · 1 켜짐 · 2 큰 빛 */
  lamp(g, x, y, on, k = 1) {
    g.r(x + 2 * k, y - 3, 1, 3, '#1a1620')
      .r(x, y, 5 * k, 1, '#3a2a20')
      .r(x, y + 1, 5 * k, 6 * k, on ? '#ffcf70' : '#4a4450')
      .r(x + k, y + 1, 3 * k, 6 * k, on ? '#fff2c0' : '#5c5664')
      .r(x, y + 1 + 6 * k, 5 * k, 1, '#3a2a20');
    return on ? g.glow(x + 2.5 * k, y + 4 * k, on === 2 ? 44 : 26, '#ffb050', 0.42) : g;
  },
  /* 사람 그림을 발 자리 (x, y)에 세운다. o: flip · sh 발밑 그늘 · tint와 t 둘레의 빛 */
  stand(g, cv, x, y, rx, ry, o) {
    return g.e(x, y, rx, ry, o.sh || '#120e18').put(cv, x - cv.width / 2, y - cv.height + 1, 1, {
      flip: o.flip,
      tint: o.tint || '#2a2440',
      t: o.t === undefined ? 0.12 : o.t
    });
  },
  /* 지금 고른 퇴마사가 지금 차림으로 그림 속에 선다 */
  hero(g, x, y, o = {}) {
    const p = heroFrames(storyLook()).stand;
    return STB.stand(g, (p.raw || p).n, x, y, 8, 2, o);
  },
  kid(g, x, y, k, o = {}) {
    const p = charSpr(AP_KIDS[k].look);
    return STB.stand(g, (p.raw || p).n, x, y, 6, 1.6, o);
  },
  /* 굽은 소나무 */
  pine(g, x, y, s, c = {}) {
    const f = c.flip ? -1 : 1,
      T = c.t || '#1c161c',
      L = c.l || '#22382e',
      M = c.m || '#16261f',
      D = c.d || '#0e1814';
    // prettier-ignore
    const TRUNK = [[0, 0, -1, -12, 5], [-1, -12, 3, -24, 4], [3, -24, 8, -36, 3], [8, -36, 3, -50, 2], [1, -22, -14, -32, 2], [6, -30, 20, -36, 2], [6, -42, -8, -48, 2]],
      LEAF = [[-15, -34, 12, 4], [20, -38, 14, 5], [-8, -51, 13, 5], [12, -52, 14, 5], [2, -61, 15, 5]];
    for (const [a, b, p, q, w] of TRUNK)
      g.l(x + f * a * s, y + b * s, x + f * p * s, y + q * s, T, Math.max(1, Math.round(w * s)));
    for (const [a, b, w, h] of LEAF) {
      const X = x + f * a * s,
        Y = y + b * s;
      g.e(X, Y + h * s * 0.4, w * s, h * s * 0.7, D)
        .e(X, Y, w * s, h * s, M)
        .e(X - 1, Y - h * s * 0.35, w * s * 0.8, h * s * 0.5, L);
    }
    return g;
  },
  /* 대나무 한 대: 너비 w, 몸 c · 그늘 d · 밝은 쪽 l */
  bamboo(g, x, y0, y1, w, c, d, l, sd = 1) {
    for (let y = y0; y < y1; y++)
      g.r(x, y, w, 1, c)
        .d(x, y, l)
        .d(x + w - 1, y, d);
    for (let y = y0 + ((sd * 7) % 14); y < y1; y += 14 + (sd % 3)) g.r(x - 1, y, w + 2, 1, d).r(x, y + 1, w, 1, l);
    return g;
  },
  leaves(g, x, y, c, n = 5, s = 1, sd = 1) {
    for (let i = 0; i < n; i++) {
      const a = 0.35 + hash(i, sd) * 2.4,
        l = (5 + hash(sd, i) * 6) * s,
        X = Math.cos(a) * l,
        Y = Math.sin(a) * l;
      // prettier-ignore
      g.p([[x, y], [x + X * 0.5 + 1, y + Y * 0.5 - 1], [x + X, y + Y], [x + X * 0.5 - 1, y + Y * 0.5 + 1]], c);
    }
    return g;
  }
};
