/* ======================= v23.2 새 막 보스 그리기 =======================
   그림과 그림 고르기는 02b에 있다. 여기서는 판의 난수(rand·rnd)를 쓰지 않는다 */
/* 이 막에 나올 큰 그림을 나오는 차례대로: 엘리트 → 중간 보스 → 그 뒤의 엘리트 → 막 보스 (v23.5) */
function warmIds() {
  if (G.boss) return [G.boss.kind];
  const s = curStg();
  if (G.mode === 'tale') return [s.elite, TALES[G.tale.id].acts[G.tale.act].boss];
  return G.mode === 'normal' ? [s.elite, s.mid, s.elite2, s.boss] : [];
}
/* 한 장면에 한 장씩 미리 만든다(큰 보스는 한 장에 14밀리초쯤이라 한꺼번에 만들면 멈칫한다) */
function bossWarm() {
  for (const id of warmIds()) {
    const big = bigBoss(id),
      N = big ? BOSS_ART[id].length * 2 : newElite(id) ? 3 : 0;
    for (let k = 0; k < N; k++) {
      const n = k >> 1;
      if (big ? BOSS_PICS[id + n + (k & 1)] : ELITE_PICS[id + k]) continue;
      (big ? bossPic(id, n, k & 1) : elitePic(id, k)).n; // n을 읽어야 다듬은 그림까지 만들어진다
      if (id === 'imugi') for (let j = 0; j < 4; j++) segPic(n, j).n; // 몸마디는 아주 작다
      return;
    }
  }
}
/* 지금 그릴 그림. 아직 만들지 않은 장면이면 다른 장면으로 대신한다 */
function bossNow(e) {
  const n = e.act === 'yardSweep' ? 0 : e.pn || 0, // v23.6 마당을 여는 동안 둘은 갈라져 하나씩 선다(짝은 13f의 물건으로)
    f = Math.floor(G.time * (n ? 4 : 2.6)) % 2,
    k = e.kind + n;
  return BOSS_PICS[k + f] || BOSS_PICS[k + (1 - f)] || bossPic(e.kind, n, f);
}
/* 큰 그림에서는 피해 숫자를 가슴 높이에 띄운다. 막 보스보다 작은 중간 보스(v23.5), 커지는 그슨대(v23.6),
   키가 저마다 다른 제11막부터의 보스(v23.7)는 그림 높이에 맞춘다 */
function bossNumAt(e) {
  const x = e.x + vrnd(-14, 14);
  if (!e.def.m2 && e.kind !== 'geuseunde' && EN[e.kind].st < 11) return [x, e.y - 34 - (e.pn || 0) * 8 + vrnd(-8, 8)];
  const h = bossNow(e).hgt * bossGrow(e);
  return [x, e.y - h * 0.52 + vrnd(-0.13, 0.13) * h];
}
/* 하얗게 보일 때인가. 맞으면 하얘지되, 여러 무기에 쉴 새 없이 맞아도 그림이 보이게 0.4초에 한 번 0.07초까지만(e.wt = 마지막으로 하얘진 때, 여기서만 읽음).
   변신할 때는 빠르게 번쩍인다. 설정 「화면 번쩍임」을 끄면 하얀 채로 있다가 바뀐다 */
function bossFlash(e) {
  if (G.morph && G.morph.e === e) return meta.set.flash ? Math.floor(G.morph.t * 14) % 2 === 0 : e.pn !== G.morph.n;
  if (e.flash > 0 && !(G.time - e.wt < 0.4)) e.wt = G.time;
  return G.time - e.wt < 0.07;
}
/* 정면을 보는 그림(보스 + 모습 번호)은 뒤집지 않는다: 업경을 연 대차사, 해(오른쪽)와 달(왼쪽)이 두 눈인 밤 (v23.6),
   아홉 머리의 상류, 물 위에 몸을 세운 화사, 얼굴 없는 제강, 성벽 위의 궁기, 얼음 쪽과 불 쪽이 갈린 촉음, 몸이 양쪽으로 갈라진 비유 (v23.7) */
const BOSS_FRONT = new Set(
  'saja2 geuseunde2 sangryu0 sangryu1 sangryu2 hwasa1 hwasa2 jegang0 jegang1 jegang2 gunggi2 chokeum0 chokeum1 chokeum2 biyu1'.split(
    ' '
  )
);
/* 첫 모습의 그슨대는 「커지기」로 맞는 자리(처음 14)가 커진 만큼 그림도 커진다 (v23.6) */
const bossGrow = e => (e.kind === 'geuseunde' && !e.pn ? e.r / 14 : 1);
/* 몸: 늘 퇴마사 쪽을 보고, 달리는 동안에는 가는 쪽을 본다 */
function bossBody(e, s) {
  const left = !BOSS_FRONT.has(e.kind + (e.pn || 0)) && (e.dash ? Math.cos(e.dash.a) < 0 : G.P.x < e.x),
    x = e.x + (G.morph && G.morph.e === e ? vrnd(-1.5, 1.5) : 0);
  drawSpr(s, x, e.y + 5 + s.foot - (e.hop || 0), left, bossFlash(e), bossGrow(e));
}
/* 보스 한 마리. 돌려주는 값 = 그림 꼭대기 높이 */
function drawBigBoss(e) {
  const s = bossNow(e),
    grow = bossGrow(e);
  if (e.segs) drawImugi(e);
  else {
    const foot = (w, h, col) => {
      b.fillStyle = col;
      b.beginPath();
      b.ellipse(e.x, e.y + 2, w, h, 0, 0, TAU);
      b.fill();
    };
    foot(s.w * 0.36 * grow, 5.5, 'rgba(0,0,0,0.38)');
    // 큰 기술을 준비하는 표시. 치맛자락이나 발에 가려지지 않게 그림자보다 조금 넓다
    if (e.act && BSK[e.act].mv === 0 && Math.floor(G.time * 10) % 2)
      foot(s.w * 0.36 * grow + 7, 9, 'rgba(255,60,40,0.42)');
    feBody(e, () => bossBody(e, s)); // v23.18
  }
  const top = e.y + 5 + s.foot - (e.hop || 0) - s.hgt * grow,
    say = e.sayT > G.time && phaseDef(e);
  if (say)
    BUBQ.push({
      x: e.x - RCX,
      y: top - RCY + 2,
      txt: say.say,
      col: say.col,
      a: clamp((e.sayT - G.time) / 0.3, 0, 1),
      boss: 1
    });
  return top;
}
/* 보스는 퇴마사 위쪽에 서는 일이 많아 말풍선이 화면 위의 표시에 가린다. 막대·칸·시계·수치·체력 막대·큰 알림과 퇴마사를 피해
   가장 가까운 높이로 옮긴다. 자리가 좁으면 글자에 닿지 않을 만큼만 겹치고, 그래도 없으면 곧 사라질 알림에 겹친다. 단위는 화면 픽셀 */
const HUD_TOP = ['.xpbar', '#slots', '.hudrow .center', '#stats', '#bossbar', '#toast'];
let bubMove = {txt: '', at: 0, dy: 0};
function bubClear(q, x, y, w, h, hero, VH) {
  const cr = cvs.getBoundingClientRect(),
    all = [hero];
  let note = null;
  for (const s of HUD_TOP) {
    const el = $(s),
      r = el && el.getBoundingClientRect();
    if (!r || !r.height) continue;
    const c = s === '#toast' && el.firstElementChild;
    if (c && getComputedStyle(c).opacity < 0.15) continue;
    const box = [r.left - cr.left, r.top - cr.top, r.right - cr.left, r.bottom - cr.top].map(v => v * DPR);
    if (s === '#toast') note = box;
    else all.push(box);
  }
  const near = (L, gap) => {
    L = L.filter(r => x - gap < r[2] && x + w + gap > r[0]);
    return [y, ...L.flatMap(r => [r[3] + gap, r[1] - h - gap])]
      .filter(v => v >= 0 && v + h <= VH && L.every(r => v > r[3] + gap - 1 || v + h < r[1] - gap + 1))
      .sort((a, c) => Math.abs(a - y) - Math.abs(c - y))[0];
  };
  const g = Math.round(h * 0.2),
    tight = -Math.round(h * 0.1), // 글 위아래의 빈 곳은 높이의 5분의 1쯤
    seen = note ? all.concat([note]) : all,
    to = near(seen, g) ?? near(seen, tight) ?? near(all, g) ?? near(all, tight) ?? y;
  if (q.call) return Math.round(to); // 부르는 자리는 땅에 박혀 있다
  const M = bubMove,
    same = M.txt === q.txt && G.time - M.at < 0.3;
  bubMove = {txt: q.txt, at: G.time, dy: same ? M.dy + (to - y - M.dy) * 0.3 : to - y}; // 자리가 바뀌면 미끄러지듯
  return Math.round(y + bubMove.dy);
}
/* 이무기: 물 위로 솟은 몸마디가 뒤따르고 머리만 든다 */
function drawImugi(e) {
  const fl = bossFlash(e);
  for (let i = e.segs.length - 1; i > 0; i--) {
    const {x, y} = e.segs[i],
      k = i < 5 ? 0 : i < 9 ? 1 : i < 12 ? 2 : 3,
      w = 12 - k * 2;
    drawSpr(segPic(e.pn || 0, k), x, y + 6 + Math.sin(G.time * 3 - i * 0.7) * 1.4, false, fl);
    b.fillStyle = 'rgba(190,232,244,0.5)'; // 물결
    b.fillRect(R(x - w), R(y + 6), 5, 1);
    b.fillRect(R(x + w - 5), R(y + 6), 5, 1);
  }
  bossBody(e, bossNow(e));
}
/* 가운데가 (x, y)인 그림 한 장 */
function blitPic(s, x, y, rot, a, flip) {
  const p = s.pad || 0;
  b.save();
  b.globalAlpha = a;
  b.translate(R(x), R(y));
  if (rot) b.rotate(rot);
  if (flip) b.scale(-1, 1);
  b.drawImage(s.n, R(-s.w / 2) - p, R(-s.hgt / 2) - p, s.w + p * 2, s.hgt + p * 2);
  b.restore();
}
/* 가는 쪽으로 돌린다. 왼쪽으로 갈 때는 뒤집어 배가 하늘을 보지 않게 */
const turnTo = (dx, dy) => (dx < 0 ? [Math.atan2(-dy, -dx), true] : [Math.atan2(dy, dx), false]);
const BIT_DRAW = {
  /* 예고의 뒤쪽 절반쯤에 떨어져 at초에 닿고 흐려진다 */
  drop(f, u, s) {
    const q = clamp((u / f.at - 0.55) / 0.45, 0, 1);
    if (!q) return;
    const y = f.y - (1 - q * q) * 130 - s.hgt * 0.4;
    blitPic(s, f.x, y, (f.rot || 0) + (f.spin || 0) * (1 - q), clamp(1 - (u - f.at) / 0.35, 0, 1));
  },
  fly(f, u, s) {
    const k = u / f.life,
      [rot, flip] = f.face ? turnTo(f.x1 - f.x, f.y1 - f.y) : [f.rot || 0, false];
    blitPic(s, f.x + (f.x1 - f.x) * k, f.y + (f.y1 - f.y) * k, rot, 1, flip);
  },
  /* on = 따라다닐 것(용오름의 장판) · bob 둥실거림 */
  stand(f, u, s) {
    const {x, y} = f.on || {x: 0, y: 0},
      up = f.bob ? Math.sin(G.time * 4 + f.x) * 2 : 0;
    blitPic(s, x + f.x, y + f.y + up, f.rot || 0, clamp(Math.min(u / 0.15, (f.life - u) / 0.2), 0, 1));
  },
  /* 뒤로 젖혔다가 at초에 a쪽으로 내려친다. 길이는 len에 맞춘다 */
  swing(f, u, s) {
    const q = Math.min(1, u / f.at),
      back = q < 0.6 ? (-0.9 * q) / 0.6 : -0.9 + 0.9 * Math.min(1, (q - 0.6) / 0.35);
    b.save();
    b.globalAlpha = clamp(1 - (u - f.at) / 0.35, 0, 1);
    b.translate(R(f.x), R(f.y));
    b.rotate(f.a + back * (Math.cos(f.a) < 0 ? -1 : 1) + Math.PI / 2);
    b.drawImage(s.n, R(-s.w / 2), -f.len, s.w, f.len);
    b.restore();
  }
};
function drawBits() {
  for (const f of G.bits) {
    const u = G.time - f.t0;
    if (u < 0 || u >= f.life) continue;
    // blink = 뜨고 감을 때만 둘째 장면(어둠 속의 눈), 나머지는 두 장면이 번갈아
    const k = f.blink ? (u > 0.2 && f.life - u > 0.2 ? 0 : 1) : Math.floor(G.time * 10);
    BIT_DRAW[f.m](f, u, f.spr && bitPic(f.spr, k));
    // 장산범이 부르는 말(v23.5) · 탈이 내는 추임새(v23.6, 춤추는 그슨대를 따라다닌다)
    if (f.say)
      BUBQ.push({
        x: f.x + (f.on ? f.on.x : 0) - RCX,
        y: f.y + (f.on ? f.on.y : 0) - 10 - RCY,
        txt: f.say,
        col: '#8a6ac0',
        call: 1,
        a: clamp((f.life - u) / 0.2, 0, 1)
      });
  }
  b.globalAlpha = 1;
}
/* 제 그림이 있는 요괴 탄. 떠서 기다리는 동안(닿지 않음)은 흐리게, 달려들기 직전에 또렷해진다 */
function drawBossBul(q) {
  const [rot, flip] = q.plant ? plantTurn(q) : q.beast ? beastTurn(q) : q.face ? turnTo(q.vx, q.vy) : [0, false];
  blitPic(bitPic(q.spr, Math.floor(G.time * 9 + (q.sd || 0))), q.x, q.y, rot, q.ghost && q.wait > 0.3 ? 0.5 : 1, flip);
}
/* 「불 꺼진 산사」: 등불 둘레만 남기고 화면이 어두워진다. 덮치기 직전에는 붉게 깜빡인다 */
function drawLamp() {
  const J = G.lamp;
  if (!J) return;
  if (J.flip || J.wing) return drawFlip(J, 1 - J.t / J.max); // v23.7
  if (J.shade || J.sky) return drawSafe(J); // v23.6
  const {x, y} = G.P,
    k = 1 - J.t / J.max,
    all = () => b.rect(x - W, y - H, W * 2, H * 2);
  b.beginPath();
  all();
  for (const l of J.L) {
    b.moveTo(l.x + l.r, l.y);
    b.arc(l.x, l.y, l.r, 0, TAU, true);
  }
  b.fillStyle = `rgba(20,4,30,${0.3 + k * 0.5})`;
  b.fill();
  for (const l of J.L) {
    pxRing(l.x, l.y, l.r, l.r, '#ffd070', 0, 0, 0);
    b.fillStyle = 'rgba(255,200,90,0.14)';
    b.beginPath();
    b.arc(l.x, l.y, l.r, 0, TAU);
    b.fill();
  }
  if (J.t < 0.5 && Math.floor(G.time * 12) % 2) {
    b.fillStyle = 'rgba(200,30,60,0.12)';
    b.beginPath();
    all();
    b.fill();
  }
}
