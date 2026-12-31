// v23.12 창에 나오는 조력자의 그림: 펫 고르는 창 · 상태 창 · 왼쪽 위 칸 · 도움말 · 본부 · 전갈 · 설화
// 설계: docs/superpowers/specs/2026-12-27-helpers-design.md
// @include tests/lib/tale_helpers.js
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
{
  meta.set.story = false;
  /* 캔버스 → 「이름표+장면」(다듬은 그림이든 아니든) */
  const nameOf = c => {
    for (const k in ALLY_PICS) if (ALLY_PICS[k].n === c || ALLY_PICS[k].raw.n === c) return k;
    return '?';
  };
  /* f가 창에 넣으려고 그림 주소로 바꾼 것들 */
  const shown = f => {
    const L = [],
      b0 = big;
    big = (c, s) => {
      const k = nameOf(c);
      L.push(k + '×' + s);
      return 'pic:' + k;
    };
    let out;
    try {
      out = f();
    } finally {
      big = b0;
    }
    return [L, out];
  };
  const start = () => {
    newGame('seonbi', null, 0, 'normal', 'normal', 9);
    G.queue.length = 0;
    show(null);
  };

  /* 펫 고르는 창: 레벨 4의 모습을 크게, 자라는 네 모습을 작게 */
  start();
  const cards = [],
    box = $('#petCards'),
    ap0 = box.appendChild;
  box.appendChild = c => (cards.push(c), ap0.call(box, c));
  shown(openPet);
  box.appendChild = ap0;
  ok(cards.length === 3, '고르는 창 카드 ' + cards.length);
  ['tiger', 'bear', 'falcon'].forEach((t, i) => {
    const h = (cards[i] && cards[i].innerHTML) || '',
      pics = [...h.matchAll(/src="pic:(\w+)"/g)].map(m => m[1]);
    ok(pics.join() === [t + '20', t + '10', t + '20', t + '30', t + '40'].join(), `고르는 창 ${t}: ${pics}`);
    ok(
      h.includes(_t('펫 레벨 4 · 6 · 8에 모습이 자란다')) && [1, 4, 6, 8].every(l => h.includes('Lv ' + l + '<')),
      `고르는 창 ${t}: 자라는 레벨을 적음`
    );
  });

  /* 왼쪽 위 칸과 상태 창은 지금 모습 */
  for (const [type, lv, k] of [
    ['tiger', 1, 'tiger10'],
    ['bear', 6, 'bear30'],
    ['falcon', 9, 'falcon40']
  ]) {
    start();
    pickPet(type);
    G.pet.lv = lv;
    ok(shown(buildHTML)[1].includes('pic:' + k), `칸: ${type} 레벨 ${lv}`);
    stTab = 'w';
    const [L] = shown(renderStatus);
    ok(
      L.some(q => q.startsWith(k + '×')) && !L.some(q => q.startsWith(type) && !q.startsWith(k + '×')),
      `상태 창: ${type} 레벨 ${lv} (${L.filter(q => q.startsWith(type))})`
    );
  }

  /* 본부: 여섯 식구가 두 장면을 옆으로 이은 그림 한 장으로. 도깨비는 샛길의 안내인과 같은 그림 */
  {
    // 가짜 화면의 붓은 모두 하나다: 본부를 그리는 동안 붙여 넣은 그림을 적어 두고 나중에 이름을 찾는다
    for (const id of ['jumo', 'jeonwoochi', 'daejang', 'halmeom', 'seonghwang', 'dokkaebiG'])
      for (const f of [0, 1]) allyPic(id, f).n;
    const put = [],
      x = document.createElement('canvas').getContext('2d'),
      d0 = x.drawImage;
    x.drawImage = (im, ...r) => (put.push(im), d0(im, ...r));
    meta.stats.dkIn = 3;
    const cards = [],
      box = $('#hubNpcs'),
      ap0 = box.appendChild;
    box.appendChild = c => (cards.push(c), ap0.call(box, c));
    renderHub();
    box.appendChild = ap0;
    x.drawImage = d0;
    const drawn = put.map(nameOf).filter(k => k !== '?');
    const want = ['jumo', 'jeonwoochi', 'daejang', 'halmeom', 'seonghwang', 'dokkaebi'];
    ok(Object.keys(NPCS).join() === want.join() && cards.length === 6, '본부 식구 ' + Object.keys(NPCS));
    ok(
      drawn.join() === want.flatMap(id => [0, 1].map(f => (id === 'dokkaebi' ? 'dokkaebiG' : id) + f)).join(),
      '본부 그림 ' + drawn
    );
    cards.forEach((c, i) => ok(/class="npcpic" style="width:\d+px"/.test(c.innerHTML), want[i] + ' 두 장면 칸'));
    ok(
      Object.values(NPCS).every(N => !N.look && !N.spr) &&
        typeof NPC_LOOK === 'undefined' &&
        typeof JW_LOOK === 'undefined',
      '옛 차림이 표에 남음'
    );
  }

  /* 이야기 장면 창: 『전우치전』의 전우치. 게임에 적힌 모든 장면의 그림이 있다. 결말 · 전갈 · 견습은 v23.13부터 책장의 삽화 */
  ok(nameOf(artSpr('npc:pangeumbu').n || artSpr('npc:pangeumbu')) === 'pangeumbu0', '판의금부사');
  ok(nameOf(artSpr('jw').n || artSpr('jw')) === 'jeonwoochi0', '설화의 전우치');
  ok(artSpr('npc:없는이') === null && artSpr('en:없는것') === null, '없는 이름이면 그림만 비고 창은 열린다');
  {
    const arts = new Set(),
      walk = (v, d) => {
        if (!v || typeof v !== 'object' || d > 7) return;
        if (typeof v.art === 'string' && v.art.includes(':')) arts.add(v.art);
        for (const k in v) walk(v[k], d + 1);
      };
    walk(TALES, 0);
    ok(arts.size > 8, '장면 그림 ' + [...arts]);
    for (const p of [...endingBook(), ...ENDING.north, ...ENDING.dispatch, ...ENDING.apprentice])
      ok(!p.art && typeof STORY_PIC[p.pic] === 'function', '책장의 삽화가 없음 ' + p.eye);
    for (const a of arts) if (!a.endsWith(':')) ok(!!artSpr(a), '그림 없는 장면 ' + a);
  }

  /* 『전우치전』 3막: 분신은 큰 보스 그림, 분신술의 여덟은 작은 분신 그림, 도술 그림자는 졸개 그림(던질 때 장면 2) */
  {
    taleStart('woochi');
    step(3);
    for (let a = 0; a < 2; a++) {
      G.tale.force = true;
      god();
      step(TALE_T + 1);
      killBoss();
      for (let k = 0; k < 600 && G.tale.act === a; k++) step(1 / 60);
    }
    ok(G.tale.act === 2, '3막 (' + G.tale.act + ')');
    god();
    const calls = f => {
        const L = [],
          d0 = drawSpr;
        drawSpr = (...a) => (L.push(a), d0(...a));
        try {
          f();
        } finally {
          drawSpr = d0;
        }
        return L;
      },
      SH = [0, 1, 2].map(f => mobPic('jwshade', f)),
      F = new Set();
    for (let i = 0; i < 1500 && !(F.has(2) && F.has(0) && F.has(1)); i++) {
      step(1 / 60);
      for (const c of calls(render)) if (SH.includes(c[0])) F.add(SH.indexOf(c[0]));
    }
    ok(F.size === 3, '도술 그림자의 장면 ' + [...F]);
    step(TALE_T + 1);
    const e = G.boss;
    ok(e && e.kind === 'jwclone' && bigBoss('jwclone'), '3막 보스');
    if (e) {
      e.x = G.P.x + 60;
      e.y = G.P.y;
      const own = [0, 1].map(f => bossPic('jwclone', 0, f)),
        c = calls(render).filter(q => own.includes(q[0]));
      ok(
        c.length === 1 && (c[0][5] || 1) === 1 && c[0][3] === true,
        `분신 보스 ${c.length}장, 배율 ${c[0] && c[0][5]}, 왼쪽을 봄 ${c[0] && c[0][3]}`
      );
      BSK.clones.start(e);
      BSK.clones.tick(e, 0.01);
      const n = calls(render).filter(q => q[0] === ESPR.jwclone_s).length;
      ok(n === 8 && ESPR.jwclone_s.hgt < own[0].hgt * 0.8, `분신술 ${n}명`);
      // 둘러싼 여덟이 저마다 퇴마사를 본다. 그림이 모두 오른쪽을 보는데 예전에는 짐승(백여우)의 규칙으로 거꾸로 뒤집혔다
      for (const k of ['jwclone', 'gumiho']) {
        G.enemies = G.enemies.filter(q => !q.clone);
        BSK.clones.start({kind: k});
        BSK.clones.tick({kind: k, k: 2, kt: 0}, 0.01);
        const D = G.enemies.filter(q => q.clone);
        const wrong = calls(render).filter(
          q => q[0] === ESPR[k + '_s'] && D.some(z => Math.abs(z.x - q[1]) < 0.01 && !!q[3] !== z.x > G.P.x)
        ).length;
        ok(D.length === 8 && !wrong, `${k} 분신이 반대쪽을 봄 ${wrong}/${D.length}`);
      }
      ok(!!BOSS_FACE.jwclone && !!bossFace('jwclone'), '작은 칸에 쓰는 얼굴');
    }
    endGame(false);
  }
}
if (fails.length) {
  console.log('FAIL ally_windows (' + fails.length + ')\n  ' + [...new Set(fails)].slice(0, 40).join('\n  '));
  process.exitCode = 1;
} else console.log('PASS ally_windows');
