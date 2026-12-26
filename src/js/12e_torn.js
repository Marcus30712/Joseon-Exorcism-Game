/* ======================= v23.4 싸움터의 흔적 — 부서지는 몸 (설정 「진하게」에서만) =======================
   짐승과 벌레, 물고기만 부서진다. 사람 얼굴이 달린 것·사람처럼 서는 것·원숭이·『산해경』의 신(TN_WHOLE)은 어느 단계에서도 부서지지 않는다.
   막 보스 가운데서는 강철이와 이무기만. 새 요괴의 몸이 남으면(LV_BODY) 이름표를 TN_TEAR나 TN_WHOLE 가운데 하나에만 적는다(torn 시험이 지킨다).
   살과 뼈까지만 그린다. 속(장기)은 그리지 않는다 */
const TN_TEAR = {geodaeha: 'shell'}; // 껍데기
for (const id of [
  ...['honjwi', 'jeoyeo', 'baekyeou', 'sikingyeon', 'samjokgu', 'cheongu', 'sammokgu'], // 쥐·여우·개
  ...['heukho', 'jangsan', 'jaeng', 'che', 'geumdwaeji', 'baekdusan', 'seogeo', 'buje'], // 범·돼지·괴수·소·사슴
  ...['haejungjo', 'mamyeongjo', 'geuseunsae', 'geumhyeol', 'tanju', 'munyo', 'hara'], // 새·물고기
  ...['myeongsa', 'biyu', 'gangcheol', 'imugi'] // 뱀·강철이·이무기
])
  TN_TEAR[id] = 'flesh';
for (const id of ['hwangchung', 'sikinchung', 'golsaeng', 'sadu', 'heumwon']) TN_TEAR[id] = 'soft'; // 뼈 없는 벌레
const TN_WHOLE = new Set([
  ...['inmyeonjo', 'gojo', 'mabok', 'jegeon', 'hwasa', 'bi'], // 사람 얼굴이 달림
  ...['ieoin', 'baekduyacha', 'geumgang', 'jomagu', 'daein', 'samdugumi'], // 사람처럼 섬
  'dungap', // v23.11 새 그림이 갓과 두루마기를 걸치고 사람처럼 선다
  ...['gildal', 'heukryong', 'keunmegi', 'yeongeo', 'gomnaru'],
  ...['jangu', 'onghwa', 'hyo', 'juyeom'], // 원숭이
  ...['chokeum', 'go'], // 신
  ...['sangryu', 'gunggi'] // 그 밖의 막 보스
]);
/* 이 몸이 부서지면 재질(flesh·soft·shell), 아니면 null */
const tnKind = e =>
  LOW || !trMax() || e.burn || TN_WHOLE.has(e.kind) || (['jangsan', 'baekdusan'].includes(e.kind) && e.pn) // 장산범과 설산 괴수의 둘째 모습은 사람처럼 선다
    ? null
    : TN_TEAR[e.kind] || null;

/* 길이 len인 몸을 자르는 자리: 작은 것은 머리 쪽, 큰 것은 한가운데 */
const tnCut = (len, big, sd) => Math.round(len * (big ? 0.44 + hash(sd, 41) * 0.12 : 0.28 + hash(sd, 41) * 0.1));
/* 벌어진 틈의 너비 */
const tnGap = (big, len) => (big ? clamp(Math.round(len * 0.15), 10, 16) : 3);
const TN_BONE = ['#cbbf9f', '#a0947a', '#6a604e'];
/* 세로줄 x에서 몸이 있는 위아래. 점을 읽지 못하는 곳에서는 가운데로 어림한다 */
function tnSpan(c, x) {
  const h = c.height;
  try {
    const d = c.getContext('2d').getImageData(Math.max(0, x - 1), 0, 3, h).data;
    let a = -1,
      z = -1;
    for (let y = 0; y < h; y++)
      if (d[y * 12 + 7] > 90) {
        if (a < 0) a = y;
        z = y;
      }
    if (z > a) return [a, z];
  } catch (e) {} // 시험용 가짜 화면
  return [Math.round(h * 0.34), Math.round(h * 0.68)];
}
const tnPad = gap => [Math.ceil(gap / 2) + 5, 6]; // 벌어진 만큼 넓힌 여백 [가로, 세로]
/* [틈에 고인 것, 토막 위로 드러난 뼈]. w·h 몸 그림의 크기, cut 자른 자리, span 그 자리의 위아래, hr 머리가 오른쪽 */
function tnInside({kind, big, w, h, bl, sd, cut, span, gap, hr}) {
  const [PX, PY] = tnPad(gap),
    C = blHue(bl),
    g = new TrG(w + PX * 2, h + PY * 2),
    top = new TrG(w + PX * 2, h + PY * 2),
    [y0, y1] = span,
    my = (y0 + y1) / 2 + PY,
    hh = (y1 - y0) / 2,
    xl = cut - Math.round(gap / 2) + PX, // 왼쪽 토막의 끝
    xr = cut + Math.round(gap / 2) + PX, // 오른쪽 토막의 끝
    mx = (xl + xr) / 2;
  if (!big) {
    const Y = Math.round(my);
    g.blot(mx, my + 1, gap + 1, 2, C.m, sd, C.d).dots(mx, my + 1, 4, 8, C.m, sd);
    if (kind !== 'flesh') return [g, top];
    top.v.r(hr ? xr - 2 : xl, Y - 1, 2, 1, TN_BONE[0]); // 목뼈: 머리 쪽 토막에서
    if (w > 24) {
      const q = hr ? xl - 6 : xr + 2;
      top.v
        .r(q, Y, 4, 1, C.f)
        .d(q + (hr ? 1 : 0), Y, TN_BONE[0])
        .d(q + (hr ? 3 : 2), Y, TN_BONE[0]); // 벌어진 옆구리
    }
    return [g, top];
  }
  g.blot(mx, my + hh * 0.55, gap * 1.4, hh * 0.85, C.m, sd, C.d).dots(mx, my + hh * 0.6, 24, gap * 3.2, C.m, sd);
  // 늘어진 힘줄 하나
  const ty = Math.round(y0 + PY + (y1 - y0) * 0.62);
  g.l(xl - 1, ty - 2, mx, ty + 2, C.f).l(mx, ty + 2, xr + 1, ty, C.f);
  if (kind === 'soft') return [g, top];
  if (kind === 'shell') {
    // 새우: 뼈 대신 허연 속살 몇 가닥과 깨진 껍데기 조각
    for (let k = 0; k < 4; k++) {
      const y = Math.round(y0 + PY + (0.24 + k * 0.17) * (y1 - y0));
      top.v.l(xl - 3, y, xl + 2 + ((k * 3) % 5), y + 1, k % 2 ? '#8fa3a0' : '#728a8c');
      top.v.l(xr - 1 - (k % 3), y + 2, xr + 3, y + 1, k % 2 ? '#728a8c' : '#8fa3a0');
    }
    for (let k = 0; k < 6; k++)
      top.r(
        mx + (hash(k, sd) - 0.5) * gap * 3,
        my + hh * (hash(k, sd + 5) * 1.5 - 0.3),
        2 + (k % 2),
        1 + (k % 2),
        k % 3 ? '#5e2c26' : '#7c3c30'
      );
    return [g, top];
  }
  // 등뼈: 왼쪽 토막에서 틈의 셋에 둘쯤까지. 끝은 부러져 있다. 몸이 얇으면 뼈도 가늘게, 테두리 없이
  const sy = Math.round(y0 + PY + (y1 - y0) * 0.3),
    sl = Math.round(gap * 0.65),
    thin = hh < 9,
    B = thin ? top.v : top.o;
  for (let k = -2; k < sl; k++) {
    const v = (k + 2) % 3; // 마디마다 볼록하게
    B.r(
      xl + k,
      sy + (k > sl * 0.5 ? 1 : 0) - (v === 1 && !thin ? 1 : 0),
      1,
      v !== 1 ? (thin ? 1 : 2) : thin ? 2 : 4,
      TN_BONE[v]
    );
  }
  B.r(xr, sy + 2, 2, thin ? 2 : 3, TN_BONE[1]).d(xr, sy + 3, TN_BONE[2]); // 맞은편 뼈의 끊긴 자리
  // 갈비: 왼쪽 토막에서 아래로 휘어 나온다. 아래로 갈수록 짧다
  const rn = hh > 11 ? 4 : thin ? 2 : 3;
  for (let k = 0; k < rn; k++) {
    const y = sy + 4 + Math.round(((k + 0.2) * (y1 + PY - sy - 5)) / rn),
      l = Math.max(2, Math.round(gap * (0.5 - k * 0.09)));
    for (let j = -2; j < l; j++)
      B.d(xl + j, y + Math.round((j * j) / (l * 2.2)), j < 0 || (k % 2 && j > l - 2) ? TN_BONE[1] : TN_BONE[0]);
  }
  return [g, top];
}
/* base 몸 밑에 남은 것(깃털) · body 쓰러진 몸 · len 몸의 길이 · hr 머리가 오른쪽(작은 몸은 머리 쪽을 가른다). 둘로 갈라 벌리고, 잘린 자리의 안쪽 몇 칸만 칠한다 */
function tnImg(base, body, len, kind, big, bl, sd, hr = false) {
  const w = body.width,
    h = body.height,
    gap = tnGap(big, len),
    [PX, PY] = tnPad(gap),
    c0 = tnCut(len, big, sd),
    cut = Math.round((w - len) / 2) + (hr && !big ? len - c0 : c0),
    span = tnSpan(body, cut),
    C = blHue(bl),
    jag = y => cut + (big ? Math.round(Math.sin(y * 0.45 + sd) * 2 + (hash(y, sd) - 0.5)) : Math.round(hash(y, sd))); // 물결치는 잘린 금
  const part = right =>
    vfxCanvas(w, h, x => {
      for (let y = 0; y < h; y++) {
        const a = right ? jag(y) : 0,
          l = right ? w - a : jag(y);
        x.drawImage(body, a, y, l, 1, a, y, l, 1);
      }
      x.globalCompositeOperation = 'source-atop';
      const [y0, y1] = span;
      for (let y = y0; y <= y1; y++) {
        const u = (y - y0) / Math.max(1, y1 - y0),
          n = !big || u < 0.24 || u > 0.94 ? 1 : 3 + (hash(y, sd + 3) < 0.5 ? 1 : 0); // 등과 배의 가장자리는 한 칸만
        for (let j = 0; j < n; j++) {
          x.fillStyle = j === 0 ? C.f : j < n - 1 ? C.m : C.d;
          x.fillRect(right ? jag(y) + j : jag(y) - 1 - j, y, 1, 1);
        }
      }
    });
  const [g, top] = tnInside({kind, big, w, h, bl, sd, cut, span, gap, hr}),
    half = Math.round(gap / 2),
    dy = big ? 2 : 1; // 두 토막이 살짝 어긋난다
  return vfxCanvas(w + PX * 2, h + PY * 2, x => {
    x.drawImage(base, PX, PY);
    x.drawImage(g.canvas(0.9), 0, 0);
    x.drawImage(part(false), PX - half, PY - dy);
    x.drawImage(part(true), PX + half, PY + dy);
    x.drawImage(top.canvas(1), 0, 0);
  });
}
