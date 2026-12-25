/* =================== v23.6 제6~10막 새 기술의 도구 ===================
   v23.2의 도구(08d: bRep · bBeam · bBul · bHop · bBit …)에 없는 것만 여기에 둔다.
   그림은 13h. 규칙은 모두 새 기술만 쓴다: 예전 기술의 값과 차례는 건드리지 않는다 */

/* ---------- 부채꼴과 도넛 경고 ----------
   r0~r 사이, a쪽으로 반각 h. h가 π 이상이면 온 둘레(도넛). 터지는 셈은 resolveWarn이 arcHit을 부른다 */
const bArc = (x, y, r0, r, a, h, t, o) => warn({kind: 'arc', x, y, r0, r, a, h, t, dmg: bdmg(), ...o});
const angDiff = (a, c) => Math.abs(Math.atan2(Math.sin(a - c), Math.cos(a - c)));
/* 몸 크기가 pr인 것이 (x, y)에 서면 맞는가. 꼭짓점에 겹쳐 서면 어느 쪽이든 맞는다 */
function arcHit(w, x, y, pr) {
  const dx = x - w.x,
    dy = y - w.y,
    d = Math.hypot(dx, dy);
  if (d > w.r + pr || d < w.r0 - pr) return false;
  return w.h >= Math.PI || d <= pr || angDiff(Math.atan2(dy, dx), w.a) < w.h + Math.asin(Math.min(1, pr / d));
}
/* (x, y)에서 가장 가까운 안전한 자리(견습이 비켜설 곳): 도넛은 구멍이나 바깥, 부채꼴은 바깥이나 양옆. m = 띄울 거리 */
function arcOut(w, x, y, m) {
  if (!arcHit(w, x, y, m)) return [x, y];
  const a = Math.atan2(y - w.y, x - w.x),
    d = Math.max(m + 2, Math.hypot(x - w.x, y - w.y)),
    L = [[w.r + m + 1, a]];
  if (w.r0 > m + 1) L.push([w.r0 - m - 1, a]);
  if (w.h < Math.PI) for (const s of [-1, 1]) L.push([d, w.a + s * (w.h + Math.asin(m / d) + 0.03)]);
  return L.map(([r, c]) => [w.x + Math.cos(c) * r, w.y + Math.sin(c) * r]).sort(
    (p, q) => Math.hypot(p[0] - x, p[1] - y) - Math.hypot(q[0] - x, q[1] - y)
  )[0];
}

/* ---------- 퇴마사에게 걸리는 것 ---------- 걸음(끌림·바람·벽)이 다 정해진 뒤에 부른다 */
/* 오라에 묶임: G.tie = {x, y, r, t, max}. 묶인 자리에서 r칸 밖으로 나가지 못한다 */
function tieTick(dt) {
  const T = G.tie,
    P = G.P,
    d = Math.hypot(P.x - T.x, P.y - T.y);
  if ((T.t -= dt) <= 0) G.tie = null;
  else if (d > T.r) [P.x, P.y] = [T.x + ((P.x - T.x) / d) * T.r, T.y + ((P.y - T.y) / d) * T.r];
}
/* 이름 부르기: G.nameCall = {t, max, n, x, y, txt, px, py}. 0이 되는 순간에 걷고 있으면 다친다.
   손을 떼면 그 장면에 바로 멈춘 것이고, 벽에 막혔거나 바람에 밀리기만 했으면 걸은 것이 아니다 */
function callTick(dt) {
  const C = G.nameCall,
    P = G.P,
    walk = P.moving && Math.hypot(P.x - C.px, P.y - C.py) > 12 * dt; // 걸음은 1초에 62칸
  [C.px, C.py] = [P.x, P.y];
  C.walk = walk; // 고리의 빛(13h)
  if ((C.t -= dt) > 0) return;
  G.nameCall = null;
  if (walk && P.iframe <= 0) damagePlayer(bdmg() * 1.1);
  flash(walk ? '120,20,30' : '40,60,120', 0.3);
  snd(walk ? 90 : 520, 0.4, 'triangle', 0.05);
}
/* 안전한 곳: 등불과 달빛은 원 안, 비석(J.shade = 거울)은 거울 반대쪽 그늘. 그늘은 멀어질수록 넓다 */
function lampSafe(J, x, y) {
  const e = J.shade;
  if (!e) return J.L.some(l => (x - l.x) ** 2 + (y - l.y) ** 2 < (l.r + 2) ** 2);
  return J.L.some(l => {
    const dx = l.x - e.x,
      dy = l.y - e.y,
      D = Math.hypot(dx, dy) || 1,
      qx = x - e.x,
      qy = y - e.y,
      u = (qx * dx + qy * dy) / D; // 거울에서 비석 쪽으로 얼마나
    return u > D && Math.abs(qx * dy - qy * dx) / D < (l.r * u) / D;
  });
}
/* 퇴마사에게 걸린 것을 모두 푼다. e = 기술이 끊긴 보스(변신·필살기·쓰러짐). 부적이나 회생으로 되살아날 때는 기술이 이어지므로 e 없이 부른다.
   예전 기술의 등불·바람·당김은 예전처럼 제 자리에서 치우므로, 새 기술이 건 것(shade · sky · hold · mag 표시)만 치운다 */
function bossHold(e) {
  const {lamp, wind, pull} = G;
  dollClear(); // v23.5 염매의 짚 인형
  G.tie = G.nameCall = null;
  if (lamp && (lamp.shade || lamp.sky || lamp.flip || lamp.wing || lamp.night)) G.lamp = null;
  if (e) {
    if (G.rule && G.rule.e === e) G.rule = null;
    G.haz = G.haz.filter(h => h.e !== e);
  } else if (G.rule) ruleCalm(G.rule); // 되살아날 때: 쌓인 추위·더위와 밀림을 지운다
  if (wind && wind.hold) G.wind = null;
  if (pull && pull.mag) G.pull = null;
  if (e) bDrop(e);
}
/* 기술에 붙어 있던 것(hold: 보스)을 거둔다: 맴도는 머리, 불 고리, 시곗바늘, 장자마리의 띠(e.sp)와 짝(e.tw),
   그리고 v23.7부터 기술이 벌여 놓은 장판(늪·암초·얼음 가시)과 지쳐 멈춘 시간 */
function bDrop(e) {
  for (const q of G.ebul) if (q.hold === e) q.life = 0;
  G.ezones = G.ezones.filter(z => z.hold !== e);
  e.dazeT = 0;
  for (const z of e.sp || []) z.life = 0;
  e.sp = e.tw = null;
  G.bits = G.bits.filter(f => f.hold !== e);
}

/* ---------- 기술을 짜는 데 쓰는 것 ---------- */
/* 기술이 제대로 끝날 때 f(e)를 부른다(끊긴 때는 bossHold가 치운다) */
function bEnd(sk, f) {
  const t0 = sk.tick;
  sk.tick = function (e, dt) {
    const done = t0.call(this, e, dt);
    if (done) f(e);
    return done;
  };
  return sk;
}
/* 휴대폰을 세우면 옆으로 97칸쯤만 보인다. 피하는 데 꼭 봐야 하는 것은 화면 반폭·반높이 안에 둔다 */
const vx6 = (d, m = 14) => Math.min(d, W / 2 - m),
  vy6 = (d, m = 60) => Math.min(d, H / 2 - m);
const bZone = (x, y, r, life, col, o) => G.ezones.push({x, y, r, life, max: life, dmg: 6 + G.stage * 3, col, ...o});
/* 판의 난수로 섞는다 */
function bMix(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = (rand() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
/* 굽어 가는 탄의 길: 1초에 q.w만큼 돈다 */
function bendPath(q, dt) {
  const c = Math.cos(q.w * dt),
    s = Math.sin(q.w * dt);
  [q.vx, q.vy] = [q.vx * c - q.vy * s, q.vx * s + q.vy * c];
}
