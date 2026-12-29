// v23.19 주막은 막마다 다섯 가지만: 국밥 + 소모품 1 + 힘 2 + 바꾸기 1
{
  const fails = [];
  const ok = (c, m) => {
    if (!c && !fails.includes(m)) fails.push(m);
  };
  const SOMO = ['santong', 'bujeok', 'mul'],
    HIM = ['makgeolli', 'bottari', 'jeonghwa', 'injang'],
    SWAP = ['smith', 'pmerch'];
  const start = (seed = 7) => {
    meta.set.story = 'off';
    newGame('jangsu', [], 0, 'normal', 'normal', seed);
    G.queue.length = 0;
    show(null);
    for (const id of Object.keys(WD)
      .filter(k => WD[k].type === 'w' && !WD[k].lock && !G.weapons.some(w => w.id === k))
      .slice(0, 2))
      addWeapon(id);
    for (const id of Object.keys(PD).slice(0, 3)) G.passives[id] = 2;
    recompute();
  };
  const n = (L, S) => L.filter(id => S.includes(id)).length;
  if (typeof tavPick !== 'function') fails.push('tavPick이 없음');
  else {
    // ① 자리마다의 수, 겹침 없음, 세 막 내리 빠지지 않음, 모두 나옴
    const seen = {},
      sets = new Set();
    for (let s = 1; s <= 40; s++) {
      start(s);
      const miss = {};
      for (let k = 0; k < 9; k++) {
        G.stage = k;
        openTavern();
        const L = G.tavShow;
        ok(L.length === 5 && new Set(L).size === 5 && L[0] === 'gukbap', '다섯 가지와 국밥 ' + L);
        ok(n(L, SOMO) === 1 && n(L, HIM) === 2 && n(L, SWAP) === 1, '자리 나누기 ' + L);
        for (const it of TAVERN) {
          if (L.includes(it.id)) (miss[it.id] = 0), (seen[it.id] = (seen[it.id] || 0) + 1);
          else ok((miss[it.id] = (miss[it.id] || 0) + 1) <= 2, '세 막 내리 빠짐 ' + it.id);
        }
        if (!k) sets.add(L.join());
      }
    }
    ok(
      TAVERN.every(it => seen[it.id] > 60),
      '드물게 나오는 물건 ' + JSON.stringify(seen)
    );
    ok(sets.size >= 12, '첫 주막의 가짓수 ' + sets.size);
    // ② 사고 다시 그려도 그대로, 산 물건의 값만 오름
    start();
    G.coins = 9999;
    openTavern();
    const L0 = G.tavShow.join();
    tavBuy(TAVERN.find(t => t.id === 'gukbap'));
    renderTavern();
    ok(G.tavShow.join() === L0 && tavPrice(TAVERN[0]) === 18, '한 주막 안에서 바뀜');
    // ③ 효과 없는 물건은 뽑지 않고, 다른 자리의 것으로 다섯을 채움
    start();
    G.passives = {};
    for (const id in BLESS) G.bless[id] = 3;
    for (const d in DUO) G.duo[d] = 1;
    for (let k = 0; k < 9; k++) {
      G.stage = k;
      openTavern();
      ok(!G.tavShow.includes('pmerch') && !G.tavShow.includes('jeonghwa'), '효과 없는 물건이 나옴 ' + G.tavShow);
      ok(
        G.tavShow.length === 5 &&
          new Set(G.tavShow).size === 5 &&
          G.tavShow.every(id => !tavWhy(TAVERN.find(t => t.id === id))),
        '빈자리를 채우지 않음 ' + G.tavShow
      );
    }
    // ④ 새 판은 처음부터, 판의 난수로 뽑아 같은 씨앗이면 같음
    const run = s => {
      start(s);
      const o = [];
      for (let k = 0; k < 4; k++) {
        G.stage = k;
        openTavern();
        o.push(G.tavShow.join());
      }
      return o.join('/');
    };
    ok(run(3) === run(3) && run(3) !== run(4), '같은 씨앗이면 같은 물건');
    // 뽑기가 판의 난수 차례를 건드리지 않는다(주막 뒤의 판이 앞 판 번호와 같게)
    start(5);
    const next = RNG();
    start(5);
    G.stage = 0;
    openTavern();
    ok(RNG() === next, '주막이 판의 난수를 씀');
    // ⑤ 글: 조사
    start();
    G.stage = 0;
    openTavern();
    ok(
      !$('#tavLede').textContent.includes('(으)') && $('#tavLede').textContent.includes(STAGES[1].name + '로'),
      '설명 글 ' + $('#tavLede').textContent
    );
  }
  console.log(fails.length ? 'FAIL tavern_five | ' + fails.join(' | ') : 'PASS tavern_five');
  if (fails.length) process.exitCode = 1;
}
