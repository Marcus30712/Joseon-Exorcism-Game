/* ======================= v23.4 싸움터의 흔적 — 피 =======================
   보이기만 한다. 규칙은 읽기만 하고 게임 난수를 쓰지 않는다. 설계 docs/superpowers/specs/2026-12-25-battle-traces-design.md §4.2
   - 요괴가 쓰러지면(trFall → blKill) 퇴마사의 반대쪽으로 부채꼴로 튀고, 몸 밑에 웅덩이가 번진다(G.fresh)
   - 다 번지면(0.35초) 마른 색으로 땅 조각에 새기고(blStamp), 그 위의 젖은 피는 3초에 걸쳐 옅어진다. 그래서 마르는 동안 깜빡이거나 뚝 끊기지 않는다.
     새긴 것은 조각마다 목록(G.blood)에 적어 두어 조각을 다시 구워도 나온다(blBake). 막이 끝날 때까지 남아도 매 장면 드는 시간이 없다
   - 조각 하나에 보통 요괴 서른 마리의 피까지 남는다. 넘치는 피는 새기지 않고 옅어지며 사라진다. 엘리트와 보스의 피는 늘 남는다
   - 튄 쪽의 가까운 나무와 바위(G.splat), 퇴마사의 옷(G.gory), 밟은 뒤의 발자국(G.wet), 다친 강한 요괴가 흘리는 핏방울
   - 불과 번개로 쓰러뜨리면(blBurns) 피 대신 숯
   절약 모드에는 없다(땅 조각을 쓰지 않음). 켜고 끄기는 trGore() */
const BL_LIFE = 3, // 젖은 피가 다 옅어지기까지(초)
  BL_SET = 0.35, // 다 번져 마른 자국을 새기는 때
  BL_WET = 0.9, // 이때부터 옅어진다
  BL_FRESH = 16, // 젖은 피 한도(넘으면 먼저 것부터 일찍 마른다)
  BL_PUT = 6, // 한 장면에 땅에 새기는 수
  BL_KILLS = 30, // 땅 조각 하나에 피가 남는 보통 요괴의 수
  BL_SMALL = 70, // 땅 조각 하나의 작은 자국(발자국·핏방울)
  BL_REACH = 34, // 나무와 바위에 튀는 거리
  BL_NEAR = 44, // 옷에 튀는 거리
  BL_STEPS = 12, // 웅덩이를 밟은 뒤의 발자국
  BL_FAR = 1.35; // 「진하게」에서 튀는 거리의 배수
/* 피의 크기: 0 보통 · 1 엘리트 · 2 중간 보스와 옛 그림의 막 보스 · 3 새로 그린 큰 막 보스. rx·ry 웅덩이, len 튀는 거리 */
const BL_SIZE = [
  {rx: 9, ry: 4, len: 30},
  {rx: 20, ry: 8, len: 50},
  {rx: 33, ry: 13, len: 74},
  {rx: 54, ry: 20, len: 104}
];
const blSizeOf = e =>
  e.boss ? (bigBoss(e.kind) && BOSS_ART[e.kind].length > 2 ? 3 : 2) : e.elite || entK(e) >= 1.5 ? 1 : 0; // 「캐릭터·요괴 크기」를 키우면 피도 한 단계 크게
/* f 밝은 피 · w 젖은 빛 · m 마르는 피 · d 마른 피 · o 마른 가장자리. 붉은 쪽도 경고의 붉은색(#ff3a2a)에서 멀리 둔다 */
const BL_HUE = {
  [TRB]: {f: '#7e0f18', w: '#94161e', m: '#5a0c14', d: '#3e090f', o: '#2c0a0e'},
  [TRB_GOO]: {f: '#4c5a1e', w: '#66762c', m: '#37431a', d: '#232b10', o: '#171d0a'},
  [TRB_INK]: {f: '#372b4a', w: '#4c3e64', m: '#251e33', d: '#171220', o: '#0c0a12'},
  [TRB_SEA]: {f: '#28505e', w: '#3c6c7c', m: '#1e3844', d: '#182630', o: '#0e181e'}
};
const blHue = bl => BL_HUE[bl];

/* 불과 번개로 쓰러뜨리는 것: 쑥뜸 · 신기전 · 진천뢰 · 벼락 · 뇌공 · 신기 화살비 · 진천 철벽, 무당의 궁극 오의(벼락 열넷), 주작과 청룡의 신내림 */
const TR_BURN = new Set(['tteum', 'singijeon', 'jincheon', 'byeorak', 'noegong', 'f_singihwa', 'f_cheolbyeok']);
const blBurns = src =>
  TR_BURN.has(src) ||
  (src === 'ult' && G.cid === 'mudang') ||
  (src === 'call' && ['jujak', 'cheongryong'].includes(callGod()));
/* 출처만으로는 알 수 없는 불과 벼락: 이 안에서 쓰러지는 것은 숯이 된다. 표시만 켰다 끄고 규칙은 건드리지 않는다.
   벼락 bolt(전우치·우사·담금질 「뇌전」·용호상박 …), 화상(updEnemies), 맹화호, 수화상제가 쓴다 */
let TR_HOT = 0;
function trHot(f) {
  const h = TR_HOT;
  TR_HOT = 1;
  try {
    f();
  } finally {
    TR_HOT = h;
  }
}

/* ---------- 그림(처음 쓸 때 한 번) ---------- bx·by: 가운데에서 그림 왼쪽 위까지 */
const BL_IMG = new Map();
function blMake(key, w, h, bx, by, f) {
  let c = BL_IMG.get(key);
  if (!c) {
    const g = new TrG(w, h);
    f(g);
    c = g.canvas();
    c.bx = bx;
    c.by = by;
    BL_IMG.set(key, c);
  }
  return c;
}
/* 웅덩이. st 0~2 번지는 피 · 3 마르는 피 · 4 마른 피 */
function blPool(size, sd, st, bl) {
  const {rx, ry} = BL_SIZE[size],
    k = [0.5, 0.75, 1, 1, 1][st],
    w = rx * 2 + 8,
    h = ry * 2 + 8;
  return blMake('p' + [size, sd, st, bl], w, h, -w / 2, -h / 2, g => {
    const c = blHue(bl),
      [edge, core] = st < 3 ? [c.m, c.f] : st === 3 ? [c.d, c.m] : [c.o, c.d];
    g.blot(w / 2, h / 2, rx * k, ry * k, edge, sd * 1.7 + size + 2, core);
    if (st < 3)
      for (let i = 0; i < 2 + size * 3; i++)
        g.u.d(w / 2 + (hash(i, sd + 5) - 0.55) * rx * k, h / 2 + (hash(i + 4, sd) - 0.6) * ry * k * 0.8, c.w); // 젖은 빛
  });
}
/* 부채꼴로 튄 피. dir 0 오른쪽 · 4 아래 · 8 왼쪽 · 12 위(큰 것은 여덟 방향만). st 0 젖은 피 · 1 마르는 피 · 2 마른 피. far 「진하게」: 더 멀리 */
function blSpray(dir, sd, size, st, bl, far) {
  if (size) dir &= ~1;
  sd = size ? 0 : sd & 1;
  const key = 's' + [dir, sd, size, st, bl, far ? 1 : 0];
  if (BL_IMG.has(key)) return BL_IMG.get(key);
  const L = BL_SIZE[size].len * (far ? BL_FAR : 1),
    a0 = (dir * Math.PI) / 8,
    c = blHue(bl),
    col = st === 0 ? [c.f, c.w, c.m] : st === 1 ? [c.m, c.m, c.d] : [c.d, c.d, c.o],
    D = [],
    s = dir * 7 + sd * 101 + size * 13;
  const dot = (x, y, w, h, q) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D.push([Math.round(x) + i, Math.round(y * 0.66) + j, q]);
  };
  for (let k = 0; k < 6 + size * 3; k++) {
    // 줄기: 뿌리 쪽은 굵고 끝으로 갈수록 끊긴다
    const a = a0 + (hash(s + k, 3) - 0.5) * 0.95,
      len = L * (0.35 + hash(s + k, 5) * 0.7);
    for (let d = 5; d < len; d++)
      if (hash(s + k * 7, d) > (d / len) * 0.72)
        dot(Math.cos(a) * d, Math.sin(a) * d, d < len * 0.45 ? 2 : 1, 1, col[k % 3]);
  }
  for (let k = 0; k < 24 + size * 16; k++) {
    // 방울
    const a = a0 + (hash(s + k, 11) - 0.5) * 1.5,
      d = 6 + Math.pow(hash(s + k, 13), 0.7) * L * 1.3,
      w = hash(s + k, 17) < 0.3 ? 2 : 1;
    dot(Math.cos(a) * d, Math.sin(a) * d, w, w === 2 && hash(k, s) < 0.5 ? 2 : 1, col[k % 3]);
  }
  const xs = D.map(q => q[0]),
    ys = D.map(q => q[1]),
    x0 = Math.min(...xs),
    y0 = Math.min(...ys);
  return blMake(key, Math.max(...xs) - x0 + 1, Math.max(...ys) - y0 + 1, x0, y0, g =>
    D.forEach(([x, y, q]) => g.u.d(x - x0, y - y0, q))
  );
}
/* 발자국(v 0 옆걸음 · 1 세로걸음) */
const BL_FOOT = [
  [
    [0, 1],
    [1, 1],
    [1, 2],
    [3, 1]
  ],
  [
    [1, 0],
    [1, 1],
    [2, 1],
    [1, 3]
  ]
];
const blPrint = (v, dry, bl) =>
  blMake('f' + [v, dry, bl], 4, 4, -2, -2, g => {
    const c = blHue(bl);
    BL_FOOT[v].forEach(([x, y], i) => g.u.d(x, y, dry ? c.d : i ? c.m : c.f));
  });
/* 핏방울 */
const blDrip = (k, bl) =>
  blMake('d' + [k, bl], 9, 6, -4, -3, g =>
    g.blot(4, 3, 1.6 + k * 0.7, 1.2 + k * 0.4, blHue(bl).m, k + 2).dots(4, 3, 3 + k, 4, blHue(bl).d, k + 5)
  );
/* 숯이 된 자리의 그을음 */
function blSoot(size, sd) {
  const rx = [9, 18, 28, 44][size],
    ry = [4, 8, 12, 17][size];
  return blMake('c' + [size, sd], rx * 2 + 8, ry * 2 + 8, -rx - 4, -ry - 4, g =>
    g
      .blot(rx + 4, ry + 4, rx, ry, '#141014', sd + 1, '#0a080a')
      .dots(rx + 4, ry + 4, 10 + size * 8, rx * 1.1, '#1c181a', sd + 3)
  );
}

/* ---------- 땅에 새기기 ---------- */
/* 땅 조각의 목록. n은 이 조각에서 쓰러져 피를 남긴 보통 요괴의 수 */
function blTile(k) {
  let L = G.blood.get(k);
  if (!L) G.blood.set(k, (L = {big: [], small: [], n: 0}));
  return L;
}
const blKey = (x, y) => vfxSi() + ':' + Math.floor(x / VFX_CH) + ':' + Math.floor(y / VFX_CH);
/* (x, y)를 가운데로 그림 하나를 땅에 새긴다. 걸친 조각 모두에 적고, 이미 구운 조각에는 바로 그린다. 작은 자국은 조각이 가득 찼으면 새기지 않는다 */
function blStamp(im, x, y, small) {
  const si = vfxSi(),
    X = R(x + im.bx),
    Y = R(y + im.by),
    E = VFX_CH;
  if (scClean(X, Y, im.width, im.height)) return; // v23.8 가사를 덮은 스님에게는 닿지 않게
  for (let iy = Math.floor(Y / E); iy <= Math.floor((Y + im.height - 1) / E); iy++)
    for (let ix = Math.floor(X / E); ix <= Math.floor((X + im.width - 1) / E); ix++) {
      const k = si + ':' + ix + ':' + iy,
        L = blTile(k)[small ? 'small' : 'big'];
      if (small && L.length >= BL_SMALL) continue;
      L.push({im, x: X, y: Y});
      const c = VFXS.chunkSi === si && VFXS.chunks.get(k);
      if (c) c.getContext('2d').drawImage(im, X - ix * E, Y - iy * E);
    }
}
/* 땅 조각을 구울 때(vfxChunk가 부름) 적어 둔 자국을 다시 새긴다 */
function blBake(g, si, ix, iy) {
  const L = trGore() && G.blood.get(si + ':' + ix + ':' + iy);
  if (L) for (const s of [...L.big, ...L.small]) g.drawImage(s.im, s.x - ix * VFX_CH, s.y - iy * VFX_CH);
}
/* 마른 자국을 새긴다(한 번만). 가득 찬 자리의 것은 새기지 않는다. 숯은 그을린 자리 하나.
   보스의 피는 그림이 커서 한꺼번에 만들면 멈칫한다 → 조각으로 나누어 차례를 기다리게 한다(그동안은 젖은 피가 위에 있다) */
function blSet(q) {
  if (q.set) return;
  q.set = true;
  if (!q.keep) return;
  const parts = q.burn
    ? [() => blStamp(blSoot(q.size, q.sd & 3), q.x, q.y + 1)]
    : q.dirs.map(d => () => blStamp(blSpray(d, q.sd, q.size, 2, q.bl, q.far), q.x, q.y));
  if (!q.burn) parts.push(() => blStamp(blPool(q.size, q.sd & 3, 4, q.bl), q.x, q.y + 2));
  if (q.size > 1) G.due.push(...parts.map(put => ({put})));
  else for (const put of parts) put();
}
/* 기다리는 것 하나를 새긴다. 돌려주는 값은 한 장면의 몫에서 쓴 만큼 */
function blNext() {
  const q = G.due.shift();
  if (q.put) {
    q.put();
    return BL_PUT;
  }
  blSet(q);
  return 1;
}

/* ---------- 쓰러지는 순간 ---------- trFall이 부른다. burn이면 숯 */
function blKill(e, burn) {
  const bl = !LOW && trGore() && blOf(e);
  if (!bl) return;
  const P = G.P,
    dx = e.x - P.x,
    dy = e.y - P.y,
    a = Math.atan2(dy, dx),
    h = hash(Math.round(e.x) * 3 + 1, Math.round(e.y) * 5 + 2),
    size = blSizeOf(e),
    strong = e.boss || e.elite,
    L = blTile(blKey(e.x, e.y)),
    keep = strong || L.n < BL_KILLS;
  if (keep && !strong) L.n++;
  if (burn) {
    if (keep) G.due.push({x: e.x, y: e.y, size, sd: Math.floor(h * 4), keep, burn});
    return;
  }
  const d0 = Math.round(a / (Math.PI / 8) + (h - 0.5) * 1.2) & 15,
    more = !trMax() ? [] : strong ? [3, 6, 10, 13] : [8]; // 「진하게」: 뒤로도, 강한 요괴는 다섯 쪽으로
  if (G.fresh.length >= BL_FRESH) {
    const i = Math.max(
        0,
        G.fresh.findIndex(q => q.size < 2)
      ), // 보스의 피는 함께 스러진 무리에 밀려나지 않는다
      old = G.fresh.splice(i, 1)[0];
    if (!old.set && old.keep) G.due.push(old); // 한꺼번에 많이 쓰러지면 몇 장면에 나누어 새긴다
  }
  G.fresh.push({
    x: e.x,
    y: e.y,
    t: G.time,
    dirs: [d0, ...more.map(m => (d0 + m) & 15)],
    size,
    sd: Math.floor(h * 16),
    bl,
    far: trMax(),
    keep,
    set: false
  });
  if (bl === TRB && Math.hypot(dx, dy) < BL_NEAR) G.gory++;
  // 튄 쪽의 가까운 나무와 바위
  const tx = Math.floor(e.x / OT),
    ty = Math.floor(e.y / OT);
  for (let j = -1; j <= 1; j++)
    for (let i = -1; i <= 1; i++) {
      const o = obstAt(tx + i, ty + j);
      if (!o) continue;
      const ox = o.x - e.x,
        oy = o.y - e.y;
      if (Math.hypot(ox, oy) > BL_REACH + o.r || Math.cos(Math.atan2(oy, ox) - a) < 0.3) continue;
      const k = tx + i + ':' + (ty + j);
      G.splat[k] = {n: Math.min(3, (G.splat[k] ? G.splat[k].n : 0) + 1), bl}; // 색은 마지막에 튄 것
    }
}

/* ---------- 매 장면 ---------- drawFallen이 부른다 */
const BL_LAST = new WeakMap(); // 다친 강한 요괴가 마지막으로 흘린 자리
function blTick() {
  if (!trGore()) {
    G.fresh.length = G.due.length = 0; // 끄면 아직 새기지 않은 피는 버린다(절약 모드를 오가도 되살아나지 않게)
    return;
  }
  if (LOW) {
    // 싸우다 절약 모드로 바뀌면 바로 마른 자국으로
    while (G.fresh.length) blSet(G.fresh.pop());
    while (G.due.length) blNext();
  }
  if (LOW) return;
  let n = 0;
  while (G.due.length && n < BL_PUT) n += blNext();
  const P = G.P,
    t = G.time;
  for (let i = 0; i < G.fresh.length; ) {
    const q = G.fresh[i],
      a = t - q.t,
      {rx, ry} = BL_SIZE[q.size];
    if (a >= BL_SET && !q.set && n++ < BL_PUT) blSet(q); // 이 장면의 땅은 이미 그렸지만, 젖은 피가 위에 남아 있어 깜빡이지 않는다
    if (a >= BL_LIFE) {
      blSet(q);
      G.fresh.splice(i, 1);
      continue;
    }
    if (a > 0.3 && Math.abs(P.x - q.x) < rx * 0.65 && Math.abs(P.y - q.y - 2) < ry) {
      G.wet = BL_STEPS;
      G.wetC = q.bl;
    }
    i++;
  }
  blWalk(P);
  blBleed();
}
/* 발자국: 일곱 칸에 한 걸음 */
function blWalk(P) {
  const s = G.step || (G.step = [P.x, P.y]),
    dx = P.x - s[0],
    dy = P.y - s[1],
    d2 = dx * dx + dy * dy;
  if (d2 < 49) return;
  if (G.wet > 0 && d2 < 3600) {
    // 60칸 넘게 옮겨 갔으면 걸은 것이 아니다
    const v = Math.abs(dy) > Math.abs(dx) ? 1 : 0,
      side = G.wet % 2 ? 2 : -2;
    blStamp(blPrint(v, G.wet > BL_STEPS / 2 ? 0 : 1, G.wetC), P.x + (v ? side : 0), P.y + (v ? 0 : side * 0.5), true);
    G.wet--;
  }
  G.step = [P.x, P.y];
}
/* 체력이 절반 아래인 엘리트와 보스는 지나간 자리에 핏방울을 흘린다 */
function blBleed() {
  for (const e of G.enemies) {
    if (!(e.elite || e.boss) || e.dead || e.prop || e.clone || e.hp >= e.maxHp / 2) continue;
    const l = BL_LAST.get(e);
    if (l && (e.x - l[0]) ** 2 + (e.y - l[1]) ** 2 < 100) continue;
    BL_LAST.set(e, [e.x, e.y]);
    const bl = l && blOf(e),
      k = Math.floor(e.x) + Math.floor(e.y);
    if (bl) blStamp(blDrip(k & (e.boss ? 3 : 1), bl), e.x + (((Math.floor(e.x) % 5) + 5) % 5) - 2, e.y + 1, true);
  }
}
/* 젖은 피. 몸보다 먼저 그린다 */
function blDraw(cx, cy) {
  const put = (im, X, Y) => {
    const x = R(X + im.bx - cx),
      y = R(Y + im.by - cy);
    if (x >= W || y >= H || x + im.width <= 0 || y + im.height <= 0) return;
    if (!scClean(R(X + im.bx), R(Y + im.by), im.width, im.height)) b.drawImage(im, x, y);
  };
  const room = BL_FRESH - G.fresh.length;
  let n = 0; // 밀려날 차례. 보스의 피는 밀려나지 않으므로 세지 않는다
  G.fresh.forEach(q => {
    const t = G.time - q.t,
      k = q.size > 1 ? 1 : Math.min(1, (++n + room) / 4); // 한도가 차면 먼저 튄 넷부터 옅어진다(뚝 사라지지 않게)
    b.globalAlpha = k * (t < BL_WET ? 1 : Math.max(0, 1 - (t - BL_WET) / (BL_LIFE - BL_WET)));
    q.dirs.forEach((d, j) => {
      if (t > 0.08 + j * 0.03) put(blSpray(d, q.sd, q.size, t < BL_WET + j * 0.05 ? 0 : 1, q.bl, q.far), q.x, q.y); // 여러 쪽으로 튈 때는 하나씩 잇달아
    });
    put(blPool(q.size, q.sd & 3, t < 0.12 ? 0 : t < BL_SET ? 1 : t < BL_WET ? 2 : 3, q.bl), q.x, q.y + 2);
  });
  b.globalAlpha = 1;
}
/* 숯이 된 몸의 불씨와 연기. 몸 위에 그린다 */
function blEmbers(cx, cy) {
  if (LOW) return;
  for (const q of G.fallen) {
    const t = G.time - q.t;
    if (!q.e.burn || t > 3.5) continue;
    const x = q.x - cx,
      y = q.y - cy;
    for (let i = 0; i < 5; i++) {
      if (hash(i, Math.floor(G.time * 6) + i) < 0.35 + t * 0.15) continue;
      b.fillStyle = i % 2 ? '#e07a28' : '#a83a18';
      b.fillRect(R(x - 6 + hash(i, R(q.x)) * 12), R(y - 3 + hash(i + 3, R(q.y)) * 5), 1, 1);
    }
    b.fillStyle = '#6a6470';
    for (let i = 0; i < 4; i++) {
      const u = (t * 0.7 + i * 0.25) % 1;
      b.globalAlpha = 0.3 * (1 - u) * Math.min(1, (3.5 - t) * 1.5);
      b.fillRect(R(x + Math.sin(u * 5 + i * 2) * 3 - 1), R(y - 5 - u * 18), 2, 2);
    }
    b.globalAlpha = 1;
  }
}

/* ---------- 옷과 물건에 묻은 피 ---------- */
/* 그림 안쪽에만 칠한다. lv 1~3, y0 위에서 얼마만큼은 깨끗하게 */
function blSoak(img, lv, sd, y0, flip, bl = TRB) {
  const w = img.width,
    h = img.height,
    C = blHue(bl);
  return vfxCanvas(w, h, x => {
    x.drawImage(img, 0, 0);
    x.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < [0, 9, 20, 36][lv]; i++) {
      const X = Math.floor(hash(i, sd) * w),
        Y = Math.floor(h * (y0 + (1 - y0) * hash(i + 7, sd + 3)));
      x.fillStyle = i % 3 ? C.m : C.f;
      x.fillRect(flip ? w - 1 - X : X, Y, 1, i % 4 ? 1 : 2 + (i % 3));
    }
  });
}
/* 퇴마사의 그림 하나를 피 묻은 그림으로. 견습에게는 쓰지 않는다 */
const BL_HERO = new WeakMap();
function blHero(s) {
  const lv = LOW || !trGore() ? 0 : G.gory >= 70 ? 3 : G.gory >= 25 ? 2 : G.gory >= 6 ? 1 : 0;
  if (!lv) return s;
  let L = BL_HERO.get(s);
  if (!L) BL_HERO.set(s, (L = []));
  const k = lv + (refineOn() ? 0 : 4); // 「그림 다듬기」를 바꾸면 다른 그림
  return L[k] || (L[k] = {...s, soak: lv, n: blSoak(s.n, lv, 11, 0.42), f: blSoak(s.f, lv, 11, 0.42, true)});
}
/* 나무나 바위에 튄 것 {n 1~3단계, bl 색}. 없으면 null */
const blSplat = k => (!LOW && trGore() && G.splat[k]) || null;
/* 물건마다 몸통이 확실히 있는 자리 [x, y, 너비, 높이](발밑 가운데가 0, r은 물건의 반지름) */
const BL_BODY = {
  jang: r => [-r * 0.7, -r * 1.1, r * 1.4, r],
  rock: r => [-r * 0.6, -r * 1.1, r * 1.2, r],
  reef: r => [-r * 0.6, -r * 1.1, r * 1.2, r],
  rampart: r => [-r, -r * 1.3, r * 2, r * 1.3],
  ice: r => [-r * 0.4, -r * 0.9, r * 0.9, r * 0.9],
  reed: r => [-r * 0.6, -6, r * 1.2, 5],
  lantern: () => [-2, -17, 4, 16],
  jangseung: () => [-3, -21, 6, 20],
  pine: () => [-3, -13, 6, 9],
  stele: () => [-4, -16, 8, 15],
  pumgye: () => [-3, -10, 6, 9]
};
function blObDots(k, x, y, r, lv, sd, bl) {
  const q = (BL_BODY[k] || BL_BODY.pumgye)(r),
    C = blHue(bl);
  for (let i = 0; i < lv * 5; i++) {
    const X = k === 'bamboo' ? ((i % 5) - 2) * 3 + (hash(i, sd) < 0.5 ? 0 : 1) : q[0] + hash(i, sd) * (q[2] - 1), // 대나무는 줄기마다
      Y = k === 'bamboo' ? -17 + hash(i + 5, sd + 2) * 14 : q[1] + hash(i + 5, sd + 2) * (q[3] - 2);
    b.fillStyle = i % 3 ? C.m : C.f;
    b.fillRect(R(x + X), R(y + Y), 1, i % 3 ? 1 : 2);
  }
}
