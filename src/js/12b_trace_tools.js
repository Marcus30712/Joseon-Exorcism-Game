/* ======================= v23.4 싸움터의 흔적 — 그림 도구 =======================
   두 겹 그림판. u = 바닥에 스민 것(피·재·물), o = 그 위의 물건과 몸, v = 맨 위의 가는 것(드러난 뼈). 굳힐 때 물건에만 검은 테두리를 두른다.
   한도: 쓰러진 모습과 핏자국까지. 사람의 잘린 몸·속·아이의 시체는 어느 단계에서도 그리지 않는다.
   모양과 자리는 hash()로만 정한다(게임 난수를 쓰면 같은 씨앗의 판이 달라진다). 자매 게임 어둠 퇴마록의 도구를 옮기고 조선의 물건을 더했다. */
const TRB = '#4a0d13', // 피
  TRB_GOO = '#232b10', // 벌레와 뱀의 진물
  TRB_INK = '#120e18', // 그림자와 야차의 검은 피
  TRB_SEA = '#182630'; // 물에 사는 것의 푸른 피
const trDk = (c, t = 0.36) => pxMix(c, '#0a0812', t),
  trLt = (c, t = 0.18) => pxMix(c, '#fff0d8', t);
class TrG {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.u = new PX(w, h);
    this.o = new PX(w, h);
    this.v = new PX(w, h);
  }
  d(x, y, c) {
    this.o.d(x, y, c);
    return this;
  }
  r(x, y, w, h, c) {
    this.o.r(x, y, w, h, c);
    return this;
  }
  l(x0, y0, x1, y1, c, t = 1) {
    this.o.l(x0, y0, x1, y1, c, t);
    return this;
  }
  e(x, y, rx, ry, c) {
    this.o.e(x, y, rx, ry, c);
    return this;
  }
  p(a, c) {
    this.o.p(a, c);
    return this;
  }
  /* 글자 격자. pal에 없는 글자는 빈칸 */
  rows(x, y, rows, pal, flip) {
    const n = Math.max(...rows.map(r => r.length));
    rows.forEach((r, j) => {
      for (let i = 0; i < r.length; i++) {
        const c = pal[r[i]];
        if (c) this.o.d(x + (flip ? n - 1 - i : i), y + j, c);
      }
    });
    return this;
  }
  /* 가장자리가 울퉁불퉁한 얼룩(바닥). c2는 가운데 색 */
  blot(cx, cy, rx, ry, c, s = 1, c2) {
    for (let y = Math.max(0, Math.floor(cy - ry - 2)); y <= Math.min(this.h - 1, cy + ry + 2); y++)
      for (let x = Math.max(0, Math.floor(cx - rx - 2)); x <= Math.min(this.w - 1, cx + rx + 2); x++) {
        const a = Math.atan2((y - cy) / ry, (x - cx) / rx),
          k = 0.82 + 0.14 * Math.sin(a * 3 + s) + 0.1 * Math.sin(a * 5 + s * 2.3) + 0.06 * Math.sin(a * 9 + s * 5),
          q = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (q < k) this.u.d(x, y, c2 && q < k * 0.62 ? c2 : c);
      }
    return this;
  }
  /* 둘레에 튄 점(바닥) */
  dots(cx, cy, n, R0, c, s = 1) {
    for (let i = 0; i < n; i++) {
      const a = hash(i + s * 17, s) * TAU,
        q = Math.sqrt(hash(i, s * 7 + 3)) * R0,
        x = Math.round(cx + Math.cos(a) * q),
        y = Math.round(cy + Math.sin(a) * q * 0.6);
      if (x < 1 || y < 1 || x > this.w - 2 || y > this.h - 2) continue;
      this.u.d(x, y, c);
      if (hash(i + 3, s * 5) < 0.4) this.u.d(x + 1, y, c);
      if (hash(i + 9, s * 3) < 0.2) this.u.d(x, y + 1, c);
    }
    return this;
  }
  /* 짚신 · 사발 · 갓 · 옷자락 · 체의 그물 */
  shoe(x, y, c = '#7c683e', flip) {
    return this.rows(x, y, ['cc..c', 'ckkcc', '.ccc.'], {c, k: '#2a2018'}, flip);
  }
  bowl(x, y, c = '#a8b4ac') {
    return this.r(x, y, 5, 2, c)
      .r(x + 1, y + 2, 3, 1, trDk(c, 0.3))
      .r(x + 1, y, 3, 1, trDk(c, 0.5));
  }
  gat(x, y) {
    return this.e(x + 6, y + 4, 6.4, 2, '#17141b')
      .e(x + 6, y + 4, 4, 1.2, '#26222b')
      .r(x + 4, y, 5, 4, '#1d1a22')
      .r(x + 4, y + 3, 5, 1, '#3a3440');
  }
  cloth(x, y, w, h, c, s = 1) {
    const D = trDk(c, 0.42),
      L = trLt(c, 0.12),
      a = [];
    for (let i = 0; i <= 6; i++) a.push([x + (w * i) / 6, y + hash(i, s) * h * 0.35]);
    for (let i = 6; i >= 0; i--)
      a.push([x + (w * i) / 6 + (hash(i, s + 3) - 0.5) * 3, y + h - hash(i, s + 5) * h * 0.35]);
    this.p(a, c);
    for (let i = 1; i < 5; i++)
      this.l(
        x + (w * i) / 5,
        y + h * 0.3 + hash(i, s) * 2,
        x + (w * i) / 5 + (hash(i, s + 1) - 0.5) * 6,
        y + h * 0.8,
        i % 2 ? D : L
      );
    return this;
  }
  net(x, y, w, h, c = '#6a6650') {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const X = i + Math.sin(j * 0.5) * 2,
          q = Math.hypot((i - w / 2) / (w / 2), (j - h / 2) / (h / 2));
        if (q < 0.98 && ((Math.round(X) + j) % 4 === 0 || (Math.round(X) - j + 400) % 4 === 0))
          this.d(x + i, y + j, q > 0.86 ? trDk(c, 0.3) : c);
      }
    return this;
  }
  /* 기와지붕 토막: 암키와와 수키와의 골 */
  tiles(x, y, w, h, c = '#4a4e58', s = 1, slope = 0.3) {
    const D = trDk(c, 0.42),
      L = trLt(c, 0.14),
      K = trDk(c, 0.66);
    for (let i = 0; i < w; i++) {
      const off = Math.round(i * slope),
        cut = Math.round(hash(i >> 2, s) * h * 0.3),
        z = Math.round(hash(i >> 2, s + 4) * h * 0.22);
      for (let j = cut; j < h - z; j++) {
        const g = i % 4;
        this.d(x + i, y + off + j, g === 0 ? K : g === 1 ? L : g === 2 ? c : D);
        if (j % 5 === 4 && g) this.d(x + i, y + off + j, D);
      }
      if (i % 4 === 1 || i % 4 === 2) this.d(x + i, y + off + h - z, L);
    }
    return this;
  }
  rubble(cx, cy, n, R0, cols, s = 1) {
    for (let i = 0; i < n; i++) {
      const a = hash(i, s * 3) * TAU,
        q = Math.sqrt(hash(i + 5, s)) * R0,
        w = 1 + Math.floor(hash(i, s + 9) * 4),
        h = 1 + Math.floor(hash(i + 2, s + 4) * 2),
        x = clamp(Math.round(cx + Math.cos(a) * q), 0, this.w - w),
        y = clamp(Math.round(cy + Math.sin(a) * q * 0.5), 0, this.h - h - 1),
        c = cols[i % cols.length];
      this.r(x, y, w, h, c).r(x, y + h, w, 1, trDk(c, 0.5));
    }
    return this;
  }
  wheel(x, y, r, flat = 0.5, c = '#5e4630') {
    const D = trDk(c, 0.4);
    for (let a = 0; a < 4; a++) {
      const t = (a * Math.PI) / 4 + 0.3;
      this.l(x - Math.cos(t) * r, y - Math.sin(t) * r * flat, x + Math.cos(t) * r, y + Math.sin(t) * r * flat, D);
    }
    this.o.o(x, y + 1, r, r * flat, D).o(x, y, r, r * flat, c);
    return this.r(x - 1, y - 1, 3, 2, '#7a6648');
  }
  /* 캔버스로 굳힌다. dim은 물건의 밝기(산 것보다 어둡게) */
  canvas(dim = 0.86) {
    const {w, h} = this,
      c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d'),
      im = x.createImageData(w, h);
    if (!im || !im.data) return c;
    const D = im.data,
      memo = {},
      put = (i, col, k, al) => {
        const q = memo[col] || (memo[col] = pxHex(col)),
          j = i * 4;
        D[j] = 8 + (q[0] - 8) * k;
        D[j + 1] = 6 + (q[1] - 6) * k;
        D[j + 2] = 14 + (q[2] - 14) * k;
        D[j + 3] = al;
      },
      m = this.o.m;
    for (let i = 0; i < w * h; i++) {
      if (this.v.m[i]) put(i, this.v.m[i], 1, 236);
      else if (m[i]) put(i, m[i], dim, 255);
      else {
        const X = i % w;
        if (m[i - w] || (X > 0 && m[i - 1])) put(i, '#07050a', 1, 192);
        else if (m[i + w] || (X < w - 1 && m[i + 1])) put(i, '#07050a', 1, 128);
        else if (this.u.m[i]) put(i, this.u.m[i], 1, 210);
      }
    }
    x.putImageData(im, 0, 0);
    return c;
  }
}
