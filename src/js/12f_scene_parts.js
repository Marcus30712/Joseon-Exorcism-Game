/* ======================= v23.8 막마다의 장면 — 그림 부품 =======================
   v23.4의 두 겹 그림판(TrG, 12b)에 더하는 것. 장면 표(12g · 12h)가 불러 쓴다. 모두 이어 부를 수 있게 this를 돌려준다.
   한도(설계서 §2): 쓰러진 모습과 핏자국, 짐승의 갈비뼈까지. 사람의 잘린 몸·속·아이의 시체·목을 맨 모습은 그리지 않는다.
   모양은 hash()로만 정한다. 같은 자리의 장면은 언제 그려도 같아야 한다 */
const SC_POOL = '#370a0e', // 고인 피
  SC_DRY = '#580c13', // 마르는 피
  SC_WET = '#7a0f17', // 드러난 살
  SC_STAIN = '#5c2a26'; // 천에 밴 얼룩
/* 사람: H 머리 h 머리 빛 S 살 s 살 그늘 W 옷 w 옷 그늘 L 옷 빛 G 저고리(여인)와 고름 g 그늘 T 바지 t 그늘 V 버선 B 짚신 b 그늘 o 비녀 */
const SC_POSE = {
  back: [
    '...........Ss.............',
    '..........WWw.............',
    '.HH......LWWw.....TTT.....',
    'HHHHHH..LWWWWWWw.TTTTTTVb.',
    '.HHSSSSWWLGGWWWWTTTtttTTVBb',
    '..HSsSSWWWLGWWWWTTt...ttVBb',
    '..HSSSSwWWWGGWWWtTTTTTTTVb.',
    '...HHH.wwWWWGWWwttTTTTTTVBb',
    '........wwwwwwww..ttttttVBb',
    '......WWWww...............',
    '.....SSww.................'
  ],
  face: [
    '...................tTVb...',
    '..S........WWWW...TTTTVBb.',
    '.SSWWW...WWWLLWWWTTTTtt...',
    '...wWWWWWWWLLLWWWWTTt.....',
    '....HHHHWWWLLLWWWWTt......',
    'HH.HHhHHHWWLLWWWWWt.......',
    '.HHHhHHHHwWWWWWWwTt.......',
    '...HHHHHS.wwWWWwwTTTTt....',
    '....HHH....wwww...tTTTTVb.',
    '..SWWWWw............ttTVBb',
    '..SSwww.................b.'
  ],
  chima: [
    '.........Ss................',
    '........GGg....LLLL........',
    '..HHH..GGGg..LLWWWWWLL.....',
    '.HHhHSSGGGGgWWWLWWWWWWWL...',
    'HHHHSSSSGGGgWWLWWWLWWWWWVV.',
    'HHHSSsSSGGGgWLWWWLWWWWWwVV.',
    '.HHHSSSsGGggWWWWLWWWWWwww..',
    'ooHHHss.GGggwWWLWWWWWwwwVV.',
    '..HHH..GGg..wwwwWWwwwww.VV.',
    '......SGg.....wwwwwww......',
    '.....Ss....................'
  ],
  side: [
    '....HHH...................',
    '..HHHHHS.WWWWw............',
    '.HHHSSSSWLLLWWWWw.........',
    'HH.HSsSSWLLWWWWWWTTTT.....',
    '....HSS.WGWWWWWWWTTTTTT...',
    '.......SWGWWWWWwwttTTTTT..',
    '......SSWWwwwwww...ttTTTVb',
    '.....SS...............tTVB',
    '........................Bb'
  ],
  crawl: [
    'S..........................',
    'SSWWW...HHH................',
    '..wWWW.HHHhHH.WWWWW........',
    '....wWWHHhHHWWWLLWWWWTTT...',
    '......wHHHHHWWLLWWWWTTTTTTV',
    '...SWWWwSSsWWWWWWWWTTttTTTV',
    '..SSwww..wwwwwwwwwwttt..tTB',
    '..................TTTt.....',
    '....................tTTTVb.',
    '.......................tVB.'
  ],
  sit: [
    '.....HH........',
    '......H........',
    '....HHHHH......',
    '...HHhHHHH.....',
    '...HHSSSSH.....',
    '...HSsSsS......',
    '....SSSS.......',
    '..WWWssWWW.....',
    '.WLWWGWWWWw....',
    '.WLWWWGWWWw....',
    'WWLWWWGWWWw....',
    'WWwWWWWWWww....',
    'WWwWWWWWwwTTT..',
    '.SwwWWWwTTTTTT.',
    '.SSTTTTTTTTttTTVb',
    '..tTTTTTTtttt.tVBb',
    '...ttttttt.....Bb.'
  ]
};
const SC_MAT = [
  '.....mmmmmmmmmmmmmmm......',
  '...mmMmMrMmMmMmMrMmMmm....',
  '..mMmMmMrmMmMmMmrMmMmMm...',
  'H.mmMmMmrMmMmMmMrmMmMmMVVb',
  'HHMmMmMmrMmMmMmMrMmMmMmVBb',
  'HHmMmMmMrmMmMmMmrmMmMmM...',
  '.HnmMnMnrnMnMnMnrMnMnMnVVb',
  '..nnmnmnrmnmnmnmrnmnmnnVBb',
  '....nnnnnnnnnnnnnnnnnn....'
];
const SC_GASA = [
  '......cccccccccccc........',
  '....ccyccycCCCyccycccc....',
  '..cccCyCCyyyyyyCCyCCCcc...',
  '.cCCCCyCCyCCCCyCCyCCCCCc..',
  '.cyyyyyyyyCCCCyyyyyyyyyc..',
  '.cCCCDyCCyCCCCyCCyCCCDDc..',
  '..cDDDyDDyyyyyyDDyDDDDD...',
  '...DDDDDDDDDDDDDDDDDD.....'
];
const SC_BONES = [
  '..........b...............',
  '..www....b................',
  '.wwwwww.bwbwbw............',
  '.wwwwkw.bwbwbwb...bbbbbbb.',
  '.wkkwww.bbbbbbbbbbb......b',
  '..wwkw..bwbwbwb..bbbb.....',
  '..kw.k..bwbwbw......bbbbb.',
  '.........b................',
  '........b.................'
];
const SC_SKULL = ['.wwww.', 'wwwwww', 'wkkwkk', 'wwwkww', '.wgwg.', '.k.k..'];
Object.assign(TrG.prototype, {
  /* ---- 피와 자국 ---- 바닥에 스민 피, 끌려간 자국 */
  blood(cx, cy, rx, ry, s = 1, n = 0) {
    this.blot(cx, cy, rx, ry, TRB, s, SC_POOL);
    return n ? this.dots(cx, cy, n, rx * 1.5, TRB, s) : this;
  },
  drag(x0, y0, x1, y1, s = 1, w = 5) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        x = x0 + (x1 - x0) * t,
        y = y0 + (y1 - y0) * t + Math.sin(t * 5 + s) * 2;
      for (const o of [-w / 2, -w / 4, w / 4, w / 2])
        if (hash(i + Math.round(o * 9), s) < 0.78 - t * 0.35) this.u.d(x, y + o * 0.8, TRB);
    }
    return this;
  },
  /* ---- 사람 ---- 쓰러진 사람 하나. o: c 옷 · t 바지나 치마 밑 · g 저고리와 고름 · s 살 · v 버선 · b 신 */
  man(pose, x, y, o, flip) {
    const C = o.c || '#aaa294',
      T = o.t || '#978f82',
      S = o.s || '#a4866e',
      G = o.g || trDk(C, 0.5);
    return this.rows(
      x,
      y,
      SC_POSE[pose],
      {
        H: o.h || '#1c1718',
        h: '#38302e',
        S,
        s: trDk(S, 0.3),
        W: C,
        w: trDk(C, 0.4),
        L: trLt(C, 0.16),
        G,
        g: trDk(G, 0.38),
        T,
        t: trDk(T, 0.4),
        V: o.v || '#a8a092',
        B: o.b || '#7c683e',
        b: '#3c3222',
        o: '#a8863c'
      },
      flip
    );
  },
  /* 거적에 덮인 사람 */
  mat(x, y, flip, stain = true) {
    this.rows(
      x,
      y,
      SC_MAT,
      {m: '#86724a', M: '#705d3a', n: '#4c3f28', r: '#33291a', H: '#1c1718', V: '#a8a092', B: '#7c683e', b: '#3c3222'},
      flip
    );
    if (stain)
      for (const [a, c, w] of [
        [9, 3, 6],
        [8, 4, 9],
        [10, 5, 6]
      ])
        this.r(x + (flip ? 25 - a - w : a), y + c, w, 1, SC_STAIN);
    return this;
  },
  /* 가사를 덮어 준 스님. 이 둘레에는 피를 그리지 않는다 */
  gasa(x, y, flip) {
    return this.rows(x, y, SC_GASA, {c: '#7a4c32', C: '#643c28', D: '#40261c', y: '#9a7a3a'}, flip);
  },
  beads(x, y, r = 4) {
    for (let i = 0; i < 12; i++)
      this.d(x + Math.cos((i / 12) * TAU) * r, y + Math.sin((i / 12) * TAU) * r * 0.5, i % 3 ? '#6a4426' : '#8a5c34');
    return this.r(x + r, y, 1, 3, '#7a3a2a');
  },
  /* 갓 쓰러진 사람이 아니라 오래된 뼈 */
  bones(x, y, flip) {
    return this.rows(x, y, SC_BONES, {w: '#b4aa92', b: '#968d76', k: '#1a1418'}, flip);
  },
  skull(x, y, flip) {
    return this.rows(x, y, SC_SKULL, {w: '#aca28a', g: '#80775f', k: '#1a1418'}, flip);
  },
  /* ---- 쓰개와 짐 ---- */
  paeraengi(x, y) {
    return this.e(x + 6, y + 4, 6, 2, '#7c683e')
      .e(x + 6, y + 4, 4, 1, '#5a4a2c')
      .e(x + 6, y + 2, 3, 2.4, '#94804e')
      .e(x + 2, y + 1, 1.6, 1.4, '#c4bca8')
      .e(x + 10, y + 1, 1.6, 1.4, '#c4bca8');
  },
  satgat(x, y) {
    return this.p(
      [
        [x + 8, y],
        [x + 16, y + 6],
        [x + 12, y + 8],
        [x + 4, y + 8],
        [x, y + 6]
      ],
      '#8a7446'
    )
      .l(x + 8, y, x + 3, y + 7, '#6a5732')
      .l(x + 8, y, x + 8, y + 7, '#6a5732')
      .l(x + 8, y, x + 13, y + 7, '#6a5732')
      .l(x + 1, y + 6, x + 15, y + 6, '#a08a58');
  },
  /* 군사의 전립 */
  jeonrip(x, y) {
    return this.e(x + 5, y + 4, 5, 1.8, '#1c1a24')
      .e(x + 5, y + 2.4, 3, 2.4, '#282534')
      .l(x + 5, y, x + 9, y - 2, '#8a2c26')
      .d(x + 5, y + 1, '#a8863c');
  },
  bundle(x, y, c = '#5a5a72', w = 11, h = 8) {
    return this.e(x + w / 2, y + h / 2, w / 2, h / 2, c)
      .e(x + w / 2 - 1, y + h / 2 - 1, w / 3, h / 3, trLt(c, 0.12))
      .l(x + 1, y + h - 2, x + w - 1, y + h - 2, trDk(c, 0.4))
      .l(x + w / 2, y, x + w / 2 - 2, y + h - 1, trDk(c, 0.35))
      .l(x + w / 2 - 2, y - 1, x + w / 2 + 3, y - 2, trLt(c, 0.2), 1)
      .d(x + w / 2, y - 1, trDk(c, 0.3));
  },
  /* 옆으로 넘어진 지게 */
  jige(x, y, c = '#6a4c30') {
    return this.beam(x, y + 9, x + 25, y + 1, c, 3)
      .beam(x + 2, y + 15, x + 27, y + 7, c, 3)
      .l(x + 7, y + 7, x + 9, y + 13, trDk(c, 0.2), 2)
      .l(x + 14, y + 5, x + 16, y + 11, trDk(c, 0.2), 2)
      .l(x + 21, y + 2, x + 23, y + 8, trDk(c, 0.2), 2)
      .l(x + 11, y + 6, x + 5, y - 2, trLt(c, 0.08), 2)
      .l(x + 13, y + 12, x + 8, y + 3, trLt(c, 0.05), 2);
  },
  logs(x, y, n = 5, s = 1) {
    for (let i = 0; i < n; i++) {
      const X = x + hash(i, s) * 16,
        Y = y + i * 2.4 + hash(i, s + 3) * 2,
        a = (hash(i, s + 5) - 0.5) * 6,
        c = i % 2 ? '#64482e' : '#785638';
      this.l(X, Y, X + 12, Y + a, c, 2).r(X + 12, Y + a, 2, 2, '#a88a5c');
    }
    return this;
  },
  /* 장독. broken이면 깨진 것 */
  jar(x, y, r = 5, broken) {
    const c = '#4c2c1c',
      L = '#6e4228',
      D = '#2c1810',
      h = Math.round(r * 2.1);
    if (!broken)
      return this.e(x + r, y + h * 0.56, r, h * 0.46, c)
        .r(x + r * 0.4, y, r * 1.2 + 1, 2, L)
        .r(x + r * 0.4, y + 2, r * 1.2 + 1, 1, D)
        .l(x + 2, y + h * 0.4, x + 2, y + h * 0.7, L)
        .l(x + 1, y + h * 0.55, x + r * 2 - 1, y + h * 0.55, D);
    const w = r * 2;
    this.e(x + r, y + h * 0.66, r, h * 0.36, c)
      .p(
        [
          [x - 0.5, y + h * 0.62],
          [x + 1, y + h * 0.3],
          [x + w * 0.3, y + h * 0.52],
          [x + w * 0.5, y + h * 0.36],
          [x + w * 0.72, y + h * 0.6],
          [x + w, y + h * 0.44],
          [x + w + 0.5, y + h * 0.7]
        ],
        c
      )
      .e(x + r, y + h * 0.62, r * 0.7, h * 0.12, '#160d0a')
      .l(x + 1, y + h * 0.5, x + 1, y + h * 0.85, L)
      .l(x + 2, y + h * 0.9, x + w - 2, y + h * 0.9, D);
    for (let i = 0; i < 6; i++) {
      const a = hash(i, Math.round(x)) * TAU,
        q = r * (1.2 + hash(i, 4) * 0.9),
        X = x + r + Math.cos(a) * q,
        Y = y + h * 0.8 + Math.sin(a) * q * 0.45;
      this.p(
        [
          [X, Y],
          [X + 3, Y + 0.6],
          [X + 1.4, Y + 2.6]
        ],
        i % 2 ? c : L
      );
    }
    return this;
  },
  coins(x, y, n, s = 1) {
    for (let i = 0; i < n; i++) {
      const X = x + hash(i, s) * 16,
        Y = y + hash(i, s + 1) * 6;
      this.d(X, Y, '#a8863c').d(X + 1, Y, '#7a5e28');
    }
    return this;
  },
  crate(x, y, w, h, c = '#5e4630') {
    return this.r(x, y, w, h, c)
      .r(x, y, w, 1, trLt(c, 0.16))
      .r(x, y + h - 1, w, 1, trDk(c, 0.45))
      .r(x + w - 1, y, 1, h, trDk(c, 0.45))
      .r(x, y + (h >> 1), w, 1, trDk(c, 0.3))
      .r(x + 2, y + 1, 1, h - 2, '#38343c')
      .r(x + w - 4, y + 1, 1, h - 2, '#38343c')
      .r(x + (w >> 1) - 1, y + (h >> 1) - 1, 3, 3, '#8a6c34');
  },
  letter(x, y) {
    return this.p(
      [
        [x, y + 1],
        [x + 8, y],
        [x + 9, y + 4],
        [x + 1, y + 5]
      ],
      '#988e78'
    )
      .l(x + 2, y + 2, x + 7, y + 1, '#3a342c')
      .l(x + 2, y + 3, x + 6, y + 3, '#3a342c');
  },
  soban(x, y) {
    return this.e(x + 9, y + 3, 9, 3.4, '#4e2a1c')
      .e(x + 9, y + 2, 8.4, 3, '#6e3c26')
      .r(x + 3, y + 5, 2, 4, '#3a2016')
      .r(x + 13, y + 5, 2, 4, '#3a2016')
      .bowl(x + 2, y - 1)
      .bowl(x + 7, y)
      .bowl(x + 12, y - 1);
  },
  sword(x, y, flip) {
    const k = flip ? -1 : 1;
    return this.l(x, y, x + 12 * k, y + 5, '#8e929c')
      .l(x, y + 1, x + 11 * k, y + 6, '#5c6068')
      .l(x + 12 * k, y + 5, x + 17 * k, y + 7, '#4a2c1e', 2)
      .d(x + 12 * k, y + 4, '#a8863c')
      .d(x + 12 * k, y + 7, '#a8863c');
  },
  spear(x0, y0, x1, y1) {
    const a = Math.atan2(y1 - y0, x1 - x0);
    return this.l(x0, y0, x1, y1, '#5e4630')
      .l(x1, y1, x1 + Math.cos(a) * 5, y1 + Math.sin(a) * 5, '#8e929c', 2)
      .d(x1 - Math.cos(a) * 2, y1 - Math.sin(a) * 2, '#8a2c26')
      .d(x1 - Math.cos(a) * 3, y1 - Math.sin(a) * 3 + 1, '#8a2c26');
  },
  /* ---- 짐승 ---- 모로 쓰러진 모습. 다리 하나 */
  legs(x, y, a, c, t = 3, hoof = '#14100f') {
    for (let i = 0; i + 1 < a.length; i++)
      this.l(x + a[i][0], y + a[i][1], x + a[i + 1][0], y + a[i + 1][1], c, i ? t - 1 : t);
    const e = a[a.length - 1];
    return this.r(x + e[0], y + e[1], 2, 2, hoof);
  },
  ribs(x, y, rx, ry, n = 4) {
    this.e(x, y, rx, ry, SC_POOL).e(x, y, rx - 1, ry - 1, '#2a0a0e');
    for (let i = 0; i < n; i++) {
      const X = x - rx + 1.5 + i * ((2 * rx - 3) / (n - 1)),
        h = ry * Math.sqrt(Math.max(0.12, 1 - ((X - x) / rx) ** 2));
      this.l(X, y - h, X + 1, y + h * 0.6, i % 2 ? '#988e74' : '#aca288');
    }
    return this;
  },
  /* 뜯긴 자리: 고인 피와 드러난 갈비뼈(짐승만) */
  gash(x, y, rx, ry) {
    this.blot(x + 1, y + ry + 2, rx * 1.9, ry * 1.5, TRB, Math.round(x + y), SC_DRY).dots(
      x,
      y + ry,
      18,
      rx * 2.4,
      SC_DRY,
      Math.round(x)
    );
    this.e(x, y, rx, ry, SC_DRY).e(x, y + 0.6, rx - 1.6, ry - 1, SC_WET);
    const n = Math.max(3, Math.round(rx * 0.7));
    for (let i = 0; i < n; i++) {
      const X = x - rx + 2 + i * ((2 * rx - 4) / (n - 1)),
        h = ry * Math.sqrt(Math.max(0.1, 1 - ((X - x) / rx) ** 2));
      this.l(X, y - h + 0.4, X + 1, y + h * 0.35, i % 2 ? '#a89c82' : '#bcb092');
    }
    return this;
  },
  /* 누렁소: 코뚜레와 뿔 */
  ox(x, y, c = '#8a5f34', rib = true) {
    const D = trDk(c, 0.4),
      L = trLt(c, 0.12),
      M = '#a08464';
    this.blood(x + 24, y + 18, 20, 5, 4);
    this.legs(
      x,
      y,
      [
        [20, 14],
        [30, 19],
        [37, 20]
      ],
      D
    ).legs(
      x,
      y,
      [
        [37, 12],
        [46, 16],
        [53, 16]
      ],
      D
    );
    this.p(
      [
        [x + 11, y + 7],
        [x + 16, y + 2],
        [x + 25, y],
        [x + 36, y + 1],
        [x + 42, y + 5],
        [x + 42, y + 10],
        [x + 36, y + 15],
        [x + 22, y + 17],
        [x + 13, y + 15]
      ],
      c
    )
      .p(
        [
          [x + 13, y + 13],
          [x + 24, y + 14],
          [x + 41, y + 9],
          [x + 36, y + 15],
          [x + 22, y + 17]
        ],
        D
      )
      .l(x + 17, y + 2, x + 35, y + 2, L)
      .l(x + 19, y + 4, x + 24, y + 3, L);
    this.legs(
      x,
      y,
      [
        [17, 15],
        [26, 21],
        [33, 23]
      ],
      c
    ).legs(
      x,
      y,
      [
        [38, 9],
        [47, 12],
        [54, 11]
      ],
      c
    );
    this.l(x + 41, y + 4, x + 46, y + 3, D)
      .l(x + 46, y + 3, x + 50, y + 5, D)
      .r(x + 50, y + 5, 2, 2, '#2a1c14');
    this.p(
      [
        [x + 14, y + 5],
        [x + 15, y + 15],
        [x + 8, y + 17],
        [x + 6, y + 10]
      ],
      c
    );
    this.p(
      [
        [x + 10, y + 9],
        [x + 10, y + 17],
        [x + 3, y + 20],
        [x - 2, y + 19],
        [x - 2, y + 16],
        [x + 4, y + 11]
      ],
      c
    )
      .p(
        [
          [x + 9, y + 15],
          [x + 3, y + 20],
          [x - 2, y + 19],
          [x, y + 17]
        ],
        D
      )
      .e(x - 0.5, y + 18, 2, 1.7, M)
      .d(x - 1, y + 17, '#2a1a18')
      .o.o(x, y + 20, 2, 1.2, '#6a5030');
    this.r(x + 4, y + 14, 2, 1, '#14100f').l(x - 1, y + 20, x + 1, y + 21, '#7a4a48');
    return (
      this.l(x + 8, y + 9, x + 4, y + 6, '#b0a486', 2)
        .l(x + 4, y + 6, x + 4, y + 4, '#b0a486')
        .l(x + 11, y + 9, x + 10, y + 5, '#988c70', 1)
        .l(x + 10, y + 11, x + 14, y + 9, D, 2) && (rib ? this.ribs(x + 27, y + 8, 5, 4) : this)
    );
  },
  /* 조랑말. gear는 안장 색 */
  pony(x, y, c = '#6a4a34', gear) {
    const D = trDk(c, 0.42),
      L = trLt(c, 0.12),
      K = '#14100f',
      N = trDk(c, 0.62);
    this.blood(x + 22, y + 16, 18, 5, 2);
    this.legs(
      x,
      y,
      [
        [21, 13],
        [31, 18],
        [38, 19]
      ],
      D
    ).legs(
      x,
      y,
      [
        [34, 11],
        [43, 15],
        [50, 16]
      ],
      D
    );
    this.p(
      [
        [x + 13, y + 5],
        [x + 20, y + 1],
        [x + 31, y + 1],
        [x + 38, y + 4],
        [x + 39, y + 9],
        [x + 33, y + 13],
        [x + 21, y + 15],
        [x + 14, y + 13]
      ],
      c
    )
      .p(
        [
          [x + 14, y + 11],
          [x + 26, y + 12],
          [x + 39, y + 8],
          [x + 33, y + 13],
          [x + 21, y + 15]
        ],
        D
      )
      .l(x + 19, y + 2, x + 32, y + 3, L);
    this.legs(
      x,
      y,
      [
        [17, 13],
        [27, 20],
        [34, 22]
      ],
      c
    ).legs(
      x,
      y,
      [
        [36, 8],
        [45, 10],
        [52, 9]
      ],
      c
    );
    this.l(x + 38, y + 4, x + 43, y + 2, N, 2)
      .l(x + 43, y + 2, x + 48, y + 4, N, 2)
      .l(x + 42, y + 4, x + 47, y + 6, N);
    this.p(
      [
        [x + 17, y + 2],
        [x + 16, y + 12],
        [x + 7, y + 15],
        [x + 4, y + 9]
      ],
      c
    )
      .p(
        [
          [x + 8, y + 8],
          [x + 8, y + 15],
          [x + 1, y + 19],
          [x - 4, y + 19],
          [x - 4, y + 16],
          [x + 1, y + 12]
        ],
        c
      )
      .p(
        [
          [x + 7, y + 14],
          [x + 1, y + 19],
          [x - 4, y + 19],
          [x - 2, y + 17]
        ],
        D
      );
    for (let i = 0; i < 13; i++) this.l(x + 5 + i, y + 9 - i * 0.6 - (i % 3), x + 4 + i, y + 11 - i * 0.5 + (i % 2), N);
    this.l(x + 6, y + 8, x + 3, y + 6, c, 2)
      .r(x + 2, y + 14, 2, 1, K)
      .d(x - 3, y + 17, K);
    if (gear)
      this.p(
        [
          [x + 21, y],
          [x + 30, y],
          [x + 31, y + 9],
          [x + 23, y + 11]
        ],
        gear
      )
        .l(x + 21, y + 1, x + 30, y + 1, trLt(gear, 0.2))
        .l(x + 25, y + 10, x + 26, y + 14, '#1a1418');
    return this;
  },
  /* 노루. stag면 뿔 달린 사슴 */
  roe(x, y, c = '#80583a', rib, stag) {
    const D = trDk(c, 0.42),
      K = '#14100f';
    this.blood(x + 17, y + 13, 14, 4, 3);
    this.l(x + 14, y + 10, x + 24, y + 14, D, 2)
      .l(x + 24, y + 14, x + 29, y + 14, D)
      .l(x + 26, y + 8, x + 34, y + 11, D, 2)
      .l(x + 34, y + 11, x + 38, y + 11, D);
    this.p(
      [
        [x + 8, y + 5],
        [x + 14, y + 2],
        [x + 24, y + 1],
        [x + 28, y + 4],
        [x + 26, y + 9],
        [x + 15, y + 11],
        [x + 9, y + 10]
      ],
      c
    )
      .p(
        [
          [x + 9, y + 9],
          [x + 17, y + 9],
          [x + 27, y + 6],
          [x + 26, y + 9],
          [x + 15, y + 11]
        ],
        D
      )
      .r(x + 26, y + 2, 3, 3, '#b0a890')
      .l(x + 13, y + 3, x + 22, y + 2, trLt(c, 0.14));
    this.l(x + 12, y + 10, x + 21, y + 16, c, 2)
      .l(x + 21, y + 16, x + 26, y + 17, c)
      .r(x + 26, y + 17, 2, 1, K)
      .l(x + 26, y + 6, x + 35, y + 7, c, 2)
      .r(x + 36, y + 7, 2, 1, K);
    this.p(
      [
        [x + 10, y + 4],
        [x + 10, y + 10],
        [x + 4, y + 12],
        [x + 3, y + 8]
      ],
      c
    )
      .p(
        [
          [x + 6, y + 7],
          [x + 5, y + 12],
          [x - 1, y + 14],
          [x - 3, y + 13],
          [x, y + 9]
        ],
        c
      )
      .r(x + 1, y + 10, 2, 1, K)
      .d(x - 3, y + 13, K)
      .l(x + 4, y + 7, x + 1, y + 4, '#988a6c')
      .l(x + 1, y + 4, x + 1, y + 2, '#988a6c')
      .l(x + 6, y + 7, x + 8, y + 4, c, 2);
    if (stag)
      this.l(x + 2, y + 8, x - 3, y + 2, '#988a6c')
        .l(x - 3, y + 2, x - 4, y - 4, '#988a6c')
        .l(x - 2, y + 3, x - 7, y + 1, '#988a6c')
        .l(x - 4, y - 1, x - 8, y - 3, '#988a6c')
        .l(x + 5, y + 7, x + 3, y, '#8a7c60')
        .l(x + 3, y, x + 6, y - 5, '#8a7c60')
        .l(x + 3, y + 1, x - 1, y - 2, '#8a7c60');
    return rib ? this.ribs(x + 18, y + 6, 4, 3) : this;
  },
  dog(x, y, c = '#8a6a40', flip) {
    this.blood(x + 12, y + 8, 10, 3.4, 5);
    return this.rows(
      x,
      y,
      [
        '........CCCCCC...........',
        '......CCLLLLCCCC.....cc..',
        '....CCLLCCCCCCCCC..cc....',
        '..CCCCCCCCCCCCCCCCcc.....',
        '.CcCCCCCCCCCCCCDCCCCCCCk.',
        'CCcKCCCCCCDDDDDD..DDDDk..',
        'kCCCCDDDDCCC.............',
        '.CC...DDD..CCCC..........',
        '..T.....DDDk..CCk........'
      ],
      {C: c, D: trDk(c, 0.42), L: trLt(c, 0.13), c: trDk(c, 0.22), K: '#14100f', k: '#14100f', T: '#7a4a48'},
      flip
    );
  },
  pig(x, y, c = '#383236') {
    this.blood(x + 14, y + 11, 14, 4, 6);
    return this.rows(
      x,
      y,
      [
        '.........CCCCCCCCC........',
        '......CCCCLLLLLLCCCC......',
        '....CCCLLCCCCCCCCCCCC.c...',
        '..CCCCCCCCCCCCCCCCCCCCc...',
        '.CcCCCCCCCCCCCCCCCCDCCCCk.',
        'CCcKCCCCCCCCCCCCCDDDDDDk..',
        'NCCCCDDCCCCDDDDDDDD.......',
        'NNCCC..DDDCCC..DDDDk......',
        '.N.......DDDCCk...........',
        '...........kk.............'
      ],
      {C: c, D: trDk(c, 0.45), L: trLt(c, 0.14), N: '#7a5650', c: trDk(c, 0.3), K: '#8a8270', k: '#0c0a0a'}
    );
  },
  /* 모로 쓰러진 닭 */
  hen(x, y, c = '#8a5a34') {
    this.dots(x + 6, y + 5, 8, 9, TRB, Math.round(x));
    return this.rows(
      x,
      y,
      [
        '...cc........',
        '..cLLcc......',
        '.cCLLCCCc....',
        'cCCCCCCCCCyyy',
        '.DCCCCCCCDy.y',
        '..DDCCCDDyyy.',
        '...rCDD...y..',
        '..rrky.......'
      ],
      {C: c, c: trDk(c, 0.3), D: trDk(c, 0.45), L: trLt(c, 0.2), r: '#7a2a24', y: '#a88a3c', k: '#14100f'}
    );
  },
  bird(x, y, c = '#23202c', w = '#a8a49a') {
    return this.rows(
      x,
      y,
      ['.....kk....', 'cc...kky...', '.cCc.CC.cCc', '..cCCwwCCc.', '...cCwwCc..', '....cCC....', '.....cc....'],
      {c, C: trLt(c, 0.12), w, k: trDk(c, 0.3), y: '#7a6a3a'}
    );
  },
  fish(x, y, c = '#7e8a98', flip) {
    return this.rows(
      x,
      y,
      ['..ccc...c', 'ckccccccc', 'cCCCCCC.C', '.CCC.....'],
      {c, C: trDk(c, 0.35), k: '#14100f'},
      flip
    );
  },
  /* ---- 집과 부서진 것 ---- 들보. ember면 불씨가 남음 */
  beam(x0, y0, x1, y1, c = '#4a3424', t = 3, ember) {
    this.l(x0, y0 + 1, x1, y1 + 1, trDk(c, 0.5), t)
      .l(x0, y0, x1, y1, c, t - 1)
      .l(x0, y0, x1, y1, trLt(c, 0.1));
    if (ember)
      for (let i = 0; i < 4; i++)
        if (hash(i, x0) < 0.7)
          this.d(x0 + ((x1 - x0) * (i + 0.5)) / 4, y0 + ((y1 - y0) * (i + 0.5)) / 4, i % 2 ? '#8e4c1e' : '#c89a3e');
    return this;
  },
  /* 기둥 */
  post(x, y, h, c = '#5e4630', t = 3) {
    return this.r(x, y, t, h, c)
      .r(x, y, 1, h, trLt(c, 0.16))
      .r(x + t - 1, y, 1, h, trDk(c, 0.45))
      .d(x + 1, y - 1, trLt(c, 0.1));
  },
  /* 통째로 내려앉은 초가지붕: 이엉의 결과 새끼줄 */
  thatch(x, y, w, h, c = '#7a6640', s = 1, burnt) {
    const D = trDk(c, 0.34),
      L = trLt(c, 0.14),
      K = trDk(c, 0.62);
    for (let i = 0; i < w; i++) {
      const t = i / (w - 1),
        top = Math.round(
          y + h * (0.42 - 0.42 * Math.sin(Math.PI * clamp(t, 0.04, 0.96)) ** 0.6) + hash(i >> 1, s) * 1.6
        ),
        bot = Math.round(y + h * (0.86 + 0.1 * Math.sin(t * 9 + s)) + hash(i, s + 2) * 2.4);
      for (let j = top; j <= bot; j++) {
        const k = hash(i, (j + ((i * 0.35) | 0)) >> 1);
        this.d(x + i, j, j === top ? L : j > bot - 2 ? K : k < 0.22 ? D : k > 0.84 ? L : c);
      }
      if (hash(i, s + 7) < 0.3) this.d(x + i, bot + 1, D);
    }
    for (let q = 1; q < 4; q++)
      for (let i = 0; i < w; i += 1)
        if (i % 2) {
          const Y = y + h * (0.2 * q + 0.12) + Math.sin((i / w) * Math.PI) * -h * 0.1;
          this.d(x + i, Y, K);
        }
    if (burnt)
      for (let i = 0; i < w * h * 0.22; i++) {
        const X = x + hash(i, 71) * w,
          Y = y + h * 0.2 + hash(i, 73) * h * 0.7;
        if (this.o.m[Math.round(Y) * this.w + Math.round(X)])
          this.r(X, Y, 2, 1, hash(i, 75) < 0.1 ? '#8e4c1e' : '#1a1416');
      }
    return this;
  },
  /* 흙벽 토막: 흙이 떨어져 욋가지가 드러난다 */
  mud(x, y, w, h, c = '#7a6448', jag = 5, s = 1) {
    const D = trDk(c, 0.34),
      L = trLt(c, 0.14);
    for (let i = 0; i < w; i++) {
      const cut = Math.round((hash(Math.floor(i / 3) + s * 13, s) * 0.8 + (i / w) * (s & 1 ? 0.6 : -0.6) + 0.2) * jag);
      for (let j = Math.max(0, cut); j < h; j++) {
        const hole = Math.hypot((i - w * 0.62) / (w * 0.22), (j - h * 0.5) / (h * 0.3)) < 0.9 + hash(i, j) * 0.25;
        this.d(
          x + i,
          y + j,
          hole
            ? j % 3 === 0 || i % 4 === 0
              ? '#5a452c'
              : '#1e1713'
            : j === Math.max(0, cut)
              ? L
              : hash(i + s, j) < 0.12
                ? D
                : c
        );
      }
    }
    return this.r(x, y + h - 1, w, 1, trDk(c, 0.5));
  },
  /* 돌담과 성벽. bw·bh = 돌 하나의 크기 */
  stone(x, y, w, h, c = '#5c5850', jag = 4, s = 1, bw = 7, bh = 4) {
    const M = trDk(c, 0.62),
      D = trDk(c, 0.3),
      L = trLt(c, 0.13);
    for (let i = 0; i < w; i++) {
      const cut = jag
        ? Math.round((hash(Math.floor(i / 4) + s * 13, s) * 0.8 + (i / w) * (s & 1 ? 0.6 : -0.6) + 0.2) * jag)
        : 0;
      for (let j = Math.max(0, cut); j < h; j++) {
        const row = Math.floor(j / bh),
          off = row & 1 ? bw >> 1 : 0,
          k = Math.floor((i + off + s) / bw);
        this.d(
          x + i,
          y + j,
          j % bh === bh - 1 || (i + off + s) % bw === bw - 1
            ? M
            : j % bh === 0
              ? L
              : hash(k + s, row * 3) < 0.35
                ? D
                : c
        );
      }
      if (cut < h && cut >= 0) this.d(x + i, y + Math.max(0, cut), L);
    }
    return this;
  },
  /* 찢어진 창호 문짝 */
  door(x, y, w, h, tilt = 0, c = '#5a4028') {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const X = x + i + Math.round(j * tilt),
          e = !i || !j || i === w - 1 || j === h - 1,
          g = i % 3 === 0 || j % 4 === 0;
        const torn = hash((i / 3) | 0, (j / 4) | 0) < 0.42;
        this.d(X, y + j, e ? c : g ? trDk(c, 0.15) : torn ? '#16110f' : '#948a74');
      }
    return this;
  },
  /* 귀틀집의 통나무 벽 */
  logwall(x, y, w, n, c = '#5a4230') {
    for (let j = 0; j < n; j++) {
      const Y = y + j * 4,
        a = Math.round(hash(j, 5) * 4),
        z = Math.round((hash(j, 9) * w * 0.3 * (n - j)) / n);
      this.r(x + a, Y, w - a - z, 4, c)
        .r(x + a, Y, w - a - z, 1, trLt(c, 0.16))
        .r(x + a, Y + 3, w - a - z, 1, trDk(c, 0.55))
        .e(x + w - z, Y + 1.5, 1.6, 1.6, '#8a6c48')
        .d(x + w - z, Y + 1, '#5a4230');
      if (j % 2) this.e(x + 5, Y + 1.5, 2, 1.8, '#8a6c48').d(x + 5, Y + 1, '#5a4230');
    }
    return this;
  },
  palisade(x, y, n, c = '#5a4230') {
    for (let i = 0; i < n; i++) {
      const X = x + i * 5,
        h = 12 + Math.round(hash(i, x) * 8),
        k = hash(i, x + 3);
      if (k < 0.2) continue;
      this.r(X, y + 20 - h, 4, h, c)
        .r(X, y + 20 - h, 1, h, trLt(c, 0.16))
        .r(X + 3, y + 20 - h, 1, h, trDk(c, 0.45))
        .p(
          [
            [X, y + 20 - h],
            [X + 2, y + 16 - h],
            [X + 4, y + 20 - h]
          ],
          trLt(c, 0.1)
        );
    }
    return this.beam(x - 1, y + 14, x + n * 5, y + 11, trDk(c, 0.15), 2);
  },
  /* 나룻배와 고깃배: 바닥이 평평하고 이물이 들린 한선 */
  boat(x, y, w, h, c = '#5e4630', hole) {
    const D = trDk(c, 0.42),
      L = trLt(c, 0.14),
      K = '#1a1412';
    this.p(
      [
        [x, y + h * 0.3],
        [x + w * 0.1, y + h * 0.05],
        [x + w * 0.9, y],
        [x + w, y + h * 0.22],
        [x + w * 0.92, y + h * 0.85],
        [x + w * 0.12, y + h]
      ],
      c
    ).p(
      [
        [x + w * 0.07, y + h * 0.3],
        [x + w * 0.14, y + h * 0.17],
        [x + w * 0.88, y + h * 0.13],
        [x + w * 0.94, y + h * 0.26],
        [x + w * 0.87, y + h * 0.55],
        [x + w * 0.15, y + h * 0.62]
      ],
      K
    );
    for (let i = 1; i < 6; i++)
      this.l(x + w * (0.1 + i * 0.13), y + h * 0.16, x + w * (0.12 + i * 0.13), y + h * 0.6, D, 2);
    this.l(x + w * 0.1, y + h * 0.08, x + w * 0.9, y + h * 0.03, L)
      .l(x + w * 0.14, y + h * 0.78, x + w * 0.91, y + h * 0.68, D)
      .l(x + w * 0.13, y + h * 0.9, x + w * 0.9, y + h * 0.8, D);
    if (hole)
      this.p(
        [
          [x + w * 0.42, y + h * 0.6],
          [x + w * 0.5, y + h * 0.72],
          [x + w * 0.6, y + h * 0.6],
          [x + w * 0.58, y + h * 0.95],
          [x + w * 0.46, y + h * 0.98]
        ],
        K
      ).l(x + w * 0.44, y + h * 0.7, x + w * 0.5, y + h * 0.82, L);
    return this;
  },
  /* 옆으로 넘어진 가마 */
  gama(x, y, c = '#5a2a2a', trim = '#a8863c') {
    const D = trDk(c, 0.42),
      L = trLt(c, 0.14);
    this.beam(x - 8, y + 17, x + 42, y + 21, '#5e4630', 3).beam(x - 5, y + 6, x + 6, y + 9, '#5e4630', 3);
    this.p(
      [
        [x + 4, y + 3],
        [x + 28, y],
        [x + 32, y + 18],
        [x + 7, y + 21]
      ],
      c
    )
      .p(
        [
          [x + 7, y + 6],
          [x + 14, y + 5],
          [x + 16, y + 18],
          [x + 9, y + 19]
        ],
        '#1a1214'
      )
      .p(
        [
          [x + 18, y + 4],
          [x + 26, y + 3],
          [x + 29, y + 16],
          [x + 20, y + 17]
        ],
        D
      )
      .l(x + 4, y + 3, x + 28, y, trim)
      .l(x + 7, y + 20, x + 32, y + 17, trim)
      .l(x + 16, y + 2, x + 19, y + 19, L);
    return this.p(
      [
        [x + 28, y - 2],
        [x + 36, y + 6],
        [x + 37, y + 15],
        [x + 33, y + 20],
        [x + 31, y + 9]
      ],
      trDk(c, 0.2)
    )
      .l(x + 28, y - 2, x + 36, y + 6, trim)
      .l(x + 36, y + 6, x + 37, y + 15, trim)
      .r(x + 37, y + 9, 3, 3, trim);
  },
  /* 상여 */
  sangyeo(x, y) {
    const R1 = '#7a2e28',
      G1 = '#3c5a4a',
      Y1 = '#a8863c',
      W1 = '#968e7c';
    this.beam(x - 10, y + 28, x + 66, y + 34, '#5e4630', 3).beam(x - 6, y + 20, x + 4, y + 22, '#5e4630', 3);
    this.p(
      [
        [x + 2, y + 13],
        [x + 52, y + 17],
        [x + 54, y + 31],
        [x + 4, y + 27]
      ],
      W1
    )
      .p(
        [
          [x + 2, y + 13],
          [x + 52, y + 17],
          [x + 52, y + 20],
          [x + 2, y + 16]
        ],
        G1
      )
      .p(
        [
          [x + 3, y + 24],
          [x + 54, y + 28],
          [x + 54, y + 31],
          [x + 4, y + 27]
        ],
        R1
      );
    for (let i = 0; i < 6; i++)
      this.e(x + 8 + i * 8, y + 20.6 + i * 0.7, 2, 1.8, i % 2 ? '#8a3a44' : '#3a4a72').d(
        x + 8 + i * 8,
        y + 20 + i * 0.7,
        Y1
      );
    this.p(
      [
        [x - 3, y + 12],
        [x + 10, y + 1],
        [x + 44, y + 4],
        [x + 58, y + 17],
        [x + 52, y + 18],
        [x + 2, y + 14]
      ],
      trDk(W1, 0.12)
    )
      .l(x + 10, y + 1, x + 44, y + 4, Y1)
      .l(x - 3, y + 12, x + 10, y + 1, R1, 2)
      .l(x + 44, y + 4, x + 58, y + 17, R1, 2)
      .l(x + 20, y + 3, x + 17, y + 14, trDk(W1, 0.4))
      .l(x + 34, y + 4, x + 37, y + 16, trDk(W1, 0.4))
      .p(
        [
          [x + 24, y + 6],
          [x + 31, y + 8],
          [x + 29, y + 14],
          [x + 23, y + 12]
        ],
        '#17120f'
      );
    this.e(x + 8, y - 1, 3, 3, '#a05a62')
      .e(x + 8, y - 2, 1.4, 1.4, '#c8a08c')
      .e(x + 47, y + 2, 3, 3, '#a05a62')
      .e(x + 47, y + 1, 1.4, 1.4, '#c8a08c');
    return this.l(x - 3, y + 12, x - 5, y + 22, '#7a4c56').l(x + 58, y + 17, x + 61, y + 27, '#7a4c56');
  },
  /* 만장 */
  manjang(x, y, h = 26, c = '#8a8474') {
    return this.l(x, y + h + 6, x + 5, y - 3, '#5e4630', 2)
      .p(
        [
          [x + 5, y - 2],
          [x + 14, y],
          [x + 12, y + h * 0.7],
          [x + 9, y + h * 0.62],
          [x + 7, y + h * 0.84],
          [x + 3, y + h * 0.72]
        ],
        c
      )
      .l(x + 8, y + 2, x + 7, y + 13, '#2a2622', 1)
      .d(x + 9, y + 4, '#2a2622')
      .d(x + 6, y + 9, '#2a2622')
      .d(x + 9, y + 8, '#2a2622');
  },
  /* 떨어진 범종 */
  bell(x, y, c = '#4e5a4c') {
    const D = trDk(c, 0.45),
      L = trLt(c, 0.18);
    return (
      this.p(
        [
          [x + 6, y],
          [x + 22, y + 3],
          [x + 26, y + 12],
          [x + 20, y + 21],
          [x + 4, y + 18],
          [x, y + 9]
        ],
        c
      )
        .e(x + 23, y + 12, 4, 8.6, D)
        .e(x + 23, y + 12, 2.6, 6.8, '#0e100e')
        .l(x + 6, y + 1, x + 20, y + 4, L)
        .l(x + 9, y + 1, x + 6, y + 18, D)
        .l(x + 16, y + 3, x + 14, y + 20, D)
        .e(x + 11, y + 10, 2, 2.4, L)
        .d(x + 11, y + 10, D)
        .r(x - 2, y + 6, 4, 5, D)
        .o.o(x - 2, y + 8, 2, 3, c),
      this
    );
  },
  drum(x, y, c = '#7a3428') {
    return this.e(x + 9, y + 7, 9, 7, c)
      .e(x + 7, y + 7, 7, 6.6, '#a89878')
      .e(x + 7, y + 7, 4, 3.6, '#8a7a5e')
      .l(x + 9, y, x + 17, y + 4, trLt(c, 0.2))
      .l(x + 9, y + 14, x + 17, y + 10, trDk(c, 0.4))
      .p(
        [
          [x + 4, y + 4],
          [x + 8, y + 6],
          [x + 9, y + 10],
          [x + 5, y + 9]
        ],
        '#16100e'
      );
  },
  /* 바퀴가 빠진 총통 */
  cannon(x, y, c = '#3e4450') {
    const D = trDk(c, 0.45),
      L = trLt(c, 0.2);
    this.beam(x + 2, y + 13, x + 26, y + 17, '#5a4028', 3)
      .p(
        [
          [x, y + 8],
          [x + 24, y],
          [x + 28, y + 7],
          [x + 3, y + 15]
        ],
        c
      )
      .l(x + 1, y + 8, x + 24, y + 1, L)
      .p(
        [
          [x + 3, y + 13],
          [x + 28, y + 6],
          [x + 28, y + 8],
          [x + 3, y + 15]
        ],
        D
      )
      .e(x + 26.5, y + 3.6, 2, 4, D)
      .e(x + 26.5, y + 3.6, 1, 2.6, '#08080c');
    for (const k of [6, 13, 19]) this.l(x + k, y + 7 - k * 0.3, x + k + 2, y + 14 - k * 0.3, D);
    return this.wheel(x + 6, y + 19, 7, 0.5).wheel(x + 24, y + 16, 7, 0.9);
  },
  /* 찢어진 초롱 */
  chorong(x, y, c = '#8a3a2c') {
    return this.p(
      [
        [x + 1, y],
        [x + 7, y + 1],
        [x + 9, y + 5],
        [x + 6, y + 9],
        [x, y + 8],
        [x - 1, y + 4]
      ],
      c
    )
      .l(x + 1, y + 2, x + 8, y + 3, '#a8604a')
      .l(x, y + 6, x + 7, y + 7, trDk(c, 0.4))
      .p(
        [
          [x + 3, y + 3],
          [x + 6, y + 4],
          [x + 5, y + 7],
          [x + 2, y + 6]
        ],
        '#16100f'
      )
      .l(x + 8, y + 5, x + 14, y + 8, '#4a3424');
  },
  flag(x, y, w, h, c, s = 1) {
    return this.beam(x - 4, y + h + 2, x + w + 8, y - 2, '#4e3a28', 2).cloth(x, y, w, h, c, s);
  },
  /* 부러진 대나무 */
  bamboo(x0, y0, x1, y1, c = '#4a7a4c') {
    const n = Math.hypot(x1 - x0, y1 - y0),
      m = Math.round(n / 6);
    this.l(x0, y0 + 1, x1, y1 + 1, trDk(c, 0.45), 2).l(x0, y0, x1, y1, c, 2);
    for (let i = 0; i <= m; i++) this.r(x0 + ((x1 - x0) * i) / m, y0 + ((y1 - y0) * i) / m, 1, 2, trDk(c, 0.6));
    return this.r(x1, y1, 2, 2, '#a8a878').l(x1, y1, x1 + (x1 > x0 ? 3 : -3), y1 - 2, '#a8a878');
  },
  leaves(cx, cy, n, R, c = '#5a8a50', s = 1) {
    for (let i = 0; i < n; i++) {
      const a = hash(i, s) * TAU,
        q = Math.sqrt(hash(i, s + 2)) * R,
        x = cx + Math.cos(a) * q,
        y = cy + Math.sin(a) * q * 0.55,
        k = hash(i, s + 4) < 0.5 ? 1 : -1;
      this.u.l(x, y, x + 3 * k, y + 1, i % 3 ? c : trDk(c, 0.3));
    }
    return this;
  },
  ginseng(x, y, flip) {
    return this.rows(
      x,
      y,
      ['g..........', '.g.cc......', 'ggccCCc.c..', '.g.cCCCcc.c', '....cc.ccc.', '......c...c'],
      {g: '#5a7a44', c: '#a8946a', C: '#8a7650'},
      flip
    );
  },
  /* 흩어진 지전 */
  jijeon(cx, cy, n, R, s = 1) {
    for (let i = 0; i < n; i++) {
      const a = hash(i, s) * TAU,
        q = Math.sqrt(hash(i, s + 2)) * R,
        x = Math.round(cx + Math.cos(a) * q),
        y = Math.round(cy + Math.sin(a) * q * 0.5);
      this.u.r(x, y, 3, 2, i % 3 ? '#8e8878' : '#767060').u;
      this.u.d(x + 1, y, '#3a3630');
    }
    return this;
  },
  /* 언 물 */
  ice(x, y, w, h, s = 1) {
    const c = '#5a768f',
      a = [];
    for (let i = 0; i < 10; i++) {
      const t = (i / 10) * TAU,
        k = 0.86 + hash(i, s) * 0.2;
      a.push([x + w / 2 + ((Math.cos(t) * w) / 2) * k, y + h / 2 + ((Math.sin(t) * h) / 2) * k]);
    }
    this.p(
      a.map(([X, Y]) => [X, Y + 3]),
      '#384f69'
    ).p(a, c);
    for (let i = 0; i < 10; i += 3)
      this.l(a[i][0], a[i][1], x + w / 2 + (hash(i, s + 2) - 0.5) * w * 0.5, y + h / 2, '#88a4bc');
    return this;
  },
  /* 덮인 눈(맨 위 겹) */
  snow(cx, cy, rx, ry, s = 1, c = '#818ca1', c2 = '#626d83') {
    for (let y = Math.max(0, Math.floor(cy - ry - 1)); y <= Math.min(this.h - 1, cy + ry + 1); y++)
      for (let x = Math.max(0, Math.floor(cx - rx - 1)); x <= Math.min(this.w - 1, cx + rx + 1); x++) {
        const a = Math.atan2((y - cy) / ry, (x - cx) / rx),
          q =
            Math.hypot((x - cx) / rx, (y - cy) / ry) /
            (0.86 + 0.1 * Math.sin(a * 4 + s) + 0.06 * Math.sin(a * 7 + s * 3)),
          v = (y - cy) / ry + (hash(x, y + s) - 0.5) * 0.7;
        if (q < 0.74 || (q < 1 && hash(x + s, y) < (1 - q) * 3))
          this.v.d(x, y, v < -0.25 ? trLt(c, 0.2) : v > 0.4 ? c2 : c);
      }
    return this;
  },
  /* 그 자리의 물건에 색을 입힌다(얼음 속) */
  tint(x, y, w, h, c, k) {
    for (let j = Math.floor(y); j < y + h; j++)
      for (let i = Math.floor(x); i < x + w; i++) {
        const q = j * this.w + i;
        if (i >= 0 && i < this.w && this.o.m[q]) this.o.m[q] = pxMix(this.o.m[q], c, k);
      }
    return this;
  },
  /* ---- 새 장면에 쓰는 것 ---- */
  /* 무쇠솥. tip이면 넘어져 국이 쏟아졌다 */
  cauldron(x, y, tip) {
    const c = '#2e2c34',
      L = '#524f5c',
      D = '#17161c';
    if (!tip)
      return this.e(x + 10, y + 8, 9, 6, c)
        .e(x + 10, y + 4, 8.6, 2.4, D)
        .e(x + 10, y + 3, 8, 2.2, '#3e3b46')
        .r(x + 9, y, 3, 2, L)
        .l(x + 4, y + 3, x + 14, y + 2, L)
        .r(x, y + 5, 2, 2, L)
        .r(x + 19, y + 5, 2, 2, L)
        .l(x + 3, y + 10, x + 6, y + 13, L);
    this.blot(x + 26, y + 13, 11, 4.4, '#3c2e1e', 3, '#4c3a24');
    this.e(x + 9, y + 9, 8.6, 7, c)
      .l(x + 3, y + 4, x + 9, y + 2, L)
      .e(x + 15, y + 9, 3.6, 6.6, L)
      .e(x + 15.6, y + 9, 2.6, 5.4, '#0e0c10')
      .r(x + 12, y, 2, 2, L)
      .r(x + 12, y + 16, 2, 2, D)
      .l(x + 4, y + 14, x + 10, y + 16, D);
    for (let i = 0; i < 6; i++) this.r(x + 19 + i * 3, y + 11 + ((i * 2) % 5), 2, 1, i % 2 ? '#8a7a58' : '#66553a');
    return this;
  },
  /* 꺼진 화톳불: 재와 타다 만 장작 */
  campfire(x, y) {
    this.blot(x + 11, y + 8, 11, 5, '#26232a', 4, '#3c3840');
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      this.e(x + 11 + Math.cos(a) * 9, y + 8 + Math.sin(a) * 4, 1.6, 1.2, i % 2 ? '#57524e' : '#6a645e');
    }
    this.beam(x + 5, y + 9, x + 16, y + 5, '#2a2020', 2)
      .beam(x + 6, y + 5, x + 17, y + 10, '#33261f', 2)
      .l(x + 10, y + 3, x + 12, y + 11, '#241c1c', 2);
    return this.r(x + 15, y + 5, 2, 1, '#6a5a4c')
      .d(x + 11, y + 7, '#7a3a1c')
      .d(x + 9, y + 8, '#5a2c1a');
  },
  /* 움막: 땅에 낮게 앉은 짚 지붕과 어두운 어귀 */
  hut(x, y, w, h, c = '#6e5c3a', s = 1) {
    const D = trDk(c, 0.36),
      L = trLt(c, 0.14),
      K = trDk(c, 0.64),
      m = x + w / 2;
    for (let j = 0; j < h; j++) {
      const t = j / (h - 1),
        a = m - (w / 2) * (0.12 + 0.88 * t ** 0.8) + hash(j, s) * 1.4,
        z = m + (w / 2) * (0.12 + 0.88 * t ** 0.8) - hash(j, s + 1) * 1.4;
      for (let i = Math.round(a); i < z; i++) {
        const k = hash(Math.round((i - m) / (0.3 + t) / 1.6), s + (j >> 2));
        this.d(i, y + j, j > h - 3 ? K : k < 0.24 ? D : k > 0.8 ? L : c);
      }
      if (j % 7 === 5) for (let i = Math.round(a) + 1; i < z - 1; i++) if (i % 2) this.d(i, y + j, K);
    }
    return this.p(
      [
        [m - 2, y + h * 0.42],
        [m + 7, y + h],
        [m - 9, y + h]
      ],
      '#120e0c'
    )
      .l(m - 2, y + h * 0.4, m - 10, y + h - 1, '#4e3a26', 2)
      .l(m - 1, y + h * 0.4, m + 7, y + h - 1, '#5e4630', 2)
      .l(m - 3, y - 1, m + 2, y + 5, '#5e4630', 2)
      .l(m + 3, y - 1, m - 2, y + 5, '#4e3a26', 2);
  },
  /* 평상: 널을 깐 낮은 마루 */
  maru(x, y, w, h, c = '#6e5236') {
    const D = trDk(c, 0.42),
      L = trLt(c, 0.14);
    this.r(x + 2, y + h, 3, 5, D)
      .r(x + w - 5, y + h, 3, 5, D)
      .r(x + (w >> 1) - 1, y + h, 3, 4, D);
    this.r(x, y, w, h, c).r(x, y, w, 1, L);
    for (let j = 3; j < h; j += 3) this.r(x, y + j, w, 1, D);
    for (let i = 0; i < 6; i++) this.r(x + 3 + Math.round(hash(i, w) * (w - 9)), y + 1 + (i % 4) * 3, 4, 1, L);
    return this.r(x, y + h, w, 2, trDk(c, 0.25)).r(x, y + h + 2, w, 1, trDk(c, 0.6));
  },
  /* 주막의 용수: 술 거르는 바구니를 장대에 꽂아 세운 것 */
  yongsu(x, y, h) {
    this.post(x + 1, y + 9, h - 9, '#5e4630', 2);
    return this.p(
      [
        [x - 2, y + 1],
        [x + 5, y],
        [x + 4, y + 11],
        [x, y + 11]
      ],
      '#94804e'
    )
      .l(x - 1, y + 3, x + 4, y + 2, '#6a5732')
      .l(x - 1, y + 6, x + 4, y + 5, '#6a5732')
      .l(x, y + 9, x + 4, y + 8, '#6a5732')
      .l(x + 1, y + 1, x + 1, y + 10, '#b09a62')
      .l(x + 3, y + 1, x + 3, y + 10, '#7c683e')
      .r(x - 2, y, 8, 1, '#b09a62');
  },
  /* 닭장: 한쪽 살이 부서졌다 */
  coop(x, y, w, h) {
    const c = '#6a5236',
      D = trDk(c, 0.4),
      L = trLt(c, 0.16);
    this.r(x, y, w, h, '#17120e')
      .r(x + 1, y + h - 4, w - 2, 3, '#6e5c34')
      .r(x + 3, y + h - 5, 6, 1, '#86724a');
    for (let i = 2; i < w - 1; i += 3) if (i < w * 0.55 || i > w * 0.84) this.r(x + i, y, 1, h, i % 2 ? c : D);
    this.r(x, y, w, 2, c)
      .r(x, y, w, 1, L)
      .r(x, y + (h >> 1), Math.round(w * 0.55), 1, D)
      .r(x, y + h - 1, w, 2, D)
      .r(x, y, 2, h, c)
      .r(x + w - 2, y, 2, h, D);
    return this.l(x + w * 0.62, y + 3, x + w * 0.8, y + h + 2, L).l(x + w * 0.7, y + 2, x + w * 0.62, y + h * 0.6, c);
  },
  /* 올무: 휘어 놓은 나뭇가지와 고리 */
  snare(x, y) {
    this.l(x + 1, y + 10, x + 2, y + 2, '#5e4630', 2)
      .l(x + 2, y + 2, x + 8, y, '#6a5236')
      .l(x + 8, y, x + 12, y + 2, '#6a5236')
      .l(x + 12, y + 2, x + 12, y + 5, '#8a8068');
    this.o.o(x + 12, y + 8, 3, 2, '#8a8068');
    return this.r(x + 15, y + 6, 2, 5, '#5e4630').d(x + 15, y + 5, '#7a5e44');
  },
  /* 덕장: 말리던 생선이 달린 채 무너졌다 */
  rack(x, y, w) {
    const c = '#5e4630',
      fish = (X, Y, k) =>
        this.l(X, Y, X, Y + 1, '#3a3024')
          .p(
            [
              [X - 1, Y + 2],
              [X + 2, Y + 2],
              [X + 1.4, Y + 9],
              [X, Y + 9]
            ],
            k ? '#8a7e62' : '#786c52'
          )
          .d(X, Y + 3, '#2a231c');
    this.post(x + 2, y + 4, 24, c)
      .post(x + 22, y + 8, 20, c)
      .post(x + w - 8, y + 2, 26, c)
      .l(x, y + 28, x + 5, y + 6, trDk(c, 0.2), 2)
      .l(x + w - 3, y + 28, x + w - 7, y + 5, trDk(c, 0.2), 2);
    this.beam(x, y + 6, x + 25, y + 9, c, 3)
      .beam(x + 25, y + 22, x + w - 3, y + 6, c, 3)
      .beam(x + 6, y + 26, x + 34, y + 20, c, 2);
    for (let i = 0; i < 4; i++) fish(x + 6 + i * 4, y + 9 + (i >> 1), i % 2);
    for (let i = 0; i < 4; i++) fish(x + 31 + i * 4, y + 20 - i * 2, i % 2 === 0);
    return this;
  },
  /* 봉수대: 돌로 쌓은 굴뚝. cold면 재만 남았다 */
  beacon(x, y, w, h, cold = true) {
    const a = 4;
    for (let k = 0; k < 3; k++)
      this.stone(
        x + (2 - k) * a,
        y + 4 + k * Math.round((h - 4) / 3),
        w - (2 - k) * a * 2,
        Math.ceil((h - 4) / 3) + 1,
        '#5c5850',
        0,
        2 + k,
        7,
        4
      );
    const m = x + w / 2,
      r = w / 2 - a * 2;
    this.e(m, y + 4, r, 3, '#6e6a60').e(m, y + 4, r - 2, 2, '#100e10');
    for (let i = 0; i < 5; i++) this.r(m - 5 + i * 2.4, y + 7 + (i % 2) * 2, 1, 3 + (i % 3), '#1e1b1e');
    return cold
      ? this.r(m - 3, y + 4, 2, 1, '#57524e').r(m + 1, y + 3, 2, 1, '#6a645e')
      : this.d(m - 2, y + 4, '#8e4c1e').d(m + 1, y + 3, '#c89a3e');
  },
  /* 쓰러진 석탑: 밑의 두 층만 서 있다 */
  pagoda(x, y) {
    const c = '#6a6772',
      L = '#86838e',
      D = '#3c3944',
      roof = (X, Y, w, t) =>
        this.p(
          [
            [X, Y + 2],
            [X + 3, Y],
            [X + w - 3, Y + t * 0.6],
            [X + w, Y + 2 + t],
            [X + w - 3, Y + 4 + t],
            [X + 3, Y + 4]
          ],
          c
        )
          .l(X + 3, Y, X + w - 3, Y + t * 0.6, L)
          .l(X + 3, Y + 4, X + w - 3, Y + 4 + t, D);
    this.r(x, y + 25, 30, 3, '#565360')
      .r(x, y + 25, 30, 1, L)
      .r(x + 3, y + 17, 24, 8, c)
      .r(x + 3, y + 17, 2, 8, L)
      .r(x + 14, y + 17, 1, 8, D)
      .r(x + 25, y + 17, 2, 8, D);
    roof(x + 1, y + 13, 28, 0);
    this.r(x + 7, y + 6, 16, 7, c)
      .r(x + 7, y + 6, 2, 7, L)
      .r(x + 21, y + 6, 2, 7, D);
    roof(x + 5, y + 2, 21, 0);
    this.p(
      [
        [x + 33, y + 14],
        [x + 45, y + 9],
        [x + 49, y + 19],
        [x + 37, y + 24]
      ],
      c
    )
      .l(x + 33, y + 14, x + 45, y + 9, L)
      .l(x + 37, y + 24, x + 49, y + 19, D);
    roof(x + 38, y + 19, 20, 5);
    return this.r(x + 52, y + 13, 4, 4, c)
      .e(x + 57, y + 15, 1.8, 2, L)
      .rubble(x + 34, y + 26, 8, 9, ['#6a6772', '#54515c'], 4);
  },
  /* 문인석: 무덤을 지키던 돌사람이 넘어져 허리가 갈라졌다. 왼쪽이 머리(복두), 가슴에 홀을 쥐었다 */
  official(x, y) {
    const c = '#625f6a',
      L = '#8a8792',
      D = '#3a3842',
      K = '#17151c';
    this.r(x, y + 6, 4, 7, '#4c4a54')
      .r(x, y + 6, 4, 1, L)
      .r(x + 4, y + 2, 2, 15, '#4c4a54')
      .r(x + 4, y + 2, 1, 15, L);
    this.e(x + 10, y + 9.5, 4.4, 5, c)
      .l(x + 7, y + 5, x + 12, y + 4.6, L)
      .l(x + 7, y + 14, x + 12, y + 14, D);
    this.r(x + 8, y + 6, 1, 2, K)
      .r(x + 8, y + 11, 1, 2, K)
      .r(x + 9, y + 9, 2, 1, L)
      .r(x + 12, y + 8, 1, 3, K);
    this.p(
      [
        [x + 14, y + 4],
        [x + 18, y],
        [x + 30, y + 1],
        [x + 29, y + 9],
        [x + 31, y + 17],
        [x + 18, y + 19],
        [x + 14, y + 15]
      ],
      c
    )
      .l(x + 18, y, x + 30, y + 1, L)
      .l(x + 15, y + 4, x + 18, y + 1, L)
      .l(x + 18, y + 18, x + 30, y + 16, D);
    this.l(x + 20, y + 3, x + 26, y + 8, D)
      .l(x + 20, y + 16, x + 26, y + 11, D)
      .l(x + 27, y + 2, x + 27, y + 7, D)
      .l(x + 27, y + 12, x + 28, y + 16, D);
    this.r(x + 15, y + 8, 11, 4, '#98959e')
      .r(x + 15, y + 11, 11, 1, '#5a5762')
      .r(x + 23, y + 7, 3, 6, L)
      .r(x + 23, y + 9, 3, 1, D);
    this.p(
      [
        [x + 33, y + 3],
        [x + 45, y + 3],
        [x + 46, y + 19],
        [x + 34, y + 20],
        [x + 36, y + 12]
      ],
      c
    )
      .l(x + 33, y + 3, x + 45, y + 3, L)
      .l(x + 34, y + 20, x + 46, y + 19, D);
    for (const Y of [7, 11, 15])
      this.l(x + 36, y + Y, x + 45, y + Y, D).l(x + 36, y + Y - 1, x + 44, y + Y - 1, '#6e6b76');
    return this.r(x + 44, y + 3, 2, 16, '#4c4a54')
      .blot(x + 24, y + 17, 5, 2, '#34402e', 3)
      .r(x + 19, y + 1, 4, 1, '#4e5a44')
      .r(x + 38, y + 4, 5, 1, '#4e5a44')
      .rubble(x + 31, y + 18, 5, 4, [c, '#4a4752'], 6);
  },
  /* 봉분: 위가 둥글고 아래가 땅에 붙는다. 밑에 돌을 둘렀다 */
  mound(cx, cy, rx, ry, c = '#46503a') {
    const D = trDk(c, 0.36),
      L = trLt(c, 0.14),
      y1 = cy + ry * 0.72;
    for (let j = Math.floor(cy - ry); j <= y1; j++) {
      const t = (y1 - j) / (y1 - cy + ry),
        a = rx * Math.sqrt(Math.max(0, 1 - t * t)) * (1 - 0.06 * t),
        k = hash(j, 7) * 1.6;
      for (let i = Math.round(cx - a + k); i <= cx + a - k; i++) {
        const s = (i - cx) / rx + (1 - t) * 0.9 - 0.62,
          q = hash(i, j);
        this.d(i, j, s < -0.55 + q * 0.3 ? L : s > 0.42 - q * 0.3 ? D : c);
      }
    }
    for (let i = 0; i < 22; i++) {
      const t = hash(i, 3),
        a = (hash(i, 5) - 0.5) * 1.7 * rx * Math.sqrt(1 - t * t),
        Y = y1 - t * (y1 - cy + ry) * 0.92;
      this.l(cx + a, Y, cx + a + (i % 2 ? 1 : -1), Y - 2, i % 3 ? D : L);
    }
    for (let i = 0; i < 9; i++) {
      const X = cx - rx * 0.96 + (i * rx * 1.92) / 9;
      this.r(X, y1 - (i % 2), Math.ceil(rx * 0.19), 3, i % 2 ? '#5e5a62' : '#6c6870').r(
        X,
        y1 + 3 - (i % 2),
        Math.ceil(rx * 0.19),
        1,
        '#34323a'
      );
    }
    return this;
  },
  /* 돌난간: 셋째 칸부터 무너졌다 */
  rail(x, y, n) {
    const c = '#74707a',
      L = '#928e98',
      D = '#403d48';
    this.r(x, y + 17, n * 15 + 2, 3, '#5a5660').r(x, y + 17, n * 15 + 2, 1, c);
    for (let i = 0; i < n; i++) {
      const X = x + 1 + i * 15,
        low = i > 1 ? 5 + i : 0;
      this.r(X, y + 5 + low, 5, 12 - low, c)
        .r(X, y + 5 + low, 1, 12 - low, L)
        .r(X + 4, y + 5 + low, 1, 12 - low, D);
      if (!low) this.e(X + 2, y + 3, 2.6, 2.6, L).d(X + 2, y, c);
      if (i < 1)
        this.r(X + 5, y + 7, 10, 2, L)
          .r(X + 5, y + 9, 10, 1, D)
          .r(X + 8, y + 10, 2, 5, c);
      else if (i === 1) this.l(X + 5, y + 8, X + 13, y + 13, L, 2).l(X + 6, y + 10, X + 13, y + 15, D);
    }
    return this.rubble(x + n * 12, y + 17, 9, 12, ['#74707a', '#5a5660'], 5);
  },
  /* 짐 썰매 */
  sled(x, y, c = '#5a4a40') {
    this.l(x + 2, y + 17, x + 46, y + 11, trDk(c, 0.3), 2)
      .l(x + 46, y + 11, x + 51, y + 6, trDk(c, 0.3), 2)
      .l(x + 5, y + 20, x + 47, y + 14, c, 2)
      .l(x + 47, y + 14, x + 53, y + 8, c, 2);
    for (let i = 0; i < 4; i++)
      this.l(x + 8 + i * 11, y + 15 - i * 1.5, x + 10 + i * 11, y + 20 - i * 1.5, trLt(c, 0.1), 2);
    return this.bundle(x + 9, y + 4, '#6a5a42', 14, 11)
      .bundle(x + 24, y + 3, '#54506a', 13, 10)
      .l(x + 8, y + 10, x + 38, y + 5, '#a08a58');
  },
  /* 작대기로 받쳐 세운 지게 */
  jigeUp(x, y, c = '#6a4c30') {
    this.l(x + 17, y + 26, x + 11, y + 8, trDk(c, 0.25), 2);
    this.l(x + 1, y + 26, x + 8, y, c, 2)
      .l(x + 15, y + 26, x + 10, y, trDk(c, 0.12), 2)
      .l(x + 2, y + 26, x + 9, y, trLt(c, 0.1));
    for (const [a, z, Y] of [
      [6, 11, 6],
      [5, 12, 12],
      [3, 13, 19]
    ])
      this.l(x + a, y + Y, x + z, y + Y, trLt(c, 0.05), 2);
    return this.l(x + 5, y + 16, x + 1, y + 20, trLt(c, 0.12), 2).l(x + 12, y + 16, x + 18, y + 19, trLt(c, 0.08), 2);
  },
  /* 치부책: 다섯 바늘로 꿰맨 책이 펼쳐짐 */
  book(x, y, c = '#33425e') {
    return this.p(
      [
        [x, y + 1],
        [x + 5, y],
        [x + 10, y + 1],
        [x + 10, y + 6],
        [x + 5, y + 5],
        [x, y + 6]
      ],
      '#9a9078'
    )
      .l(x + 5, y, x + 5, y + 5, '#5a5344')
      .r(x, y + 6, 5, 1, c)
      .r(x + 6, y + 6, 5, 1, c)
      .l(x + 1, y + 2, x + 4, y + 2, '#3a342c')
      .l(x + 1, y + 4, x + 3, y + 4, '#3a342c')
      .l(x + 7, y + 2, x + 9, y + 2, '#3a342c')
      .l(x + 7, y + 4, x + 9, y + 4, '#3a342c');
  },
  axe(x, y, flip) {
    const k = flip ? -1 : 1,
      X = flip ? x + 13 : x;
    return this.l(X, y + 7, X + 11 * k, y + 1, '#6a4c30', 2)
      .p(
        [
          [X + 9 * k, y - 1],
          [X + 13 * k, y - 0.6],
          [X + 14 * k, y + 5],
          [X + 11 * k, y + 4]
        ],
        '#6e727c'
      )
      .l(X + 14 * k, y, X + 14 * k, y + 5, '#a4a8b2');
  },
  /* 꽂힌 화살 */
  arrow(x, y) {
    return this.l(x, y, x + 5, y - 7, '#94805a')
      .r(x + 5, y - 9, 2, 2, '#b0a898')
      .d(x + 4, y - 7, '#8a2c26')
      .d(x + 7, y - 7, '#b0a898');
  },
  /* 장방패: 널에 쇠띠를 두르고 붉은 칠을 한 것 */
  shield(x, y, c = '#6a4c34') {
    const D = trDk(c, 0.4),
      L = trLt(c, 0.16);
    return this.p(
      [
        [x, y + 2],
        [x + 10, y],
        [x + 12, y + 21],
        [x + 2, y + 23]
      ],
      c
    )
      .l(x, y + 2, x + 10, y, L)
      .l(x + 2, y + 23, x + 12, y + 21, D)
      .l(x + 4, y + 2, x + 5, y + 21, D)
      .l(x + 8, y + 1, x + 9, y + 21, D)
      .l(x + 1, y + 7, x + 11, y + 5, '#4a4e58', 2)
      .l(x + 2, y + 18, x + 12, y + 16, '#4a4e58', 2)
      .e(x + 6.4, y + 11.6, 3, 3, '#7a2e28')
      .d(x + 6, y + 11, '#a8863c');
  },
  /* 대저울: 눈금을 새긴 대와 접시, 추 */
  scale(x, y) {
    this.l(x + 1, y + 2, x + 22, y + 7, '#7a5a38', 1).l(x + 1, y + 3, x + 22, y + 8, '#3e2c1c');
    for (let i = 3; i < 20; i += 3) this.d(x + i, y + 2 + Math.round((i * 5) / 21), '#c8a860');
    return this.l(x + 3, y + 3, x + 2, y + 9, '#8a8068')
      .l(x + 3, y + 3, x + 9, y + 9, '#8a8068')
      .e(x + 6, y + 10.6, 6, 2.2, '#8a6c34')
      .e(x + 6, y + 10, 4.6, 1.3, '#5a4420')
      .r(x + 19, y + 9, 3, 4, '#4a4e58')
      .l(x + 20, y + 7, x + 20, y + 9, '#8a8068')
      .d(x + 19, y + 9, '#7a7e88');
  },
  /* 장끼: 긴 꼬리와 흰 목띠 */
  pheasant(x, y, flip) {
    this.dots(x + 10, y + 7, 7, 8, TRB, Math.round(x));
    return this.rows(
      x,
      y,
      [
        '...........................',
        '...gg...cccc..............',
        '..grrg.cCLLCcc............',
        '.ygrrgwcLCCCCCccc.........',
        '..yggwwCCLCCLCCCttttt.....',
        '.....gwcCCCCCCCccttktttktt',
        '......wccCCLCccc..ttttkttt',
        '........cccccc............',
        '.........l..l.............',
        '........ll.ll.............'
      ],
      {
        g: '#2a5244',
        r: '#8a2c26',
        y: '#a88a3c',
        w: '#b4aa92',
        c: '#6e3c26',
        C: '#8a5030',
        L: '#a8743c',
        t: '#80623a',
        k: '#33241a',
        l: '#7a6a4a'
      },
      flip
    );
  },
  /* 백로: 긴 목이 꺾이고 다리가 뻗음 */
  heron(x, y, flip) {
    this.dots(x + 14, y + 8, 7, 9, TRB, Math.round(x) + 1);
    return this.rows(
      x,
      y,
      [
        '.........................',
        '..........wwwww..........',
        'yyyk.....wwLLwwww........',
        '..www...wLLLLwwwwgg......',
        '....ww.wwLLwwwwwggg......',
        '.....wwwwwwwwwwgggkk.....',
        '......wwwwwwwwggkk.......',
        '..........wwww..ll.......',
        '...........l......ll.....',
        '............lll.....lll..',
        '...............lll.......'
      ],
      {w: '#98978e', L: '#b0afa6', g: '#74757a', k: '#26262c', y: '#8a7440', l: '#3c3a34'},
      flip
    );
  },
  /* 갈대 포기: (x, y)는 밑동 */
  reeds(x, y, n, h, c = '#6e6a42') {
    for (let i = 0; i < n; i++) {
      const X = x + i * 3,
        k = hash(i, x),
        t = h * (0.6 + k * 0.4),
        b1 = (hash(i, x + 3) - 0.4) * 5;
      this.l(X, y - 1, X + b1, y - t, i % 2 ? c : trDk(c, 0.25));
      if (i % 3 !== 2) this.l(X + b1, y - t, X + b1 + 2, y - t + 3, '#988a62', 1).d(X + b1, y - t + 1, '#a89a70');
    }
    return this;
  }
});
