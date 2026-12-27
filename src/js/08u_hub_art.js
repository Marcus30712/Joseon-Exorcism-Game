/* ======================= v23.12 창에서 보는 이들의 그림 =======================
   본부 식구 다섯과 판의금부사(두 장면씩), 그리고 『전우치전』 설화의 요괴 둘. 붓과 꺼내 쓰는 법은 08t에 있다.
   분신은 보스 그림 표(BOSS_ART), 도술 그림자는 졸개 그림 표(MOB_ART)에 넣어 그리기·도감·분신술이 다른 요괴와 같은 길을 탄다 */
/* 본부 식구 한 사람. 패랭이 도깨비는 샛길의 안내인과 같은 이다 */
const npcArt = (id, f) => allyPic(id === 'dokkaebi' ? 'dokkaebiG' : id, f);

/* 본부 식구와 판의금부사: 창에서만 보는 큰 그림. 저마다 두 장면(숨쉬기와 손짓) */
// prettier-ignore
(() => {
  /* 주모 순덕: 얹은머리에 붉은 댕기, 짧은 저고리, 앞을 치켜 여민 치마, 놋 국자와 김 나는 가마솥 */
  ally('jumo', {n: 2, w: 31, h: 29}, (c, f) => {
    const P = {...HP, H: '#54424c', y: '#f4cc64', Y: '#c08a30', L: '#ffe9a8', r: '#d8382c', R: '#8e1f1c', w: '#fbf6ea', W: '#cfc4ae', u: '#3c5a9c', U: '#26386a', t: '#6484c8', c: '#3a3844', C: '#5e5c6c', K: '#22202a', n: '#e8b848', N: '#9a6a1c', f: '#ff8a2a', F: '#ffd860', g: '#2a2430', q: '#ffffff', Q: '#d8d2c8'};
    c.rows(
      0,
      1,
      `......hhhhhhh......
....hhHhhhhHhhh....
...hhHhhhhhhhHhh...
...hHhhhrrrhhhHh...
...hhhhrrRrhhhhh...
....hhssssssshh....
....hssssssssshr...
....hsskssskssrr...
....hpssssssspsR...
.....sssmmmsss.r...
......sssssss......
.....yywSSSwyy.....
...yyyyywwwyyyyy...
..yyyyyyrwyyyyyyy..
..yyLyyrrryyyyLyyy.
..yyyyyrrYYyyyyyyy.
..yyyUuuruuuuUYyyy.
..ww.UuuruuuuuU....
..ss.utuuuuuutu....
..ssuuutuuuutuuu...
....uuuutuuutuuuu..
...uuuuuutuuuuuuU..
...uutuuuutuuutuU..
...UuutuuwwwuuuUU..
....UUuuwwWwwUUU...
......wwwWwww......
......www.www......
.....ggg...ggg.....`,
      P
    );
    // 가마솥과 김, 불
    c.rows(
      17,
      20,
      `....CCCC.....
..CCccccCC...
.ccccccccccc.
KKKKKKKKKKKKK
.cCccccccccc.
.ccCcccccccK.
..cccccccKK..
..fFfFfFff...
...fFFFFf....`,
      P
    );
    c.rows(20, f ? 10 : 11, f ? '.q... qq..q .q..q ..qq. ..q.. .q...' : '..q.. .q..q .qq.q ..qq. .q... ..q..', {q: 'rgba(255,255,255,0.75)'});
    if (f) {
      c.rows(14, 13, '..yyy. ...yyy ....ww ....ss', P);
      c.g.l(20, 16, 24, 21, P.n, 1);
      c.g.l(21, 16, 25, 21, P.N, 1);
    } else {
      c.rows(14, 12, '..yyy. ...yyw ....ss ....s.', P);
      c.g.l(20, 15, 22, 5, P.n, 1);
      c.g.l(21, 15, 23, 5, P.N, 1);
      c.rows(20, 1, '.nnn. nFnnN nnnnN .nNN.', P);
    }

    return '#1a1014';
  });
  /* 대장장이 무쇠: 상투에 수건, 텁수룩한 수염, 맨팔에 가죽 앞치마, 쇠메와 모루 */
  ally('daejang', {n: 2, w: 33, h: 30}, (c, f) => {
    const P = {...HP, s: '#d89a6c', S: '#a8683e', L: '#f0bc90', p: '#c86a50', w: '#efe6d2', W: '#b8ac94', a: '#7a4a28', A: '#4e2c16', B: '#a06a3e', o: '#5a5668', O: '#3a3646', g: '#1e1a24', i: '#c4ccd8', I: '#7e889a', J: '#4c5466', u: '#8a5630', U: '#5a3418', f: '#ff7a20', F: '#ffd84a', q: '#fff6c0', c: '#6a4a2e'};
    c.rows(
      0,
      2,
      `.........hhh..........
.........hHh..........
......wwwwwwww........
.....wwWwwwwwww.......
.....hhsssssshh.......
.....hkkssskkss.......
.....hsskssksss.......
.....hsssSSssps.......
.....hhhhhhhhhh.......
......hhhmmhhh........
......hhhhhhhh........
....sssLhhhhsss.......
..ssssaassssaassss....
.sssLsaaaaaaaasLsss...
.ssss.aaBaaaaa.ssss...
.sSss.aaaaaaaa.sSss...
.sss..aBaaaaaa..sss...
.sss.oaaaaaaaao.......
.ssS.oAAAAAAAAo.......
..ss.oaaaaaaaao.......
..SS.oaaBaaaaao.......
....ooaaaaaaaaoo......
....oooaaaaaaooo......
....ooooo..ooooo......
....oOooo..oooOo......
....ooooo..ooooo......
....ggggg..ggggg......
...gggggg..gggggg.....`,
      P
    );
    // 모루와 달군 쇠
    c.rows(
      19,
      21,
      `...fFFFff...
iiiiiiiiiiii
.IIiiiiiiII.
...IIIIII...
....JIIJ....
...cJJJJc...
..cccccccc..
..cucccucc..
..cccccccc..`,
      P
    );
    if (f) {
      // 내리침
      c.rows(15, 14, 'ssss.. .sssss ...sss', P);
      c.g.l(20, 16, 25, 17, P.u, 2);
      c.rows(24, 14, 'IIIi IiiI IiiI IIII IIII', P);
      for (const [x, y, k] of [
        [21, 13, 'q'],
        [19, 17, 'F'],
        [30, 12, 'F'],
        [31, 16, 'q'],
        [29, 10, 'f'],
        [22, 10, 'f'],
        [18, 13, 'f'],
        [32, 19, 'F']
      ])
        c.g.d(x + 1, y + 1, P[k]);
    } else {
      c.rows(15, 9, '....ss ...sss ..sss. .sss.. sss...', P);
      c.g.l(20, 10, 24, 4, P.u, 2);
      c.rows(21, 0, '.IIIII. IiiiiiI IiiiiiI JIIIIIJ .JJJJJ.', P);
    }

    return '#140c0c';
  });
  /* 무녀 할멈: 흰 고깔과 장삼, 붉은 띠, 방울 한 쌍, 산통과 산가지 */
  ally('halmeom', {n: 2, w: 31, h: 29}, (c, f) => {
    const P = {...HP, s: '#e8b890', S: '#b88058', w: '#ffffff', W: '#d4cadc', Q: '#a89cba', v: '#dcd8e4', V: '#a8a4b8', r: '#e0382c', R: '#94201c', y: '#ffd23a', Y: '#b8801c', b: '#3a78d8', G: '#3f9a5a', n: '#c08848', N: '#7a4a20', g: '#2a2430', l: '#fff6c0', d: '#34509c', q: '#6484cc'};
    c.rows(
      1,
      0,
      `...........ww........
..........wwww.......
.........wwwWww......
........wwwwWwww.....
.......wwwwwWWwww....
......wwwwwwwWWwww...
.....wwwwwwwwwWWwww..
....WWWWWWWWWWWWWWWW.
.....vvssssssssvv....
.....vsSSssssSSsv....
....vvsskkssskssv....
....vvspsssssspsv....
....v.ssSrrrrSss.....
.......sSsssSss......
......wwwSSSwww......
....wwdddwwwdddww....
...wwwdddrwwdddwww...
...wwWdqddrwdqdWww...
..wwwWddddwrdddWwww..
..wwWWddddwwrddWWww..
..wwW.ddddwwwrd.....
..WWW.rrrrrrrrrr.....
......dddwrrwddd.....
.....dddqwrrwqddd....
.....ddddwrrwdddd....
....wwdddwrRwdddww...
....wwWddwrRwddWww...
....WWWWWWRRWWWWWW...
......ggg....ggg.....`,
      P
    );
    for (const [x, y, k, m] of [
      [5, 5, '#e0384a', '#ffb0b8'],
      [14, 5, '#ffd23a', '#fff2b0'],
      [9, 2, '#4a90e0', '#c8e4ff'],
      [10, 6, '#f08cb8', '#ffd8ea']
    ]) {
      c.g.r(x + 1, y + 1, 2, 2, k);
      c.g.d(x + 1, y + 1, m);
      c.g.d(x, y + 2, k).d(x + 3, y + 1, k);
    }
    // 산통: 산가지 꽂힌 통
    c.rows(
      0,
      19,
      `.l.l.l.
.lNlNl.
.l.l.l.
nnnnnnn
nNrrrNn
nNrrrNn
nNNNNNn
nNNNNNn
NNNNNNN`,
      P
    );
    const B = (x, y) => {
      for (const [i, j] of [
        [0, 2],
        [2, 0],
        [4, 2],
        [1, 4],
        [3, 4],
        [2, 7]
      ])
        c.rows(x + i, y + j, 'yy yY', P);
      c.g.r(x + 3, y + 9, 1, 3, P.R);
      c.g.r(x + 4, y + 9, 1, 3, P.r);
    };
    if (f) {
      c.rows(18, 14, '..ww.. ..www. ..wWw. ...ss.', P);
      B(21, 1);
      c.rows(18, 12, '...ss ..wss .www. www..', P);
      for (const [x, y] of [
        [20, 3],
        [28, 2],
        [29, 7],
        [19, 8]
      ])
        c.g.d(x + 1, y, P.l);
      c.g.l(25, 13, 27, 18, P.b);
      c.g.l(26, 13, 29, 17, P.G);
    } else {
      B(21, 6);
      c.rows(17, 17, 'www... wwwss. .WWsss', P);
      c.g.l(25, 19, 24, 25, P.b);
      c.g.l(26, 19, 27, 25, P.G);
      c.g.l(25, 19, 26, 26, P.r);
    }

    return '#1c1428';
  });
})();

// prettier-ignore
(() => {
  /* 성황신: 서낭나무에 깃든 신. 나뭇가지 관에 오색 천, 나무껍질 살결, 발밑의 돌무더기 */
  ally('seonghwang', {n: 2, w: 33, h: 32}, (c, f) => {
    const P = {
      ...HP,
      s: '#c8a478',
      S: '#8e6a44',
      L: '#e8caa0',
      v: '#eef4ec',
      V: '#aebcae',
      o: '#2f7a5e',
      O: '#1c4c3c',
      l: '#58a884',
      y: '#f0c050',
      Y: '#a8782c',
      n: '#7a5232',
      N: '#4c3018',
      M: '#a27448',
      G: '#4fae5a',
      H: '#2c7a3e',
      J: '#90dc80',
      r: '#e0382c',
      b: '#3a78d8',
      q: '#ffd23a',
      w: '#ffffff',
      g: '#5fbf6a',
      x: '#9aa0ac',
      X: '#666c7a',
      z: '#c8ced8',
      e: '#fff6a0'
    };
    const R = (x, y, col, n, d) => {
      for (let j = 0; j < n; j++) c.g.d(x + 1 + ((j + (f ? 3 : 0)) % 6 < 3 ? 0 : d), y + 1 + j, col);
    };
    // 가지와 잎
    c.rows(
      2,
      0,
      `..GJ.....GJJG.....JG....
.GGJG..GJGGGGJG..GJGG...
.HGGG.GGGGHGGGGG.GGGH...
..nHGGGHGGNGGHGGGHGn....
...nnHGGn.nn.nGGHnn.....
..n..nnn..nn..nnn..n....
......nnn.nn.nnn........
.......nnnnnnnn.........
........nMnnMn..........`,
      P
    );
    // 얼굴과 긴 수염
    c.rows(
      6,
      9,
      `..ssssssssss..
.sLsssssssssS.
.svvssssssvvS.
.sskksssskksS.
.ssekssssekSS.
..sssSSSSssS..
..vvvvvvvvvv..
.vvvvmmmmvvvv.
.vvVvvvvvvVvv.
..vvVvvvvVvv..
...vvVvvVvv...
....vvVVvv....
.....vvvv.....`,
      P
    );
    // 몸: 초록 옷과 금빛 깃
    c.rows(
      1,
      18,
      `....ooo........ooo.....
...ooooo......ooooo....
..oolooyo....oyoolooo..
.oolooooyo..oyooooloo..
.oolooooyyooyyoooolo...
.ooo.ooooyyyyoooo.ooo..
.sss.ooooooooooooo.....
..ss.oloooooooolo......
.....yyyyyyyyyyyy......
....oolooooooolooo.....
....oolooooooolooo.....
...OOOOOOOOOOOOOOOO....`,
      P
    );
    // 돌무더기
    c.rows(
      0,
      29,
      `...zxx..zxx...zxx..zx....
.zxxxX.zxxxX.zxxxX.zxxX..
zxxxxXzxxxxxXzxxxxXxxxxX.`,
      P
    );
    // 오색 천
    R(3, 6, P.r, 10, -1);
    R(6, 7, P.q, 7, -1);
    R(19, 7, P.b, 8, 1);
    R(22, 6, P.w, 10, 1);
    R(24, 4, P.g, 8, 1);
    R(1, 4, P.b, 7, -1);
    // 지팡이(서낭대)와 손
    c.rows(20, f ? 17 : 20, 'oo.. ooss .oss', P);
    c.g.r(25, f ? 6 : 9, 1, f ? 25 : 22, P.n);
    c.g.r(26, f ? 6 : 9, 1, f ? 25 : 22, P.N);
    c.rows(23, f ? 2 : 5, '..y.. .yYy. yYeYy .yYy. ..y..', P);
    for (const [i, col] of [
      [0, P.r],
      [1, P.q],
      [2, P.b],
      [3, P.w],
      [4, P.g]
    ])
      for (let j = 0; j < 4; j++) c.g.d(27 + i * (f ? 1 : 0.8) + (j % 2 ? 0.5 : 0), (f ? 8 : 11) + i * 0.8 + j, col);

    return '#12201a';
  });
  /* 도사 전우치: 삐딱한 갓, 쪽빛 도포와 붉은 술띠, 부채와 호리병. 구름에 걸터앉음 */
  ally('jeonwoochi', {n: 2, w: 33, h: 31}, (c, f) => {
    const P = {...HP, k: '#1b1620', t: '#26222e', T: '#565066', y: '#f0c050', o: '#4c6aa4', O: '#2c3f70', L: '#7c9cd4', l: '#a8c4f0', w: '#fbf6ea', W: '#cfc4ae', r: '#e0402e', R: '#9a241c', g: '#2a2430', c: '#ffffff', C: '#d0d8f0', D: '#9ca8d4', n: '#e89a3c', N: '#a85e1c', q: '#ffd08a', u: '#8a5630'};
    // 구름
    c.rows(
      0,
      24,
      f
        ? `......cccc......cccc.......
..ccccccccccccccccccccccc..
ccccCccccccccccCccccccccccc
cccCCccccccCCccccccccCCcccC
CCCCCCCcCCCCCCCcCCCCCCCCCCC
.CDDDDCCDDDDDDDCCCDDDDDCC..
...DD.....DDD......DD......`
        : `.....cccc.......cccc.......
..cccccccccccccccccccccccc.
cccccCcccccccccccCccccccccc
CcccCCcccccccCCcccccccCCccc
CCCCCCCCcCCCCCcCCCCCCCCCCCC
..CDDDDCCDDDDDCCDDDDDDCCC..
....DD....DD......DDD......`,
      P
    );
    c.rows(
      3,
      0,
      `..........tttt.........
.........ttTtt.........
.........tTttt.........
........ttTttt.........
........yyyyyy.........
.TTTTttttttttttt.......
....tttttttttttttttttt.
......hssssssst........
......hskkskksp........
......hsksssksp........
......hsssSSssS........
.......shhhhhs.........
.......sshmmhs.........
........shhhss.........
.....oowwShSwwoo.......
...oooooowwwoooooo.....
..ooooLooowoooLooooo...
..oooLoooowoooooLooo...
.ooooLoooowooooooo.....
.ooo.oooorrrrooo.......
.ww.ooooorRRrrooo......
.ss.oooLooorroooooo....
...oooooLoooorooooooo..
..OooooooLoooroooooooo.
..OOoooooooooroooOOOww.
...OOOOOOOOOOORO...gg..`,
      P
    );
    // 무릎 옆 호리병
    c.rows(0, 17, '..r.. ..q.. .nnN. ..n.. .nqN. nnnnN nqnnN .nNN.', P);
    if (f) {
      c.rows(19, 12, '.oo.. oooss .oss.', P);
      c.rows(21, 2, '....w.w.... .w.wWwWw.w. wwwWwWwWwww wWwWwWwWwWw .wWwWwWwWw. ..wWwWwWw.. ...rrrrr... ....rrr.... .....u..... .....u.....', P);
    } else {
      c.rows(19, 15, 'ooo.. oooss .oOss', P);
      c.rows(22, 6, '...w.w.w.. .wwWwWwWw. wWwWwWwWww .WwWwWwWw. ..wWwWww.. ...rrrr... ....rr.... ....u..... ....u.....', P);
    }

    return '#141830';
  });
  /* 판의금부사: 사모, 붉은 단령에 두 마리 학 흉배, 물소뿔 띠, 두 손에 받든 전갈 */
  ally('pangeumbu', {n: 2, w: 29, h: 32}, (c, f) => {
    const P = {...HP, t: '#26222e', T: '#585068', o: '#b8302c', O: '#741a1c', L: '#dc5a4a', l: '#f08a70', b: '#1e3a74', B: '#3a62b0', w: '#ffffff', W: '#c8d0dc', r: '#e0402e', y: '#f0c860', Y: '#a87828', q: '#f8ecc8', Q: '#cdb888', g: '#1e1a24', x: '#efe6d2'};
    c.rows(
      0,
      0,
      `..........ttttt............
.........ttTtttt...........
.........tTttttt...........
.........tTttttt...........
..TTTTT.tttttttttt.TTTTT...
.TttttTTttttttttttTTttttT..
..TTTTT.tttttttttt.TTTTT...
........hsssssssh..........
........hskksskks..........
........hssksskssS.........
........pssssSssp..........
.........shhhhhs...........
.........sshmmhs...........
..........hhhhh............
..........shhhs............
......oooxxhhhxxooo........
....ooooooxxhxxoooooo......
...oooLooooohoooooLooo.....
...ooLoobbbbbbbbbooLoo.....
..oooLoobwWbbbwWbooLooo....
..ooLooobbwwbwwbbooLooo....
..ooLooobBwwBwwBbooLooo....
..oooooobbbbwbbbbooooo.....
..OooOoobBBBBBBBbooOoO.....
..OOO.yYyYyYyYyYy.OOO......
......oooooooooooo.........
.....oooLoooooLoooo........
.....oooLoooooLoooo........
....ooooLoooooLooooo.......
....ooooooooooooooooo......
....OOOOOOOOOOOOOOOOO......
.....ggggg....ggggg........`,
      P
    );
    if (f) {
      c.rows(
        4,
        18,
        `....................
...qqqqqqqqqqqq.....
..Qqqqqqqqqqqqqq....
..QqkqkqkqkqkqrQ....
.sQqkqkqkqkqkqrQs...
.sQqkqqkqqkqkqqQs...
..Qqqqqqqqqqqqqq....
...QQQQQQQQQQQQ.....`,
        P
      );
    } else {
      c.rows(
        8,
        20,
        `..............
..............
.ssqqqqqqqss..
.sssqrqqqqsss.
..ssqrqqqqss..
....QQQQQQ....`,
        P
      );
    }

    return '#1c0c10';
  });
})();

/* 『전우치전』 설화의 둘 */
// prettier-ignore
(() => {
  const talis = (c, x, y, a, k = 1) => {
    const C = Math.cos(a),
      S = Math.sin(a),
      q = (u, v) => [x + u * C - v * S, y + u * S + v * C];
    c.p([q(-2.2 * k, -4 * k), q(2.2 * k, -4 * k), q(2.2 * k, 4 * k), q(-2.2 * k, 4 * k)], '#f4dc8c');
    for (const [u, v] of [
      [0, -2.6],
      [-1, -1.4],
      [1, -1.4],
      [0, -0.2],
      [-1, 1],
      [1, 1],
      [0, 2.4]
    ]) {
      const [i, j] = q(u * k, v * k);
      c.d(i, j, '#d2402e');
    }
  };
  /* 분신 한 사람의 윤곽: dx만큼 옆, 빛깔 K */
  const shade = (c, dx, dy, K, D) => {
    const m = P => P.map(([x, y]) => [x + dx, y + dy]);
    c.p(
      m([
        [27, 7],
        [39, 7],
        [40, 18],
        [26, 18]
      ]),
      K
    )
      .e(14 + dx, 15.5 + dy, 52 + dx, 22 + dy, K)
      .p(
        m([
          [27, 20],
          [39, 20],
          [38, 31],
          [35, 34],
          [31, 34],
          [28, 31]
        ]),
        K
      )
      .p(
        m([
          [22, 33],
          [44, 33],
          [50, 44],
          [53, 64],
          [46, 60],
          [41, 67],
          [35, 61],
          [28, 68],
          [22, 61],
          [13, 66],
          [16, 44]
        ]),
        K
      )
      .p(
        m([
          [30, 36],
          [35, 36],
          [34, 60],
          [29, 62]
        ]),
        D
      );
  };
  /* 전우치의 분신: 도술이 저 혼자 걸어 나온 것이라, 산 사람이 아니라 먹과 종이로 된 전우치다. 양옆으로 그림자 둘이 갈라져 나온다 */
  BOSS_ART.jwclone = [
    bigArt(
      72,
      72,
      1,
      3,
      2,
      (c, f) => {
        const y = f ? 1 : 0,
          o = '#34467c',
          D = '#1d2750',
          L = '#5c78ba',
          I = '#10142a',
          w = '#f6f0e0',
          W = '#c6bca6';
        // 양옆으로 갈라져 나오는 그림자 둘
        shade(c, f ? -14 : -10, f ? 2 : 1, '#2a3664', '#36447a');
        shade(c, f ? 14 : 10, f ? 2 : 1, '#2a3664', '#36447a');
        for (const s of [-1, 1]) {
          const X = 33 + s * (f ? 14 : 10);
          c.r(X - 4, 26 + (f ? 2 : 1), 2, 2, '#8fd8ff').r(X + 2, 26 + (f ? 2 : 1), 2, 2, '#8fd8ff');
        }
        {
          const B = [
            [21, 34 + y],
            [45, 34 + y],
            [51, 45 + y],
            [54, 63],
            [49, 60],
            [46, 66],
            [41, 61],
            [37, 68],
            [32, 62],
            [27, 69],
            [23, 62],
            [17, 67],
            [12, 63],
            [15, 45 + y]
          ];
          for (const [i, j] of [
            [-1, 0],
            [1, 0],
            [0, -1]
          ])
            c.p(
              B.map(([a, b]) => [a + i, b + j]),
              I
            );
          c.p(
            [
              [25, 19 + y],
              [41, 19 + y],
              [41, 33 + y],
              [37, 37 + y],
              [29, 37 + y],
              [25, 33 + y]
            ],
            I
          );
        }
        // 가운데 몸: 도포 자락 끝은 먹물이 되어 흘러내린다
        c.p(
          [
            [21, 34 + y],
            [45, 34 + y],
            [51, 45 + y],
            [54, 63],
            [49, 60],
            [46, 66],
            [41, 61],
            [37, 68],
            [32, 62],
            [27, 69],
            [23, 62],
            [17, 67],
            [12, 63],
            [15, 45 + y]
          ],
          o
        );
        c.p(
          [
            [21, 34 + y],
            [27, 34 + y],
            [24, 50 + y],
            [23, 62],
            [17, 67],
            [12, 63],
            [15, 45 + y]
          ],
          D
        ).p(
          [
            [43, 40 + y],
            [51, 45 + y],
            [54, 63],
            [49, 60],
            [46, 66],
            [44, 56]
          ],
          D
        );
        c.p(
          [
            [28, 34 + y],
            [38, 34 + y],
            [34, 43 + y]
          ],
          w
        )
          .p(
            [
              [33, 40 + y],
              [35, 40 + y],
              [34, 60],
              [31, 61]
            ],
            D
          )
          .l(27, 44 + y, 25, 58, L)
          .l(39, 46 + y, 41, 58, L)
          .l(20, 46 + y, 17, 58, L);
        for (const [a, b, n] of [
          [16, 66, 3],
          [27, 68, 3],
          [37, 67, 4],
          [46, 65, 4],
          [52, 62, 3]
        ])
          for (let j = 0; j < n; j++) c.d(a, b + j, j > 1 ? I : D);
        // 붉은 술띠
        c.p(
          [
            [20, 47 + y],
            [46, 47 + y],
            [46, 50 + y],
            [20, 50 + y]
          ],
          '#c8362c'
        )
          .r(21, 49 + y, 24, 1, '#7c1c1c')
          .p(
            [
              [29, 49 + y],
              [33, 49 + y],
              [31, 60 + y],
              [27, 59 + y]
            ],
            '#e0503c'
          )
          .p(
            [
              [33, 49 + y],
              [36, 49 + y],
              [37, 57 + y],
              [34, 58 + y]
            ],
            '#a8281f'
          );
        // 종이 얼굴: 붓으로 그린 눈썹과 눈, 한쪽 눈은 먹이 번졌다
        c.p(
          [
            [26, 20 + y],
            [40, 20 + y],
            [40.5, 28 + y],
            [39, 33 + y],
            [35, 36 + y],
            [31, 36 + y],
            [27, 33 + y],
            [25.5, 28 + y]
          ],
          w
        ).p(
          [
            [26, 20 + y],
            [28.6, 20 + y],
            [29, 34.5 + y],
            [27, 33 + y],
            [25.5, 28 + y]
          ],
          W
        );
        c.l(28, 23 + y, 31, 22 + y, I, 1)
          .l(35, 22 + y, 38, 23 + y, I, 1)
          .r(29, 25 + y, 3, 2, I)
          .d(30, 25 + y, '#8fd8ff');
        c.r(35, 25 + y, 3, 2, I)
          .d(36, 25 + y, '#8fd8ff')
          .r(38, 26 + y, 2, 2, '#5a5648')
          .r(37, 27 + y, 1, 5, I)
          .r(39, 28 + y, 1, 3, '#5a5648')
          .d(37, 33 + y, I);
        c.d(32, 28 + y, W)
          .d(33, 28 + y, '#a89c84')
          .l(29, 31 + y, 32, 29.6 + y, I)
          .l(34, 29.6 + y, 37, 31 + y, I)
          .l(31, 32 + y, 35, 32 + y, '#a02c24')
          .d(36, 31.5 + y, '#a02c24')
          .r(32, 34 + y, 3, 4, I)
          .d(33, 38 + y, I);
        // 갓: 챙의 한쪽이 먹으로 흩어진다
        c.e(13, 15 + y, 53, 22 + y, I)
          .e(16, 16 + y, 50, 20 + y, '#262c4c')
          .p(
            [
              [27, 5 + y],
              [39, 5 + y],
              [40.5, 18 + y],
              [25.5, 18 + y]
            ],
            I
          )
          .p(
            [
              [28, 6 + y],
              [30, 6 + y],
              [29, 16 + y],
              [27, 16 + y]
            ],
            '#444c78'
          )
          .r(26, 15 + y, 15, 2, '#c8362c');
        for (const [a, b] of [
          [11, 17],
          [9, 19],
          [8, 16],
          [6, 18],
          [5, 21],
          [54, 20],
          [56, 18],
          [57, 21]
        ])
          c.r(a, b + y, 2, 1, I);
        c.l(27, 21 + y, 28, 38 + y, '#7fd8c0').l(39, 21 + y, 38, 38 + y, '#7fd8c0');
        // 소매와 손: 왼손은 부적을 뿌리고 오른손은 검은 부채
        if (f) {
          c.p(
            [
              [21, 35],
              [27, 37],
              [19, 45],
              [8, 41],
              [4, 34],
              [10, 32]
            ],
            o
          )
            .p(
              [
                [4, 34],
                [10, 32],
                [12, 37],
                [8, 41]
              ],
              D
            )
            .e(1, 30, 6, 35, w);
          talis(c, 0, 24, -0.5);
          talis(c, 8, 20, 0.3, 0.9);
          talis(c, -1, 41, -1.1, 0.9);
          c.p(
            [
              [45, 35],
              [40, 37],
              [48, 42],
              [57, 33],
              [60, 26],
              [54, 25]
            ],
            o
          )
            .p(
              [
                [54, 25],
                [60, 26],
                [58, 31],
                [53, 29]
              ],
              D
            )
            .e(56, 21, 61, 26, w);
          c.p(
            [
              [59, 23],
              [46, 8],
              [53, 3],
              [62, 1],
              [70, 5]
            ],
            I
          ).p(
            [
              [59, 22],
              [49, 9],
              [54, 5],
              [62, 3],
              [68, 6]
            ],
            '#2e3a68'
          );
          for (const [a, b] of [
            [48, 9],
            [53, 5],
            [58, 3],
            [63, 3],
            [68, 6]
          ])
            c.l(59, 22, a, b, '#8fa4dc');
          c.e(56, 5, 62, 11, '#ffe27a').e(58, 4, 64, 10, '#2e3a68');
        } else {
          c.p(
            [
              [21, 35],
              [27, 37],
              [22, 48],
              [12, 50],
              [9, 44],
              [14, 40]
            ],
            o
          )
            .p(
              [
                [9, 44],
                [14, 42],
                [15, 49],
                [12, 50]
              ],
              D
            )
            .e(8, 46, 13, 51, w);
          talis(c, 7, 41, -0.35);
          talis(c, 2, 34, -0.8, 0.9);
          talis(c, 5, 54, 0.5, 0.9);
          c.p(
            [
              [45, 35],
              [40, 37],
              [46, 48],
              [55, 48],
              [58, 42],
              [52, 39]
            ],
            o
          )
            .p(
              [
                [52, 39],
                [58, 42],
                [55, 48],
                [51, 46]
              ],
              D
            )
            .e(54, 40, 59, 45, w);
          c.p(
            [
              [57, 42],
              [50, 26],
              [57, 22],
              [65, 24],
              [70, 31]
            ],
            I
          ).p(
            [
              [57, 41],
              [52, 27],
              [58, 24],
              [65, 26],
              [68, 31]
            ],
            '#2e3a68'
          );
          for (const [a, b] of [
            [52, 27],
            [56, 24],
            [61, 24],
            [65, 26],
            [68, 31]
          ])
            c.l(57, 41, a, b, '#8fa4dc');
          c.e(58, 26, 63, 31, '#ffe27a').e(60, 25, 65, 30, '#2e3a68');
        }
        return '#060814';
      },
      2,
      1,
      1
    )
  ];
  /* 도술 그림자: 먹으로 빚은 작은 전우치. 가슴의 부적이 몸을 묶고 있다. 떠 있기 둘과 부적 던지기 하나 */
  MOB_ART.jwshade = mobArt(20, 20, (c, f) => {
    const P = {o: '#3c4c86', O: '#232c54', L: '#6880c4', k: '#12162c', t: '#1a2040', T: '#4a568c', e: '#9fe4ff', q: '#f4dc8c', r: '#d2402e', y: '#c8362c', w: '#f6f0e0', I: '#0e1226'},
      y = f === 1 ? 1 : 0;
    c.rows(
      1,
      0 + y,
      `....tttt.......
...tTtttt......
...tTtttt......
...yyyyyy......
TTtttttttttt...
.tttttttttttt..
...OOOOOOO.....
...OeOOeOO.....
...OOOOOOO.....
..ooOOOOooo....
.ooooqqqoooo...
.oLooqrqoooo...
oooooqrqoLooo..
.oooyqqqyyoo...
..oooooooooo...
..oLoooooLoo...
.ooooOooooooo..
.oOoo.oOoo.oO..`,
      P
    );
    c.rows(1, 18 + y, f ? '..O..o..O..O...' : '.O...O..o...O..', P);
    if (f === 2) {
      c.rows(12, 8, '....oo ..oooo ooooo. ooo... '.trim(), P);
      c.rows(17, 4, 'qqq qrq qrq qqq', P);
    } else c.rows(12, 10 + y, 'o.... ooo.. .ooo. ..o..', P);

    return '#060814';
  });
})();
regBossArt(['jwclone']);
BOSS_FACE.jwclone = [24, 15];
regMobArt(['jwshade']);
