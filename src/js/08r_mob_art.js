/* ======================= v23.11 졸개 요괴의 그림 =======================
   서른여섯과, 엘리트가 불러내는 둘(대통 여인 · 새끼 곰). 저마다 제 몸이 있고 장면은 0·1 걷기, 2 행동(웅크림·던지기·뛰기·덤비기), 3 돌진(돌진하는 여덟만).
   규칙은 하나도 건드리지 않는다. 그림의 근거: docs/superpowers/specs/2026-12-27-small-foes-design.md §5·9
   글자 그림(02b의 rows): 글자 하나가 도트 한 칸, 빈칸에서 줄이 바뀐다. 모두 오른쪽을 본다.
   옛 그림 표(02_data의 ESPR, 08의 ESPR2)의 자리에 끼우므로 08·08b 뒤에 있어야 한다. 제8~14막은 08s */
const MOB_ART = {},
  MOB_PICS = {};
const mobArt = (w, h, fn, side, top, foot) => bigArt(w, h, 1, 0, 0, fn, side, top, foot);
const newMob = id => !!MOB_ART[id];
const mobLook = e => newMob(e.kind) && e.spr === e.kind; // 보스의 분신은 졸개의 이름만 빌리고 제 그림(e.spr)을 쓴다
const mobPic = (id, f) => MOB_PICS[id + f] || (MOB_PICS[id + f] = MOB_ART[id](f)); // 처음 쓸 때 만들어 기억한다
/* 옛 표의 자리에 끼운다. 그림을 읽는 곳(도감·휘장·이야기 장면·쓰러진 몸·도구)은 고치지 않아도 새 그림을 받는다 */
function regMobArt(ids) {
  for (const id of ids) {
    const pic = f => ({configurable: true, enumerable: true, get: () => mobPic(id, f)});
    Object.defineProperty(ESPR, id, pic(0));
    ESPR2[id] = [];
    for (let f = 0; f < (EN[id].ai === 'charge' ? 4 : 3); f++) Object.defineProperty(ESPR2[id], f, pic(f));
  }
}
/* 이 막에 나올 졸개를 한 장면에 한 장씩 미리 만든다(한 장에 1밀리초쯤). 떼가 처음 나오는 순간 열 장을 한꺼번에 만들면 멈칫한다 */
function mobWarm() {
  const s = curStg();
  for (const L of [s.early, s.late])
    for (const id of L) for (let f = 0; f < ESPR2[id].length; f++) if (!MOB_PICS[id + f]) return void mobPic(id, f).n; // n을 읽어야 다듬은 그림까지 만들어진다
}
/* ---------- 장면 고르기 ---------- 요괴의 지금 상태를 읽기만 한다. 여기 있는 수는 07 updEnemies의 움직임을 따른다 */
const MOB_NEAR = 26, // 퇴마사와 이만큼 가까우면 덤벼드는 자세
  MOB_SHOT = 170 + 14; // 던질 수 있는 거리 170에 0.3초쯤 다가올 걸음을 더함: 벼르며 온 것은 사거리에 들자마자 던지므로 그 앞에 자세를 보인다
/* 지금 하는 행동의 장면: 2 웅크림·던지기·뛰기·부풂·덤비기, 3 돌진. 걷는 중이면 0 */
function mobPose(e) {
  if (e.frz > 0) return 0;
  const near = r => (e.x - G.P.x) ** 2 + (e.y - G.P.y) ** 2 < r * r;
  switch (e.ai) {
    case 'charge':
      return e.cs === 'wind' ? 2 : e.cs === 'dash' ? 3 : 0;
    case 'shoot': // ct = 다음에 던질 때까지. 던지면 2.8초부터 다시 세고, 사거리 밖에서는 0 아래로 내려간 채 다가온다
      return e.ct > 2.55 || (e.ct < 0.3 && near(MOB_SHOT)) ? 2 : 0;
    case 'leap':
      return e.ct <= 0.35 ? 2 : 0;
    case 'split':
      return e.hp < e.maxHp * 0.5 ? 2 : 0;
  }
  return near(MOB_NEAR) ? 2 : 0;
}
/* 그릴 장면. 걸음은 저마다의 박자(e.bob)로 0·1을 번갈아 딛고, 떼로 오는 것은 더 잰걸음이다 */
function mobFrame(e) {
  const p = mobPose(e);
  return p || e.frz > 0 ? p : Math.sin(e.bob * (e.ai === 'swarm' ? 3 : 2)) > 0 ? 1 : 0;
}

/* 보는 쪽(참이면 왼쪽). 늘 퇴마사를 보고, 웅크리고 달려드는 동안에는 달려들 쪽을 본다. 쓰러진 몸(12c)도 이대로 눕는다 */
const mobFlip = e => (e.cs ? e.cdx < 0 : G.P.x < e.x);
/* 피해 숫자가 솟는 높이: 얼굴을 가리지 않게 머리께에서 */
const mobNumY = e => (mobLook(e) ? e.y - mobPic(e.kind, 0).hgt * e.sc * entK(e) * 0.85 : e.y - e.r - 2);

/* ---- 제1막 한양 저잣거리(갈색 땅) ---- */
/* 귀화: 도깨비불. 끝이 휘도는 푸른 불꽃, 속은 하얗다 */
// prettier-ignore
MOB_ART.gwihwa = mobArt(11, 14, (c, f) => {
  const P = {a: '#2458c0', b: '#4f9cf8', c: '#a8e0ff', d: '#ffffff', k: '#0e2a5c'};
  c.rows(0, 0, f === 1 ? '......a.... ..b...a.... .....aa..b. ....aba.... ...abbaa... ..aabbbaa.. .aabbbbbaa.' : f === 2 ? '..a...a.... .....aa..b. b.aa..aba.. ..aba.abba. .aabbabbba. .aabbbbbba. aabbbbbbbaa' : '....a...... ....a...b.. .b..aa..... ....aba.... ...aabba... ..aabbbaa.. .aabbbbbaa.', P);
  c.rows(0, 7, '.abbcccbba. aabcccccbaa abckcdckcba abcdkdkdcba ' + (f === 2 ? 'abcckkkccba .abckkkcba. ..aakkkaa..' : 'abccdddccba .abccdccba. ..aabbbaa..'), P);
  return '#0b1c44';
});
/* 꺼먹살이: 벽에서 떨어져 나온 그림자. 긴 손으로 땅을 짚고 긴다 */
// prettier-ignore
MOB_ART.kkeomeok = mobArt(15, 9, (c, f) => {
  const P = {b: '#1d1630', m: '#352956', l: '#7a66b4', r: '#ff4438', y: '#ffd08a', t: '#8a1624', w: '#efe2d4'};
  c.rows(0, 0, f === 2 ? '.l.l..llll..l.l ..bl.lmmbbb.bl. ..bblmmbbbbbbb. ...bmbrbbbbbrb. ...mbbbrybyrbb. ...bbbbbbbbbbb. ...bbbwtwtwtbb. ...bbbtttttttb. ....bbbtttbbb..' : '......llll..... ....llmmbbbb... ...lmmbbbbbbb.. ..lmbrbbbbbrb.. ..mbbbrybyrbbb. .mbbbbbbbbbbbb. ' + (f === 1 ? '.bbbbwtwtwtbbb. .bbbbbtttttbbb. .l.lbbbbbbb.l.l' : '.bbbbwtwtwtbbbb bb.bbbtttttb.bb l.l.bbbbbbb.l.l'), P);
  return '#090512';
});
/* 도깨비: 머리를 산발하고, 흰 백지로 가릴 곳만 가리고, 옻칠한 듯 검은 외다리로 껑충거린다(한국민족문화대백과사전 「도깨비」) */
// prettier-ignore
MOB_ART.dokkaebi = mobArt(17, 19, (c, f) => {
  const P = {h: '#2c1c20', H: '#6a4650', s: '#d8683e', S: '#963f26', L: '#ffa878', e: '#ffe86a', k: '#2a1008', m: '#4a0f14', t: '#fff4dc', p: '#e6dfca', P: '#a89e86', r: '#c8402c', q: '#1c1626', Q: '#8484b4', w: '#9a6430', W: '#dca860', x: '#5c3818'},
    y = f === 1 ? 0 : 2;
  c.rows(0, y, '....h..h..h..... ..h.hh.hh.hh.... ..hhhHhhhHhh.... .hhHhhhhhhhhh... hhhhhSLLLLhh.... .hhHhSeeseeh.... ..hhhSeksekh.... .hhhhSssssLs.... ..hh.SmtmmtS.... ...h..SmmmS..... ...SSrppppp..... ..SS.Ppprpp..... ..S..rrrrrr..... .....PpPppp.....', P);
  if (f === 1) c.rows(0, 14, '......qqqq...... .....qqQ........ .....qqqqq......', P);
  else c.rows(0, 16, '......qqq....... ......qQq....... .....qqqqq......', P);
  if (f === 2) c.rows(10, 0, '...WW.. ..WwwW. ..Wwxw. ..Wwww. ..Wwwx. ..Wxww. ...www. ...ww.. ..sLw.. ..ss... .ss.... ss.....', P);
  else c.rows(10, y + 3, '...WWW. ..WwwwW ..Wwxww ..Wwwwx ..Wwwww ..wwxw. ..wwww. .LLww.. .sLw... ..xw...', P);
  return '#160b10';
});
/* ---- 제2막 대숲 오솔길(짙은 초록) ---- */
/* 둔갑한 쥐: 갓과 두루마기를 걸친 쥐. 집주인으로 둔갑했다(쥐둔갑 설화) */
// prettier-ignore
MOB_ART.dungap = mobArt(14, 13, (c, f) => {
  const P = {f: '#9a8a78', F: '#64564a', L: '#d0c0aa', p: '#e890a0', c: '#d4dbe4', C: '#8c96a8', k: '#17141c', K: '#625e74', g: '#d8b048', r: '#ff3a30', w: '#fff8e8', m: '#7a1420'},
    q = f === 2 ? 1 : 0;
  c.rows(0, 8, '....CccccC... ....Cccccc... ...Cccccc.... ...CCccccC...', P);
  c.rows(q, q, '.....kkkk.... .....kKkk.... .....kKkk.... ..KKKKKKKKKK. ....pFLfff... ....pgfrfff.. .....gfffffLp', P);
  c.rows(0, 7, q ? '......CCffm.. .........cwf. ..........F..' : '.....CCffww.. ............. .........fF..', P);
  c.rows(0, 12, f === 1 ? '....FF.ff....' : '...FF...ff...', P);
  c.rows(0, 8, f === 1 ? 'p.. p.. .p. ..p' : '... p.. p.. .pp', P);
  return '#100c10';
});
/* 백여우: 흰 여우. 꼬리 끝에 여우불 */
// prettier-ignore
MOB_ART.baekyeou = mobArt(21, 13, (c, f) => {
  const P = {b: '#f2ecdf', D: '#aca4b2', R: '#e04a3a', k: '#3a2c38', T: '#8fd8ff', t: '#4f9cf8', m: '#8a1a24', w: '#ffffff'};
  if (f === 3) c.rows(0, 1, '.............b..b.... .............bR.bR... t............bbbbb... tTbb......bbbbbRRbb.. TTbbbbbbbbbbbbbbkbbbk .TTbbbbbbbbbbbbbbbbb. ...DDbbbbbbbbbbbbwmw. ..DbbDDDDDDDbbbbDbb.. kDbb.........DbbDDbk. kb.............kk....', P);
  else {
    const y = f === 2 ? 2 : 0;
    c.rows(0, y, '..T.........b..b.... .TTT........bR.bR... .TTTb.......bbbbb... .bbbb.......bbRRbb.. .Dbbb.......bbbkbbbk .DDbbbbbbbbbbbbbbbb. ..DDbbbbbbbbbbbDDD.. ...DDbbbbbbbbbbb.... ....bbbbbbbbbbbb.... ....DDDDDDDDDDb.....', P);
    if (f === 2) c.rows(0, 11, '..kDb.........bbb... ..kk...........kkk..', P);
    else c.rows(0, 10, f === 1 ? '.....Dbb....Dbb..... .....Db.....Db...... .....kkk....kkk.....' : '....Db.bb..Db.bb.... ....D..b...D...b.... ....kk.kk..kk..kk...', P);
  }
  return '#2a2030';
});
/* ---- 제3막 범 나오는 고개(누런 갈색) ---- */
/* 승냥이: 붉은 갈색 털, 검고 굵은 꼬리, 갈비가 드러난 배 */
// prettier-ignore
MOB_ART.sikingyeon = mobArt(18, 12, (c, f) => {
  const P = {b: '#b9622e', D: '#733618', L: '#eaa864', w: '#ecd8b8', k: '#251a1c', K: '#5a4448', e: '#ffe060', p: '#2a1008', R: '#8a1a20', t: '#ffffff'};
  c.rows(0, 0, '............b.b... ............bkbb.. ...........LLbbbb. ..kLLLLLLLLLbpebbk .kkbbbbbbbbbbbwwww ' + (f === 2 ? 'kKkbbDbDbDbbbbwtRt kKkDbDbDbDbbbDRRR. kk..DDDDDbbbbDwwt.' : 'kKkbbDbDbDbbbbwRt. kKkDbDbDbDbbbDww.. kk..DDDDDbbbbD....'), P);
  c.rows(0, 8, f === 1 ? '.k..Dbb..DDbb..... .....Db...Db...... .....bD...bD...... ....kkk..kkk......' : '.k..Db...DDbb..... ....D.b...D.b..... ...D..b..D...b.... ...kk.kk.kk..kk...', P);
  return '#1a0e0c';
});
/* 창귀: 범에게 먹힌 넋. 호식총에 엎어 두었던 시루를 쓰고 가락이 꽂혀 있다. 가슴에 범 발톱 자국, 손에는 길을 비추는 등 */
// prettier-ignore
MOB_ART.changgwi = mobArt(15, 18, (c, f) => {
  const P = {w: '#aecadb', D: '#6786a0', L: '#eaf6fb', s: '#94b4c6', k: '#1c2c38', c: '#7af0ff', R: '#b82a2a', t: '#8a5a3c', T: '#c89468', d: '#583624', g: '#d8dce4', r: '#e0482c', y: '#ffe08a', P: '#ff9ad0', q: '#ffffff'};
  c.rows(0, 0, '......g....... ......g....... ...dTTTTTt.... ..dtttttttt... ..dtdttdttt... .TTTTTTTTTTT.. ...DsLLLLs.... ...DkkLkkL.... ...DkcLkcL.... ...DLLkkLL.... ..DDwwwwwww... ..DwRwRwwDw... .DDwwRwRww.... .DwRwwRwww.... .D.wRwwRw..... ...wwwwww.....', P);
  c.rows(0, 16, f === 1 ? '...Dw.wwDw.... .....w...D....' : '..Dw.wwD.w.... ..D...w.......', P);
  if (f === 2) c.rows(9, 5, '...PP. ..PqqP ..PqqP ...PP. ...L.. .www.. www...', P);
  else c.rows(9, 10 + (f === 1 ? 1 : 0), '.ww... .www.. ...d.. ..rrr. ..ryr. ..rrr.', P);
  return '#16222c';
});
/* 세눈박이: 눈이 셋인 큰 개. 곤두선 갈기에 사슬 목줄 */
// prettier-ignore
MOB_ART.sammokgu = mobArt(20, 13, (c, f) => {
  const P = {b: '#443e60', D: '#28223a', L: '#7c74a4', k: '#14101e', r: '#ff3a2a', y: '#ffe07a', w: '#e8e0d4', R: '#8a1420', c: '#b8bcc8', g: '#e8c048'},
    y = f === 2 ? 2 : 0;
  if (f === 3) {
    c.rows(0, 0, '.............L..L... ....k.k.k.k..bb.bb.. L..kkkkkkkk..LbryLb. bb.LLLLLLLLLbbbbbbb. .bbbbbbbbbbbbbrybryb ..bbbbbbbbbbbbbbbbbk ..bbbbbbbbbbbbbwRwRw .DDbbbbbbbbbcbbRRRR. .DDDDbbbbbbbbcgwbwb. DDDDDD....bbbbDDbb.. DDD........DDbb.bbw. ww...........ww..ww.', P);
    return '#0a0710';
  }
  c.rows(0, y, '............L..L... ....k.k.k...bb.bb.. L..kkkkkkk..LbryLb. bb.LLLLLLLLbbbbbbb. .bbbbbbbbbbbbrybryb ..bbbbbbbbbbbbbbbbk ' + (f === 2 ? '..bbbbbbbbbbbbwRwR. ..Dbbbbbbbbcbbwwww. ..DDbbbbbbbbcgbb...' : '..bbbbbbbbbbbbbwRw. ..Dbbbbbbbbcbbbbb.. ..DDbbbbbbbbcgbb...'), P);
  if (f === 2) c.rows(0, 11, '.DDDb.....DDbbbb... wwww......www.www..', P);
  else c.rows(0, 9, f === 1 ? '..DDDDDDbbbbbDD.... ...DDbb....DDbb.... ...DDbb....DDbb.... ...wwwww...wwwww...' : '..DDDDDDbbbbbDD.... ..DDb.bb..DDbbb.... ..DD..bb..DD.bb.... ..www.www.www.www..', P);
  return '#0a0710';
});
/* ---- 제4막 인당수 갯마을(검푸른 땅) ---- */
/* 갯도깨비: 물고기 탈을 쓴 듯한 도깨비. 물풀 머리에 외다리로 뛰어오른다 */
// prettier-ignore
MOB_ART.ieoin = mobArt(16, 18, (c, f) => {
  const P = {b: '#4aa79c', D: '#246460', L: '#a4ecd8', s: '#d4e6c4', S: '#94b090', e: '#fff6c0', k: '#0f1e20', g: '#3a7a34', G: '#8ccc50', f: '#e8785a', F: '#a8442e', q: '#16242a', Q: '#6a9aa0'},
    y = f === 2 ? -2 : f === 1 ? 1 : 0;
  c.rows(0, 2 + y, '.....fff........ ....fFfbbb...... ..g.bbbLLbb..... .gG.bbbbeeebb... gG.Dbbbeekebbb.. .gGDbbbbeeebbbb. gg.DbFbbbbbbbkk. .gGDbFbbbbssskk. ..g.DbbbbsssSS.. ....DDbbssssb...', P);
  if (f === 2) {
    c.rows(0, 8, 'bL.......... .bb......... ..DbDbsSssb. ....DbssssbbbL ....DbsSssb..b ....DDbssb. .....Dqqq... ....qqqQ.... ....qq...... ...qq.......', P);
  } else c.rows(0, 12 + y, '...DbDbsSssbb... ..Db.Dbssssb.bL. ..bL.DbsSsb..bb. .....DDbssb..... ' + (f === 1 ? '...... .' : ''), P), c.rows(0, 16, f === 1 ? '......qqqqq..... .....qqqqqqq....' : '.......qQq...... ......qqqqq.....', P);
  return '#0a1618';
});
/* 금비늘: 허공을 헤엄치는 금빛 물고기. 붉은 지느러미가 깃발처럼 나부낀다 */
// prettier-ignore
MOB_ART.geumhyeol = mobArt(16, 11, (c, f) => {
  const P = {b: '#e0a838', D: '#9a601a', L: '#ffec9c', r: '#e04a2c', R: '#8a2018', e: '#ffffff', k: '#20100a', m: '#5a1410'};
  c.rows(0, 0, f === 1 ? '................ ........rr...... rr.....rrrrr.... rRr..bLLLLbbb... .rRrbLbLbLbbbbb. ..RrDbLbLbbbekb. .rRrDDbLbLbbbbbb rRr..DDbbbbbbDm. rr.....rDDDDD... .......rR....... .......R........' : '.......rr....... ......rrrrr..... r....rrLLbb..... rr..bLLLbLbbbb.. rRrbLbLbLbbbbbb. .RrDbLbLbLbbekb' + (f === 2 ? 'b .rrDDbLbLbbbbbmm rRr.DDDbbbbbbmmR rr....rDDDDDDbb. r......rR...DD..' : '. .rrDDbLbLbbbbbbb rRr.DDDbbbbbbDm. rr....rDDDDDD... r......rR.......') + ' ........R.......', P);
  return '#2a1206';
});
/* 인어: 구슬처럼 흰 살, 치렁한 검은 머리, 붉은 옷. 흘린 눈물이 구슬이 된다(인어 설화) */
// prettier-ignore
MOB_ART.ineo = mobArt(16, 18, (c, f) => {
  const P = {s: '#f6e8e0', S: '#c4a4a8', h: '#1e1b30', H: '#56507e', t: '#3a86c8', T: '#a0e4ff', D: '#1d4a80', r: '#d03a40', R: '#8a1e2c', p: '#ffffff', P: '#8fd8ff', k: '#1a2038'};
  c.rows(0, 0, '......hhhhh..... ....hhhHHhhh.... ...hhHHhhhhhh... ...hhhhssssh.... ...hhhsksskh.... ...hhHsPssPs.... ..hhhHSsrrs..... ..hhhhhSss...... ..hhhrrrrrr..... .hhhrrRrrrrs.... .hhHrRrrrrrss...', P);
  c.rows(0, 11, f === 1 ? '.hh.DtTttt..ss.. .h..DttTtT..s... TT.DDtTttt...... tTTDttttTt...... .tTttttTt....... ..DDttttt....... ....DDDD........' : '.hh.DtTttt..ss.. .h..DttTtT..s... ...DDtTttt...... T.DDttttTt...... TTttttTtt....... tTTDDtttt....... .tT..DDD........', P);
  if (f === 2) c.rows(10, 6, '..PpP. ..ppp. ..PpP. ..ss.. .ss... s.....', P);
  return '#0e1428';
});
/* ---- 제5막 버려진 공동묘지(잿빛) ---- */
/* 손각시: 시집 못 간 처녀의 넋. 얼굴을 덮은 긴 머리 끝에 붉은 댕기, 붉은 치마. 두 손을 늘어뜨리고 떠온다 */
// prettier-ignore
MOB_ART.songaksi = mobArt(15, 18, (c, f) => {
  const P = {w: '#f4ead6', D: '#a89c98', h: '#17131f', H: '#4a4068', s: '#d4dce6', r: '#ff4450', R: '#a01828', S: '#9aa6b8', q: '#ff9aa0', c: '#b8283a', C: '#6e1424', L: '#e8606a'};
  c.rows(0, 0, '.....hhhhh..... ....hhHHhhh.... ...hhHhhhhhh... ...hHhhhssshh.. ...hHhhsrshhh.. ...hhhhsrssh... ...hHhhsssrh... ...hHhhhsshh... ..hhhwwwwwhh...', P);
  c.rows(0, 9, '..hhDwwwwwww... ..hhDwwwwwwwww. ..hHDwwwww..ws. .hhhCcccccc..... .hrrCccccccc...', P);
  if (f === 2) c.rows(8, 7, '....qq ...qrrq ..sqrrq wwss.qq www....', P);
  else c.rows(12, 12, 's.s S.S', P);
  c.rows(0, 14, f === 1 ? '.rRrCccccLcc... ..r.CccCccLc... ....Cc.CCccc... .....c...Cc....' : '.rRrCccccLcc... .r...CccCccLc.. ....Ccc.Cccc... ....c....cc....', P);
  return '#0c0914';
});
/* 달걀귀: 달걀처럼 밋밋한 얼굴. 눈도 코도 입도 없다 */
// prettier-ignore
MOB_ART.dalgyal = mobArt(15, 16, (c, f) => {
  const P = {e: '#f2ecdf', E: '#bdb2ac', W: '#ffffff', c: '#5c5c82', C: '#383852', L: '#9a9ac8', k: '#2a2030', s: '#d8cfc8'};
  if (f === 3) {
    c.rows(0, 1, '.......WWWWee.. ......WWWeeeee. .....WWeeekeeee .L...WeeeekkeeE LccccWeeeeekeeE .ccccceeeeeeEEE CccccceeeeeEEE. .CccccCEEEEEE.. ..Ccc.cC....... CCc....CC...... cc......cc.....', P);
    return '#17131f';
  }
  const y = f === 2 ? 2 : 0,
    x = f === 2 ? -1 : 0;
  c.rows(1 + x, y, '....WWWW..... ...WWWWeee... ..WWWeeeeee.. ..WWeeeeeeE.. .WWeeeeeeeEE. .WeeeeeeeeEE. .WeeeeeeeeEE. .eeeeeeeeeEE. ..eeeeeeeEE.. ...EeeeeEE... ..LcccccccC..', P);
  if (f === 2) c.rows(0, 13, '.LcccccccCCc.. .cc.ccccCC.cc. ...ccc..CCC...', P);
  else c.rows(1, 11, f === 1 ? '.Lcc.cccc.CC. .cc.Lcccc..CC ....ccccCC... .....ccCC.... .....cccCC...' : '.Lcc.ccccCCC. .cc.Lcccc.CC. ....ccccCC... ....cc.CC.... ...ccc.CCC...', P);
  return '#17131f';
});
/* 몽달귀: 장가 못 간 총각의 넋. 땋은 머리에 검은 댕기(혼인하지 않은 남자의 머리) */
// prettier-ignore
MOB_ART.mongdal = mobArt(16, 18, (c, f) => {
  const P = {w: '#dfe8f4', D: '#8494b0', L: '#ffffff', h: '#241e34', H: '#6a608c', k: '#1c2434', s: '#c8d8e6', S: '#94a8bc', b: '#14101e', B: '#7a6cb0', v: '#4a6aa8', V: '#2e4470', c: '#8fe8ff'};
  c.rows(0, 0, '......hhhhh..... .....hHHhhhh.... ....hhHssssss... ....hhsssssss... ....hSskssksL... ....hSskssks.... ....hSscssc..... .....SsskkS..... .....DwwwwL.....', P);
  c.rows(0, 8, f === 1 ? '...hH........... ..Hh............ .hH............. .Hh............. hH.............. Hh.............. bBb............. bbB............. b.b.............' : '...hH........... ..Hh............ ..hH............ .Hh............. .hH............. .Hh............. bBb............. bBb............. b.b.............', P);
  c.rows(4, 9, f === 2 ? '.wvvwvvw.... wwvVwvvw.... wDvVwvvw.... .D.wwwww.... ...Dwwww.... ...DwwwD.... ...DwDw..... ....D.w..... ....D.......' : f === 1 ? '.wvvwvvwL... wwvVwvvwwL.. wDvVwvvw.LL. .D.wwwww..s. ...Dwwww.... ...DwwwD.... ....DwDw.... .....D.w.... .......D....' : '.wvvwvvwL... wwvVwvvwwL.. wDvVwvvw.LL. .D.wwwww..s. ...Dwwww.... ...DwwwD.... ...DwDw..... ....D.w..... ....D.......', P);
  if (f === 2) c.rows(11, 7, '..ss ..L. .LL. LL..', P);
  return '#10141f';
});
/* ---- 제6막 메마른 벌판(누런 땅) ---- */
/* 황충: 메뚜기. 뒷다리를 접었다 튄다 */
// prettier-ignore
MOB_ART.hwangchung = mobArt(11, 8, (c, f) => {
  const P = {g: '#b4a83c', G: '#6c6420', L: '#ece27c', w: '#e4dcb0', W: '#a89a5c', r: '#d43424', k: '#2a240c'};
  c.rows(0, 0, f === 1 ? '.www....k.k wWwwG...kk. .WwwGG.ggg. ..GgLgGggrg ..ggGgggggg ..GgGgGgL.. .G..Gg..g.g GG..G..g..g' : f === 2 ? '.......k.k. .ww....kk.. wwwwG.ggg.. .WwwgGLggrg G..GgLggggg GG.ggGgg... .GGg.g..g.. ..G.g..g...' : '........k.k ....GG..kk. .wwwwgGggg. wWwwwgLggrg .WWggGggggg ..gGgGgLg.. .G.G.g.g.g. GG.G..g..g.', P);
  return '#1c180a';
});
/* 어미 황충: 배에 알이 가득하다. 쓰러지면 황충 둘로 갈라진다. 체력이 반 아래로 내려가면 알이 부풀어 터질 듯하다 */
// prettier-ignore
MOB_ART.sikinchung = mobArt(20, 13, (c, f) => {
  const P = {r: '#c2402c', R: '#76201a', L: '#f2896a', y: f === 2 ? '#fff2b0' : '#f4c878', Y: f === 2 ? '#ffb050' : '#b4743a', w: '#d8b08c', W: '#94644c', k: '#2a0c0c', e: '#ffe060', b: '#8a2c22'};
  c.rows(0, 0, f === 2 ? '....rRRRRr......k.k. ..RrryyrrrRw....kk.. .RryyYryyrrww.rrrr.. RrryYyrrYyrwwrrLrrr. RryyrryyrrwwwrrrerrL RrryrryYyryWwwrrrrrr RrrryyryyryYyWwrrrkk RRryYyrrrryyrrrrrkk. .RrryyrryyrrrRrrr... ..RRrrrrYyrrRRR.....' : '................k.k. .....RRRR......kk... ...RRrLLLrRw..rrrr.. ..RrLyyrLLwwwrrLrrr. .RrLyYyrLwwwwwrrerrL .RrryyyrrWwwwwrrrrrr .RRrrLrLyyrWwwrrrrkk .RRrrrLyYyrrWrrrrkk. ..RRrrryyyrrrrRrr... ...RRrrrrrrrRRR.....', P);
  c.rows(0, 10, f === 1 ? '....bR..b..R..b..... ...b...b....R..b.... ..bb..bb...RR..bb...' : '...b.R.b...R..b..... ..b..R..b..R...b.... .bb.RR..bb.RR..bb...', P);
  return '#1e0a0a';
});
/* 독침벌레: 뼈빛 등딱지, 등 위로 굽은 꼬리 끝에 독침 */
// prettier-ignore
MOB_ART.golsaeng = mobArt(19, 14, (c, f) => {
  const P = {b: '#d8cdae', D: '#8e8462', L: '#fffbe6', p: '#9a48c8', P: '#e0a0ff', k: '#3a3222', e: '#d43a2a', q: '#6a2a90'},
    t = f === 2;
  if (t) c.rows(0, 0, '...bbbb............ .bbLLLbbbb......... bbD..DDbLLbppP..... bD.......DbbpppPP.. Db........D.qpp.... Dbb................', P);
  else c.rows(0, f === 1 ? 0 : 0, '...bbbb............ ..bLLLbbb.......... .bbD..Dbbb......... .bD.....pppP....... .Db......qppP...... .Dbb.......pP......', P);
  c.rows(0, 6, '..bbLbLbLb...bbb.b. ..DbLbLbLbLbbbLbb.b ..DbbbbbbbbbbbebbDb. .DbDbDbDbDbbbbbbb.. ..DbDbDbDbDbbbkk.bb', P);
  c.rows(0, 11, f === 1 ? '..D..D.D.D..Dbb..b. .D..D...D.D...Dbb.. .D..D...D..D.......' : '..D.D..D..D.Dbb..b. .D..D.D...D...Dbb.. D...D.D....D.......', P);
  return '#201a10';
});
/* ---- 제7막 눈 덮인 고개(희푸른 눈밭) ---- */
/* 조마구: 주둥이도 닷 발, 꽁지도 닷 발(「주둥이 닷 발 꽁지 닷 발」) */
// prettier-ignore
MOB_ART.jomagu = mobArt(16, 10, (c, f) => {
  const P = {b: '#544b74', D: '#2c2644', L: '#a094cc', h: '#e04a30', e: '#ffffff', k: '#f0a83c', K: '#a8601c', r: '#c22434', t: '#463e62', T: '#8478ac', y: '#e08a30'};
  c.rows(0, 0, f === 1 ? '................ tt...h.......... .tTtbbb......... ..ttbbLbb....... ....bbbbek...... ....bDbbKkkk.... ....DbbbD.Kkkkk. .....DDD....KKK. ....y..y........ ...yy.yy........' : 'tt.............. tTt..h.......... .tTtbbb......... ..ttbbLbb....... ....bbbbek...... ....bDbbKkkk.... ....DbbbD.Kkkkk. .....DDD....KKK. .....y.y........ ....yy.yy.......', P);
  if (f === 2) c.rows(8, 1, '...kkk.. ..kkkK.. .kkKrr.. ekKrrr.. bKkkkk.. b.Kkkkk. ....KKK. ........', P);
  return '#120e20';
});
/* 설산야차: 흰 갈기와 푸른 살, 어깨에 고드름 */
// prettier-ignore
MOB_ART.baekduyacha = mobArt(20, 18, (c, f) => {
  const P = {f: '#eef4fc', F: '#a4b4cc', s: '#4e74a4', S: '#2c4670', L: '#8ebce8', e: '#ffe060', t: '#ffffff', k: '#0e1626', i: '#9cf0ff', m: '#5a1428'};
  c.rows(0, 0, '......f..f..f....... ....ffff.fff.ff..... ...fffsLLLLsfff..... ..fFfSsssssssff..... ...ffkkssskkssf..... ..fFfSekssekssff.... ..fffSsssLssss.f.... ..fFfStmmmmtsff..... ...fffStmmtSfff..... .i.ffffFffFffff.i... .iFfffFffffFfffFi...', P);
  c.rows(0, 11, f === 2 ? '..LsSfsssSsssfLss... ..sS..SsLsLsS..ssL.. ..S...SssssSs...ss.. ......FfFfFfF.......' : '.LssSfsssSsssfLss... .ssS.SsLsLsS..sss... .Sss.SssssSs..Sss... .Lss.FfFfFfF..Lss...', P);
  if (f === 2) c.rows(13, 5, '..i.i.i ..LsLsL ..sssss ..ssss. .sss...', P);
  else c.rows(0, 15, '.iii..........iii...', P);
  c.rows(0, 15, f === 1 ? '.....fffffff........ ....Sss...Sss....... ....fff...fff.......' : '.....fffffff........ .....SsS.SsS........ ....ffff.ffff.......', P);
  return '#0a1220';
});
/* 금강야차: 금빛 살에 불꽃 머리, 붉은 천의를 두르고 금강저를 쥐었다 */
// prettier-ignore
MOB_ART.geumgang = mobArt(21, 18, (c, f) => {
  const P = {g: '#e4b044', G: '#94601a', L: '#fff0a4', r: '#c8342a', R: '#741814', k: '#241008', e: '#ffffff', h: '#e8541c', H: '#ffb040', m: '#5a1010', t: '#ffffff', v: '#c8d0dc', V: '#6a7488'};
  if (f === 3) {
    c.rows(0, 0, '...............hh.... ............h.hHhh... ...........hhHHhhh... ..rr.......GggLggg... .rRrr.....Ggkkgkkg... .r..rrrrr.GggekgekG.. .....rrrrrgggggLgg... ....GgggggGgtmmmtG... ...GgggggggGtmmmt.... ..GggGggggLgGGGG..... ..GgG.GgggggLLggL.... ..gg...GggggggGgggL.. .ggG....RRRRR...ggvvv ggG...rrrrrrr...LvVV. gG...rrrr..ggg....... .....ggG....ggG...... ....ggG......ggg..... ....gg...............', P);
    return '#1c0a04';
  }
  const y = f === 2 ? 1 : 0;
  // 어깨 뒤로 휘날리는 천의
  c.rows(1, y + 1, '.rr. rR.. r... rR.. .rR. ..rr ...R', P).rows(14, y, '....rr ...rR. ...r.. ...rR. ..rR.. .rR... rr.... R.....', P);
  c.rows(0, y, '.......h...h......... .....h.hh.hh.h....... .....hhhHHhhhh....... ....hhHHHHHHhh....... ....GggLLLLggG....... ....GkkkggkkkG....... ....Ggekggekgg....... ....GtmmmmmmtG....... ..rr.GtmmmmtG.rr..... .rRGggGGGGGGggGRr.... .rGggLggLLggLggGr....', P);
  if (f === 2) c.rows(0, 12, '.GggGgggGGgggGgg..... .Ggg.gLggLgg.ggLvvv.. ..gg.RRRRRRR..LgvV... .....rrrrrrrr........ ...ggGrr..rrGgg...... ..ggg........ggg.....', P);
  else c.rows(0, 11, '.Ggg.gggGGggg.ggG.... ..gg.gLggLggG..ggv... .Lgg.GggggggG..Lgvvv. .ggG.RRRRRRR...ggvVV. .....rrrRrrr.....v... ' + (f === 1 ? '....ggG...ggG........ ...ggg....ggg........' : '.....ggG.ggG......... ....ggg..ggg.........'), P);
  return '#1c0a04';
});
/* ---- 엘리트가 불러내는 둘 ---- */
/* 대통 여인: 죽통 나그네의 대통에서 나온 여인. 치마 끝이 대통에서 나온 푸른 빛으로 풀린다 */
// prettier-ignore
MOB_ART.juknyeo = mobArt(14, 17, (c, f) => {
  const P = {h: '#1c1628', H: '#54466e', s: '#ffe6d2', S: '#d4a48c', k: '#241420', r: '#e03c50', p: '#f28aac', P: '#a83c64', L: '#ffc8d8', y: '#fff0b8', g: '#8ade7a', G: '#3f8a4a'};
  c.rows(0, 0, '...hh......... ..hhhhhhh..... ..hhHHhhhh.... ...hhhssssh... ...hhsksks.... ...hhsksks.... ....hsssrs.... .....Sss...... ....yyrrrL.... ...yyyrryyy...', P);
  if (f === 2) c.rows(9, 4, '...LL ..LL. .yy.. yy...', P).rows(0, 10, '..yy.pppp ..LL.pppp', P);
  else c.rows(0, 10, '..yy.pppp.yyL. ..LL.pppp..LL.', P);
  c.rows(0, 11, f === 1 ? '....PppppL.... ...PppppppL... ..PPppLpppL... ..PpppLppppL.. ...gGgLggg.... ....g..g......' : '....PppppL.... ...PppppppL... ...PppLpppL... ..PpppLppppL.. ...ggGgLgg.... .....g..g.....', P);
  return '#1a0e1c';
});
/* 새끼 곰: 어미 등에 업혀 있던 그 새끼 */
// prettier-ignore
MOB_ART.gomsaekki = mobArt(16, 13, (c, f) => {
  const P = {b: '#8a6242', D: '#4f3322', L: '#b88a5e', w: '#efd2a2', k: '#160c08', n: '#2a1810', t: '#fff6e0', m: '#7a1c20'};
  if (f === 2) c.rows(2, 0, '.bb...bb... .bDbbbDb... .bLLbbbb..t bbkbbkbb.bb bwwnnwwb.bb bwwwwwwbbb. .bwmmwbbb.. bbbbbbbb... bbLwwLb.... .bLwwLb.... .bbwwbb.... .Db.Db..... .DD.DD.....', P);
  else {
    c.rows(0, 1, '.........bb..bb. ...LLLL..bDbbDb. ..Lbbbbbbbbbbbb. .Lbbbbbbbbkbbkbb .bbbbbbbbbwwnnww .bbbbbbbbbwwwwww .Dbbbbbbbb.wkkw. .DDbbbbbbbbbb... ..DDDDDDbbbb....', P);
    c.rows(0, 10, f === 1 ? '..DDbb...Dbb.... ...DDb...DDb.... ...ttt...ttt....' : '..DDbb..DDbb.... ..DD.bb.DD.bb... ..tt.tt.tt.tt...', P);
  }
  return '#160c08';
});
regMobArt(Object.keys(MOB_ART));
