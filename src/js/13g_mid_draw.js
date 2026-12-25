/* ======================= v23.5 중간 보스의 새 기술 그리기 =======================
   체 구멍의 숫자, 금돼지의 굴과 명주실, 염매의 짚 인형. 피하는 데 꼭 필요한 것들이라 분위기 효과를 끄거나 절약 모드여도 그린다.
   규칙은 읽기만 한다. 여기서는 판의 난수(rand·rnd)를 쓰지 않는다 */
/* ---------- 체 구멍 세기 ---------- */
Z_WCOL['#e8dcb8'] = 'sieve';
/* 말총으로 짠 체의 바닥 */
WF.sieve = (w, q) => {
  b.globalAlpha = 0.5;
  b.fillStyle = '#6a4c28';
  b.beginPath();
  for (let i = -Math.floor(q.r / 4) * 4; i < q.r; i += 4) {
    const h = Math.floor(Math.sqrt(Math.max(0, q.r * q.r - i * i)));
    b.rect(R(w.x) + i, R(w.y) - h, 1, h * 2);
    b.rect(R(w.x) - h, R(w.y) + i, h * 2, 1);
  }
  b.fill();
  b.globalAlpha = 1;
};
/* 도트 숫자 3×5 */
const HOLE_DIGITS = [
  '111 101 101 101 111',
  '010 110 010 010 111',
  '111 001 111 100 111',
  '111 001 111 001 111',
  '101 101 111 001 001',
  '111 100 111 001 111',
  '111 100 111 101 111',
  '111 001 001 001 001',
  '111 101 111 101 111',
  '111 101 111 001 111'
].map(s => s.split(' '));
/* 가운데가 (x, y)인 숫자. 두 배로 키우고 어두운 테를 두른다 */
function holeNum(n, x, y, col) {
  const s = String(n),
    X = R(x - (s.length * 4 - 1)),
    Y = R(y - 5),
    dots = f => {
      for (let i = 0; i < s.length; i++)
        HOLE_DIGITS[+s[i]].forEach((row, j) => {
          for (let k = 0; k < 3; k++) if (row[k] === '1') f(X + (i * 4 + k) * 2, Y + j * 2);
        });
    };
  b.fillStyle = '#1a0c04';
  dots((u, v) => b.fillRect(u - 1, v - 1, 4, 4));
  b.fillStyle = col;
  dots((u, v) => b.fillRect(u, v, 2, 2));
}
/* 구멍마다 터지는 차례. 내가 선 구멍의 것은 옅게(퇴마사를 덮지 않게) */
function drawHoleNum(w, k) {
  b.globalAlpha = Math.hypot(G.P.x - w.x, G.P.y - w.y) < w.r ? 0.35 : 1;
  holeNum(w.num, w.x, w.y, k > 0.75 ? '#fff6d0' : '#ffdc90');
  b.globalAlpha = 1;
}

/* ---------- 땅굴 솟구치기 ---------- 땅속의 금돼지: 봉긋한 흙과, 들어간 자리에서 거기로 이어지는 명주실 */
function drawBurrow() {
  for (const e of G.enemies) {
    if (!e.boss || !e.hidden || e.act !== 'goldBurrow') continue;
    const Z = [...e.silk, [e.x, e.y]];
    b.fillStyle = 'rgba(255,246,236,0.95)';
    b.beginPath();
    for (let i = 1; i < Z.length; i++) {
      const [x0, y0] = Z[i - 1],
        [x1, y1] = Z[i],
        n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
      for (let k = 0; k < n; k++) {
        const u = k / n,
          sag = Math.sin((i * 6 + k) * 0.5 + G.time * 2) * 1.2;
        b.rect(R(x0 + (x1 - x0) * u), R(y0 + (y1 - y0) * u + sag), 1, 1);
      }
    }
    b.fill();
    const s = bitPic('mound', Math.floor(G.time * 9));
    blitPic(s, e.x, e.y + 5 - s.hgt / 2, 0, 1);
  }
}

/* ---------- 짚 인형 저주 ---------- 나와 이어진 붉은 실, 그림자, 인형. 맞으면 잠깐 깜빡인다 */
function drawDoll() {
  const D = G.doll,
    P = G.P;
  if (!D) return;
  b.fillStyle = 'rgba(224,48,60,0.9)';
  for (let i = 1; i < 14; i++) {
    const u = i / 14,
      sag = Math.sin(u * Math.PI) * 6 + Math.sin(G.time * 6 + i) * 0.8;
    b.fillRect(R(P.x + (D.x - P.x) * u), R(P.y - 8 + (D.y - P.y) * u + sag), 1, 1);
  }
  b.fillStyle = 'rgba(0,0,0,0.35)';
  b.beginPath();
  b.ellipse(D.x, D.y + 1, 8, 3, 0, 0, TAU);
  b.fill();
  const s = bitPic('dollS', P.moving ? Math.floor(G.time * 6) : 0),
    blink = G.time - D.hit < 0.25 && Math.floor(G.time * 20) % 2;
  blitPic(s, D.x, D.y + 3 - s.hgt / 2, 0, blink ? 0.4 : 1);
}
