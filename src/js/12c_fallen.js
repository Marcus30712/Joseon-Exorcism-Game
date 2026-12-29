/* ======================= v23.4 싸움터의 흔적 — 쓰러진 자리에 남는 것 =======================
   보이기만 한다. 규칙은 읽기만 하고 게임 난수를 쓰지 않는다. 설계 docs/superpowers/specs/2026-12-25-battle-traces-design.md §4.1
   - 요괴가 쓰러지면(kill·bossDown) trFall이 G.fallen에 넣고, 땅 바로 위에 drawFallen이 그린다
   - 짐승은 제 그림이 누운 몸으로, 도깨비와 귀신은 옛이야기에 나오는 물건으로 남는다(표 LV_T·LV_ID)
   새 요괴를 더하면 몸틀(LV_T)이나 이름표(LV_ID)에 남기는 것이 있어야 한다. 없으면 fallen 시험이 실패한다 */
const TR_LIFE = 16, // 남아 있는 시간(초): 보통 요괴
  TR_LIFE_EL = 40, // 엘리트. 중간 보스와 막 보스는 막이 끝날 때까지
  TR_LIFE_LOW = 8, // 절약 모드
  TR_CAP = 90, // 한꺼번에 남는 수
  TR_CAP_LOW = 14,
  TR_DIM = 8, // 한도가 차면 먼저 쓰러진 이만큼은 차례로 옅어진다(뚝 사라지지 않게)
  TR_GAP = 9; // 이보다 가까이 새로 쓰러지면 먼저 것을 지운다(겹쳐 뭉개지지 않게)
/* 설정 「시체와 핏자국」: 분위기 효과가 켜짐 · 보통부터 · 진하게만 */
const trOn = () => !!G && vfxLevel() !== 'off',
  trGore = () => trOn() && meta.set.gore !== 'off',
  trMax = () => trOn() && meta.set.gore === 'max';

/* 한 막 동안 쌓이는 것. 새 판(newGame)과 다음 막(trClear)에서 새로 만든다 */
const trState = () => ({
  fallen: [], // 쓰러진 것
  fresh: [], // 젖은 피
  due: [], // 땅에 새길 차례를 기다리는 자국
  blood: new Map(), // 땅 조각마다 새긴 자국
  splat: {}, // 나무와 바위에 튄 피
  flown: {}, // v23.8 날아간 새
  fled: {}, // v23.8 달아난 짐승
  gory: 0, // 옷에 피가 튄 횟수
  wet: 0, // 남은 젖은 발자국
  wetC: TRB,
  step: null // 마지막 발자국 자리
});
/* 구운 땅 조각을 버린다. 다음 장면에 다시 굽는다 */
function trReset() {
  VFXS.chunkSi = -1;
}
/* 다음 막: 쌓인 것을 비우고, 앞 막에서 구운 땅도 버린다 */
function trClear() {
  Object.assign(G, trState());
  trReset();
}

/* ---------- 요괴마다 남기는 것 ---------- [남기는 법, 피 색(없으면 0), 색1, 색2, 크기(ash)]
   몸이 남는 법: side 모로 누움(바로 서서 이쪽을 보는 그림) · flat 엎드림(옆모습 그림) · sprawl 네발짐승이 주저앉음 · sleep 모로 누워 잠듦(신, 피 없음)
   나머지는 LV_THING의 물건. none은 아무것도 남기지 않음 */
const LV_BODY = new Set(['side', 'flat', 'sprawl', 'sleep']);
/* 몸틀(EN의 t)로 정하는 것 */
const LV_T = {
  // 짐승
  rat: ['flat', TRB],
  fox: ['flat', TRB],
  dog: ['flat', TRB],
  dog3: ['flat', TRB],
  tiger: ['sprawl', TRB],
  pig: ['sprawl', TRB],
  beast: ['sprawl', TRB],
  ox: ['sprawl', TRB],
  oxsp: ['sprawl', TRB],
  deer: ['sprawl', TRB],
  stormbeast: ['sprawl', TRB],
  bear: ['side', TRB],
  ape: ['side', TRB],
  ape4: ['side', TRB],
  giant: ['side', TRB],
  bird: ['flat', TRB],
  // 벌레와 뱀: 녹색 진물
  worm: ['flat', TRB_GOO],
  worm4: ['flat', TRB_GOO],
  bee: ['side', TRB_GOO],
  serpent: ['side', TRB_GOO],
  wsnake: ['side', TRB_GOO],
  wsnakeF: ['side', TRB_GOO],
  snake9: ['side', TRB_GOO],
  // 물에 사는 것: 푸른 피
  fish: ['flat', TRB_SEA],
  wfish: ['flat', TRB_SEA],
  fishman: ['side', TRB_SEA],
  yaksha: ['side', TRB_INK], // 야차: 검은 피
  // 옛이야기의 물건
  goblin: ['broom', TRB],
  mask: ['mask', TRB],
  egg: ['shell'],
  ghost: ['shroud'],
  tall: ['shroud'],
  child: ['light'],
  wisp: ['ash'],
  bird1: ['ash'],
  blob: ['ink', TRB_INK]
};
/* 이름표로 정하는 것(몸틀보다 먼저) */
const LV_ID = {
  jwclone: ['none'],
  jwshade: ['none'],
  dungap: ['side', TRB], // v23.11 갓과 두루마기를 걸치고 사람처럼 선다
  jomagu: ['flat', TRB], // v23.11 옆을 보는 새 모습
  heumwon: ['flat', TRB_GOO],
  mongdal: ['suit', 0, '#6a7284', '#4a5266'], // v23.11 갓과 도포가 아니라 총각의 옷과 땋은 머리(LV_PLUS)
  dudu: ['pestle', TRB],
  yagwang: ['sieve', TRB],
  dokchief: ['broom', TRB],
  gildal: ['side', TRB], // 여우로 돌아온 몸과 벗겨진 관모
  songaksi: ['shroud', 0, '#7a7060', '#6a2a2c'],
  changgwi: ['shroud', 0, '#5a6670', '#4c5660'],
  jibak: ['shroud', 0, '#4a4652', '#3e3a48'],
  geolgwi: ['shroud', 0, '#5e664e', '#525a46'],
  palcheok: ['robe', 0, '#77767e'], // v23.5 새 그림이 갓과 도포 차림
  gaekgwi: ['shroud', 0, '#77736a', '#6c685f'],
  yeogwi: ['shroud', 0, '#6a7a6a', '#5a6a5e'],
  saja: ['robe', 0, '#1c1a24'],
  yeommae: ['jeung'],
  jangjamari: ['mask', 0, '#8a7a5c'], // 탈놀이에서 사람이 쓰는 탈이라 피가 없다
  yeoksin: ['mask', 0, '#7a2e28'],
  juktong: ['tube'],
  juknyeo: ['tube'],
  beomnam: ['talis', TRB],
  samdu: ['talis'], // 부적에 그려진 매라 피가 없다
  gomsaekki: ['tuft'],
  ineo: ['water'],
  gwihwa: ['ash', 0, '#2f5f86', '#5a9cc0'], // 도깨비불은 푸른 불씨
  gwigok: ['ash', 0, '#4a3466', '#7a5aa0'],
  bulgae: ['ash'],
  hwama: ['ash', 0, '#a8481c', '#d8842c', 13], // v23.6 새 그림이 커서 그을음도 넓게
  hyeongcheon: ['axe'],
  samdugumi: ['side', TRB_INK],
  bi: ['side', TRB], // 같은 몸틀이어도 이쪽을 보고 선 그림
  keunmegi: ['side', TRB_SEA],
  yeongeo: ['side', TRB_SEA],
  gumiho: ['foxrobe', TRB],
  imugi: ['flat', TRB_GOO],
  eoduk: ['ink', TRB_INK],
  bulgasari: ['iron'],
  jiha: ['armor', TRB],
  geuseunde: ['screen', TRB_INK],
  jegang: ['sack'],
  chokeum: ['sleep'],
  go: ['sleep']
};
const lvOf = id => LV_ID[id] || (EN[id] && LV_T[EN[id].t]) || null;
/* 이 요괴가 흘리는 피의 색. 귀신·불·신·아이는 null */
const blOf = e => (lvOf(e.kind) || [])[1] || null;

/* ---------- 물건 ---------- (g 그림판, x·y 가운데, big 보스가 남기는 큰 것, c·c2 색) */
const LV_MASK_SHADE = '#14100e',
  LV_PAPER = '#63552e',
  LV_SEAL = '#8a2c24';
/* 부적 한 장. flat이면 옆으로 누움 */
function lvPaper(g, x, y, flat) {
  const [w, h] = flat ? [10, 5] : [5, 10];
  g.r(x, y, w, h, LV_PAPER).r(x, y, flat ? w : 1, flat ? 1 : h, '#75663e');
  if (flat)
    g.l(x + 2, y + 2, x + 7, y + 2, LV_SEAL)
      .d(x + 3, y + 3, LV_SEAL)
      .d(x + 5, y + 1, LV_SEAL)
      .d(x + 8, y + 3, LV_SEAL);
  else
    g.l(x + 2, y + 1, x + 2, y + 8, LV_SEAL)
      .l(x + 1, y + 3, x + 3, y + 3, LV_SEAL)
      .d(x + 1, y + 6, LV_SEAL)
      .d(x + 3, y + 7, LV_SEAL);
}
/* 빈 옷 세 가지: 소매가 벌어진 저고리(c)와 자락(s) */
const LV_SHROUD = [
  [
    '....cc...........',
    '..ccCCc..sss.....',
    '.cCDDCCcsSSSss...',
    'cCD..CCCSSTSSSs..',
    '.D...cCCTSSTTSSs.',
    '....cCCDTSSSTSST.',
    '...cCD.D.TTTTTT..',
    '...DD............'
  ],
  [
    '..........ss.....',
    '.cc..cc..sSSss...',
    'cCCccCCcsSSTSSs..',
    '.DCCCCDCSSSTTSSs.',
    '..DCCCDCTSSSSTST.',
    '...cCCCDTTSSTTT..',
    '..cCDDD...TTT....',
    '..DD.............'
  ],
  [
    '...ccc...........',
    '..cCCCc....ss....',
    '.cCDCCCcsssSSs...',
    '.DD.cCCCSSSTSSss.',
    '....cCDCSTTSSSTSs',
    '..ccCCD.TSSTTTTT.',
    '.cCDD....TT......',
    '..D..............'
  ]
];
const LV_THING = {
  /* 몽당빗자루. 큰 것은 대장 도깨비의 엽전 더미 위에 */
  broom(g, x, y, big) {
    const k = big ? 1.7 : 1;
    if (big) {
      for (let i = 0; i < 26; i++)
        g.d(x - 24 + hash(i, 3) * 48, y - 4 + hash(i, 5) * 16, i % 3 ? '#a8863c' : '#7a5e28');
      g.l(x + 4, y + 8, x + 26, y - 6, '#4e3626', 5).l(x + 5, y + 7, x + 25, y - 6, '#6a4c34', 2);
      for (let i = 0; i < 6; i++) g.d(x + 14 + (i % 3) * 4, y - 3 + ((i * 5) % 7), '#8e929c');
    }
    g.l(x - 9 * k, y - 4 * k, x + k, y + 0.5 * k, '#6a4c30', big ? 3 : 2);
    for (let i = 0; i < 6 * k; i++)
      g.l(
        x + k,
        y - k + i * 0.7,
        x + (8 + hash(i, 3) * 3) * k,
        y - 3 * k + i * 1.5,
        i % 2 ? '#8a7446' : '#6e5a34',
        big ? 2 : 1
      );
    g.r(x + k, y - 1.5 * k, 1, 4 * k, '#7a2a24');
  },
  /* 두두리의 절굿공이 */
  pestle(g, x, y) {
    g.l(x - 9, y + 2, x + 9, y - 3, '#6a4c34', 2)
      .e(x - 9, y + 2.5, 2.6, 2.2, '#7a5a40')
      .e(x + 9, y - 2.5, 2.6, 2.2, '#7a5a40');
  },
  /* 야광귀가 구멍을 세던 체와 훔친 짚신 */
  sieve(g, x, y) {
    g.e(x - 6, y, 9, 6, '#6e5a34')
      .e(x - 6, y, 7.4, 4.6, '#241e14')
      .net(x - 13, y - 4, 14, 9, '#a08c5c');
    g.shoe(x + 6, y - 2)
      .shoe(x + 9, y + 3, '#7c683e', true)
      .shoe(x + 14, y - 4, '#6a4a5a');
  },
  /* 달걀귀의 깨진 껍데기 */
  shell(g, x, y) {
    g.blot(x, y + 2, 7, 3, '#4a4636', 3, '#5c573f')
      .e(x - 3, y, 4, 3.4, '#aaa28e')
      .e(x - 2, y + 1, 2.6, 1.8, '#4a4636');
    g.p(
      [
        [x + 2, y - 3],
        [x + 7, y - 1],
        [x + 8, y + 3],
        [x + 4, y + 2]
      ],
      '#988f7a'
    );
    g.d(x + 9, y + 4, '#aaa28e')
      .d(x - 8, y + 3, '#aaa28e')
      .d(x + 1, y + 5, '#988f7a');
  },
  /* 염매: 저주에 쓰인 짚 인형 */
  jeung(g, x, y) {
    const c = '#6c5b37',
      d = '#493c24';
    g.e(x - 7, y, 2.6, 2.6, c).r(x - 5, y - 2, 9, 5, c);
    g.l(x - 3, y - 2, x - 1, y - 7, c, 2)
      .l(x - 2, y + 2, x + 1, y + 7, c, 2)
      .l(x + 4, y - 1, x + 10, y - 4, c, 2)
      .l(x + 4, y + 2, x + 10, y + 5, c, 2);
    for (const k of [-5, -1, 3]) g.r(x + k, y - 2, 1, 5, d);
    g.r(x - 1, y - 1, 5, 3, '#877a52').l(x, y, x + 3, y, '#7a2a24');
  },
  /* 갈라진 탈과 넝마 */
  mask(g, x, y, big, c = '#7a4a34') {
    const k = big ? 1.7 : 1,
      X = x - (big ? 6 : 3),
      Y = y - (big ? 3 : 1);
    g.cloth(x - (big ? 22 : 12), y - (big ? 2 : 1), big ? 40 : 21, big ? 16 : 8, big ? '#5a4a3e' : '#5c5046', 3);
    g.e(X, Y, 4 * k, 5 * k, c)
      .e(X - 1.6 * k, Y - 1, 1, 1, LV_MASK_SHADE)
      .e(X + 1.8 * k, Y - 1, 1, 1, LV_MASK_SHADE);
    g.r(X - 1.6 * k, Y + 2 * k, 3.4 * k, 1, LV_MASK_SHADE).r(X - 2.4 * k, Y - 3 * k, 5 * k, 1, trLt(c, 0.2));
    g.l(X, y - (big ? 11 : 6), x + (big ? 5 : 3), y + (big ? 6 : 5), '#1a1210');
  },
  /* 죽통 나그네의 대나무 통 */
  tube(g, x, y, big) {
    const c = '#6a7a4c';
    g.l(x - 12, y + 3, x + 8, y - 4, c, big ? 5 : 3)
      .l(x - 12, y + 3, x + 8, y - 4, trLt(c, 0.2))
      .r(x - 4, y - 1, 1, big ? 5 : 3, trDk(c, 0.4));
    g.e(x + 10, y - 3, 2, 2.4, '#14160e').l(x + 2, y + 5, x + 12, y + 3, c, 2);
  },
  /* 부적 조각 */
  talis(g, x, y, big) {
    if (!big) {
      lvPaper(g, x - 9, y - 6);
      lvPaper(g, x - 1, y - 1, true);
      g.p(
        [
          [x + 9, y - 6],
          [x + 14, y - 5],
          [x + 12, y],
          [x + 9, y - 2]
        ],
        '#564a29'
      ).l(x + 10, y - 5, x + 12, y - 2, LV_SEAL);
      return;
    }
    for (let i = 0; i < 9; i++) {
      const a = hash(i, 5) * TAU,
        q = Math.sqrt(hash(i, 8)) * 24;
      lvPaper(g, x + Math.cos(a) * q - 3, y + Math.sin(a) * q * 0.5 - 4, i % 2 === 1);
    }
  },
  /* 불가사리: 삼켰던 쇠붙이 더미 */
  iron(g, x, y) {
    const c = ['#6a707c', '#525864', '#7c828e', '#5a4a40'];
    g.blot(x, y + 5, 30, 10, '#1c140f', 4, '#140e0c');
    for (let i = 0; i < 22; i++) {
      const a = hash(i, 4) * TAU,
        q = Math.sqrt(hash(i, 6)) * 20,
        X = x + Math.cos(a) * q,
        Y = y + Math.sin(a) * q * 0.5,
        t = hash(i, 9) * 3;
      g.l(X - 6 * Math.cos(t), Y - 4 * Math.sin(t), X + 6 * Math.cos(t), Y + 4 * Math.sin(t), c[i % 4], i % 3 ? 2 : 1);
    }
    g.e(x - 6, y - 3, 7, 4, '#3a3e48')
      .e(x - 6, y - 4, 5.4, 2.6, '#16161c')
      .wheel(x + 10, y + 3, 6, 0.5, '#5a606c');
    g.d(x + 3, y - 6, '#d88a30')
      .d(x - 12, y + 4, '#b8501c')
      .d(x + 15, y - 2, '#b8501c');
  },
  /* 빈 두루마기나 도포와 갓 */
  robe(g, x, y, big, c = '#1e1c26') {
    const w = big ? 46 : 22,
      h = big ? 20 : 9;
    g.blot(x, y + h * 0.3, w * 0.55, h * 0.5, '#0e0c12', 3);
    g.cloth(x - w / 2, y - h / 2, w, h, c, 5).cloth(x - w * 0.2, y - h * 0.2, w * 0.56, h * 0.62, trLt(c, 0.07), 7);
    g.gat(x - w / 2 - (big ? 4 : 5), y - h / 2 - (big ? 7 : 4));
  },
  /* 빈 저고리와 치마(또는 바지) */
  shroud(g, x, y, big, c = '#6e6a64', s = c) {
    const rows = LV_SHROUD[Math.round(x + s.length + c.charCodeAt(2)) % 3],
      pal = {c: trLt(c, 0.12), C: c, D: trDk(c, 0.45), s: trLt(s, 0.1), S: trDk(s, 0.08), T: trDk(s, 0.45)};
    if (!big) return g.rows(x - 8, y - 4, rows, pal);
    rows.forEach((r, j) => {
      for (let i = 0; i < r.length; i++) if (pal[r[i]]) g.r(x - 17 + i * 2, y - 8 + j * 2, 2, 2, pal[r[i]]);
    });
  },
  /* v23.11 총각의 저고리와 바지. 푸른 배자의 두 자락 */
  suit(g, x, y, big, c, s) {
    g.blot(x - 3, y + 3, 11, 4.4, '#0e0c12', 3)
      .cloth(x - 5, y, 13, 7, s, 7)
      .cloth(x - 14, y - 5, 15, 8, c, 5)
      .r(x - 10, y - 3, 2, 5, '#33486e')
      .r(x - 6, y - 3, 2, 5, '#2a3c5e');
  },
  /* 튄 먹물 */
  ink(g, x, y, big) {
    const r = big ? 30 : 7;
    g.blot(x, y, r, r * 0.42, '#0e0b14', 3, '#08060c').dots(x, y, big ? 30 : 8, r * 1.3, '#0e0b14', 5);
  },
  /* 그을음과 불씨 */
  ash(g, x, y, big, c = '#a8481c', c2 = '#d8842c', r0 = 7) {
    const r = big ? 24 : r0,
      n = big ? 14 : r0 > 7 ? 9 : 5;
    g.blot(x, y, r, r * 0.42, '#100c0e', big ? 8 : 7, '#1a1416').dots(x, y, big ? 24 : 9, r * 1.2, '#1c1618', 3);
    for (let i = 0; i < n; i++) {
      const q = Math.sqrt((i + 0.5) / n) * r * 0.72; // 불씨: 고르게 흩어진 자리
      g.u.d(x + Math.cos(i * 2.4) * q, y + Math.sin(i * 2.4) * q * 0.42, i % 3 ? c : c2);
    }
  },
  /* 인어의 물웅덩이와 비늘 */
  water(g, x, y) {
    g.blot(x, y + 1, 11, 4.4, '#1c323c', 3, '#264450');
    for (const [a, q] of [
      [-5, 0],
      [2, 2],
      [6, -1],
      [-1, -2]
    ])
      g.d(x + a, y + q, '#b8c8c8');
    g.u.l(x - 3, y + 3, x + 2, y + 3, '#4a7480');
  },
  /* 태자귀: 꺼져 가는 등불 하나. 몸도 피도 그리지 않는다 */
  light(g, x, y) {
    g.blot(x, y, 5, 2.4, '#29291b', 2)
      .e(x, y - 2, 2, 2.2, '#6a5a3a')
      .d(x, y - 3, '#a8986a')
      .r(x - 1, y, 3, 1, '#4a3a24');
  },
  /* 새끼 곰: 털 몇 올 */
  tuft(g, x, y) {
    for (let i = 0; i < 7; i++)
      g.u.l(x - 5 + i * 1.6, y + (i % 3), x - 4 + i * 1.6, y - 2 + (i % 2), i % 2 ? '#4a3a2c' : '#3a2c22');
  },
  /* 형천의 도끼와 방패 */
  axe(g, x, y) {
    g.l(x - 14, y + 5, x + 6, y - 4, '#4e3626', 2).p(
      [
        [x + 4, y - 9],
        [x + 13, y - 8],
        [x + 13, y + 1],
        [x + 7, y - 1]
      ],
      '#6e727c'
    );
    g.l(x + 13, y - 8, x + 13, y + 1, '#9a9ea8')
      .e(x + 8, y + 7, 9, 5, '#5a3a28')
      .e(x + 8, y + 6.4, 7, 3.6, '#74503a')
      .e(x + 8, y + 6.4, 2.4, 1.6, '#a8863c');
  },
  /* 제강의 빈 자루 */
  sack(g, x, y) {
    g.cloth(x - 22, y - 8, 44, 18, '#5c4b26', 4).cloth(x - 12, y - 4, 26, 11, '#6a5730', 6);
    g.l(x - 16, y - 2, x - 8, y + 6, '#3e301a').l(x + 14, y - 5, x + 8, y + 5, '#3e301a');
  },
  /* 지하국대적의 빈 갑옷과 철퇴 */
  armor(g, x, y) {
    g.blot(x, y + 4, 28, 9, '#3a3630', 4, '#4a463e').dots(x, y + 3, 40, 30, '#5a564c', 6);
    g.p(
      [
        [x - 16, y - 6],
        [x + 4, y - 9],
        [x + 12, y + 1],
        [x + 6, y + 9],
        [x - 14, y + 7]
      ],
      '#4a3a30'
    );
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 6; i++) g.r(x - 13 + i * 4 + (j % 2) * 2, y - 5 + j * 3, 3, 2, i % 2 ? '#6a5a44' : '#584a38');
    g.l(x + 8, y - 4, x + 24, y + 6, '#4e3626', 3).e(x + 26, y + 7, 5, 4.6, '#4e525c');
    g.d(x + 21, y + 4, '#7a7e88')
      .d(x + 31, y + 10, '#7a7e88')
      .d(x + 26, y + 1, '#7a7e88');
  },
  /* 그슨대의 부서진 병풍 */
  screen(g, x, y) {
    LV_THING.ink(g, x, y + 4, true);
    for (let k = 0; k < 4; k++) {
      const X = x - 22 + k * 11,
        Y = y - 8 + (k % 2) * 3;
      g.r(X, Y, 10, 17, '#5a4028').r(X + 1, Y + 1, 8, 15, '#22304a');
      g.p(
        [
          [X + 1, Y + 13],
          [X + 5, Y + 6],
          [X + 9, Y + 13]
        ],
        '#2e4a5e'
      ).r(X + 1, Y + 13, 8, 3, '#3a4a3a');
    }
    g.e(x - 16, y - 3, 1.6, 1.6, '#a8a898')
      .e(x + 16, y - 1, 1.8, 1.8, '#7a2a24')
      .l(x - 6, y - 9, x + 4, y + 12, '#0a0810', 2);
  },
  /* 구미호의 빈 옷과 꼬리, 깨진 여우 구슬 */
  foxrobe(g, x, y) {
    g.blot(x, y + 4, 26, 9, '#3a0c12', 3, '#2c080c')
      .cloth(x - 24, y - 7, 44, 17, '#6f6a60', 5)
      .cloth(x - 8, y - 9, 22, 12, '#5c242c', 7);
    for (let i = 0; i < 5; i++) {
      const a = -0.5 + i * 0.32;
      g.l(x + 10, y + 2, x + 10 + Math.cos(a) * 17, y + 2 + Math.sin(a) * 13, '#8d8676', 3).r(
        x + 10 + Math.cos(a) * 18,
        y + 2 + Math.sin(a) * 14,
        2,
        2,
        '#8a4a34'
      );
    }
    g.e(x - 18, y + 9, 2.6, 2.4, '#4a86a0')
      .d(x - 19, y + 8, '#b8d8e0')
      .d(x - 13, y + 11, '#4a86a0')
      .d(x - 22, y + 12, '#6aa0b4');
  }
};
/* 요괴 하나에만 덧붙이는 것 */
const LV_PLUS = {
  jigwi: (g, x, y) => g.o.o(x + 6, y + 2, 3, 2, '#c8a040'), // 여왕의 팔찌
  /* v23.11 머리에 쓰던 시루: 엎어진 채 금이 갔고, 떨어져 나온 조각과 꽂혀 있던 가락이 옆에 있다 */
  changgwi: (g, x, y) => {
    g.r(x + 7, y - 2, 6, 5, '#7a5236')
      .r(x + 7, y - 2, 6, 1, '#a87a52')
      .r(x + 6, y + 3, 8, 1, '#a87a52')
      .d(x + 8, y, '#2a1a12')
      .d(x + 11, y, '#2a1a12')
      .r(x + 4, y + 5, 3, 2, '#6a4630')
      .l(x + 9, y + 6, x + 14, y + 5, '#9aa0ac');
    g.v.l(x + 10, y - 2, x + 9, y + 2, '#1c120c');
  },
  /* v23.11 땋은 머리 한 가닥과 검은 댕기 */
  mongdal: (g, x, y) => {
    for (let i = 0; i < 8; i++) g.r(x + 3 + i, y - 7 + Math.round(i * 0.8), 2, 2, i % 2 ? '#4c4468' : '#2e2842');
    g.r(x + 11, y - 1, 3, 4, '#241e36')
      .d(x + 11, y + 3, '#241e36')
      .d(x + 13, y + 3, '#241e36')
      .d(x + 12, y, '#6a60a0');
  },
  geolgwi: (g, x, y) => g.bowl(x + 5, y + 2),
  gaekgwi: (g, x, y) => g.shoe(x - 13, y + 3).shoe(x - 8, y + 4),
  yeogwi: (g, x, y) =>
    g
      .r(x + 9, y - 5, 5, 9, '#5a3e28')
      .r(x + 10, y - 4, 3, 7, '#8a6a48')
      .d(x + 11, y - 6, '#5a3e28')
      .r(x + 7, y + 4, 9, 2, '#4a3020'), // 아무 이름도 없는 위패
  /* 저승사자의 명부 */
  saja: (g, x, y) =>
    g
      .p(
        [
          [x + 13, y + 5],
          [x + 25, y + 3],
          [x + 27, y + 11],
          [x + 15, y + 14]
        ],
        '#7a6e54'
      )
      .p(
        [
          [x + 14, y + 6],
          [x + 19, y + 5],
          [x + 21, y + 12],
          [x + 16, y + 13]
        ],
        '#a0967e'
      )
      .l(x + 16, y + 7, x + 17, y + 11, '#2a2622')
      .l(x + 18, y + 7, x + 19, y + 11, '#2a2622')
      .l(x + 22, y + 5, x + 24, y + 11, '#7a2a24'),
  /* 어둑시니가 삼켰던 집 */
  eoduk: (g, x, y) =>
    g
      .tiles(x - 21, y - 11, 20, 8, '#3a3e48', 3, 0.2)
      .tiles(x + 1, y - 5, 16, 7, '#343842', 5, -0.15)
      .rubble(x - 1, y + 5, 12, 18, ['#3a3e48', '#2a2d36', '#4a2c22'], 4),
  /* 삼두일족응의 깃털 */
  samdu: (g, x, y) => {
    for (let i = 0; i < 18; i++) {
      const X = x + (hash(i, 21) - 0.5) * 62,
        Y = y + (hash(i, 23) - 0.5) * 32;
      g.u.l(X, Y, X + 4, Y + 1.4, i % 2 ? '#4a3a28' : '#352820').d(X + 4, Y + 1, '#66573c');
    }
  }
};
/* 보스가 아니어도 큰 그림판에 그리는 것 */
const LV_BIG = new Set(['iron', 'armor', 'screen', 'sack', 'foxrobe', 'axe']);
/* 물건의 그림판. pool이면 피 웅덩이까지(절약 모드는 땅에 피를 새기지 않는다) */
function lvArt(id, big, pool) {
  const [how, bl, c, c2, r0] = lvOf(id),
    g = new TrG(big ? 78 : 34, big ? 50 : 20),
    x = g.w / 2,
    y = g.h / 2;
  if (pool && bl) lvPool(g, bl, id.length + 2);
  if (LV_THING[how]) LV_THING[how](g, x, y, big, c, c2, r0);
  if (LV_PLUS[id]) LV_PLUS[id](g, x, y);
  return g;
}
const lvPool = (g, bl, sd) =>
  g
    .blot(g.w / 2, g.h / 2 + 1, g.w * 0.38, g.h * 0.3, bl, sd, trDk(bl, 0.33))
    .dots(g.w / 2, g.h / 2, g.w > 40 ? 22 : 9, g.w * 0.43, bl, sd);

/* ---------- 누운 몸 ---------- */
/* 살아 있을 때의 그림. 모습을 바꾸는 보스는 지금 모습, 길달은 여우로 돌아온 모습(푸른 불은 꺼짐), 곰나루 암곰은 등에 새끼가 없는 모습 */
const LV_FRAME = {gildal: 3, gomnaru: 2};
function lvSrc(e) {
  if (e.boss && bigBoss(e.kind)) return bossPic(e.kind, e.pn || 0, 0);
  if (newElite(e.kind)) return elitePic(e.spr2 || e.kind, LV_FRAME[e.kind] || 0); // 다시 일어섰던 삼두구미는 머리 둘
  const L = ESPR2[e.spr2 || e.kind];
  return L ? L[0] : ESPR[e.spr] || ESPR[e.kind];
}
/* 살아 있는 그림을 어둡게 하고 눕힌다. 눕히는 법은 lvOf의 첫 칸 */
function lvBody(e, pool) {
  const [how, bl] = lvOf(e.kind),
    n = lvSrc(e).n,
    w = n.width,
    h = n.height,
    big = Math.max(w, h) > 26,
    m = Math.max(w, h),
    sd = e.kind.length + w,
    g = new TrG(m + (big ? 26 : 16), Math.round(m * 0.74) + (big ? 16 : 10)),
    cx = Math.round(g.w / 2),
    cy = Math.round(g.h / 2 + 1);
  if (pool && bl && !e.burn) lvPool(g, bl, sd);
  if (EN[e.kind].t === 'bird' && !e.burn)
    for (let i = 0; i < 6; i++)
      g.u.d(
        cx + (hash(i, 11) - 0.5) * g.w * 0.9,
        cy + (hash(i, 13) - 0.5) * g.h * 0.8,
        trDk(EN[e.kind].A || '#5a5a5a', 0.3)
      ); // 빠진 깃털
  const dark = vfxCanvas(w, h, x => {
    x.drawImage(n, 0, 0);
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = e.burn
      ? 'rgba(10,8,10,0.85)'
      : how === 'sleep'
        ? 'rgba(12,14,30,0.55)'
        : `rgba(14,8,16,${big ? 0.62 : 0.54})`;
    x.fillRect(0, 0, w, h);
    if (e.burn)
      for (let i = 0; i < w; i += 2) {
        x.fillStyle = i % 3 ? '#3a3236' : '#6a2c18'; // 재와 남은 불
        x.fillRect(i, Math.floor(hash(i, w) * h), 1, 1);
      }
  });
  const body = vfxCanvas(g.w, g.h, x => {
    x.imageSmoothingEnabled = false;
    x.translate(cx, cy);
    if (how === 'side' || how === 'sleep') {
      x.scale(1, 0.62);
      x.rotate(-Math.PI / 2);
      x.drawImage(dark, -Math.round(w / 2), -Math.round(h / 2));
    } else if (how !== 'sprawl') x.drawImage(dark, -Math.round(w / 2), -Math.round(h * 0.3), w, Math.round(h * 0.6));
    else {
      // 주저앉은 네발짐승: 아래쪽 줄일수록 다리가 좌우로 벌어진다
      const H2 = Math.round(h * 0.62),
        hw = Math.round(w / 2);
      for (let j = 0; j < H2; j++) {
        const sy = Math.min(h - 1, Math.round(j / 0.62)),
          k = Math.round(Math.max(0, sy / h - 0.6) * w * 0.42),
          y = j - (H2 >> 1);
        x.drawImage(dark, 0, sy, hw, 1, -hw - k, y, hw, 1);
        x.drawImage(dark, hw, sy, w - hw, 1, k, y, w - hw, 1);
      }
    }
  });
  const tn = tnKind(e);
  if (tn)
    return tnImg(
      g.canvas(0.82),
      body,
      how === 'side' ? h : how === 'flat' ? w : Math.round(w * 1.3),
      tn,
      big,
      bl,
      sd,
      how !== 'side' && newMob(e.kind) // v23.11 졸개는 오른쪽을 본다
    ); // 「진하게」
  const plus = LV_PLUS[e.kind] && new TrG(g.w, g.h);
  if (plus) LV_PLUS[e.kind](plus, cx, cy);
  return vfxCanvas(g.w, g.h, x => {
    x.drawImage(g.canvas(0.82), 0, 0);
    x.drawImage(body, 0, 0);
    if (plus) x.drawImage(plus.canvas(0.82), 0, 0);
  });
}

/* ---------- 그림 한 장(처음 쓸 때 만들어 둔다) ---------- q는 G.fallen의 하나.
   절약 모드는 땅에 피를 새기지 않으므로 몸이나 물건 밑의 웅덩이까지 그림에 넣는다 */
const LV_IMG = new Map();
/* 보스의 누운 그림은 커서, 체력이 줄면 미리 만들어 둔다(쓰러지는 순간 멈칫하지 않게) */
let lvWarmed = '';
function lvWarm() {
  const B = G.boss || G.mid,
    L = B && B.hp < B.maxHp * 0.3 && lvOf(B.kind);
  if (!L || L[0] === 'none') return;
  const k = B.kind + (B.pn || 0) + LOW + trMax();
  if (k === lvWarmed) return;
  lvWarmed = k;
  for (const flip of [false, true]) lvImg({e: lvRec(B), flip});
}
/* 쓰러진 요괴에서 그림을 그릴 때 읽는 것만 적어 둔다 */
const lvRec = (e, burn) => ({
  kind: e.kind,
  spr: e.spr,
  spr2: e.spr2,
  boss: !!e.boss,
  big: e.big,
  pn: e.pn || 0,
  sc: e.sc || 1,
  burn: !!burn
});
function lvImg(q) {
  const st = (LOW ? 1 : 0) + (refineOn() ? 2 : 0) + (trMax() ? 4 : 0);
  if (q.im && q.st === st) return q.im; // 이름표를 장면마다 다시 짓지 않는다
  const e = q.e,
    key = [e.kind, e.spr2 || e.spr, e.pn, e.boss, e.burn, tnKind(e), st & 3].join(':');
  let c = LV_IMG.get(key);
  if (!c) {
    const how = lvOf(e.kind)[0];
    c = LV_BODY.has(how)
      ? lvBody(e, LOW)
      : lvArt(e.kind, e.boss || LV_BIG.has(how), LOW && !e.burn).canvas(e.burn ? 0.4 : 0.8);
    LV_IMG.set(key, c);
  }
  if (q.flip) {
    const f = key + ':<';
    if (!LV_IMG.has(f)) LV_IMG.set(f, flipCanvas(c));
    c = LV_IMG.get(f);
  }
  q.st = st;
  return (q.im = c);
}
/* 산 요괴와 같은 배율. 새로 그린 큰 보스와 보스가 남긴 물건은 이미 커서 1배 */
function lvScale(e) {
  const body = LV_BODY.has(lvOf(e.kind)[0]);
  if (e.boss && (!body || bigBoss(e.kind))) return 1;
  return (body ? e.sc : 1) * entK(e);
}

/* ---------- 쓰러지는 순간과 그리기 ---------- */
/* kill과 bossDown이 부른다. swept면 막 보스와 함께 스러진 무리(숯이 되지 않음) */
function trFall(e, swept) {
  const L = e && !e.prop && !e.clone && lvOf(e.kind);
  if (!L || L[0] === 'none' || !trGore()) return;
  const D = G.fallen,
    burn = !LOW && !swept && !!blOf(e) && (TR_HOT > 0 || blBurns(HSRC || CUR_SRC));
  for (let i = D.length - 1; i >= 0; i--)
    if (!D[i].stay && Math.abs(D[i].x - e.x) < TR_GAP && Math.abs(D[i].y - e.y) < TR_GAP) D.splice(i, 1);
  D.push({
    x: e.x,
    y: e.y,
    t: G.time,
    stay: !!(e.boss || e.elite), // 무리에 밀려나지 않고 제때까지 남는다
    life: e.boss ? Infinity : LOW ? TR_LIFE_LOW : e.elite ? TR_LIFE_EL : TR_LIFE,
    flip: e.boss && bigBoss(e.kind) ? G.P.x < e.x : mobLook(e) || e.clone ? mobFlip(e) : e.left ? e.vx > 0 : e.vx < 0, // 살아 있을 때 보던 쪽
    e: lvRec(e, burn)
  });
  while (D.length > (LOW ? TR_CAP_LOW : TR_CAP)) {
    // 오래된 것부터: 보통 요괴 → 엘리트. 보스는 끝까지 남긴다
    let i = D.findIndex(q => !q.stay);
    if (i < 0) i = D.findIndex(q => !q.e.boss);
    D.splice(Math.max(0, i), 1);
  }
  blKill(e, burn);
}
/* 땅 바로 위, 풀과 장판 아래. vfxGround가 부른다 */
function drawFallen(cx, cy) {
  const D = G.fallen,
    t = G.time;
  for (let i = D.length - 1; i >= 0; i--) if (t - D[i].t > D[i].life) D.splice(i, 1);
  blTick();
  if (!trGore()) return;
  lvWarm();
  if (!LOW) blDraw(cx, cy); // 젖은 피는 몸 아래
  const room = (LOW ? TR_CAP_LOW : TR_CAP) - D.length;
  let n = 0; // 밀려날 차례
  for (const q of D) {
    if (q.fe && q.fe.on) continue; // v23.18 갈라지는 몸이 사라진 뒤에
    const fade = q.stay ? 1 : Math.min(1, (++n + room) / TR_DIM),
      im = lvImg(q),
      k = lvScale(q.e),
      w = im.width * k,
      h = im.height * k,
      x = R(q.x - w / 2 - cx),
      y = R(q.y - h / 2 - 1 - cy);
    if (x > W || y > H || x + w < 0 || y + h < 0) continue;
    b.globalAlpha = Math.min(fade, (q.life - (t - q.t)) / 4); // 마지막 4초 동안 옅어진다
    b.drawImage(im, x, y, w, h);
  }
  b.globalAlpha = 1;
  blEmbers(cx, cy);
  scLive(cx, cy); // v23.8 새와 짐승, 파리
}
