/* ======================= v23.8 막마다의 장면 — 놓는 법과 살아 있는 것 =======================
   보이기만 한다. 규칙은 읽기만 하고 게임 난수를 쓰지 않는다. 설계 docs/superpowers/specs/2026-12-25-battle-traces-design.md §5.2
   - 장면은 땅 조각(vfxChunk)을 구울 때 한 번 새긴다(scBake). 그래서 매 장면 드는 시간이 없다. 절약 모드는 땅 조각을 쓰지 않으므로 장면도 없다
   - 자리는 막 번호와 눈금으로만 정해진다(scAt). 되돌아가면 그 자리에 그대로 있다
   - 길을 막는 물건의 절반 남짓은 그 막의 무너진 토막으로 그림만 바뀐다(drawObstacles가 scRuinAt에 물어봄). 막는 자리와 크기(obstAt)는 그대로다
   - 새와 뜯는 짐승, 파리는 drawFallen의 끝에서 scLive가 그린다. 때릴 수도 부딪힐 수도 없다
   - 그림은 처음 쓸 때 만들되 한 프레임에 한 장까지(scReady · scWarm). 아직 만들지 않은 그림이 걸린 땅 조각은 다음 프레임에 굽는다 */
const SC_CELL = 190, // 눈금
  SC_RATE = 0.765, // 장면을 두려는 눈금의 몫. 물건에 막혀 못 놓는 자리를 빼고 열에 일곱
  SC_TRY = 16, // 물건을 피해 자리를 옮겨 보는 횟수(큰 장면은 놓일 빈자리가 드물다)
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
  const k = gx + gy * 2, // 가로 둘 × 세로 셋 칸에 여섯 장면이 한 번씩만 온다. 같은 장면은 세 칸 위아래에
    s = L[((k % 6) + 6) % 6];
  for (let t = 0; t < SC_TRY; t++) {
    const x = gx * SC_CELL + 2 + Math.round(hash(X + 2 + t * 31, Y) * (SC_CELL - 4 - s.w)),
      y = gy * SC_CELL + 2 + Math.round(hash(X, Y + 2 + t * 17) * (SC_CELL - 4 - s.h));
    if (scFree(si, x, y, s))
      return {
        s,
        x,
        y,
        flip: ((gy + (hash(X + 7, 5) < 0.5 ? 1 : 0)) & 1) === 1, // 세 칸 떨어진 같은 장면은 거울처럼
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
/* 피가 닿으면 안 되는 자리(가사를 덮은 스님과 쓰러진 석탑, 장면 표의 clean)에 이 네모가 걸치는가. 걸치는 피는 그리지도 새기지도 않는다(blStamp · blDraw) */
const SC_CLEAN = SC_SCENE.map(L => L.some(s => s.clean));
function scClean(x, y, w, h) {
  const si = vfxSi();
  if (!SC_CLEAN[si]) return false;
  for (let gy = Math.floor(y / SC_CELL); gy <= Math.floor((y + h - 1) / SC_CELL); gy++)
    for (let gx = Math.floor(x / SC_CELL); gx <= Math.floor((x + w - 1) / SC_CELL); gx++) {
      const q = scAt(si, gx, gy),
        c = q && q.s.clean;
      if (!c) continue;
      const X = q.x + (q.flip ? q.s.w - c[0] - c[2] : c[0]),
        Y = q.y + c[1];
      if (x < X + c[2] && x + w > X && y < Y + c[3] && y + h > Y) return true;
    }
  return false;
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
    c = g.canvas(s.dim);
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

/* 장면이 있는 자리인가. 풀(vfxGrass)이 묻는다: 지붕이나 옹기 위에서 풀이 돋지 않게. 맨 아래 몇 칸은 앞에서 돋는 풀이라 둔다 */
function scOver(si, x, y) {
  const q = scAt(si, Math.floor(x / SC_CELL), Math.floor(y / SC_CELL));
  return !!q && x > q.x && x < q.x + q.s.w && y > q.y + 1 && y < q.y + q.s.h - 3;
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
  if (SC_RIMG.size > 240) SC_RIMG.clear();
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
  b.drawImage(
    scRuinImg(s, hash(tx, ty + 7) < 0.5, scHandAt(s, tx, ty), s.pure ? null : blSplat(tx + ':' + ty)),
    x,
    y - s.h + 5
  );
}

/* ---------- 살아 있는 것 ---------- */
const SC_FLEE = 46, // 새가 날아오르는 거리
  SC_FLY_T = 1.7, // 날아가 사라지기까지(초)
  SC_UP = 120, // 뜯던 짐승이 고개를 드는 거리
  SC_AWAY = 84, // 달아나는 거리
  SC_RUN_T = 2.2, // 달아나 사라지기까지(초)
  SC_FLIES = 8, // 파리가 꾀는 몸의 수
  SC_ROT = 4; // 파리가 꾀기까지(초)
/* 새. sit 앉음 · peck 쪼음 · f0~f2 날갯짓. 왼쪽을 보고 앉고 오른쪽으로 난다 */
const SC_BIRD = {
    sit: ['..kk.......', '.kwkk......', 'ykkkkk.....', '..kkkKKkk..', '..kkKKKkkkk', '...kkkkk.kk', '....y.y....'],
    peck: ['...........', '....kkk....', '..kkkKKkk..', '.kkkkKKkkkk', 'kwkkkkkk.kk', 'yk..y.y....', '....y.y....'],
    f0: ['kk.......kk', 'kKk.....kKk', '.kKk...kKk.', '..kkkkkkk..', '...kkkkkky.'],
    f1: ['...........', 'kkkk...kkkk', 'kKKkkkkkKKk', '..kkkkkkky.', '...........'],
    f2: ['...........', '...kkkkkky.', '..kkkkkkk..', '.kKk...kKk.', 'kk.......kk']
  },
  SC_CROW = {k: '#1a1822', K: '#34344a', y: '#5e564c', w: '#6a6678'},
  SC_GULL = {k: '#83847f', K: '#565860', y: '#84703e', w: '#2a2a2e'};
/* 뜯는 짐승. eat·up은 왼쪽을, run은 오른쪽을 본다. mz = eat에서 주둥이가 닿는 칸.
   산 요괴로 헷갈리지 않게 더 어둡게 그린다(평균 밝기 75 이하, 눈빛 E만 밝다) */
const SC_CUR = {
  eat0: [
    '..............tt......',
    '......CCCCCC.tt.......',
    '....CCLLLLCCCCC.......',
    '...CCCCCCCCCCCCC......',
    '.KCCCCCCCCCCCCCCC.....',
    'CCECCDDDDDDDDCCCC.....',
    'CCCCC.CC.....DCCD.....',
    'RCC...CD.....DC.CD....',
    'R.....CC......C..C....',
    '......CC......CC.CC...'
  ],
  eat1: [
    '.............tt.......',
    '......CCCCCC.tt.......',
    '....CCLLLLCCCCC.......',
    '..KCCCCCCCCCCCCC......',
    '.CCCCCCCCCCCCCCCC.....',
    'CECCCDDDDDDDDCCCC.....',
    'CCCC..CC.....DCCD.....',
    '.RR...CD.....DC.CD....',
    'R.....CC......C..C....',
    '......CC......CC.CC...'
  ],
  up: [
    '.KK...................',
    'CCCK............tt....',
    'CECCC...CCCCCC..t.....',
    'RCCCCCCCLLLLCCCC......',
    '.RCCCCCCCCCCCCCCC.....',
    '...CCCCCCCCCCCCCC.....',
    '....CDDDDDDDDCCCC.....',
    '....CC.......DCCD.....',
    '....CD.......DC.CD....',
    '....CC........C..C....',
    '....CC........CC.CC...'
  ],
  run0: [
    '....................KK..',
    'tt................CCCEC.',
    '.tt..CCCCCCCCC..CCCCCCCR',
    '...CCCLLLLLLCCCCCCCC....',
    '..CCCCCCCCCCCCCCCC......',
    '.CCDCCCCCCCCCCDCC.......',
    'CC..DDDDDDDD...DCC......',
    'C...D...........DCC.....',
    '....D.............C.....'
  ],
  run1: [
    '....................KK..',
    '..................CCCEC.',
    'ttt..CCCCCCCCC..CCCCCCCR',
    '...CCCLLLLLLCCCCCCCC....',
    '...CCCCCCCCCCCCCCC......',
    '....CCCCCCCCCCCCC.......',
    '....CCDDDDDDCCD.........',
    '.....CC.D..DCD..........',
    '......C.D..CC...........'
  ],
  mz: [0, 7]
};
const SC_BEAST = {
  dog: {
    ...SC_CUR,
    pal: {C: '#6a5238', D: '#3e3022', L: '#7a6246', K: '#241a14', t: '#5a452e', R: SC_WET, E: '#d8c078'}
  },
  wolf: {
    ...SC_CUR,
    pal: {C: '#5e4030', D: '#38261e', L: '#70503c', K: '#1e1614', t: '#4a3226', R: SC_WET, E: '#d8b84a'}
  },
  snow: {
    ...SC_CUR,
    pal: {C: '#5a5c64', D: '#363a44', L: '#70747c', K: '#1c1e24', t: '#484c56', R: SC_WET, E: '#d8b84a'}
  },
  boar: {
    pal: {
      P: '#4a3c34',
      D: '#2a221e',
      L: '#5c4c40',
      N: '#6e5248',
      K: '#16110f',
      W: '#b0a68e',
      t: '#3c3029',
      R: SC_WET,
      E: '#c89a5a'
    },
    eat0: [
      '.......KKKKKK.......',
      '.....KKPPPPPPPP.....',
      '...KPPPLLLPPPPPPP.t.',
      '..PPPPPPPPPPPPPPPPt.',
      '.PPPPPPPPPPPPPPPPP..',
      'PEPPPPPPPPPPPPPPPP..',
      'NPPWDDPPPPPPPPDPPP..',
      'NNW..PPDDDDDPPD.PP..',
      'R....PD.....PD..PD..',
      '.....KK.....KK..KK..'
    ],
    eat1: [
      '.......KKKKKK.......',
      '.....KKPPPPPPPP..t..',
      '...KPPPLLLPPPPPPPt..',
      '.PPPPPPPPPPPPPPPPP..',
      'PPPPPPPPPPPPPPPPPP..',
      'EPPPPPPPPPPPPPPPPP..',
      'PPWDDDPPPPPPPPDPPP..',
      'NNW..PPDDDDDPPD.PP..',
      '.R...PD.....PD..PD..',
      '.....KK.....KK..KK..'
    ],
    up: [
      '.KK....KKKKKK.......',
      'PPPPKKKPPPPPPPP..t..',
      'PEPPPPPLLLPPPPPPPt..',
      'PPPPPPPPPPPPPPPPPP..',
      'NPPWPPPPPPPPPPPPPP..',
      'NNW.DPPPPPPPPPPPPP..',
      '.R..DDPPPPPPPPDPPP..',
      '.....PPDDDDDPPD.PP..',
      '.....PD.....PD..PD..',
      '.....KK.....KK..KK..'
    ],
    run0: [
      '.......KKKKKK...KK..',
      't....PPPPPPPPKKPPPP.',
      '.tPPPPPPPLLLPPPPPEPP',
      '..PPPPPPPPPPPPPPPPPN',
      '..PPPPPPPPPPPPPPWPNN',
      '..PPPPPPPPPPPPPD.W.R',
      '.PPD.DDDDD..PPD.....',
      'PP...........DPP....',
      'KK.............KK...'
    ],
    run1: [
      '.......KKKKKK...KK..',
      '.....PPPPPPPPKKPPPP.',
      'ttPPPPPPPLLLPPPPPEPP',
      '..PPPPPPPPPPPPPPPPPN',
      '..PPPPPPPPPPPPPPWPNN',
      '...PPPPPPPPPPPPD.W.R',
      '....PPDDDDDPPD......',
      '.....PPD.DPP........',
      '......KK.KK.........'
    ],
    mz: [0, 7]
  },
  rat: {
    pal: {r: '#50443e', D: '#30282a', L: '#605250', K: '#141012', t: '#6a4e48', R: SC_WET, E: '#c8a05a'},
    eat0: ['...K.rrr...', '.rrrrLLrr..', 'rErrrrrrrr.', 'RrrDDDDrrtt', '..r.r..r..t'],
    eat1: ['...K.rrr...', '.rrrrLLrr..', '.rErrrrrrrt', 'R.rDDDDrrt.', '..r.r..r...'],
    up: ['.KK........', 'rrrr.rrr...', 'rErrrLLrr..', 'Rrrrrrrrrrt', '..rDDDDrrt.', '..r.r..r...'],
    run0: ['...rrr.K...', '..rrLLrrrr.', '.rrrrrrrrEr', 'ttrrDDDDrrR', 't..r..r..r.'],
    run1: ['...rrr.K...', '..rrLLrrrr.', 'trrrrrrrrEr', '.trrDDDDrrR', '....rr.rr..'],
    mz: [0, 3]
  },
  /* 무덤을 파는 여우: eat는 앞발로 흙을 긁는 모습 */
  fox: {
    pal: {C: '#6e4428', D: '#43291c', L: '#845636', F: '#7a4e2e', W: '#8e8674', K: '#1c1416', E: '#d8b84a'},
    eat0: [
      '................FFFF....',
      '......CCCCCC..FFFFFFW...',
      '....CCLLLLCCCFFFFFFWW...',
      '...CCCCCCCCCCCFFFF.W....',
      '.KCCCCCCCCCCCCC.........',
      'CCECCDDDDDDDCCCC........',
      'CCWWC.CC....DCCD........',
      'KWW...CK....DC.CK.......',
      '......CK.....K..K.......'
    ],
    eat1: [
      '...............FFFF.....',
      '......CCCCCC..FFFFFFW...',
      '....CCLLLLCCCFFFFFWWW...',
      '..KCCCCCCCCCCCFFFF......',
      '.CCCCCCCCCCCCCC.........',
      'CECCCDDDDDDDCCCC........',
      'CWWWCC......DCCD........',
      'K.WWKC......DC.CK.......',
      '...KK........K..K.......'
    ],
    up: [
      '.K.K....................',
      'CCCC..............FF....',
      'CECCC...CCCCCC..FFFFF...',
      'KWCCCCCCLLLLCCCFFFFFW...',
      '.WWCCCCCCCCCCCCFFFFWW...',
      '...CCCCCCCCCCCCC.FF.....',
      '....CDDDDDDDDCCC........',
      '....CK.......DCCD.......',
      '....CK.......DC.CK......',
      '....K.........K..K......'
    ],
    run0: [
      '...................K.K..',
      '.FFFF..............CCCC.',
      'FFFFFFF.CCCCCCCC..CCCEC.',
      'WFFFFFFCLLLLLLCCCCCCCCCK',
      '.WW...CCCCCCCCCCCCCCWW..',
      '.....CCDCCCCCCCCCDCC....',
      '....CK..DDDDDDD...DCK...',
      '...KK..............DK...'
    ],
    run1: [
      '...................K.K..',
      '...FF..............CCCC.',
      '.FFFFFF.CCCCCCCC..CCCEC.',
      'FFFFFFFCLLLLLLCCCCCCCCCK',
      'WWWW..CCCCCCCCCCCCCCWW..',
      '......CCCCCCCCCCCCC.....',
      '......CKDDDDDCKD........',
      '.......KK.D.DK..........'
    ],
    mz: [0, 7]
  }
};
const SC_LIMG = new Map();
function scRowsImg(key, rows, pal, flip) {
  let c = SC_LIMG.get(key);
  if (!c) {
    const g = new TrG(Math.max(...rows.map(r => r.length)) + 2, rows.length + 2);
    SC_LIMG.set(key, (c = g.rows(1, 1, rows, pal, flip).canvas(1)));
  }
  return c;
}
const scBirdImg = (f, sea, flip) =>
    scRowsImg((sea ? 'g' : 'c') + f + (flip ? '<' : ''), SC_BIRD[f], sea ? SC_GULL : SC_CROW, flip),
  scBeastImg = (k, pose, flip) => scRowsImg(k + pose + (flip ? '<' : ''), SC_BEAST[k][pose], SC_BEAST[k].pal, flip);
/* 화면에 걸친 눈금의 새와 짐승. 눈금이나 막이 바뀔 때만 다시 찾는다 */
const SC_NEAR = {key: '', si: 0, birds: [], beasts: []};
function scNear(cx, cy) {
  const N = SC_NEAR,
    M = 30,
    si = vfxSi(),
    x0 = Math.floor((cx - M) / SC_CELL),
    x1 = Math.floor((cx + W + M) / SC_CELL),
    y0 = Math.floor((cy - M) / SC_CELL),
    y1 = Math.floor((cy + H + M) / SC_CELL),
    key = [si, x0, x1, y0, y1].join(':');
  if (N.key === key) return N;
  N.key = key;
  N.si = si;
  N.birds = [];
  N.beasts = [];
  for (let gy = y0; gy <= y1; gy++)
    for (let gx = x0; gx <= x1; gx++) {
      const q = scAt(si, gx, gy);
      if (!q) continue;
      const id = si + ':' + gx + ':' + gy,
        at = x => q.x + (q.flip ? q.s.w - x : x);
      q.s.crow.forEach(([x, y], i) =>
        N.birds.push({key: id + ':' + i, x: at(x), y: q.y + y, sea: si === 7, ph: hash(gx + i * 5, gy) * 9})
      );
      if (!q.fed) continue;
      const F = SC_FEED[q.s.id],
        A = SC_BEAST[F.k],
        w = A.eat0[0].length,
        h = A.eat0.length;
      F.at.forEach(([mx, my, r], i) => {
        const flip = !!r !== q.flip; // 오른쪽을 본다
        N.beasts.push({
          id,
          i,
          k: F.k,
          x: at(mx) + (flip ? A.mz[0] - w / 2 : w / 2 - A.mz[0]), // 발밑 가운데
          y: q.y + my + h - A.mz[1],
          flip,
          ph: hash(gx + i * 5, gy + 3) * 9
        });
      });
    }
  return N;
}
/* 땅 위, 요괴 아래. 날아간 새는 G.flown, 달아난 짐승은 G.fled에 적어 그 막에는 돌아오지 않는다 */
function scLive(cx, cy) {
  if (LOW || !trGore()) return;
  const P = G.P,
    T = G.time,
    N = scNear(cx, cy),
    bare = c => !VFXS.chunks.has(N.si + ':' + Math.floor(c.x / VFX_CH) + ':' + Math.floor(c.y / VFX_CH)); // 아직 굽지 않은 땅: 장면보다 먼저 나타나지 않게
  scFlies(cx, cy);
  for (const c of N.beasts) {
    if (bare(c)) continue;
    const d = Math.hypot(P.x - c.x, P.y - c.y);
    if (d < SC_AWAY && !G.fled[c.id]) G.fled[c.id] = {t: T, dx: c.x < P.x ? -1 : 1, dy: c.y < P.y ? -1 : 1};
    const f = G.fled[c.id],
      t = f ? T - f.t - c.i * 0.14 : 0; // 하나씩 뒤따라 달아난다
    if (t > SC_RUN_T) continue;
    let x = c.x,
      y = c.y,
      im;
    if (t > 0) {
      x += f.dx * (40 * t + 46 * t * t);
      y += f.dy * (8 * t + 9 * t * t);
      im = scBeastImg(c.k, 'run' + (Math.floor(T * 11 + c.i) % 2), f.dx < 0);
      b.globalAlpha = Math.min(1, (SC_RUN_T - t) * 1.6);
    } else {
      const up = f || d < SC_UP || (T + c.ph) % 5.3 < 0.6; // 이따금 고개를 들어 둘러본다
      im = scBeastImg(c.k, up ? 'up' : 'eat' + (Math.floor((T + c.ph) * 3.2) % 2), c.flip);
    }
    const X = R(x - im.width / 2 - cx),
      Y = R(y - im.height + 1 - cy);
    if (X < W && Y < H && X + im.width > 0 && Y + im.height > 0) b.drawImage(im, X, Y);
    b.globalAlpha = 1;
  }
  for (const c of N.birds) {
    if (bare(c)) continue;
    let t0 = G.flown[c.key];
    if (t0 === undefined && Math.hypot(P.x - c.x, P.y - c.y) < SC_FLEE) t0 = G.flown[c.key] = T;
    const t = T - t0,
      right = c.ph > 4.5;
    if (t0 === undefined) {
      const peck = (T + c.ph) % 3.4 > 2.3 && Math.floor((T + c.ph) * 5) % 2;
      b.drawImage(scBirdImg(peck ? 'peck' : 'sit', c.sea, right), R(c.x - 6 - cx), R(c.y - 2 - cy));
    } else if (t <= SC_FLY_T) {
      b.globalAlpha = Math.min(1, (SC_FLY_T - t) * 2);
      b.drawImage(
        scBirdImg('f' + [0, 1, 2, 1][Math.floor(t * 14) % 4], c.sea, !right),
        R(c.x - 6 + (right ? 1 : -1) * (18 * t + 34 * t * t) - cx),
        R(c.y - 2 - 26 * t - 26 * t * t - cy)
      );
      b.globalAlpha = 1;
    }
  }
}
/* 쓰러진 지 오래된 몸 위의 파리. 숯과 피 없는 것에는 꾀지 않는다 */
const SC_FLY = ['#5c5f52', '#8c8f7c'];
function scFlies(cx, cy) {
  const T = G.time;
  let n = 0;
  for (let k = G.fallen.length - 1; k >= 0 && n < SC_FLIES; k--) {
    const q = G.fallen[k],
      x = q.x - cx,
      y = q.y - cy;
    if (T - q.t < SC_ROT || q.e.burn || !blOf(q.e) || x < 0 || y < 0 || x > W || y > H) continue;
    n++;
    for (let i = 0; i < 4; i++) {
      const a = T * (2.1 + i * 0.7) + i * 1.9 + q.x,
        r = 5 + 3 * Math.sin(T * 1.3 + i * 2 + q.y);
      b.fillStyle = SC_FLY[i % 2];
      b.fillRect(R(x + Math.cos(a) * r * 1.3), R(y - 6 + Math.sin(a * 1.4) * r * 0.6), 1, 1);
    }
  }
}
