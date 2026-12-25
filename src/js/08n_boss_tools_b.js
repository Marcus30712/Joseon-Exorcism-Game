/* =================== v23.7 제11~15막 새 기술의 도구 ===================
   움직이며 다치게 하는 모양(G.haz)과, 기술이 도는 동안만 있는 판의 규칙(G.rule). 그림은 13i.
   앞선 도구(08d · 08i)로 되는 것은 그대로 쓴다 */

/* ---------- 움직이며 다치게 하는 모양 ----------
   G.haz = [{k 종류, e 부린 보스, t 지난 시간, life, on 이때부터 다침, dmg, …}]
   HAZ[k](h, x, y, pr, t) = t초 때 (x, y)에 선 크기 pr인 것이 닿는가(true, 또는 dmg가 아닌 제 피해).
   모양은 시간만 알면 정해지게 짠다. 그래야 그림과 맞는 자리가 같고, 앞일을 미리 셈해 볼 수도 있다 */
const HAZ = {};
function bHaz(e, k, life, o) {
  const h = {k, e, t: 0, on: 0, life, dmg: bdmg(), ...o};
  G.haz.push(h);
  return h;
}
function hazTick(dt) {
  const P = G.P;
  for (const h of G.haz) {
    h.t += dt;
    const q = h.t >= h.on && h.t < h.life && P.iframe <= 0 && HAZ[h.k](h, P.x, P.y, P.r, h.t);
    if (q) damagePlayer(q === true ? h.dmg : q);
  }
  G.haz = G.haz.filter(h => h.t < h.life);
}

/* ---------- 판의 규칙 ----------
   G.rule = {k, e, t, life, …} 한 번에 하나뿐. RULE[k](R, dt, P, dx, dy)를 퇴마사의 걸음이 다 정해진 뒤에 부른다
   (dx, dy = 이 장면에 움직인 만큼). R.end(R) = 때가 다 되었을 때 한 번. 기술이 끊기면 부르지 않는다 */
const RULE = {};
const bRule = (e, k, life, o) => (G.rule = {k, e, t: 0, life, ...o});
function ruleTick(dt, x0, y0) {
  const R = G.rule,
    P = G.P;
  R.t += dt;
  if (R.t < R.life) return RULE[R.k](R, dt, P, P.x - x0, P.y - y0);
  G.rule = null;
  if (R.end) R.end(R);
}
/* 규칙이 옮긴 만큼 밀고, 벽 속에 들지 않게 한다 */
function ruleMove(P, x, y) {
  P.x += x;
  P.y += y;
  pushOut(P, P.r);
}

/* ---------- 기술을 짜는 데 쓰는 것 ---------- */
/* 장애물(장승·바위) 속이 아닌 가장 가까운 자리 */
function bClear(x, y, r = 12) {
  const o = {x, y};
  for (let i = 0; i < 3; i++) pushOut(o, r);
  return [o.x, o.y];
}
/* 화면 안의 네모: 가운데에서 가로·세로 m칸까지(좁은 화면에서는 화면만큼) */
const bView = (m, edge = 12) => [Math.min(m, W / 2 - edge), Math.min(m, H / 2 - edge)];
/* 지쳐 멈춘 보스: t초 동안 한 걸음도 옮기지 않고 머리 위에 별이 돈다 */
function bDaze(e, t, say) {
  e.dazeT = G.time + t;
  bBit({m: 'daze', on: e, x: 0, y: 0, life: t, hold: e});
  if (say) bBit({m: 'say', on: e, x: 0, y: -84, life: Math.min(t, 1.6), hold: e, say});
}
/* 굽은 길을 따라 달린다: at(d) = d칸 간 자리. 예고는 부르는 쪽이 한다 */
function bRun(e, at, len, sp, trail) {
  const [x, y] = at(0),
    [X, Y] = at(len);
  e.dash = {x, y, a: Math.atan2(Y - y, X - x), len, sp, d: 0, n: 0, trail, at};
}
/* 짧은 줄 경고를 이어 굽은 띠를 만든다. P = 지나는 점들, w 폭, t 첫 마디가 터질 때, st 마디마다 늦어지는 만큼.
   마디마다 따로 터지지만 그림은 남은 마디 가운데 첫 것이 띠 하나로 그린다(13i drawRibbon) */
function bRibbon(P, w, t, st, o, on2) {
  const rib = {P, w, t, st};
  for (let i = 0; i + 1 < P.length; i++) {
    const [x, y] = P[i],
      [X, Y] = P[i + 1];
    bBeam(x, y, Math.atan2(Y - y, X - x), Math.hypot(X - x, Y - y) + 3, w, t + i * st, {
      ...o,
      rib,
      n: i,
      on2: i ? null : on2
    });
  }
}

/* ======================= 모양들 ======================= */
/* 뻗은 채 남은 목: (h.x, h.y)에서 a쪽으로 len. 끝나기 0.3초 전부터 도로 들어간다 */
const neckLen = (h, t) => h.len * clamp((h.life - t) / 0.3, 0, 1);
HAZ.neck = (h, x, y, pr, t) => {
  const L = neckLen(h, t);
  return segDist(x, y - 3, h.x, h.y, h.x + Math.cos(h.a) * L, h.y + Math.sin(h.a) * L) < 5 + pr;
};
/* 똬리: 가운데(h.x, h.y)를 1.3바퀴 감은 몸. q = 0 안쪽 끝 ~ 1 바깥 끝.
   바깥에서 기어 들어와(t0) 다 감은 뒤 t1부터 t2까지 조인다 */
const COIL_N = 58,
  COIL_R = 7;
const coilTight = (h, t) => 1 - 0.72 * clamp((t - h.t1) / (h.t2 - h.t1), 0, 1);
const coilHead = (h, t) => 1 - clamp((t - 0.25) / (h.t0 - 0.25), 0, 1); // 머리가 온 자리
function coilAt(h, q, k) {
  const u = q * 1.3,
    a = h.a + h.dir * u * TAU,
    r = (h.r0 + h.pitch * u) * k;
  return [h.x + Math.cos(a) * r, h.y + Math.sin(a) * r];
}
/* 똬리의 나가는 길(몸과 몸 사이의 한가운데)이 나무·바위와 얼마나 떨어지는가 */
function coilRoom(h) {
  let room = 1e9;
  for (let i = 0; i <= 24; i++) {
    const u = i / 60, // 안쪽 끝에서 0.4바퀴
      a = h.a + h.dir * u * TAU,
      r = h.r0 + h.pitch * (u + 0.5),
      o = {x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r},
      {x, y} = o;
    pushOut(o, 23);
    room = Math.min(room, 23 - Math.hypot(o.x - x, o.y - y));
  }
  return room;
}
HAZ.coil = (h, x, y, pr, t) => {
  const k = coilTight(h, t),
    q0 = coilHead(h, t),
    m = (COIL_R + pr) ** 2;
  for (let i = Math.ceil(q0 * COIL_N); i <= COIL_N; i++) {
    const [X, Y] = coilAt(h, i / COIL_N, k);
    if ((X - x) ** 2 + (Y - y) ** 2 < m) return true;
  }
  return false;
};
/* 번져 가는 네모 물결. h.u = 오른쪽·아래·왼쪽·위의 문 자리(-1~1). 문은 언제나 48칸.
   on초까지는 제자리(s0)에 있다. 그동안 그림이 문이 날 자리(SQ_SHOW칸 밖)를 미리 보여 준다 */
const SQ_DOOR = 24,
  SQ_SHOW = 62;
const sqHalf = (h, t) => h.s0 + h.v * Math.max(0, t - h.on);
HAZ.square = (h, x, y, pr, t) => {
  const dx = x - h.x,
    dy = y - h.y,
    s = sqHalf(h, t),
    ax = Math.abs(dx),
    ay = Math.abs(dy);
  if (Math.abs(Math.max(ax, ay) - s) > 5 + pr) return false;
  const side = ax > ay ? (dx > 0 ? 0 : 2) : dy > 0 ? 1 : 3;
  return Math.abs((side % 2 ? dx : dy) - h.u[side] * s) > SQ_DOOR - pr;
};
/* 네모난 대: 밖은 늪. 두 겹 네모 길을 뱀이 돈다. h.w·h.h = 반폭·반높이 */
const DAIS_SNAKES = [
  // [길의 크기(0~1), 빠르기, 길이, 시작(한 바퀴를 1로)]
  [0.86, 92, 62, 0],
  [0.86, 92, 62, 0.5],
  [0.46, -66, 40, 0.25],
  [0.46, -66, 40, 0.75]
];
/* 반폭 w·반높이 h인 네모 둘레를 s칸 간 자리 */
function rectAt(w, h, s) {
  const L = 4 * (w + h);
  s = ((s % L) + L) % L;
  if (s < 2 * w) return [-w + s, -h];
  s -= 2 * w;
  if (s < 2 * h) return [w, -h + s];
  s -= 2 * h;
  if (s < 2 * w) return [w - s, h];
  return [-w, h - (s - 2 * w)];
}
/* i번째 뱀의 k번째 마디(0 = 머리) */
function daisSeg(h, i, k, t) {
  const [z, v, , s0] = DAIS_SNAKES[i],
    w = h.w * z,
    q = h.h * z,
    [x, y] = rectAt(w, q, s0 * 4 * (w + q) + v * Math.max(0, t - h.on) - Math.sign(v) * k * 8);
  return [h.x + x, h.y + y];
}
HAZ.dais = (h, x, y, pr, t) => {
  if (Math.abs(x - h.x) > h.w || Math.abs(y - h.y) > h.h) return h.out; // 늪은 장판만큼만 아프다
  const m = (5 + pr) ** 2;
  return DAIS_SNAKES.some(([, , len], i) => {
    for (let k = 0; k * 8 <= len; k++) {
      const [X, Y] = daisSeg(h, i, k, t);
      if ((X - x) ** 2 + (Y - y) ** 2 < m) return true;
    }
    return false;
  });
};
/* 밀물과 썰물: a쪽으로 밀려와 h.c까지 찼다가 빠진다 */
function tideFront(h, t) {
  const u = t - h.on;
  if (u < 0) return -1e9;
  if (u < 0.42) return h.c - 230 * (1 - u / 0.42) ** 2;
  if (u < 1.15) return h.c;
  return h.c - 250 * ((u - 1.15) / (h.life - h.on - 1.15)) ** 1.3;
}
HAZ.tide = (h, x, y, pr, t) => x * Math.cos(h.a) + y * Math.sin(h.a) < tideFront(h, t) + pr - 2;
/* 몸이 지나가며 막은 길 */
HAZ.wall = (h, x, y, pr) =>
  segDist(x, y - 3, h.x, h.y, h.x + Math.cos(h.a) * h.len, h.y + Math.sin(h.a) * h.len) < h.w / 2 + pr;
/* 보스에게서 뻗어 나가는 빛줄기. h.a는 기술이 돌린다 */
HAZ.gaze = (h, x, y, pr) =>
  segDist(x, y - 3, h.e.x, h.e.y - 8, h.e.x + Math.cos(h.a) * 420, h.e.y - 8 + Math.sin(h.a) * 420) < h.w / 2 + pr;
/* 보스 둘레를 마주 도는 두 몸. 몸이 아치처럼 솟은 자리(gap)로는 지나갈 수 있다 */
const TWIN_GAP = [
  [40, 72],
  [80, 112]
];
const TWIN_LEN = 168;
const twinAng = (h, i, t) => h.a + (i ? 1 : -1) * (2.2 - h.w * Math.max(0, t - h.on)); // 양옆 뒤에서 앞으로 감아 온다
HAZ.twin = (h, x, y, pr, t) => {
  const dx = x - h.e.x,
    dy = y - h.e.y,
    d = Math.hypot(dx, dy);
  if (d < 12 || d > TWIN_LEN + pr) return false;
  return TWIN_GAP.some(([g0, g1], i) => {
    if (d > g0 + pr && d < g1 - pr) return false;
    const a = twinAng(h, i, t),
      along = dx * Math.cos(a) + dy * Math.sin(a);
    return along > 0 && Math.abs(dy * Math.cos(a) - dx * Math.sin(a)) < 6 + pr;
  });
};
/* 구르는 수레바퀴(보스의 몸) */
HAZ.wheel = (h, x, y, pr) => (x - h.e.x) ** 2 + (y - h.e.y) ** 2 < (h.r + pr) ** 2;
/* 등 뒤의 얼음 벽: 이 줄보다 아래로 밀리면 다친다 */
HAZ.icewall = (h, x, y, pr) => y > h.y - pr;

/* ======================= 규칙들 ======================= */
/* 얼음 위: 발이 미끄러져 걸음이 늦게 붙고 늦게 멈춘다 */
RULE.ice = (R, dt, P, dx, dy) => {
  if (R.t < R.on) {
    R.vx = dx / dt;
    R.vy = dy / dt;
    return;
  }
  const k = 1 - Math.exp(-R.grip * dt);
  R.vx += (dx / dt - R.vx) * k;
  R.vy += (dy / dt - R.vy) * k;
  const [x, y] = [P.x, P.y];
  ruleMove(P, R.vx * dt - dx, R.vy * dt - dy);
  // 벽에 막혔으면 그쪽으로는 멈춘다
  if (Math.abs(P.x - (x + R.vx * dt - dx)) > 0.01) R.vx = 0;
  if (Math.abs(P.y - (y + R.vy * dt - dy)) > 0.01) R.vy = 0;
};
/* 겨울과 여름: 가운데 줄의 한쪽은 겨울, 한쪽은 여름. R.v = -1(꽁꽁 얾) ~ 1(타는 듯함) */
const heatSide = (R, x, y, a = R.a) => ((x - R.x) * Math.cos(a) + (y - R.y) * Math.sin(a) > 0 ? 1 : -1);
RULE.heat = (R, dt, P) => {
  if (R.t < R.on) return;
  R.a += R.w * dt;
  R.v = clamp(R.v + (heatSide(R, P.x, P.y) * dt) / R.full, -1, 1);
  if (Math.abs(R.v) < 1 || P.iframe > 0) return;
  damagePlayer(bdmg() * 0.9);
  R.v *= 0.45;
};
/* 꾸짖는 소리: R.at초에 보스 반대쪽으로 R.push칸 밀려난다 */
const shoutTo = (R, x, y) => {
  const a = Math.atan2(y - R.e.y, x - R.e.x);
  return [x + Math.cos(a) * R.push, y + Math.sin(a) * R.push];
};
RULE.shout = (R, dt, P) => {
  if (R.t < R.at) return;
  if (R.a === undefined) R.a = Math.atan2(P.y - R.e.y, P.x - R.e.x);
  const v = R.push / (R.life - R.at);
  ruleMove(P, Math.cos(R.a) * v * dt, Math.sin(R.a) * v * dt);
};
/* 큰물: 가로로 34칸씩 나뉜 물길이 번갈아 왼쪽·오른쪽으로 흐른다 */
const FLOW_H = 34;
const flowRow = (R, y) => Math.floor((y - R.y) / FLOW_H + 0.5);
const flowV = (R, n) => (n % 2 ? -1 : 1) * R.dir * (26 + 8 * hash(n, R.sd));
RULE.flow = (R, dt, P) => {
  if (R.t > R.on) ruleMove(P, flowV(R, flowRow(R, P.y)) * Math.min(1, (R.t - R.on) / 0.6) * dt, 0);
};
/* 소용돌이: 가운데(R.x, R.y)를 돌며 조금씩 빨려든다. 물(반지름 SWIRL_R) 밖에서는 힘이 없다 */
const SWIRL_R = 168;
const swirlV = (R, x, y) => {
  const dx = x - R.x,
    dy = y - R.y,
    d = Math.hypot(dx, dy) || 1,
    k = clamp((SWIRL_R + 12 - d) / 12, 0, 1),
    v = R.v * Math.min(1, d / 46) * k,
    p = d > 20 ? (d > 120 ? 24 : 9) * k : 0;
  return [(-dy / d) * v * R.dir - (dx / d) * p, (dx / d) * v * R.dir - (dy / d) * p];
};
RULE.swirl = (R, dt, P) => {
  if (R.t < R.on) return;
  const [vx, vy] = swirlV(R, P.x, P.y);
  ruleMove(P, vx * dt, vy * dt);
};
/* 나룻배: 물이 찬 동안(R.on부터) 배 위만 안전하다. 배는 타고 있는 사람을 싣고 간다.
   배 l = {x, y 댄 자리, a 와 닿는 때, s 가라앉는 때, from 온 쪽} */
const BOAT = [33, 19];
function boatAt(R, l, t) {
  const u = clamp((l.a - t) / 1.3, 0, 1) ** 2,
    k = Math.min(t, R.life);
  return [l.x + R.vx * k + l.from[0] * u, l.y + R.vy * k + l.from[1] * u];
}
const boatOn = (R, l, x, y, t) => {
  if (t < l.a - 0.05 || t > l.s) return false;
  const [X, Y] = boatAt(R, l, t);
  return ((x - X) / BOAT[0]) ** 2 + ((y - Y) / BOAT[1]) ** 2 < 1;
};
RULE.ferry = (R, dt, P) => {
  if (R.L.some(l => boatOn(R, l, P.x, P.y, R.t))) {
    ruleMove(P, R.vx * dt, R.vy * dt);
    R.wet = 0.12;
    return;
  }
  if (R.t < R.on) return;
  P.slowT = Math.max(P.slowT || 0, 0.15);
  if ((R.wet -= dt) > 0 || P.iframe > 0) return;
  R.wet = 0.55;
  damagePlayer(bdmg() * 0.6);
};
/* 꺼지는 구덩이: 밟으면 흙이 메워진다 */
const PIT_R = 15;
RULE.pits = (R, dt, P) => {
  for (const l of R.L) {
    if (l.ok || (P.x - l.x) ** 2 + (P.y - l.y) ** 2 > PIT_R * PIT_R) continue;
    l.ok = R.t;
    particle(l.x, l.y, '#c8a468', 14, 70, 0.5);
    snd(190 + 60 * R.L.filter(q => q.ok).length, 0.18, 'triangle', 0.06);
  }
};
/* 곧은 걸음: 한 방향으로 곧게 걸은 길이 R.len. R.max를 넘으면 R.bite(R)를 부르고 다시 잰다 */
RULE.straight = (R, dt, P, dx, dy) => {
  const d = Math.hypot(dx, dy);
  if (d > 8 * dt) {
    const a = Math.atan2(dy, dx);
    if (R.a === null || angDiff(a, R.a) > 0.42) [R.a, R.len] = [a, 0];
    else R.len += d;
    R.still = 0;
  } else R.still += dt;
  if (R.t < R.on) R.len = Math.min(R.len, 8);
  if (R.len < R.max && R.still < 1.2) return;
  R.bite(R, R.still >= 1.2);
  [R.a, R.len, R.still] = [null, 0, 0];
};
/* 춤사위: 가운데(R.x, R.y)에서 R.seq를 박자마다 하나씩. 바닥의 예고는 맞기 0.62초 전에야 뜬다 */
const DANCE_WARN = 0.62;
/* 춤사위 하나가 바닥에 떨어진다: L·R·U·D = 왼·오른·위·아래 반쪽, I = 가운데, O = 바깥 고리 */
function danceHit(R, m) {
  const o = {col: '#ff9a3a', quiet: 1},
    half = (dx, dy, a) => bCross(R.x + dx, R.y + dy, a, 340, 200, DANCE_WARN, o);
  if (m === 'L') half(-100, 0, Math.PI / 2);
  else if (m === 'R') half(100, 0, Math.PI / 2);
  else if (m === 'U') half(0, -100, 0);
  else if (m === 'D') half(0, 100, 0);
  else if (m === 'I') warn({x: R.x, y: R.y, r: 42, t: DANCE_WARN, dmg: bdmg(), ...o});
  else bArc(R.x, R.y, 40, 170, 0, Math.PI, DANCE_WARN, o);
}
/* 다음에 터질 춤사위(차례표에서 밝힐 카드) */
const scoreNow = R => Math.max(0, Math.floor((R.t - R.lead) / R.beat));
RULE.score = R => {
  const at = R.lead + (R.i + 1) * R.beat - DANCE_WARN;
  if (R.i >= R.seq.length || R.t < at) return;
  danceHit(R, R.seq[R.i++]);
};
/* 되살아날 때: 기술은 이어지되, 쌓인 것(추위·더위·밀림·걸어온 길)은 지운다 */
function ruleCalm(R) {
  if (R.k === 'heat') R.v = 0;
  else if (R.k === 'ferry') R.wet = 1.5;
  else if (R.k === 'shout') R.push = 0;
  else if (R.k === 'straight') [R.a, R.len, R.still] = [null, 0, 0];
}
