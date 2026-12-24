/* ======================= v23.0 도트 붓 =======================
   글자 격자 대신 도형(점·네모·선·타원·고리·다각형)으로 도트를 칠하는 도구. 격자의 칸마다 색을 담아 두고, 다 칠한 뒤 캔버스로 굳힌다.
   PX = 실제 칸 좌표로 칠함 · SPX = 큰 시안 좌표로 칠하면 배율 k로 줄여 칠함(줄여도 도트가 뭉개지지 않게 도형째 다시 칠함)
   어둠 퇴마록(같은 저작자)의 그리기 도구를 옮겨 왔다. */
class PX {
  constructor(w, h) {
    this.w = w;
    this.h = h || w;
    this.m = new Array(this.w * this.h).fill('');
  }
  // 점
  d(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.m[y * this.w + x] = c;
    return this;
  }
  // 네모
  r(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.d(x + i, y + j, c);
    return this;
  }
  // 선(굵기 t)
  l(x0, y0, x1, y1, c, t = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++)
      this.r(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), t, t, c);
    return this;
  }
  // 타원
  e(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
        if (((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1) this.d(x, y, c);
    return this;
  }
  // 고리
  o(cx, cy, rx, ry, c) {
    const n = Math.ceil((rx + ry) * 4);
    for (let i = 0; i < n; i++) this.d(cx + Math.cos((i / n) * TAU) * rx, cy + Math.sin((i / n) * TAU) * ry, c);
    return this;
  }
  // 다각형
  p(pts, c) {
    for (let y = 0; y < this.h; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const [x0, y0] = pts[i],
          [x1, y1] = pts[(i + 1) % pts.length];
        if (y0 <= y + 0.5 !== y1 <= y + 0.5) xs.push(x0 + ((y + 0.5 - y0) * (x1 - x0)) / (y1 - y0));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) this.d(x, y, c);
    }
    return this;
  }
}
const pxHex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
/* 두 빛깔을 t(0~1)만큼 섞는다 */
function pxMix(a, b, t) {
  const A = pxHex(a),
    B = pxHex(b);
  return (
    '#' +
    A.map((v, i) =>
      Math.round(v + (B[i] - v) * t)
        .toString(16)
        .padStart(2, '0')
    ).join('')
  );
}
/* 색이 담긴 칸 배열 → 캔버스 */
function pxCanvas(cells, w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  cells.forEach((v, i) => {
    if (!v) return;
    x.fillStyle = v;
    x.fillRect(i % w, (i / w) | 0, 1, 1);
  });
  return c;
}
class SPX {
  constructor(w, h, k) {
    this.g = new PX(Math.ceil(w * k) + 2, Math.ceil(h * k) + 2);
    this.k = k;
  }
  p(pts, c) {
    this.g.p(
      pts.map(([x, y]) => [x * this.k + 1, y * this.k + 1]),
      c
    );
    return this;
  }
  // 타원: 왼쪽 위(x0, y0) ~ 오른쪽 아래(x1, y1)
  e(x0, y0, x1, y1, c) {
    const k = this.k;
    this.g.e(((x0 + x1) / 2) * k + 1, ((y0 + y1) / 2) * k + 1, ((x1 - x0) / 2) * k, ((y1 - y0) / 2) * k, c);
    return this;
  }
  l(x0, y0, x1, y1, c, t = 1) {
    const k = this.k;
    this.g.l(x0 * k + 1, y0 * k + 1, x1 * k + 1, y1 * k + 1, c, Math.max(1, Math.round(t * k)));
    return this;
  }
  /* 둘레에 line 색 테두리를 한 칸 두르고 캔버스로 */
  paint(line) {
    const {w, h, m} = this.g,
      a = m.slice();
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (!m[i] && ((x && m[i - 1]) || (x < w - 1 && m[i + 1]) || (y && m[i - w]) || (y < h - 1 && m[i + w])))
          a[i] = line;
      }
    return pxCanvas(a, w, h);
  }
}
