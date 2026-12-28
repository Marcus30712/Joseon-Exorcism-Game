// v23.15 보패상 · 대장장이: 바꾸는 창이 진화 짝을 알려 주고, 짝이 될 것이 남아 있으면 셋 가운데 하나는 꼭 짝이다(사용자 승인 규칙 변경, 어둠 퇴마록 v0.75에서 배움)
// 화면에 들어가는지와 실제로 누르는 것은 tests/browser/trade_fit.py
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  const S = TAVERN.find(t => t.id === 'smith'),
    M = TAVERN.find(t => t.id === 'pmerch'),
    txt = h =>
      String(h || '')
        .replace(/<img[^>]*>/g, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim(),
    back = () => show('tavern');
  if (typeof swapMark !== 'function' || typeof swapFits !== 'function' || typeof swapWait !== 'function')
    fails.push('꼬리표 swapMark · 짝인지 swapFits · 짝을 기다리는 것 swapWait가 없음');
  else {
    const lock0 = meta.unl.slice(),
      all = [...new Set([...lock0, ...Object.keys(WD).map(k => 'w:' + k)])];
    meta.unl = all;
    // 한 판을 차린다: W [무기 id, 레벨, 진화 Lv(0이면 안 함)] · P [보패 id, 레벨]
    const state = (cid, W, P) => {
      newGame(cid, [], 0, 'normal', 'normal');
      G.queue.length = 0;
      show(null);
      G.weapons = [];
      G.passives = {};
      for (const [id, lv, ev] of W) {
        addWeapon(id);
        const w = G.weapons[G.weapons.length - 1];
        w.lv = lv;
        if (ev) Object.assign(w, {lv: WD[id].max, evo: true, ev2: ev});
      }
      for (const [id, lv] of P) G.passives[id] = lv;
      G.stage = 1;
      G.coins = 1000;
      G.tavBuy = {};
      recompute();
    };
    const see = f => {
      const _op = openPick,
        L = [];
      openPick = (e, t, l, c, n) => {
        L.push({eye: e, title: t, lede: l, cards: c, note: n});
        return _op(e, t, l, c, n);
      };
      try {
        f();
      } finally {
        openPick = _op;
      }
      return L;
    };
    const card = (W, n) => W.cards.find(c => c.name === n) || {},
      WN = id => WD[id].name,
      PN = id => PD[id].name;
    // 선비: 시작 무기 a, 짝 보패가 서로 다른 무기 b · c · d, 이들과 짝이 아닌 보패 x · y
    const CID = 'seonbi',
      a = CHARS[CID].start,
      ws = Object.keys(WD).filter(
        k => WD[k].type === 'w' && !WD[k].fuse && (!WD[k].job || WD[k].job === CID) && k !== a
      ),
      picks = [a];
    for (const k of ws) if (picks.length < 4 && !picks.some(p => WD[p].evo === WD[k].evo)) picks.push(k);
    const [, b, c, d] = picks,
      E = k => WD[k].evo,
      ps = Object.keys(PD).filter(p => !PD[p].job || PD[p].job === CID),
      [x, y] = ps.filter(p => !picks.some(k => E(k) === p)),
      FULL = [
        [a, 3, 0],
        [b, 5, 2],
        [c, 4, 0],
        [d, 2, 0]
      ],
      BAG = [
        [E(a), 3],
        [E(b), 4],
        [x, 2],
        [y, 1]
      ];
    // ① 내려놓을 보패의 꼬리표와 까닭
    state(CID, FULL, BAG);
    let [A] = see(() => openSwap(M, back)),
      k = card(A, PN(E(a))),
      t = txt(k.evo);
    ok(A.cards.length === 5, '보패 넷과 그만두기 ' + A.cards.length);
    ok(
      k.need && t.includes('진화에 필요') && t.includes(WN(a)) && t.includes(WD[a].evoName) && /진화할 수 없다/.test(t),
      `${PN(E(a))}: 진화에 필요한데 「${t}」`
    );
    k = card(A, PN(E(b)));
    t = txt(k.evo);
    ok(
      !k.need && t.includes('내려놓아도 됨') && t.includes(WN(b)) && t.includes('이미 진화'),
      `이미 진화한 무기의 짝 「${t}」`
    );
    k = card(A, PN(x));
    t = txt(k.evo);
    ok(!k.need && t.includes('내려놓아도 됨') && !t.includes('진화에 필요'), `짝이 아닌 보패 「${t}」`);
    ok(k.desc === PD[x].desc && k.badge === 'LV 2', `효과와 레벨 「${k.desc}」 「${k.badge}」`);
    t = txt(A.note);
    ok(
      [c, d].every(w => t.includes(WN(w)) && t.includes(PN(E(w)))) && !t.includes(WN(b)),
      `짝을 기다리는 무기 「${t}」`
    );
    ok(/레벨업에는 새 보패가 나오지 않는다/.test(A.lede), `칸이 다 찼다는 글 「${A.lede}」`);
    ok(A.eye === 'BOPAE', '꼬리표 BOPAE는 그대로');
    // ② 칸이 다 차면 정말 새것이 안 나온다. 자리가 남으면 그 말을 하지 않는다
    const news = q => {
      let n = 0;
      for (let i = 0; i < 300; i++) n += genOptions().filter(o => o.k === q).length;
      return n;
    };
    ok(news('pnew') === 0 && news('wnew') === 0, '칸이 다 찼는데 새것이 나옴');
    state(CID, FULL, BAG.slice(0, 3));
    [A] = see(() => openSwap(M, back));
    ok(news('pnew') > 0 && !/나오지 않는다/.test(A.lede), `보패 자리가 남았는데 「${A.lede}」`);
    state(CID, FULL.slice(0, 3), BAG);
    [A] = see(() => openSwap(S, back));
    ok(!/나오지 않는다/.test(A.lede) && /시작 무기/.test(A.lede), `무기 자리가 남았는데 「${A.lede}」`);
    // ③ 들어올 보패: 짝이면 금색(pair). 짝이 아닌 것, 이미 진화한 것에도 까닭을 적는다
    const in0 = swapInP;
    swapInP = () => [E(c), E(b), ps.find(p => ![E(a), E(b), E(c), E(d), x].includes(p))];
    state(CID, FULL, [
      [E(a), 3],
      [x, 2]
    ]);
    let W = see(() => {
      openSwap(M, back);
      pickFns[1]();
    });
    swapInP = in0;
    k = card(W[1], PN(E(c)));
    t = txt(k.evo);
    ok(k.pair && t.includes('진화 짝') && t.includes(WN(c)) && t.includes('보유 LV 4'), `들어올 짝 「${t}」`);
    k = card(W[1], PN(E(b)));
    t = txt(k.evo);
    ok(!k.pair && t.includes('이미 진화') && !t.includes('짝이 아니다'), `이미 진화한 무기의 짝 「${t}」`);
    ok(!W[1].cards[2].pair && txt(W[1].cards[2].evo), '짝이 아닌 것에도 까닭');
    ok(!W[1].note, '짝이 있는데 「남아 있지 않다」');
    // ④ 모두 진화했으면 남은 짝이 없다고 알린다
    state(
      CID,
      FULL.map(q => [q[0], 5, 1]),
      BAG
    );
    W = see(() => {
      openSwap(M, back);
      pickFns[2]();
    });
    ok(!W[1].cards.some(q => q.pair) && /더 남아 있지 않다/.test(W[1].note), `남은 짝이 없는데 「${txt(W[1].note)}」`);
    // 봉인한 짝은 나오지 않으니 기다린다고 하지 않는다
    state(CID, FULL, BAG);
    G.banned.add(E(c));
    [A] = see(() => openSwap(M, back));
    ok(!txt(A.note).includes(WN(c)) && txt(A.note).includes(WN(d)), `봉인한 짝을 기다림 「${txt(A.note)}」`);
    // ⑤ 대장장이: 진화한 무기 · 진화할 수 있음 · 내려놓아도 됨 · 잃는 것이 있으면 색 없는 「짝 없음」
    state(CID, FULL, [
      [E(c), 2],
      [x, 2],
      [y, 1],
      [E(a), 1]
    ]);
    G.weapons[1].seals = ['x'];
    [A] = see(() => openSwap(S, back));
    ok(A.cards.length === 4, '시작 무기를 뺀 셋과 그만두기');
    k = card(A, wName(G.weapons[1]));
    t = txt(k.evo);
    ok(k.need && t.includes('진화한 무기') && t.includes('★진화') && t.includes('인장 1'), `진화한 무기 「${t}」`);
    k = card(A, wName(G.weapons[2]));
    t = txt(k.evo);
    ok(k.need && t.includes('진화할 수 있음') && t.includes(PN(E(c))), `짝 보패가 있는 무기 「${t}」`);
    k = card(A, wName(G.weapons[3]));
    t = txt(k.evo);
    ok(
      !k.need &&
        t.includes('짝을 기다림') &&
        !t.includes('내려놓아도 됨') &&
        !/evo free/.test(k.evo) &&
        t.includes(PN(E(d))),
      `짝 보패를 아직 못 구한 무기는 색 없는 「짝을 기다림」 「${t}」` // v23.16
    );
    // 그 짝을 봉인했으면 기다려도 나오지 않는다
    G.banned.add(E(d));
    [A] = see(() => openSwap(S, back));
    t = txt(card(A, wName(G.weapons[3])).evo);
    ok(t.includes('내려놓아도 됨') && !t.includes('기다림'), `짝을 봉인한 무기 「${t}」`);
    G.banned.delete(E(d));
    G.weapons[3].lb = 7;
    [A] = see(() => openSwap(S, back));
    t = txt(card(A, wName(G.weapons[3])).evo);
    ok(t.includes('짝을 기다림') && t.includes('한계 돌파 +7'), `한계 돌파가 있는 무기 「${t}」`);
    G.banned.add(E(d));
    [A] = see(() => openSwap(S, back));
    t = txt(card(A, wName(G.weapons[3])).evo);
    ok(
      !t.includes('내려놓아도 됨') && t.includes('짝 없음') && t.includes('한계 돌파 +7'),
      `짝을 봉인했고 한계 돌파가 있는 무기 「${t}」`
    );
    G.banned.delete(E(d));
    ok(
      /레벨업에는 새 무기가 나오지 않는다/.test(A.lede) && /시작 무기/.test(A.lede),
      `무기 칸이 다 찼다는 글 「${A.lede}」`
    );
    W = see(() => {
      openSwap(S, back);
      pickFns[2]();
    });
    ok(
      [...W[0].cards, ...W[1].cards].every(
        q => q.name && q.desc && !/undefined|NaN/.test(q.name + q.desc + (q.evo || '') + q.badge)
      ),
      '글이 비거나 undefined'
    );
    ok(/닢/.test(W[1].lede), '값의 단위 「닢」');
    // 못 연 무기의 이름은 숨긴다
    const lockW = Object.keys(WD).find(
      q => WD[q].lock && WD[q].type === 'w' && !WD[q].fuse && (!WD[q].job || WD[q].job === CID)
    );
    if (lockW) {
      meta.unl = all.filter(q => q !== 'w:' + lockW);
      state(CID, [[a, 3, 0]], [[E(lockW), 2]]);
      const s = [M, S]
        .map(it => see(() => openSwap(it, back))[0])
        .map(q => txt(q.note) + q.cards.map(z => txt(z.evo)).join());
      ok(!s.join().includes(WN(lockW)), '못 연 무기의 이름이 보임 ' + WN(lockW));
      meta.unl = all;
    } else fails.push('이 시험이 볼 잠긴 무기가 없음');
    // 합공에 들어간 무기도 이미 진화한 것
    const f = FUSE.find(q => WD[q.a].evo && WD[q.b].evo),
      fc = Object.keys(CHARS).find(q =>
        [f.a, f.b].every(i => !WD[i].job || WD[i].job === q || (WD[i].also || []).includes(q))
      );
    state(
      fc,
      [
        [f.a, 5, 1],
        [f.b, 5, 1]
      ],
      [[E(f.a), 2]]
    );
    doFusion(f);
    [A] = see(() => openSwap(M, back));
    k = card(A, PN(E(f.a)));
    ok(!k.need && txt(k.evo).includes('이미 진화'), `합공에 든 무기의 짝 「${txt(k.evo)}」`);
    // ⑥ 짝 보장: 일곱 퇴마사 × 마흔 판. 겹치거나 가졌거나 봉인한 것은 없고, 짝이 놓이는 자리도 쏠리지 않는다
    let q0 = 20261228;
    const rr = () => (q0 = (q0 * 48271) % 2147483647) / 2147483647,
      any = L => L[(rr() * L.length) | 0],
      at = [0, 0, 0],
      bad = [];
    let seen = 0,
      none = 0;
    for (const cid in CHARS)
      for (let s = 0; s < 40; s++) {
        const st = CHARS[cid].start;
        state(cid, [[st, 1 + ((rr() * 5) | 0), 0]], []);
        const w = Object.keys(WD).filter(
            q => WD[q].type === 'w' && !WD[q].fuse && jobOk(WD[q]) && wUnlocked(q) && q !== st
          ),
          p = Object.keys(PD).filter(q => jobOk(PD[q]));
        while (G.weapons.length < 4) {
          addWeapon(any(w.filter(q => !G.weapons.some(z => z.id === q))));
          if (rr() < 0.35) G.weapons[G.weapons.length - 1].evo = true;
        }
        while (Object.keys(G.passives).length < 4) G.passives[any(p.filter(q => !G.passives[q]))] = 2;
        if (rr() < 0.5) G.banned.add(any(p));
        for (const isW of [false, true])
          for (const drop of isW ? swapOutW() : swapOutP()) {
            const out = isW ? swapInW(drop) : swapInP(drop),
              own = isW ? q => G.weapons.some(z => z.id === q) : q => G.passives[q] > 0,
              left = (isW ? w : p).filter(q => !own(q) && !G.banned.has(q)),
              fit = q => (isW ? G.passives[WD[q].evo] > 0 : G.weapons.some(z => !z.evo && WD[z.id].evo === q));
            if (
              out.length !== Math.min(3, left.length) ||
              new Set(out).size !== out.length ||
              out.some(q => !left.includes(q))
            )
              bad.push(`${cid} ${s}: 셋이 이상함 ${out}`);
            if (!left.some(fit)) none++;
            else {
              seen++;
              if (!out.some(fit)) bad.push(`${cid} ${s}: 짝이 남았는데 셋에 없음 ${out}`);
              else if (out.filter(fit).length === 1) at[out.findIndex(fit)]++;
            }
          }
      }
    ok(seen > 400 && none > 20, `짝이 남은 때 ${seen} · 없는 때 ${none}`);
    ok(!bad.length, `짝 보장 ${bad.length}건 어긋남: ${bad.slice(0, 3).join(' · ')}`);
    const sum = at[0] + at[1] + at[2];
    ok(
      at.every(q => q > sum * 0.25),
      `짝이 놓이는 자리가 쏠림 ${at}`
    );
    // ⑧ v23.16 같은 주막에서는 셋이 바뀌지 않는다: 그만두고 다시 열어도, 다른 것을 보고 와도. 값을 내고 바꾸거나 다음 주막에 가면 새로 뽑는다
    const FAR = [
        [E(a), 3],
        [x, 2],
        [y, 1]
      ],
      open2 = (it, i) => {
        openSwap(it, back);
        pickFns[i]();
      },
      three = (it, i) =>
        see(() => open2(it, i))[1]
          .cards.slice(0, 3)
          .map(q => q.name)
          .join();
    for (const it of [M, S]) {
      state(CID, FULL, FAR);
      const got = new Set([three(it, 1)]);
      for (let n = 0; n < 12; n++) {
        three(it, 2);
        got.add(three(it, 1));
      }
      ok(got.size === 1, `${it.n}: 다시 여니 셋이 바뀜 ${got.size}가지`);
      const coins = G.coins;
      open2(it, 1);
      pickFns[0]();
      ok(G.coins < coins && !Object.keys(G.tavOffer || {a: 1}).length, `${it.n}: 바꾼 뒤에도 앞의 셋이 남음`);
      state(CID, FULL, FAR);
      const next = new Set();
      for (let n = 0; n < 12; n++) {
        next.add(three(it, 1));
        openTavern();
      }
      ok(next.size > 2, `${it.n}: 다음 주막에서도 같은 셋 ${next.size}가지`);
    }
    // ⑦ 도움말
    const t0 = helpTab;
    let h = '';
    openHelp('title');
    for (const q of [...HELP_TABS.map(z => z[0]), t0]) {
      helpTab = q;
      renderHelp();
      h += $('#helpBody').innerHTML;
    }
    ok(
      /남아 있으면 셋 가운데 하나는/.test(h) && /새 보패는 나오지 않는다/.test(h),
      '도움말에 짝 보장과 「칸이 차면 나오지 않음」이 없음'
    );
    ok(/다시 열어도 같은 셋/.test(h), '도움말에 「다시 열어도 같은 셋」이 없음');
    show(null);
    meta.unl = lock0;
  }
  if (fails.length) {
    console.log(`FAIL swap_mates (${fails.length})\n  ` + fails.slice(0, 30).join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS swap_mates');
}
