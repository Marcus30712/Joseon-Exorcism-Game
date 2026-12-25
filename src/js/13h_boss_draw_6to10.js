/* =================== v23.6 제6~10막 새 기술의 그림 ===================
   부채꼴·도넛 경고, 다치지 않는 길, 퇴마사에게 걸린 것, 비석의 그늘과 달빛. 규칙(08i)이 읽는 값을 그대로 읽어 그린다 */

/* ---------- 부채꼴과 도넛 ---------- */
function arcPath(w, r0, r1) {
  b.beginPath();
  if (w.h >= Math.PI) {
    b.arc(w.x, w.y, r1, 0, TAU);
    if (r0 > 0) {
      b.moveTo(w.x + r0, w.y);
      b.arc(w.x, w.y, r0, 0, TAU, true);
    }
    return;
  }
  b.arc(w.x, w.y, r1, w.a - w.h, w.a + w.h);
  if (r0 > 0) b.arc(w.x, w.y, r0, w.a + w.h, w.a - w.h, true);
  else b.lineTo(w.x, w.y);
  b.closePath();
}
/* 붉은 테 = 진짜 맞는 범위. 안쪽 테에서 바깥으로 차오르다 다 차면 터진다. pass는 drawWarn과 같다(1 바닥만 · 2 선만) */
function drawWarnArc(w, k, hot, pass) {
  const col = zHex(w.col, '#ff3a2a'),
    red = hot ? Z_HOT : Z_RED,
    full = w.h >= Math.PI;
  if (pass < 2) {
    b.fillStyle = col;
    b.globalAlpha = pass ? 0.3 : 0.16;
    arcPath(w, w.r0, w.r);
    b.fill();
    b.fillStyle = dith(col, true);
    b.globalAlpha = pass ? 0.6 : 0.42;
    arcPath(w, w.r0, w.r0 + (w.r - w.r0) * k);
    b.fill();
  }
  b.globalAlpha = 1;
  if (pass === 1) return;
  const X = R(w.x),
    Y = R(w.y);
  /* 반지름이 r인 테. 바깥쪽 한 칸은 어두운 선 */
  for (const [r, out] of [
    [w.r, 1],
    [w.r0, -1]
  ]) {
    if (r < 2) continue;
    if (full) {
      zPut(zRing(Math.round(r), red, {out: Z_DARK}), w.x, w.y);
      continue;
    }
    for (const [rr, c] of [
      [r + out, Z_DARK],
      [r, red]
    ]) {
      const L = zRingPts(Math.round(rr));
      b.fillStyle = c;
      b.beginPath();
      for (let i = 0; i < L.length; i += 2)
        if (angDiff(Math.atan2(L[i + 1], L[i]), w.a) <= w.h) b.rect(X + L[i], Y + L[i + 1], 1, 1);
      b.fill();
    }
  }
  /* 부채꼴의 양옆 */
  if (!full)
    for (const s of [-1, 1]) {
      const c = Math.cos(w.a + s * w.h),
        q = Math.sin(w.a + s * w.h),
        side = (o, color) => {
          b.fillStyle = color;
          b.beginPath();
          zPxl(w.x + c * w.r0 - q * o, w.y + q * w.r0 + c * o, w.x + c * w.r - q * o, w.y + q * w.r + c * o);
          b.fill();
        };
      side(s, Z_DARK);
      side(0, red);
    }
}
/* 다치지 않는 길: 가는 주황 점선이 흐른다 */
function drawThin(w, k, pass) {
  if (pass === 1) return;
  if (w.wide) return drawWide(w, k); // v23.7
  const c = Math.cos(w.a),
    s = Math.sin(w.a);
  for (const [col, down, al] of [
    ['#3a1c08', 1, 0.6],
    ['#ffb84a', 0, 0.55 + 0.45 * k]
  ]) {
    b.fillStyle = col;
    b.globalAlpha = al;
    b.beginPath();
    for (let d = (G.time * 26) % 9; d < w.len; d += 9) {
      const e = Math.min(w.len, d + 4);
      zPxl(w.x + c * d, w.y + s * d + down, w.x + c * e, w.y + s * e + down);
    }
    b.fill();
  }
  b.globalAlpha = 1;
}

/* ---------- 물건의 움직임을 더함(13f의 BIT_DRAW) ---------- */
Object.assign(BIT_DRAW, {
  /* 그림 없이 말만(f.say는 drawBits가 띄운다) */
  say() {},
  /* 부채꼴과 도넛이 터지는 빛 */
  burst(f, u) {
    const k = u / f.life;
    b.globalAlpha = 0.75 * (1 - k);
    b.fillStyle = k < 0.35 ? '#fff6e0' : zHex(f.w.col, '#ff3a2a');
    arcPath(f.w, f.w.r0, f.w.r);
    b.fill();
  },
  /* 땅속에서 솟는다: at초에 다 올라온다 */
  pop(f, u, s) {
    const q = clamp((u / f.at - 0.55) / 0.45, 0, 1),
      h = Math.round(s.n.height * q);
    if (!h) return;
    b.globalAlpha = f.stay ? clamp((f.life - u) / 0.3, 0, 1) : clamp(1 - (u - f.at) / 0.35, 0, 1); // v23.7 stay = 때가 다할 때까지 남는다
    b.drawImage(s.n, 0, 0, s.n.width, h, R(f.x - s.n.width / 2), R(f.y + 12 - h), s.n.width, h);
  },
  /* 차례가 적힌 적패지. 제 차례가 가까우면 떤다 */
  tag(f, u, s) {
    const left = f.at - u;
    if (left < 0) return;
    const x = f.x + (left < 0.5 ? Math.sin(u * 60) * 1.2 : 0);
    blitPic(s, x, f.y - 8, 0, 1);
    b.font = '900 16px sans-serif';
    b.textAlign = 'center';
    b.textBaseline = 'middle';
    b.lineWidth = 3;
    b.strokeStyle = '#3a0810';
    b.strokeText(f.num, R(x), R(f.y - 5));
    b.fillStyle = '#fff6d0';
    b.fillText(f.num, R(x), R(f.y - 5));
  }
});

/* ---------- 퇴마사에게 걸린 것 ---------- 탄 위에 그린다 */
/* 끄는 쪽이나 미는 쪽을 알려 주는 화살. 어두운 테를 두른 갈매기 둘 */
function tugArrow(x, y, a, col) {
  const c = Math.cos(a),
    s = Math.sin(a);
  for (const [ink, down] of [
    ['#14101c', 1],
    [col, 0]
  ]) {
    b.fillStyle = ink;
    b.beginPath();
    for (const d of [2, -3])
      for (const h of [-4, 4])
        zPxl(x + c * d, y + s * d + down, x + c * (d - 4) - s * h, y + s * (d - 4) + c * h + down);
    b.fill();
  }
}
function drawHold() {
  const P = G.P,
    T = G.tie,
    C = G.nameCall,
    M = G.pull && G.pull.mag && G.pull;
  /* 지남철: 화살이 끄는 쪽(푸름)이나 미는 쪽(붉음)으로 흐른다 */
  if (M) {
    b.globalAlpha = 0.9;
    for (let i = 0; i < 20; i++) {
      const a = i * 2.4,
        q = (hash(i, 3) + G.time * 0.55) % 1,
        d = 30 + (M.spd > 0 ? 1 - q : q) * 150;
      tugArrow(
        M.src.x + Math.cos(a) * d,
        M.src.y + Math.sin(a) * d,
        M.spd > 0 ? a + Math.PI : a,
        M.spd > 0 ? '#a8c8ff' : '#ffb898'
      );
    }
  }
  /* 오라: 땅에 박힌 말뚝과 허리를 잇는 붉은 줄. 점선 고리까지 걸을 수 있다 */
  if (T) {
    b.globalAlpha = 0.9;
    pxRing(T.x, T.y, T.r + 6, (T.r + 6) * 0.9, '#ff8a3a', G.time * 8, 6, 3);
    b.fillStyle = '#d8323e';
    b.beginPath();
    zPxl(T.x, T.y, P.x, P.y - 6);
    zPxl(T.x, T.y + 1, P.x, P.y - 5);
    b.fill();
    b.fillRect(R(T.x - 2), R(T.y - 5), 4, 7);
    pxRing(P.x, P.y - 7, 7, 4, '#ff5a6a', 0, 0, 0);
  }
  /* 이름 고리: 퇴마사에게 닿는 순간 멈춰 있어야 한다. 걷고 있으면(C.walk, 규칙과 같은 값) 붉고 멈추면 푸르다 */
  if (C) {
    const k = clamp(C.t / C.max, 0, 1),
      col = C.walk ? '#ff5040' : '#7fd8ff',
      r = 13 + k * 62;
    b.globalAlpha = 0.95;
    for (const o of [0, 1.5]) pxRing(P.x, P.y - 5, r + o, (r + o) * 0.86, col, 0, 0, 0);
    pxRing(P.x, P.y - 5, 12, 11, '#ffffff', 0, 4, 2);
    BUBQ.push({x: C.x - RCX, y: C.y - RCY, txt: C.txt, col: '#ff8a9a', call: 1, a: clamp(C.t / 0.3, 0, 1)});
  }
  b.globalAlpha = 1;
}

/* ---------- 비석의 그늘과 달빛 ---------- 밝아지거나 어두워지는 곳이 곧 다치는 곳이다 */
const drawSafe = J => (J.shade ? drawShade : drawMoonlight)(J, 1 - J.t / J.max);
const wholeView = () => b.rect(G.P.x - W, G.P.y - H, W * 2, H * 2);
function drawShade(J, k) {
  const e = J.shade,
    far = 460,
    /* 비석 뒤로 퍼지는 그늘의 네 귀: 비석 양옆, 먼 곳 양옆 */
    wedge = l => {
      const a = Math.atan2(l.y - e.y, l.x - e.x),
        D = Math.hypot(l.x - e.x, l.y - e.y) || 1,
        c = Math.cos(a),
        s = Math.sin(a),
        at = (d, h) => [e.x + c * d - s * h, e.y + s * d + c * h];
      return [at(D, -l.r), at(far, (-l.r * far) / D), at(far, (l.r * far) / D), at(D, l.r)];
    },
    L = J.L.map(wedge);
  /* 그늘을 하나씩 오려 내고 나머지에 빛을 붓는다. 그늘이 겹친 자리도 어둡게 남도록 */
  b.save();
  for (const [p, q, r, s] of L) {
    b.beginPath();
    wholeView();
    b.moveTo(...p);
    for (const v of [s, r, q]) b.lineTo(...v);
    b.closePath();
    b.clip('evenodd');
  }
  b.beginPath();
  wholeView();
  b.fillStyle = `rgba(190,232,255,${0.08 + k * k * 0.5})`;
  b.fill();
  b.restore();
  /* 그늘의 가: 흐르는 금빛 점선 */
  b.fillStyle = '#ffd070';
  b.globalAlpha = 0.95;
  b.beginPath();
  const n = 46,
    st = Math.floor(G.time * 6);
  for (const [p, q, r, s] of L)
    for (const [u, v] of [
      [p, q],
      [s, r]
    ])
      for (let i = 0; i < n; i++)
        if ((i + st) % 3) {
          const at = t => [u[0] + ((v[0] - u[0]) * t) / n, u[1] + ((v[1] - u[1]) * t) / n];
          zPxl(...at(i), ...at(i + 0.6));
        }
  b.fill();
  b.globalAlpha = 1;
  /* 거울이 달아오른다 */
  b.fillStyle = `rgba(220,244,255,${0.25 + k * 0.4})`;
  b.beginPath();
  b.arc(e.x, e.y - 48, 26 + Math.sin(G.time * 20) * 2 + k * 14, 0, TAU);
  b.fill();
}
function drawMoonlight(J, k) {
  b.beginPath();
  wholeView();
  for (const l of J.L) {
    b.moveTo(l.x + l.r, l.y);
    b.arc(l.x, l.y, l.r, 0, TAU, true);
  }
  b.fillStyle = `rgba(6,8,30,${0.34 + k * 0.44})`;
  b.fill();
  for (const l of J.L) {
    b.fillStyle = 'rgba(240,236,216,0.2)';
    b.beginPath();
    b.arc(l.x, l.y, l.r, 0, TAU);
    b.fill();
    pxRing(l.x, l.y, l.r, l.r, '#fff2c0', 0, 0, 0);
    pxRing(l.x, l.y, l.r + 3, l.r + 3, '#ffd070', G.time * 8, 5, 3);
    blitPic(bitPic('moon'), l.x, l.y - 74, 0, 0.95);
  }
  if (J.t < 0.5 && Math.floor(G.time * 12) % 2) {
    b.fillStyle = 'rgba(200,30,60,0.14)';
    b.beginPath();
    wholeView();
    b.fill();
  }
}
