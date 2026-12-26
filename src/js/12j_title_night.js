/* ======================= v23.9 시작 화면의 배경: 한양의 밤 =======================
   설계: docs/superpowers/specs/2026-12-26-title-settings-design.md §4
   뒤에서부터 하늘과 별 · 보름달(방아 찧는 토끼) · 말린 구름 · 북악과 솔숲 · 두 층 기와집 · 초가 · 소나무 · 기와를 얹은 돌담 · 청사초롱 · 도깨비불.
   움직이지 않는 것(back · town)은 화면 크기마다 한 번만 그려 둔다. 자리는 hash()로, 움직임은 시계 titleT로만 정한다(게임 난수를 쓰지 않음).
   건물은 실제로 있는 전각을 옮긴 것이 아니라 「두 층 기와집」이라는 일반적인 모습이다. */
const NT = {key: '', glows: {}};
const NT_SKY = ['#090a14', '#0c0d1b', '#111125', '#19152f', '#241b38', '#30213e', '#3a2640'];
// prettier-ignore
const NTC = {
  ridge: '#2c2946', tile: '#17152a', line: '#211e38', eave: '#25223c', under: '#0a0914',
  wall: '#120f1e', post: '#3a1c22', lit: '#d99a44', lit2: '#8a5a2c', lat: '#6a3f1e', dark: '#0b0a14', step: '#1b1930', step2: '#24213a',
  straw: '#2a2434', strawL: '#3a3244', strawD: '#1f1a2a', mud: '#171422',
  trunk: '#1a1418', trunkL: '#33262a', leaf: '#12201f', leafL: '#1f3632', leafD: '#0b1415',
  cap: '#1b1a2a', capL: '#34324c', capD: '#0c0b14', stone: '#1a1924', stone2: '#1f1c28', stoneL: '#282635', stoneD: '#0d0c14'
};

/* ── 그리는 연장 ── */
function ntPix(w, h, f) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  const g = c.getContext('2d');
  f((x, y, w, h, k) => {
    g.fillStyle = k;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }, g);
  return c;
}
function ntDisc(r, x, y, R, k) {
  for (let j = -R; j <= R; j++) {
    const w = Math.floor(Math.sqrt(R * R - j * j));
    r(x - w, y + j, w * 2 + 1, 1, k);
  }
}
/* 은은한 빛 둥치. 같은 것은 한 번만 만든다 */
function ntGlow(rad, col, a) {
  const k = [rad, col, a].join();
  if (NT.glows[k]) return NT.glows[k];
  return (NT.glows[k] = ntPix(rad * 2, rad * 2, (r, g) => {
    const q = g.createRadialGradient(rad, rad, 1, rad, rad, rad);
    q.addColorStop(0, `rgba(${col},${a})`);
    q.addColorStop(0.45, `rgba(${col},${a * 0.38})`);
    q.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = q;
    g.fillRect(0, 0, rad * 2, rad * 2);
  }));
}

/* ── 물건들 ── r(x, y, 가로, 세로, 색) */
/* 팔작지붕: 위 너비 a, 아래 너비 b, 높이 h. 처마 끝이 들린다 */
function ntRoof(r, cx, y, a, b, h) {
  for (let j = 0; j < h; j++) {
    const hw = a / 2 + ((b - a) / 2) * Math.pow(j / (h - 1), 1.7);
    r(cx - hw, y + j, hw * 2, 1, j < 1 ? NTC.ridge : j > h - 3 ? NTC.eave : NTC.tile);
    if (j > 1 && j < h - 2) for (let x = -hw + 2; x < hw - 1; x += 3) r(cx + x, y + j, 1, 1, NTC.line);
  }
  r(cx - a / 2 - 2, y - 2, 3, 3, NTC.ridge);
  r(cx + a / 2 - 1, y - 2, 3, 3, NTC.ridge);
  r(cx - a / 2, y - 1, a, 1, NTC.ridge);
  for (const s of [-1, 1]) {
    const X = cx + (s * b) / 2;
    r(s < 0 ? X - 3 : X, y + h - 4, 3, 2, NTC.eave);
    r(s < 0 ? X - 4 : X + 2, y + h - 6, 2, 2, NTC.eave);
    r(s < 0 ? X - 1 : X - 2, y + h - 2, 3, 1, NTC.under);
  }
  r(cx - b / 2 + 3, y + h, b - 6, 1, NTC.under);
}
/* 두 층 기와집. 창살문 넷 가운데 셋에 불이 켜져 있다 */
function ntHall(r, cx, y, s) {
  const w1 = Math.round(62 * s),
    w2 = Math.round(88 * s),
    h1 = Math.round(6 * s),
    h2 = Math.round(13 * s);
  ntRoof(r, cx, y, Math.round(30 * s), w1, Math.round(13 * s));
  y += Math.round(13 * s) + 1;
  r(cx - w1 / 2 + 7, y, w1 - 14, h1, NTC.wall);
  for (let x = cx - w1 / 2 + 9; x < cx + w1 / 2 - 10; x += 5) r(x, y + 1, 3, h1 - 2, NTC.lit2);
  y += h1;
  ntRoof(r, cx, y, w1 - 10, w2, Math.round(12 * s));
  y += Math.round(12 * s) + 1;
  r(cx - w2 / 2 + 8, y, w2 - 16, h2, NTC.wall);
  for (let x = cx - w2 / 2 + 9, i = 0; x < cx + w2 / 2 - 12; x += 9, i++) {
    const on = i % 4 !== 2;
    r(x, y, 1, h2, NTC.post);
    r(x + 2, y + 2, 6, h2 - 3, on ? NTC.lit : NTC.dark);
    if (!on) continue;
    for (let q = 1; q < 6; q += 2) r(x + 2 + q, y + 2, 1, h2 - 3, NTC.lat);
    for (let q = 3; q < h2 - 3; q += 3) r(x + 2, y + q, 6, 1, NTC.lat);
  }
  y += h2;
  r(cx - w2 / 2 + 2, y, w2 - 4, 2, NTC.step);
  r(cx - w2 / 2 - 4, y + 2, w2 + 8, 3, NTC.step2);
  r(cx - w2 / 2 - 8, y + 5, w2 + 16, 3, NTC.step);
  for (let x = cx - w2 / 2 - 4; x < cx + w2 / 2 + 4; x += 6) r(x, y - 1, 1, 3, NTC.step2);
}
function ntHut(r, x, y, w, lit) {
  const h = Math.round(w * 0.34);
  for (let j = 0; j < h; j++) {
    const hw = w * 0.18 + w * 0.32 * Math.pow(j / (h - 1), 0.62);
    r(x - hw, y + j, hw * 2, 1, j < 2 ? NTC.strawL : j % 3 === 2 ? NTC.strawD : NTC.straw);
  }
  for (let i = 0; i < w; i += 3) r(x - w / 2 + i, y + h, 2, 1 + ((i * 7) % 3), NTC.strawD);
  r(x - w / 2 + 4, y + h, w - 8, 9, NTC.mud);
  if (lit) {
    r(x - 5, y + h + 2, 8, 6, NTC.lit);
    r(x - 1, y + h + 2, 1, 6, NTC.lat);
    r(x - 5, y + h + 5, 8, 1, NTC.lat);
  }
  r(x + 7, y + h + 2, 5, 7, NTC.dark);
}
/* 굽은 소나무: 줄기의 마디, 가지, 층층이 누운 솔잎 */
const NT_PINE = {
  // prettier-ignore
  trunk: [[0, 0], [-1, -10], [2, -20], [7, -30], [9, -41], [5, -52], [1, -62]],
  // prettier-ignore
  arms: [[-16, -32], [24, -32], [-14, -47], [16, -52]],
  // prettier-ignore
  leaves: [[-16, -34, 15, 4], [14, -38, 17, 5], [27, -31, 12, 3], [-8, -50, 15, 5], [17, -54, 16, 5], [2, -64, 18, 6], [-20, -46, 9, 3]]
};
function ntPine(r, x, y, s, flip) {
  const f = flip ? -1 : 1,
    T = NT_PINE.trunk;
  for (let i = 0; i < T.length - 1; i++) {
    const [a, b] = T[i],
      [c, d] = T[i + 1],
      n = Math.ceil((b - d) * s);
    for (let k = 0; k <= n; k++) {
      const u = k / n,
        w = Math.max(2, Math.round((7 - i - u) * s)),
        X = x + f * (a + (c - a) * u) * s,
        Y = y + (b + (d - b) * u) * s;
      r(X - w / 2, Y, w, 1, NTC.trunk);
      r(X - (f > 0 ? w / 2 : 1 - w / 2), Y, 1, 1, NTC.trunkL);
    }
  }
  for (const [bx, by] of NT_PINE.arms)
    for (let k = 0; k < 14; k++) r(x + f * (4 + ((bx - 4) * k) / 14) * s, y + (by + 4 - k * 0.3) * s, 2, 1, NTC.trunk);
  for (const [bx, by, bw, bh] of NT_PINE.leaves) {
    const X = x + f * bx * s,
      Y = y + by * s,
      w = bw * s,
      h = bh * s,
      half = j => Math.sqrt(Math.max(0, 1 - j * j));
    for (let j = -h; j <= h * 0.6; j++)
      r(
        X - half(j / h) * w,
        Y + j,
        half(j / h) * w * 2,
        1,
        j < -h * 0.35 ? NTC.leafL : j < h * 0.1 ? NTC.leaf : NTC.leafD
      );
    for (let k = -w; k < w; k += 3) r(X + k, Y - h * half(k / w) - 1, 1, 2, NTC.leafL);
  }
}
/* 기와를 얹은 돌담 */
function ntWall(r, W, y, h) {
  r(0, y, W, 2, NTC.cap);
  for (let x = 0; x < W; x += 5) {
    r(x, y - 1, 4, 1, NTC.capL);
    r(x + 1, y + 2, 3, 2, NTC.cap);
    r(x + 4, y + 1, 1, 3, NTC.capD);
  }
  r(0, y + 4, W, 1, NTC.capD);
  r(0, y + 5, W, h - 5, NTC.stoneD);
  for (let j = 0, k = 0; y + 6 + j < y + h; j += 6, k++)
    for (let x = -(k % 2) * 6; x < W; x += 13) {
      const v = Math.abs(x * 7 + k * 13) % 5;
      r(x + 1, y + 6 + j, 11, 4, v === 0 ? NTC.stoneL : v === 3 ? NTC.stone2 : NTC.stone);
      r(x + 1, y + 6 + j, 11, 1, NTC.stoneL);
    }
}
/* 산등성이. P = [자리, 높이, 너비]… */
function ntRidge(r, W, y0, k, P, salt) {
  for (let x = 0; x < W; x++) {
    let h = 0;
    for (const [px, ph, pw] of P) h = Math.max(h, ph * Math.max(0, 1 - Math.pow(Math.abs(x / W - px) / pw, 1.25)));
    h += Math.sin(x * 0.21) * 1.2 + Math.sin(x * 0.083 + 2) * 2 + (hash(x >> 1, salt) - 0.5) * 2;
    r(x, y0 - h, 1, h + 60, k);
  }
}
// prettier-ignore
const NT_CURL = ['..####..', '.#....#.', '#..##..#', '#.#..#.#', '#.#..###', '#..#....', '.#..#...', '..##....'];
/* 구름: 길게 누운 띠 위에 옛 그림의 말린 구름 무늬 */
function ntCloud(i) {
  return ntPix(124, 17, r => {
    const [a, b, c] = ['#28213f', '#382e54', '#4e426c'],
      w = [104, 78, 92, 60][i],
      x0 = (124 - w) / 2,
      bar = (x, y, w, h) => {
        r(x + 2, y, w - 4, 1, a);
        r(x, y + 1, w, h - 1, a);
      };
    bar(x0 + 8, 8, w - 22, 3);
    bar(x0, 11, w, 3);
    bar(x0 + w * 0.34, 14, w * 0.5, 2);
    bar(x0 + w * 0.2, 5, w * 0.36, 3);
    r(x0 + w * 0.2 + 3, 5, w * 0.36 - 8, 1, b);
    r(x0 + 10, 8, w * 0.14, 1, b);
    r(x0 + w * 0.6, 8, w * 0.2, 1, b);
    r(x0 + 3, 11, w * 0.3, 1, b);
    r(x0 + w * 0.72, 11, w * 0.22, 1, b);
    r(x0 + w * 0.4, 14, w * 0.2, 1, b);
    const at =
      i % 2
        ? [[0.5, 2, 1]]
        : [
            [0.16, 2, 0],
            [0.66, 5, 1]
          ];
    for (const [u, y, flip] of at)
      NT_CURL.forEach((q, n) => {
        for (let k = 0; k < 8; k++) if (q[flip ? 7 - k : k] === '#') r(x0 + w * u + k, y + n, 1, 1, n < 4 ? c : b);
      });
  });
}
// prettier-ignore
const NT_RABBIT = ['..##...........##....', '..###..........##....', '...###.........##....', '....####.......#.....', '....######.....#.....', '...#######.....#.....', '...#######..####.....', '....#########..#.....', '..########.....#.....', '.##########....#.....', '.###########..###....', '###########..#####...', '###########..#####...', '.####.#####...###....', '..###..####...###....', '..####..####.#####...'];
/* 보름달: 방아 찧는 토끼 */
function ntMoonPic(R) {
  return ntPix(R * 2 + 3, R * 2 + 3, r => {
    const o = R + 1,
      top = Math.round(o - 7);
    ntDisc(r, o, o, R, '#d9cda2');
    ntDisc(r, o - 1, o - 1, R - 1, '#ece2bc');
    ntDisc(r, o - 3, o - 3, Math.round(R * 0.62), '#f5edcf');
    NT_RABBIT.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] === '#') r(o - 10 + i, top + j, 1, 1, '#c6b78a');
    });
    // prettier-ignore
    for (const [x, y, q] of [[-0.55, -0.62, 2], [0.5, -0.66, 3], [-0.2, 0.78, 2]]) ntDisc(r, Math.round(o + x * R), Math.round(o + y * R), q, '#ddd0a4');
  });
}

/* ── 한 번만 그려 두는 것 ── */
function ntBuild(W, H) {
  const wide = W > H,
    hz = H - (wide ? 26 : 24); // 돌담의 윗줄
  NT.key = W + 'x' + H;
  NT.wide = wide;
  NT.hz = hz;
  NT.back = ntPix(W, H, (r, g) => {
    // 하늘: 두 색을 두 칸 무늬로 섞는다. 두 칸 너비로 그려 옆으로 이어 붙인다
    const sky = ntPix(2, H, q => {
      const D = [
        [0, 0.5],
        [0.75, 0.25]
      ];
      for (let y = 0; y < H; y++)
        for (let x = 0; x < 2; x++) {
          const v = Math.min(0.999, Math.pow(y / hz, 1.15)) * (NT_SKY.length - 1),
            i = Math.floor(v);
          q(x, y, 1, 1, NT_SKY[Math.min(NT_SKY.length - 1, i + (v - i > D[y & 1][x] * 0.8 + 0.1 ? 1 : 0))]);
        }
    });
    g.fillStyle = g.createPattern(sky, 'repeat');
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < (W * H) / 900; i++)
      r(hash(i, 41) * W, hash(i, 43) * hz * 0.62, 1, 1, hash(i, 47) < 0.25 ? '#8f8aa8' : '#4c4a68');
    // prettier-ignore
    const far = wide ? [[0.13, 52, 0.2], [0.3, 66, 0.16], [0.42, 40, 0.14], [0.72, 38, 0.2], [0.93, 54, 0.2]] : [[0.1, 44, 0.42], [0.42, 66, 0.3], [0.8, 40, 0.4]],
      near = wide ? [[0.02, 46, 0.2], [0.22, 30, 0.2], [0.55, 26, 0.22], [0.8, 34, 0.2], [1, 44, 0.14]] : [[0, 40, 0.5], [0.6, 26, 0.5], [1, 36, 0.4]];
    ntRidge(r, W, hz - (wide ? 44 : 46), '#231c38', far, 14);
    ntRidge(r, W, hz - (wide ? 26 : 28), '#191530', near, 15);
    for (let x = 2; x < W; x += 5 + Math.floor(hash(x, 3) * 6)) {
      const y = hz - (wide ? 28 : 30) - hash(x, 9) * 8,
        h = 6 + hash(x, 5) * 6;
      for (let j = 0; j < h; j++) r(x - j / 2.6, y + j, 1 + j / 1.3, 1, '#120f22');
    }
  });
  NT.town = ntPix(W, H, r => {
    if (wide) {
      ntHall(r, W * 0.865, hz - 62, 1.15);
      // prettier-ignore
      for (const [u, d, w, lit] of [[0.075, 24, 40, 1], [0.165, 20, 32, 0], [0.7, 19, 30, 1], [0.3, 18, 30, 1], [0.42, 17, 26, 0], [0.57, 17, 28, 1]]) ntHut(r, W * u, hz - d, w, lit);
    } else {
      ntHall(r, W * 0.72, hz - 52, 0.92);
      ntHut(r, W * 0.12, hz - 22, 36, 1);
      ntHut(r, W * 0.33, hz - 18, 28, 0);
    }
    ntWall(r, W, hz, 30);
    if (wide) {
      ntPine(r, W * 0.115, hz + 7, 1.55, false);
      ntPine(r, W * 0.972, hz + 6, 1.1, true);
    } else ntPine(r, W - 9, hz + 4, 0.9, true);
  });
  if (NT.clouds) return; // 아래는 화면 크기와 상관없다
  NT.clouds = [0, 1, 2, 3].map(ntCloud);
  NT.moons = {};
  /* 청사초롱: 위는 붉고 아래는 푸르다 */
  NT.lamp = ntPix(13, 20, r => {
    // prettier-ignore
    for (const q of [[6, 0, 1, 3, '#6a5232'], [3, 3, 7, 1, '#c9a24a'], [2, 4, 9, 7, '#c8402c'], [3, 4, 2, 7, '#e8644a'], [9, 4, 2, 7, '#8f2a1e'], [2, 11, 9, 5, '#2f5a9a'], [3, 11, 2, 5, '#4f7fc4'], [9, 11, 2, 5, '#1f3e70'], [5, 6, 3, 8, '#ffd98a'], [6, 5, 1, 10, '#fff2c0'], [3, 16, 7, 1, '#c9a24a'], [6, 17, 1, 3, '#c8402c']]) r(...q);
  });
  NT.wisps = [0, 1, 2].map(i =>
    ntPix(9, 13, r => {
      ntDisc(r, 4, 8, 3, '#1e4a7a');
      ntDisc(r, 4, 8, 2, '#3a8ac8');
      r(3 + (i % 2), 3 - (i % 2), 2, 4, '#1e4a7a');
      r(4, 4 - (i % 2), 1, 3, '#3a8ac8');
      r(i === 1 ? 3 : 4, 1, 1, 2, '#1e4a7a');
      r(3, 8, 2, 2, '#9fe0ff');
    })
  );
}

/* ── 달의 자리 ── 값은 모두 배경의 칸. top = 윗줄 단추의 아래 끝, right = 제목의 오른쪽 끝, edge = 가운데 칸의 오른쪽 끝(fitTitle이 잰다. 아직이면 0)
   옆에 자리가 있으면(넓은 화면) 가운데 칸의 바깥, 없으면 윗줄 아래에서 제목의 오른쪽 */
function ntMoon(W, H, top, right, edge) {
  const big = 27;
  if (W > H && edge + big * 1.4 + 4 <= W)
    return {
      r: big,
      side: true,
      x: Math.round(Math.max(W * 0.83, edge + big + 4)),
      y: Math.round(Math.max(big + 6, H * 0.19))
    };
  const r = H < 345 ? 16 : 20;
  return {
    r,
    side: false,
    x: Math.round(Math.min(W, Math.max(W - r - 7, right + r + 3))),
    y: Math.round((top || 42) + r + 2)
  };
}
/* 달을 얼마나 또렷이 그릴까(0~1). 글 뒤에 달이 비치지 않게 시작 화면에서만, 옆에 자리가 있으면 설정에서도.
   휴대폰에서 시작 화면을 내리면 글이 달 위로 지나가므로 옅어진다 */
function ntMoonShow(id, side, scroll, h) {
  if (side) return id === 'title' || id === 'settings' ? 1 : 0;
  if (id !== 'title') return 0;
  return h ? clamp(1 - (scroll / h - 0.03) / 0.13, 0, 1) : 1;
}

/* ── 장면 하나 ── */
function ntDraw(c, W, H, t, o) {
  if (NT.key !== W + 'x' + H) ntBuild(W, H);
  const {wide, hz} = NT,
    {x: mx, y: my, r: mr} = o.moon,
    put = (im, x, y) => c.drawImage(im, Math.round(x), Math.round(y)),
    box = (x, y, w, h, k) => {
      c.fillStyle = k;
      c.fillRect(Math.round(x), Math.round(y), w, h);
    };
  c.drawImage(NT.back, 0, 0);
  // 색을 글로 새로 적으면 장면마다 다시 풀어 읽는다 → 색은 그대로 두고 옅기만 바꾼다
  for (let i = 0; i < 14; i++) {
    c.globalAlpha = 0.28 + 0.52 * Math.abs(Math.sin(t * 0.9 + i * 2.1));
    box(hash(i, 91) * W, hash(i, 93) * hz * 0.5, 1, 1, '#e6e2ff');
  }
  if (o.a > 0) {
    c.globalAlpha = o.a;
    put(ntGlow(mr * 4, '236,220,170', 0.3), mx - mr * 4, my - mr * 4);
    put(NT.moons[mr] || (NT.moons[mr] = ntMoonPic(mr)), mx - mr - 1, my - mr - 1);
  }
  c.globalAlpha = 0.9;
  // prettier-ignore
  for (const [p, dy, v, k] of [[0.34, -0.95, 3.2, 1], [1.02, 0.35, 2.1, 0], [0.52, 1.5, 1.5, 2], [1.12, 2.6, 2.6, 3]]) put(NT.clouds[k], ((p * W + t * v) % (W + 124)) - 124, my + mr * dy);
  c.globalAlpha = 1;
  const top = hz - (wide ? 108 : 64); // 마을은 이 줄부터 아래에만 있다(소나무 꼭대기)
  c.drawImage(NT.town, 0, top, W, H - top, 0, top, W, H - top);
  // 초가의 굴뚝 연기
  const sx = wide ? W * 0.075 + 9 : W * 0.12 + 8,
    sy = hz - (wide ? 24 : 22);
  for (let i = 0; i < 9; i++) {
    const u = (t * 0.16 + i / 9) % 1,
      w = 2 + u * 5;
    c.globalAlpha = 0.26 * (1 - u);
    box(sx + Math.sin(u * 5 + t * 0.5) * 4 * u + u * 8, sy - u * 40, Math.round(w), Math.round(w * 0.7), '#787096');
  }
  c.globalAlpha = 1;
  // 청사초롱: 흔들리는 불빛
  // prettier-ignore
  const lamps = wide ? [[W * 0.225, hz - 34], [W * 0.775, hz - 34]] : [[15, hz - 33]];
  for (const [x, y] of lamps) {
    box(x - 1, y - 4, 2, 52, '#2a2026');
    box(x - 1, y - 4, 1, 52, '#463438');
    box(x - 1, y - 5, 11, 2, '#2a2026');
    c.globalAlpha = 0.86 + 0.14 * Math.sin(t * 7 + x) * Math.sin(t * 3.1);
    put(ntGlow(44, '255,170,80', 0.42), x - 36, y - 36);
    c.globalAlpha = 1;
    put(NT.lamp, x + 2, y - 3 + Math.round(Math.sin(t * 1.3) * 0.6));
  }
  // 담 위를 떠도는 도깨비불
  (wide ? [0.05, 0.34, 0.66, 0.93] : [0.5, 0.86]).forEach((u, i) => {
    const x = u * W + Math.sin(t * 0.35 + i * 2) * 12,
      y = hz - 9 - (i % 2) * 7 + Math.sin(t * 1.1 + i) * 4;
    c.globalAlpha = 0.55 + 0.35 * Math.sin(t * 2 + i * 1.7);
    put(ntGlow(20, '90,170,255', 0.4), x - 16, y - 12);
    put(NT.wisps[Math.floor(t * 5 + i) % 3], x, y);
  });
  c.globalAlpha = 1;
}

/* ── 화면에 ── 도트 크기 설정과 상관없이 짧은 변이 200칸 안팎이 되게 한 칸의 크기를 고른다(작은 휴대폰에서 풍경이 깨알 같지 않게).
   작은 그림판에 그린 뒤 화면에 한 번만 키워 옮긴다: 게임의 그림판(buf)을 거치면 고화질 휴대폰에서 넓이가 열여섯 배가 된다 */
const ntScale = (W, H) => Math.max(1, Math.round(Math.min(W, H) / 210));
let titleT = 0, // 배경의 시계(초)
  titleAt = 0,
  titleTop = 0, // 화면 점으로 잰 값(fitTitle이 적는다): 윗줄 단추의 아래 끝 · 제목의 오른쪽 끝 · 가운데 칸의 오른쪽 끝
  titleRight = 0,
  titleEdge = 0;
function drawTitleBg() {
  const now = performance.now();
  titleT += clamp((now - titleAt) / 1000, 0, 0.05); // 화면이 빠른 기기에서도 같은 빠르기로, 다른 앱에 다녀와도 튀지 않게
  titleAt = now;
  const q = ntScale(W, H) * S, // 배경 한 칸 = 화면 몇 점
    w = Math.ceil((W * S) / q),
    h = Math.ceil((H * S) / q),
    m = ntMoon(w, h, titleTop / q, titleRight / q, titleEdge / q),
    o = $('#overlay');
  if (!NT.view) NT.view = document.createElement('canvas');
  if (NT.view.width !== w || NT.view.height !== h) {
    NT.view.width = w;
    NT.view.height = h;
  }
  ntDraw(NT.view.getContext('2d'), w, h, titleT, {
    moon: m,
    a: ntMoonShow(modal, m.side, o.scrollTop || 0, o.clientHeight || 0)
  });
  ctx.imageSmoothingEnabled = false;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(NT.view, 0, 0, w, h, 0, 0, w * q * DPR, h * q * DPR);
}
