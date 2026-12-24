/* ======================= v23.0 퇴마사 공격 모션 =======================
   설계 docs/superpowers/specs/2026-12-24-exorcist-redesign-design.md §4.3·4.4
   무기·합공·기술이 나가는 순간 퇴마사가 그 물건을 손에 들고 움직인다.
   보이기만 한다: 위력·범위·재사용 대기·판의 난수(rand·rnd)는 읽지도 바꾸지도 않는다(HM_ON을 꺼도 판이 똑같은지 hero_swing 시험이 봄).
   여럿이 한꺼번에 나가도 한 번에 하나만, 가장 오래 못 보인 것부터 보인다.
   동작: swing 휘두르기 · thrust 내지르기 · shoot 쏘기 · throw 던지기 · spin 돌리기 · up 치켜들기 · push 밀치기 · draw 활 당기기 · play 장단 치기 · kick 차 올리기
   물건은 돌려 그리지 않고(도트가 깨짐) 각도마다 도형으로 다시 칠해 둔다. 모든 셈은 「오른쪽을 볼 때」로 하고, 왼쪽을 볼 때는 거울처럼 뒤집는다.
   팔이 움직이는 값(swing~push)은 어둠 퇴마록(같은 저작자)의 것, draw·play·kick과 물건 그림은 여기서 새로 만들었다. */
let HM_ON = true; // 시험이 켜고 끔
/* 무기·합공·기술 → [동작, 손에 든 물건]. 새 무기를 넣을 때 여기나 HM_NONE에 한 줄 */
// prettier-ignore
const HM_TAB = {
  // 선비
  meok: ['swing', 'bigbrush'], byeoru: ['throw', 'inkstone'], buchae: ['swing', 'foldfan'], seochal: ['throw', 'letter'], f_pilryeok: ['throw', 'scroll'], f_yongyeon: ['swing', 'foldfan'],
  cheonja: ['up', 'bigbrush'], hunmin: ['up', 'bigbrush'], ilpil: ['swing', 'bigbrush'], geojung: ['up', 'rulerm'], mapae: ['up', 'mapaem'], orat: ['throw', 'rope'], tanhaek: ['throw', 'letter'], eomyeong: ['up', 'scroll'], bonggo: ['up', 'mapaem'],
  // 의원
  chim: ['throw', 'needles3'], buhang: ['throw', 'cup'], jakdu: ['throw', 'strawcut'], hwanyak: ['throw', 'pill'], f_hoechun: ['throw', 'needles3'], f_sahyeol: ['spin', 'strawcut'],
  gugeup: ['up', 'bookm'], tteum: ['throw', 'moxa'], bogam: ['up', 'bookm'], yakcho: ['throw', 'herbm'], tangyak: ['up', 'potm'], bisang: ['throw', 'gourdp'], dokchim: ['throw', 'needles3'], mandok: ['up', 'gourdp'], cheondok: ['throw', 'gourdp'], daechim: ['thrust', 'bigneedle'],
  // 무당
  bujeok: ['up', 'talisman'], singal: ['throw', 'singal'], bara: ['play', 'bara'], f_obanggeom: ['throw', 'singal'], f_ilwolbara: ['play', 'bara'],
  daedong: ['up', 'bells'], tojeong: ['up', 'bookm'], byeorak: ['up', 'bells'], obang: ['up', 'sflag'], chilseong: ['up', 'bells'], noegong: ['up', 'bells'], cheongi: ['up', 'compass'],
  // 장수
  hwando: ['swing', 'hwando'], pyeongon: ['spin', 'pyeongon'], deungpae: ['push'], jincheon: ['throw', 'bomb'], f_ssangryong: ['spin', 'hwando'], f_cheolbyeok: ['throw', 'bomb'],
  hakik: ['up', 'cmdflag'], chongtong: ['up', 'cmdflag'], geobuk: ['up', 'cmdflag'], jindong: ['swing', 'pyeongon'], uldolmok: ['up', 'cmdflag'], mangung: ['draw', 'bow1'], hwasalbi: ['draw', 'bow1'], ilsi: ['draw', 'bow1'], pyeonjeon: ['draw', 'bow1'], yuseong: ['draw', 'bow1'], uibyeong: ['up', 'cmdflag'],
  // 기생
  gayageum: ['play', 'gayageum'], geommu: ['spin', 'dsword'], buchaechum: ['spin', 'fan'], janggu: ['play', 'janggu'], f_sanjo: ['play', 'gayageum'], f_hwagwanmu: ['spin', 'dsword'],
  sori: ['up', 'fan'], saranga: ['up', 'fan'], jinyang: ['play', 'janggu'], deugeum: ['up', 'fan'], byeokgye: ['play', 'geomungom'], kkotbi: ['throw', 'petalm'], kalbaram: ['spin', 'dsword'], geomgi: ['swing', 'dsword'], namgang: ['up', 'ringm'],
  // 상인
  jupan: ['thrust', 'abacusm'], yeopjeon: ['throw', 'coins'], doe: ['throw', 'doem'], jige: ['swing', 'jigel'], f_cheonnyang: ['thrust', 'abacusm'], f_hanjim: ['swing', 'jigel'],
  heungjeong: ['up', 'coins'], geumnan: ['up', 'abacusm'], eoeum: ['throw', 'billm'], mangeum: ['up', 'coins'], bottari: ['throw', 'bundle'], mulmi: ['spin', 'staffm'], jangdol: ['up', 'staffm'], paldo: ['up', 'staffm'],
  // 백정
  neokal: ['throw', 'cleaver'], galgori: ['thrust', 'hookm'], gorideot: ['throw', 'basketm'], jeoulchu: ['throw', 'weightm'], f_kalgori: ['spin', 'cleaver'], f_gorichu: ['throw', 'weightm'],
  gyeol: ['swing', 'cleaver'], ssangkal: ['throw', 'cleaver'], kalhoeori: ['spin', 'cleaver'], hwangso: ['push'], pojeong: ['swing', 'cleaver'], kkeokjeong: ['spin', 'cleaver'], gorideonji: ['throw', 'basketm'], gajukchae: ['swing', 'whipm'], mongdung: ['spin', 'clubm'], jeouljil: ['up', 'scalem'], gitbal: ['up', 'hflagm'], jijipil: ['up', 'scalem'],
  // 공용
  tuho: ['throw', 'tuhom'], yut: ['throw', 'yutm'], jegi: ['kick', 'jegim'], bangul: ['up', 'bells'], hwasal: ['draw', 'bow1'], singijeon: ['shoot', 'singi'], yaktang: ['throw', 'bowlm'], f_singihwa: ['shoot', 'singi'], f_yakbang: ['up', 'bells']
};
/* 늘 돌고 있거나, 부른 이들이 알아서 싸우거나, 저절로 발동해 「나가는 순간」이 없는 것 */
// prettier-ignore
const HM_NONE = new Set(['myeongdu', 'yeon', 'mukhyang', 'gyeongguk', 'yeokjol', 'hoesaeng', 'godok', 'gut', 'jakduchum', 'jinogwi', 'gil', 'ilwol', 'sugun', 'pansori', 'ssanggeom', 'geomseon', 'gaekju', 'tongmun', 'insamgyo', 'jigehaeng']);
/* 필살기에 치켜드는 직업의 물건 */
const HM_ULT = {
  seonbi: 'bigbrush',
  uiwon: 'potm',
  mudang: 'bells',
  jangsu: 'cmdflag',
  gisaeng: 'fan',
  sangin: 'coins',
  baekjeong: 'scalem'
};
/* 등에 진 것을 꺼내 쓰는 물건 → 쓰는 동안 등에서 뺄 짐(04c의 EX_BACK) */
const HM_BACK = {bow1: 'bowback', gayageum: 'gayageum', jigel: 'jige', bundle: 'bottari'};
/* 동작의 길이(초)와 물건이 나가는 때(길이의 몇 할) */
const HM_T = {
    swing: 0.52,
    thrust: 0.46,
    shoot: 0.4,
    throw: 0.46,
    spin: 0.62,
    up: 0.6,
    push: 0.32,
    draw: 0.52,
    play: 0.6,
    kick: 0.5
  },
  HM_HIT = {
    swing: 0.42,
    thrust: 0.4,
    shoot: 0.24,
    throw: 0.46,
    spin: 0.3,
    up: 0.36,
    push: 0.3,
    draw: 0.5,
    play: 0.3,
    kick: 0.34
  };
/* 보는 쪽: 겨누는 동작(HM_AIM)은 가장 가까운 요괴 쪽, 나머지는 걷는 쪽.
   먹탄·결 따라 베기·가죽 채찍·황소 들이받기는 요괴에게 나가지만 휘두르기·밀치기라 걷는 쪽을 그대로 본다(2026-12-24 사용자 결정: 나갈 때마다 좌우로 돌지 않게) */
const HM_AIM = new Set(['throw', 'shoot', 'thrust', 'draw']),
  HM_WAY = new Set(['chim']), // 던지지만 걷는 쪽으로 나가는 것
  HM_SEE = 200; // 이 안에 요괴가 있어야 미리 준비 자세를 잡고, 그 요괴를 겨눈다
const HM_LINE = '#0b0912'; // 팔과 물건의 테두리
/* 휘두르고 돌리는 물건: 손에서 날 끝까지(화면 도트) */
const HM_LEN = {
  bigbrush: 18,
  foldfan: 15,
  strawcut: 19,
  hwando: 18,
  pyeongon: 20,
  dsword: 14,
  fan: 14,
  cleaver: 17,
  staffm: 19,
  jigel: 17,
  whipm: 22,
  clubm: 18
};
/* ===== 손에 든 물건: 손이 (0, 0), 끝이 오른쪽(+x). q.p 다각형 · q.l 선 · q.e 동그라미 ===== */
/* 고리: 색을 번갈아 n토막 */
function hmRing(q, x, y, r, cols, t, n = 12) {
  for (let i = 0; i < n; i++) {
    const a = (i * TAU) / n,
      d = ((i + 1) * TAU) / n;
    q.l(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(d) * r, y + Math.sin(d) * r, cols[i % cols.length], t);
  }
}
// prettier-ignore
const HM_ART = {
  bigbrush: q => q.l(-8, 0, 12, 0, '#a8743a', 2.4).l(-8, -1, 10, -1, '#d8a868', 1).p([[11, -2.4], [15, -2.4], [15, 2.4], [11, 2.4]], '#e8e0cc').p([[15, -3.6], [21, -4.4], [30, 0], [21, 4.4], [15, 3.6]], '#1b1620').p([[16, -2.6], [21, -3], [26, -1], [18, -0.6]], '#6a6290'),
  inkstone: q => q.p([[1, -7], [18, -7], [20, -5], [20, 5], [18, 7], [1, 7]], '#2e3040').p([[3, -5], [17, -5], [18, -4], [18, 4], [17, 5], [3, 5]], '#555a70').p([[3, -4], [9, -4], [9, 4], [3, 4]], '#0e0c16').e(5.4, -1.6, 1, '#8a90b8').l(1, -7, 18, -7, '#8a90a8', 1.2).l(12, -2, 16, 2, '#767c94', 1),
  foldfan: q => q.p([[0, 0], [17, -13], [23, -8], [26, 0], [23, 8], [17, 13]], '#f6f0de').p([[14, -11], [17, -13], [23, -8], [26, 0], [23, 8], [17, 13], [14, 11], [19, 6], [21, 0], [19, -6]], '#e8dcc0').l(0, 0, 17, -13, '#7a4a22', 1.4).l(0, 0, 23, -7, '#a8743a', 1).l(0, 0, 25, 0, '#a8743a', 1).l(0, 0, 23, 7, '#a8743a', 1).l(0, 0, 17, 13, '#7a4a22', 1.4).l(16, -5, 21, -2, '#2a2438', 1.6).l(17, 2, 20, 5, '#2a2438', 1.4).e(18, 7, 1.2, '#c23b2a').l(0, 0, -5, 3, '#c23b2a', 1.4),
  letter: q => q.p([[2, -4], [18, -4], [18, 4], [2, 4]], '#f4ead0').p([[2, 1], [18, 1], [18, 4], [2, 4]], '#d8c8a0').l(7, -4, 7, 4, '#c23b2a', 1.8).l(11, -2, 16, -2, '#4a4058', 1).e(7, 0, 1.6, '#e8604a'),
  scroll: q => q.p([[3, -6], [20, -6], [20, 6], [3, 6]], '#f8efd4').l(3, -8, 3, 8, '#8a2018', 2.4).l(20, -8, 20, 8, '#8a2018', 2.4).l(7, -3, 16, -3, '#4a4058', 1).l(7, 0, 14, 0, '#4a4058', 1).p([[13, 1.6], [17, 1.6], [17, 5], [13, 5]], '#d8302a').e(3, -8, 1.2, '#e0b048').e(20, -8, 1.2, '#e0b048'),
  rulerm: q => { q.p([[-6, -2], [28, -2], [28, 2], [-6, 2]], '#d8a850').p([[-6, 0.4], [28, 0.4], [28, 2], [-6, 2]], '#9a7030'); for (let i = 0; i < 8; i++) q.l(-2 + i * 4, -2, -2 + i * 4, i % 2 ? 0 : 1.6, '#3a2410', 1); q.p([[20, -2], [23, -2], [23, -10], [20, -10]], '#d8a850').l(22, -10, 22, -2, '#9a7030', 1); },
  mapaem: q => q.l(-2, 0, 4, 0, '#c23b2a', 1.8).e(12, 0, 8, '#8a5a14').e(12, 0, 6.8, '#e8b848').e(11, -2, 3.4, '#ffd86a').l(8, 1, 16, 1, '#7a5010', 2).l(9, 1, 8, 4, '#7a5010', 1.2).l(15, 1, 16, 4, '#7a5010', 1.2).l(15, 0, 17, -3, '#7a5010', 1.6).l(-2, 0, -7, 4, '#c23b2a', 1.4),
  rope: q => { hmRing(q, 13, 0, 6.6, ['#d8302a', '#8a2018'], 2.2); q.l(-3, 0, 7, 0, '#d8302a', 2).l(-3, 0, -9, 4, '#d8302a', 1.6).l(17, 5, 22, 8, '#d8302a', 1.6); },
  needles3: q => q.l(0, 0, 15, -7, '#dfe6f0', 1.2).l(0, 0, 18, 0, '#ffffff', 1.2).l(0, 0, 15, 7, '#aab6c8', 1.2).e(15, -7, 1, '#ffffff').e(18, 0, 1, '#ffffff').e(15, 7, 1, '#ffffff'),
  cup: q => q.p([[2, -4], [5, -6], [13, -6.4], [15, -4], [15, 4], [13, 6.4], [5, 6], [2, 4]], '#8a5430').p([[2, 0], [15, 0], [15, 4], [13, 6.4], [5, 6], [2, 4]], '#5a3218').l(4, -4, 12, -5, '#d89a60', 1.2).e(14.6, 0, 3.6, '#2a1410').e(15, 0, 2, '#ff7a3a'),
  strawcut: q => q.l(-8, 0, 3, 0, '#6a3c1c', 3).e(-8, 0, 1.8, '#3e2010').p([[3, -3], [10, -7], [22, -8], [30, -4], [32, 1], [24, 2], [12, 3], [3, 3]], '#8a92a2').p([[5, 1.6], [12, -1.6], [24, -2.4], [32, 1], [24, 2.4], [12, 3.4], [5, 3]], '#f0f4fa').e(27, -3.6, 1.2, '#3a4050'),
  pill: q => q.e(8, 0, 5, '#7a4a20').e(7.4, -0.8, 3.8, '#b8783a').e(6.4, -1.8, 1.2, '#f0c890').e(17, -4, 3, '#7a4a20').e(16.6, -4.5, 2.1, '#b8783a').e(17, 4, 3, '#7a4a20').e(16.6, 3.5, 2.1, '#b8783a'),
  moxa: q => q.p([[0, -2.4], [12, -3], [12, 3], [0, 2.4]], '#7a9a5a').l(1, -1.6, 11, -2, '#b8d08a', 1).e(13, 0, 3, '#ff7a2a').e(13.4, 0, 1.6, '#fff0a0').l(16, -2, 19, -6, '#c8c4c0', 1.4).l(19, -6, 17, -10, '#a8a4a0', 1.2),
  bookm: q => q.p([[1, -8], [17, -9], [18, 6], [2, 7]], '#2f5a9a').p([[3, -6], [16, -7], [17, 5], [4, 6]], '#f4ead0').l(5, -7, 6, 6, '#1d3a6a', 1.2).l(8, -4, 14, -4.4, '#4a4058', 1).l(8, -1, 14, -1.4, '#4a4058', 1).l(8.4, 2, 14.4, 1.6, '#4a4058', 1),
  herbm: q => q.l(0, 0, 8, -2, '#5a7a3a', 1.6).l(0, 0, 8, 2, '#5a7a3a', 1.6).e(11, -5, 3.4, '#3f9a5a').e(14, 0, 3.8, '#5fbf6a').e(11, 5, 3.4, '#3f9a5a').e(18, -3, 2, '#9af09a').e(17, 4, 1.8, '#9af09a').l(-1, -2, -1, 2, '#c23b2a', 1.8),
  potm: q => q.l(-2, 0, 6, 0, '#5a3218', 2.6).e(13, 0, 7.4, '#5a3218').e(12.4, -1, 6, '#9a5a30').e(10.6, -3, 2, '#d8955a').l(6, -5, 20, -5, '#3e2010', 2).l(20, -2, 24, -4, '#5a3218', 2).l(12, -9, 10, -13, '#e8e4dc', 1.6).l(16, -9, 18, -14, '#c8c4bc', 1.4),
  gourdp: q => q.l(-1, 0, 4, 0, '#6a4420', 2.6).e(8, 0, 3.6, '#7a4ab0').e(16, 0, 5.6, '#6a3a9a').e(14.6, -1.6, 2.6, '#a87ad8').l(11.6, -3.4, 11.6, 3.4, '#c23b2a', 1.6).e(3, -5, 1.4, '#7fe07f').e(0, -8, 1.1, '#9af09a'),
  bigneedle: q => q.l(-6, 0, 2, 0, '#e0b048', 2.4).l(-6, 0, -10, 3, '#c23b2a', 1.4).l(2, 0, 30, 0, '#f4f8ff', 1.8).l(4, 1, 27, 1, '#9ab0c8', 1).e(30, 0, 1, '#8fd3ff'),
  talisman: q => q.p([[2, -5], [20, -5], [20, 5], [2, 5]], '#ffe07a').p([[2, 2], [20, 2], [20, 5], [2, 5]], '#e0b048').l(4, 0, 18, 0, '#c8202a', 1.4).l(7, -3, 7, 3, '#c8202a', 1.4).l(12, -3, 12, 3, '#c8202a', 1.4).l(16, -3, 18, 3, '#c8202a', 1.2),
  singal: q => q.l(-3, 0, 4, 0, '#7a2018', 2.4).l(4, -3, 4, 3, '#e0b048', 1.6).p([[5, -2.4], [18, -3.4], [22, 0], [18, 2.4], [5, 2.4]], '#eef2f8').l(6, 1.2, 19, 1, '#9ab0c8', 1).l(-3, 0, -10, -5, '#ffffff', 1.4).l(-3, 0, -13, 0, '#f4efe2', 1.6).l(-3, 0, -10, 5, '#ffffff', 1.4),
  bara: q => q.e(4, 0, 2, '#c23b2a').e(12, 0, 8.6, '#8a5a14').e(12, 0, 7.4, '#f0c040').e(11, -1.4, 5, '#ffe08a').e(12, 0, 2.6, '#b07a20').e(11.4, -0.6, 1.2, '#fff8d0'),
  bells: q => {
    q.l(-5, 0, 7, 0, '#7a2018', 2.2).l(-5, 0, -9, 3, '#3a6fd0', 1.4).l(-5, 0, -10, -1, '#e0b048', 1.4);
    for (const [x, y] of [[9, -4], [9, 4], [13, 0], [14, -6], [14, 6], [18, -3], [18, 3]]) q.e(x, y, 2.6, '#b07a20').e(x - 0.4, y - 0.4, 2, '#ffd86a').e(x - 0.8, y - 0.9, 0.8, '#fff8d0');
  },
  sflag: q => q.l(-9, 0, 26, 0, '#8a5a34', 2).p([[8, 0], [25, 0], [23, 6], [25, 12], [8, 11]], '#d04030').p([[8, 0], [13, 0], [13, 11.4], [8, 11]], '#3a6fd0').p([[19, 0], [25, 0], [23, 6], [25, 12], [19, 11.6]], '#e0b048').e(28, 0, 1.8, '#e8ecf4'),
  compass: q => q.e(12, 0, 8.4, '#6a3c1c').e(12, 0, 7, '#e0b048').e(12, 0, 5, '#f4efe2').l(9, 3, 15, -3, '#c23b2a', 1.6).e(12, 0, 1.2, '#1b1620').e(4, -8, 1.2, '#8fd3ff').e(20, -9, 1.4, '#fff6d0').e(24, 2, 1, '#8fd3ff'),
  hwando: q => q.l(-6, 0, 2, 0, '#3a2a2a', 2.6).l(3, -3.4, 3, 3.4, '#e0b048', 1.8).p([[4, -1.8], [20, -2.8], [31, -6.5], [27, -1.2], [16, 1.6], [4, 1.8]], '#e8ecf4').p([[4, 0.2], [18, 0], [28, -3], [16, 1.6], [4, 1.8]], '#9aa2b2').l(-6, 0, -8, 3, '#c23b2a', 1.4),
  pyeongon: q => q.l(-9, 0, 16, 0, '#8a3a24', 2.6).l(-9, -1, 15, -1, '#c8604a', 1).e(17.6, 0, 1.6, '#e0b048').e(20.6, 1, 1.4, '#c8ced8').p([[21, -1], [23, -3.4], [33, -1], [33, 4], [23, 3]], '#5a606e').p([[23, -3.4], [33, -1], [33, 0.6], [23, -1]], '#a8b0be').e(26, 0, 1, '#f0f4fa').e(30, 1, 1, '#f0f4fa'),
  bomb: q => q.e(11, 0, 8.4, '#22242e').e(10.4, -0.6, 7, '#454a5a').e(8, -3, 2.4, '#8a92a8').p([[8, -10], [14, -10], [14, -7], [8, -7]], '#8a5a2b').l(11, -10, 14, -14, '#e8dcc0', 1.4).e(14.6, -14.6, 2.2, '#ff9a3a').e(14.6, -14.6, 1.1, '#fff6c0'),
  cmdflag: q => q.l(-9, 0, 28, 0, '#7a4a2a', 2).p([[9, 0], [27, 0], [27, 13], [18, 10], [9, 13]], '#2f5a9a').p([[9, 0], [27, 0], [27, 2.4], [9, 2.4]], '#e0b048').e(18, 6, 2.6, '#fff2b0').p([[28, -2.4], [33, 0], [28, 2.4]], '#e8ecf4'),
  bow1: q => { q.l(4, -14, 9, -10, '#d8a05a', 2).l(9, -10, 12, -3, '#a8743a', 2.6).l(12, -3, 12, 3, '#c23b2a', 2.8).l(12, 3, 9, 10, '#a8743a', 2.6).l(9, 10, 4, 14, '#d8a05a', 2).l(4, -14, 2, -16, '#1b1620', 1.8).l(4, 14, 2, 16, '#1b1620', 1.8).l(3, -15, -9, 0, '#f4efe2', 1).l(3, 15, -9, 0, '#f4efe2', 1).l(-9, 0, 21, 0, '#e8d8b0', 1.4).p([[20, -2], [25, 0], [20, 2]], '#f0f4fa').l(-9, 0, -12, -2, '#c23b2a', 1.2).l(-9, 0, -12, 2, '#c23b2a', 1.2); },
  bowh: q => { q.l(1, -15, 7, -11, '#d8a05a', 2).l(7, -11, 11, -4, '#a8743a', 2.6).l(11, -4, 11, 4, '#c23b2a', 2.8).l(11, 4, 7, 11, '#a8743a', 2.6).l(7, 11, 1, 15, '#d8a05a', 2).l(1, -15, -1, -16, '#1b1620', 1.8).l(1, 15, -1, 16, '#1b1620', 1.8).l(0, -15, -4, 0, '#f4efe2', 1).l(0, 15, -4, 0, '#f4efe2', 1).l(-4, 0, 26, 0, '#e8d8b0', 1.4).p([[25, -2], [30, 0], [25, 2]], '#f0f4fa').l(-4, 0, -7, -2, '#c23b2a', 1.2).l(-4, 0, -7, 2, '#c23b2a', 1.2); },
  bow0: q => q.l(-1, -15, 6, -12, '#d8a05a', 2).l(6, -12, 11, -4, '#a8743a', 2.6).l(11, -4, 11, 4, '#c23b2a', 2.8).l(11, 4, 6, 12, '#a8743a', 2.6).l(6, 12, -1, 15, '#d8a05a', 2).l(-1, -15, -3, -16, '#1b1620', 1.8).l(-1, 15, -3, 16, '#1b1620', 1.8).l(-1, -15, -1, 15, '#f4efe2', 1),
  dsword: q => q.l(-4, 0, 2, 0, '#7a2018', 2.4).e(-5, 0, 1.8, '#e0b048').l(3, -3, 3, 3, '#e0b048', 1.6).p([[4, -2], [18, -2], [24, 0], [18, 2], [4, 2]], '#eef2f8').l(5, 0, 21, 0, '#9ab0c8', 1).l(-5, 1, -9, 6, '#d8405a', 1.6),
  fan: q => q.p([[0, 0], [16, -13], [22, -8], [25, 0], [22, 8], [16, 13]], '#f4efe2').p([[13, -10], [16, -13], [22, -8], [25, 0], [22, 8], [16, 13], [13, 10], [18, 6], [20, 0], [18, -6]], '#e87aa8').l(0, 0, 16, -12, '#a8743a', 1).l(0, 0, 22, -6, '#a8743a', 1).l(0, 0, 24, 0, '#a8743a', 1).l(0, 0, 22, 6, '#a8743a', 1).l(0, 0, 16, 12, '#a8743a', 1),
  ringm: q => { q.e(3, 0, 2.4, '#f4d0b2').l(1, -2.4, 1, 2.4, '#e0b048', 1.6).l(4, -2, 4, 2, '#ffe08a', 1.4); for (const [x, y, r] of [[9, -4, 1.4], [13, 1, 1.8], [10, 6, 1.2], [18, -3, 1.2], [19, 5, 1]]) q.l(x - r * 1.6, y, x + r * 1.6, y, '#ffe08a', 0.9).l(x, y - r * 1.6, x, y + r * 1.6, '#ffe08a', 0.9).e(x, y, r * 0.6, '#ffffff'); },
  petalm: q => { for (const [x, y, c] of [[4, 0, '#ff9ac0'], [9, -4, '#ffd0e0'], [10, 3, '#e87aa8'], [15, -1, '#ff9ac0'], [16, -7, '#ffd0e0'], [17, 5, '#ffd0e0'], [22, 1, '#e87aa8']]) q.e(x, y, 2, c).e(x - 0.6, y - 0.6, 0.8, '#fff4f8'); },
  gayageum: q => { q.p([[-16, -5], [18, -5], [22, -3], [22, 3], [18, 5], [-16, 5]], '#8a5424').p([[-16, 1], [22, 1], [22, 3], [18, 5], [-16, 5]], '#5a3014').l(-15, -3.4, 20, -3, '#f4efe2', 0.9).l(-15, -1, 21, -0.8, '#f4efe2', 0.9).l(-15, 1.4, 20, 1.4, '#f4efe2', 0.9); for (let i = 0; i < 5; i++) q.p([[-9 + i * 6, -3], [-7 + i * 6, -3], [-8 + i * 6, 2]], '#e8c878'); q.p([[-18, -5], [-15, -5], [-15, 5], [-18, 5]], '#e0b048'); },
  geomungom: q => { q.p([[-16, -4.6], [20, -4.6], [22, 0], [20, 4.6], [-16, 4.6]], '#5a2e14').p([[-16, 1], [22, 1], [20, 4.6], [-16, 4.6]], '#3a1a0a').l(-15, -2.4, 20, -2.4, '#f4efe2', 1).l(-15, 0, 21, 0, '#f4efe2', 1); for (let i = 0; i < 6; i++) q.p([[-8 + i * 3.4, -3.4], [-7 + i * 3.4, -3.4], [-7 + i * 3.4, 2], [-8 + i * 3.4, 2]], '#c8a060'); q.e(-16, 0, 2, '#e0b048'); },
  janggu: q => q.p([[-17, -9], [-13, -8], [-4, -3.4], [4, -3.4], [13, -8], [17, -9], [17, 9], [13, 8], [4, 3.4], [-4, 3.4], [-13, 8], [-17, 9]], '#b8402a').p([[-14, 2], [-4, 1], [4, 1], [14, 2], [14, 8], [4, 3.4], [-4, 3.4], [-14, 8]], '#7a2414').p([[-13, -8], [-5, -3.4], [-5, -1.4], [-13, -5]], '#e8705a').p([[13, -8], [5, -3.4], [5, -1.4], [13, -5]], '#e8705a').p([[-19, -10], [-15, -10], [-15, 10], [-19, 10]], '#f8f0d8').p([[15, -10], [19, -10], [19, 10], [15, 10]], '#f8f0d8').l(-15, -10, -15, 10, '#c8b088', 1.2).l(15, -10, 15, 10, '#c8b088', 1.2).p([[-2, -4], [2, -4], [2, 4], [-2, 4]], '#ffe08a'),
  abacusm: q => { q.p([[0, -7], [24, -7], [24, 7], [0, 7]], '#6a3c1c').p([[2, -5], [22, -5], [22, 5], [2, 5]], '#1e120c').l(2, -1.4, 22, -1.4, '#a87844', 1.4); for (let i = 0; i < 5; i++) { q.l(4 + i * 4, -5, 4 + i * 4, 5, '#a87844', 0.8).e(4 + i * 4, -3.2, 1.6, '#ffd86a').e(4 + i * 4, 1 + (i % 2), 1.6, '#ffd86a').e(4 + i * 4, 4, 1.4, '#e0b048'); } },
  coins: q => { for (const [x, y] of [[4, 0], [9, -3], [13, 1], [18, -2]]) q.e(x, y, 3.4, '#a8741c').e(x - 0.3, y - 0.5, 2.8, '#ffd040').p([[x - 1, y - 1.2], [x + 1, y - 1.2], [x + 1, y + 0.8], [x - 1, y + 0.8]], '#5a3a0c'); },
  doem: q => q.l(-4, 0, 3, 0, '#8a5a34', 2.4).p([[3, -7], [16, -7], [18, 7], [1, 7]], '#a8743a').p([[3, -7], [16, -7], [16.4, -4], [2.6, -4]], '#d8a868').p([[4, -6], [15, -6], [15, -9], [9, -11], [4, -9]], '#fffaf0').e(20, -9, 1.2, '#fffaf0').e(23, -5, 1.2, '#fffaf0').e(21, -13, 1, '#fffaf0').l(1.6, 3, 17.6, 3, '#6a4420', 1),
  jigel: q => q.l(-6, -3, 24, -3, '#8a5a34', 2.2).l(-6, 4, 24, 4, '#6a4420', 2.2).l(2, -4, 2, 5, '#8a5a34', 1.8).l(12, -4, 12, 5, '#8a5a34', 1.8).p([[6, -13], [22, -12], [23, -4], [5, -4]], '#c8a868').l(11, -13, 11, -4, '#7a5a2a', 1.4).l(18, -12, 18, -4, '#7a5a2a', 1.4).e(27, 0, 4, '#8a3a24').e(26, -1.4, 1.6, '#d8705a'),
  billm: q => q.p([[1, -5], [18, -6], [19, 5], [2, 6]], '#f0e4c0').l(4, -2, 11, -2.4, '#4a4058', 1).l(4, 1, 10, 0.6, '#4a4058', 1).p([[12, -3], [17, -3.2], [17, 2], [12, 2.2]], '#d8302a').p([[13.2, -1.6], [15.8, -1.8], [15.8, 0.6], [13.2, 0.8]], '#f0e4c0'),
  bundle: q => q.l(-3, 0, 4, 0, '#4a6a9a', 2.6).e(13, 0, 8.6, '#33507a').e(12.4, -0.8, 7, '#4a6a9a').e(10, -3.4, 2.6, '#7a9aca').l(5, -4, 21, 4, '#2a4060', 1.2).e(4, -2, 2.2, '#7a9aca').e(4, 2, 2.2, '#33507a').e(15, 3, 1, '#efe6d2').e(17, -2, 1, '#efe6d2').e(10, 3, 1, '#efe6d2'),
  staffm: q => q.l(-14, 0, 26, 0, '#a87444', 2.6).l(-14, 1, 26, 1, '#6a4420', 1).p([[26, -2.4], [32, 0], [26, 2.4]], '#c8ced8').l(-14, 0, -17, -4, '#c8a868', 1.8).l(-14, 0, -17, 4, '#c8a868', 1.8),
  cleaver: q => q.l(-6, 0, 2, 0, '#7a4a2a', 3).p([[2, -2], [5, -7], [24, -8.5], [29, -5], [28, 3.5], [6, 4], [2, 2]], '#c8ced8').p([[6, 1], [28, 0], [28, 3.5], [6, 4]], '#f4f8fc').p([[5, -7], [24, -8.5], [26, -7], [6, -5]], '#7a8290').e(23, -4, 1.4, '#3a4250'),
  hookm: q => q.l(-5, 0, 6, 0, '#7a4a2a', 2.6).l(6, 0, 20, 0, '#c8ced8', 2.4).l(20, 0, 25, -3, '#c8ced8', 2.4).l(25, -3, 25, -8, '#e8ecf4', 2.2).l(25, -8, 20, -10, '#e8ecf4', 2).l(20, -10, 17, -7, '#ffffff', 1.6).e(-5, 0, 1.6, '#c23b2a'),
  basketm: q => { hmRing(q, 12, 0, 9, ['#c8a868', '#8a6a3a'], 2.6, 16); hmRing(q, 12, 0, 6, ['#8a6a3a', '#e8d09a'], 1.6, 12); q.l(5, -5, 19, 5, '#c8a868', 1.2).l(5, 5, 19, -5, '#c8a868', 1.2); },
  weightm: q => q.l(-3, 0, 6, 0, '#c8a868', 1.8).e(8, 0, 2.4, '#8a92a2').p([[9, -4], [12, -7], [21, -7], [24, -4], [24, 4], [21, 7], [12, 7], [9, 4]], '#3a404e').p([[11, -5], [20, -5.6], [21, -3], [12, -2.4]], '#7a8496').l(16, -3, 16, 4, '#c8ced8', 1.4).l(13, 0, 20, 0, '#c8ced8', 1.4),
  whipm: q => q.l(-5, 0, 5, 0, '#5a3420', 3).l(5, 0, 14, -4, '#8a5a34', 2.2).l(14, -4, 22, 1, '#a87444', 1.8).l(22, 1, 30, -4, '#a87444', 1.6).l(30, -4, 36, 0, '#d8a868', 1.2),
  clubm: q => q.l(-5, 0, 8, 0, '#7a4e2a', 2.6).p([[7, -2], [15, -5], [27, -6], [31, 0], [27, 6], [15, 5], [7, 2]], '#9a6a3a').p([[7, 0.4], [30, 1.4], [27, 6], [15, 5], [7, 2]], '#6a4420').e(18, -2, 1.2, '#d8a868').e(24, 2, 1.2, '#4a2a14').e(24, -3, 1, '#d8a868'),
  scalem: q => q.l(-3, 0, 3, 0, '#a8741c', 2).l(3, -14, 3, 14, '#e8b848', 2.2).l(3, -13, 12, -13, '#c8bca4', 1).l(3, 13, 12, 13, '#c8bca4', 1).p([[12, -18], [15, -18], [15, -8], [12, -8]], '#ffd86a').p([[12, 8], [15, 8], [15, 18], [12, 18]], '#ffd86a').e(3, 0, 2, '#fff2b0'),
  hflagm: q => q.l(-10, 0, 28, 0, '#7a4a2a', 2).p([[10, 0], [27, 0], [27, 14], [10, 14]], '#c23b2a').p([[10, 11.6], [27, 11.6], [27, 14], [10, 14]], '#8a2018').l(13, 4, 24, 4, '#fff6e0', 1.6).l(18.5, 3, 18.5, 11, '#fff6e0', 1.6).e(13.4, 7.4, 1.4, '#fff6e0').e(23.6, 7.4, 1.4, '#fff6e0').e(30, 0, 2, '#e0b048'),
  tuhom: q => q.l(-9, 0, 22, 0, '#c98f4e', 1.6).p([[21, -2.4], [29, 0], [21, 2.4]], '#e8ecf4').p([[-13, -4], [-5, -0.8], [-5, 0.8], [-13, 4], [-10, 0]], '#c23b2a').l(-10, 0, -5, 0, '#ffe08a', 1),
  yutm: q => { for (const [y, c, d] of [[-7, '#e8d09a', '#8a5a2b'], [-2.4, '#d8b878', '#6a4420'], [2.4, '#e8d09a', '#8a5a2b'], [7, '#d8b878', '#6a4420']]) { q.l(2, y * 0.5, 20, y, c, 2.4).l(3, y * 0.5 + 1, 19, y + 1, d, 0.9); for (const x of [8, 12, 16]) q.l(x - 0.7, (y * x) / 20 - 0.7, x + 0.7, (y * x) / 20 + 0.7, '#3a2410', 0.9); } },
  jegim: q => q.e(2, 0, 2.6, '#a8741c').e(1.6, -0.6, 1.7, '#ffd86a').l(3, 0, 12, -5, '#ff7a9a', 1.8).l(3, 0, 14, -2, '#ffe08a', 1.8).l(3, 0, 14, 2, '#7fd0f0', 1.8).l(3, 0, 12, 5, '#8fe08a', 1.8),
  singi: q => q.p([[-7, -3], [17, -3.4], [17, 3.4], [-7, 3]], '#a8743a').p([[-7, 0.4], [17, 0.4], [17, 3.4], [-7, 3]], '#6a4420').l(-3, -3, -3, 3, '#c23b2a', 1.8).l(12, -3.2, 12, 3.2, '#c23b2a', 1.8).e(17, 0, 2.6, '#1a1014').l(17, -1.4, 26, -1.4, '#e8d8b0', 1.2).l(17, 1.4, 25, 1.4, '#e8d8b0', 1.2).p([[25, -3], [30, -1.4], [25, 0]], '#e8ecf4').e(22, 0, 2, '#ff9a3a'),
  bowlm: q => q.p([[1, -7], [4, -7], [8, -5], [10, 0], [8, 5], [4, 7], [1, 7]], '#efe6d2').p([[4, -6], [7, -4], [8.6, 0], [7, 4], [4, 6], [5.6, 0]], '#c8bca0').e(14, -3, 2.4, '#7a4a20').e(18, 1, 2, '#9a6030').e(15, 4, 1.8, '#7a4a20').e(22, -3, 1.5, '#9a6030').e(13.4, -3.8, 0.8, '#e0a868')
};
const HM_K = 0.62, // 물건 그림의 배율
  HM_C = 36, // 물건 그림 한가운데(손)
  HM_N = 48, // 한 바퀴를 몇 각도로 나누나
  HM_SPR = {}; // 물건 + 각도 → 그림. 처음 쓸 때 한 장만 만든다(물건마다 많아야 48장)
function hmSpr(art, a) {
  const i = ((Math.round((a / TAU) * HM_N) % HM_N) + HM_N) % HM_N,
    key = art + i;
  if (HM_SPR[key]) return HM_SPR[key];
  const c = new SPX(HM_C * 2, HM_C * 2, HM_K),
    C = Math.cos((i / HM_N) * TAU),
    S1 = Math.sin((i / HM_N) * TAU),
    at = (x, y) => [HM_C + x * C - y * S1, HM_C + x * S1 + y * C];
  const q = {
    p: (l, k) => (
      c.p(
        l.map(([x, y]) => at(x, y)),
        k
      ),
      q
    ),
    l: (x0, y0, x1, y1, k, t) => (c.l(...at(x0, y0), ...at(x1, y1), k, t), q),
    e: (x, y, r, k) => {
      const [X, Y] = at(x, y);
      c.e(X - r, Y - r, X + r, Y + r, k);
      return q;
    }
  };
  HM_ART[art](q);
  const n = c.paint(HM_LINE);
  let f = null;
  return (HM_SPR[key] = {
    w: n.width,
    hgt: n.height,
    pad: 0,
    n,
    get f() {
      return f || (f = flipCanvas(n));
    }
  });
}

/* ===== 언제 무엇을 보일지 ===== */
const hmOf = id => HM_TAB[id] || null;
/* 준비 자세를 시작할 때(나가기 몇 초 전) */
const hmLead = m => HM_HIT[m] * HM_T[m];
/* 무기 하나를 돌린 뒤: 재사용 대기(w.t)가 다시 찼으면 나간 것(used), 준비할 때가 됐거나 0.1초 안에 되면 곧 나갈 것(soon에 [이름, 남은 시간]) */
function hmSee(w, t0, used, soon) {
  const m = hmOf(w.id),
    out = w.t > (t0 || 0) + 0.05;
  if (!m) return;
  if (w.id === 'bujeok' && out !== !!w.on) return; // 부적은 나타날 때도 사라질 때도 대기가 다시 찬다 → 나타날 때만
  if (w.id === 'deungpae') {
    if (!G.hm && hmTouch(w)) used.push(w.id);
  } else if (out) used.push(w.id);
  else if (w.t > 0 && w.t <= hmLead(m[0]) + 0.1) soon.push([w.id, w.t]);
}
/* 등패는 늘 앞에 서 있어 나가는 순간이 없다 → 방패가 요괴에 닿을 때 밀친다 */
const HM_NEAR = [];
const hmTouch = w => (w.shields || []).some(([x, y, , r]) => near(x, y, r, HM_NEAR).length > 0);
/* 이 장면에 나간 것과 곧 나갈 것 가운데 하나를 골라 보인다 */
function hmPick(used, soon) {
  if (!HM_ON || !(used.length || soon.length)) return;
  const M = G.hm;
  if (M && (M.lock || 1 - M.t / M.max < (M.m === 'play' ? 0.72 : Math.min(0.78, HM_HIT[M.m] + 0.3)))) return; // 하던 동작을 거두는 중부터 다음 동작
  if (soon.length && !nearest(G.P.x, G.P.y, HM_SEE)) soon = [];
  const L = G.hmLast;
  let id = null,
    left = 0;
  for (const [k, t] of [...soon, ...used.map(k => [k, 0])]) {
    if (L[k] && G.time - L[k] < 0.3) continue; // 미리 시작한 동작을 나가는 순간에 되풀이하지 않게
    if (id === null || (L[k] || 0) < (L[id] || 0)) {
      id = k;
      left = t;
    }
  }
  if (id === null || left > hmLead(hmOf(id)[0])) return; // 오래 못 보인 것이 곧 준비할 참이면, 먼저 온 것에 자리를 내주지 않고 기다린다
  L[id] = G.time + 0.001; // 0은 「아직 안 보임」
  heroMotion(id, ...hmOf(id));
  G.hm.t = G.hm.max - Math.max(0, hmLead(G.hm.m) - left); // 이미 나갔으면 준비 자세를 건너뛴다
}
/* 동작 시작. long을 주면 그 길이로, 끝날 때까지 다른 동작이 끼어들지 못한다(필살기) */
function heroMotion(id, m, art, long) {
  if (!HM_ON) return;
  const P = G.P,
    old = G.hm && hmPose(G.hm),
    e = HM_AIM.has(m) && !HM_WAY.has(id) ? nearest(P.x, P.y, HM_SEE) : null,
    s = e ? Math.sign(e.x - P.x) || P.face || 1 : 0, // 겨눈 쪽. 0이면 걷는 쪽(hmSide)
    a = e ? Math.atan2(e.y - P.y, Math.abs(e.x - P.x)) : 0, // 겨누는 높이(오른쪽을 볼 때)
    max = long || HM_T[m];
  G.hm = {id, m, art, s, a, t: max, max, lock: !!long, from: null};
  if (old && old.s === hmSide(G.hm)) G.hm.from = old;
}
/* 지금 보는 쪽: 겨눈 쪽을 지키고, 겨누지 않는 동작은 도중에 돌아서면 함께 돌아선다 */
const hmSide = M => M.s || G.P.face || 1;
function hmTick(dt) {
  if (G.hm && (G.hm.t -= dt) <= 0) G.hm = null;
}

/* ===== 자세 ===== */
const hmEase = (x, a, z) => {
  const v = clamp((x - a) / (z - a), 0, 1);
  return v * v * (3 - 2 * v);
};
/* 열쇠 자세 [[때, 값, 빠르기]...] 사이를 잇는다. 빠르기: 0 부드럽게 · 1 점점 빨라짐(내려칠 때) · 2 점점 느려짐(멈출 때) */
function hmKey(p, K) {
  let i = 0;
  while (i < K.length - 2 && p > K[i + 1][0]) i++;
  const [t0, v0] = K[i],
    [t1, v1, q] = K[i + 1],
    v = clamp((p - t0) / (t1 - t0), 0, 1);
  return v0 + (v1 - v0) * (q === 1 ? v * v : q === 2 ? 1 - (1 - v) * (1 - v) : v * v * (3 - 2 * v));
}
const HM_REST = 0.95; // 팔을 내린 각도(아래가 +)
/* 동작마다: arm 팔 각도 · wr 손목(물건이 팔보다 뒤처졌다가 앞서는 만큼) · len 팔 길이 · bx·by 몸이 앞뒤·위아래로 */
// prettier-ignore
const HM_POSE = {
  swing: {
    arm: [[0, HM_REST], [0.26, -2.15, 2], [0.34, -2.3], [0.48, 0.35, 1], [0.62, 0.95, 2], [1, HM_REST]],
    wr: [[0, 0], [0.26, -0.7, 2], [0.4, -0.55], [0.52, 0.3, 1], [0.64, 0.45, 2], [1, 0.1]],
    len: [[0, 5], [0.3, 4.5], [0.48, 7.5, 1], [0.66, 6.5], [1, 5]],
    bx: [[0, 0], [0.28, -1.6, 2], [0.48, 2.4, 1], [0.7, 1.8], [1, 0]],
    by: [[0, 0], [0.3, -1, 2], [0.48, 1, 1], [0.64, 0.6], [1, 0]]
  },
  thrust: {
    arm: [[0, 0.5], [0.26, 0.25, 2], [0.42, 0, 1], [0.62, 0], [1, 0.5]],
    wr: [[0, 0.2], [0.26, -0.15], [0.42, 0, 1], [1, 0.2]],
    len: [[0, 5], [0.28, 0.5, 2], [0.42, 9, 1], [0.58, 8.5], [1, 5]],
    bx: [[0, 0], [0.28, -2, 2], [0.42, 3, 1], [0.6, 2.6], [1, 0]],
    by: [[0, 0], [0.28, 0.6], [0.42, 0, 1], [1, 0]]
  },
  shoot: {
    arm: [[0, 0.6], [0.2, 0, 2], [0.25, 0], [0.34, -0.4, 2], [0.62, 0.08], [0.78, 0], [1, 0.6]],
    wr: [[0, 0.15], [0.2, 0], [0.34, -0.15, 2], [0.6, 0], [1, 0.15]],
    len: [[0, 5], [0.2, 6.5], [0.25, 6.5], [0.32, 3, 2], [0.62, 6], [1, 5]],
    bx: [[0, 0], [0.2, 0.6], [0.25, 0.6], [0.34, -2, 2], [0.7, 0], [1, 0]],
    by: [[0, 0], [0.34, -0.4], [0.6, 0], [1, 0]]
  },
  throw: {
    arm: [[0, HM_REST], [0.28, -2.3, 2], [0.34, -2.4], [0.5, 0, 1], [0.66, 0.9, 2], [1, HM_REST]],
    wr: [[0, 0], [0.3, -0.5, 2], [0.48, 0.1, 1], [1, 0]],
    len: [[0, 5], [0.3, 4.5], [0.48, 8, 1], [0.66, 6], [1, 5]],
    bx: [[0, 0], [0.3, -1.6, 2], [0.5, 2.2, 1], [0.7, 1.4], [1, 0]],
    by: [[0, 0], [0.3, -0.6], [0.5, 0.6, 1], [1, 0]]
  },
  spin: {
    arm: [[0, HM_REST], [0.18, HM_REST + 0.7, 2], [0.28, HM_REST - 0.4, 1], [0.8, HM_REST - TAU], [1, HM_REST - TAU]],
    wr: [[0, 0], [0.2, 0.3], [0.34, 0.4], [0.8, 0.25], [1, 0]],
    len: [[0, 5], [0.3, 6.5], [0.75, 6.5], [1, 5]],
    bx: [[0, 0], [0.2, -1], [0.4, 1], [0.6, -1], [0.8, 0.6], [1, 0]],
    by: [[0, 0], [0.3, -1], [0.7, -0.6], [1, 0]]
  },
  up: {
    arm: [[0, HM_REST], [0.1, HM_REST + 0.25], [0.34, -1.75, 2], [0.46, -1.5], [0.74, -1.55], [1, HM_REST]],
    wr: [[0, 0], [0.3, -0.35], [0.46, 0], [0.74, 0], [1, 0.1]],
    len: [[0, 5], [0.1, 4], [0.34, 8.5, 2], [0.74, 8], [1, 5]],
    bx: [[0, 0], [1, 0]],
    by: [[0, 0], [0.12, 1, 2], [0.34, -1.6, 2], [0.74, -1], [1, 0]]
  },
  push: { // 팔은 몸 그림 그대로, 몸만 앞으로
    arm: [[0, HM_REST], [1, HM_REST]],
    wr: [[0, 0], [1, 0]],
    len: [[0, 5], [1, 5]],
    bx: [[0, 0], [0.3, 3, 1], [0.5, 2.6], [1, 0]],
    by: [[0, 0], [0.3, 0.6], [1, 0]]
  },
  draw: { // 팔을 뻗어 겨누고, 시위를 당겼다가 놓는다
    arm: [[0, 0.7], [0.2, -0.12, 2], [0.5, 0], [0.56, -0.12, 2], [0.8, 0], [1, 0.7]],
    wr: [[0, 0.1], [0.2, 0.12], [0.5, 0], [0.56, 0.12, 2], [0.8, 0], [1, 0.1]],
    len: [[0, 4], [0.2, 6], [0.5, 6.6], [0.56, 5.6, 2], [0.8, 6], [1, 4]],
    bx: [[0, 0], [0.3, -1.4, 2], [0.5, -1.8], [0.58, 0.6, 1], [1, 0]],
    by: [[0, 0], [0.4, 0.4], [0.56, -0.5], [1, 0]]
  },
  play: { // 악기는 품에 두고 손이 두 번 오르내린다(손은 hmPlay가 그림)
    arm: [[0, 0.8], [0.16, -0.7, 2], [0.3, 0.75, 1], [0.46, -0.5, 2], [0.6, 0.75, 1], [0.76, -0.1, 2], [1, 0.8]],
    wr: [[0, 0], [1, 0]],
    len: [[0, 5], [0.16, 6], [0.3, 6.5, 1], [0.6, 6.5], [1, 5]],
    bx: [[0, 0], [0.3, 0.8], [0.6, -0.6], [1, 0]],
    by: [[0, 0], [0.16, -0.8], [0.3, 0.9, 1], [0.46, -0.6], [0.6, 0.9, 1], [1, 0]]
  },
  kick: { // 발로 차 올린다(팔과 제기는 hmKick이 그림)
    arm: [[0, 0.9], [0.34, 0.1, 2], [0.7, 0.2], [1, 0.9]],
    wr: [[0, 0], [1, 0]],
    len: [[0, 5], [0.34, 6], [1, 5]],
    bx: [[0, 0], [0.3, -0.8], [1, 0]],
    by: [[0, 0], [0.16, 0.8], [0.34, -1.6, 2], [0.6, -0.8], [1, 0]]
  }
};
/* p 때의 팔(오른쪽을 볼 때): arm 팔 각도 · a 물건 각도 · len 팔 길이. 겨누는 동작은 요괴가 있는 높이만큼 기운다(던지기는 머리 위로 넘기므로 그대로) */
function hmArm(M, p) {
  const K = HM_POSE[M.m],
    arm = (M.m === 'throw' ? 0 : M.a) + hmKey(p, K.arm);
  return {arm, a: arm + hmKey(p, K.wr), len: hmKey(p, K.len)};
}
function hmPose(M) {
  const p = 1 - M.t / M.max,
    K = HM_POSE[M.m],
    q = hmArm(M, p),
    F = M.from,
    v = F ? 1 - hmEase(p, 0, 0.2) : 0; // 하던 자세에서 이어서
  let bx = hmKey(p, K.bx),
    by = hmKey(p, K.by);
  if (v > 0) {
    const turn = (x, y) => x + Math.atan2(Math.sin(y - x), Math.cos(y - x)) * v; // 가까운 쪽으로 돌아서
    q.arm = turn(q.arm, F.arm);
    q.a = turn(q.a, F.a);
    q.len += (F.len - q.len) * v;
    bx += (F.bx - bx) * v;
    by += (F.by - by) * v;
  }
  const back = M.m !== 'up' && Math.sin(q.arm) < -0.35 && Math.cos(q.arm) < 0.1; // 어깨 뒤로 넘긴 동안은 몸 뒤에 그림
  return {...q, p, s: hmSide(M), bx, by, back, on: !(M.m === 'throw' && p > 0.5)};
}
/* 어깨 → 손(화면 좌표) */
function hmHand(q, x, y, k) {
  const sx = x + q.s * 2.5 * k,
    sy = y - 11.5 * k;
  return {sx, sy, hx: sx + q.s * Math.cos(q.arm) * q.len * k, hy: sy + Math.sin(q.arm) * q.len * k};
}

/* ===== 그리기 ===== */
/* 동작하는 동안의 몸: 앞팔과 그 손에 든 물건을 빼고(noarm), 등에 진 것을 꺼내 쓰면 그것도 뺀다. 나머지는 평소와 한 칸도 다르지 않다 */
function hmFrames(L, M) {
  if (M.m === 'push') return heroFrames(L);
  const own = HM_BACK[M.art];
  return heroFrames({...L, noarm: 1, noback: own && own === exBackOf(L) ? 1 : 0});
}
/* 앞소매의 두 토막 색 [어깨 쪽, 손 쪽]: 입은 옷(04c exBodyOf)마다 */
const HM_CUFF = {
  baekjeong: L => [exDk(EX_SKIN[L.b], 0.15), exLt(EX_SKIN[L.b], 0.1)], // 걷어 올린 맨팔
  mubok: L => (L.hat === 'gokkal' ? ['#e8e0cc', '#ffffff'] : ['#3a6fd0', '#e0b048']),
  geommu: () => ['#d8405a', '#3a6fd0'],
  hanbok: L => [exDk(L.C && L.C !== L.A ? L.C : L.T || '#efe6d2', 0.12), L.L || '#c23b2a'],
  gungunbok: (L, A) => (L.n === 6 ? [A, exLt(A, 0.14)] : ['#c8302a', '#e0503a']),
  gapot: (L, A) => [exDk(A, 0.1), '#8a8e9c']
};
function hmSleeve(sx, sy, hx, hy, k) {
  const L = playerLook(),
    A = pxMix(L.A, '#8a86a8', 0.06),
    cuff = HM_CUFF[exBodyOf(L)],
    [c0, c1] = cuff ? cuff(L, A) : [exDk(A, 0.16), exLt(A, 0.14)],
    n = Math.max(2, Math.ceil(Math.hypot(hx - sx, hy - sy) / k));
  for (const w of [4, 2])
    for (let i = 0; i <= n; i++) {
      b.fillStyle = w === 4 ? HM_LINE : i > n * 0.5 ? c1 : c0;
      b.fillRect(R(sx + ((hx - sx) * i) / n - (w * k) / 2), R(sy + ((hy - sy) * i) / n - (w * k) / 2), w * k, w * k);
    }
}
function hmPalm(x, y, k) {
  b.fillStyle = EX_SKIN[playerLook().b];
  b.fillRect(R(x - k), R(y - k), 2 * k, 2 * k);
}
/* 물건: 손이 (x, y)에 오게. a는 오른쪽을 볼 때의 각도, 왼쪽(s < 0)이면 뒤집은 그림 */
function hmItem(art, a, x, y, s, k) {
  const spr = hmSpr(art, a);
  drawSpr(spr, x, y + (spr.hgt * k) / 2, s < 0, false, k);
}
/* 휘두른 자국과 빛점: 절약 모드에서는 그리지 않고, 「내 기술 효과 진하기」를 따른다 */
function hmGlow(draw) {
  if (LOW) return;
  fxLayer(() => {
    draw();
    b.globalAlpha = 1;
  });
}
/* 몸 앞(front)이나 뒤에 팔·물건·자국을 그린다. (x, y) = 발, q = hmPose(M) */
function drawHeroMotion(M, q, x, y, k, front) {
  if (M.m === 'push') return;
  if (M.m === 'play' || M.m === 'kick') {
    if (front) (M.m === 'play' ? hmPlay : hmKick)(M, q, x, y, k);
    return;
  }
  if (q.back === front) return;
  const {p, s} = q,
    H = hmHand(q, x, y, k),
    A = s > 0 ? q.a : Math.PI - q.a; // 화면에서의 물건 각도
  if (M.m === 'swing' || M.m === 'spin') hmGlow(() => hmTrail(M, q, x, y, k));
  if (M.m === 'thrust' && p > 0.34 && p < 0.7)
    hmGlow(() => {
      // 앞으로 뻗는 두 줄
      b.globalAlpha = 0.6 * (1 - hmEase(p, 0.42, 0.7));
      b.fillStyle = '#fff6d8';
      for (let i = 0; i < 9; i++)
        for (const w of [-2.4, 2.4]) {
          const d = i * 2 - 4;
          b.fillRect(
            R(H.hx + (Math.cos(A) * d - Math.sin(A) * w) * k),
            R(H.hy + (Math.sin(A) * d + Math.cos(A) * w) * k),
            k,
            k
          );
        }
    });
  hmSleeve(H.sx, H.sy, H.hx, H.hy, k);
  // 활은 겨눔(bowh) → 가득 당김(bow1) → 놓음(bow0)
  const art = M.m !== 'draw' ? M.art : p < 0.2 ? 'bowh' : p < HM_HIT.draw + 0.02 ? 'bow1' : 'bow0';
  if (q.on) hmItem(art, q.a, H.hx, H.hy, s, k);
  hmPalm(H.hx, H.hy, k);
  if (M.m === 'shoot' && p > 0.24 && p < 0.38)
    hmGlow(() => {
      // 통 끝의 불빛
      const mx = H.hx + Math.cos(A) * 17 * k,
        my = H.hy + Math.sin(A) * 17 * k;
      b.fillStyle = '#ff9a3a';
      b.fillRect(R(mx - 3 * k), R(my - k), 6 * k, 2 * k);
      b.fillRect(R(mx - k), R(my - 3 * k), 2 * k, 6 * k);
      b.fillStyle = '#fff6c8';
      b.fillRect(R(mx - k * 1.5), R(my - k * 1.5), 3 * k, 3 * k);
    });
  if (M.m === 'up' && p > 0.34 && p < 0.86)
    hmGlow(() => {
      // 치켜든 물건 둘레로 퍼지는 빛살
      const g = (p - 0.34) / 0.52;
      b.globalAlpha = 1 - g;
      b.fillStyle = '#ffe6a0';
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 3; j++) hmDot(H.hx, H.hy - 8 * k, (i * TAU) / 8 + 0.2, (7 + g * 7 + j * 1.4) * k, k);
    });
}
/* (x, y)에서 각도 t로 r만큼 떨어진 빛점 */
const hmDot = (x, y, t, r, w) => b.fillRect(R(x + Math.cos(t) * r), R(y + Math.sin(t) * r), w, w);
/* 날이 지나온 자리: 조금 앞의 자세들을 이어 만든 초승달 */
const HM_TRAIL = {bigbrush: ['#14101c', '#a89ee0'], fan: ['#ff9ac0', '#ffe0ee']}; // 붓은 먹빛, 부채춤은 분홍. 나머지는 쇳빛
function hmTrail(M, {p, s, on}, x, y, k) {
  if (!on || p <= 0.3 || p >= 0.84) return;
  const N = 9,
    span = M.m === 'swing' ? 0.15 : 0.13,
    len = HM_LEN[M.art],
    out = [],
    inn = [],
    fade = 1 - hmEase(p, 0.56, 0.84),
    [c0, c1] = HM_TRAIL[M.art] || ['#b8c8e0', '#ffffff'];
  for (let i = 0; i <= N; i++) {
    const u = hmArm(M, Math.max(0.3, p - (span * i) / N)),
      h = hmHand({...u, s}, x, y, k),
      cx = s * Math.cos(u.a) * k,
      cy = Math.sin(u.a) * k,
      r = len * (0.5 + (0.5 * i) / N);
    out.push([h.hx + cx * len, h.hy + cy * len]);
    inn.push([h.hx + cx * r, h.hy + cy * r]);
  }
  b.globalAlpha = 0.42 * fade;
  b.fillStyle = c0;
  b.beginPath();
  [...out, ...inn.reverse()].forEach(([X, Y], i) => (i ? b.lineTo(X, Y) : b.moveTo(X, Y)));
  b.fill();
  b.globalAlpha = 0.75 * fade;
  b.fillStyle = c1;
  out.slice(0, 7).forEach(([X, Y], i) => b.fillRect(R(X), R(Y), Math.max(1, (i < 3 ? 2 : 1) * k), Math.max(1, k)));
}
/* 장단 치기: 가야금·거문고·장구는 품에 비스듬히, 바라는 두 짝을 얼굴 앞에서 부딪친다. 박은 두 번(p 0.3·0.6) */
function hmPlay(M, {p, s}, x, y, k) {
  const beat = Math.max(0, 1 - Math.abs(p - 0.3) / 0.12, 1 - Math.abs(p - 0.6) / 0.12), // 닿은 순간 1
    two = M.art === 'bara',
    cx = x + s * (two ? 9 : 4) * k,
    cy = y - (two ? 14 - beat : 8.5) * k,
    shY = y - 11.5 * k;
  if (two)
    for (const d of [-1, 1]) {
      const hx = cx + s * d * (12.5 - beat * 5) * k;
      hmSleeve(x + s * 2 * k, shY, hx, cy, k);
      hmItem('bara', d < 0 ? 0 : Math.PI, hx, cy, s, k);
      hmPalm(hx, cy, k);
    }
  else {
    hmItem(M.art, -0.3, cx, cy + k, s, k);
    const hx = cx + s * (M.art === 'janggu' ? 7 : 3 + 3 * Math.cos(p * 12)) * k, // 줄 위를 오가는 손, 장구는 채를 든 손
      hy = cy - (6 - beat * 5) * k;
    hmSleeve(x + s * 1.5 * k, shY, hx, hy, k);
    hmPalm(hx, hy, k);
    hmPalm(cx - s * 7 * k, cy + (0.5 - (p > 0.45 ? 1 - beat : beat) * 2.5) * k, k);
  }
  // 울림: 박마다 위로 퍼지는 빛점
  const g = (p < 0.6 ? p - 0.3 : p - 0.6) / 0.3;
  if (g < 0 || g >= 1) return;
  hmGlow(() => {
    b.globalAlpha = (1 - g) * 0.95;
    b.fillStyle = two ? '#fff0a0' : '#ffd0e8';
    for (let i = 0; i < 8; i++)
      hmDot(cx, cy - (two ? 0 : 3) * k, -Math.PI * (0.06 + (i / 7) * 0.88), (8 + g * 9) * k, (i % 2 ? 1 : 2) * k);
  });
}
/* 제기차기: 발끝에서 솟았다가 떨어지는 제기 */
function hmKick(M, {p, s}, x, y, k) {
  const g = clamp((p - 0.3) / 0.7, 0, 1), // 찬 뒤로 흐른 만큼
    up = p < 0.3 ? 9 - p * 14 : 5 + Math.sin(Math.min(1, g * 1.1) * 1.57) * 24,
    hx = x + s * 8 * k,
    hy = y - (10 + Math.sin(p * Math.PI) * 3) * k;
  hmSleeve(x + s * 2.5 * k, y - 11.5 * k, hx, hy, k);
  hmPalm(hx, hy, k);
  hmItem(M.art, -Math.PI / 2 + (g > 0.7 ? Math.PI * (g - 0.7) * 3 : 0), x + s * (8 + g * 6) * k, y - up * k, s, k);
  if (p > 0.28 && p < 0.5)
    hmGlow(() => {
      b.globalAlpha = 1 - (p - 0.28) / 0.22;
      b.fillStyle = '#fff6d8';
      for (let i = 0; i < 6; i++) hmDot(hx, y - 4 * k, (i * TAU) / 6, (3 + (p - 0.28) * 24) * k, k);
    });
}
