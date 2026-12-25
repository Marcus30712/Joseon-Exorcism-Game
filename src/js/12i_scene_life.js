/* ======================= v23.8 막마다의 장면 — 놓는 법과 살아 있는 것 =======================
   보이기만 한다. 규칙은 읽기만 하고 게임 난수를 쓰지 않는다. 설계 docs/superpowers/specs/2026-12-25-battle-traces-design.md §5.2
   - 장면은 땅 조각(vfxChunk)을 구울 때 한 번 새긴다(scBake). 그래서 매 장면 드는 시간이 없다. 절약 모드는 땅 조각을 쓰지 않으므로 장면도 없다
   - 자리는 막 번호와 눈금으로만 정해진다(scAt). 되돌아가면 그 자리에 그대로 있다
   - 길을 막는 물건의 절반 남짓은 그 막의 무너진 토막으로 그림만 바뀐다(drawObstacles가 scRuinAt에 물어봄). 막는 자리와 크기(obstAt)는 그대로다
   - 그림은 처음 쓸 때 만들되 한 프레임에 한 장까지(scReady · scWarm). 아직 만들지 않은 그림이 걸린 땅 조각은 다음 프레임에 굽는다 */
const SC_CELL = 190, // 눈금
  SC_RATE = 0.765, // 장면을 두려는 눈금의 몫. 물건에 막혀 못 놓는 자리를 빼고 열에 일곱
  SC_TRY = 8, // 물건을 피해 자리를 옮겨 보는 횟수
  SC_EATEN = 0.6, // 뜯을 것이 있는 장면에 짐승이 와 있는 몫
  SC_BROKEN = 0.6, // 길을 막는 물건 가운데 무너진 토막으로 바뀌는 몫
  SC_HANDS = 0.4; // 토막의 벽에 손자국이 찍힌 몫

/* ---------- 자리 ---------- */
const SC_AT = new Map();
/* 눈금 (gx, gy)의 장면 {s, x, y, flip, fed}. 없으면 null */
function scAt(si, gx, gy) {
  const key = si + ':' + gx + ':' + gy;
  let q = SC_AT.get(key);
  if (q === undefined) {
    if (SC_AT.size > 600) SC_AT.clear();
    SC_AT.set(key, (q = scPut(si, gx, gy)));
  }
  return q;
}
function scPut(si, gx, gy) {
  const L = SC_SCENE[si],
    X = gx + si * 131, // 막마다 다른 자리
    Y = gy - si * 57;
  if (!L || (!gx && !gy) || hash(X * 5 + 11, Y * 9 - 3) > SC_RATE) return null;
  const k = gx * 2 + gy * 3 + (hash(X * 3 + 1, Y * 7 + 2) < 0.5 ? 0 : 1), // 가로 이웃과 1~3, 세로 이웃과 2~4가 달라 늘 다른 장면
    s = L[((k % 6) + 6) % 6];
  for (let t = 0; t < SC_TRY; t++) {
    const x = gx * SC_CELL + 2 + Math.round(hash(X + 2 + t * 31, Y) * (SC_CELL - 4 - s.w)),
      y = gy * SC_CELL + 2 + Math.round(hash(X, Y + 2 + t * 17) * (SC_CELL - 4 - s.h));
    if (scFree(si, x, y, s))
      return {
        s,
        x,
        y,
        flip: hash(X + 7, Y + 5) < 0.5,
        fed: !!SC_FEED[s.id] && hash(X * 17 + 3, Y * 5 + 9) < SC_EATEN
      };
  }
  return null;
}
/* 길을 막는 물건이나 등불 기둥이 장면 위에 서거나, 바로 아래에 서서 장면을 가리지 않는 자리인가 */
function scFree(si, x, y, s) {
  for (let ty = Math.floor((y - 8) / OT) - 1; ty <= Math.floor((y + s.h + 22) / OT); ty++)
    for (let tx = Math.floor((x - 14) / OT) - 1; tx <= Math.floor((x + s.w + 14) / OT); tx++) {
      const o = obstAt(tx, ty);
      if (o && o.x + o.r + 2 > x && o.x - o.r - 2 < x + s.w && o.y > y + 3 && o.y < y + s.h + 22) return false;
    }
  const T = VFX_LAMP_T;
  for (let ty = Math.floor((y - 50) / T); ty <= Math.floor((y + s.h - 36) / T); ty++)
    for (let tx = Math.floor((x - 50) / T); tx <= Math.floor((x + s.w - 40) / T); tx++) {
      if (!vfxLampAt(tx, ty, si)) continue;
      const lx = tx * T + 40,
        ly = ty * T + 50;
      if (lx + 9 > x && lx < x + s.w && ly > y + 5 && ly < y + s.h + 14) return false;
    }
  return true;
}
/* 네모에 걸친 장면들 */
function scIn(si, x, y, w, h) {
  const out = [];
  for (let gy = Math.floor(y / SC_CELL); gy <= Math.floor((y + h - 1) / SC_CELL); gy++)
    for (let gx = Math.floor(x / SC_CELL); gx <= Math.floor((x + w - 1) / SC_CELL); gx++) {
      const q = scAt(si, gx, gy);
      if (q && q.x < x + w && q.x + q.s.w > x && q.y < y + h && q.y + q.s.h > y) out.push(q);
    }
  return out;
}

/* ---------- 그림 ---------- 이 막의 것만 가지고 있는다 */
const SC_IMG = new Map();
let scNow = -1, // 그림을 가지고 있는 막
  scLeft = 0; // 이번 프레임에 더 만들 수 있는 그림
const scKey = (s, flip, fed) => s.id + (flip ? '<' : '') + (fed ? '+' : '');
/* fed면 뜯긴 자리까지 그린다 */
function scImg(s, flip, fed) {
  const key = scKey(s, flip, fed);
  let c = SC_IMG.get(key);
  if (c) return c;
  if (flip) {
    const a = scImg(s, false, fed);
    c = vfxCanvas(s.w, s.h, x => {
      x.translate(s.w, 0);
      x.scale(-1, 1);
      x.drawImage(a, 0, 0);
    });
  } else {
    const g = new TrG(s.w, s.h);
    s.f(g);
    if (fed) for (const w of SC_FEED[s.id].gash) g.gash(...w);
    c = g.canvas();
  }
  SC_IMG.set(key, c);
  return c;
}
/* 프레임의 처음(vfxGroundChunks): 그림 한 장의 몫을 주고, 막이 바뀌었으면 앞 막의 그림을 버린다 */
function scFrame(si) {
  scLeft = 1;
  if (scNow === si) return;
  scNow = si;
  SC_IMG.clear();
}
/* 이 땅 조각에 걸친 장면의 그림이 모두 있는가. 없으면 몫이 남은 만큼 만든다 */
function scReady(si, ox, oy) {
  if (!trGore()) return true;
  let all = true;
  for (const q of scIn(si, ox, oy, VFX_CH, VFX_CH)) {
    if (SC_IMG.has(scKey(q.s, q.flip, q.fed))) continue;
    if (scLeft-- > 0) scImg(q.s, q.flip, q.fed);
    else all = false;
  }
  return all;
}
/* 프레임의 끝: 남은 몫으로 이 막의 다른 그림을 미리 만든다. 처음 가는 곳에서 멈칫하지 않게 */
function scWarm(si) {
  if (scLeft <= 0 || !trGore()) return;
  for (const s of SC_SCENE[si] || [])
    for (const fed of SC_FEED[s.id] ? [false, true] : [false])
      for (const flip of [false, true])
        if (!SC_IMG.has(scKey(s, flip, fed))) {
          scLeft--;
          scImg(s, flip, fed);
          return;
        }
}
/* 땅 조각에 새긴다. 조각에 걸친 장면을 모두 그리므로 이웃 조각과 이어진다 */
function scBake(g, si, ox, oy) {
  if (!trGore()) return;
  for (const q of scIn(si, ox, oy, VFX_CH, VFX_CH)) g.drawImage(scImg(q.s, q.flip, q.fed), q.x - ox, q.y - oy);
}

/* ---------- 무너진 토막 ---------- */
SC_RUIN.forEach(L => L.sort((a, c) => a.w - c.w)); // 너비 차례: 작은 물건에는 앞의 것만 선다
/* 길을 막는 물건 o 대신 설 토막. 그림이 막는 너비보다 양쪽 5칸 넘게 넓은 것은 쓰지 않는다. 없으면 null(옛 그림) */
function scRuinAt(si, tx, ty, o) {
  if (!trGore() || hash(tx * 7 + 3, ty * 11 + 9) > SC_BROKEN) return null;
  const L = SC_RUIN[si];
  let n = 0;
  while (n < L.length && L[n].w <= 2 * (o.r + 5)) n++;
  if (!n) return null;
  const h = hash(tx * 5 + si, ty * 3 + 17); // 절반은 들어가는 것 가운데 가장 넓은 것(큰 물건이 드물어 넓은 토막이 거의 안 나오므로)
  return L[h < 0.5 ? n - 1 : Math.floor((h - 0.5) * 2 * n)];
}
const scHandAt = (s, tx, ty) => !!s.hand && hash(tx * 3 + 2, ty * 13 + 1) < SC_HANDS;
/* 벽을 짚고 미끄러진 손: f 손바닥과 손가락 · m 흘러내린 것 */
const SC_HAND = [
  '..f.f..',
  '..f.f.f',
  'f.f.f.f',
  'ff.fff.',
  '.fffff.',
  '..ffff.',
  '..fff..',
  '.m..m..',
  '.m.....',
  '.m.....'
];
const SC_RIMG = new Map();
/* sp = 튄 피 {n 1~3, bl 색} 또는 null */
function scRuinImg(s, flip, hand, sp) {
  const key = s.id + (flip ? '<' : '') + (hand ? 'h' : '') + (sp ? sp.n + sp.bl : '');
  let c = SC_RIMG.get(key);
  if (c) return c;
  if (sp) c = blSoak(scRuinImg(s, flip, hand, null), sp.n, s.id.length + s.w, 0.25, false, sp.bl);
  else if (flip || hand) {
    const a = scRuinImg(s, false, false, null);
    c = vfxCanvas(s.w, s.h, x => {
      if (flip) {
        x.translate(s.w, 0);
        x.scale(-1, 1);
      }
      x.drawImage(a, 0, 0);
      if (!hand) return;
      x.globalCompositeOperation = 'source-atop'; // 벽 밖으로 나가지 않게
      SC_HAND.forEach((r, j) => {
        for (let i = 0; i < r.length; i++)
          if (r[i] !== '.') {
            x.fillStyle = r[i] === 'f' ? SC_WET : SC_DRY;
            x.fillRect(s.hand[0] + i, s.hand[1] + j, 1, 1);
          }
      });
    });
  } else {
    const g = new TrG(s.w, s.h);
    s.f(g);
    c = g.canvas();
  }
  SC_RIMG.set(key, c);
  return c;
}
/* 그림의 아래 가운데가 막는 자리의 가운데(조금 아래)에 온다 */
function scRuinDraw(s, tx, ty, o) {
  const x = R(o.x - s.w / 2),
    y = R(o.y);
  b.fillStyle = 'rgba(0,0,0,0.35)';
  b.fillRect(x + 2, y + 2, s.w - 4, 3);
  b.drawImage(scRuinImg(s, hash(tx, ty + 7) < 0.5, scHandAt(s, tx, ty), blSplat(tx + ':' + ty)), x, y - s.h + 5);
}
