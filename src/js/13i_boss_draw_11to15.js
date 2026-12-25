/* =================== v23.7 제11~15막 새 기술의 그림 ===================
   움직이며 다치게 하는 모양(08n HAZ)과 판의 규칙(RULE). 규칙이 읽는 값을 그대로 읽어 그린다.
   붉은 테 = 다치는 곳 · 금빛 점선 = 안전하거나 밟아야 할 곳 · 가는 주황 점선 = 곧 지나갈 길 */
const HD_HOT = () => (Math.floor(G.time * 10) % 2 ? Z_HOT : Z_RED);
/* 화면을 덮는 네모(퇴마사가 가운데) */
const vrect = () => [G.P.x - W * 0.75, G.P.y - H * 0.75, W * 1.5, H * 1.5];
/* 점 (x, y)를 지나는 a쪽 줄 위에서, 줄에서 d칸 떨어진 자리에 붙인 화면 크기의 네모 */
function halfPlane(x, y, a, d0, d1) {
  const c = Math.cos(a),
    s = Math.sin(a),
    L = W + H;
  b.beginPath();
  b.moveTo(x + c * d0 - s * L, y + s * d0 + c * L);
  b.lineTo(x + c * d1 - s * L, y + s * d1 + c * L);
  b.lineTo(x + c * d1 + s * L, y + s * d1 - c * L);
  b.lineTo(x + c * d0 + s * L, y + s * d0 - c * L);
  b.closePath();
}
/* 흐르는 점선 */
function dashLine(x0, y0, x1, y1, col, on = 4, off = 4, flow = 26) {
  const d = Math.hypot(x1 - x0, y1 - y0) || 1,
    c = (x1 - x0) / d,
    s = (y1 - y0) / d,
    n = on + off;
  b.fillStyle = col;
  b.beginPath();
  for (let u = ((G.time * flow) % n) - n; u < d; u += n) {
    const p = Math.max(0, u),
      q = Math.min(d, u + on);
    if (q > p) zPxl(x0 + c * p, y0 + s * p, x0 + c * q, y0 + s * q);
  }
  b.fill();
}
/* 화살 하나: a쪽을 가리키는 두꺼운 갈매기 */
function bigArrow(x, y, a, s, col) {
  const c = Math.cos(a),
    q = Math.sin(a);
  for (const [ink, o] of [
    ['#14101c', 1.4],
    [col, 0]
  ]) {
    b.fillStyle = ink;
    b.beginPath();
    for (const [u, v] of [
      [s + o, 0],
      [-s * 0.2 - o, s * 0.9 + o],
      [-s * 0.2, s * 0.36 + o],
      [-s - o, s * 0.36 + o],
      [-s - o, -s * 0.36 - o],
      [-s * 0.2, -s * 0.36 - o],
      [-s * 0.2 - o, -s * 0.9 - o]
    ])
      b.lineTo(R(x + c * u - q * v), R(y + q * u + c * v));
    b.fill();
  }
}

/* ======================= 모양 ======================= HZ[k] = [바닥에 그릴 것, 위에 그릴 것] */
/* 보스의 큰 몸에 가린 만큼은 몸 위에 한 번 더 그린다(비쳐 보이게). 그래야 몸 뒤에 선 퇴마사도 다치는 자리를 본다 */
function overBody(e, draw) {
  const s = bossNow(e),
    z = bossGrow(e),
    foot = e.y + 5 + s.foot - (e.hop || 0);
  b.save();
  b.beginPath();
  b.rect(R(e.x - (s.w * z) / 2), R(foot - s.hgt * z), R(s.w * z), R(s.hgt * z));
  b.clip();
  draw();
  b.restore();
}
/* 뻗은 목: 마디와 끝의 얼굴 */
function drawNeck(h, al) {
  const L = neckLen(h, h.t),
    c = Math.cos(h.a),
    s = Math.sin(h.a);
  for (let d = 6; d < L - 8; d += 7) {
    const u = Math.sin(d * 0.09 + G.time * 5 + h.n) * 2.4 * Math.min(1, d / 40);
    blitPic(bitPic('srneck'), h.x + c * d - s * u, h.y + s * d + c * u, 0, al);
  }
  if (L > 20) blitPic(bitPic('srhead', h.n + Math.floor(G.time * 5)), h.x + c * L, h.y + s * L - 5, 0, al, c < 0);
}
/* 네모의 둘레에서 side번째 변의 c칸 자리(가운데가 0) */
const sqAt = (h, s, side, c) => [h.x + [s, c, -s, c][side], h.y + [c, s, c, -s][side]];
/* 네모꼴로 번지는 벽돌과, 문의 금빛 기둥 둘 */
function drawBricks(h, al) {
  const s = sqHalf(h, h.t),
    a = al * clamp((h.life - h.t) / 0.3, 0, 1) * clamp((h.t - h.on) / 0.15, 0, 1),
    n = Math.max(2, Math.round((2 * s) / 13));
  if (!a) return;
  for (let side = 0; side < 4; side++)
    for (let i = 0; i <= n; i++) {
      const c = -s + (i / n) * 2 * s;
      if (Math.abs(c - h.u[side] * s) < SQ_DOOR - 3) continue;
      const [x, y] = sqAt(h, s, side, c);
      blitPic(bitPic('brick'), x, y + (((i + side) % 2) * 2 - 1), 0, a);
    }
  sqDoors(h, s, a);
}
function sqDoors(h, s, al) {
  b.globalAlpha = al;
  b.fillStyle = '#ffd070';
  for (let side = 0; side < 4; side++)
    for (const d of [-SQ_DOOR, SQ_DOOR]) {
      const [x, y] = sqAt(h, s, side, clamp(h.u[side] * s + d, -s, s));
      b.fillRect(R(x - 1), R(y - 6), 3, 9);
    }
  b.globalAlpha = 1;
}
/* 곧 번질 네모: 지나갈 자리는 주황 점선, 문이 날 자리는 금빛 기둥과 화살. 앞의 네모가 여기를 지나가면 다음 것을 보인다 */
function sqAhead(h) {
  const s = SQ_SHOW,
    first = G.haz.find(q => q.k === 'square' && q.e === h.e && sqHalf(q, q.t) < s);
  if (first !== h) return;
  for (let side = 0; side < 4; side++) {
    const m = h.u[side] * s;
    for (const [c0, c1] of [
      [-s, m - SQ_DOOR],
      [m + SQ_DOOR, s]
    ])
      dashLine(...sqAt(h, s, side, c0), ...sqAt(h, s, side, c1), '#ffb84a', 3, 3, 0);
    const [x, y] = sqAt(h, s, side, m);
    bigArrow(x, y, (side * Math.PI) / 2, 5, '#ffe08a');
  }
  sqDoors(h, s, 1);
}
/* 곧 뻗을 눈빛: 붉은 테 안이 다칠 자리 */
function drawBeamAhead(h) {
  const x = h.e.x,
    y = h.e.y - 8,
    c = Math.cos(h.a) * 420,
    s = Math.sin(h.a) * 420,
    k = h.t / h.on;
  dashLine(x, y, x + c, y + s, '#ffb84a', 5, 4, 60);
  b.globalAlpha = 0.14 + 0.2 * k;
  b.fillStyle = dith('#ff5a3a', true);
  rotRect(x, y, h.a, 420, h.w);
  b.fill();
  b.globalAlpha = 1;
  b.fillStyle = k > 0.6 ? HD_HOT() : Z_RED;
  b.beginPath();
  for (const o of [-h.w / 2, h.w / 2]) {
    const X = x - Math.sin(h.a) * o,
      Y = y + Math.cos(h.a) * o;
    zPxl(X, Y, X + c, Y + s);
  }
  b.fill();
}
/* 곧은 눈빛: 네 겹의 빛줄기 */
function drawBeam(h, al) {
  const w = h.w * (1 + Math.sin(G.time * 34) * 0.08);
  for (const [z, col, a] of [
    [1.25, '#ff6a1e', 0.55],
    [1, '#ffb43a', 0.85],
    [0.62, '#ffe88a', 0.95],
    [0.28, '#ffffff', 1]
  ]) {
    b.globalAlpha = a * al;
    b.fillStyle = col;
    rotRect(h.e.x, h.e.y - 8, h.a, 420, w * z);
    b.fill();
  }
  b.globalAlpha = 1;
}
/* 휘두르는 두 몸의 땅에 닿은 데. 아치로 솟은 곳은 그림자와 금빛 문턱만 */
function drawTwin(h, m) {
  const on = h.t >= h.on,
    al = m * (on ? clamp((h.life - h.t) / 0.3, 0, 1) : 0.3 + 0.5 * (h.t / h.on));
  TWIN_GAP.forEach(([g0, g1], i) => {
    const a = twinAng(h, i, h.t),
      c = Math.cos(a),
      s = Math.sin(a);
    for (let d = 16; d < TWIN_LEN; d += 10) {
      const x = h.e.x + c * d,
        y = h.e.y + s * d;
      if (d > g0 && d < g1) {
        b.globalAlpha = 0.35 * al;
        b.fillStyle = '#000000';
        b.beginPath();
        b.ellipse(R(x), R(y + 2), 6, 3, 0, 0, TAU);
        b.fill();
      } else blitPic(bitPic('bysg'), x, y, 0, al);
    }
    b.globalAlpha = al;
    for (const d of [g0 + 3, g1 - 3]) {
      b.fillStyle = '#ffd070';
      b.beginPath();
      zPxl(h.e.x + c * d - s * 9, h.e.y + s * d + c * 9, h.e.x + c * d + s * 9, h.e.y + s * d - c * 9);
      b.fill();
    }
    b.globalAlpha = 1;
  });
}
const HZ = {
  neck: [h => drawNeck(h, 1), h => overBody(h.e, () => drawNeck(h, 0.6))],
  /* 똬리: 들어올 길은 주황 점선, 빠져나갈 길은 금빛 화살 */
  coil: [
    h => {
      const k = coilTight(h, h.t),
        q0 = coilHead(h, h.t);
      if (q0 > 0) {
        b.fillStyle = '#ffb84a';
        b.beginPath();
        for (let i = 0; i < COIL_N * 2 * q0; i++)
          if ((i + Math.floor(G.time * 10)) % 3) {
            const [x, y] = coilAt(h, i / COIL_N / 2, k);
            b.rect(R(x), R(y), 2, 1);
          }
        b.fill();
      }
      for (let i = COIL_N; i >= q0 * COIL_N; i--) {
        const [x, y] = coilAt(h, i / COIL_N, k);
        blitPic(bitPic('srseg'), x, y + Math.sin(G.time * 4 + i * 0.7), 0, 1);
      }
      const [x, y] = coilAt(h, Math.max(q0, 0), k);
      if (q0 < 1) blitPic(bitPic('srhead', Math.floor(G.time * 5)), x, y - 6, 0, 1, x > h.x);
      /* 나가는 길: 안쪽 끝을 돌아 두 바퀴 사이로 */
      if (h.t < h.t2 - 0.6)
        for (let i = 0; i < 6; i++) {
          const u = (-0.06 + i * 0.075) * TAU * h.dir,
            v = (i / 6 + 1 - ((G.time * 0.9) % 1)) % 1,
            r = (h.r0 + h.pitch * (0.5 + Math.max(0, i * 0.075 - 0.06))) * k,
            a = h.a + u;
          b.globalAlpha = 0.45 + 0.5 * v;
          bigArrow(h.x + Math.cos(a) * r, h.y + Math.sin(a) * r, i ? a + (h.dir * Math.PI) / 2 : a, 5, '#ffe08a');
        }
      b.globalAlpha = 1;
    }
  ],
  square: [
    h => drawBricks(h, 1),
    h => {
      sqAhead(h);
      if (sqHalf(h, h.t) < 110) overBody(h.e, () => drawBricks(h, 0.7));
    }
  ],
  /* 대: 돌바닥 밖은 늪 */
  dais: [
    h => {
      const k = clamp(h.t / h.on, 0, 1),
        hot = h.t >= h.on,
        out = clamp((h.life - h.t) / 0.4, 0, 1);
      b.save();
      b.beginPath();
      b.rect(...vrect());
      b.rect(h.x - h.w, h.y - h.h, h.w * 2, h.h * 2);
      b.clip('evenodd');
      b.globalAlpha = (hot ? 0.72 : 0.12 + k * 0.4) * out;
      b.fillStyle = '#24401f';
      b.fillRect(...vrect());
      b.fillStyle = dith('#6f9e3a', true);
      b.globalAlpha *= 0.5;
      b.fillRect(...vrect());
      /* 늪의 물결과 거품 */
      b.globalAlpha = (hot ? 0.8 : 0.15 + k * 0.4) * out;
      const [vx, vy, vw, vh] = vrect();
      for (let i = 0; i < (LOW ? 40 : 90); i++) {
        const u = (hash(i, 6) + G.time * 0.22) % 1,
          x = vx + hash(i, 1) * vw,
          y = vy + hash(i, 2) * vh;
        b.fillStyle = i % 3 ? '#8fb84a' : '#c8e08a';
        if (i % 3) b.fillRect(R(x + Math.sin(G.time + i) * 3), R(y), 6 + (i % 4) * 2, 1);
        else if (u < 0.8) b.fillRect(R(x), R(y - u * 5), u > 0.55 ? 3 : 2, u > 0.55 ? 3 : 2);
      }
      b.restore();
      b.globalAlpha = 0.5 * out;
      b.fillStyle = '#c8b890';
      b.fillRect(R(h.x - h.w), R(h.y - h.h), R(h.w * 2), R(h.h * 2));
      b.globalAlpha = 0.55 * out;
      b.fillStyle = '#8a7a58';
      for (let i = -3; i <= 3; i++) {
        b.fillRect(R(h.x + (i * h.w) / 3.5), R(h.y - h.h), 1, R(h.h * 2));
        b.fillRect(R(h.x - h.w), R(h.y + (i * h.h) / 3.5), R(h.w * 2), 1);
      }
      b.globalAlpha = out;
      b.strokeStyle = hot ? HD_HOT() : Z_RED;
      b.lineWidth = 2;
      b.strokeRect(R(h.x - h.w), R(h.y - h.h), R(h.w * 2), R(h.h * 2));
      /* 뱀이 도는 두 겹 길 */
      for (const z of [0.86, 0.46]) {
        const w = h.w * z,
          q = h.h * z;
        for (const [x0, y0, x1, y1] of [
          [-w, -q, w, -q],
          [w, -q, w, q],
          [w, q, -w, q],
          [-w, q, -w, -q]
        ])
          dashLine(h.x + x0, h.y + y0, h.x + x1, h.y + y1, '#ffb84a', 3, 5, z > 0.5 ? 40 : -30);
      }
      DAIS_SNAKES.forEach(([, , len], i) => {
        for (let j = Math.floor(len / 8); j >= 0; j--) {
          const [x, y] = daisSeg(h, i, j, h.t);
          blitPic(bitPic(j ? 'tgseg' : 'tghead', j), x, y - (j ? 1 : 3), 0, (hot ? 1 : 0.35 + k * 0.5) * out);
        }
      });
      b.globalAlpha = 1;
    }
  ],
  /* 밀물: 찰 곳은 붉은 줄, 물은 마루에 거품 */
  tide: [
    h => {
      const c = Math.cos(h.a),
        s = Math.sin(h.a),
        P = G.P,
        p0 = P.x * c + P.y * s,
        at = d => [P.x + c * (d - p0), P.y + s * (d - p0)];
      if (h.t < h.on) {
        const k = h.t / h.on,
          [x, y] = at(h.c);
        b.globalAlpha = 0.16 + 0.16 * k;
        b.fillStyle = dith('#ff4a3a', true);
        halfPlane(x, y, h.a, -(W + H), 0);
        b.fill();
        b.globalAlpha = 1;
        b.fillStyle = k > 0.6 ? HD_HOT() : Z_RED;
        b.beginPath();
        zPxl(x - s * 300, y + c * 300, x + s * 300, y - c * 300);
        zPxl(x - s * 300 + c, y + c * 300 + s, x + s * 300 + c, y - c * 300 + s);
        b.fill();
        for (let i = -3; i <= 3; i++) bigArrow(x - s * i * 46 - c * 20, y + c * i * 46 - s * 20, h.a, 7, '#7fd0f4');
        return;
      }
      const f = tideFront(h, h.t),
        [x, y] = at(f),
        ebb = h.t - h.on > 1.15;
      b.globalAlpha = 0.62;
      b.fillStyle = '#1f5f96';
      halfPlane(x, y, h.a, -(W + H), 0);
      b.fill();
      b.globalAlpha = 0.5;
      b.fillStyle = dith('#5fb0dc', true);
      halfPlane(x, y, h.a, -60, 0);
      b.fill();
      b.globalAlpha = 1;
      /* 물마루: 어두운 테 → 푸른 살 → 흰 거품. 물 쪽으로 살짝 뒤에 물결 두 줄 */
      const crest = [];
      for (let i = -26; i <= 26; i++) {
        const u = i * 10.5,
          w = Math.sin(i * 1.7 + G.time * 6) * 3.4 + Math.sin(i * 0.6 - G.time * 3) * 3;
        crest.push([x - s * u + c * w, y + c * u + s * w, (ebb ? 4.4 : 6.6) + ((((i * 7) % 5) + 5) % 5) * 0.5]);
      }
      for (const [o, z, col] of [
        [1, 2, '#0b2440'],
        [-1, 1.1, '#5fb0dc'],
        [-3, 0.2, '#bfeaff'],
        [1.4, -1.8, '#ffffff']
      ]) {
        b.fillStyle = col;
        b.beginPath();
        for (const [X, Y, r] of crest) {
          b.moveTo(X + c * o + r + z, Y + s * o);
          b.arc(X + c * o, Y + s * o, Math.max(1.5, r + z), 0, TAU);
        }
        b.fill();
      }
      b.fillStyle = '#8fd4f0';
      for (let j = 1; j < 4; j++)
        for (let i = -26; i <= 26; i += 3) {
          const u = i * 10.5 + j * 9,
            v = -14 * j - Math.sin(i + G.time * 4 + j) * 3;
          b.beginPath();
          zPxl(x - s * u + c * v, y + c * u + s * v, x - s * (u + 13) + c * v, y + c * (u + 13) + s * v);
          b.fill();
        }
    }
  ],
  /* 천 리 몸: 마디가 흘러간다 */
  wall: [
    h => {
      const n = 13,
        a = clamp((h.life - h.t) / 0.25, 0, 1),
        sh = (h.t * 210) % n;
      for (let d = sh - n; d < h.len; d += n)
        if (d > 0) {
          const u = Math.sin(d * 0.045 + h.t * 7) * 2.4;
          blitPic(
            bitPic('cesg'),
            h.x + Math.cos(h.a) * d - Math.sin(h.a) * u,
            h.y + Math.sin(h.a) * d + Math.cos(h.a) * u,
            0,
            a
          );
        }
      const d = Math.min(h.len, h.t * 900);
      if (d < h.len)
        blitPic(bitPic('cehead'), h.x + Math.cos(h.a) * d, h.y + Math.sin(h.a) * d - 4, 0, a, Math.cos(h.a) < 0);
    }
  ],
  /* 곧은 눈빛 */
  gaze: [
    h => (h.t < h.on ? drawBeamAhead(h) : drawBeam(h, 1)),
    h => overBody(h.e, () => (h.t < h.on ? drawBeamAhead(h) : drawBeam(h, 0.6)))
  ],
  twin: [
    h => drawTwin(h, 1),
    /* 솟은 몸은 퇴마사 위로 지나간다 */
    h => {
      overBody(h.e, () => drawTwin(h, 0.6));
      const al = h.t >= h.on ? clamp((h.life - h.t) / 0.3, 0, 1) : 0.3 + 0.5 * (h.t / h.on);
      TWIN_GAP.forEach(([g0, g1], i) => {
        const a = twinAng(h, i, h.t);
        for (let d = g0; d <= g1; d += 7) {
          const up = Math.sin(((d - g0) / (g1 - g0)) * Math.PI) * 26;
          blitPic(bitPic('bysg'), h.e.x + Math.cos(a) * d, h.e.y + Math.sin(a) * d - up, 0, al);
        }
        blitPic(
          bitPic('byhead'),
          h.e.x + Math.cos(a) * TWIN_LEN,
          h.e.y + Math.sin(a) * TWIN_LEN - 3,
          0,
          al,
          Math.cos(a) < 0
        );
      });
    }
  ],
  /* 구르는 바퀴 둘레의 바람 */
  wheel: [
    h => {
      if (h.t < h.on) return;
      b.globalAlpha = 0.8;
      for (let i = 0; i < 3; i++)
        pxRing(h.e.x, h.e.y - 14, 24 + i * 3, 24 + i * 3, i ? '#fff0c0' : '#e0c070', G.time * 60 + i * 4, 9, 4);
      b.globalAlpha = 1;
    }
  ],
  /* 등 뒤의 얼음 벽 */
  icewall: [
    h => {
      const k = clamp(h.t / h.on, 0, 1),
        x0 = G.P.x - W * 0.6;
      b.globalAlpha = 0.25 + 0.4 * k;
      b.fillStyle = '#2c4a72';
      b.fillRect(R(x0), R(h.y), R(W * 1.2), R(H));
      b.globalAlpha = 1;
      const st = 15;
      for (let x = Math.floor(x0 / st) * st; x < x0 + W * 1.2; x += st)
        blitPic(bitPic('icespike'), x, h.y + 6 + (1 - k) * 18 + (((x / st) | 0) % 2) * 3, 0, 0.35 + 0.65 * k);
      b.fillStyle = h.t >= h.on ? HD_HOT() : Z_RED;
      b.fillRect(R(x0), R(h.y), R(W * 1.2), 1);
      /* 눈발: 센 바람에는 길고 빠르게 */
      const g = h.e.gust,
        L = g ? 17 : 5,
        sp = g ? 420 : 150;
      b.fillStyle = '#e8f6ff';
      b.globalAlpha = g ? 0.75 : 0.5;
      for (let i = 0; i < (LOW ? 16 : g ? 52 : 34); i++) {
        const X = x0 + hash(i, 21) * W * 1.2,
          Y = G.P.y - H * 0.6 + ((hash(i, 5) * 997 + G.time * sp * (0.8 + hash(i, 8) * 0.5)) % (H * 1.2));
        if (Y < h.y) b.fillRect(R(X), R(Y), 1, L);
      }
      b.globalAlpha = 1;
    }
  ]
};
/* (x, y)에서 a쪽으로 길이 L, 폭 w인 네모 길 */
function rotRect(x, y, a, L, w) {
  const c = Math.cos(a),
    s = Math.sin(a),
    h = w / 2;
  b.beginPath();
  b.moveTo(x - s * h, y + c * h);
  b.lineTo(x + c * L - s * h, y + s * L + c * h);
  b.lineTo(x + c * L + s * h, y + s * L - c * h);
  b.lineTo(x + s * h, y - c * h);
  b.closePath();
}
const drawHaz = top => {
  for (const h of G.haz) if (HZ[h.k][top]) HZ[h.k][top](h);
};

/* ======================= 규칙 ======================= RD[k] = [바닥, 위] */
const RD = {
  ice: [
    R0 => {
      const k = clamp(R0.t / R0.on, 0, 1),
        a = Math.min(1, (R0.life - R0.t) / 0.5),
        P = G.P;
      b.save();
      /* 번지는 동안에만 둥글다. 다 번지면 온 땅이 얼음이다 */
      if (k < 1) {
        b.beginPath();
        b.arc(R0.ox, R0.oy, 20 + k * (W + H) * 0.7, 0, TAU);
        b.clip();
      }
      b.globalAlpha = 0.34 * a;
      b.fillStyle = '#bfe4fa';
      b.fillRect(...vrect());
      b.globalAlpha = 0.55 * a;
      b.fillStyle = '#ffffff';
      /* 땅에 붙은 얼음 결 */
      const S = 46,
        x0 = Math.floor((P.x - W * 0.6) / S),
        y0 = Math.floor((P.y - H * 0.6) / S);
      b.beginPath();
      for (let i = x0; i < x0 + (W * 1.2) / S + 1; i++)
        for (let j = y0; j < y0 + (H * 1.2) / S + 1; j++) {
          /* 금 하나: 꺾이며 뻗는 세 마디와 곁가지 */
          const h = hash(i, j);
          if (h < 0.3) continue;
          let x = (i + h) * S,
            y = (j + hash(j, i)) * S,
            a = h * 40;
          for (let k = 0; k < 3; k++) {
            const L = 6 + hash(i + k, j) * 9,
              X = x + Math.cos(a) * L,
              Y = y + Math.sin(a) * L * 0.8;
            zPxl(x, y, X, Y);
            if (k === 1) zPxl(x, y, x + Math.cos(a + 0.9) * 7, y + Math.sin(a + 0.9) * 6);
            [x, y, a] = [X, Y, a + (hash(j + k, i) - 0.5) * 1.7];
          }
        }
      b.fill();
      b.restore();
      b.globalAlpha = 1;
    },
    /* 미끄러지는 쪽 */
    R0 => {
      const v = Math.hypot(R0.vx, R0.vy);
      if (R0.t < R0.on || v < 16) return;
      const a = Math.atan2(R0.vy, R0.vx),
        P = G.P;
      b.globalAlpha = 0.8;
      for (let i = 1; i < 4; i++)
        tugArrow(P.x + Math.cos(a) * (8 + i * v * 0.12), P.y + 2 + Math.sin(a) * (8 + i * v * 0.12), a, '#d8f4ff');
      b.globalAlpha = 1;
    }
  ],
  heat: [
    R0 => {
      const k = clamp(R0.t / R0.on, 0, 1) * Math.min(1, (R0.life - R0.t) / 0.4),
        L = W + H;
      for (const [s, col, dot] of [
        [1, '#e0561c', '#ffb04a'],
        [-1, '#3a78c0', '#d8f0ff']
      ]) {
        b.globalAlpha = 0.34 * k;
        b.fillStyle = col;
        halfPlane(R0.x, R0.y, R0.a, 0, s * L);
        b.fill();
        b.globalAlpha = 0.24 * k;
        b.fillStyle = dith(dot, true);
        b.fill();
      }
      /* 가운데 줄 */
      const c = Math.cos(R0.a),
        s = Math.sin(R0.a);
      b.globalAlpha = k;
      dashLine(R0.x - s * 260, R0.y + c * 260, R0.x + s * 260, R0.y - c * 260, '#fff6d8', 6, 3, 20);
      dashLine(R0.x - s * 260 + c, R0.y + c * 260 + s, R0.x + s * 260 + c, R0.y - c * 260 + s, '#fff6d8', 6, 3, 20);
      /* 눈과 불티 */
      for (let i = 0; i < (LOW ? 14 : 34); i++) {
        const v = (hash(i, 7) + G.time * (0.12 + hash(i, 3) * 0.12)) % 1,
          x = G.P.x + (hash(i, 1) - 0.5) * W,
          y0 = G.P.y - H / 2,
          hot = heatSide(R0, x, y0 + v * H) > 0,
          y = hot ? y0 + (1 - v) * H : y0 + v * H;
        if (heatSide(R0, x, y) > 0 !== hot) continue;
        b.globalAlpha = 0.8 * k;
        b.fillStyle = hot ? (i % 2 ? '#ffd24a' : '#ff8a3a') : '#ffffff';
        b.fillRect(R(x + Math.sin(G.time * 2 + i) * 4), R(y), 2, 2);
      }
      b.globalAlpha = 1;
    },
    /* 머리 위의 추위와 더위 */
    R0 => {
      const P = G.P,
        w = 38,
        x = R(P.x - w / 2),
        y = R(P.y - 44),
        hot = Math.abs(R0.v) > 0.62 && Math.floor(G.time * 9) % 2;
      b.fillStyle = '#14101c';
      b.fillRect(x - 2, y - 2, w + 4, 9);
      for (let i = 0; i < w; i++) {
        const u = (i / (w - 1)) * 2 - 1;
        b.fillStyle =
          u < -0.6 ? '#3f8ae0' : u < -0.15 ? '#8fc8f4' : u < 0.15 ? '#f4f0dc' : u < 0.6 ? '#ffb04a' : '#e8401c';
        b.fillRect(x + i, y, 1, 5);
      }
      const m = R(P.x + (R0.v * w) / 2);
      b.fillStyle = hot ? '#ff3a2a' : '#ffffff';
      b.fillRect(m - 2, y - 4, 4, 13);
      b.fillStyle = '#14101c';
      b.fillRect(m - 1, y - 2, 2, 9);
      b.drawImage(bitPic('snow').n, x - 14, y - 4);
      b.drawImage(bitPic('ember').n, x + w + 3, y - 6);
    }
  ],
  /* 밀려날 자리: 발밑에서 그곳까지의 화살과 발자국 */
  shout: [
    R0 => {
      if (R0.t >= R0.at) return;
      const P = G.P,
        [x, y] = shoutTo(R0, P.x, P.y),
        a = Math.atan2(y - P.y, x - P.x),
        bad = G.warns.some(w => w.kind === 'arc' && w.dmg && arcHit(w, x, y, P.r));
      dashLine(P.x, P.y, x, y, bad ? '#ff5a4a' : '#ffe08a', 5, 3, 60);
      bigArrow(x - Math.cos(a) * 12, y - Math.sin(a) * 12, a, 7, bad ? '#ff5a4a' : '#ffe08a');
      pxRing(x, y, 9, 6, bad ? '#ff5a4a' : '#ffe08a', G.time * 8, 0, 0);
      blitPic(bitPic('sole'), x, y, 0, 1);
    }
  ],
  flow: [
    R0 => {
      const P = G.P,
        k = clamp(R0.t / R0.on, 0, 1) * Math.min(1, (R0.life - R0.t) / 0.5),
        n0 = flowRow(R0, P.y - H * 0.55),
        n1 = flowRow(R0, P.y + H * 0.55),
        x0 = P.x - W * 0.6;
      for (let n = n0; n <= n1; n++) {
        const v = flowV(R0, n),
          y = R0.y + (n - 0.5) * FLOW_H;
        b.globalAlpha = 0.5 * k;
        b.fillStyle = v > 0 ? '#2c76aa' : '#245a8c';
        b.fillRect(R(x0), R(y), R(W * 1.2), FLOW_H);
        b.globalAlpha = 0.85 * k;
        b.fillStyle = '#c8f0ff';
        for (let i = 0; i < 6; i++) {
          const L = W * 1.2 + 40,
            u = (((hash(i, n) * L + G.time * v * 1.5 - x0) % L) + L) % L;
          b.fillRect(R(x0 + u - 20), R(y + 5 + ((i * 11) % (FLOW_H - 8))), 7 + (i % 3) * 4, 1);
        }
        b.globalAlpha = 0.6 * k;
        for (let x = Math.floor(x0 / 74) * 74; x < x0 + W * 1.2; x += 74)
          tugArrow(x + ((G.time * v) % 74), y + FLOW_H / 2, v > 0 ? 0 : Math.PI, '#ffffff');
        b.globalAlpha = 0.5 * k;
        b.fillStyle = '#e8fbff';
        b.beginPath();
        for (let x = Math.floor(x0 / 8) * 8; x < x0 + W * 1.2; x += 8)
          b.rect(R(x), R(y + Math.sin(x * 0.2 + G.time * 3) * 1.5), 4, 1);
        b.fill();
      }
      b.globalAlpha = 1;
    }
  ],
  swirl: [
    R0 => {
      const k = clamp(R0.t / R0.on, 0, 1) * Math.min(1, (R0.life - R0.t) / 0.5);
      b.globalAlpha = 0.42 * k;
      b.fillStyle = '#1f5f96';
      b.beginPath();
      b.arc(R0.x, R0.y, SWIRL_R, 0, TAU);
      b.fill();
      for (let arm = 0; arm < 5; arm++)
        for (let i = 0; i < 40; i++) {
          const u = i / 40,
            r = 16 + u * 150,
            a = (arm / 5) * TAU + R0.dir * (G.time * 1.3 - u * 4.2);
          b.globalAlpha = (0.75 - u * 0.5) * k;
          b.fillStyle = i % 3 ? '#8fd4f0' : '#ffffff';
          b.fillRect(R(R0.x + Math.cos(a) * r), R(R0.y + Math.sin(a) * r * 0.94), 5, 2);
        }
      b.globalAlpha = k;
      b.fillStyle = '#0b2440';
      b.beginPath();
      b.arc(R0.x, R0.y, 15, 0, TAU);
      b.fill();
      b.globalAlpha = 1;
    }
  ],
  ferry: [
    R0 => {
      const up = clamp((R0.t - R0.on + 0.9) / 0.9, 0, 1) * Math.min(1, (R0.life - R0.t) / 0.4),
        P = G.P,
        x0 = P.x - W * 0.6,
        y0 = P.y - H * 0.6;
      b.globalAlpha = 0.68 * up;
      b.fillStyle = '#1f5f96';
      b.fillRect(...vrect());
      b.globalAlpha = 0.4 * up;
      b.fillStyle = dith('#5fb0dc', true);
      b.fillRect(...vrect());
      b.globalAlpha = 0.8 * up;
      b.fillStyle = '#c8f0ff';
      for (let i = 0; i < 46; i++) {
        const x = x0 + ((hash(i, 2) * W * 1.2 + G.time * 14) % (W * 1.2)),
          y = y0 + hash(i, 5) * H * 1.2;
        b.fillRect(R(x), R(y + Math.sin(G.time * 2 + i) * 2), 5 + (i % 3) * 3, 1);
      }
      if (up < 1 && Math.floor(G.time * 8) % 2 && R0.t < R0.on) {
        b.globalAlpha = 0.14;
        b.fillStyle = '#ff3a2a';
        b.fillRect(...vrect());
      }
      b.globalAlpha = 1;
      for (const l of R0.L) {
        if (R0.t < l.a - 1.3 || R0.t > l.s + 0.5) continue;
        const [x, y] = boatAt(R0, l, R0.t),
          left = l.s - R0.t,
          cr = left < 1.05,
          sink = clamp(-left / 0.5, 0, 1),
          sh = cr && left > 0 ? Math.sin(G.time * 50) * 1.4 : 0;
        b.save();
        b.translate(R(x + sh), R(y + sink * 12));
        b.globalAlpha = 1 - sink;
        const s = bitPic('boat', cr ? 1 : 0),
          pd = s.pad || 0;
        b.drawImage(s.n, R(-s.w / 2) - pd, R(-s.hgt / 2) - pd - 2, s.w + pd * 2, s.hgt + pd * 2);
        b.restore();
        b.globalAlpha = 1 - sink;
        pxRing(
          x,
          y,
          BOAT[0],
          BOAT[1],
          cr ? (Math.floor(G.time * 10) % 2 ? '#ff5a4a' : '#ffb04a') : '#ffd070',
          G.time * 8,
          5,
          3
        );
        b.globalAlpha = 1;
      }
    }
  ],
  pits: [
    R0 => {
      const left = R0.life - R0.t;
      for (const l of R0.L) {
        if (l.ok) {
          blitPic(bitPic('heap'), l.x, l.y - 5 - Math.max(0, 6 - (R0.t - l.ok) * 40), 0, Math.min(1, left / 0.3));
          continue;
        }
        const k = clamp(R0.t / 0.4, 0, 1),
          hot = left < 1.2 && Math.floor(G.time * 10) % 2;
        b.globalAlpha = 0.9 * k;
        b.fillStyle = '#17100a';
        b.beginPath();
        b.ellipse(R(l.x), R(l.y), PIT_R * k, PIT_R * 0.8 * k, 0, 0, TAU);
        b.fill();
        b.fillStyle = '#4a3018';
        b.beginPath();
        b.ellipse(R(l.x), R(l.y + 3), PIT_R * 0.7 * k, PIT_R * 0.5 * k, 0, 0, TAU);
        b.fill();
        b.globalAlpha = 1;
        pxRing(l.x, l.y, PIT_R + 2, PIT_R * 0.8 + 2, hot ? '#ff5a3a' : '#ffd070', G.time * 9, 5, 3);
        /* 남은 때: 줄어드는 고리 */
        pxRing(
          l.x,
          l.y,
          PIT_R + 5 + 16 * (left / R0.life),
          (PIT_R + 5 + 16 * (left / R0.life)) * 0.8,
          hot ? '#ff5a3a' : '#ffe8a8',
          0,
          0,
          0
        );
        bigArrow(l.x, l.y - 22 + Math.sin(G.time * 6) * 3, Math.PI / 2, 6, hot ? '#ff8a6a' : '#ffe08a');
      }
    },
    /* 화면 밖 구덩이는 가장자리에서 가리킨다 */
    R0 => {
      const P = G.P;
      for (const l of R0.L) {
        if (l.ok || (Math.abs(l.x - P.x) < W / 2 - 14 && Math.abs(l.y - P.y) < H / 2 - 14)) continue;
        const a = Math.atan2(l.y - P.y, l.x - P.x);
        bigArrow(P.x + Math.cos(a) * 30, P.y + Math.sin(a) * 30, a, 6, '#ffe08a');
      }
    }
  ],
  /* 걸어온 길이 곧을수록 붉어진다 */
  straight: [
    R0 => {
      if (R0.a === null) return;
      const P = G.P,
        x = P.x - Math.cos(R0.a) * R0.len,
        y = P.y - Math.sin(R0.a) * R0.len,
        k = clamp(R0.len / R0.max, 0, 1),
        col = k < 0.4 ? '#fff6d8' : k < 0.72 ? '#ffb84a' : '#ff4a2a';
      if (R0.len < 5) return;
      b.globalAlpha = 0.85;
      b.fillStyle = '#1c0e08';
      rotRect(x, y + 3, R0.a, R0.len, 7);
      b.fill();
      b.fillStyle = col;
      rotRect(x, y + 3, R0.a, R0.len, 4);
      b.fill();
      b.globalAlpha = 1;
      if (k > 0.5) bigArrow(P.x + Math.cos(R0.a) * 18, P.y + 3 + Math.sin(R0.a) * 18, R0.a, 5 + k * 3, col);
    }
  ],
  /* 춤판과 차례표 */
  score: [
    R0 => {
      const k = Math.min(1, R0.t / 0.3, (R0.life - R0.t) / 0.2);
      b.globalAlpha = 0.7 * k;
      pxRing(R0.x, R0.y, 42, 42, '#ffd070', G.time * 6, 6, 3);
      b.fillStyle = '#ffd070';
      for (let i = -60; i <= 60; i += 5) {
        b.fillRect(R(R0.x + i), R(R0.y), 2, 1);
        b.fillRect(R(R0.x), R(R0.y + i), 1, 2);
      }
      b.globalAlpha = 1;
    },
    R0 => {
      const n = R0.seq.length,
        w = 24,
        x0 = clamp(R0.x, G.P.x - W / 2 + (n * w) / 2 + 6, G.P.x + W / 2 - (n * w) / 2 - 6) - (n * w) / 2,
        y = scoreY(R0),
        k = Math.min(1, R0.t / 0.2),
        next = scoreNow(R0);
      b.globalAlpha = k;
      b.fillStyle = '#14101c';
      b.fillRect(R(x0 - 3), R(y - 13), n * w + 6, 27);
      b.fillStyle = '#efe6d2';
      b.fillRect(R(x0 - 1), R(y - 11), n * w + 2, 23);
      for (let i = 0; i < n; i++) {
        const X = R(x0 + i * w),
          Y = R(y - 11),
          now = i === next && R0.t > R0.lead * 0.6,
          past = i < next;
        if (now) {
          b.fillStyle = Math.floor(G.time * 8) % 2 ? '#ffd24a' : '#ffb04a';
          b.fillRect(X, Y, w, 23);
        }
        b.globalAlpha = past ? 0.3 : 1;
        danceIcon(R0.seq[i], X + 3, Y + 2.5, 18);
        b.globalAlpha = 1;
      }
    }
  ]
};
/* 차례표의 높이: 머리 위. 위쪽의 시계와 체력 막대에 가리면 그 아래로, 그래서 머리에 닿으면(눕힌 휴대폰) 발밑으로.
   위쪽 표시의 높이는 차례표마다, 그리고 화면을 돌렸을 때 한 번씩만 잰다 */
let scoreHud = {};
function scoreY(R0) {
  const P = G.P;
  if (scoreHud.r !== R0 || scoreHud.w !== W) {
    const top = cvs.getBoundingClientRect().top,
      low = ['.hudrow .center', '#bossbar']
        .map(s => $(s).getBoundingClientRect())
        .map(r => (r.height ? r.bottom - top : 0));
    scoreHud = {r: R0, w: W, low: Math.max(...low) / S};
  }
  const up = Math.max(R0.y - 92, P.y - H / 2 + scoreHud.low + 17);
  return up < P.y - 50 ? up : Math.min(R0.y + 62, P.y + H / 2 - 18);
}
/* 춤사위 하나의 그림: 붉은 데가 다치는 곳 */
function danceIcon(m, x, y, s) {
  b.fillStyle = '#c8b894';
  b.fillRect(R(x), R(y), s, s);
  b.fillStyle = '#d8301c';
  const h = s / 2;
  if (m === 'L') b.fillRect(R(x), R(y), h, s);
  else if (m === 'R') b.fillRect(R(x + h), R(y), h, s);
  else if (m === 'U') b.fillRect(R(x), R(y), s, h);
  else if (m === 'D') b.fillRect(R(x), R(y + h), s, h);
  else {
    if (m === 'O') b.fillRect(R(x), R(y), s, s);
    b.fillStyle = m === 'O' ? '#f4ecd4' : '#d8301c';
    b.beginPath();
    b.arc(x + h, y + h, h * 0.52, 0, TAU);
    b.fill();
  }
  b.fillStyle = '#2a1a14';
  b.fillRect(R(x + h - 1), R(y + h - 1), 2, 2);
}
const drawRule = top => {
  const r = G.rule;
  if (r && RD[r.k][top]) RD[r.k][top](r);
};

/* ---------- 등불의 새 모습 ---------- 뒤집힌 자루(원 안만 안전) · 날개 밑 · 밤의 등불 */
function drawFlip(J, k) {
  const red = J.wing ? '30,52,86' : '120,22,10';
  b.beginPath();
  wholeView();
  for (const l of J.L) {
    b.moveTo(l.x + l.r, l.y);
    b.arc(l.x, l.y, l.r, 0, TAU, true);
  }
  b.fillStyle = `rgba(${red},${0.2 + k * 0.34})`;
  b.fill();
  b.fillStyle = dith(J.wing ? '#a8d4f4' : '#ff7a3a', true);
  b.globalAlpha = 0.16 + k * 0.3;
  b.fill();
  b.globalAlpha = 1;
  for (const l of J.L) {
    b.fillStyle = 'rgba(255,236,170,0.24)';
    b.beginPath();
    b.arc(l.x, l.y, l.r, 0, TAU);
    b.fill();
    pxRing(l.x, l.y, l.r, l.r, '#fff2c0', 0, 0, 0);
    pxRing(l.x, l.y, l.r + 3, l.r + 3, '#ffd070', G.time * 8, 5, 3);
  }
  /* 쏟아질 얼음 가시: 때가 가까울수록 내려온다 */
  if (J.wing && J.t < 0.55)
    for (let i = 0; i < 26; i++) {
      const x = G.P.x + (hash(i, 4) - 0.5) * W,
        y = G.P.y + (hash(i, 9) - 0.5) * H - (J.t / 0.55) * 150;
      blitPic(bitPic('icequill'), x, y, Math.PI / 2, 0.9);
    }
}

/* ---------- 물건의 움직임을 더함 ---------- */
Object.assign(BIT_DRAW, {
  /* 줄 전체가 갈 쪽: 음표마다 작은 화살, 퇴마사 곁에 큰 화살(금빛 = 지금, 흰빛 = 다음) */
  dance(f) {
    const o = f.o,
      P = G.P,
      now = o.a,
      left = f.on.kt / ez(1.12),
      c = Math.cos(now),
      s = Math.sin(now);
    b.globalAlpha = 0.85;
    for (const q of G.ebul) if (q.o === o) chev(q.x + c * 14, q.y + s * 14, now, '#ffd070');
    b.globalAlpha = 1;
    const j = 2 * Math.sin(G.time * 12);
    bigArrow(P.x + c * (24 + j), P.y - 4 + s * (24 + j), now, 8, '#ffd24a');
    if (f.on.k && o.b1 !== undefined && left < 0.5 && f.on.k < 8) {
      b.globalAlpha = 0.9;
      bigArrow(P.x + Math.cos(o.b1) * 40, P.y - 4 + Math.sin(o.b1) * 40, o.b1, 5, '#ffffff');
      b.globalAlpha = 1;
    }
  },
  /* 멈춘 눈마다 다음에 나아갈 자리까지 점선 */
  lids(f) {
    if (f.o.go) return;
    b.fillStyle = '#ffb84a';
    b.globalAlpha = 0.4 + 0.5 * clamp(1 - f.on.kt / ez(1.12), 0, 1);
    b.beginPath();
    for (const q of G.ebul) {
      if (q.o !== f.o) continue;
      const c = Math.cos(q.ta),
        s = Math.sin(q.ta);
      for (let d = 15; d < eyeStep(); d += 9) b.rect(R(q.x + c * d), R(q.y + s * d), 2, 1);
    }
    b.fill();
    b.globalAlpha = 1;
  },
  /* 머리 위를 도는 별: 지쳐 멈춘 동안 */
  daze(f, u) {
    const e = f.on,
      y = e.y - bossNow(e).hgt * 0.82 - (e.hop || 0);
    for (let i = 0; i < 4; i++) {
      const a = u * 5 + (i / 4) * TAU;
      b.fillStyle = i % 2 ? '#ffe08a' : '#ffffff';
      const X = R(e.x + Math.cos(a) * 20),
        Y = R(y + Math.sin(a) * 6);
      b.fillRect(X - 2, Y, 5, 1);
      b.fillRect(X, Y - 2, 1, 5);
    }
  },
  /* 포물선으로 던진다 */
  lob(f, u, s) {
    const k = u / f.life;
    blitPic(s, f.x + (f.x1 - f.x) * k, f.y + (f.y1 - f.y) * k - Math.sin(k * Math.PI) * 56, u * 7, 1);
  },
  /* 꾸짖는 소리가 퍼진다 */
  shout(f, u) {
    const k = u / f.life;
    b.globalAlpha = 1 - k;
    for (let i = 0; i < 3; i++) {
      const r = 20 + k * 200 - i * 14;
      if (r > 6) pxRing(f.on.x + f.x, f.on.y + f.y, r, r * 0.86, i % 2 ? '#ffe0a0' : '#ffffff', 0, 0, 0);
    }
  },
  /* 발톱 자국 셋: at초에 a쪽으로 긋는다 */
  claw(f, u) {
    const k = clamp((u - f.at) / 0.1, 0, 1);
    if (!k) return;
    b.globalAlpha = clamp(1 - (u - f.at - 0.06) / 0.2, 0, 1);
    const c = Math.cos(f.a),
      s = Math.sin(f.a);
    for (const o of [-15, 0, 15])
      for (const [w, col] of [
        [6, '#ff5a3a'],
        [2.4, '#ffffff']
      ]) {
        b.fillStyle = col;
        b.beginPath();
        b.moveTo(f.x - c * 58 - s * o, f.y - s * 58 + c * o);
        b.quadraticCurveTo(
          f.x - s * (o + w),
          f.y + c * (o + w),
          f.x - c * 58 + c * 116 * k - s * o,
          f.y - s * 58 + s * 116 * k + c * o
        );
        b.quadraticCurveTo(f.x - s * (o - w), f.y + c * (o - w), f.x - c * 58 - s * o, f.y - s * 58 + c * o);
        b.fill();
      }
  },
  /* 수풀 한 포기: 숨은 곳이 흔들리고, 튀어나오기 전에 눈이 빛난다 */
  reed(f, u) {
    const l = f.on,
      sh = l.shake > G.time,
      s = bitPic('reeds', sh ? Math.floor(G.time * 14) : 0),
      a = clamp(Math.min(u / 0.2, (f.life - u) / 0.2), 0, 1);
    blitPic(s, l.x + (sh ? Math.sin(G.time * 40) * 1.5 : 0), l.y - 16, 0, a);
    if (l.eyes > G.time)
      for (const d of [-5, 5]) {
        b.fillStyle = '#1a0c08';
        b.fillRect(R(l.x + d - 3), R(l.y - 17), 6, 5);
        b.fillStyle = Math.floor(G.time * 12) % 2 ? '#ffe060' : '#ff8a3a';
        b.fillRect(R(l.x + d - 2), R(l.y - 16), 4, 3);
      }
  },
  /* 수풀에서 수풀로 옮겨 간 흙먼지 */
  dust(f, u) {
    const k = u / f.life;
    for (let i = 0; i < 9; i++) {
      const q = k - i * 0.05;
      if (q < 0) continue;
      b.globalAlpha = 0.8 - i * 0.08;
      b.fillStyle = i % 2 ? '#c8b070' : '#8ab04a';
      b.fillRect(R(f.x + (f.x1 - f.x) * q + Math.sin(i * 3) * 3), R(f.y + (f.y1 - f.y) * q - 2 - (i % 3) * 2), 4, 3);
    }
  },
  /* 매달린 경돌: 울리는 순간 하얗게 */
  chime(f, u) {
    const hit = u > f.at,
      k = clamp((f.at - u) / 1, 0, 1),
      s = bitPic('chime', hit || (k > 0 && k < 1 && Math.floor(G.time * 12) % 2) ? 1 : 0),
      a = clamp(Math.min(u / 0.2, (f.life - u) / 0.2), 0, 1);
    b.save();
    b.translate(R(f.x), R(f.y));
    if (f.flip) b.scale(1, -1);
    b.rotate(Math.sin(G.time * (hit ? 30 : 3) + f.n) * (hit ? 0.12 : 0.05));
    b.globalAlpha = a;
    const p = s.pad || 0;
    b.drawImage(s.n, R(-s.w / 2) - p, R(-s.hgt * 0.36) - p, s.w + p * 2, s.hgt + p * 2);
    b.restore();
  },
  /* 방패: 안전한 쪽에 선다 */
  guard(f, u, s) {
    const r = 82 * Math.min(1, u / 0.2),
      x = f.on.x + Math.cos(f.a) * r,
      y = f.on.y + Math.sin(f.a) * r;
    pxRing(x, y + 2, 20, 9, '#ffd070', G.time * 8, 5, 3);
    blitPic(s, x, y - 22, 0, clamp((f.life - u) / 0.15, 0, 1));
  },
  /* 도끼: 반 바퀴(또는 한 바퀴)를 휩쓴다. 앞의 것은 뒤로 젖힌 채 기다린다 */
  axe(f, u) {
    const s = bitPic('axe'),
      q = clamp((u - f.at + 0.12) / 0.22, 0, 1),
      d = f.dir || 1,
      a = f.spin ? f.a + q * TAU : f.a - d * (Math.PI / 2) + d * Math.PI * q,
      r = 96;
    if (q > 0)
      for (let i = 0; i < 12; i++) {
        const b1 = a - d * i * 0.07 * q;
        b.globalAlpha = 0.5 * (1 - i / 12);
        b.fillStyle = i % 2 ? '#ff8a2a' : '#ffe08a';
        b.beginPath();
        b.arc(f.on.x + Math.cos(b1) * r, f.on.y - 8 + Math.sin(b1) * r, 7 - i * 0.4, 0, TAU);
        b.fill();
      }
    b.save();
    b.globalAlpha = clamp((f.life - u) / 0.15, 0, 1);
    b.translate(R(f.on.x + Math.cos(a) * 46), R(f.on.y - 8 + Math.sin(a) * 46));
    b.rotate(a + Math.PI / 2);
    b.drawImage(s.n, R(-s.w / 2), R(-s.hgt / 2), s.w, s.hgt);
    b.restore();
  }
});
/* 땅에 꽂힌 가시: 곧게 섰다가 날아갈 쪽으로 눕는다 */
function plantTurn(q) {
  if (q.fly) return turnTo(q.vx, q.vy);
  const k = clamp((q.u - q.on) / (q.go - q.on), 0, 1),
    up = -Math.PI / 2;
  return [up + Math.atan2(Math.sin(q.a - up), Math.cos(q.a - up)) * 0.72 * k, false];
}
/* 폭이 있는 길: 양옆의 주황 점선 */
function drawWide(w, k) {
  const c = Math.cos(w.a),
    s = Math.sin(w.a);
  b.globalAlpha = 0.6 + 0.4 * k;
  for (const o of [-w.w / 2, w.w / 2])
    dashLine(w.x - s * o, w.y + c * o, w.x + c * w.len - s * o, w.y + s * w.len + c * o, '#ffb84a', 5, 4);
  for (let d = 24; d < w.len; d += 46) tugArrow(w.x + c * d, w.y + s * d, w.a, '#ffb84a');
  b.globalAlpha = 1;
}
/* 네발짐승 탄: 뒤집기만 하고, 오르내릴 때 살짝 기운다 */
const beastTurn = q => {
  const s = Math.sin(q.ta) * 0.3;
  return Math.cos(q.ta) < 0 ? [-s, true] : [s, false];
};
/* 굽은 띠 경고 하나. w = 남은 마디 가운데 하나. 한 장면에 한 번만 그린다 */
function drawRibbon(w, pass) {
  const r = w.rib,
    key = G.time + pass * 0.0001;
  if (r.seen === key) return;
  r.seen = key;
  const P = r.P,
    n0 = w.n,
    k = clamp(1 - (w.t - n0 * r.st) / r.t, 0, 1),
    h = r.w / 2,
    N = P.length,
    hot = k > 0.6 && Math.floor(G.time * 16) % 2;
  if (!r.side)
    r.side = P.map((p, i) => {
      const a = P[Math.max(0, i - 1)],
        z = P[Math.min(N - 1, i + 1)],
        d = Math.hypot(z[0] - a[0], z[1] - a[1]) || 1;
      return [-(z[1] - a[1]) / d, (z[0] - a[0]) / d];
    });
  const pt = (i, o) => [P[i][0] + r.side[i][0] * o, P[i][1] + r.side[i][1] * o],
    band = (i0, i1) => {
      b.beginPath();
      for (let i = i0; i <= i1; i++) b.lineTo(...pt(i, h));
      for (let i = i1; i >= i0; i--) b.lineTo(...pt(i, -h));
      b.closePath();
      b.fill();
    },
    rail = (o, col, i1 = N - 1) => {
      b.fillStyle = col;
      b.beginPath();
      for (let i = n0; i < i1; i++) zPxl(...pt(i, o), ...pt(i + 1, o));
      b.fill();
    },
    tip = Math.min(N - 1, n0 + Math.ceil((N - 1 - n0) * k)),
    col = zHex(w.col, '#ff3a2a');
  if (pass < 2) {
    b.fillStyle = col;
    b.globalAlpha = 0.24;
    band(n0, N - 1);
    b.globalAlpha = 0.36;
    band(n0, tip);
  }
  b.globalAlpha = 1;
  if (pass === 1) return;
  rail(-1, '#ff9a3a', tip);
  rail(1, '#ff9a3a', tip);
  rail(0, '#fff0b0', tip);
  for (const s of [-1, 1]) {
    rail(s * (h + 1), Z_DARK);
    rail(s * h, hot ? Z_HOT : Z_RED);
  }
  for (let i = n0 + (Math.floor(G.time * 6) % 3); i < N - 1; i += 3) {
    const a = Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]);
    chev(P[i][0], P[i][1], a, Z_HOT);
  }
  const m = pt(N >> 1, 0);
  if (w.src === 'boss' && n0 < N >> 1) emblem('boss', m[0], m[1] - h - 6, 0.9);
}
