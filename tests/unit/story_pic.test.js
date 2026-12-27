// v23.13 막 이야기의 삽화: 쪽마다 그림이 있고, 종이를 채우고, 가장자리가 들쭉날쭉하고, 늘 같고, 게임 난수를 쓰지 않는다
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
{
  const has = typeof STORY_PIC === 'object' && typeof storyDraw === 'function' && typeof storyPic === 'function';
  ok(has, 'STORY_PIC · storyDraw · storyPic 있음');
  if (has) {
    /* 막 앞(s)은 열다섯, 막 뒤(e)는 제10막과 제15막을 뺀 열셋(그 둘은 결말이 맡는다). 거기에 결말 · 2부 결말 · 전갈 · 견습 */
    const WANT = ['end', 'north', 'dispatch', 'kids'];
    for (let n = 1; n <= 15; n++) {
      WANT.push(n + 's');
      if (n !== 10 && n !== 15) WANT.push(n + 'e');
    }
    const none = WANT.filter(id => !STORY_PIC[id]),
      odd = Object.keys(STORY_PIC).filter(id => !WANT.includes(id));
    ok(WANT.length === 32 && !none.length, '① 없는 쪽: ' + none.join());
    ok(!odd.length, '① 모르는 쪽: ' + odd.join());
    /* 화면 없는 시험에는 진짜 캔버스가 없다: 불러 쓰는 그림(보스 · 퇴마사)은 네모난 몸으로 바꿔 끼운다 */
    const asked = [];
    stRead = cv => (asked.push(cv), {w: 12, h: 18, px: new Int32Array(12 * 18).fill(0x808080)});
    let dice = 0;
    const m0 = Math.random; // rand()와 vrand()는 바꿔 끼운 Math.random을 따른다
    Math.random = () => (dice++, m0());
    const ids = Object.keys(STORY_PIC),
      cells = {};
    for (const id of ids) {
      const g = storyDraw(id);
      cells[id] = g.m.join();
      ok(g.w === 160 && g.h === 176, '② ' + id + ' 크기 ' + g.w + '×' + g.h);
      let n = 0;
      for (const v of g.m) if (v >= 0) n++;
      ok(n / g.m.length > 0.6, '③ ' + id + ' 칠한 칸 ' + Math.round((n / g.m.length) * 100) + '%');
      const L = g.leafCells(7),
        at = (x, y) => L[y * 160 + x];
      ok(
        [at(0, 0), at(159, 0), at(0, 175), at(159, 175)].every(v => v < 0),
        '④ ' + id + ' 네 귀퉁이가 비지 않음'
      );
      let gap = 0,
        cut = 0;
      /* 붓자국은 가장 깊은 곳도 가장자리에서 열여섯 칸 안이다 */
      for (let y = 16; y < 160; y++) {
        if (at(1, y) < 0) gap++;
        for (let x = 16; x < 144; x++) if (g.m[y * 160 + x] >= 0 && at(x, y) < 0) cut++;
      }
      ok(gap > 60, '④ ' + id + ' 왼쪽 가장자리가 곧음 (' + gap + ')');
      ok(cut === 0, '④ ' + id + ' 안쪽이 뜯김 (' + cut + '칸)');
      ok(storyDraw(id).m.join() === cells[id], '⑤ ' + id + ' 두 번 그리면 다름');
    }
    ok(new Set(Object.values(cells)).size === ids.length, '⑥ 같은 그림을 쓰는 쪽이 있음');
    ok(dice === 0, '⑦ 삽화가 난수를 ' + dice + '번 씀');
    Math.random = m0;
    /* 그림 속에는 지금 고른 퇴마사가 지금 차림으로 선다 */
    const lookOf = () => {
      asked.length = 0;
      storyDraw('2s');
      return asked.slice();
    };
    const seen = new Set();
    for (const cid of Object.keys(CHARS))
      for (const tier of [0, 6]) {
        newGame(cid, null, 0, 'normal');
        G.queue.length = 0;
        show(null);
        G.P.branch = 0;
        G.P.tier = tier ? Math.min(6, CHARS[cid].branches[0].tiers.length) : 0;
        const p = heroFrames(playerLook()).stand,
          n = (p.raw || p).n;
        ok(lookOf().includes(n), '⑧ ' + cid + ' ' + tier + '차 차림이 그림에 없음');
        seen.add(n);
      }
    ok(seen.size === Object.keys(CHARS).length * 2, '⑧ 차림이 겹침 ' + seen.size);
    /* 제15막 앞과 2부 결말에는 이번 출정에 함께 가는 견습만 나온다 */
    const kidOf = id => {
      asked.length = 0;
      storyDraw(id);
      return Object.keys(AP_KIDS).filter(k => {
        const p = charSpr(AP_KIDS[k].look);
        return asked.includes((p.raw || p).n);
      });
    };
    if (!none.length) {
      for (const id of ['15s', 'north']) {
        for (const k of ['boy', 'girl']) {
          G.ap = {kid: k};
          ok(kidOf(id).join() === k, '⑪ ' + id + ' 견습 ' + k + ' → ' + kidOf(id).join());
        }
        G.ap = null;
        ok(kidOf(id).length === 0, '⑪ ' + id + ' 혼자인데 견습이 나옴');
      }
      ok(kidOf('kids').length === 2, '⑪ 견습을 만나는 장면에는 둘 다');
    }
    /* 한 번 그린 것은 기억하고, 차림이 바뀌면 새로 그린다 */
    const a = storyPic('1e');
    ok(storyPic('1e') === a, '⑨ 두 번째에도 새로 그림');
    G.P.tier = 0;
    ok(storyPic('1e') !== a, '⑨ 차림이 바뀌어도 옛 그림');
    ok(storyPic('없는 쪽') === null, '⑩ 없는 쪽은 null');
    {
      const r0 = meta.set.refine,
        p = storyPic('1e');
      meta.set.refine = r0 === 'on' ? 'off' : 'on';
      ok(storyPic('1e') !== p, '⑨ 그림 다듬기를 바꿔도 옛 그림');
      meta.set.refine = r0;
    }
    G.ap = {kid: 'boy'};
    const k = storyPic('15s');
    ok(storyPic('15s') === k, '⑨ 견습이 그대로인데 새로 그림');
    G.ap = {kid: 'girl'};
    ok(storyPic('15s') !== k, '⑨ 견습이 바뀌어도 옛 그림');
  }
}
if (fails.length) {
  console.log('FAIL story_pic (' + fails.length + ')\n  ' + fails.slice(0, 20).join('\n  '));
  process.exit(1);
}
console.log('PASS story_pic (쪽마다 그림 · 160×176 · 들쭉날쭉한 가장자리 · 늘 같음 · 난수 0 · 지금 차림)');
