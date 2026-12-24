/* ======================= v23.0 퇴마사 새 모습 =======================
   설계 docs/superpowers/specs/2026-12-24-exorcist-redesign-design.md
   직업마다 다른 몸을 도형으로 칠하고, 차림 표(CHARS의 look: 모자·옷 색·든 물건)를 읽어 91가지 차림을 만든다.
   큰 그림 26×28칸(고르기·전직·상태 창), 싸움터 그림 21×23칸(같은 도형을 0.8배 좌표로 다시 칠함). 늘 오른쪽을 본다.
   차림마다 이름표: b 직업 · br 갈래(-1 처음, 0, 1) · n 차수(0~6). 이름표가 없는 차림(본부 식구·설화의 전우치·신)은 예전 틀(01_sprites charGrid)을 쓴다.
   공격 모션이 쓰는 값: noarm 앞팔과 든 물건을 뺌 · noback 등에 진 것을 뺌
   맞는 범위(G.P.r)는 그림과 상관없이 그대로다.

   고증(한국민족문화대백과사전, 2026-12-24 확인):
   구군복 = 전립·동달이(주황 길에 붉은 소매)·전복·남색 전대 — 「동달이」 E0016336 · 「구군복」 E0005662
   두정갑 = 겉에서 못 머리만 보임 — 「두정갑」 E0069891 / 학창의 = 흰 옷에 검은 선, 정자관 — 「창의」 E0055510 · 「정자관」 E0050823
   흉배 = 문관은 학, 대사헌은 해치 — 「두루미」 E0060759 · 「상복」 E0027104 / 검무 = 전립·전복·남색 전대 — 「검무」 E0002069
   무당의 철릭 = 허리 주름, 소매 끝이 흰색 — 「무복」 E0019055 / 방울 일곱의 칠금령 — 「종」 E0052886
   보부상 = 목화 송이를 얹은 패랭이 — 「패랭이」 E0059795 · 촉을 박은 물미장 — 「보부상 유품」 E0023369
   융복 = 철릭. 문관도 나라의 난리 때 입음, 전립과 목화 — 「융복」 E0042783 / 관복에 신는 목화의 검은 신목 — 「화장」 E0064849 / 갑옷 어깨의 견철 — 「정공청 유품」 E0049941
   갑오개혁 전 백정은 상투·망건·갓을 할 수 없었음 — 「박성춘」 E0076573 → 2~3차 수건에는 상투가 없고, 4차부터 상투와 망건, 형평의 기수·장지필은 갓
   각색: 형평 깃발의 저울 무늬(형평사 깃발의 실제 무늬는 확인하지 못함) */
const EX_INK = '#1b1620',
  EX_INKL = '#4a4256',
  EX_GOLD = '#e0b048',
  EX_HAIR = '#231a26',
  EX_EYE = '#1a1418';
/* 색을 글자 하나로 바꿔 격자(글자 줄)에 담는다. EX_PAL = 글자 → 색 */
const EX_TOK = {},
  EX_PAL = {};
function exTok(c) {
  if (!EX_TOK[c]) {
    const t = String.fromCharCode(0xe000 + Object.keys(EX_TOK).length);
    EX_TOK[c] = t;
    EX_PAL[t] = c;
  }
  return EX_TOK[c];
}
const exDk = (c, t = 0.42) => pxMix(c, '#06050c', t),
  exLt = (c, t = 0.24) => pxMix(c, '#fff2dc', t);
/* 싸움터 그림: 큰 그림을 줄이면 도트가 뭉개지므로, 같은 도형을 0.8배 좌표로 다시 칠한다 */
const EX_K = 0.8,
  EX_W2 = 21,
  EX_H2 = 23,
  EX_DY = 0.6; // 신발 밑창이 맨 아랫줄에 닿도록
class PX8 extends PX {
  constructor() {
    super(EX_W2, EX_H2);
  }
  d(x, y, c) {
    return super.d(Math.floor(x * EX_K + 0.01), Math.floor(y * EX_K + EX_DY), c);
  }
  r(x, y, w, h, c) {
    const x0 = Math.round(x * EX_K),
      y0 = Math.round(y * EX_K + EX_DY),
      x1 = Math.max(x0 + 1, Math.round((x + w) * EX_K)),
      y1 = Math.max(y0 + 1, Math.round((y + h) * EX_K + EX_DY));
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) super.d(i, j, c);
    return this;
  }
  l(x0, y0, x1, y1, c, t = 1) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * EX_K),
      m = Math.max(1, Math.round(t * EX_K));
    for (let i = 0; i <= n; i++) {
      const x = Math.round((x0 + ((x1 - x0) * i) / n) * EX_K),
        y = Math.round((y0 + ((y1 - y0) * i) / n) * EX_K + EX_DY);
      for (let j = 0; j < m; j++) for (let k = 0; k < m; k++) super.d(x + k, y + j, c);
    }
    return this;
  }
  e(cx, cy, rx, ry, c) {
    cx *= EX_K;
    cy = cy * EX_K + EX_DY;
    rx *= EX_K;
    ry *= EX_K;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
        if (((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1) super.d(x, y, c);
    return this;
  }
  o(cx, cy, rx, ry, c) {
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * TAU;
      super.d(Math.round((cx + Math.cos(a) * rx) * EX_K), Math.round((cy + Math.sin(a) * ry) * EX_K + EX_DY), c);
    }
    return this;
  }
  p(pts, c) {
    const q = pts.map(([x, y]) => [x * EX_K, y * EX_K + EX_DY]);
    for (let y = 0; y < this.h; y++) {
      const xs = [];
      for (let i = 0; i < q.length; i++) {
        const [x0, y0] = q[i],
          [x1, y1] = q[(i + 1) % q.length];
        if (y0 <= y + 0.5 !== y1 <= y + 0.5) xs.push(x0 + ((y + 0.5 - y0) * (x1 - x0)) / (y1 - y0));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) super.d(x, y, c);
    }
    return this;
  }
}
const EX_SKIN = {
  seonbi: '#eec6a2',
  uiwon: '#e6b993',
  mudang: '#f4d0b2',
  jangsu: '#d49e74',
  gisaeng: '#f8dcc4',
  sangin: '#e2b088',
  baekjeong: '#c98f64'
};
/* ===== 모자: (x, y) = 얼굴 왼쪽 위, 얼굴 폭 6칸 · H 모자 색 · h 장식 색 ===== */
// prettier-ignore
const EX_HAT = {
  gat: (g, x, y, H, h) => {
    const K = H === '#1a1418' ? EX_INK : pxMix(H, '#000000', 0.1);
    g.r(x - 6, y - 1, 18, 1, exLt(K, 0.22)).r(x - 4, y - 1, 14, 1, K).r(x, y - 6, 6, 5, K).r(x + 1, y - 7, 4, 1, K).r(x + 1, y - 6, 1, 4, exLt(K, 0.3)).r(x, y - 2, 6, 1, exLt(K, 0.16)).r(x, y, 6, 1, '#3a3040');
    if (h && h !== H && h !== '#c8a868') g.r(x, y - 2, 6, 1, h);
  },
  samo: (g, x, y, H, h) => {
    g.r(x - 1, y - 2, 8, 2, EX_INK).r(x - 1, y - 6, 5, 4, EX_INK).r(x, y - 7, 3, 1, EX_INK).r(x, y - 6, 1, 4, EX_INKL).r(x + 4, y - 3, 2, 1, EX_INKL);
    g.r(x - 7, y - 4, 5, 3, EX_INKL).r(x - 6, y - 4, 4, 2, '#6a6078').r(x - 2, y - 3, 1, 1, EX_INK).r(x + 8, y - 4, 4, 3, EX_INKL).r(x + 8, y - 4, 3, 2, '#6a6078').r(x + 7, y - 3, 1, 1, EX_INK);
  },
  jeongja: (g, x, y) => g.r(x - 1, y - 3, 8, 3, EX_INK).p([[x - 2, y - 3], [x - 2, y - 7], [x, y - 4], [x + 1.5, y - 8], [x + 3, y - 5], [x + 4.5, y - 8], [x + 6, y - 4], [x + 8, y - 7], [x + 8, y - 3]], EX_INK).r(x, y - 3, 6, 1, EX_INKL).l(x + 1, y - 6, x + 1, y - 4, EX_INKL).l(x + 5, y - 6, x + 5, y - 4, EX_INKL),
  tang: (g, x, y) => g.r(x - 1, y - 3, 8, 3, EX_INK).r(x - 1, y - 6, 5, 3, EX_INK).r(x, y - 7, 3, 1, EX_INK).r(x, y - 6, 1, 3, EX_INKL).r(x + 4, y - 4, 2, 1, EX_INKL).r(x + 1, y - 3, 6, 1, '#3a3246').r(x, y - 1, 6, 1, '#4a4256'),
  sangtu: (g, x, y, H, h) => g.r(x, y - 2, 6, 2, EX_HAIR).r(x, y - 1, 6, 1, '#4a3a30').r(x + 1, y - 5, 3, 3, EX_HAIR).r(x + 1, y - 6, 2, 1, EX_HAIR).d(x + 4, y - 4, h).d(x, y - 4, h).r(x - 1, y, 1, 3, EX_HAIR),
  hood: (g, x, y, H) => g.r(x - 1, y - 3, 8, 3, H).r(x, y - 4, 6, 1, exLt(H)).r(x - 2, y - 1, 3, 9, H).r(x + 6, y - 1, 1, 5, exDk(H)).r(x, y, 1, 5, exDk(H, 0.6)).r(x + 1, y - 1, 5, 1, exDk(H, 0.6)).p([[x - 2, y + 6], [x + 3, y + 5], [x + 1, y + 10], [x - 3, y + 9]], exDk(H, 0.2)),
  gokkal: (g, x, y, H) => g.p([[x - 2, y + 1], [x + 2, y - 9], [x + 4, y - 9], [x + 8, y + 1]], H).p([[x - 2, y + 1], [x + 2, y - 9], [x + 2.6, y - 9], [x + 1, y + 1]], exDk(H, 0.25)).r(x - 2, y, 10, 1, exDk(H, 0.12)).r(x - 2, y + 1, 2, 4, exDk(H, 0.18)),
  flower: (g, x, y, H, h) => {
    g.e(x + 2.5, y - 2, 6.5, 2.4, H).r(x - 4, y - 1, 14, 1, exDk(H, 0.4)).r(x - 3, y - 2, 12, 1, h);
    for (const [i, j, c] of [[-3, -4, '#f2a0c0'], [0, -5, '#ffe08a'], [3, -5, '#f4efe2'], [6, -4, '#7fc8e8'], [-1, -6, '#d8405a'], [4, -7, '#f2a0c0'], [2, -7, '#7fd08a']]) g.r(x + i, y + j, 2, 2, c).d(x + i, y + j, exLt(c, 0.6));
    g.r(x - 1, y, 1, 4, EX_HAIR).r(x - 2, y + 1, 1, 5, EX_HAIR);
  },
  helm: (g, x, y, H, h) => {
    const G = H === '#1a1418' ? '#7a7684' : H;
    g.r(x - 1, y - 2, 8, 2, G).r(x, y - 4, 6, 2, G).r(x + 1, y - 5, 4, 1, G).r(x + 1, y - 4, 1, 3, exLt(G, 0.45)).r(x - 1, y - 1, 8, 1, G === EX_GOLD ? '#a8741c' : '#c9a24a').r(x + 2, y - 5, 2, 4, G === EX_GOLD ? '#fff0a0' : '#c9a24a');
    g.r(x + 2, y - 7, 1, 2, '#dfe3ea').p([[x + 3, y - 7], [x + 1, y - 7], [x - 2, y - 6], [x - 3, y - 3], [x, y - 5], [x + 3, y - 6]], h);
    g.p([[x - 2, y], [x + 1, y], [x + 1, y + 6], [x - 4, y + 7]], '#8a2620').d(x - 1, y + 2, EX_GOLD).d(x - 2, y + 4, EX_GOLD).d(x, y + 4, EX_GOLD).r(x - 4, y + 6, 5, 1, '#3a2a30');
  },
  jeonrip: (g, x, y, H, h) => g.r(x - 5, y - 1, 16, 1, EX_INKL).r(x - 3, y - 1, 12, 1, EX_INK).r(x, y - 4, 6, 3, EX_INK).r(x + 1, y - 5, 4, 1, EX_INK).r(x + 1, y - 4, 1, 2, EX_INKL).r(x, y - 2, 6, 1, h).p([[x + 3, y - 7], [x - 1, y - 7], [x - 5, y - 6], [x - 6, y - 2], [x - 3, y - 4], [x + 2, y - 5]], h).d(x + 3, y - 6, '#ffe08a').d(x - 3, y - 6, exLt(h, 0.4)).r(x, y, 6, 1, '#3a3040'),
  gache: (g, x, y, H, h) => {
    const L = '#4c3c52';
    g.e(x - 1, y - 3, 4.4, 3, EX_HAIR).e(x + 6, y - 3, 4.2, 3, EX_HAIR).e(x + 2.5, y - 5, 4.6, 2.4, EX_HAIR).r(x - 1, y - 1, 8, 1, EX_HAIR).r(x - 1, y, 1, 5, EX_HAIR).r(x + 6, y, 1, 2, EX_HAIR).l(x - 4, y - 3, x - 1, y - 5, L).l(x + 4, y - 4, x + 8, y - 4, L).l(x + 1, y - 6, x + 4, y - 6, L);
    g.r(x - 5, y - 4, 2, 2, h).d(x - 5, y - 4, '#fff6d0').r(x + 2, y - 4, 2, 2, '#d8405a').d(x + 2, y - 4, '#ffb0b8').r(x + 8, y - 5, 2, 2, h).d(x + 9, y - 5, '#fff6d0').r(x + 10, y - 2, 1, 3, '#7fc8b0').l(x - 2, y + 3, x - 4, y + 9, '#b8303a', 2);
  },
  jokduri: (g, x, y, H, h) => g.r(x - 1, y - 2, 8, 2, EX_HAIR).r(x - 1, y, 1, 5, EX_HAIR).r(x - 2, y + 1, 1, 5, EX_HAIR).r(x + 1, y - 5, 5, 3, '#1a1a28').r(x + 1, y - 5, 5, 1, '#3a3a58').d(x + 2, y - 4, h).d(x + 4, y - 4, '#d8405a').d(x + 3, y - 6, h).r(x + 6, y - 3, 1, 3, '#d8405a').r(x - 3, y + 1, 2, 2, EX_HAIR).r(x - 5, y + 1, 7, 1, h),
  hwagwan: (g, x, y, H, h) => {
    const K = H === '#1a1418' ? '#2a2438' : H;
    g.r(x - 1, y - 2, 8, 2, EX_HAIR).r(x - 1, y, 1, 5, EX_HAIR).r(x - 2, y + 1, 1, 5, EX_HAIR).r(x - 1, y - 5, 8, 3, K).r(x, y - 7, 6, 2, K).r(x - 1, y - 3, 8, 1, h).r(x - 5, y + 1, 7, 1, h);
    for (const [i, j, c] of [[0, -5, '#d8405a'], [2, -6, '#7fc8e8'], [4, -5, '#d8405a'], [3, -7, h], [6, -6, '#7fd08a'], [-1, -7, h], [7, -7, '#f2a0c0'], [1, -7, '#ffe08a']]) g.d(x + i, y + j, c);
  },
  crown: (g, x, y, H, h) => { // 신령의 큰관: 세움 장식과 드리운 구슬
    g.r(x - 1, y - 3, 8, 3, H).r(x - 1, y - 1, 8, 1, exDk(H, 0.35));
    for (const [i, t] of [[-1, 4], [1, 5], [3, 6], [5, 5]]) g.r(x + i, y - t, 2, t - 3, H).d(x + i, y - t - 1, h).d(x + i + 1, y - t, exLt(H, 0.5));
    g.r(x + 2, y - 3, 2, 2, h).r(x - 2, y - 1, 1, 6, h).r(x + 7, y - 1, 1, 4, h).r(x - 1, y, 1, 5, EX_HAIR);
  },
  jukparaengi: (g, x, y, H, h) => {
    g.r(x - 6, y - 1, 18, 1, h).r(x - 5, y - 2, 16, 1, H).p([[x - 3, y - 2], [x, y - 6], [x + 6, y - 6], [x + 9, y - 2]], H).r(x + 1, y - 7, 4, 1, H).r(x, y - 3, 6, 1, h);
    for (let i = -4; i < 11; i += 2) g.d(x + i, y - 2, exDk(H, 0.18));
    g.l(x + 1, y - 6, x, y - 4, exLt(H, 0.5)).r(x + 3, y - 6, 1, 3, exDk(H, 0.14));
  },
  paraengi: (g, x, y, H, h) => { // 보부상 패랭이: 양옆의 목화 송이
    const S = '#c9b078', D = '#8a7040';
    g.r(x - 6, y - 1, 18, 1, D).r(x - 5, y - 2, 16, 1, S).r(x, y - 6, 6, 4, S).r(x + 1, y - 7, 4, 1, S).r(x, y - 3, 6, 1, D).r(x + 1, y - 6, 1, 3, exLt(S, 0.4)).e(x - 2, y - 4, 2, 1.8, '#f6f2e8').e(x + 8, y - 4, 2, 1.8, '#f6f2e8').d(x - 3, y - 3, '#cfc6b4').d(x + 7, y - 3, '#cfc6b4');
  },
  sugeon: (g, x, y) => g.r(x - 1, y - 2, 8, 2, '#efe6d2').r(x, y - 3, 6, 1, '#ffffff').r(x - 1, y - 1, 8, 1, '#c8bca0').r(x + 1, y - 4, 4, 1, '#efe6d2').p([[x - 1, y - 1], [x - 5, y + 1], [x - 4, y + 4], [x - 1, y + 1]], '#d8ccb0').r(x - 1, y, 1, 3, EX_HAIR),
  manggeon: (g, x, y) => g.r(x, y - 2, 6, 2, '#231a1e').r(x, y - 1, 6, 1, '#6a5648').r(x + 1, y - 5, 3, 3, '#231a1e').r(x + 1, y - 6, 2, 1, '#231a1e').r(x + 1, y - 3, 3, 1, '#c23b2a').r(x - 1, y - 1, 1, 4, '#231a1e').d(x + 4, y - 4, EX_GOLD).d(x, y - 4, EX_GOLD),
  dugeon: (g, x, y) => g.r(x - 1, y - 3, 8, 3, '#26222e').r(x, y - 5, 5, 2, '#26222e').r(x + 1, y - 5, 3, 1, '#4a4458').r(x - 1, y - 1, 8, 1, '#8a2a24').p([[x - 1, y - 1], [x - 6, y + 2], [x - 5, y + 5], [x - 1, y + 1]], '#8a2a24').r(x - 1, y, 1, 3, EX_HAIR)
};
/* ===== 앞손에 든 것: (x, y) = 앞손 자리 ===== */
// prettier-ignore
const EX_ITEM = {
  brush: (g, x, y) => g.l(x - 1, y + 5, x + 2, y - 5, '#b87c3c').l(x, y + 5, x + 3, y - 5, '#7a4e26').r(x + 2, y - 7, 3, 2, '#c9a24a').p([[x + 1, y - 7], [x + 6, y - 7], [x + 6, y - 11], [x + 4, y - 15], [x + 2, y - 11]], '#efe6d2').p([[x + 2, y - 10], [x + 6, y - 10], [x + 5, y - 13], [x + 4, y - 15], [x + 3, y - 13]], '#2a2438').d(x + 3, y - 11, '#8a84b0').r(x + 5, y - 9, 1, 2, '#c8bca0'),
  book: (g, x, y) => g.p([[x - 1, y - 1], [x + 2, y - 5], [x + 6, y - 5], [x + 5, y + 1], [x, y + 2]], '#2f5a9a').p([[x, y - 2], [x + 2, y - 5], [x + 3, y - 4], [x + 2, y + 1]], '#efe6d2').p([[x + 3, y - 4], [x + 6, y - 5], [x + 5, y], [x + 2, y + 1]], '#f8f2e0').l(x + 4, y - 3, x + 4, y, '#8a7a5a').l(x + 1, y - 3, x + 1, y, '#8a7a5a'),
  mapae: (g, x, y) => g.r(x + 1, y - 7, 1, 3, '#c23b2a').e(x + 2, y - 2, 3, 3, '#a8741c').e(x + 1.7, y - 2.4, 2.4, 2.4, '#e8b848').r(x + 1, y - 3, 3, 1, '#7a5010').d(x, y - 2, '#7a5010').d(x + 3, y - 1, '#7a5010').d(x + 1, y - 4, '#fff2b0').r(x + 1, y + 2, 1, 3, '#c23b2a').d(x + 2, y + 4, '#ff7a5a'),
  staff: (g, x, y) => g.r(x + 1, y - 10, 1, 21, '#8a5a2b').r(x + 2, y - 10, 1, 21, '#5a3818').r(x, y - 13, 4, 3, EX_GOLD).r(x + 1, y - 14, 2, 1, '#fff2b0').d(x, y - 13, '#fff2b0').r(x, y - 9, 4, 1, '#c23b2a'),
  sword: (g, x, y) => g.l(x + 1, y - 1, x + 3, y - 7, '#e8ecf4').l(x + 2, y - 1, x + 4, y - 7, '#9aa2b2').l(x + 3, y - 7, x + 4, y - 13, '#e8ecf4').l(x + 4, y - 7, x + 5, y - 12, '#9aa2b2').r(x - 1, y - 1, 4, 1, EX_GOLD).r(x, y, 1, 4, '#3a2a2a').d(x, y + 4, EX_GOLD),
  ruler: (g, x, y) => { g.r(x + 1, y - 13, 2, 19, '#d8a850').r(x + 2, y - 13, 1, 19, '#9a7030'); for (let i = 0; i < 6; i++) g.r(x + 1, y - 12 + i * 3, i % 2 ? 1 : 2, 1, '#3a2410'); g.r(x - 1, y - 9, 7, 1, '#d8a850').r(x + 5, y - 9, 1, 4, '#9a7030'); }, // 측량 자(정약용)
  bag: (g, x, y) => g.l(x + 1, y - 1, x + 1, y - 9, '#f4f8ff').l(x + 1, y - 1, x + 5, y - 7, '#ffffff').l(x + 1, y, x + 5, y - 2, '#d8e2f0').d(x + 1, y - 9, '#8fd3ff').d(x + 5, y - 7, '#8fd3ff').d(x + 5, y - 2, '#8fd3ff'), // 은침 셋
  gourd: (g, x, y, L) => { const c = L.b === 'uiwon' && L.br === 1 ? '#8a5ac0' : '#c98a3c'; g.r(x + 1, y - 7, 2, 2, '#6a4420').e(x + 2, y - 4, 1.6, 1.6, c).e(x + 2, y, 2.8, 2.6, c).d(x + 1, y - 1, exLt(c, 0.6)).d(x + 1, y - 5, exLt(c, 0.6)).r(x, y - 3, 4, 1, '#c23b2a'); if (L.br === 1) g.d(x + 3, y - 9, '#9af09a').d(x + 5, y - 11, '#7fe07f').d(x + 2, y - 11, '#7fe07f'); },
  bigchim: (g, x, y) => g.l(x, y + 5, x + 4, y - 12, '#ffffff').l(x + 1, y + 5, x + 5, y - 11, '#9ab0c8').r(x, y + 2, 3, 3, EX_GOLD).r(x, y + 6, 1, 2, '#c23b2a').d(x + 4, y - 13, '#8fd3ff'), // 대침(백광현)
  bell: (g, x, y) => { g.r(x, y - 1, 1, 5, '#7a2018').r(x, y + 4, 1, 3, '#3a6fd0').d(x - 1, y + 6, EX_GOLD).d(x + 1, y + 7, '#d8405a'); for (const [i, j] of [[-1, -3], [1, -4], [3, -3], [0, -6], [2, -7], [4, -6], [2, -10]]) g.r(x + i, y + j, 2, 2, EX_GOLD).d(x + i, y + j, '#fff2b0').d(x + i + 1, y + j + 1, '#9a6a1a'); },
  fan: (g, x, y, L) => { const c = L.b === 'mudang' ? '#d8405a' : L.b === 'seonbi' ? '#c8bca0' : '#e87aa8'; g.p([[x, y + 1], [x - 2, y - 6], [x + 1, y - 9], [x + 5, y - 8], [x + 6, y - 3]], '#f4efe2').p([[x - 2, y - 5], [x + 1, y - 9], [x + 5, y - 8], [x + 6, y - 3], [x + 4, y - 3], [x + 3, y - 6], [x + 1, y - 6]], c).l(x + 1, y, x + 1, y - 6, '#c8a868').l(x + 1, y, x + 4, y - 4, '#c8a868').d(x + 3, y - 7, '#ffe08a'); },
  cloth: (g, x, y) => g.p([[x - 1, y - 6], [x + 2, y - 7], [x + 5, y - 3], [x + 4, y + 4], [x + 6, y + 9], [x + 2, y + 9], [x + 1, y + 2]], '#f6f2e8').l(x + 2, y - 5, x + 3, y + 7, '#cfc6b4').l(x + 4, y - 3, x + 3, y + 3, '#cfc6b4'),
  flag: (g, x, y, L) => { const c = L.b === 'jangsu' ? '#2f5a9a' : '#d04030'; g.r(x + 1, y - 13, 1, 24, '#7a4a2a').r(x, y - 15, 3, 2, '#dfe3ea').p([[x + 1, y - 12], [x + 6, y - 11], [x + 5, y - 8], [x + 6, y - 5], [x + 1, y - 4]], c).r(x + 1, y - 12, 5, 1, EX_GOLD).r(x + 2, y - 9, 2, 2, '#fff2b0').r(x + 1, y - 3, 1, 3, '#c23b2a'); },
  yundo: (g, x, y) => g.e(x + 2, y - 2, 3.4, 3.2, '#6a3c1c').e(x + 2, y - 2, 2.6, 2.4, EX_GOLD).e(x + 2, y - 2, 1.4, 1.2, '#f4efe2').l(x + 1, y - 1, x + 3, y - 3, '#c23b2a').d(x + 1, y - 1, '#1b1620').d(x + 2, y - 6, '#8fd3ff').d(x + 5, y - 6, '#fff6d0').d(x + 4, y - 9, '#8fd3ff'), // 윤도(남사고)
  spear: (g, x, y) => g.r(x + 1, y - 8, 1, 19, '#7a4a2a').p([[x + 1.5, y - 15], [x + 3.5, y - 11], [x + 2.5, y - 8], [x + 0.5, y - 8], [x - 0.5, y - 11]], '#e8ecf4').r(x + 1, y - 13, 1, 4, '#9aa2b2').r(x, y - 8, 3, 2, '#c23b2a').d(x - 1, y - 6, '#c23b2a').d(x + 3, y - 6, '#c23b2a'),
  bow: (g, x, y) => g.l(x, y - 9, x + 3, y - 6, '#c98f4e').l(x + 3, y - 6, x + 4, y - 1, '#a8743a').l(x + 4, y - 1, x + 3, y + 4, '#a8743a').l(x + 3, y + 4, x, y + 7, '#c98f4e').d(x - 1, y - 10, '#1b1620').d(x - 1, y + 8, '#1b1620').l(x - 1, y - 9, x - 1, y + 7, '#f4efe2').r(x + 3, y - 2, 2, 3, '#c23b2a').l(x - 4, y - 1, x + 5, y - 1, '#dfe3ea').d(x + 5, y - 1, '#ffffff'), // 각궁과 메긴 화살
  gayageum: (g, x, y, L) => EX_ITEM.fan(g, x, y, L), // 가야금은 등에 지고, 손에는 부채
  geomungo: (g, x, y) => g.p([[x - 9, y + 5], [x - 7, y + 8], [x + 6, y - 3], [x + 4, y - 6]], '#5a2e14').p([[x - 8, y + 5], [x - 7, y + 6], [x + 5, y - 4], [x + 4, y - 5]], '#8a4a24').l(x - 7, y + 5, x + 4, y - 4, '#f4efe2').d(x - 2, y + 1, EX_GOLD).d(x + 1, y - 2, EX_GOLD).r(x + 4, y - 7, 2, 2, '#2a1408'), // 거문고(황진이)
  ring: (g, x, y) => g.r(x - 1, y - 1, 3, 1, EX_GOLD).d(x, y - 1, '#fff6d0').d(x + 2, y - 4, '#fff6d0').d(x + 4, y - 7, EX_GOLD).d(x + 1, y - 7, '#fff6d0').d(x + 5, y - 2, EX_GOLD), // 가락지(논개)
  abacus: (g, x, y) => { g.r(x - 1, y - 5, 7, 8, '#6a3c1c').r(x, y - 4, 5, 6, '#2a1a12'); for (let i = 0; i < 3; i++) g.r(x + i * 2, y - 4, 1, 6, '#a87844').d(x + i * 2, y - 4 + (i % 2), '#ffd86a').d(x + i * 2, y - 1, '#ffd86a').d(x + i * 2, y, EX_GOLD); g.r(x - 1, y - 2, 7, 1, '#8a5a2b'); },
  pouch: (g, x, y) => g.r(x + 1, y - 5, 2, 2, EX_GOLD).e(x + 2, y - 1, 3, 3, '#c23b2a').e(x + 1.4, y - 1.8, 1.4, 1.2, '#e8684a').r(x + 1, y - 1, 3, 1, '#ffd86a').r(x + 2, y - 2, 1, 3, '#ffd86a').d(x, y + 3, EX_GOLD).d(x + 4, y + 3, EX_GOLD),
  insamPack: (g, x, y) => g.r(x - 1, y - 3, 7, 5, '#efe6d2').r(x - 1, y - 1, 7, 1, '#c23b2a').r(x + 2, y - 3, 1, 5, '#c23b2a').l(x, y - 4, x - 1, y - 8, '#3f9a5a').l(x + 2, y - 4, x + 2, y - 9, '#5fbf6a').l(x + 4, y - 4, x + 5, y - 8, '#3f9a5a').d(x + 2, y - 10, '#d8303a').d(x - 1, y - 9, '#d8303a').d(x + 5, y - 9, '#d8303a').r(x + 1, y - 4, 3, 1, '#d8b070'), // 인삼 꾸러미(임상옥)
  jige: (g, x, y) => EX_ITEM.mulmi(g, x, y), // 지게는 등에 지고, 손에는 물미장
  jigeItem: (g, x, y) => EX_ITEM.mulmi(g, x, y),
  mulmi: (g, x, y) => g.r(x + 1, y - 11, 1, 21, '#a87444').r(x + 2, y - 11, 1, 21, '#6a4420').r(x + 1, y + 9, 2, 2, '#c8ced8').r(x, y - 12, 4, 1, '#c8a868').d(x - 1, y - 13, '#c8a868').d(x + 4, y - 13, '#c8a868'), // 물미장(끝에 쇠촉)
  cleaver: (g, x, y) => g.r(x - 1, y + 1, 2, 4, '#7a4a2a').r(x - 1, y + 1, 1, 4, '#5a3420').p([[x - 1, y + 1], [x - 1, y - 9], [x + 1, y - 11], [x + 5, y - 9], [x + 6, y - 5], [x + 5, y - 1], [x + 3, y + 1]], '#b8c0cc').p([[x + 2, y - 10], [x + 5, y - 9], [x + 6, y - 5], [x + 5, y - 1], [x + 4, y + 1], [x + 4, y - 5]], '#f4f8fc').r(x - 1, y - 9, 1, 9, '#6a7280').r(x + 1, y - 8, 1, 1, '#3a4250'),
  cleaver2: (g, x, y) => EX_ITEM.cleaver(g, x, y),
  doggi: (g, x, y) => g.l(x, y + 5, x + 1, y - 10, '#7a4a2a').l(x + 1, y + 5, x + 2, y - 10, '#5a3420').p([[x + 1, y - 11], [x + 5, y - 13], [x + 6, y - 8], [x + 5, y - 4], [x + 2, y - 6]], '#b8c0cc').p([[x + 4, y - 13], [x + 6, y - 11], [x + 6, y - 6], [x + 5, y - 4], [x + 4, y - 8]], '#f4f8fc').p([[x + 1, y - 11], [x - 2, y - 10], [x - 2, y - 7], [x + 1, y - 7]], '#7a8290'), // 도끼
  gori: (g, x, y) => { g.o(x + 1, y - 3, 4, 4.4, '#c8a868').o(x + 1, y - 3, 3, 3.4, '#8a6a3a'); for (let i = 0; i < 8; i++) g.d(x + 1 + Math.cos(i * 0.785) * 3.6, y - 3 + Math.sin(i * 0.785) * 4, '#f4e0a8'); }, // 버들고리
  whip: (g, x, y) => g.r(x, y - 1, 1, 5, '#5a3420').l(x + 1, y - 2, x + 4, y - 8, '#8a5a34').l(x + 4, y - 8, x + 1, y - 13, '#8a5a34').l(x + 1, y - 13, x - 3, y - 12, '#a87444').d(x - 4, y - 11, '#d8a868'),
  club: (g, x, y) => g.l(x, y + 4, x + 2, y - 5, '#7a4e2a').p([[x + 1, y - 4], [x, y - 11], [x + 3, y - 13], [x + 6, y - 11], [x + 4, y - 4]], '#9a6a3a').p([[x + 1, y - 4], [x, y - 11], [x + 2, y - 12], [x + 2, y - 4]], '#6a4420').d(x + 4, y - 9, '#d8a868').d(x + 3, y - 7, '#6a4420'),
  scale: (g, x, y) => g.r(x - 5, y - 7, 11, 1, EX_GOLD).r(x, y - 9, 1, 9, '#a8741c').d(x, y - 10, '#fff2b0').l(x - 4, y - 6, x - 4, y - 4, '#c8bca4').l(x + 4, y - 6, x + 4, y - 4, '#c8bca4').r(x - 6, y - 3, 4, 1, '#ffd86a').r(x - 5, y - 2, 2, 1, '#a8741c').r(x + 2, y - 3, 4, 1, '#ffd86a').r(x + 3, y - 2, 2, 1, '#a8741c'), // 저울
  hflag: (g, x, y) => g.r(x, y - 15, 1, 26, '#7a4a2a').r(x - 1, y - 16, 3, 1, EX_GOLD).r(x + 1, y - 14, 5, 9, '#c23b2a').r(x + 1, y - 14, 5, 1, '#e8604a').r(x + 1, y - 6, 5, 1, '#8a2018').r(x + 1, y - 12, 5, 1, '#fff6e0').r(x + 3, y - 12, 1, 5, '#fff6e0').d(x + 1, y - 10, '#fff6e0').d(x + 5, y - 10, '#fff6e0').r(x + 2, y - 8, 3, 1, '#fff6e0') // 형평의 깃발: 붉은 바탕에 흰 저울
};
/* ===== 등에 진 것(몸 뒤에 그림) ===== */
// prettier-ignore
const EX_BACK = {
  bundle: g => g.l(3, 9, 12, 19, '#c8b890').e(4.5, 12, 4.4, 3.6, '#e8dcc0').e(3.5, 11, 2.4, 1.8, '#fff8e8').r(1, 12, 8, 1, '#b8a47c').r(4, 9, 1, 7, '#b8a47c'), // 괴나리봇짐
  chest: g => { g.r(1, 9, 8, 13, '#6a3c1c').r(1, 9, 8, 1, '#a87040').r(1, 9, 1, 13, '#8a5430').r(2, 21, 7, 1, '#3e2010'); for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) g.r(2 + i * 3, 11 + j * 3, 2, 2, '#9a6234').d(3 + i * 3, 12 + j * 3, '#ffd86a'); }, // 약장
  jar: g => g.e(4.5, 15, 5, 6, '#4a3040').e(3.6, 13, 3, 3.6, '#6a4a60').r(1, 8, 7, 2, '#5a3a50').r(1, 8, 7, 1, '#8a6a80').r(2, 7, 5, 1, '#7fe07f').d(3, 5, '#9af09a').d(5, 3, '#7fe07f').d(2, 3, '#7fe07f').r(1, 14, 7, 1, '#b07fd0').d(4, 15, '#b07fd0').d(3, 16, '#e0b0ff'), // 독 항아리
  godflags: g => { for (const [x0, y0, c] of [[2, 7, '#3a6fd0'], [3, 4, '#e0b048'], [6, 1, '#d04030']]) g.l(7, 18, x0 + 2, y0, '#7a4a2a').p([[x0 + 2, y0], [x0 - 2, y0 + 2], [x0 - 1, y0 + 6], [x0 + 3, y0 + 5]], c).d(x0, y0 + 3, '#fff2b0'); }, // 신장기
  cmdflags: g => { for (const [x0, y0, c] of [[3, 5, '#2f5a9a'], [6, 1, '#c23b2a']]) g.l(8, 18, x0 + 2, y0, '#7a4a2a').p([[x0 + 2, y0], [x0 - 3, y0 + 3], [x0 + 3, y0 + 7]], c).r(x0, y0 + 3, 2, 2, '#fff2b0').d(x0 + 2, y0 - 1, '#dfe3ea'); }, // 영기
  bowback: g => { g.l(3, 5, 1, 11, '#a8743a').l(1, 11, 1, 17, '#a8743a').l(1, 17, 4, 23, '#a8743a').l(4, 5, 5, 23, '#e8e0cc').r(4, 7, 4, 9, '#5a3420').r(4, 7, 4, 1, EX_GOLD); for (const [i, c] of [[4, '#efe6d2'], [6, '#c23b2a'], [7, '#efe6d2']]) g.r(i, 4, 1, 3, c); },
  quiver: g => { g.p([[3, 9], [8, 8], [10, 19], [6, 21]], '#5a3420').p([[3, 9], [5, 8.6], [8, 20], [6, 21]], '#7a4a2a').r(3, 9, 5, 1, EX_GOLD).d(6, 14, EX_GOLD); for (const [i, c] of [[2, '#efe6d2'], [4, '#c23b2a'], [6, '#efe6d2'], [8, '#e0b048']]) g.r(i, 4 + (i % 4 ? 1 : 0), 1, 5, '#c98f4e').r(i - 1, 3 + (i % 4 ? 1 : 0), 2, 3, c); }, // 화살통
  gayageum: g => { g.p([[0, 22], [3, 24], [10, 6], [7, 4]], '#8a5424').p([[1, 22], [2, 23], [9, 6], [8, 5]], '#b87c3c').l(2, 22, 8, 7, '#f4efe2').l(3, 23, 9, 7, '#d8c8a0').r(6, 3, 4, 2, '#5a3014').d(7, 3, EX_GOLD); for (let i = 0; i < 4; i++) g.d(3 + i * 1.3, 19 - i * 3, '#efe6d2'); },
  bottari: g => { const W = '#4a6a9a'; g.e(5, 13, 5.4, 6.4, W).e(4, 11.5, 3, 3.6, exLt(W, 0.22)).l(1, 17, 9, 9, exDk(W, 0.35)).l(1, 10, 9, 17, exDk(W, 0.35)).r(3, 5, 2, 2, W).r(6, 5, 2, 2, exLt(W, 0.2)).r(4, 7, 3, 1, exDk(W, 0.3)); for (const [i, j] of [[2, 14], [6, 16], [3, 9], [7, 12]]) g.d(i, j, '#efe6d2'); },
  jige: g => { g.l(1, 2, 5, 25, '#8a5a34').l(8, 1, 8, 25, '#6a4420').l(2, 7, 9, 6, '#8a5a34').l(3, 14, 9, 13, '#8a5a34').l(4, 19, 9, 18, '#8a5a34').r(0, 3, 8, 5, '#c8a868').r(0, 3, 8, 1, '#e8d09a').r(3, 3, 1, 5, '#8a6a3a').e(3, 11, 3, 2.8, '#8a3a24').r(1, 8, 4, 1, '#5a2414').d(2, 10, '#d8705a').r(5, 9, 4, 4, '#4a6a9a').r(5, 9, 4, 1, '#7a9aca'); }, // 짐 실은 지게
  gorijjak: g => { g.r(0, 9, 9, 11, '#c8a868'); for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) g.r(i * 2 + (j % 2), 10 + j * 2, 1, 1, '#8a6a3a'); g.r(0, 9, 9, 1, '#f0dca8').r(0, 13, 9, 1, '#8a6a3a').r(0, 19, 9, 1, '#6a4e20').r(4, 9, 1, 11, '#7a4a2a'); } // 버들고리짝
};
/* ===== 몸과 옷 =====
   q = {L, b, br, n, hat, sw 자락 흔들림, arm 뒷손 높이, hand 앞팔을 그릴지, A 옷 색, D 그늘, B 밝은 쪽, T 안감·띠, C 소매 색(없으면 null), sk 살빛, skd 살빛 그늘} */
const EX_SAEK = ['#e0b048', '#3a6fd0', '#3f9a5a', '#d8405a', '#f8f4e8']; // 색동 소매: 끝은 흰색
// prettier-ignore
const exDongjeong = (g, c = '#ffffff') => g.l(12, 11, 14, 15, c).l(16, 11, 14, 14, c); // 동정(깃)
// prettier-ignore
const exBackArm = (g, q, cuff) => { g.p([[8, 13], [10, 13], [9, 19 + q.arm], [6, 18 + q.arm]], q.B); if (cuff) g.r(6, 18 + q.arm, 3, 1, cuff); g.r(6, 19 + q.arm, 2, 2, q.sk); };
// prettier-ignore
const exFrontArm = (g, q, cuff) => { if (!q.hand) return; g.p([[15, 11], [18, 12], [20, 16], [18, 18], [15, 16]], q.B); if (cuff) g.r(18, 15, 2, 2, cuff); };
/* 넓은 앞소매: 아랫단 색과 위쪽 빛 */
// prettier-ignore
const exWideSleeve = (g, q, hem, lt) => { if (!q.hand) return; g.p([[15, 11], [18, 12], [21, 16], [20, 21], [16, 18]], q.B).l(16, 18, 20, 21, hem); if (lt) g.l(17, 12, 20, 15, lt); };
/* 뒷손에 든 책 */
// prettier-ignore
const exBook = (g, x, y) => g.r(x, y, 5, 6, '#2f5a9a').r(x + 1, y, 4, 1, '#efe6d2').r(x + 2, y + 2, 2, 3, '#efe6d2');
// prettier-ignore
const EX_BODY = {
  // 단령: 둥근 깃, 가슴의 흉배, 헐거운 각대
  gwanbok(g, {L, b, br, n, sw, arm, A, D, B, C, sk, ...q}) {
    g.p([[8, 11], [17, 11], [20 + sw, 25], [5 + sw, 25]], A).p([[8, 11], [10, 11], [8 + sw, 25], [5 + sw, 25]], D).l(18, 14, 19 + sw, 24, D).e(13, 11, 3, 1.4, exDk(A, 0.45)).r(12, 11, 3, 1, '#efe6d2');
    g.r(11, 13, 5, 4, '#1d3a5a').r(11, 13, 5, 1, EX_GOLD).r(11, 16, 5, 1, EX_GOLD);
    if (b === 'seonbi' && br === 1 && n === 4) g.r(12, 14, 3, 2, '#7fc8a0').d(12, 14, '#ffd86a').d(14, 15, '#ffd86a').d(11, 14, '#d8405a'); // 대사헌: 해치
    else g.r(12, 14, 3, 1, '#ffffff').d(13, 15, '#ffffff').d(11, 14, '#7fc8e8').d(15, 15, '#7fc8e8'); // 문관: 학
    g.r(6, 18, 13, 1, L.L === EX_GOLD ? EX_GOLD : '#2a1c20').d(8, 18, EX_GOLD).d(11, 18, EX_GOLD).d(14, 18, EX_GOLD).d(17, 18, EX_GOLD);
    g.p([[8, 12], [6, 13], [3, 19 + arm], [6, 22 + arm], [10, 17]], B).l(6, 13, 3, 19 + arm, exLt(B, 0.35)).r(5, 18 + arm, 2, 2, sk);
    if (b === 'uiwon') g.r(1, 19 + arm, 7, 5, '#6a3c1c').r(1, 19 + arm, 7, 1, '#a87040').r(3, 18 + arm, 3, 1, '#3e2010').r(2, 21 + arm, 2, 2, '#9a6234').r(5, 21 + arm, 2, 2, '#9a6234').d(3, 22 + arm, '#ffd86a').d(6, 22 + arm, '#ffd86a'); // 손에 든 약함
    else if (br !== 1) exBook(g, 2, 17 + arm).r(5, 16 + arm, 2, 2, sk);
    if (C) g.r(9, 11, 2, 1, C).r(16, 11, 2, 1, C);
    exWideSleeve(g, {B, ...q}, D, exLt(B, 0.35));
  },
  // 도체찰사의 융복(철릭): 허리에서 주름이 잡힌다
  yungbok(g, {sw, A, D, B, C, ...q}) {
    g.p([[5 + sw, 25], [8, 17], [17, 17], [20 + sw, 25]], A).p([[9, 11], [16, 11], [17, 18], [8, 18]], A).p([[9, 11], [11, 11], [10, 18], [5 + sw, 25], [8, 17]], D);
    for (let i = 0; i < 4; i++) g.l(9 + i * 2.4, 19, 8 + i * 3.2 + sw, 24, i % 2 ? B : D);
    exDongjeong(g).r(8, 17, 9, 2, C || '#c23b2a').r(12, 19, 1, 4, C || '#c23b2a');
    exBackArm(g, {B, ...q}, '#efe6d2');
    exFrontArm(g, {B, ...q}, '#efe6d2');
  },
  // 선비의 도포와 세조대. 정자관이면 검은 선을 두른 학창의
  dopo(g, {L, br, n, hat, sw, arm, A, D, B, T, sk, ...q}) {
    const E = hat === 'jeongja' ? EX_INK : null,
      s = L.L && L.L !== '#1a1418' ? L.L : '#3a6fb0';
    g.p([[8, 12], [6, 17], [3 + sw * 2, 24], [7 + sw, 25]], D).p([[9, 11], [16, 11], [19 + sw, 25], [6 + sw, 25]], A).p([[9, 11], [11, 11], [9 + sw, 25], [6 + sw, 25]], D);
    exDongjeong(g, E || '#ffffff').l(14, 15, 13, 24, E || D).r(13, 12, 2, 2, T);
    g.p([[9, 11], [6, 13], [3, 19 + arm], [6, 21 + arm], [10, 17]], B).l(6, 13, 3, 19 + arm, exLt(B, 0.4)).l(6, 21 + arm, 10, 17, E || D);
    if (br !== 1) exBook(g, 3, 17 + arm).r(3, 18 + arm, 1, 5, '#1d3a6a').r(6, 16 + arm, 2, 2, sk);
    else g.r(4, 19 + arm, 2, 2, sk).r(7, 19, 3, 3, '#c23b2a').d(8, 20, '#ff7a5a').r(8, 22, 1, 2, '#8a2018'); // 허리의 붉은 오랏줄
    g.r(8, 17, 9, 1, s).r(12, 18, 1, 5, s).r(13, 18, 1, 4, exLt(s, 0.3)).d(12, 23, exDk(s, 0.4)).d(13, 22, exDk(s, 0.4));
    if (E) g.r(6 + sw, 24, 13, 1, E);
    if (br === 1 && n && n < 3) g.r(15, 21, 3, 2, exDk(A, 0.45)).d(10, 22, exDk(A, 0.45)); // 암행하는 어사의 기운 옷
    exWideSleeve(g, {B, ...q}, E || D, exLt(B, 0.4));
  },
  // 의원의 짧은 도포, 약장 멜빵과 약 주머니
  uiwon(g, {L, hat, sw, A, D, T, ...q}) {
    const E = hat === 'jeongja' ? '#3f9a7a' : null;
    g.p([[9, 11], [16, 11], [18 + sw, 24], [7 + sw, 24]], A).p([[9, 11], [11, 11], [10 + sw, 24], [7 + sw, 24]], D);
    exDongjeong(g, E || '#ffffff').l(14, 15, 14, 23, E || D).r(13, 12, 2, 1, T).r(8, 17, 9, 1, L.L && L.L !== '#1a1418' ? L.L : '#b0702e').r(15, 18, 2, 3, '#c89a50').r(15, 18, 2, 1, '#7a4a20').l(9, 11, 9, 16, '#8a5430').l(10, 11, 10, 16, '#a87040');
    if (E) g.r(7 + sw, 23, 11, 1, E);
    exBackArm(g, q, '#efe6d2');
    exFrontArm(g, q, '#efe6d2');
  },
  // 독술: 너덜너덜한 자락, 목에 건 뼈 단추와 허리의 독병 셋
  dokui(g, {sw, A, D, T, C, ...q}) {
    g.p([[9, 11], [16, 11], [18 + sw, 24], [7 + sw, 24]], A).p([[9, 11], [11, 11], [10 + sw, 24], [7 + sw, 24]], D);
    for (let i = 0; i < 6; i++) g.r(7 + i * 2 + sw, 24, 1, 1 + (i % 2), i % 2 ? D : A);
    g.r(11, 11, 5, 1, exDk(A, 0.5)).d(13, 13, '#efe6d2').d(13, 15, '#efe6d2').r(8, 18, 9, 1, T);
    for (const [x, c] of [[9, '#7fe07f'], [12, '#b07fd0'], [15, '#e0903a']]) g.r(x, 19, 2, 3, c).r(x, 19, 2, 1, '#6a4420');
    if (C) g.r(7 + sw, 23, 11, 1, C);
    exBackArm(g, q, null);
    exFrontArm(g, q, null);
  },
  // 6차 토정 이지함(책)·격암 남사고(별자리 무늬): 도포 차림의 술사
  dosa(g, {br, sw, arm, A, D, B, sk, ...q}) {
    g.p([[9, 11], [16, 11], [19 + sw, 25], [6 + sw, 25]], A).p([[9, 11], [11, 11], [9 + sw, 25], [6 + sw, 25]], D);
    exDongjeong(g).l(14, 15, 13, 24, D).p([[9, 11], [6, 13], [3, 19 + arm], [6, 21 + arm], [10, 17]], B).l(6, 21 + arm, 10, 17, D).r(4, 18 + arm, 2, 2, sk);
    g.r(8, 17, 9, 1, br ? '#8fd3ff' : '#6a4a2a').r(12, 18, 1, 5, br ? '#8fd3ff' : '#6a4a2a');
    if (br) for (const [x, y] of [[10, 20], [15, 14], [16, 21], [11, 14], [14, 23]]) g.d(x, y, '#ffe6a0');
    else g.r(2, 18 + arm, 4, 5, '#efe6d2').r(2, 18 + arm, 4, 1, '#c23b2a').r(3, 20 + arm, 2, 1, '#8a7a5a');
    exWideSleeve(g, {B, ...q}, D, null);
  },
  // 무당의 철릭: 허리 주름 치마, 끝이 흰 색동 소매. 고깔이면 흰 장삼과 붉은 가사
  mubok(g, {L, br, hat, sw, arm, hand, A, D, B, C, sk}) {
    const bul = hat === 'gokkal',
      belt = L.L && L.L !== '#1a1418' ? L.L : '#3a5f9e',
      S = bul ? ['#ffffff', '#efe6d2', '#ffffff', '#efe6d2', '#c23b2a'] : EX_SAEK;
    g.p([[2 + sw, 26], [8, 14], [17, 14], [22 + sw, 26]], A).p([[2 + sw, 26], [8, 14], [10, 14], [6 + sw, 26]], D).p([[9, 11], [16, 11], [17, 17], [8, 17]], A).p([[9, 11], [11, 11], [10, 17], [8, 17]], D);
    for (let i = 0; i < 4; i++) g.l(9 + i * 2.4, 18, 7 + i * 3.8 + sw, 25, i % 2 ? B : D);
    g.r(2 + sw, 25, 21, 1, bul ? '#c23b2a' : EX_GOLD);
    exDongjeong(g).r(8, 17, 9, 2, belt).r(12, 19, 1, 5, '#ffd86a').r(13, 19, 1, 4, '#d8405a');
    if (bul) g.l(9, 11, 17, 19, '#c23b2a', 2).d(12, 14, EX_GOLD).d(15, 17, EX_GOLD);
    if (C) g.r(8, 11, 2, 6, C).r(16, 11, 2, 6, C);
    if (br !== 1) g.p([[2, 20 + arm], [0, 13 + arm], [2, 10 + arm], [5, 9 + arm], [7, 11 + arm], [6, 18 + arm]], '#f4efe2').l(4, 18 + arm, 1, 12 + arm, '#c8b890').l(4, 18 + arm, 4, 10 + arm, '#c8b890').r(2, 12 + arm, 2, 2, '#d8405a').r(4, 14 + arm, 2, 2, '#3a6fd0').d(3, 15 + arm, EX_GOLD); // 뒷손의 부채
    for (let i = 0; i < 5; i++) g.r(8 - i, 12 + i, 2, 4, S[i]);
    g.r(3, 17 + arm, 2, 2, sk);
    if (hand) for (let i = 0; i < 5; i++) g.r(15 + i, 11 + i, 2, 4, S[i]);
  },
  // 구군복: 전복 아래로 드러난 동달이 소매, 남색 전대. 6차는 홍의장군의 붉은 옷
  gungunbok(g, {n, sw, arm, hand, A, D, B, C, sk}) {
    const red = n === 6,
      sl = red ? A : '#c8302a',
      sash = red ? '#7a2018' : '#3a6fb0';
    g.p([[8, 11], [18, 11], [20 + sw, 25], [6 + sw, 25]], A).p([[8, 11], [10, 11], [9 + sw, 25], [6 + sw, 25]], D).l(13, 12, 13, 25, D).l(17, 18, 18 + sw, 24, B);
    exDongjeong(g).r(7, 17, 12, 2, sash).r(12, 19, 2, 5, sash).d(12, 17, EX_GOLD).r(6 + sw, 24, 14, 1, C || EX_GOLD);
    if (red) g.p([[6, 12], [9, 11], [5 + sw, 25], [2 + sw, 24]], exDk(A, 0.2)).l(3 + sw, 24, 6, 13, exLt(A, 0.3));
    g.p([[6, 13], [9, 12], [8, 19 + arm], [5, 18 + arm]], sl);
    if (!red) g.r(6, 12, 3, 2, '#e8883a');
    g.r(5, 18 + arm, 3, 1, '#f4efe2').r(5, 19 + arm, 2, 2, sk);
    if (!hand) return;
    g.p([[17, 12], [20, 13], [21, 17], [18, 18]], sl);
    if (!red) g.r(17, 12, 3, 2, '#e8883a');
  },
  // 두정갑: 못 머리가 줄지어 보이는 갑옷, 어깨의 견철. 충무공은 남빛 전포를 걸침
  gapot(g, {L, n, sw, arm, hand, A, D, C, sk}) {
    const stud = L.A === EX_GOLD ? '#8a5a14' : '#ffd86a';
    g.p([[8, 11], [18, 11], [21 + sw, 24], [5 + sw, 24]], A).p([[8, 11], [10, 11], [8 + sw, 24], [5 + sw, 24]], D).l(13, 12, 13, 24, D);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) g.d(9 + i * 2.6 + (j % 2) + (sw * j) / 5, 13 + j * 2.4, j === 2 ? A : stud);
    g.r(5 + sw, 23, 17, 1, '#3a2430').r(5 + sw, 24, 17, 1, EX_GOLD).r(7, 17, 12, 2, '#2a1c20').r(12, 17, 3, 2, EX_GOLD).d(13, 17, '#fff2b0');
    g.e(8, 12, 2.6, 1.8, '#c9a24a').d(7, 11, '#fff2b0').e(18, 12, 2.6, 1.8, '#c9a24a').d(17, 11, '#fff2b0').r(11, 10, 5, 2, '#3a2430');
    if (C) g.r(6, 13, 2, 10, C).r(19, 14, 1, 9, C);
    if (n === 6) g.p([[5, 12], [8, 11], [6 + sw, 25], [1 + sw, 25]], '#1d3a6a').l(1 + sw, 25, 6 + sw, 25, EX_GOLD).l(5, 13, 2 + sw, 24, '#3a6fb0');
    g.p([[6, 13], [9, 13], [8, 19 + arm], [5, 18 + arm]], A).r(5, 16 + arm, 3, 3, '#6a6e7c').r(5, 16 + arm, 3, 1, '#b8bcc8').r(5, 19 + arm, 2, 2, sk);
    if (hand) g.p([[17, 13], [20, 13], [21, 17], [18, 18]], A).r(18, 15, 3, 2, '#6a6e7c');
  },
  // 짧은 저고리와 큰 치마, 옷고름과 노리개
  hanbok(g, {L, sw, arm, hand, A, D, B, T, C, sk}) {
    const s = L.L && L.L !== '#1a1418' ? L.L : '#c23b2a',
      J = C || T;
    exChima(g, sw, A, D, B, exLt(A, 0.55));
    g.p([[9, 11], [16, 11], [17, 16], [8, 16]], J).p([[9, 11], [10, 11], [10, 16], [8, 16]], exDk(J, 0.22)).l(12, 11, 14, 14, s).l(16, 11, 14, 14, s).r(13, 14, 2, 1, s).r(13, 15, 1, 6, s).r(14, 15, 1, 5, exLt(s, 0.3)).r(8, 16, 9, 1, exDk(A, 0.2)).d(16, 19, '#7fc8b0').r(16, 20, 1, 3, EX_GOLD);
    g.p([[8, 12], [10, 12], [9, 17 + arm], [6, 17 + arm]], J).r(6, 17 + arm, 3, 1, s).r(6, 18 + arm, 2, 2, sk);
    if (hand) g.p([[15, 11], [18, 12], [20, 15], [18, 17], [15, 15]], J).r(18, 14, 2, 3, s);
  },
  // 검무복: 붉은 치마 위에 전복과 남색 전대, 색동 소매. 뒷손에도 칼
  geommu(g, {sw, arm, hand, A, D, C, sk}) {
    const S = i => EX_SAEK[(i + 4) % 5];
    exChima(g, sw, '#c23b4a', '#8a2432', '#e8606a', '#ffb0b8');
    g.p([[9, 11], [16, 11], [18, 21], [7, 21]], A).p([[9, 11], [11, 11], [10, 21], [7, 21]], D).l(13, 12, 13, 21, D);
    exDongjeong(g).r(8, 16, 10, 2, '#2f5a9a').r(8, 16, 10, 1, '#5a8ad0').r(14, 18, 2, 5, '#2f5a9a').r(14, 18, 1, 5, '#5a8ad0').r(7, 20, 7, 1, C || EX_GOLD).r(16, 20, 2, 1, C || EX_GOLD);
    for (let i = 0; i < 4; i++) g.r(8 - i, 12 + i, 2, 3, S(i));
    g.r(4, 16 + arm, 2, 2, sk).l(4, 15 + arm, 1, 8 + arm, '#e8ecf4').l(3, 15 + arm, 0, 8 + arm, '#9aa2b2').r(3, 15 + arm, 3, 1, EX_GOLD).d(5, 18 + arm, '#d8405a');
    if (hand) for (let i = 0; i < 4; i++) g.r(15 + i, 11 + i, 2, 4, S(i));
  },
  // 시전 상인: 배가 나온 둥근 몸, 허리에 엽전 꾸러미
  sijeon(g, {L, sw, A, D, B, C, ...q}) {
    g.p([[8, 11], [16, 11], [20, 17], [19 + sw, 24], [6 + sw, 24], [7, 17]], A).p([[8, 11], [10, 11], [9, 17], [9 + sw, 24], [6 + sw, 24], [7, 17]], D);
    exDongjeong(g, '#efe6d2').p([[16, 13], [19, 17], [18, 21], [15, 22], [15, 14]], B).r(7, 18, 13, 2, L.L && L.L !== '#1a1418' ? L.L : '#4a3a30').l(9, 11, 8, 17, '#33507a').l(10, 11, 9, 17, '#4a6a9a');
    for (let i = 0; i < 5; i++) g.d(10 + i * 1.6, 20 + (i % 2), '#ffd86a').d(10 + i * 1.6, 21 + (i % 2), '#b07a20');
    if (C) g.r(8, 11, 2, 7, C).r(15, 11, 2, 3, C);
    exTradeArms(g, {B, ...q});
  },
  // 보부상: 짧은 저고리와 지게 멜빵
  bobusang(g, {n, sw, A, D, T, ...q}) {
    g.p([[9, 11], [16, 11], [18 + sw, 21], [7 + sw, 21]], A).p([[9, 11], [11, 11], [10 + sw, 21], [7 + sw, 21]], D);
    exDongjeong(g, '#efe6d2').r(7, 17, 11, 2, T).r(14, 19, 1, 4, T).l(9, 11, 9, 17, '#8a6a3a').l(10, 11, 10, 17, '#c8a868').l(16, 11, 16, 17, '#c8a868');
    if (n >= 3) g.l(10, 11, 17, 16, '#c23b2a');
    exTradeArms(g, q);
  },
  // 백정: 걷어 올린 소매와 굵은 팔, 가죽 앞치마, 허리의 쇠갈고리. 임꺽정은 앞치마 대신 털조끼
  baekjeong(g, {L, br, n, sw, arm, hand, A, D, T, sk, skd}) {
    g.p([[8, 11], [17, 11], [18 + sw, 22], [7 + sw, 22]], A).p([[8, 11], [10, 11], [9 + sw, 22], [7 + sw, 22]], D).l(12, 11, 14, 14, exLt(A, 0.5)).l(16, 11, 14, 14, exLt(A, 0.5));
    if (L.apron) g.p([[11, 13], [16, 13], [18 + sw, 24], [9 + sw, 24]], EX_LEATHER).p([[11, 13], [12, 13], [11 + sw, 24], [9 + sw, 24]], '#5a3420').l(11, 13, 10, 11, '#5a3420').l(16, 13, 17, 11, '#5a3420').r(8, 17, 10, 1, '#4a2a18').r(12, 19, 4, 3, '#8f5a34').r(12, 19, 4, 1, '#5a3420').d(17 + sw, 23, '#a86a40').d(13, 16, '#a86a40');
    else g.p([[8, 13], [12, 11], [10, 20], [6 + sw, 22]], '#4a3a2a').p([[14, 11], [18, 13], [19 + sw, 22], [15, 20]], '#4a3a2a').r(8, 17, 10, 2, T);
    if (br === 0 && n === 1) g.r(8, 17, 10, 1, '#c23b2a').r(9, 18, 1, 3, '#c23b2a').d(10, 18, '#e8604a'); // 칼잡이: 붉은 허리띠(처음 차림과 표의 값이 같아 이것으로 구별)
    g.r(7, 18, 1, 3, '#8a929e').l(5, 21, 7, 21, '#c8ced8').r(5, 19, 1, 2, '#c8ced8');
    g.p([[6, 12], [9, 11], [9, 14], [6, 15]], A).p([[5, 14], [8, 14], [8, 19 + arm], [5, 19 + arm]], sk).r(5, 14, 1, 5 + arm, skd).r(5, 17 + arm, 3, 1, '#efe6d2').r(5, 19 + arm, 3, 2, sk);
    if (L.item === 'cleaver2') g.p([[5, 21 + arm], [1, 20 + arm], [0, 13 + arm], [3, 12 + arm], [5, 18 + arm]], '#b8c0cc').p([[1, 20 + arm], [0, 13 + arm], [1.6, 13 + arm], [2, 20 + arm]], '#f4f8fc').r(5, 20 + arm, 2, 1, '#7a4a2a'); // 뒷손의 칼
    if (hand) g.p([[16, 11], [19, 12], [19, 15], [16, 14]], A).p([[17, 14], [20, 14], [21, 17], [18, 18]], sk).r(18, 15, 3, 1, '#efe6d2');
  },
  // 형평사(형평의 길 4~6차): 앞치마를 벗고 두루마기에 어깨띠
  hyeongpyeong(g, {sw, arm, A, D, T, sk, ...q}) {
    const band = T === EX_GOLD ? EX_GOLD : '#c23b2a';
    g.p([[8, 11], [17, 11], [19 + sw, 25], [6 + sw, 25]], A).p([[8, 11], [10, 11], [9 + sw, 25], [6 + sw, 25]], D);
    exDongjeong(g).l(14, 15, 14, 24, D).l(9, 12, 17, 19, band, 2).l(9, 11, 16, 17, exLt(band, 0.4)).p([[8, 12], [10, 12], [9, 19 + arm], [5, 19 + arm]], q.B).r(5, 19 + arm, 2, 2, sk);
    exFrontArm(g, q, null);
  }
};
const EX_LEATHER = '#7a4a2a'; // 가죽 앞치마
/* 큰 치마: 색 a, 그늘 d, 주름의 밝은 쪽 l, 밑단 h */
// prettier-ignore
function exChima(g, sw, a, d, l, h) {
  g.p([[9, 15], [16, 15], [21 + sw, 21], [22 + sw, 26], [3 + sw, 26], [4 + sw, 21]], a).p([[9, 15], [11, 15], [8 + sw, 26], [3 + sw, 26], [4 + sw, 21]], d);
  for (let i = 0; i < 4; i++) g.l(11 + i * 1.6, 16, 9 + i * 3.6 + sw, 25, i % 2 ? l : d);
  g.r(3 + sw, 25, 19, 1, h);
}
/* 상인의 두 팔 */
// prettier-ignore
function exTradeArms(g, {arm, hand, B, sk}) {
  g.p([[7, 13], [10, 13], [9, 19 + arm], [6, 18 + arm]], B).r(6, 19 + arm, 2, 2, sk);
  if (hand) g.p([[16, 12], [18, 12], [21, 15], [19, 18], [16, 16]], B);
}
/* 이 차림이 입는 옷 */
function exBodyOf({b, br, n, hat}) {
  if (hat === 'samo') return 'gwanbok';
  if (b === 'seonbi') return hat === 'jeonrip' ? 'yungbok' : 'dopo';
  if (b === 'uiwon') return br === 1 && n < 6 ? 'dokui' : 'uiwon';
  if (b === 'mudang') return hat === 'gat' ? 'dosa' : 'mubok';
  if (b === 'jangsu') return hat === 'jeonrip' ? 'gungunbok' : 'gapot';
  if (b === 'gisaeng') return br === 1 && n < 6 ? 'geommu' : 'hanbok';
  if (b === 'sangin') return br === 1 ? 'bobusang' : 'sijeon';
  return br === 1 && n >= 4 ? 'hyeongpyeong' : 'baekjeong';
}
/* 이 차림이 등에 지는 것(없으면 null) */
function exBackOf({b, br, n, hat, item}) {
  if (b === 'seonbi') return br === 1 && (n === 1 || n === 2 || n === 6) ? 'bundle' : null;
  if (b === 'uiwon') return br === 1 && n < 6 ? 'jar' : hat === 'samo' ? null : 'chest';
  if (b === 'mudang') return br === 1 && n < 6 ? 'godflags' : null;
  if (b === 'jangsu') return !n ? 'bowback' : br === 1 && n < 6 ? 'quiver' : 'cmdflags';
  if (b === 'gisaeng') return br === 1 || item === 'geomungo' ? null : 'gayageum';
  if (b === 'sangin') return br === 1 && n > 1 ? 'jige' : 'bottari';
  return br === 1 && n <= 3 ? 'gorijjak' : null;
}
/* ===== 얼굴: (10, 7)에서 폭 6칸 ===== */
// prettier-ignore
const EX_FACE = {
  seonbi(g, {br, n}) {
    exBeard(g, '#4a3630');
    if (n === 5 && br !== 1) g.r(12, 11, 4, 1, '#e8e2d6').r(13, 12, 3, 3, '#d8d0c4').r(13, 15, 2, 1, '#d8d0c4'); // 성현의 흰 수염
  },
  uiwon(g, {L, br, n}) {
    if (br === 1 && n < 6) g.r(11, 10, 5, 2, exDk(L.A, 0.25)).r(11, 10, 5, 1, exLt(L.A, 0.2)).r(12, 8, 2, 1, '#7fe07f').r(14, 8, 2, 1, '#7fe07f').d(13, 8, '#eaffea').d(15, 8, '#eaffea'); // 입을 가린 독의
    else g.d(12, 9, EX_EYE).d(15, 9, EX_EYE).r(11, 8, 2, 1, '#c8c0b0').r(12, 11, 4, 1, '#d8d0c0').r(12, 12, 4, 2, '#c4bcac').r(13, 14, 2, 1, '#c4bcac').r(10, 7, 6, 1, '#3a3036');
  },
  mudang(g, {br, hat}) {
    if (hat === 'gat') exBeard(g, br ? '#4a3630' : '#b8b0a4');
    else g.r(10, 7, 6, 1, EX_HAIR).d(12, 9, EX_EYE).d(15, 9, EX_EYE).d(12, 8, EX_EYE).d(11, 10, '#f08a90').d(15, 10, '#f08a90').r(13, 11, 2, 1, '#c8202c').d(13, 8, '#c8202c');
  },
  jangsu: g => g.r(11, 8, 2, 1, EX_EYE).r(14, 8, 2, 1, EX_EYE).d(12, 9, EX_EYE).d(15, 9, EX_EYE).r(12, 10, 4, 1, '#2a1c1c').r(10, 11, 6, 1, '#2a1c1c').r(11, 12, 4, 2, '#2a1c1c').r(12, 14, 2, 1, '#2a1c1c').d(13, 11, '#a8605a'),
  gisaeng: g => g.d(12, 9, EX_EYE).d(15, 9, EX_EYE).d(11, 8, '#5a4038').d(12, 8, '#5a4038').d(11, 10, '#f4a8a8').d(15, 10, '#f4a8a8').r(13, 11, 2, 1, '#d02838'),
  sangin(g, {br, sk, skd}) {
    if (br === 1) g.d(12, 9, EX_EYE).d(15, 9, EX_EYE).r(11, 8, 2, 1, '#3a2a22').r(13, 11, 2, 1, '#a04a40').r(10, 11, 2, 1, '#8a6a50').d(15, 11, '#8a6a50');
    else g.r(10, 8, 7, 5, sk).r(10, 8, 1, 5, skd).r(11, 9, 2, 1, EX_EYE).r(15, 9, 2, 1, EX_EYE).r(12, 11, 2, 1, '#2a1c1c').r(15, 11, 2, 1, '#2a1c1c').d(14, 10, '#e8907a').d(11, 11, '#e89a80').r(13, 12, 3, 1, '#a04a40').r(14, 13, 1, 2, '#2a1c1c'); // 웃는 눈과 팔자수염
  },
  baekjeong(g, {br, n}) {
    g.d(12, 9, EX_EYE).d(15, 9, EX_EYE).r(11, 8, 2, 1, EX_EYE).r(14, 8, 2, 1, EX_EYE);
    if (n === 6 && br !== 1) g.r(10, 10, 6, 2, '#2a1c1c').r(11, 12, 5, 3, '#2a1c1c').r(12, 15, 3, 1, '#2a1c1c').r(13, 11, 2, 1, '#a05a4a'); // 임꺽정의 덥수룩한 수염
    else if (br === 1 && n >= 4) g.r(12, 11, 4, 1, '#3a2a24').d(13, 12, '#a05a4a');
    else g.r(10, 11, 6, 1, '#7a5a44').r(11, 12, 4, 1, '#7a5a44').d(13, 11, '#a05a4a').d(10, 10, '#7a5a44').d(15, 10, '#b06a50');
  }
};
// prettier-ignore
const exBeard = (g, c) => g.d(12, 9, EX_EYE).d(15, 9, EX_EYE).d(12, 8, '#5a4038').r(13, 11, 3, 1, c).r(13, 12, 2, 2, c).d(13, 14, c);
/* 다리와 신: 든 발(up 1 = 뒤쪽, 2 = 앞쪽) */
const EX_PANTS = {
  seonbi: '#d8d0bc',
  uiwon: '#d8d0bc',
  mudang: '#efe6d2',
  jangsu: '#3a2a30',
  gisaeng: '#efe6d2',
  sangin: '#cfc2a4',
  baekjeong: '#d8cdb0'
};
const EX_SHOE = {
  seonbi: '#2a2430',
  uiwon: '#2a2430',
  mudang: '#efe6d2',
  jangsu: '#1b1620',
  gisaeng: '#d8405a',
  sangin: '#b89a5c',
  baekjeong: '#b89a5c'
};
function exLegs(g, L, up) {
  const b = L.b,
    wide = b === 'jangsu' || b === 'baekjeong' || b === 'sangin',
    skirt = b === 'mudang' || b === 'gisaeng',
    w = wide ? 4 : 3,
    pants = EX_PANTS[b],
    shoe = L.hat === 'samo' ? '#1b1620' : EX_SHOE[b]; // 관복에는 검은 목화
  (wide ? [8, 14] : skirt ? [10, 14] : [9, 14]).forEach((x0, i) => {
    const on = up === i + 1,
      x = x0 + (on ? 1 : 0),
      y = on ? -2 : 0;
    g.r(x, 21 + y, w, 5, pants).r(x, 21 + y, 1, 5, exDk(pants, 0.3));
    g.r(x, 25 + y, w + 1, 2, shoe).r(x, 27 + y, w + 1, 1, 'k');
    if (b === 'baekjeong' || b === 'sangin') g.r(x, 23 + y, w, 1, exDk(pants, 0.35)); // 행전
  });
}
function exUpper(g, L, sw, arm) {
  const {b, br} = L,
    n = L.n || 0,
    hat = b === 'sangin' && L.hat === 'tang' && !n ? 'sangtu' : L.hat, // 처음 상인은 맨상투
    A = pxMix(L.A, '#8a86a8', 0.06),
    sk = EX_SKIN[b],
    q = {L, b, br, n, hat, sw, arm, hand: !L.noarm, A, D: exDk(A, 0.3), B: exLt(A, 0.3), T: L.T || '#efe6d2'};
  q.C = L.C && L.C !== L.A ? L.C : null;
  q.sk = sk;
  q.skd = exDk(sk, 0.2);
  if (n === 5) {
    // 5차: 등 뒤의 긴 자락(기운의 색)
    const cape = [
      [7, 11],
      [17, 11],
      [22 + sw, 25],
      [2 + sw, 25]
    ];
    g.p(cape, exDk(L.aura || (b === 'baekjeong' ? '#c23b2a' : EX_GOLD), 0.5)).r(2 + sw, 25, 20, 1, L.aura || EX_GOLD);
  }
  const back = exBackOf({...q, item: L.item});
  if (back && !L.noback) EX_BACK[back](g);
  EX_BODY[exBodyOf(q)](g, q);
  exRank(g, q);
  g.r(10, 7, 6, 5, sk).r(10, 7, 1, 5, q.skd).r(11, 12, 4, 1, q.skd);
  EX_FACE[b](g, q);
  (EX_HAT[hat] || EX_HAT.gat)(g, 10, 7, L.H || '#1a1418', L.h || EX_GOLD);
  if (hat === 'gat') for (let i = 0; i < 5; i++) g.d(i < 4 ? 15 : 14, 12 + i, i % 2 ? EX_INK : '#e0903a'); // 구슬 갓끈
  if (L.noarm) return;
  if (EX_ITEM[L.item]) EX_ITEM[L.item](g, 20, 16, L);
  g.r(19, 16, 2, 2, sk);
}
/* 3~5차 옷단의 금장식, 4~5차 어깨의 금장식(6차 역사 인물에는 없음) */
function exRank(g, {b, br, n, hat, sw}) {
  if (n >= 3 && n < 6 && !(b === 'jangsu' && hat === 'helm')) {
    const y = b === 'baekjeong' && br !== 1 ? 21 : b === 'sangin' && br === 1 ? 20 : 24;
    for (let i = 0; i < 12; i += 2) g.d(7 + i + sw, y, EX_GOLD);
  }
  if ((n === 4 || n === 5) && b !== 'jangsu')
    g.r(7, 12, 3, 1, EX_GOLD).r(16, 12, 3, 1, EX_GOLD).d(8, 11, '#fff2b0').d(17, 11, '#fff2b0');
}
const exCell = c => (!c ? '.' : c.length === 1 ? c : exTok(c));
/* 한 장(글자 줄): up 든 발 · sw 자락 흔들림 · arm 뒷손 높이 · bob 윗몸이 내려온 칸 · lean 윗몸이 앞(+)뒤(-)로 옮긴 칸 · pad 양옆에 두는 빈칸 */
function exGrid(L, up = 0, sw = 0, arm = 0, bob = 0, lean = 0, small = false, pad = 0) {
  const lo = small ? new PX8() : new PX(26, 28),
    hi = small ? new PX8() : new PX(26, 28),
    {w, h} = lo,
    rows = [];
  exLegs(lo, L, up);
  exUpper(hi, L, sw, arm);
  for (let y = 0; y < h; y++) {
    let r = '';
    for (let x = -pad; x < w + pad; x++) {
      const uy = y - bob,
        ux = x - lean,
        c = (uy >= 0 && ux >= 0 && ux < w && hi.m[uy * w + ux]) || (x >= 0 && x < w && lo.m[y * w + x]);
      r += exCell(c);
    }
    rows.push(r);
  }
  return rows;
}
/* v22.4의 움직임 그림: 서 있기 · 걷기 4장 · 숨쉬기 · 앞으로 기욺 · 뒤로 젖혀짐. 양옆 한 칸은 기울 때 모자 끝·물건 끝이 옮겨 갈 자리 */
function exFrames(L, small = false) {
  const f = (up, sw, arm, bob, lean) => exGrid(L, up, sw, arm, bob, lean, small, 1);
  return {
    stand: f(0, 0, 0, 0, 0),
    walk: [f(0, 1, 0, 0, 0), f(1, 0, -1, 1, 0), f(0, -1, 0, 0, 0), f(2, 0, 1, 1, 0)],
    breathe: f(0, 0, 0, 1, 0),
    leanF: f(0, -1, 0, 0, 1),
    leanB: f(0, 1, 0, 0, -1)
  };
}
/* 견습 복돌·연이(08c AP_KIDS): 새 퇴마사 옆에 설 크기로 16×18칸. 이름표 look.b = 'kid', look.kid = 'boy'·'girl' */
// prettier-ignore
function exKid({kid}) {
  const g = new PX(16, 18), S = '#f0c8a0', SD = exDk(S, 0.2);
  if (kid === 'boy') {
    const A = '#8a6a42', D = exDk(A, 0.3), B = exLt(A, 0.3);
    g.r(5, 14, 2, 3, '#efe6d2').r(9, 14, 2, 3, '#efe6d2').r(5, 14, 1, 3, '#c8bca4').r(4, 17, 3, 1, 'k').r(9, 17, 3, 1, 'k').r(5, 16, 2, 1, '#b89a5c').r(9, 16, 2, 1, '#b89a5c'); // 바지와 짚신
    g.p([[4, 9], [11, 9], [12, 15], [3, 15]], A).p([[4, 9], [6, 9], [5, 15], [3, 15]], D).l(8, 9, 9, 11, '#fff8e8').l(11, 9, 9, 11, '#fff8e8').r(4, 12, 8, 1, '#c8a070').r(9, 13, 1, 2, '#c8a070'); // 저고리
    g.r(2, 10, 2, 4, B).r(2, 14, 2, 1, S).r(11, 10, 2, 3, B).r(12, 13, 2, 1, S); // 소매
    g.r(4, 3, 8, 6, S).r(4, 3, 1, 6, SD).r(5, 9, 6, 1, SD).d(7, 6, EX_EYE).d(10, 6, EX_EYE).d(7, 5, EX_EYE).d(10, 5, EX_EYE).d(6, 7, '#f0a090').d(11, 7, '#f0a090').r(8, 8, 2, 1, '#b85a4a'); // 얼굴
    g.r(3, 1, 9, 2, EX_HAIR).r(4, 0, 7, 1, EX_HAIR).r(3, 3, 2, 4, EX_HAIR).r(5, 3, 1, 1, EX_HAIR).r(3, 3, 9, 1, '#f4efe2').r(3, 4, 1, 1, '#c8bca0').p([[3, 3], [0, 4], [1, 6], [3, 5]], '#e0d6c0'); // 머리와 흰 수건
    g.l(3, 6, 2, 12, EX_HAIR, 2).r(1, 12, 2, 3, '#d8303a').d(1, 15, '#8a1820'); // 땋은 머리와 댕기
    g.l(13, 14, 14, 4, '#a87444').l(14, 14, 15, 4, '#6a4420').r(13, 3, 3, 1, '#c8a868'); // 작대기
  } else {
    const J = '#f0d070', C = '#d0486a', D = exDk(C, 0.32), B = exLt(C, 0.28);
    g.r(6, 16, 2, 1, '#efe6d2').r(9, 16, 2, 1, '#efe6d2').r(5, 17, 3, 1, 'k').r(9, 17, 3, 1, 'k'); // 버선과 신
    g.p([[5, 11], [11, 11], [13, 16], [3, 16]], C).p([[5, 11], [7, 11], [6, 16], [3, 16]], D).l(9, 12, 9, 15, B).l(11, 13, 12, 15, B).r(3, 16, 10, 1, '#ffb0c0'); // 치마
    g.p([[5, 9], [11, 9], [12, 12], [4, 12]], J).p([[5, 9], [6, 9], [5, 12], [4, 12]], exDk(J, 0.22)).l(7, 9, 9, 11, '#fff8e8').l(11, 9, 9, 11, '#fff8e8').d(9, 11, '#c23b2a').r(9, 12, 1, 3, '#c23b2a').r(4, 12, 8, 1, D); // 저고리와 옷고름
    g.r(2, 10, 2, 3, J).r(2, 13, 2, 1, S).r(12, 10, 2, 2, J).r(13, 11, 2, 1, S); // 소매
    g.r(4, 3, 8, 6, S).r(4, 3, 1, 6, SD).r(5, 9, 6, 1, SD).d(7, 6, EX_EYE).d(10, 6, EX_EYE).d(6, 5, EX_EYE).d(11, 5, EX_EYE).d(6, 7, '#f49a9a').d(11, 7, '#f49a9a').r(8, 8, 2, 1, '#d02838'); // 얼굴
    g.r(3, 1, 9, 2, EX_HAIR).r(4, 0, 7, 1, EX_HAIR).r(3, 3, 1, 4, EX_HAIR).r(11, 3, 1, 1, EX_HAIR).r(4, 3, 3, 1, EX_HAIR).r(9, 3, 3, 1, EX_HAIR).e(5, 1, 1.4, 1.2, '#f2a0c0').d(5, 1, '#ffe08a').d(8, 0, '#4c3c52'); // 머리와 꽃
    g.l(3, 6, 2, 12, EX_HAIR, 2).r(1, 12, 2, 3, '#d8303a').d(1, 15, '#8a1820'); // 땋은 머리와 댕기
    g.r(14, 5, 1, 6, '#c98f4e').p([[14, 3], [16, 5], [14, 7], [12, 5]], '#8fd3ff').d(14, 5, '#ffffff'); // 물방울 막대
  }
  return Array.from({length: 18}, (_, y) => g.m.slice(y * 16, y * 16 + 16).map(exCell).join(''));
}
/* 차림 표에 이름표를 단다 */
for (const cid in CHARS) {
  Object.assign(CHARS[cid].look, {b: cid, br: -1, n: 0});
  CHARS[cid].branches.forEach((B, bi) => B.tiers.forEach((t, i) => Object.assign(t.look, {b: cid, br: bi, n: i + 1})));
}
