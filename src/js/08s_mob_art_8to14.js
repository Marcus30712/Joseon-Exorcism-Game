/* ======================= v23.11 졸개 요괴의 그림: 제8~14막 ======================= 규칙과 제1~7막은 08r */

/* ---- 제8막 외딴섬 바닷가(어두운 갯바위) ---- */
/* 인면조: 사람 얼굴의 새. 고구려 덕흥리 무덤 천장에도 사람 얼굴의 새(천추·만세)가 그려져 있다. 쓰개와 빛깔은 게임에서 지음 */
// prettier-ignore
MOB_ART.inmyeonjo = mobArt(18, 15, (c, f) => {
  const P = {b: '#b4642c', D: '#6c3618', L: '#f0b064', s: '#f6dcc0', S: '#c0987a', h: '#20182a', c: '#c8302c', C: '#ffd060', k: '#20101a', r: '#d8303c', t: '#2f7a78', T: '#74d0b8', y: '#e8b040'};
  if (f !== 1) c.rows(0, 0, '.L..L............. .LbLLbL........... ..LbLbbL.......... ..DbbLbbL......... ...DbbbbbL........ ....DbbbbbL....... .....Dbbbb........ ......Dbbb........', P);
  c.rows(0, 3, '...........CcC.... ..........cccccc.. ..........hCCCCh.. ..........hsssss.. ..........hsksks.. .t........hsksks.. ' + (f === 2 ? 'tTt....bbbhsrrs... .tTtbbbbbbbSkkr... ..tTbbbbbbbSkkr... .tTtDDbbbbbLss.... tT...DDbbbL.yy.y.. ........yyyyyy.y..' : 'tTt....bbbhsLss... .tTtbbbbbbbSrrs... ..tTbbbbbbbbL..... .tTtDDbbbbbL...... tT...DDbbbL....... ........y.y.......'), P);
  if (f === 1) c.rows(0, 10, '......bbbbL....... .....DbLbbL....... ....DbLbLb........ ....LbLbL......... .....L.L..........', P);
  return '#1c0e10';
});
/* 검은 물수리: 검푸른 날개, 흰 머리에 검은 눈줄. 깃을 뿌린다 */
// prettier-ignore
MOB_ART.haejungjo = mobArt(20, 13, (c, f) => {
  const P = {b: '#30425e', D: '#182238', L: '#7c9cc4', w: '#f2f4f4', W: '#b4c0cc', k: '#141c2c', y: '#f0b830', Y: '#b07818', e: '#ffe060'};
  if (f !== 1) c.rows(f === 2 ? 1 : 0, 0, '..L..L..L........... ...LbLbLbL.......... ...DbbLbbLbL........ ....DbbbbbbbL....... .....DDbbbbbb....... .......DDbbbbb......', P);
  c.rows(0, 5, '.............www.... ............wwwwww.. .LL........bkkkeyy.. LbLbbbbbbbbbwwwwyYy. .LbbbbbbbbbbwwW..y.. LbDDbbbbbbbwwW...... .L..DDDbbbWW........ .......yy.yy........', P);
  if (f === 1) c.rows(0, 8, '.....DbbbbbL........ ....DbbLbbL......... ...DbLbbLb.......... ...LbLbLb........... ....L.L.............', P);
  if (f === 2) c.rows(16, 2, 'LL.. .LbL', P), c.rows(16, 10, 'LL.. .LbL', P);
  return '#0a101c';
});
/* 밤울음새: 눈이 화등잔만 한 밤새. 울다가 거꾸로 내리꽂힌다 */
// prettier-ignore
MOB_ART.mamyeongjo = mobArt(17, 13, (c, f) => {
  const P = {b: '#7c6250', D: '#463428', L: '#c4a484', y: '#ffd840', k: '#180e0a', m: '#8a1a24', w: '#ecdcc0', n: '#e8b040'};
  if (f === 3) {
    c.rows(0, 1, 'LL............... .LbL............. ..DbbL..bbb...... LLDDbbbbbbbbb.... bbbbbbbbbbyyybb.. .DbbLbLbbbykybbn. ..DbLbLbbbyyybwwn .DbbbbbbbbbbbbwmN DbbLDDbbbbyyyb.n. bbL....bbbykyb... L.......bbbbb....', P);
    return '#140c08';
  }
  if (f === 1) c.rows(1, 1, '....b.....b.... ....bb...bb.... ....bbbbbbb.... ...bbbbbbbbb... ..bbyyybyyybb.. .DbbykybykybbD. DbbbyyybyyybbbD DbLbbbnnnbbbLbD DLbLbbmmmbbLbLD LbLbDLwLwLDbLbL .L.L.DbwbD.L.L. .....n...n.....', P);
  else c.rows(1, 0, 'LL...........LL LbL.b.....b.LbL DbbLbb...bbLbbD .DbLbbbbbbbLbD. ..DbyyybyyybD.. ...bykybykyb... ...byyybyyyb... ...bbbnnnbbb... ' + (f === 2 ? '...bmmmmmmmb... ...bmmmmmmmb... ....DmmmmmD....' : '...bLbmmmbLb... ...DbLwLwLbD... ....DbbwbbD....') + ' .....n...n..... ....nn...nn....', P);
  return '#140c08';
});
/* ---- 제9막 저승 어귀(어두운 자줏빛) ---- */
/* 혼쥐: 자는 사람의 콧구멍에서 나온 흰 생쥐, 곧 떠도는 혼(혼쥐 설화). 뒤로 푸른 빛이 끌린다 */
// prettier-ignore
MOB_ART.honjwi = mobArt(14, 7, (c, f) => {
  const P = {w: '#f0f7ff', W: '#b0c8e0', D: '#7890b4', p: '#f4a8bc', c: '#7fe4f4', C: '#3f8fb4', k: '#1a2440', m: '#8a3050'};
  c.rows(0, 0, f === 1 ? '..........WW.. ....wwww.WppW. c.wwwwwwwwwww. cWwwwwwwwwkwwp CWwwwwwwwwwwwW .CDWWWWwwwwW.. ...pp...pp....' : f === 2 ? '..........WW.. ....wwww.WppW. ..wwwwwwwwwww. .Wwwwwwwwwkwwp .Wwwwwwwwwwmm. .CDWWWWwwwwwW. cc.pp....pp.pp' : '..........WW.. ....wwww.WppW. ..wwwwwwwwwww. .Wwwwwwwwwkwwp .WwwwwwwwwwwwW .CDWWWWwwwwW.. cc.p.p..p.p...', P);
  return '#16203a';
});
/* 귀곡성: 귀신 울음. 퀭한 눈과 한껏 벌린 입, 꼬리가 말린 넋 */
// prettier-ignore
MOB_ART.gwigok = mobArt(13, 15, (c, f) => {
  const P = {a: '#6a3f98', b: '#a070d4', c: '#d8b8ff', d: '#fbf4ff', k: '#1e0c30', K: '#4a2470'};
  c.rows(0, 0, '....bbbbb.... ..bbcccccbb.. .bbcdddddcbb. .bcdddddddcb. .bdkkdddkkdb. .bdkkkdkkkdb. .bcddkdkddcb.', P);
  c.rows(0, 7, f === 2 ? '.bcdkkkkkdcb. .bcdkKKKkdcb. .bbckKKKkcbb. ..bckKKKkcb.. ..bbckkkcbb.. b..bbcccbb..b .b..abbba..b. .............' : '.bccdddddccb. .bbcdkkkdcbb. ..bcdkKkdcb.. ..bbckKkcbb.. ...bbckcbb... ' + (f === 1 ? '...abbb...... .....abb..... ......ab.b...' : '.....bbba.... ....bba...... ..b.ba.......'), P);
  return '#1c0c2e';
});
/* 지박령: 쇠사슬로 말뚝에 묶인 넋. 뽑힌 말뚝을 끌며 온다 */
// prettier-ignore
MOB_ART.jibak = mobArt(19, 18, (c, f) => {
  const P = {g: '#a49cb4', G: '#6e6484', D: '#453c5c', L: '#dcd6ea', k: '#17101f', r: '#ff6a50', c: '#ccd2dc', C: '#6a7284', w: '#8a5a34', W: '#c08a54', d: '#54341c'};
  c.rows(0, 0, '.......ggggg....... .....ggLLLLgg...... ....gLLggggggG..... ....gLggggggGG..... ....ggkkggkkgG..... ....ggkrkgkrkG..... ....gggggggggG..... .....GgkkkkgG...... ' + (f === 2 ? '....cCcCcCcCcC..... ...LggggggggggG.... ....gggggggggG..... ....cCcCcCcCcC..... ....GgggggggG......' : '....cCcCcCcCcC..... ...gggggggggggG.... ..gLggggggggggGG... ..gLcCcCcCcCcCGG... .gg.GgggggggG.GGD..'), P);
  if (f === 2) c.rows(13, 5, '...g. ...gg ..gg. .GG.. GG...', P).rows(0, 5, '.g... gg... .gg.. ..gg. ...gg', P);
  c.rows(0, 13, f === 2 ? '....cCcCcCcCG...... ....ggggggggGD..... .WW.CgDggGgDgD..... .wwcCgD.gG.D.D..... .dwW....D..........' : f === 1 ? '.g..cCcCcCcCG..GG.. ....ggggggggGD..... WW..CggDggGggD..... wwWcC.gD.gG.gD..... .ddw...D..D..D.....' : '.g..cCcCcCcCG..GG.. ....ggggggggGD..... .WW.CgDggGgDgD..... .wwcCgD.gG.D.D..... .dwW....D..........', P);
  return '#140e1c';
});
/* ---- 제10막 어둠의 궁궐(검붉은 땅) ---- */
/* 그슨새: 띠로 엮은 덮개를 뒤집어쓴 검은 새(제주 전승). 덮개 속에서 붉은 눈만 빛난다 */
// prettier-ignore
MOB_ART.geuseunsae = mobArt(19, 14, (c, f) => {
  const P = {k: '#231c34', K: '#5a4c84', s: '#c4a052', S: '#7e6228', L: '#f4dc94', r: '#ff4030', y: '#f0c040', R: '#8a1418'};
  if (f === 3) {
    c.rows(0, 1, 'KKK................ .kKKKK............. ...kkKKK.sS........ LL.LsLskksLsS...... .sSsSsLsSsSsLSk.... ..LsSsLsSsLsSkrkk.. LsS.sSsSsSsSsSkkkyy ...LsLsSsLsSskrkky. ..s.sSskksSsSkk.... ...kkKKK.LS........ .kKKKK............. KKK................', P);
    return '#0c0814';
  }
  if (f === 1) c.rows(0, 6, '...kkkk.....kkkk... .kkKkKk.....kKkKkk. kKkKkKk.....kKkKkKk KkKkKk.......kKkKkK K.K.k.........k.K.K', P);
  else c.rows(0, f === 2 ? 0 : 1, 'K..K...........K..K KKKKK.........KKKKK kKkKKK.......KKKkKk .kKkKkK.....KkKkKk. ..kKkKkk...kkKkKk.. ...kkkkkkkkkkkkk...', P);
  c.rows(0, f === 2 ? 0 : 1, '.........L......... ........LsS........ .......LsSsS....... ......LsLsSsS...... .....LsSsSsSsS..... .....sLsLsSsSS..... ....LsSkkkkkSsS.... ....S.krkkkrk.S.... ......krrkrrk...... ' + (f === 2 ? '......kkyyykk...... .......kRRRk....... .......kyyyk....... ........k.k........' : '......kkyyykk...... .......kkykk....... ........kkk........ ........k.k........'), P);
  return '#0c0814';
});
/* 두두리: 나무 도깨비 목랑(木郞)의 다른 이름. 제 몸만 한 절굿공이를 찧으며 온다. 옹이 눈에 불씨가 든다(생김새는 전하지 않아 이름에서 딴 각색) */
// prettier-ignore
MOB_ART.dudu = mobArt(18, 18, (c, f) => {
  const P = {w: '#a06a3c', W: '#e4b474', D: '#5e3a1c', i: '#8c98aa', I: '#e4ecf6', d: '#48525f', e: '#ffc040', r: '#ff6a20', c: '#3f66a8', C: '#263f6c', g: '#7cc04a', k: '#20120a', p: '#d8b078', P: '#fae0b0', q: '#8e6636'};
  c.rows(0, 0, '.....g............ ....gg.g.......... ....DWWWWD........ ...DWwwwwwD....... ...wwDwwDwwD...... ...wreDwreDwD..... ...wrrwwrrwwD..... ...wwwDwwwwwD..... ...wDkkkkkDwD..... ....DwwwwwwD...... ...wwwccccww...... ..wwDwccccwww..... ..wD.cccccc....... ..ww.cCccCc.......', P);
  c.rows(0, 14, f === 1 ? '....cccccc........ ....ww..ww........ ...wwD...wwD...... ...www...www......' : '....cccccc........ .....ww.ww........ .....wD.wD........ ....www.www.......', P);
  // 절굿공이: 양 끝이 굵고 가운데가 잘록하다. 끝에는 쇠를 둘렀다
  const y = f === 2 ? 0 : f === 1 ? 4 : 5;
  c.rows(12, y, '.III. IiiiI PpppP Ppppq .Ppq. .Ppq. .Ppq. .Ppq. Ppppq Ppppq iiiid .ddd.', P);
  c.rows(11, y + (f === 2 ? 8 : 6), f === 2 ? '.WWw .ww. ww..' : 'wWWw .ww.', P);
  if (f === 2) c.rows(12, 14, '.e.r. r...e .....', P);
  return '#1a0e06';
});
/* ---- 제11막 홍제원 고개 ---- */
/* 필방: 사람 얼굴에 다리가 하나(『산해경』 해외남경). 학 같은 몸에 푸른 바탕 붉은 무늬는 서산경의 말 */
// prettier-ignore
MOB_ART.bifang = mobArt(17, 18, (c, f) => {
  const P = {b: '#2f8fa4', D: '#1a4c60', L: '#8ae4e4', r: '#e0402c', s: '#f6e2cc', S: '#c49c80', k: '#10222c', y: '#e8b040', o: '#ff8a2a', O: '#ffe080', h: '#1c1830'};
  c.rows(0, 0, '..........rrr.... .........hrrrh... .........hssss... .........hsksk... .........hsksk... ..........sssS... ..........s' + (f === 2 ? 'kk' : 'rr') + '.... .........bbS.....', P);
  if (f === 1) c.rows(0, 8, '......bbbbL...... ...bbbbbbbbL..... L.brbLbrbbbL..... .LbbLbrbbbbb..... LLDrbbLbrbb...... .L.DDbbLbD....... .....DDDD........', P);
  else c.rows(0, 3, 'L.L.............. bLbL............. DbLbL............ .brbLbL.......... .DbrbbLbbb....... ..DbbrbbbbL...... L..DbbrbbbL...... .LbbbbbrbrbL..... LbDbrbbbbbb...... .L.DDbbrbbD...... .....DDDDD.......', P);
  c.rows(0, 14, f === 1 ? '......yy......... ......y.......... .....yy.......... ....y.y.y........' : '.......y......... .......yy........ .......y......... .....y.y.y.......', P);
  if (f === 2) c.rows(13, 5, '.oo. oOOo oOOo .oo.', P);
  return '#0a1a24';
});
/* 쟁: 붉은 표범 같고 꼬리 다섯에 뿔 하나(『산해경』) */
// prettier-ignore
MOB_ART.jaeng = mobArt(21, 14, (c, f) => {
  const P = {r: '#cc4830', R: '#7e2018', q: '#a43424', L: '#f8a878', k: '#3a0c14', w: '#f6e2cc', h: '#fff2c0', H: '#c8a050', e: '#ffe860', p: '#200608', m: '#5a0c14'};
  if (f === 3) {
    c.rows(0, 1, '...............h..... LL..........r.hr..... .qqq........rhHrr.... L..qqq.....Lrrrrrr... .qqqqqqLLLLLrrrrepww. ....qqrrrkrrrrrrrwwww Lqqqqrkrrrrkrrrrrwmm. .RRRqrrrrkrrrrrrrwmm. L..RrrRRRrrrrrRrrwww. .qqqRR....RRRRrrrr... LRqR........RRrrrrr.. .rr...........RRr.ww. ww..............ww...', P);
    return '#1c0608';
  }
  const y = f === 2 ? 2 : 0;
  c.rows(0, y, '...L..L.......h...... .L.qq.qq......h...... .qq.q..q....r.hHr.... L.qq.q.q...LrhHrr.... qq.q.qqq..Lrrrrrrr... .qqqqqqLLLrrrrrepww.. L..qqrrrrrrrrrrrrwwww qqqqrrkrrrrkrrrrrwp.. ..RRrrrrkrrrrrrrwwm.. ...RrrrrrrrkrrrRR.... ...RRRRRRrrrrRRR.....', P);
  if (f === 2) c.rows(0, 12, '..RRrr.....RRrrr..... .www.......wwwww.....', P);
  else c.rows(0, 11, f === 1 ? '....RRr...RRr........ .....Rr...Rr......... .....www..www........' : '...RRr.r..RRr.rr..... ...RR..rr.RR..rr..... ...www.www.ww..www...', P);
  return '#1c0608';
});
/* 고조: 수리에 뿔이 돋았다. 껑충 뛰어올라 내리찍는다(『산해경』) */
// prettier-ignore
MOB_ART.gojo = mobArt(20, 15, (c, f) => {
  const P = {b: '#8a5c34', D: '#4c3018', L: '#d8a468', w: '#f2e6cc', W: '#c0ac88', y: '#f0b830', Y: '#a87018', h: '#fff2c0', H: '#c8a050', k: '#180c06'};
  if (f === 2) c.rows(0, 0, 'L..L.L.............. bLbLbL.............. DbbLbbL............. .DbbbLbL............ ..DDbbbbL...........', P);
  c.rows(0, 0, '............H..H.... ............hhHh.... ...........wwwww.... ..........wwwwkwyy.. ..........wwwwwwyYy. .........bbwwwW..y..', P);
  if (f === 2) c.rows(0, 5, '....DDbbbbb......... .....DbbbbbbbbL..... LL...bbbbbbbbbL..... .LbbbbbLbLbbbbL..... LDDbbLbLbbbbbb...... ..DDDbbbbbbbb....... .....DDDbbDyy....... ..........y..y...... ...........y..y.....', P);
  else c.rows(0, 6, f === 1 ? '...LbbbbbbbbwwL..... LLLbbLbbLbbbbbL..... .DbLbbLbbLbbbbL..... LDDbbLbbLbbbbb...... ..DDDbbbbbbbb....... ....DDDDbbbD........ ......yy..yy........ .....yy...yy........ ....yyy..yyyy.......' : '..LbbbbbbbbbwwL..... LLbLbbLbbbbbbbL..... .DbbLbbLbbLbbbL..... LDDbLbbLbbLbbb...... ..DDDbbbbbbbb....... ....DDDDbbbD........ .......yy.yy........ .......yy.yy........ ......yyy.yyy.......', P);
  return '#180c06';
});
/* ---- 제12막 임진나루(검푸른 물가) ---- */
/* 문요어: 잉어 몸에 새 날개, 푸른 무늬에 흰 머리 붉은 부리. 밤에 난다(『산해경』) */
// prettier-ignore
MOB_ART.munyo = mobArt(18, 13, (c, f) => {
  const P = {b: '#3f86bc', D: '#214c74', L: '#a4dcf4', w: '#ffffff', W: '#b8ccd8', r: '#e84030', k: '#0e1c2a', g: '#dcecf4', G: '#7c9cb4', m: '#6a1822'};
  c.rows(0, 6, '.......bbbbww..... b...bbLbLbbwwww' + (f === 2 ? 'rr. bb.bbLbLbLbwwkwrrr .bbbLbLbLbbwwwwmm. bbDbbLbbbbbwwwmm.. b...DDDDDDDWWWrrr. .......bb......rr.' : '... bb.bbLbLbLbwwkwrr. .bbbLbLbLbbwwwwwrr bbDbbLbbbbbwwwwr.. b...DDDDDDDWWW.... .......bb.........'), P);
  if (f === 1) c.rows(0, 8, '......GggG........ .....GgGg......... ....GgGg.......... ...gGgG........... ....g.g...........', P);
  else c.rows(0, 0, '..g.g............. ..GgGg.g.......... ...GgGgGg......... ....GgGggg........ .....GGgggg....... .......GGggg......', P);
  return '#081826';
});
/* 하라어: 머리 하나에 몸이 열(『산해경』). 체력이 반 아래면 몸들이 벌어진다 */
// prettier-ignore
MOB_ART.hara = mobArt(20, 17, (c, f) => {
  const P = {b: '#5e86a4', D: '#2c4860', L: '#b4e0f0', e: '#fff0b0', k: '#0e1822', w: '#ffffff', m: '#6a1822'},
    g = f === 2,
    Y = g ? 8.2 : 9.4;
  // 부챗살처럼 벌어진 열 몸: 끝마다 꼬리지느러미
  const N = 10,
    j = f === 1 ? 1 : 0;
  for (let i = 0; i < N; i++) {
    const a = (-1.2 + (2.4 * i) / (N - 1)) * (g ? 1.12 : 1) + (i % 2 ? j : -j) * 0.05,
      R = (i % 2 ? 8.8 : 9.6) + (g ? 0.4 : 0),
      x = 11 - Math.cos(a) * R,
      y = Y + Math.sin(a) * (g ? 7.4 : 5.8);
    c.l(11, Y, x, y, i % 2 ? P.D : P.b, 1.8);
    c.l(10, Y, x + 1, y, i % 2 ? P.b : P.L, 1);
    c.d(Math.round(x) - 1, Math.round(y) - 1, P.L).d(Math.round(x) - 1, Math.round(y) + 1, P.L);
  }
  c.rows(9, g ? 4 : 5, '...LLLL.... ..LbbbbbL.. .Lbbbbbbbb. .bbbbeeebbb Dbbbbekebbb Dbbbbeeebbk DbDbbbbbkkk ' + (g ? 'DbDbbwmwmw. .DDbbmmmmm. ..Dbbwmwmw. ...Dbbbbb..' : 'DbDbbbwkwk. .DDbbbbbbb. ..DDbbbbb.. ....DDDD...'), P);
  return '#0a141e';
});
/* ---- 제13막 송악 아래 개성 ---- */
/* 저여: 쥐 같은데 귀와 주둥이가 희다(『산해경』) */
// prettier-ignore
MOB_ART.jeoyeo = mobArt(20, 9, (c, f) => {
  const P = {b: '#6e6684', D: '#3c3450', L: '#a49cc2', w: '#ffffff', p: '#e896a8', P: '#a86878', r: '#ff5040', k: '#14101c', t: '#fff8e0', m: '#7a1424'};
  c.rows(0, 0, '.............ww..... .......LLL..wPPw.... .....LLbbbLLbwwbL... ....LbbbbbbbbbbbbL' + (f === 2 ? 'w. ....bbbbbbbbbbbrkwwk ....Dbbbbbbbbbbbbtmt .....DDDbbbbDDbbDmmm' : '.. ....bbbbbbbbbbbrkbww ....Dbbbbbbbbbbbbwwk .....DDDbbbbDDbbDwt.'), P);
  c.rows(0, 2, f === 1 ? '.... p... .p.. ..pp' : 'p... p... .p.. ..pp', P);
  c.rows(0, 7, f === 1 ? '......Dbb...Dbb..... ......pp....pp......' : '.....Db.bb..Db.bb' + (f === 2 ? 'wwt' : '...') + ' .....pp..pp.pp..pp..', P);
  return '#120e1a';
});
/* 흠원: 벌 같은 새, 원앙만 하다. 쏘이면 죽는다(『산해경』) */
// prettier-ignore
MOB_ART.heumwon = mobArt(15, 11, (c, f) => {
  const P = {y: '#f0b830', Y: '#a86c18', k: '#241a24', w: '#e4f4ff', W: '#94b8d4', r: '#e84030', o: '#e87828', p: '#e0a0ff'};
  if (f === 1) c.rows(0, 2, '.wWw........... wwWwww......... .WWwwWw........', P);
  else c.rows(0, 0, '...w..ww....... ..wWwwWw....... ...wWwWw....... ....wWwW.......', P);
  c.rows(0, 3, '..........kk... ....kkyykyyyk.. ..ykkyykkyryyoo .kykkyykkyyyyo. ' + (f === 2 ? '.kykkyykkyyy... .kYkkYYkkYY.... ..kkkYYkkyyk... ....kkyyykkpppp' : 'pkykkyykkyyy... .kYkkYYkkYY.... ...kkYYkk...... ...k..k.k......'), P);
  return '#1a1018';
});
/* ---- 제14막 대동강 평양성 ---- */
/* 서거: 소 같고 몸이 푸르다. 아기 울음소리를 내며 들이받는다(『산해경』) */
// prettier-ignore
MOB_ART.seogeo = mobArt(22, 14, (c, f) => {
  const P = {b: '#44788e', D: '#1f3e50', L: '#94ccdc', h: '#f4e8c8', H: '#b09868', k: '#0c1a24', e: '#ff6a40', m: '#6a1822', n: '#e89a94', s: '#cfe8f0'};
  if (f === 3) {
    c.rows(0, 1, '.......LLLL........... D..LLLLbbbbLL......... .DLbbbbbbbbbbL........ ..bbbbbbbbbbbbL..h...h ..bbbbbbbbbbbbbLhH..Hh ..bbbbbbbbbbbbbbbhhhh. ..DbbbbbbbbbbbbbbbbbbL ..DDbbbbbbbbbbbbbebbeb .DDDDbbbbbbbbbbbbbbbbb DDb.DDDDDbbbDDbbbnnnn. DDb......DDbbbDbbnknk. D..........DDbb.Dmmm.. k............Dkk......', P);
    return '#081420';
  }
  const y = f === 2 ? 2 : 0;
  c.rows(0, y, '.........LLLL......... ...LLLLLLbbbbL........ ..LbbbbbbbbbbbL....... .DbbbbbbbbbbbbbL...... D.bbbbbbbbbbbbbb...... D.bbbbbbbbbbbbbb...... .DDbbbbbbbbbbbbb...... ..DDbbbbbbbbbbb....... ..DDDDDbbbbbDDD.......', P);
  c.rows(12, 1 + y, '.h.....h.. .hH...Hh.. ..hbbbh... .bbbbbbb.. .bebbbeb.. bbbbbbbbb. .bbbbbbb.. .bsssssb.. .Dsnsns... ..Dsss.... ...mm.....', P);
  if (f === 2) c.rows(0, 10, '..DDbb...DDbbb........ .DDbb.....DDbb........ DDbb.......Dbbb....... kkk........kkk........', P);
  else c.rows(0, 9, f === 1 ? '...DDbb..DDbb......... ...DDbb..DDbb......... ....DDb...DDb......... ....DDb...DDb......... ....kkk...kkk.........' : '..DDb.bb.DDb.bb....... ..DDb.bb.DDb.bb....... ..DD..bb.DD..bb....... ..DD..bb.DD..bb....... ..kk..kk.kk..kk.......', P);
  return '#081420';
});
regMobArt([
  'inmyeonjo',
  'haejungjo',
  'mamyeongjo',
  'honjwi',
  'gwigok',
  'jibak',
  'geuseunsae',
  'dudu',
  'bifang',
  'jaeng',
  'gojo',
  'munyo',
  'hara',
  'jeoyeo',
  'heumwon',
  'seogeo'
]);
