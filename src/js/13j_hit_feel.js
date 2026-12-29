/* v23.18 타격감 (설계 docs/superpowers/specs/2026-12-29-hit-feel-design.md)
   맞는 순간을 네 단계로: 1 보통 타격 · 2 치명타와 엘리트·보스를 때림 · 3 엘리트·중간 보스가 쓰러짐 · 4 막 보스가 쓰러짐
   - 엔진이 부르는 곳: hurt → feHit·feSound / kill → feKill / bossDown → feBoss / frame → feClock / render → feSnap·feHalves·feDraw·feInk / blit → feView·feStamp
   - 그림과 소리와 「화면에 보이는 시간」만 다룬다. 판의 규칙(update)·난수(rand)·G는 건드리지 않는다. 상태는 FE 하나, 요괴마다의 떨림은 e.fe */
const FE_CALM = typeof matchMedia === 'function' && !!matchMedia('(prefers-reduced-motion: reduce)').matches, // 기기의 「동작 줄이기」
  FE_GAP = 0.5, // 멈춤과 흔들림은 0.5초에 한 번까지(후반의 치명타가 쉴 새 없어도 싸움이 끊기지 않게)
  FE_MAX = {spark: 200, chip: 160, wave: 12, half: 5},
  FE_CUT = -0.62, // 갈라지는 금의 기울기
  FE_COL = {
    seonbi: ['#f1f3ff', '#97a6ea', '#454b8c'], // 먹빛
    uiwon: ['#f4fffb', '#8fe0c4', '#3f8f7c'], // 옥빛 침
    mudang: ['#fff3c4', '#ff9a4a', '#d8402a'], // 부적의 불씨
    jangsu: ['#fffbe0', '#ffc65a', '#f0702c'], // 쇳불
    gisaeng: ['#fff2f6', '#ffa6c4', '#d2527e'], // 꽃잎
    sangin: ['#fffbd8', '#ffd45a', '#b8862c'], // 엽전
    baekjeong: ['#ffffff', '#d5dde6', '#8f6a5a'] // 뼛빛
  },
  FE_CHIP = ['#5f4632', '#937754', '#c4a878', '#3c2b22'];
const FE = {spark: [], chip: [], wave: [], half: [], g: null, in: '', swing: 1, out: null, noise: null};
const feOn = () => meta.set.feel !== 'off',
  feFull = () => meta.set.feel === 'full',
  feMove = () => meta.set.shake && !FE_CALM;
/* 멈춤·느린 시간처럼 판의 흐름을 붙드는 것만 거둔다 */
function feFree() {
  FE.stop = FE.slow = FE.shake = FE.bw = FE.zoom = FE.stamp = 0;
}
function feReset() {
  feFree();
  for (const h of FE.half) h.on = false;
  FE.spark.length = FE.chip.length = FE.wave.length = FE.half.length = 0;
  FE.now = FE.real = 0;
  FE.gate = FE.gate3 = -9;
  FE.room = 60;
  FE.bud = 24; // 한 장면에 새로 튀는 불똥
  FE.dens = 0; // 요즘 얼마나 자주 때리나(소리를 줄이는 데)
  FE.at = null;
  FE.in = '';
  FE.g = G;
}
feReset();

/* ───────── 시간: 화면에 흐르는 시간 dt 가운데 판에 줄 몫(0~1) ───────── */
function feClock(dt) {
  if (FE.g !== G) feReset();
  if (!G || modal || G.over) {
    feFree();
    return 1;
  }
  FE.real += dt;
  FE.bud = 24;
  FE.dens *= Math.exp(-dt * 1.5);
  FE.shake = Math.max(0, FE.shake - dt * 9);
  FE.bw = Math.max(0, FE.bw - dt);
  FE.stamp = Math.max(0, FE.stamp - dt);
  let k = 1;
  if (FE.stop > 0) {
    k = clamp(1 - FE.stop / dt, 0, 1);
    FE.stop = Math.max(0, FE.stop - dt);
  } else {
    if (FE.slow > 0) {
      k = FE.slow > 0.25 ? 0.22 : 1 - 0.78 * (FE.slow / 0.25); // 끝의 0.25초 동안 제 빠르기로
      FE.slow = Math.max(0, FE.slow - dt);
    }
    FE.zoom = Math.max(0, FE.zoom - dt * 1.4);
  }
  feStep(dt * k, k ? dt * Math.max(k, 0.55) : 0);
  return k;
}
function feStep(dt, dh) {
  FE.now += dt;
  const age = (L, f, d = dt) => {
    let n = 0;
    for (const o of L) {
      o.t += d;
      if (o.t < o.m) {
        if (f) f(o);
        L[n++] = o;
      }
    }
    L.length = n;
  };
  const q = Math.exp(-dt * 5);
  age(FE.spark, o => {
    o.x += o.vx * dt;
    o.y += o.vy * dt;
    o.vx *= q;
    o.vy = o.vy * q + 120 * dt;
  });
  age(FE.chip, o => {
    o.x += o.vx * dt;
    o.y += o.vy * dt;
    o.z += o.vz * dt;
    o.vz -= 330 * dt;
    if (o.z < 0) {
      o.z = 0;
      o.vz *= -0.42;
      o.vx *= 0.55;
      o.vy *= 0.55;
    }
  });
  age(FE.wave, null, dh); // 충격파와 갈라진 몸은 느린 시간에도 너무 오래 머물지 않게
  for (let i = FE.half.length - 1; i >= 0; i--) {
    const h = FE.half[i];
    if ((h.t += dh) > h.m) {
      h.on = false;
      FE.half.splice(i, 1);
    }
  }
}

/* ───────── 맞는 순간 ───────── */
/* 독·화상·출혈·장판처럼 저절로 닳는 피해를 줄 때 감싼다: 숫자와 짧은 번쩍임만 */
function feTick(f) {
  const pv = FE.in;
  FE.in = 'tick';
  try {
    f();
  } finally {
    FE.in = pv;
  }
}
function feLight(noCrit) {
  const s = HSRC || CUR_SRC;
  return noCrit || !!G._dg || (!!s && (s.startsWith('ap:') || s.startsWith('pet:')));
}
const feChest = e => e.y - (e.boss ? (bigBoss(e.kind) ? 26 : 14) : e.elite ? 13 : 7);
function feHit(e, crit, kb, fx, fy, noCrit) {
  if (!feOn() || FE.in === 'tick') return;
  if (FE.g !== G) feReset();
  if (!fx && !fy) (fx = G.P.x), (fy = G.P.y); // 때린 자리를 넘기지 않는 기술은 퇴마사 쪽에서
  const hard = feFull() && !feLight(noCrit) && (crit || e.boss || e.elite),
    p = hard ? (crit ? 1 : 0.75) : 0.45,
    a = Math.atan2(e.y - fy, e.x - fx),
    was = e.fe;
  // 연달아 맞는 요괴가 납작한 채로 굳지 않게, 조금 전에 맞았으면 약하게
  const again = was && FE.now - was.t < 0.12 ? 0.45 : 1;
  e.fe = {
    t: FE.now,
    p: p * again * (e.boss ? 0.4 : e.elite ? 0.7 : 1),
    a,
    kb: Math.min(6, 1.5 + kb * 0.05) * again * (e.boss ? 0.25 : e.heavy || e.elite ? 0.5 : 1)
  };
  feSparks(e.x - Math.cos(a) * 4, feChest(e), a, hard ? 7 : 3, p);
  if (!hard || FE.real - FE.gate < FE_GAP) return;
  FE.gate = FE.real;
  FE.stop = Math.max(FE.stop, 0.045);
  if (feMove()) FE.shake = Math.max(FE.shake, 1.3);
}
function feSparks(x, y, a, n, p) {
  const C = FE_COL[G.cid] || FE_COL.jangsu;
  for (let i = 0; i < n; i++) {
    if (FE.spark.length >= FE_MAX.spark || FE.bud <= 0) return;
    if (LOW && vrand() > 0.34) continue;
    FE.bud--;
    const d = a + vrnd(-0.8, 0.8),
      v = vrnd(70, 190) * (0.6 + p * 0.6);
    FE.spark.push({x, y, vx: Math.cos(d) * v, vy: Math.sin(d) * v - 18, t: 0, m: vrnd(0.12, 0.28), C});
  }
}
function feChips(e, n, v0) {
  if (LOW) return;
  for (let i = 0; i < n && FE.chip.length < FE_MAX.chip; i++) {
    const a = vrand() * TAU,
      v = vrnd(0.25, 1) * v0;
    FE.chip.push({
      x: e.x,
      y: e.y + vrnd(-2, 3),
      z: vrnd(4, e.boss ? 34 : 14),
      vz: vrnd(30, 110),
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v * 0.6,
      s: vrand() < 0.32 ? 2 : 1,
      c: i % 5 ? FE_CHIP[i % 4] : '#e0b048',
      t: 0,
      m: vrnd(0.6, 1.2)
    });
  }
}
/* 쓰러진 몸을 다음 장면에 한 번 찍어 두 쪽으로 나눈다. 「시체와 핏자국」을 끄면 나누지 않고 옅어진다. 땅에 남는 몸은 갈라진 몸이 사라진 뒤에 보인다 */
function feHalve(e, m) {
  while (FE.half.length >= FE_MAX.half) FE.half.shift().on = false;
  const h = {e, x: e.x, y: e.y, t: 0, m, on: true, cut: meta.set.gore !== 'off', img: null};
  FE.half.push(h);
  for (let i = G.fallen.length - 1; i >= 0; i--) {
    const q = G.fallen[i];
    if (q.stay && q.x === e.x && q.y === e.y) {
      q.fe = h;
      break;
    }
  }
  return h;
}
/* 3단계: 엘리트와 중간 보스. kill()이 되살아남(eliteRevive)을 거른 뒤에 부른다 */
function feKill(e) {
  if (!feFull() || e.clone || !(e.elite || (e.boss && e.mid))) return;
  if (FE.g !== G) feReset();
  const big = !!e.boss;
  feHalve(e, big ? 0.9 : 0.7);
  feChips(e, big ? 26 : 16, big ? 85 : 65);
  if (FE.wave.length < FE_MAX.wave)
    FE.wave.push({x: e.x, y: e.y - 3, R: big ? 74 : 54, t: 0, m: 0.38, w: big ? 1.3 : 1});
  if (FE.real - FE.gate3 < 0.3) return;
  FE.gate = FE.gate3 = FE.real;
  FE.stop = Math.max(FE.stop, 0.075);
  if (feMove()) FE.shake = Math.max(FE.shake, 2.2);
  feBoom(0);
}
/* 4단계: 막 보스의 마무리. bossDown()이 부른다. 하얀 번쩍임을 대신하면 참 */
function feBoss(e) {
  if (!feFull() || e.mid) return false;
  if (FE.g !== G) feReset();
  const ink = meta.set.flash && !FE_CALM;
  feHalve(e, 1.1);
  feChips(e, 40, 95);
  if (FE.wave.length < FE_MAX.wave) FE.wave.push({x: e.x, y: e.y - 3, R: 100, t: 0, m: 0.5, w: 1.6});
  FE.at = [e.x, feChest(e)];
  FE.stop = 0.2;
  FE.slow = 0.9;
  FE.stamp = 1.5;
  FE.bw = ink ? 0.17 : 0;
  FE.rays = Array.from({length: 46}, (_, i) => [(i / 46) * TAU + vrnd(-0.05, 0.05), vrnd(44, 84), vrnd(0.004, 0.022)]);
  if (feMove()) {
    FE.shake = 3.2;
    FE.zoom = 1;
  }
  feBoom(1);
  return true;
}

/* ───────── 그리기 ───────── */
/* 맞은 몸: 뒤로 튕겼다 돌아오고, 눌렸다가 늘어난다. 자리(e.x·e.y)는 그대로라 판정이 바뀌지 않는다 */
function feBody(e, draw) {
  const f = e.fe,
    u = f ? FE.now - f.t : 9;
  if (!f || u > 0.36 || u < 0 || !feOn() || (!e.boss && !e.elite && --FE.room < 0)) return draw();
  const k = f.p * Math.exp(-10 * u) * Math.cos(26 * u),
    m = f.kb * Math.min(1, 0.4 + u * 26) * Math.exp(-11 * u);
  b.save();
  b.translate(e.x + Math.cos(f.a) * m, e.y + Math.sin(f.a) * m * 0.7);
  b.scale(1 + 0.4 * k, 1 - 0.34 * k);
  b.translate(-e.x, -e.y);
  draw();
  b.restore();
}
/* 휘두른 자국: 앞이 두껍고 뒤가 가는 초승달. 무기의 색은 그대로 쓴다 */
function feSlash(f, k) {
  const q = 1 - clamp(k, 0, 1),
    head = Math.min(1, q / 0.35),
    fade = q < 0.35 ? 1 : 1 - (q - 0.35) / 0.65,
    tail = Math.max(0, (q - 0.25) / 0.75) * 0.8,
    hf = Math.min(f.half * 1.15, Math.PI),
    a0 = f.a - hf * f.fe,
    r = f.r * 0.98,
    N = 16;
  for (const [c, th, al] of [
    ['#7a1f12', 0.32, 0.5],
    [f.col || '#efe6d2', 0.25, 0.85],
    ['#fffdf2', 0.12, 1]
  ]) {
    b.globalAlpha = fade * al;
    b.fillStyle = c;
    b.beginPath();
    for (let i = 0; i <= N; i++) {
      const a = a0 + 2 * hf * f.fe * (tail + ((head - tail) * i) / N);
      b.lineTo(f.x + Math.cos(a) * r, f.y - 3 + Math.sin(a) * r * 0.9);
    }
    for (let i = N; i >= 0; i--) {
      const a = a0 + 2 * hf * f.fe * (tail + ((head - tail) * i) / N),
        z = r * (1 - th * Math.sin(Math.pow(i / N, 1.5) * Math.PI));
      b.lineTo(f.x + Math.cos(a) * z, f.y - 3 + Math.sin(a) * z * 0.9);
    }
    b.fill();
  }
  b.globalAlpha = 1;
}
/* 쓰러진 몸 찍기: 판을 그리기 전의 빈 붓(b)에 혼자 그려 떠 온다. 꼬리가 긴 이무기도 통째로 */
function feSnap(hk) {
  FE.room = LOW ? 20 : 60; // 한 장면에 떨리는 졸개의 수(떼를 통째로 때려도 느려지지 않게)
  for (const h of FE.half) {
    if (h.img) continue;
    const e = h.e;
    e.flash = 0; // 맞아서 하얘진 채로 찍히지 않게
    e.wt = -9;
    const ox = R(e.x - W / 2),
      oy = R(e.y - H * 0.7);
    b.save();
    b.clearRect(0, 0, W, H);
    b.translate(-ox, -oy);
    if (e.boss && bigBoss(e.kind)) {
      if (e.segs) drawImugi(e);
      else bossBody(e, bossNow(e));
    } else {
      const L2 = !newMob(e.kind) ? ESPR2[e.spr2 || e.kind] : null,
        s = L2 ? L2[eliteFrame(e)] : ESPR[e.spr] || ESPR[e.kind];
      drawSpr(
        s,
        e.x,
        e.y + (newElite(e.kind) ? 3 + s.foot : 0),
        e.left ? e.vx > 0 : e.vx < 0,
        false,
        e.sc * entK(e),
        1
      );
    }
    b.restore();
    const w = Math.min(W, 240),
      t = Math.min(R(H * 0.7), 150),
      d = Math.min(R(H * 0.3), 50),
      c = document.createElement('canvas');
    c.width = w * hk;
    c.height = (t + d) * hk;
    const x0 = R(W / 2 - w / 2),
      y0 = R(H * 0.7) - t;
    c.getContext('2d').drawImage(buf, x0 * hk, y0 * hk, w * hk, (t + d) * hk, 0, 0, w * hk, (t + d) * hk);
    h.img = c;
    h.w = w;
    h.h = t + d;
    h.ox = ox + x0 - e.x;
    h.oy = oy + y0 - e.y;
    h.my = feChest(e) - e.y;
  }
}
/* 요괴들 위, 퇴마사 아래 */
function feHalves() {
  for (const h of FE.half) {
    if (!h.img) continue;
    const q0 = h.t / h.m,
      q = 1 - (1 - q0) * (1 - q0);
    if (!h.cut || !h.t) {
      b.globalAlpha = 1 - q0;
      b.drawImage(h.img, h.x + h.ox, h.y + h.oy, h.w, h.h);
      b.globalAlpha = 1;
      continue;
    }
    const c = Math.cos(FE_CUT) * 260,
      s = Math.sin(FE_CUT) * 260,
      far = h.e.boss ? 13 : 7;
    for (const d of [-1, 1]) {
      b.save();
      b.globalAlpha = Math.max(0, 1 - q0 * q0);
      b.translate(h.x + d * q * far, h.y + d * q * far * 0.9);
      b.rotate(d * q * 0.2);
      b.beginPath();
      b.moveTo(-c, h.my - s);
      b.lineTo(c, h.my + s);
      b.lineTo(c, h.my + s + d * 400);
      b.lineTo(-c, h.my - s + d * 400);
      b.closePath();
      b.clip();
      b.drawImage(h.img, h.ox, h.oy, h.w, h.h);
      b.restore();
    }
  }
}
/* 어둠 위, 피해 숫자와 요괴 탄 아래 */
function feDraw() {
  if (!FE.spark.length && !FE.chip.length && !FE.wave.length) return;
  b.save();
  for (const o of FE.chip) {
    const k = 1 - o.t / o.m;
    b.globalAlpha = 0.35 * k;
    b.fillStyle = '#000';
    b.fillRect(R(o.x), R(o.y), o.s, 1);
    b.globalAlpha = Math.min(1, k * 2);
    b.fillStyle = o.c;
    b.fillRect(R(o.x), R(o.y - o.z), o.s, o.s);
  }
  b.globalAlpha = 1;
  fxLayer(() => {
    if (!LOW && meta.set.flash) {
      b.globalCompositeOperation = 'lighter';
      for (const o of FE.wave) {
        const k = 1 - o.t / (o.m * 0.7);
        if (k <= 0) continue;
        const r = o.R * 1.1,
          g = b.createRadialGradient(o.x, o.y, 0, o.x, o.y, r);
        g.addColorStop(0, `rgba(255,214,140,${0.6 * k})`);
        g.addColorStop(0.4, `rgba(255,140,60,${0.24 * k})`);
        g.addColorStop(1, 'rgba(255,90,30,0)');
        b.fillStyle = g;
        b.fillRect(o.x - r, o.y - r, r * 2, r * 2);
      }
      b.globalCompositeOperation = 'source-over';
    }
    for (const o of FE.wave) {
      const q = o.t / o.m,
        r = o.R * (1 - Math.pow(1 - q, 3));
      for (const [c, w] of [
        ['rgba(60,20,8,0.5)', 6],
        ['#ffcf86', 3.4],
        ['#fffbe8', 1.2]
      ]) {
        b.globalAlpha = 1 - q;
        b.strokeStyle = c;
        b.lineWidth = Math.max(0.4, w * (1 - q) * o.w);
        b.beginPath();
        b.ellipse(o.x, o.y, r, r * 0.62, 0, 0, TAU);
        b.stroke();
      }
    }
    b.globalAlpha = 1;
    b.lineCap = 'round';
    // 밝기 셋으로 묶어 한 번에 긋는다
    for (let n = 0; n < 3; n++) {
      let C = null;
      b.beginPath();
      for (const o of FE.spark) {
        const k = 1 - o.t / o.m;
        if ((k > 0.6 ? 0 : k > 0.3 ? 1 : 2) !== n) continue;
        C = o.C;
        b.moveTo(o.x, o.y);
        b.lineTo(o.x - o.vx * 0.035, o.y - o.vy * 0.035);
      }
      if (!C) continue;
      b.strokeStyle = C[n];
      b.lineWidth = [1.3, 1, 0.75][n];
      b.stroke();
    }
  });
  b.restore();
}
/* 흑백 한 장면: 퇴마사와 쓰러진 보스의 모습만 먹빛으로. 다 그린 판(buf)을 화면에 옮기기 직전에 갈아 그린다 */
function feInk(cx, cy) {
  if (!(FE.bw > 0) || !FE.at) return;
  const h = FE.half.find(q => q.e.boss && !q.e.mid),
    light = FE.bw < 0.085,
    ink = light ? '#0b080c' : '#f4ecd9',
    x = FE.at[0] - cx,
    y = FE.at[1] - cy;
  b.save();
  b.clearRect(0, 0, W, H);
  b.save();
  b.translate(-cx, -cy);
  drawHero();
  if (h && h.img) b.drawImage(h.img, h.x + h.ox, h.y + h.oy, h.w, h.h);
  b.restore();
  b.globalAlpha = 1;
  b.globalCompositeOperation = 'source-in';
  b.fillStyle = ink;
  b.fillRect(0, 0, W, H);
  b.globalCompositeOperation = 'source-over';
  b.beginPath();
  for (const [a, r, w] of FE.rays) {
    b.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    b.lineTo(x + Math.cos(a - w) * 900, y + Math.sin(a - w) * 900);
    b.lineTo(x + Math.cos(a + w) * 900, y + Math.sin(a + w) * 900);
  }
  b.fill();
  b.globalCompositeOperation = 'destination-over';
  b.fillStyle = light ? '#f4ecd9' : '#0b080c';
  b.fillRect(0, 0, W, H);
  b.globalCompositeOperation = 'source-over';
  b.translate(x, y);
  b.rotate(FE_CUT);
  b.fillStyle = '#d8301f';
  b.beginPath();
  b.moveTo(-150, 0);
  b.lineTo(0, -2.6);
  b.lineTo(150, 0);
  b.lineTo(0, 2.6);
  b.fill();
  b.restore();
}
/* 화면에 옮길 때 당겨 볼 자리 [x, y, 너비, 높이](buf 픽셀). 당기지 않으면 null */
function feView() {
  if (!(FE.zoom > 0) || !FE.at) return null;
  const z = 1 + 0.24 * FE.zoom * FE.zoom * (3 - 2 * FE.zoom),
    bw = buf.width,
    bh = buf.height,
    u = clamp((FE.at[0] - RCX) / W, 0, 1),
    v = clamp((FE.at[1] - RCY) / H, 0, 1);
  return [u * bw * (1 - 1 / z), v * bh * (1 - 1 / z), bw / z, bh / z];
}
const feBusy = () => FE.bw > 0 || FE.zoom > 0.02; // 화면 글자(무기의 글자·말풍선)를 잠깐 거둔다
function feStamp() {
  if (!(FE.stamp > 0)) return;
  const dw = W * S * DPR,
    dh = H * S * DPR,
    q = 1.5 - FE.stamp,
    k = q < 0.12 ? 2 - q / 0.12 : 1,
    s = Math.min(dw, dh) * 0.17;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = Math.min(1, FE.stamp / 0.35) * Math.min(1, q / 0.06);
  ctx.translate(Math.max(s * 0.6, dw * 0.2), dh * 0.36);
  ctx.rotate(-0.07);
  ctx.scale(k, k);
  ctx.fillStyle = '#c8322a';
  ctx.fillRect(-s * 0.36, -s * 0.66, s * 0.72, s * 1.32);
  ctx.strokeStyle = '#f6e9d2';
  ctx.lineWidth = s * 0.025;
  ctx.strokeRect(-s * 0.3, -s * 0.6, s * 0.6, s * 1.2);
  ctx.fillStyle = '#f6e9d2';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `${s * 0.5}px "Song Myung", "Noto Serif KR", serif`;
  ctx.fillText('鎭', 0, -s * 0.28);
  ctx.fillText('魂', 0, s * 0.29);
  ctx.restore();
}

/* ───────── 소리: 베기 · 꽂힘 · 터짐, 센 타격은 쿵 소리를 겹친다 ───────── */
function feBus() {
  if (!AC || muted || !meta.set.vol) return false;
  if (!FE.out || FE.out.context !== AC) {
    const c = AC.createDynamicsCompressor();
    FE.out = AC.createGain();
    FE.out.connect(c);
    c.connect(AC.destination);
    const n = AC.createBuffer(1, AC.sampleRate, AC.sampleRate),
      d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = vrand() * 2 - 1;
    FE.noise = n;
  }
  FE.out.gain.value = (0.2 * meta.set.vol) / 70;
  return true;
}
function feTone(f0, f1, d, type, v) {
  const t = AC.currentTime,
    o = AC.createOscillator(),
    g = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(FE.out);
  o.start(t);
  o.stop(t + d + 0.02);
}
function feHiss(f0, f1, q, d, v, type = 'bandpass') {
  const t = AC.currentTime,
    s = AC.createBufferSource(),
    f = AC.createBiquadFilter(),
    g = AC.createGain();
  s.buffer = FE.noise;
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(f).connect(g).connect(FE.out);
  s.start(t, vrand() * 0.5, d + 0.03);
}
/* 참이면 예전 소리를 내지 않는다. 저절로 닳는 피해는 소리 없이 */
function feSound(crit, noCrit) {
  if (!feOn()) return false;
  if (FE.in === 'tick') return true;
  try {
    if (!feBus()) return true;
    FE.dens++;
    const hard = feFull() && crit && !feLight(noCrit),
      v = (hard ? 0.85 : 0.72) / (1 + FE.dens / 22), // 쉴 새 없이 때리면 한 번 한 번은 작게
      k = vrnd(0.86, 1.16);
    if (FE.in === 'cut') {
      feHiss(2600 * k, 900 * k, 0.9, 0.08, 0.5 * v);
      feTone(210 * k, 70, 0.09, 'triangle', 0.5 * v);
      if (hard) feTone(2350 * k, 2280 * k, 0.24, 'sine', 0.07); // 쇳소리
    } else if (FE.in === 'burst') {
      feHiss(900 * k, 160, 0.6, 0.14, 0.55 * v, 'lowpass');
      feTone(140 * k, 45, 0.14, 'triangle', 0.55 * v);
    } else {
      feHiss(1700 * k, 1200 * k, 1.4, 0.045, 0.5 * v);
      feTone(260 * k, 90, 0.07, 'triangle', 0.5 * v);
    }
    if (hard) feTone(92, 38, 0.24, 'sine', 0.8 * v);
  } catch (_) {}
  return true;
}
function feBoom(boss) {
  try {
    if (!feBus()) return;
    feHiss(3000, 700, 0.6, 0.12, boss ? 0.8 : 0.5);
    feTone(150, 34, boss ? 0.55 : 0.32, 'sine', boss ? 1 : 0.75);
    if (!boss) return;
    feHiss(900, 90, 0.4, 1.1, 0.35, 'lowpass');
    for (const [f, v] of [
      [118, 0.32],
      [177, 0.17],
      [241, 0.12],
      [318, 0.07],
      [467, 0.05]
    ])
      feTone(f, f * 0.985, 2.4, 'sine', v); // 징
  } catch (_) {}
}
