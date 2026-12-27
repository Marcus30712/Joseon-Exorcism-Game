// v23.12 조력자의 새 그림: 이름표마다 장면이 다 있고, 서로 다르고, 잘리지 않았고, 발이 땅에 닿는다
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
{
  const has = typeof ALLY_ART === 'object' && typeof allyPic === 'function';
  ok(has, 'ALLY_ART · allyPic 있음');
  if (has) {
    const PET = ['tiger', 'bear', 'falcon'],
      FORMS = PET.flatMap(t => [1, 2, 3, 4].map(n => t + n)),
      MEN = ['yeokjol', 'navy', 'uibyeong', 'porter', 'peddler'],
      SKYS = ['pung', 'usa', 'unsa'],
      GUIDES = ['halmi', 'pojol', 'dokkaebiG'],
      HUB = ['jumo', 'daejang', 'halmeom', 'seonghwang', 'jeonwoochi', 'pangeumbu'],
      WANT = {};
    for (const id of [...FORMS, ...MEN, ...SKYS, ...GUIDES]) WANT[id] = 3;
    for (const id of [...HUB, 'cart']) WANT[id] = 2;
    ok(
      Object.keys(ALLY_ART).sort().join() === Object.keys(WANT).sort().join(),
      '① 이름표: ' +
        Object.keys(ALLY_ART)
          .filter(k => !WANT[k])
          .concat(Object.keys(WANT).filter(k => !ALLY_ART[k]))
          .join()
    );
    /* 그림 한 장의 점: 붓이 캔버스로 굳히기 바로 전의 칸을 읽는다(화면 없는 시험에는 진짜 캔버스가 없다) */
    let last = null;
    const pc = pxCanvas;
    pxCanvas = (m, w, h) => {
      last = {w, h, at: (x, y) => m[y * w + x]};
      return pc(m, w, h);
    };
    /* 밝은 테두리를 두를지는 그림을 굳힐 때 정한다(가짜 화면에는 다듬은 점이 없어, 넘긴 값으로 본다) */
    const rims = {},
      va = variants;
    let rim = null;
    variants = (c, r = true) => ((rim = r), va(c, r));
    const dots = mk => {
        last = null;
        mk();
        return last;
      },
      seen = new Map(),
      LIST = [];
    for (const id in WANT) for (let f = 0; f < WANT[id]; f++) LIST.push([id + f, id, () => ALLY_ART[id].pic(f)]);
    for (let f = 0; f < 2; f++) LIST.push(['jwclone' + f, 'jwclone', () => BOSS_ART.jwclone[0](f)]);
    for (let f = 0; f < 3; f++) LIST.push(['jwshade' + f, 'jwshade', () => MOB_ART.jwshade(f)]);
    ok(
      LIST.filter(q => q[1] !== 'cart').length === 86,
      '② 수레를 뺀 그림 ' + LIST.filter(q => q[1] !== 'cart').length + '장(86)'
    );
    const FLY = new Set([...SKYS, 'falcon1', 'falcon2', 'falcon3', 'falcon4', 'jwclone', 'jwshade']),
      area = {};
    for (const [k, id, mk] of LIST) {
      let g = null;
      try {
        g = dots(mk);
      } catch (e) {
        ok(false, k + ' 그리다 터짐: ' + e.message);
        continue;
      }
      rims[k] = rim;
      let sum = '',
        n = 0,
        sx = 0,
        low = -1,
        x0 = 99,
        x1 = -1,
        y0 = 99,
        y1 = -1;
      const edge = new Set();
      for (let y = 0; y < g.h; y++)
        for (let x = 0; x < g.w; x++) {
          const c = g.at(x, y);
          sum += c + ';';
          if (!c) continue;
          n++;
          sx += x;
          x0 = Math.min(x0, x);
          x1 = Math.max(x1, x);
          y0 = Math.min(y0, y);
          y1 = Math.max(y1, y);
          low = y;
          if (!x || !y || x === g.w - 1 || y === g.h - 1) edge.add(c);
        }
      ok(n > 60, k + ' 빈 그림');
      ok(!seen.has(sum), k + ' = ' + seen.get(sum) + ' 같은 그림');
      seen.set(sum, k);
      // 두 발을 모은 장면은 한 칸 솟고(걸음마다 들썩임), 호랑이가 덮치는 장면은 세 칸까지 뛰어오른다
      const lift = /^tiger.2$/.test(k) ? 3 : 1;
      ok(FLY.has(id) || low >= g.h - 1 - lift, k + ' 발이 땅에서 뜸 ' + (g.h - 1 - low) + '칸');
      ok(edge.size <= 1, k + ' 가장자리에서 잘림: 빛깔 ' + edge.size);
      area[k] = n;
      // 무기가 앞으로 길어도 몸이 한가운데에 선다(돌아설 때 옆으로 튀지 않게). 치는 장면은 앞으로 쏠리고, 본부는 살림을 곁에 둔다
      if (!HUB.includes(id) && !/^cart|^jw/.test(id) && !k.endsWith('2'))
        ok(
          Math.abs(sx / n - (g.w - 1) / 2) < 2.6,
          `${k} 몸이 한가운데에서 ${(sx / n - (g.w - 1) / 2).toFixed(1)}칸 벗어남`
        );
      if (MEN.includes(id)) ok(y1 - y0 + 1 <= 24, k + ' 키 ' + (y1 - y0 + 1));
      if (GUIDES.includes(id)) ok(y1 - y0 + 1 <= 23, k + ' 키 ' + (y1 - y0 + 1));
    }
    pxCanvas = pc;
    variants = va;
    const lit = Object.keys(rims).filter(k => rims[k] && !k.startsWith('jw'));
    ok(!lit.length, '밝은 테두리를 두른 조력자: ' + lit);
    for (const t of PET)
      for (const n of [1, 2, 3])
        ok(
          area[t + (n + 1) + 0] > area[t + n + 0],
          `③ ${t} ${n} → ${n + 1} 자라지 않음 ${area[t + n + 0]} → ${area[t + (n + 1) + 0]}`
        );
    ok(
      [1, 3, 4, 5, 6, 7, 8, 10].map(petForm).join() === '1,1,2,2,3,3,4,4',
      '④ petForm ' + [1, 3, 4, 5, 6, 7, 8, 10].map(petForm)
    );
    ok(petPic('tiger', 7, 1) === allyPic('tiger3', 1), '④ petPic');
    ok(allyPic('usa', 1) === allyPic('usa', 1), '⑤ 한 번 만들어 기억');
    ok(
      PSPR.bear === allyPic('bear2', 0) && Object.keys(PSPR).join() === 'tiger,bear,falcon',
      '⑥ PSPR = 레벨 4의 첫 장'
    );
    ok(
      GNPC.pojol === allyPic('pojol', 0) && GNPC.dokkaebi === allyPic('dokkaebiG', 0) && Object.keys(GNPC).length === 3,
      '⑥ GNPC = 첫 장'
    );
    ok(npcArt('jumo', 1) === allyPic('jumo', 1) && npcArt('dokkaebi', 0) === allyPic('dokkaebiG', 0), '⑥ npcArt');
    /* 「다듬기」를 켜고 꺼도 크기와 자리가 같다. 밝은 테두리는 두르지 않는다 */
    const q = allyPic('yeokjol', 0),
      keep = meta.set.refine;
    meta.set.refine = 'off';
    const a = [q.w, q.hgt, q.pad, q.n.width];
    meta.set.refine = 'on';
    const b2 = [q.w, q.hgt, q.pad, q.n.width];
    meta.set.refine = keep;
    ok(
      a[0] === b2[0] && a[1] === b2[1] && a[2] === 0 && b2[2] === 1 && a[3] === a[0] && b2[3] === b2[0] + 2,
      '⑦ 다듬기 끔·켬 ' + a + ' / ' + b2
    );
    ok(allyK() === Math.min(1.5, entK()), '⑧ allyK');
  }
}
if (fails.length) {
  console.log('FAIL ally_art\n  ' + fails.slice(0, 40).join('\n  '));
  process.exitCode = 1;
} else console.log('PASS ally_art');
