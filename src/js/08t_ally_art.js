/* ======================= v23.12 조력자의 그림 =======================
   곁에서 돕는 이들: 산짐승 동무(레벨 1·4·6·8에 자란다) · 기술로 부르는 사람들 · 하늘 신령 · 안내인. 창에서 보는 이들은 08u에 있다.
   장면은 0·1 걷기(떠 있기·서 있기), 2 치기(가호·손짓). 모두 오른쪽을 본다. 규칙은 하나도 건드리지 않는다.
   그림의 근거와 각색: docs/superpowers/specs/2026-12-27-helpers-design.md §7
   글자 그림(02b의 rows): 글자 하나가 도트 한 칸, 빈칸이나 줄바꿈에서 줄이 바뀐다. 02(PSPR)·06(GNPC)이 비워 둔 자리를 채우므로 그 뒤에 있어야 한다 */
const ALLY_ART = {}, // 이름표 → {n: 장면 수, pic: 장면 → 그림}
  ALLY_PICS = {};
/* 그림 한 벌: n 장면 수, w·h 도트 크기(테두리 한 칸은 따로 붙는다), dy 통째로 내려 그리는 칸.
   cx = 몸의 가운데 줄(테두리 칸까지 센 자리). 무기가 앞으로 길어도 몸이 제자리에 서고 돌아설 때 옆으로 튀지 않게, 모자란 쪽에 빈칸을 댄다.
   fn(붓, 장면)이 테두리 색을 돌려준다.
   퇴마사처럼 「검은 요괴용 밝은 테두리」는 두르지 않는다(동작에 따라 켜졌다 꺼졌다 하지 않게) */
function ally(id, {n = 3, w, h, dy = 0, cx = 0}, fn) {
  ALLY_ART[id] = {
    n,
    pic: f => {
      const c = new BPX(w, h, 1, 0, dy),
        line = fn(c, f),
        g = c.g,
        gap = cx ? Math.round(g.w - cx * 2) : 0;
      if (gap) {
        const q = new PX(g.w + Math.abs(gap), g.h);
        g.m.forEach((v, i) => v && q.d((i % g.w) + Math.max(0, gap), Math.floor(i / g.w), v));
        c.g = q;
      }
      return variants(c.paint(line), false);
    }
  };
}
const allyPic = (id, f) => ALLY_PICS[id + f] || (ALLY_PICS[id + f] = ALLY_ART[id].pic(f)); // 처음 쓸 때 만들어 기억한다
const allyK = () => Math.min(1.5, entK()); // 「요괴와 물건 크기 2배」에서는 새 졸개처럼 1.5배까지
const allyStep = t => (Math.sin(t * 14) > 0 ? 1 : 0); // 걸음의 두 장면: 0.22초마다 번갈아
/* 산짐승 동무는 레벨 1·4·6·8에 모습이 자란다 */
const petForm = lv => (lv >= 8 ? 4 : lv >= 6 ? 3 : lv >= 4 ? 2 : 1);
const petPic = (type, lv, f) => allyPic(type + petForm(lv), f);
/* 옛 표의 자리: 펫을 고르는 창과 도움말은 레벨 4의 모습, 안내인은 첫 장 */
for (const t of ['tiger', 'bear', 'falcon'])
  Object.defineProperty(PSPR, t, {configurable: true, enumerable: true, get: () => petPic(t, 4, 0)});
for (const [k, id] of [
  ['halmi', 'halmi'],
  ['pojol', 'pojol'],
  ['dokkaebi', 'dokkaebiG']
])
  Object.defineProperty(GNPC, k, {configurable: true, enumerable: true, get: () => allyPic(id, 0)});

/* 사람의 살과 흔히 쓰는 빛깔: s·S 살, p 뺨, k 눈, h·H 머리, w·W 흰 옷, m 입 */
// prettier-ignore
const HP = {s: '#f0c096', S: '#cf9468', p: '#ee9a84', k: '#1b1620', h: '#241a1e', H: '#4a3a40', w: '#f4efe2', W: '#cdc3ac', m: '#a0382e'};

/* 범: 민화 까치호랑이의 둥근 눈과 얼룩. 새끼 범(1) → 범(4) → 산군(6, 이마의 王 무늬와 등에 앉은 까치) → 백호(8, 흰 털과 푸른 불꽃) */
// prettier-ignore
(() => {
  const T = {o: '#e08a30', O: '#a8561c', L: '#ffc268', w: '#fff4de', k: '#2a1816', e: '#ffe45a', p: '#e8786a', m: '#a82a2a'};
  const B = {o: '#e6ecf8', O: '#93a3c4', L: '#ffffff', w: '#ffffff', k: '#2a3658', e: '#7af0ff', p: '#e89aa8', m: '#b83a4a', f: '#5ac8ff', F: '#c8f4ff'};
  ally('tiger1', {w: 15, h: 12}, (c, f) => {
    const P = T,
      y = f === 1 ? 1 : 0;
    if (f === 2) {
      c.rows(0, 3, 'k......... ok........ .oo....... ..oLooLooo .Ookookook OOwwwwwwww Ow........ w.........', P);
      c.rows(8, 8, 'OOooo ..Oww', P);
    } else {
      c.rows(0, 2 + y, 'ok. o.. ko. .oo', P);
      c.rows(2, 5 + y, '.oLooLo kookook kookook Owwwwww', P);
      c.rows(2, 9 + y, f ? '.Oo.Oo. .ww.ww.' : 'Oo.oOo.o ww.www.w', P);
    }
    c.rows(5, f === 2 ? 0 : y, 'oo.....oo kLo...oLk .oookooo. ooookoooo oeekokeeo oekokokeo owwwpwwwo ' + (f === 2 ? '.wkmmmkw. ..owwwo..' : '.owwkwwo. ..owwwo..'), P);
    return '#1c0e0c';
  });
  /* 얼굴: 앞을 보는 둥근 얼굴 */
  const face = (c, x, y, P, roar) => c.rows(x, y, '.oo....oo. okLo..oLko .oookkooo. koookkoook ooeekkeeoo ooekookeoo kowwppwwok ' + (roar ? '.owkkkkwo. ..wmmmmw.. ..owwwwo..' : '.owwkkwwo. ..owwwwo..'), P);
  ally('tiger2', {w: 19, h: 15}, (c, f) => {
    const P = T,
      y = f === 1 ? 1 : 0;
    if (f === 2) {
      c.rows(0, 3, 'kk.......... .ko......... ..oo........ ..ooooooooo. .okoLkoLkooo Ookookookooo OOkookookooo OOOwwwwwwwww Ok.......... ww..........', P);
      c.rows(10, 10, 'OOoooo. ..OOoww', P);
      face(c, 9, 0, P, 1);
    } else {
      c.rows(0, 1 + y, '.ok. ok.. o... k... ok.. .oo.', P);
      c.rows(1, 6 + y, '..ooooooooo okoLkoLkoLk okookookook Ookookookook OOowwwwwwoo', P);
      c.rows(1, 11 + y, f ? '.OOo..OOo. ..Oo...Oo. ..ww...ww.' : 'OO.oo.OO.oo Ok.ok.Ok.ok ww.ww.ww.ww', P);
      face(c, 9, y, P, 0);
    }

    return '#1c0e0c';
  });
  /* 산군과 백호의 큰 얼굴 */
  const big = (c, x, y, P, roar) => c.rows(x, y, '.oo.....oo. okLo...oLko .ookkkkkoo. ooookkkoooo koookkkoook oooeekeeooo ooweekeewoo kowwpppwwok ' + (roar ? 'oowkmmmkwoo .owwmmmwwo. ..owwwwwo..' : 'oowwkkkwwoo .owwwwwwwo. ..oowwwoo..'), P);
  const body = (c, x, y, f, P) => {
    c.rows(x, y, '..ooooooooooo .okoLkoLkoLko ookookookooko ookookookooko Ookookookooko OOoowwwwwwwoo .OOwwwwwwwwo.', P);
    c.rows(x, y + 7, f ? '..OOo...OOo.. ..Ook...Ook.. ..www...www..' : '.OO.oo.OO.oo. .Ok.ok.Ok.ok. .ww.ww.ww.ww.', P);
  };
  const leap = (c, x, y, P) => {
    c.rows(x, y, 'kk............ .ko........... ..oo.......... ...oooooooooo. ..kLookLookLoo .ookookookookoo Ookookookookoo OOookookookooo OOOwwwwwwwwwww OOk........... www...........', P);
    c.rows(x + 11, y + 9, 'OOooook. ..OOooow ....OOww', P);
  };
  ally('tiger3', {w: 22, h: 17}, (c, f) => {
    const P = T,
      y = f === 1 ? 1 : 0;
    if (f === 2) {
      leap(c, 0, 3, P);
      big(c, 11, 0, P, 1);
    } else {
      c.rows(0, 2 + y, '.okk okk. oo.. kk.. ko.. .oo.', P);
      body(c, 1, 6 + y, f, P);
      big(c, 11, y, P, 0);
      c.rows(3, 2 + y, '...kk.. .ekwkk. ..wwkbb ...k...', {k: '#1c1826', w: '#ffffff', b: '#4a7ad0', e: '#f0b030'});
    }

    return '#1c0e0c';
  });
  ally('tiger4', {w: 24, h: 19}, (c, f) => {
    const P = B,
      y = f === 1 ? 1 : 0;
    if (f === 2) {
      leap(c, 1, 4, P);
      c.rows(0, 2, '.f. fFf .f.', P);
      c.rows(5, 5, 'f..f..f fF.fF.f', P);
      big(c, 12, 0, P, 1);
    } else {
      c.rows(0, 1 + y, f ? '.fF. fFf. .k.. okk. oo.. kk.. ko.. .oo.' : '..f. .fF. .k.. okk. oo.. kk.. ko.. .oo.', P);
      body(c, 2, 8 + y, f, P);
      c.rows(4, 5 + y, f ? '.f..f..f fF.fF.fF .F..F..F' : 'f..f..f. fF.fF.fF F..F..F.', P);
      big(c, 12, 1 + y, P, 0);
    }

    return '#141c34';
  });
})();

/* 반달곰: 온몸이 검고 가슴에 흰 반달. 새끼(1) → 반달곰(4) → 큰 반달곰(6, 일어섬) → 달을 진 곰(8, 등 뒤에 초승달, 가슴의 반달이 빛남) */
// prettier-ignore
(() => {
  const B = {o: '#54424a', O: '#34262e', L: '#7e666c', n: '#c8a07a', N: '#94704c', k: '#0c080c', w: '#fff8e8', r: '#b83a3a', e: '#ffffff'};
  const M = {...B, o: '#444468', O: '#2a2846', L: '#7672a8', n: '#c8b0a8', w: '#fff6c8', y: '#ffd95a', Y: '#fff6c8', e: '#ffe27a'};
  ally('bear1', {w: 14, h: 14}, (c, f) => {
    const P = B,
      y = f === 1 ? 1 : 0;
    c.rows(1, 4 + y, '...ooooo. ..ooooooo .oooooooo oooooooow Oooooooww OOooooow. OOOooooo.', P);
    c.rows(1, 11 + y, f === 2 ? '.OOo..... .kO......' : f ? '.OOo.OOo. .kO..kO..' : 'OOo.oOOo. kO..kkO..', P);
    if (f === 2) c.rows(9, 8, '.ooL oooL OOok', P);
    c.rows(5, f === 2 ? 1 : y, '.oo...oo. oLo...oLo .ooooooo. ooooooooo oekoooeko okkonokko' + ' oonnknnoo .onnnnno. ' + (f === 2 ? '..nrrrn..' : '..nnknn..'), P);
    return '#120c10';
  });
  ally('bear2', {w: 19, h: 17}, (c, f) => {
    const P = B,
      y = f === 1 ? 2 : 1;
    if (f === 2) {
      // 몸을 세워 앞발을 치켜든다
      c.rows(2, 6, '...ooooooo.. ..ooooooooo. .oooooooooo. .ooowoowooo. ooooowwwooo. oooooowoooo. OooooooooooO OOoooooooooO OOOoooooooOO .OOO....OOO. .kkk....kkk.', P);
      c.rows(12, 4, '.LoL. oooo. .ooo. .oo.. oo...', P);
      c.rows(0, 7, '.oo ooo LoL', P);
      c.rows(4, 0, '.oo...oo. oLo...oLo .ooooooo. ooooooooo oekoooeko okkonokko oonnknnoo ..nrrrn..', P);
    } else {
      c.rows(1, 5 + y, '..oooooooo.. .ooooooooooo oooooooooooo oooooooooooo Oooooooooooo OOoooooooooo OOOooooooooo', P);
      c.rows(1, 12 + y, f ? '.OOOo...OOOo .OOo....OOo. .kkk....kkk.' : 'OOOo.oo.OOOo OOo..oo.OOo. kkk..kk.kkk.', P);
      c.rows(9, 2 + y, '.oo...oo. oLo...oLo .ooooooo. ooooooooo oekoooeko okkonokko oonnknnoo .onnnnno. ..nnknn..', P);
      c.rows(10, 11 + y, 'w...w .www.', P);
    }

    return '#120c10';
  });
  const HEAD = (c, x, y, P, roar, glow) => c.rows(x, y, '.ooo...ooo. oLLo...oLLo .ooooooooo. ooooooooooo ' + (glow ? 'ooeeoooeeoo ooekoookeoo' : 'ooekoooekoo ookkoookkoo') + ' ooonnnnnooo oonnkkknnoo ' + (roar ? '.onrkkkrno. ..nrrrrrn..' : '.onnnknnno. ..nnkkknn..'), P);
  ally('bear3', {w: 22, h: 19}, (c, f) => {
    const P = B,
      y = f === 1 ? 1 : 0;
    c.rows(4, 8 + y, '..oooooooooo.. .oooooooooooo. oooooooooooooo oowwooooooowwo' + ' oowwwwoowwwwoo ooowwwwwwwwooo ooooowwwwooooo Oooooooooooooo OOooooooooooOO .OOOoooooooOO.', P);
    c.rows(4, 18, f === 1 ? 'kkkk......kkkk' : 'kkkkk....kkkkk', P);
    if (f === 2) {
      c.rows(16, 2, 'L.L.L ooooo ooooo .oooo .ooo. .ooo. ooo.. oo...', P);
      c.rows(1, 2, 'L.L.L ooooo ooooo oooo. .ooo. .oooo ..ooo ...oo', P);
    } else {
      c.rows(1, 10 + y, '..ooo .oooo oooo. oooo. LoLo.', P);
      c.rows(16, 10 + y, 'ooo.. oooo. .oooo .oooo .LoLo', P);
    }
    HEAD(c, 6, f === 2 ? 0 : y, P, f === 2);
    return '#120c10';
  });
  ally('bear4', {w: 27, h: 23}, (c, f) => {
    const P = M,
      y = f === 1 ? 1 : 0;
    // 등 뒤의 초승달: 두 뿔이 어깨 위로 솟는다
    for (let j = 0; j < 24; j++)
      for (let i = 0; i < 29; i++) {
        const a = ((i - 14) / 13) ** 2 + ((j - 9 - y) / 12.5) ** 2,
          b = ((i - 14) / 11.2) ** 2 + ((j - 4 - y) / 11.5) ** 2;
        if (a <= 1 && b > 1) c.g.d(i, j, b < 1.28 ? '#fff6c8' : a > 0.86 ? '#e8b93a' : '#ffe27a');
      }
    c.rows(6, 12 + y, '..oooooooooo.. .oooooooooooo. oooooooooooooo ooyyooooooyyoo ooyYYyooyYYyoo oooyYYYYYYyooo ooooyyYYyyoooo Oooooooooooooo OOooooooooooOO .OOOoooooooOO.', P);
    c.rows(6, 22, f === 1 ? 'kkkk......kkkk' : 'kkkkk....kkkkk', P);
    if (f === 2) {
      c.rows(18, 5, 'Y.Y.Y ooooo ooooo .oooo .ooo. .ooo. ooo.. oo...', P);
      c.rows(3, 5, 'Y.Y.Y ooooo ooooo oooo. .ooo. .oooo ..ooo ...oo', P);
    } else {
      c.rows(3, 14 + y, '..ooo .oooo oooo. oooo. YoYo.', P);
      c.rows(18, 14 + y, 'ooo.. oooo. .oooo .oooo .YoYo', P);
    }
    HEAD(c, 8, f === 2 ? 3 : 4 + y, P, f === 2, 1);
    return '#141028';
  });
})();

/* 해동청: 등은 검푸른 회색, 배는 흰 바탕에 검은 가로무늬, 눈 밑에 검은 줄. 초지니(1, 한 살 안 된 매, 갈색 깃) → 재지니(4, 두 살, 다리에 붉은 끈) → 삼지니(6, 세 살) → 천리 해동청(8, 푸른 매) */
// prettier-ignore
(() => {
  const F = {o: '#6c788e', O: '#3e465c', L: '#9aa6ba', w: '#f6f0e2', b: '#4a4038', k: '#14121a', y: '#ffd23a', Y: '#e09a28', e: '#ffd23a', r: '#d83a2a', g: '#e8b030'};
  const Y = {...F, o: '#a07446', O: '#644022', L: '#d09c68', w: '#f8e6c2', b: '#7a5230', r: '#d83a2a'};
  const S = {...F, o: '#3a66bc', O: '#1e3676', L: '#74aaf4', w: '#f6fbff', b: '#36508c', f: '#7ad8ff', F: '#d8f8ff', r: '#ffd76a', g: '#ffd76a'};
  const far = P => ({...P, o: P.O, L: P.O, O: pxMix(P.O, '#000000', 0.35), f: P.O, F: P.O});
  /* 0 날개를 치켜듦 · 1 날개를 내림 · 2 내리꽂기(날개를 접음) */
  ally('falcon1', {w: 15, h: 14}, (c, f) => {
    const P = Y;
    if (f === 2) {
      c.rows(0, 0, 'OO........... OoOO......... .OoooO....... ..OooooO..... ...OooooLL... ....OooookeY. ....wbowwOoYy .....wbwww.y. ......bww.... .......r.r...', P);
      return '#201612';
    }
    const W0 = 'O.O..... OOoO.... .OooO... .OoLoO.. ..OoLoO. ...OoooO',
      W1 = '..OoooO. .OoLoO.. .OooO... OOoO.... O.O.....';
    if (f === 0) c.rows(5, 0, W0, far(P));
    else c.rows(5, 8, W1, far(P));
    c.rows(0, 4, '........oLLo. .......ookeY. OOO..ooooOoYy .OOooooowww.y ..OOwbwbww... ....wwbww.... .....r.r.....', P);
    if (f === 0) c.rows(2, 0, W0, P);
    else c.rows(1, 7, W1, P);

    return '#201612';
  });
  const body2 = '...........OOOO... ..........OoooooO. OO........Ooookey. OOOO...ooooowwOyYy .OOOooooooowwOw.y. ..OOOoowbwbwwww... ....OwwbwbwbwO.... ......wwbwbw...... .......yy.yy...... .......r...r......';
  ally('falcon2', {w: 19, h: 17}, (c, f) => {
    const P = F;
    const W0 = 'O..O..O.... OO.OO.OO... .OOooOoO... .OOoooooO.. ..OooLooO.. ...OooLooO. ....OoooooO',
      W1 = '...OoooooO. ..OooLooO.. .OoooLoO... .OOooooO... OO.OO.OO... O..O..O....';
    if (f === 2) {
      c.rows(0, 0, 'OO................ OOOO.............. .OOooOO........... ..OOoooOOO........ ...OOoooooOOO..... ....OOooooooooO... .....OOoooookey... ......OwbwwwwOyYy. .......bwbwwwOw.y. .......wbwbwww.... ........wbwbw..... .........yy.yy.... .........r...r....', P);
      return '#14141c';
    }
    if (f === 0) c.rows(6, 0, W0, far(P));
    else c.rows(6, 10, W1, far(P));
    c.rows(0, 4, body2, P);
    if (f === 0) c.rows(2, 0, W0, P);
    else c.rows(1, 9, W1, P);

    return '#14141c';
  });
  const body3 = '..............OOOOO..... .............OooooooO... .............OooookkeY.. OO..........oooowwOwYYy. OOOO.....oooooowwwOww.Yy .OOOOOoooooooowwwwOww... ..OOOOOooowbwbwbwwww.... ....OOOwwbwbwbwbwwO..... ......OwwbwbwbwbwO...... ........wwbwbwbw........ ..........yy..yy........ .........gyy.gyy........';
  ally('falcon3', {w: 24, h: 21}, (c, f) => {
    const P = F;
    const W0 = 'O...O...O...... OO..OO..OO..... .OO.OOO.OOO.... .OOOOooOoOOO... ..OOOoooooooO.. ..OOooLooLooOO. ...OOooLooLooO. ....OOoooooooOO',
      W1 = '....OOoooooooOO ...OOooLooLooO. ..OOooLooLooO.. ..OOOoooooOO... .OOOOoOoOOO.... .OO.OOO.OOO.... OO..OO..OO..... O...O...O......';
    if (f === 2) {
      c.rows(
        0,
        0,
        'OO..................... OOOO................... .OOOOOO................ ..OOooOOOO............. ...OOoooOOOOO.......... ....OOooooooOOOO....... .....OOooLoooooooOO.... ......OOooLoooookkeY... .......OOoooowwwwOwYYy. ........wbwbwbwwwOww.Yy ........bwbwbwbwwOww... .........bwbwbwbwww.... ..........bwbwbwww..... ...........yyy.yyy..... ...........gy..gy......',
        P
      );
      return '#14141c';
    }
    if (f === 0) c.rows(8, 0, W0, far(P));
    else c.rows(8, 12, W1, far(P));
    c.rows(0, 6, body3, P);
    if (f === 0) c.rows(3, 0, W0, P);
    else c.rows(2, 12, W1, P);

    return '#14141c';
  });
  ally('falcon4', {w: 28, h: 24}, (c, f) => {
    const P = S;
    const W0 = 'f....f....f....... fO...fO...fO...... OOO..OOO..OOO..... .OOO.OOOO.OOOO.... .OOOOOooOOooOOO... ..OOOooooooooooO.. ..OOOoLooLooLooOO. ...OOooLooLooLooO. ....OOooooooooooOO',
      W1 = '....OOooooooooooOO ...OOooLooLooLooO. ..OOOoLooLooLooO.. ..OOOooooooooOO... .OOOOOoOOoOOOO.... .OOO.OOOO.OOO..... OOO..OOO..OO...... fO...fO...f....... f....f............';
    if (f === 2) {
      c.rows(
        0,
        0,
        'f......................... fOO....................... .fOOOO.................... ..fOOooOO................. ...OOooooOOO.............. ....OOooooooOOO........... .....OOooLooooooOOO....... ......OOooLooLoooookkeY... .......OOooLoowwwwwOwYYy.. ........OwbwbwbwwwwOww.Yy. ........wbwbwbwbwwwOww.... .........wbwbwbwbwwww..... ..........wbwbwbwww....... ............yyy.yyy....... ............gy..gy........',
        P
      );
      c.rows(0, 6, 'F.f..... .f.F.... ...f.F.. .....f.F', P);
      return '#0c1430';
    }
    if (f === 0) c.rows(9, 0, W0, far(P));
    else c.rows(9, 14, W1, far(P));
    c.rows(
      0,
      7,
      '.................OOOOO..... ................OooooooO... f...............OooookkeY.. OOO............oooowwOwYYy. fOOOO.......oooooowwwOww.Yy .OOOOOOoooooooooowwwwOww... ..fOOOOOoooowbwbwbwwwww.... .....OOOOwwbwbwbwbwbwwO.... ........OwwbwbwbwbwbwO..... ..........wwbwbwbwbw....... ............yy...yy........ ...........gyy..gyy........',
      P
    );
    if (f === 0) c.rows(3, 0, W0, P);
    else c.rows(2, 14, W1, P);

    return '#0c1430';
  });
})();

/* 기술로 부르는 사람들: 걷기 둘과 치기 하나. 저마다 쓴 것·입은 것·든 것·선 모습이 다르다 */
// prettier-ignore
(() => {
  /* 다리: 바지와 행전, 짚신. f = 0 두 발 모음 · 1 벌림 · 2 내디딤 */
  const legs = (c, x, y, f, P) => c.rows(x, y, f === 2 ? 'aaa..aaa. bb....bbb gg.....gg' : f ? '.aa.aaa. .bb..bb. .gg..gg.' : '.aaaaaa. .bb.bbb. .gg.ggg.', P);
  /* 역졸: 검은 벙거지(하배라 장식이 없다), 흰 옷에 검은 더그레, 붉은 전대, 육모 방망이 */
  ally('yeokjol', {w: 24, h: 18, cx: 8}, (c, f) => {
    const P = {...HP, o: '#2c2834', O: '#1a1722', L: '#565066', r: '#c8402e', R: '#8a261c', a: '#f4efe2', b: '#cdc3ac', g: '#b8985a', c: '#a8482a', C: '#6e2a18', D: '#d87848'},
      y = f === 1 ? 1 : 0,
      d = f === 2 ? 1 : 0;
    legs(c, 3 + d, 15, f, P);
    c.rows(1 + d, 8 + y, '..wwooooww... .wwwoLoooww.. .wwoooooooww. .wwoLoooooow. .ssRrrrrrR... ...ooooooo... ...ooo.oooo..', P);
    c.rows(4 + d, 0 + y, '..LooO... .LoooOO.. .LoooOO.. .OOOOOO..', P);
    c.rows(1 + d, 3 + y, '.LLOOOOOOOLL. ooooooooooooo', P);
    c.rows(4 + d, 5 + y, 'hssssss. hssksks. hSssssps .ssSSSs.', P);
    if (f === 2) {
      c.rows(12, 8, 'ww.... wwwss. ..wsss', P);
      c.g.l(18, 11, 21, 14, '#a8482a', 2);
      c.g.l(18, 10, 22, 14, '#d87848');
      c.rows(16, 9, 'ss ss', P);
    } else {
      const Y = y;
      c.g.l(13, 11 + Y, 17, 3 + Y, P.c, 2);
      c.g.l(13, 10 + Y, 16, 4 + Y, P.D);
      c.g.d(17, 2 + Y, P.D);
      c.rows(11, 10 + Y, '.ss .ss', P);
    }

    return '#120e16';
  });
  /* 수군: 붉은 상모 전립, 쪽빛 더그레, 노란 전대, 긴 창 */
  ally('navy', {w: 27, h: 21, cx: 9}, (c, f) => {
    const P = {...HP, o: '#2f62ac', O: '#1c3c74', L: '#5c94dc', r: '#e04a34', R: '#a02a1e', y: '#f0c050', Y: '#b07c28', t: '#2a2632', T: '#544c60', a: '#f4efe2', b: '#cdc3ac', g: '#2a2430', i: '#eef2fa', I: '#9aa6ba', u: '#8a5630', U: '#5a3418'},
      y = f === 1 ? 1 : 0,
      d = f === 2 ? 2 : 0;
    if (f !== 2) {
      c.g.r(17, 6 + y, 1, 16 - y, P.u);
      c.g.r(18, 6 + y, 1, 16 - y, P.U);
      c.rows(15, 0 + y, '..i. .iiI .iiI .iiI .iiI ..I. .rrR .r.R', P);
    }
    legs(c, 4 + d, 18, f, P);
    c.rows(2 + d, 11 + y, '..wwooooww... .wwwoLoooww.. .wwoooooooww. .wwoLoooooow. .ssYyyyyyY... ...ooooooo... ...ooO.Oooo..', P);
    c.rows(1 + d, 0 + y, '...rrr...... .rRRrrr..... rR..rTttt... r...TTtttt.. ....yyyyyy.. ..TTTttttttt. .tttttttttttt', P);
    c.rows(5 + d, 7 + y, 'hssssss. hssksks. hSssssps .ssSSSs.', P);
    if (f === 2) {
      c.g.r(6, 15, 15, 1, P.u);
      c.g.r(6, 16, 15, 1, P.U);
      c.rows(20, 13, 'r.... rriii riiiii rrIII r....', P);
      c.rows(13, 14, 'ss ss', P);
      c.rows(7, 14, 'ss ss', P);
    } else c.rows(14, 13 + y, 'ww. wss .ss', P);

    return '#0e1220';
  });
  /* 홍의 의병: 붉은 옷, 상투에 흰 머리띠, 환도 */
  ally('uibyeong', {w: 24, h: 21, dy: 2, cx: 8}, (c, f) => {
    const P = {...HP, o: '#d23c30', O: '#8e201c', L: '#f27058', a: '#d23c30', b: '#f4efe2', g: '#2a2430', e: '#f2f6ff', E: '#9aa8c0', y: '#f0c050', v: '#3a2a30'},
      y = f === 1 ? 1 : 0,
      d = f === 2 ? 2 : 0;
    c.rows(1 + d, 15, f === 2 ? 'oooo...oooo.. OOo.....ooo.. .bb......bb.. .gg......ggg.' : f ? '..ooo..ooo... ..bbb..bbb... ..ggg..ggg...' : '..oooooooo... ...bbb.bbb... ...ggg.ggg...', P);
    c.rows(1 + d, 8 + y, '..ooowwooo... .ooooowoooo.. .oLoooowooooo oooooooowoooo oOvvvvvvvO... .ooooooooo... .oLoooOooLo..', P);
    c.rows(1 + d, 0 + y, '.....hhh..... .....hHh..... ......r...... ....hhhhh.... ...hhHhhhh... w..wwwwwwww.. ww.hssssss... .w.hssksks... w..hSssssps.. ....ssSSSs...', P);
    if (f === 2) {
      c.rows(12 + d, 9, 'oo.. ooss .oss', P);
      c.g.l(17, 12, 24, 15, P.e);
      c.g.l(17, 13, 24, 16, P.E);
      c.g.d(16, 11, P.y);
      c.g.d(17, 14, P.y);
      c.g.d(16, 12, P.y);
      c.g.d(16, 13, P.y);
    } else {
      c.g.l(15, 12 + y, 20, 2 + y, P.e);
      c.g.l(16, 12 + y, 21, 3 + y, P.E);
      c.rows(13, 9 + y, 'yyyy ssy. ss..', P);
    }

    return '#1a0c0e';
  });
  /* 객주 짐꾼: 지게에 쌀섬과 봇짐을 머리보다 높이 얹고, 흰 수건과 지겟작대기 */
  ally('porter', {w: 23, h: 20, cx: 12}, (c, f) => {
    const P = {...HP, o: '#a07a4c', O: '#6a4a2a', L: '#cba672', a: '#f4efe2', b: '#cdc3ac', g: '#b8985a', u: '#8a5630', U: '#4c2c16', n: '#e2c47e', N: '#a98640', M: '#6f5424', B: '#4a7ac0', D: '#2c4c86', l: '#8ab4ec'},
      y = f === 1 ? 1 : 0,
      d = f === 2 ? 1 : 0,
      Y = y + (f === 2 ? 1 : 0);
    // 짐: 쌀섬 둘, 그 위에 쪽빛 봇짐
    c.rows(0 + d, 0 + Y, '....DBBD.... ..DBlBBBBD.. ..DBBlBBBD.. .MnnNnnNnnM. MnnnNnnNnnnM MnnnNnnNnnnM .MnnNnnNnnM. .MnnNnnNnnM. MnnnNnnNnnnM MnnnNnnNnnnM .MnnNnnNnnM.', P);
    c.g.l(4 + d, 11 + Y, 2 + d, 18, P.u, 2);
    c.g.l(1 + d, 11 + Y, 9 + d, 11 + Y, P.U);
    legs(c, 7 + d, 17, f, P);
    c.rows(6 + d, 11 + y, '.wwoowoow.. wwoooowoow. wwoLooooow. .woooooooo. .oUUUUUUo.. ..oooooo...', P);
    c.rows(8 + d, 3 + y, '..www... .wwwwww. wwWWWWWw wwhsssss ..hsksks ..Sssssp ...sSSSs', P);
    if (f === 2) {
      c.rows(16, 11, 'ww. wss .ss', P);
      c.g.l(15, 16, 22, 8, P.u);
      c.g.l(16, 16, 23, 8, P.U);
      c.g.d(21, 7, P.u);
      c.g.d(23, 9, P.u);
    } else {
      c.g.r(18, 8 + y, 1, 13 - y, P.u);
      c.g.r(19, 8 + y, 1, 13 - y, P.U);
      c.g.d(17, 7 + y, P.u);
      c.g.d(20, 7 + y, P.U);
      c.g.d(17, 6 + y, P.u);
      c.g.d(20, 6 + y, P.U);
      c.rows(15, 12 + y, 'ww. wss .ss', P);
    }

    return '#1a100a';
  });
  /* 보부상의 머리: 목화 송이 단 패랭이와 얼굴. 수레를 끄는 이도 같은 사람이다 */
  const PED = {...HP, o: '#6f8a58', O: '#445a34', L: '#9ab882', a: '#f4efe2', b: '#cdc3ac', g: '#b8985a', n: '#dcc07e', N: '#a4823e', c: '#ffffff', C: '#cfd4de', B: '#c8504a', D: '#8a2c2c', l: '#ec8a7c', y: '#f0c050', u: '#8a5630', U: '#5a3418', i: '#dfe6f0', I: '#8a94a6'};
  const pedHead = (c, x, y, P) => {
    c.rows(x, y, '.....nnnn...... ....nnnnNn..... ....nnnnNn..... .cc.nnnnNn.cc.. ccccOOOOOOcccc. cCcNnnnnnnNCcC. .NNNNNNNNNNNNN.', P);
    c.rows(x + 4, y + 6, 'hssssss. hssksks. hSssssps .ssmmss.', P);
  };
  /* 보부상: 목화 송이 단 패랭이, 등에 큰 보따리, 쇠 달린 물미장 */
  ally('peddler', {w: 23, h: 19, cx: 10}, (c, f) => {
    const P = PED,
      y = f === 1 ? 1 : 0,
      d = f === 2 ? 1 : 0;
    // 등의 보따리
    c.rows(0 + d, 7 + y, '..DD.... .DlBBD.. DlBBBBD. DBBBBBD. DBByBBD. DBBBBBD. .DBBBD.. ..DDD...', P);
    legs(c, 5 + d, 16, f, P);
    c.rows(4 + d, 9 + y, '.wwoooow... wwoLooow... wwoooooow.. ssoLooooo.. .oDDDDDDo.. .ooooooo... .ooo.ooo...', P);
    pedHead(c, 1 + d, y, P);
    if (f === 2) {
      c.rows(13, 9, 'ww. wss .ss', P);
      c.g.l(8, 15, 22, 9, P.u);
      c.g.l(8, 16, 22, 10, P.U);
      c.g.r(21, 9, 2, 2, P.i);
      c.g.d(23, 8, P.i);
      c.g.d(23, 9, P.I);
    } else {
      c.g.r(17, 4 + y, 1, 13, P.u);
      c.g.r(18, 4 + y, 1, 13, P.U);
      c.g.r(17, 17 + y > 19 ? 17 : 17 + y, 2, 2, P.i);
      c.g.r(17, 3 + y, 2, 1, P.i);
      c.rows(13, 10 + y, 'ww.. wwss ..ss', P);
    }

    return '#15120c';
  });
  /* 장돌림 수레: 보부상이 채를 잡고 끈다. 등짐과 물미장은 수레에 실었다. 바퀴살이 도는 두 장면 */
  ally('cart', {n: 2, w: 41, h: 22}, (c, f) => {
    const P = {...PED, Y: '#ffd860', r: '#c8402e', R: '#8a261c', q: '#4a7ac0', Q: '#2c4c86', h: '#241a1e', j: '#8ab4ec'};
    c.rows(
      1,
      0,
      `...QqqQ...........
..QjqqqQ...nnnn...
..QqqqqQ..nNnnNn..
.nnQQQQnnnnnnnnnn.
nNnnnNnnnNnnNnnNnn
nnnnnnnnnrrrrrrrrr
nNnnnNnnNrYrrrrYrr
nnnnnnnnnrrrrrrrrr
.NNnNNnNNRRRRRRRRR`,
      P
    );
    c.g.l(3, 10, 15, 2, '#8a5630');
    c.g.r(14, 1, 2, 2, '#dfe6f0');
    c.g.r(1, 10, 22, 1, '#a87044');
    c.g.r(1, 11, 22, 2, '#6e4426');
    c.g.l(23, 11, 34, 14, '#a87044');
    c.g.l(23, 12, 34, 15, '#5a3418');
    c.g.e(12, 17, 5, 5, '#3a2416');
    c.g.e(12, 17, 4, 4, '#a87044');
    c.g.e(12, 17, 3, 3, '#2a1a10');
    if (f) {
      c.g.r(12, 13, 1, 9, '#c89058');
      c.g.r(8, 17, 9, 1, '#c89058');
    } else {
      c.g.l(9, 14, 15, 20, '#c89058');
      c.g.l(15, 14, 9, 20, '#c89058');
    }
    c.g.r(11, 16, 3, 3, '#8a5630');
    c.g.d(12, 17, '#e8b878');
    legs(c, 29, 19, f ? 2 : 1, P);
    c.rows(28, 12, '.wwoooow.. wwoLooow.. sswooooo.. ssoLooooo. ..oDDDDDo ..ooooooo ..ooo.ooo', P);
    pedHead(c, 27, 3 + (f ? 1 : 0) - (f ? 1 : 0), P);
    return '#15120c';
  });
})();

/* 하늘 신령 셋(풍백·우사·운사): 단군 이야기에 이름만 전하고 정해진 모습은 없다 → 모습은 게임 속 각색.
   떠 있기 둘과 가호를 내리는 손짓 하나 */
// prettier-ignore
(() => {
  const rep = (s, o) => {
    const R = s.trim().split(/\s+/);
    for (const k in o) R[k] = o[k];
    return R.join(' ');
  };
  /* 풍백: 바람을 탄 흰 수염의 신. 깃부채 하나로 바람을 일으킨다. 발밑은 소용돌이 바람 */
  const PB = {...HP, o: '#7cc4ea', O: '#3f7fb4', L: '#c4ecff', f: '#e8f8ff', F: '#9ad0ea', w: '#ffffff', W: '#c8d6e2', y: '#ffd86a', Y: '#b88428', r: '#e0503a', c: '#f2fbff', C: '#8cc4e4', B: '#4f8ab8'};
  const PBody = `........ww...ww............
........wWw.wWw............
.........wWwwW.............
.........BByyBBBB..........
........wBBBBBBBBB.........
.......wwwsWWssWWs.........
......wwwwssksskss.........
.....wwwwwSsssssps.........
....wwwwwwwwwwwwws.........
..wwwwwwoowwwwwwo..........
.wwWwwoooooowwwooo.........
..ww.oooooooowoooooo.......
....ooooLooooooooooo.......
ff.ooooLoooooooooOO........
fffoooooooooooo.OO.........
.ffFoooooyyyyyyo...........
..FfffooooLoooooo..........
ff.FFfooooLooooooo.........
fffffoooooLoooLoooo........
.fFFooooooooooLooooO.......
..FooooooooooooooooOO......
...OOOoooooOOoooooOO.......`;
  const PB2 = {
    9: '.wwwwwwwoowwwwwwo..........',
    10: 'wwWww.oooooowwwooo.........',
    11: '.ww..oooooooowoooooo.......',
    13: '.f.ooooLoooooooooOO........',
    14: 'fffoooooooooooo.OO.........',
    15: 'fffFoooooyyyyyyo...........',
    16: '.FFfffooooLoooooo..........',
    17: '...FFfooooLooooooo.........',
    18: 'fffffoooooLoooLoooo........',
    19: 'ffFFooooooooooLooooO.......'
  };
  const fan = (c, x, y, P) => c.rows(x, y, '....w.w... ..w.www.w. .wwwWwWww. wwWwWwWwWw .wWwWwWwww wwwWwWwWw. ..wwWwWww. ...wyyyw.. ....rr.... ....yr.... ....rr....', P);
  const wind = (c, y, f, P) =>
    c.rows(
      2,
      y,
      f
        ? '...cccccccccccccccccc.. ..cCCCCCCCCCCCCCCCCCcc. .ccccccccccccccccCCCCc. ...BCCCCCCCCCCCcccccc.. ....ccCCCCCCCCcccc..... .....cccccccCCCCc...... .......BCCCccccc....... .........cCCCc......... ..........ccc..........'
        : '..cccccccccccccccccc... .cCCCCCCCCCCCCCCCCCccc. ..cccccccccccccccCCCCc. ....BCCCCCCCCCCccccccc. ...ccCCCCCCCCcccc...... ....cccccccCCCCCc...... ........BCCCcccc....... ........cCCCc.......... .........ccc...........',
      P
    );
  ally('pung', {w: 33, h: 34, dy: 1, cx: 13.5}, (c, f) => {
    const P = PB,
      y = f === 1 ? 1 : 0;
    wind(c, 24, f === 1, P);
    c.rows(1, 1 + y, f === 1 ? rep(PBody, PB2) : PBody, P);
    if (f === 2) {
      c.rows(18, 7, '.....oo ...oooo ..ooooO .ooooO. oooOO..', P);
      c.rows(24, 5, 'ss ss', P);
      fan(c, 21, -1, P);
      c.rows(23, 12, '..cccc... .c....c.. ....c..c. .....cc..', P);
      c.rows(22, 17, '.ccccc... c.....c.. ...cc.c.. ....cc...', P);
    } else {
      c.rows(19, 12 + y, 'oo... oOss. .Osss ...s.', P);
      fan(c, 20, 2 + y, P);
    }

    return '#123048';
  });
  /* 우사: 삿갓과 도롱이 차림. 호리병을 기울이면 비가 온다. 발밑은 먹구름 */
  const US = {...HP, o: '#3668c4', O: '#1e3e86', L: '#6ea0f4', n: '#dcb466', N: '#a07832', M: '#6c4c1e', y: '#ffd86a', g: '#f0a040', G: '#a85e1c', q: '#ffe0a8', r: '#d8402e', b: '#8fdcff', v: '#e6f8ff', c: '#8a96b8', C: '#5c688e', D: '#3c4668', x: '#c0cae4'};
  const UBody = `...........nn..............
.........nnnnNn............
.......nnnnnnNNnn..........
.....nnnnnnnnnNNnnn........
...nnnnnnnnnnnnNNnnnnn.....
..NNNNNNNNNNNNNNNNNNNNN....
........hssssssh...........
........hssksskh...........
........hShhhhhp...........
.........shsshs............
......nNnohhhhonNn.........
....nNnNnoohhoonNnNn.......
...nNnNnNoooooonNnNnN......
..nNnNnNooLoooooNnNnN......
..NnNnNnoooooooooNnN.......
..nNnNnoooooooooo.N........
...N.N.oyyyyyyyyo..........
......oooooLoooooo.........
......ooooLoooLoooo........
.....oooooLoooLooooo.......
.....OooooooooooooOO.......
......OOoooOOoooOOO........`;
  const gourd = (c, x, y, P, down) => c.rows(x, y, down ? '.ggggG. gqggggG gggggGG .gggGG. ...g... ..gqG.. ..gGG.. ...M...' : '...M... ..rrr.. ..gqG.. ..gGG.. ...g... .ggggG. gqggggG gggggGG .gggGG.', P);
  const cloud = (c, y, f, P) =>
    c.rows(1, y, f ? '...xxcc....xxxcc....... .xxxccccc.xxccccccc.... xxccccccccccccccccccc.. cccCccccCCccccCccccccC. .CCCCccCCCCCCCCCCcCCC.. ...DDDDD..DDDDDD.DD....' : '....xxxcc...xxcc....... ..xxccccccxxcccccc..... .xxcccccccccccccccccc.. xccccCccccCCccccCccccC. CCCcCCCCccCCCCCCCCCCC.. ..DDDDDD.DDDDD..DDDD...', P);
  ally('usa', {w: 31, h: 35, cx: 13.5}, (c, f) => {
    const P = US,
      y = f === 1 ? 1 : 0;
    cloud(c, 24, f === 1, P);
    c.rows(1, 1 + y, UBody, P);
    for (const [i, j] of [
      [
        [4, 29],
        [9, 31],
        [14, 29],
        [19, 31]
      ],
      [
        [5, 31],
        [10, 29],
        [15, 31],
        [20, 29]
      ],
      [
        [3, 29],
        [7, 31],
        [11, 29],
        [15, 31],
        [19, 29],
        [22, 31]
      ]
    ][f])
      c.g
        .d(i + 1, j + 1, P.v)
        .d(i + 1, j + 2, P.b)
        .d(i, j + 3, P.b);
    if (f === 2) {
      c.rows(18, 8, '.....ss ....oss ...ooo. ..oooO. .oooO.. oooO...', P);
      gourd(c, 22, 1, P, 1);
      for (let j = 0; j < 15; j++) {
        c.g.d(26, 10 + j, j % 3 === 1 ? P.v : P.b);
        if (j > 3) c.g.d(j % 2 ? 25 : 27, 10 + j, P.b);
        if (j > 9) c.g.d(j % 2 ? 28 : 24, 10 + j, P.v);
      }
    } else {
      gourd(c, 20, 7 + y, P);
      c.rows(18, 13 + y, 'oo.. ooss .oss', P);
    }

    return '#0c1836';
  });
  /* 운사: 흰 구름을 두른 신. 머리 위로 넘어가는 천의(범종의 비천이 두른 천)와 손 위의 구름 */
  const UN = {...HP, o: '#f6f0fa', O: '#b4a4d4', L: '#ffffff', f: '#ffc8dc', F: '#e08cb4', y: '#ffd86a', Y: '#b88428', v: '#a884dc', V: '#7454ac', r: '#e0405a', c: '#ffffff', C: '#d4dcf4', D: '#a4b0d8', x: '#ffffff'};
  const NBody = `..........y.y.y............
.........yyYrYyy...........
.........hhhhhhhh..........
.........hhHhhhhh..........
........hhsssssshh.........
........hhssksskhh.........
........hhSssssph..........
........hhssrrss.h.........
.......hh.ssSSs............
......hh.oovvvoo...........
.....hh.oooovoooo..........
......ooooovovooooo........
.....oooLooovoooLooo.......
....oooLoooooooooLooo......
....OoooOoooooooOoooO......
.....OO.vvvvvvvv.OO........
.......oooovVoooo..........
......ooooovVooooo.........
......oooLovVoLoooo........
.....ooooLovVooLoooo.......
.....OoooooooooooooO.......
......OOOoooOOoooOO........`;
  ally('unsa', {w: 29, h: 33, dy: 2, cx: 13}, (c, f) => {
    const P = UN,
      y = f === 1 ? 1 : 0;
    // 머리 위로 넘어가는 천의
    const pts = [
      [3, 20],
      [1, 15],
      [1, 8],
      [5, 2],
      [12.5, -1.5],
      [20, 2],
      [24, 8],
      [24, 15],
      [22, 20]
    ];
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b] = pts[i],
        [p, q] = pts[i + 1];
      c.g.l(a + 1, b + 3 + y, p + 1, q + 3 + y, P.F, 2);
      c.g.l(a + 1, b + 3 + y, p + 1, q + 3 + y, P.f);
    }
    c.rows(0, 18 + y, f === 1 ? '..fF. .ffF. ffF.. fF...' : '...fF ..ffF .ffF. .fF..', P);
    c.rows(22, 18 + y, f === 1 ? 'fF... ffF.. .ffF. ..fF.' : '.fF.. .ffF. ..ffF ...fF', P);
    c.rows(1, 24, f === 1 ? '...cccc...ccccc........ .cccccccccccccccccc..... ccccccCccccccCcccccccc. cCCccCCCccCCCcccCCccCC. .CCDDCCCCDDCCCCDDCCCC.. ...DD....DDD...DDD.....' : '....cccc...cccc........ ..cccccccccccccccc..... .cccccCcccccCccccccccc. ccCCcCCCccCCCCccCCccCC. CCCDDCCCCDDCCCDDCCCCC.. ..DDD...DDDD...DDD.....', P);
    c.rows(1, 2 + y, NBody, P);
    if (f === 2) {
      c.rows(18, 8, '....ss ...oss ..ooo. .oooO. .ooO.. ooO...', P);
      c.rows(4, 8, 'ss.... sso... .ooo.. .Oooo. ..Oooo ...ooo', P);
      c.rows(21, 3, '..cc.. .cccc. cccccC CCCCCD', P);
      c.rows(0, 3, '..cc.. .cccc. cccccC CCCCCD', P);
    } else {
      c.rows(18, 14 + y, 'ss sss', P);
      c.rows(18, 9 + y, '..cc.. .cccc. cccccC .CCCD.', P);
    }

    return '#2a2050';
  });
})();

/* 안내인 셋: 서기 둘과 손짓 하나. 포졸은 사용자 사진 바탕의 전립·붉은 상모·쾌자·허리띠를 그대로 지킨다. 도깨비에게 뿔은 없다 */
// prettier-ignore
(() => {
  /* 할미: 굽은 등, 흰 쪽머리에 붉은 비녀, 지팡이, 허리에 두른 행주치마 */
  ally('halmi', {w: 19, h: 19, cx: 8.5}, (c, f) => {
    const P = {...HP, v: '#ece8f2', V: '#b4aec6', o: '#e6d2b4', O: '#b0946c', L: '#fff4dc', u: '#8a62a8', U: '#5c3c7c', t: '#a884c4', r: '#e0402e', w: '#fbf6ea', W: '#d2c6ae', n: '#8a5630', N: '#5a3418', g: '#2a2430'},
      y = f === 1 ? 1 : 0;
    c.rows(
      1,
      1 + y,
      `......vvvvv...
.....vvvvvvv..
.VV.vvvvvvvs..
rvvVvvsssssss.
rvvVvsskssks..
.VV..SssssSp..
......ssrrs...
..oooOwwoo....
.oooooowooo...
.oLoooowoooo..
.oooooooooo...
..uuwwwwwuu...
..uuwwwwwuu...
.uutwwwwwutu..
.uutwWwwWutu..
.UUUuUUUuUUU..
...gg...gg....`,
      P
    );
    if (f === 2) {
      c.rows(12, 5, '..ss s.s. ', P);
      c.rows(11, 6, '....ss ...oss ..ooo. .ooO.. ooO...', P);
      c.g.r(4, 9, 1, 10, P.n);
      c.rows(2, 11, '.sso ssoo ooo.', P);
      c.g.r(3, 9, 3, 1, P.n);
    } else {
      c.rows(11, 9 + y, 'oo... ooss. .Oss.', P);
      c.g.r(15, 7 + y, 1, 12 - y, P.n);
      c.g.r(16, 8 + y, 1, 11 - y, P.N);
      c.g.r(14, 7 + y, 2, 1, P.n);
      c.g.d(13, 8 + y, P.n);
    }

    return '#1a1220';
  });
  /* 포졸: 전립과 붉은 상모, 짙은 남빛 쾌자, 흰 소매, 푸른 허리띠, 육모 방망이 */
  ally('pojol', {w: 21, h: 22, cx: 9.5}, (c, f) => {
    const P = {...HP, o: '#2c3264', O: '#1a1e40', L: '#4c56a0', r: '#e6382a', R: '#a01e18', b: '#3f7fe0', B: '#2450a0', t: '#2a2632', T: '#5a5268', y: '#f0c050', a: '#f4efe2', e: '#cdc3ac', g: '#2a2430', c: '#a8562e', C: '#6e2f18', D: '#d88a50'},
      y = f === 1 ? 1 : 0;
    c.rows(
      1,
      0 + y,
      `....rrrr......
..rrRrrrr.....
.rR..rTttt....
.R...TTtttt...
.....yyyyyy...
..TTTtttttttt.
.ttttttttttttt
....hssssss...
....hssksks...
....hSssssps..
.....ssSSSs...
...aaoowwoaa..
..aaaooowooaa.
..aaeoLowooea.
..sseooowooss.
...ybbbbbbby..
....BoobbooB..
...oooobooooo.
...oLoo.ooLoo.
....aaa.aaa...
....ggg.ggg...`,
      P
    );
    if (f === 2) {
      c.rows(13, 9, '....ss ..asss .aaas. aaa... aa....', P);
      c.rows(2, 14, '.. .. ..', P);
      c.g.l(3, 17, 1, 10, P.c, 2);
      c.g.l(3, 16, 1, 11, P.D);
      c.rows(2, 14, 'ss ss', P);
    } else {
      c.g.l(15, 15 + y, 18, 6 + y, P.c, 2);
      c.g.l(15, 14 + y, 17, 7 + y, P.D);
      c.g.d(16, 16 + y, P.r);
      c.g.d(16, 17 + y, P.r);
      c.rows(13, 12 + y, 'aa. ass .ss', P);
    }

    return '#0e1024';
  });
  /* 패랭이 도깨비: 쑥빛 살, 노란 눈, 큰 입, 헌 패랭이, 등에 짊어진 짐과 울퉁불퉁한 방망이 */
  ally('dokkaebiG', {w: 23, h: 21, cx: 11.5}, (c, f) => {
    const P = {
        ...HP,
        s: '#a4d8bc',
        S: '#5f9c80',
        p: '#f0a878',
        e: '#fff07a',
        k: '#1a2018',
        n: '#dcbc78',
        N: '#a07c3c',
        M: '#6c5024',
        r: '#c8402e',
        R: '#8a261c',
        y: '#e8b848',
        h: '#2a2230',
        o: '#7a5a8a',
        O: '#4e3660',
        L: '#a884bc',
        w: '#ffffff',
        m: '#8a2620',
        c: '#a8642e',
        C: '#6e3c18',
        D: '#e09a54',
        B: '#4a7ac0',
        V: '#2c4c86',
        q: '#8ab4ec',
        g: '#5f9c80'
      },
      y = f === 1 ? 1 : 0;
    c.rows(0, 8 + y, '.VVVV.. VBqBBV. BqBBBBV BBBBBBV BBBBBBV VBBBBVV .VVVVV.', P);
    c.rows(
      3,
      0 + y,
      `....nnnnn.......
...nnnnnNn......
...nnnnnNn......
...rrrrrRR......
nnnnnnnnnNnnnn..
.NNNNNNNNNNNNNN.
.hhhsssssssh....
..hhkkksskkk....
.hhhsekssekS....
..hhsssSSssp....
.hhhhsssssshh...
..hhhwmmmwhh....
...hhhhhhhhh....
..oohhhhhhoo....
.oooohhhhoooo...
.oLoooooooOoo...
..OyyyyyyyyO....
..ooooo.ooooo...
..sss.....sss...
.gsss....gsss...`,
      P
    );
    if (f === 2) {
      c.rows(15, 9, '....ss ...sss ..sss. .sss.. ss....', P);
      c.rows(14, 0, '...DDD. ..DcccD DccCccc cccccC. .cCcc.. ..cc...', P);
      c.g.l(19, 6, 20, 9, P.c, 2);
    } else {
      c.rows(14, 13 + y, 'oo... oss.. .sss.', P);
      c.g.l(17, 16 + y, 19, 8 + y, P.c, 2);
      c.rows(17, 3 + y, '.DDD. DcccC DcCcc ccccC cCccC .ccC.', P);
    }

    return '#10180e';
  });
})();
