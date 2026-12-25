// v23.5 중간 보스의 변신과 새 엘리트가 화면 글에 제대로 나오는지: 체력 막대, 알림과 말풍선, 도감, 도움말, 원정 고르기, 간체
// 설계: docs/superpowers/specs/2026-12-25-mids-and-elites-design.md §5.2·5.3·5.6
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
// @include tests/lib/tale_helpers.js
// @include tests/lib/boss_helpers.js
{
  const IDS = Object.keys(MST), // 제1~15막(v23.7)
    bar = () => {
      hud();
      return $('#bossbb').innerHTML;
    },
    marks = (h, m) =>
      [...h.matchAll(m ? /<s class="m" style="left:(\d+)%"/g : /<s style="left:(\d+)%"/g)].map(a => +a[1]).join(),
    name = () => $('#bossname').textContent,
    text = h => h.replace(/<[^>]+>/g, '');
  /* ① 체력 막대: 흰 눈금 50 하나. 어려움이면 금색 25도. 바뀌면 이름이 둘째 모습의 이름 */
  for (const id of IDS) {
    const e = midStage(id, 0, 2);
    let h = bar();
    ok(
      marks(h) === '' && marks(h, 1) === '50' && name() === EN[id].n,
      '① ' + id + ' 처음 금 ' + marks(h) + ' 흰 ' + marks(h, 1) + ' ' + name()
    );
    G.mods.midUlt = true;
    e.ults = bossUlts(BOSS[id], true);
    h = bar();
    ok(marks(h) === '25' && marks(h, 1) === '50', '① ' + id + ' 어려움 금 ' + marks(h) + ' 흰 ' + marks(h, 1));
    G.mods.midUlt = false;
    e.ults = [];
    e.pn = 1;
    e.act = MST[id][1];
    h = bar();
    ok(marks(h, 1) === '' && name() === BOSS[id].m2.n + ' · ' + BSK[e.act].label, '① ' + id + ' 둘째 모습 ' + name());
  }
  /* ② 알림: 이름과 피하는 법 한 줄이 한 상자에. 말풍선은 2.6초 */
  for (const id of IDS) {
    const e = midStage(id, 0, 2, {dx: 60, dy: 40}),
      T = $('#toast'),
      ap = T.appendChild,
      L = [];
    T.appendChild = d => L.push(d);
    G.P.iframe = 1e9;
    e.hp = e.maxHp * 0.49;
    bossStep(e);
    T.appendChild = ap;
    const m = BOSS[id].m2,
      d = L.pop(); // 마지막에 남은 상자(앞의 것은 지워진다)
    ok(
      d && d.className === 'ult' && d.innerHTML === `<small>${EN[id].n}, 모습을 바꾸다</small>${m.n}<em>${m.hint}</em>`,
      '② ' + id + ' 알림 ' + (d && d.innerHTML)
    );
    let first = null,
      last = null;
    const t0 = G.time;
    for (let i = 0; i < 300; i++) {
      G.P.iframe = 1e9;
      e.cd = 1e9;
      e.act = null;
      bossStep(e);
      if (i % 3) continue;
      render();
      if (BUBQ.some(z => z.txt === m.say && z.col === m.col)) {
        if (first === null) first = G.time - t0;
        last = G.time - t0;
      }
    }
    ok(
      first !== null && first > 0.5 && first < 0.8 && Math.abs(last - first - 2.6) < 0.12,
      '② ' + id + ' 말풍선 ' + (first || 0).toFixed(2) + '초부터 ' + ((last || 0) - (first || 0)).toFixed(2) + '초 동안'
    );
  }
  /* ③ 도감: 만난 중간 보스는 두 모습과 두 이름. 못 만나면 ???. 새 엘리트는 두 배로 그린 그림을 위에 */
  {
    const sv = meta.seen;
    meta.seen = {yagwang: {k: 3}, yeommae: {k: 1}, yeoksin: {k: 2}, jangjamari: {k: 1}, heukho: {k: 4}, hwama: {k: 1}, mabok: {k: 2}, hyeongcheon: {k: 1}, jangu: {k: 3}, go: {k: 1}};
    codexTab = 'dogam';
    renderCodex();
    const h = $('#codexBody').innerHTML;
    for (const id of ['yagwang', 'yeommae', 'yeoksin', 'jangjamari', 'mabok', 'hyeongcheon']) {
      ok(
        [0, 1].every(n => h.includes(`data-form="${id},${n}"`)) && !h.includes(`data-form="${id},2"`),
        '③ ' + id + ' 두 모습'
      );
      ok(h.includes(EN[id].n) && h.includes(BOSS[id].m2.n), '③ ' + id + ' 두 이름');
    }
    for (const id of ['jangsan', 'geodaeha', 'bulgae', 'jigwi', 'myeongsa', 'jegeon', 'biyu'])
      ok(
        !h.includes(BOSS[id].m2.n) && !h.includes(EN[id].d) && !h.includes(`data-form="${id},1"`),
        '③ 못 만난 ' + id + '는 ???'
      );
    ok(
      EN.hyeongcheon.d.includes('操干戚以舞') && !/전해지는 이야기/.test(EN.hyeongcheon.d),
      '③ 형천의 방패와 도끼는 원문의 구절로 적음'
    );
    ok(
      ['heukho', 'hwama', 'jangu', 'go'].every(
        id => h.includes(`<div class="mon"><div class="forms"><img data-form="${id},0" data-k="2"`) && h.includes(EN[id].d)
      ),
      '③ 만난 엘리트는 큰 그림 칸'
    );
    ok(
      ['geolgwi', 'daein', 'taejagwi', 'hyo', 'onghwa'].every(
        id => h.includes(`<div class="unk"><img data-form="${id},0"`) && !h.includes(EN[id].d)
      ),
      '③ 못 만난 엘리트는 ???'
    );
    meta.seen = sv;
    // 한 장면에 한 장씩 채운다
    const B = $('#codexBody'),
      q0 = B.querySelector,
      r0 = requestAnimationFrame,
      b0 = big,
      L = [];
    let Q = [
        ['heukho,0', '2'],
        ['yagwang,1', undefined]
      ],
      next = 0;
    big = (c, k) => {
      L.push([c, k]);
      return b0(c, k);
    };
    B.querySelector = () =>
      Q.length ? {dataset: {form: Q[0][0], k: Q[0][1]}, removeAttribute: () => Q.shift()} : null;
    globalThis.requestAnimationFrame = () => {
      next++;
    };
    fillForms();
    ok(
      Q.length === 1 && next === 1 && L[0][0] === elitePic('heukho', 0).n && L[0][1] === 2,
      '③ 엘리트는 두 배로 (' + [Q.length, next, L[0] && L[0][1]] + ')'
    );
    fillForms();
    ok(!Q.length && L[1][0] === bossPic('yagwang', 1, 0).n && L[1][1] === 1, '③ 중간 보스의 둘째 모습');
    big = b0;
    B.querySelector = q0;
    globalThis.requestAnimationFrame = r0;
  }
  /* ④ 도움말 */
  {
    // 「엘리트」 줄의 그림도 새 그림
    for (const k in HELPIMG) delete HELPIMG[k];
    const L = [],
      d0 = drawSpr;
    drawSpr = (...a) => {
      L.push(a[0]);
      return d0(...a);
    };
    helpImgs();
    drawSpr = d0;
    ok(L.includes(elitePic('geolgwi', 0)), '④ 도움말의 엘리트 그림이 옛 그림');
    const sv = meta.seen;
    meta.seen = {yagwang: {k: 3}};
    helpTab = 'foe';
    renderHelp();
    const t = text($('#helpBody').innerHTML);
    ok(/중간 보스는 체력 절반에서 한 번 모습을 바꾼다/.test(t) && /1\.1초/.test(t), '④ 변신 규칙');
    ok(/인형이 맞으면/.test(t), '④ 짚 인형을 읽는 법');
    ok(
      IDS.every(id => t.includes(BSK[MST[id][1]].label)) && !/제1~10막/.test(t),
      '④ 새 기술 열다섯의 이름, 제1~10막만의 이야기가 아님'
    );
    ok(t.includes(BOSS.yagwang.m2.n) && !t.includes(BOSS.jangsan.m2.n), '④ 만난 것만 둘째 모습의 이름이 보임');
    meta.seen = sv;
  }
  /* ⑤ 원정 고르기: 한 번 바꾸는지 두 번 바꾸는지 */
  {
    let O = null;
    const p0 = openPick,
      seen = {};
    openPick = (a, c, d, o) => {
      O = o;
    };
    for (let s = 1; s <= 12; s++) {
      newGame('seonbi', null, 0, 'normal', 'rush', s);
      show(null);
      G.stage = s % 6;
      rushRound();
      for (const o of O) {
        const id = Object.keys(EN).find(k => EN[k].n === o.name),
          D = BOSS[id],
          want = D.p2 ? '두 번' : D.m2 ? '한 번' : '';
        seen[want] = 1;
        ok(
          want ? o.desc.endsWith(' 싸우는 동안 ' + want + ' 모습을 바꾼다.') : !/모습을 바꾼다/.test(o.desc),
          '⑤ ' + o.name + ' 변신 안내 (' + o.desc.slice(-24) + ')'
        );
      }
    }
    openPick = p0;
    ok(seen['한 번'] && seen['두 번'] && !seen[''], '⑤ 원정에 나오는 보스는 모두 모습을 바꾼다 (' + Object.keys(seen) + ')');
    // 골라서 싸우면 막 보스 자리에서 진짜로 한 번 변한다
    newGame('seonbi', null, 0, 'normal', 'rush', 3);
    show(null);
    G.stage = 0;
    G.queue.length = 0;
    spawnBoss('yagwang', false);
    const e = G.boss;
    e.act = null;
    e.ults = [];
    e.cd = 1e9;
    god();
    e.hp = e.maxHp * 0.49;
    for (let i = 0; i < 90; i++) {
      G.queue.length = 0;
      G.P.iframe = 1e9;
      update(1 / 60);
      if (modal) show(null);
    }
    ok(e.pn === 1 && bossName(e) === BOSS.yagwang.m2.n, '⑤ 원정에서도 변함');
  }
  /* ⑥ 간체: 이름·기술·말·피하는 법·부르는 말이 모두 바뀌고 되돌아온다 */
  {
    const all = () =>
        IDS.flatMap(id => [
          BOSS[id].m2.n,
          BOSS[id].m2.say,
          BOSS[id].m2.hint,
          BSK[MST[id][1]].label,
          ...(BOSS[id].m2.calls || [])
        ]),
      ko = all();
    setLang('zh', false);
    const zh = all();
    ok(
      zh.length === 63 && zh.every((s, i) => s && s !== ko[i] && !/[가-힣]/.test(s)),
      '⑥ 간체로 안 바뀐 것: ' + zh.filter((s, i) => s === ko[i] || /[가-힣]/.test(s))
    );
    helpTab = 'foe';
    renderHelp();
    ok(
      !/[가-힣]/.test(text($('#helpBody').innerHTML)),
      '⑥ 도움말에 남은 한글: ' + (text($('#helpBody').innerHTML).match(/[가-힣][가-힣 ]*/g) || []).slice(0, 4)
    );
    // 기술을 쓰는 동안 싸움터에 뜨는 말(부르는 이름 · 「얼쑤!」 · 부르는 목소리)과 필살기 안내도 모두 간체
    const said = new Map(),
      T = $('#toast'),
      ap = T.appendChild,
      hear = (k, s) => /[가-힣]/.test(text(String(s))) && said.set(k, text(String(s)));
    T.appendChild = d => hear('안내', d.innerHTML);
    let heard = 0;
    for (const id in BST)
      for (const [pn, F] of [
        [1, BOSS[id].p2],
        [2, BOSS[id].p3]
      ])
        for (const k of [...F.add, F.ult.sk]) {
          const e = bossStage(id, pn, 3);
          if (k === F.ult.sk) (e.ults = [pn === 1 ? 0.6 : 0.25]), (e.hp = e.maxHp * (pn === 1 ? 0.59 : 0.24));
          skillLog(e, k, {
            after: 0.1,
            see() {
              render();
              for (const q of BUBQ) (heard++, hear(k, q.txt));
              if (G.nameCall) (heard++, hear(k, G.nameCall.txt));
            }
          });
        }
    for (const id of IDS)
      skillLog(midStage(id, 1, 3), MST[id][1], {
        after: 0.1,
        see() {
          render();
          for (const q of BUBQ) (heard++, hear(MST[id][1], q.txt));
        }
      });
    T.appendChild = ap;
    ok(heard > 50, '⑥ 싸움터의 말을 못 들음 ' + heard);
    ok(!said.size, '⑥ 싸움터에 뜨는 말에 남은 한글: ' + [...said].map(q => q.join(' ')).join(', '));
    setLang('ko', false);
    ok(all().join() === ko.join(), '⑥ 한국어로 되돌아옴');
  }
}
console.log(
  fails.length
    ? 'FAIL | ' + fails.slice(0, 14).join(' | ') + (fails.length > 14 ? ' | … ' + fails.length + '개' : '')
    : 'PASS mid_ui'
);
if (fails.length) process.exitCode = 1;
