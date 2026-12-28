// v23.17 개별 수련: 값과 저장, 일곱 퇴마사의 효과가 표의 숫자대로인가, 사지 않은 판은 그대로인가 (설계 2026-12-28-own-training-design.md)
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  if (typeof PS === 'undefined' || typeof psBuy !== 'function') fails.push('개별 수련 표 PS와 사기 psBuy가 없음');
  else {
    const IDS = Object.keys(CHARS),
      near2 = (a, b, m, e = 0.02) => ok(Math.abs(a - b) <= Math.abs(b) * e + 1e-6, `${m}: ${a} (기준 ${b})`);
    meta.unl = [...new Set([...meta.unl, ...IDS.map(c => 'char:' + c)])];
    // ① 표: 일곱이 저마다 다른 세 줄
    ok(
      IDS.every(c => PS[c] && ['a', 'b', 'c'].every(k => PS[c][k].n && PS[c][k].d)),
      '일곱 모두 세 줄'
    );
    const names = IDS.flatMap(c => ['a', 'b', 'c'].map(k => PS[c][k].n));
    ok(new Set(names).size === 21, '스물한 이름이 모두 다름');
    // ② 값과 차례
    meta.ps = {};
    meta.coins = 99;
    ok(!psBuy('seonbi', 'a') && meta.coins === 99, '모자라면 못 삼');
    meta.coins = 1700;
    ok(psCost('seonbi', 'c') === null && !psBuy('seonbi', 'c'), '비전은 앞의 둘을 마치기 전에는 닫힘');
    for (const k of ['a', 'a', 'a', 'b', 'b', 'b', 'c']) ok(psBuy('seonbi', k), '사기 ' + k);
    ok(
      meta.coins === 0 && psSum('seonbi') === 7 && psSum('uiwon') === 0,
      `한 사람 1,700닢 ${meta.coins} ${psSum('seonbi')}`
    );
    meta.coins = 9999;
    ok(!psBuy('seonbi', 'a') && meta.coins === 9999, '다 산 뒤에는 못 삼');
    const u0 = meta.unl;
    meta.unl = u0.filter(k => k !== 'char:sangin');
    ok(!psBuy('sangin', 'a') && meta.coins === 9999, '잠긴 퇴마사는 못 삼');
    meta.unl = u0;
    // ③ 저장: 저장 코드로 옮겨도 따라가고, 옛 저장과 깨진 값은 0~최댓값
    const s = saveFileRead(saveFileText());
    ok(s && s.ps && s.ps.seonbi.c === 1, '저장 파일에 개별 수련이 듦');
    for (const bad of [undefined, null, 5, 'x', {seonbi: 3}, {seonbi: {a: 'q', b: -4, c: NaN}}]) {
      meta.ps = bad;
      ok(psSum('seonbi') === 0, '깨진 값 ' + JSON.stringify(bad));
    }
    meta.ps = {seonbi: {a: 99, b: 2.7, c: 5}};
    ok(psLv('seonbi', 'a') === 3 && psLv('seonbi', 'b') === 2, '넘친 값은 최댓값으로');
    // ④ 효과
    const start = (cid, a, b, c) => {
        meta.ps = {[cid]: {a, b, c}};
        newGame(cid, [], 0, 'normal', 'normal', 7);
        G.base.crit = 0;
        recompute();
        G.queue.length = 0;
        show(null);
        G.enemies.length = 0;
      },
      foe = (x, y, o) => {
        const e = spawnEnemy('dokkaebi' in EN ? 'dokkaebi' : Object.keys(EN)[0], G.P.x + x, G.P.y + y, {novr: 1});
        Object.assign(e, {hp: 1e6, maxHp: 1e6, elite: false, boss: false, prop: false, inv: 0}, o || {});
        return e;
      },
      // 한 번 때려 줄어든 체력의 평균(±10% 흔들림을 줄이려 여러 번)
      hit = (e, src, n = 400, dmg = 1000) => {
        const h = e.hp;
        HSRC = src;
        for (let i = 0; i < n; i++) {
          e.hp = 1e6;
          hurt(e, dmg, 0, 0, 0);
          hit.sum = (hit.sum || 0) + (1e6 - e.hp);
        }
        HSRC = null;
        const r = hit.sum / n / dmg;
        hit.sum = 0;
        e.hp = h;
        return r;
      };
    const W0 = c => CHARS[c].start;
    // 무기 피해가 늘어나는 넷: 무당 · 장수 · 상인(가까이) · 그리고 다른 무기에는 번지지 않음
    for (const [c, v, x] of [
      ['mudang', PS.mudang.a.v[2], 30],
      ['jangsu', PS.jangsu.a.v[2], 30],
      ['sangin', PS.sangin.a.v[2], 30]
    ]) {
      start(c, 3, 0, 0);
      const e = foe(x, 0);
      near2(hit(e, W0(c)), 1 + v / 100, `${c} 손에 익은 무기`, 0.015);
      near2(hit(e, 'no_such'), 1, `${c} 다른 무기에는 번지지 않음`, 0.015);
    }
    start('sangin', 3, 0, 0);
    near2(hit(foe(120, 0), W0('sangin')), 1, '상인: 먼 요괴에는 그대로', 0.015);
    start('mudang', 1, 0, 0);
    {
      const e = foe(20, 0),
        b = foe(20, 20, {boss: true, maxHp: 1e9, hp: 1e9});
      e.slow = b.slow = 0;
      HSRC = W0('mudang');
      hurt(e, 10);
      hurt(b, 10);
      HSRC = null;
      ok(e.slow >= 0.5 && !(b.slow > 0), `무당: 느려짐 ${e.slow} · 보스 ${b.slow}`);
    }
    start('jangsu', 3, 0, 0);
    {
      const e = foe(20, 0),
        f = foe(40, 0);
      e.kx = f.kx = 0;
      e.heavy = f.heavy = 0;
      HSRC = W0('jangsu');
      hurt(e, 10, 50, G.P.x, G.P.y);
      HSRC = 'no_such';
      hurt(f, 10, 50, G.P.x, G.P.y);
      HSRC = null;
      near2(e.kx / f.kx, 1.6, '장수: 밀어내는 힘 +60%');
    }
    // 선비: 곁의 요괴에게 번지고, 먼 요괴와 번진 피해에서는 다시 번지지 않음
    start('seonbi', 3, 0, 0);
    {
      const e = foe(60, 0),
        o = foe(72, 0),
        far = foe(140, 0);
      buildGrid();
      let a = 0,
        b = 0;
      HSRC = W0('seonbi');
      for (let i = 0; i < 300; i++) {
        e.hp = o.hp = 1e6;
        hurt(e, 1000);
        a += 1e6 - e.hp;
        b += 1e6 - o.hp;
      }
      HSRC = null;
      near2(b / a, PS.seonbi.a.v[2] / 100, '선비: 번지는 먹', 0.03);
      ok(far.hp === 1e6, '선비: 먼 요괴에는 번지지 않음');
    }
    // 의원: 2초 동안 더 입는 피해
    start('uiwon', 3, 0, 0);
    {
      const e = foe(60, 0);
      HSRC = W0('uiwon');
      hurt(e, 1000);
      HSRC = null;
      const d = 1e6 - e.hp;
      for (let i = 0; i < 150; i++) if (e.psBn > 0) psBleed(e, 1 / 60);
      near2((1e6 - e.hp - d) / d, PS.uiwon.a.v[2] / 100, '의원: 깊은 침', 0.12);
      ok(!(e.psBn > 0), '의원: 2초 뒤에는 멎음');
    }
    // 기생: 꿰뚫을 때마다, 다섯까지
    start('gisaeng', 3, 0, 0);
    {
      const p = {dmg: 100, src: W0('gisaeng')},
        q = {dmg: 100, src: 'no_such'};
      for (let i = 0; i < 8; i++) {
        psRoll(p);
        psRoll(q);
      }
      near2(p.dmg, 100 * (1 + (5 * PS.gisaeng.a.v[2]) / 100), '기생: 다섯까지');
      ok(q.dmg === 100, '기생: 다른 무기는 그대로');
    }
    // 백정: 돌아오는 칼만
    start('baekjeong', 3, 0, 0);
    {
      const out = ret => {
        const e = foe(20, 0);
        buildGrid();
        let s = 0;
        for (let i = 0; i < 300; i++) {
          e.hp = 1e6;
          G.projs = [
            {
              kind: 'boomer',
              cleaver: 1,
              src: W0('baekjeong'),
              x: e.x,
              y: e.y,
              vx: 0,
              vy: 0,
              a: 0,
              v0: 0,
              tt: 0,
              ret,
              r: 8,
              dmg: 1000,
              kb: 0,
              pierce: 99,
              life: 3,
              hit: new Set()
            }
          ];
          updProjs(1e-6, G.P);
          s += 1e6 - e.hp;
        }
        e.dead = true;
        return s / 300 / 1000;
      };
      near2(out(true) / out(false), 1 + PS.baekjeong.a.v[2] / 100, '백정: 돌아올 때', 0.03);
    }
    start('baekjeong', 0, 3, 0);
    {
      const e = foe(20, 0),
        n = 6000;
      let c1 = 0,
        c0 = 0;
      const cm = G.P.critDmg;
      for (let i = 0; i < n; i++) {
        e.hp = 2e5;
        hurt(e, 1000);
        if (2e5 - e.hp > 1000 * 1.15) c1++;
        e.hp = 9e5;
        hurt(e, 1000);
        if (9e5 - e.hp > 1000 * 1.15) c0++;
      }
      ok(
        cm >= 1.4 && c0 === 0 && Math.abs(c1 / n - PS.baekjeong.b.v[2] / 100) < 0.02,
        `백정: 결을 보는 눈 ${c1 / n} · 멀쩡한 요괴 ${c0}`
      );
    }
    // 상인: 엘리트 · 보스에게만
    start('sangin', 0, 3, 0);
    near2(hit(foe(20, 0, {elite: true}), 'no_such'), 1 + PS.sangin.b.v[2] / 100, '상인: 값 매기기', 0.015);
    near2(hit(foe(20, 0), 'no_such'), 1, '상인: 졸개는 그대로', 0.015);
    // 선비: 밤샘 공부
    meta.ps = {seonbi: {a: 0, b: 3, c: 0}};
    newGame('seonbi', [], 0, 'normal', 'normal', 7);
    ok(G.queue.filter(q => q === 'lvl').length === 3, '선비: 레벨업 세 번 ' + G.queue.join());
    // 의원: 비상약 — 30% 아래에서 막마다 한 번
    start('uiwon', 0, 3, 0);
    {
      const P = G.P,
        dmgTo = f => {
          P.iframe = 0;
          P.hp = P.maxHp * f + 1;
          damagePlayer(2 + P.armor);
          return P.hp / P.maxHp;
        };
      const a = dmgTo(0.25);
      ok(Math.abs(a - (0.25 + PS.uiwon.b.v[2] / 100)) < 0.03, `의원: 비상약 ${a}`);
      ok(dmgTo(0.25) < 0.27, '의원: 한 막에 한 번만');
      G.stage++;
      ok(dmgTo(0.25) > 0.4, '의원: 다음 막에는 다시');
    }
    // 장수: 배수진
    start('jangsu', 0, 3, 0);
    {
      const P = G.P,
        take = f => {
          P.iframe = 0;
          P.maxHp = 1e5;
          P.hp = P.maxHp * f;
          const h = P.hp;
          damagePlayer(1000 + P.armor);
          return h - P.hp;
        };
      near2(take(0.4) / take(0.9), 1 - PS.jangsu.b.v[2] / 100, '장수: 배수진');
    }
    // 무당: 액막이
    for (const [lv, left] of [
      [1, 2],
      [2, 1],
      [3, 0]
    ]) {
      start('mudang', 0, lv, 0);
      G.ebul = [40, 100, 150].map(x => ({
        x: G.P.x + (x > 120 ? 100 : x),
        y: G.P.y + (x > 120 ? 70 : 0),
        r: 3,
        life: 2
      }));
      kill(foe(30, 0));
      ok(G.ebul.filter(q => q.life > 0).length === 3, '무당: 졸개로는 사라지지 않음');
      kill(foe(30, 0, {elite: true}));
      ok(
        G.ebul.filter(q => q.life > 0).length === left,
        `무당: ${lv}단계에 남은 탄 ${G.ebul.filter(q => q.life > 0).length} (기준 ${left})`
      );
    }
    // 기생: 재청 — 신내림과 궁극 오의 뒤
    start('gisaeng', 0, 3, 0);
    {
      const c0 = G.P.cd;
      castUlt();
      near2(G.P.cd / c0, 0.8, '기생: 재청 −20%');
      for (let i = 0; i < 60 * PS.gisaeng.b.v[2] + 5; i++) updCall(1 / 60);
      near2(G.P.cd, c0, '기생: 끝나면 제자리');
    }
    // ⑤ 비전: 20초에 처음, 그 뒤 60초마다. 레벨 74에 깨치면 24초마다 더 크게
    const cu = castUlt;
    let n = 0;
    castUlt = () => n++;
    start('jangsu', 3, 3, 1);
    for (let i = 0; i < 60 * 81; i++) updCall(1 / 60);
    ok(n === 2, `비전: 81초에 두 번 (${n})`);
    n = 0;
    G.ult = {t: 3};
    for (let i = 0; i < 60 * 28; i++) updCall(1 / 60);
    ok(n === 2, `비전: 깨친 뒤 24초마다 (${n})`);
    start('jangsu', 3, 3, 0);
    n = 0;
    for (let i = 0; i < 60 * 81; i++) updCall(1 / 60);
    ok(n === 0, '비전이 없으면 스스로 쓰지 않음');
    castUlt = cu;
    const count = {
      seonbi: () => G.warns.length,
      mudang: () => G.petQ.length,
      jangsu: () => G.movers.length,
      sangin: () => G.warns.length,
      baekjeong: () => G.warns.length
    };
    for (const [c, small, big2] of [
      ['seonbi', 9, 14],
      ['mudang', 14, 20],
      ['jangsu', 3, 5],
      ['sangin', 16, 32],
      ['baekjeong', 5, 8]
    ])
      for (const learned of [false, true]) {
        start(c, 3, 3, 1);
        for (let i = 0; i < 12; i++) foe(20 + i * 6, 10);
        G.warns.length = G.petQ.length = G.movers.length = 0;
        if (learned) G.ult = {t: 9};
        castUlt();
        ok(
          count[c]() === (learned ? big2 : small),
          `${c} 궁극 오의 ${learned ? '깨친 뒤' : '깨치기 전'} ${count[c]()} (기준 ${learned ? big2 : small})`
        );
      }
    for (const [c, f, small, big2] of [
      ['uiwon', () => G.P.hp / G.P.maxHp - 0.1, 0.35, 0.5],
      ['gisaeng', e => e.frz, 3, 4.5]
    ])
      for (const learned of [false, true]) {
        start(c, 3, 3, 1);
        const e = foe(20, 0);
        G.P.hp = G.P.maxHp * 0.1;
        if (learned) G.ult = {t: 9};
        castUlt();
        near2(f(e), learned ? big2 : small, `${c} 궁극 오의 ${learned}`);
      }
    // ⑥ 합공에 든 시작 무기도 이어진다
    {
      const fu = FUSE.find(q => Object.values(CHARS).some(C => C.start === q.a || C.start === q.b)),
        c = IDS.find(i => CHARS[i].start === fu.a || CHARS[i].start === fu.b);
      start(c, 3, 0, 0);
      for (const id of [fu.a, fu.b]) {
        if (!G.weapons.some(w => w.id === id)) addWeapon(id);
        Object.assign(
          G.weapons.find(w => w.id === id),
          {lv: 5, evo: true}
        );
      }
      doFusion(fu);
      HSRC = G.weapons.find(w => w.kids).id;
      ok(psOwn(false), `합공 「${fu.n}」에 든 시작 무기`);
      HSRC = null;
    }
    // 검토에서 찾은 것: 설화 출정에서도 밤샘 공부가 듣는다
    meta.ps = {seonbi: {a: 0, b: 3, c: 1}};
    meta.tale.frag.woochi = 3;
    taleStart('woochi');
    ok(G.queue.filter(q => q === 'lvl').length === 3 && G.psUlt, '설화 출정: 밤샘 공부 ' + G.queue.join());
    // 표시(×1.5)가 붙은 요괴에게 배수가 두 번 곱해지지 않는다. 합공이면 그 무기의 이름으로 셈한다
    start('uiwon', 3, 0, 0);
    {
      const e = foe(60, 0);
      e.mark = 1e9;
      HSRC = W0('uiwon');
      hurt(e, 1000);
      HSRC = null;
      const d = 1e6 - e.hp;
      for (let i = 0; i < 150; i++) if (e.psBn > 0) psBleed(e, 1 / 60);
      near2((1e6 - e.hp - d) / d, PS.uiwon.a.v[2] / 100, '의원: 표시가 붙은 요괴', 0.12);
      const f = FUSE.find(q => q.a === W0('uiwon') || q.b === W0('uiwon')).id;
      G.rs.dmg = {};
      const o = foe(80, 0);
      HSRC = f;
      hurt(o, 1000);
      HSRC = null;
      for (let i = 0; i < 40; i++) if (o.psBn > 0) psBleed(o, 1 / 60);
      ok(
        !G.rs.dmg[W0('uiwon')] && G.rs.dmg[f] > 1050,
        '의원: 합공의 깊은 침은 합공의 피해로 ' + JSON.stringify(G.rs.dmg)
      );
    }
    // 비전: 제1막은 60% 세기, 보스가 쓰러진 뒤에는 쉼
    {
      const dm = st => {
        start('baekjeong', 3, 3, 1);
        for (let i = 0; i < 6; i++) foe(20 + i * 8, 0);
        G.stage = st;
        G.warns.length = 0;
        castUlt();
        return G.warns[0].dmg / G.P.might;
      };
      near2(dm(0), 36 * 3, '비전: 제1막 60%');
      near2(dm(1), 105 * 3, '비전: 제2막은 본디 세기');
      start('jangsu', 3, 3, 1);
      const cu2 = castUlt;
      let m = 0;
      castUlt = () => m++;
      G.bossDone = true;
      for (let i = 0; i < 60 * 30; i++) updCall(1 / 60);
      ok(m === 0, '비전: 보스가 쓰러진 뒤에는 쉼');
      castUlt = cu2;
      G.bossDone = false;
    }
    // ⑦ 사지 않은 판: 고리가 모두 닫혀 있다. 다른 퇴마사의 수련은 힘을 내지 않는다
    meta.ps = {seonbi: {a: 3, b: 3, c: 1}};
    newGame('jangsu', [], 0, 'normal', 'normal', 7);
    ok(G.ps === null && !G.psUlt, '다른 퇴마사의 수련이 힘을 냄');
    // ⑧ 화면: 탭 둘, 얼굴 일곱, 카드 셋
    meta.ps = {uiwon: {a: 3, b: 3, c: 0}};
    meta.coins = 600;
    const C1 = psCards('uiwon'),
      C2 = psCards('jangsu');
    ok(C1[2].btn.includes('500') && !C1[2].dis && C1[0].dis, '의원: 비전을 살 수 있음');
    ok(C2[2].dis && /마치면/.test(C2[2].btn) && !C2[0].cur && /6%/.test(C2[0].next), '장수: 비전은 닫힘');
    shopTab = 'p';
    psSel = 'uiwon';
    renderShop();
    ok($('#psWho').hidden === false && $('#shopLedeC').hidden === true, '개별 수련 탭');
    shopTab = 'c';
    renderShop();
    ok($('#psWho').hidden === true && $('#shopLedeP').hidden === true, '공통 수련 탭');
    const L0 = LANG;
    for (const t of IDS.flatMap(c => ['a', 'b', 'c'].map(k => psText(c, k, 1))))
      ok(!/[{}]|undefined/.test(t), '글에 빈자리 ' + t);
    LANG = L0;
    meta.ps = {};
  }
  if (fails.length) {
    console.log(`FAIL own_training (${fails.length})\n  ` + fails.slice(0, 40).join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS own_training');
}
