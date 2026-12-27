// v23.12 조력자가 싸움터에 그려지는 모습: 고른 장면 · 보는 쪽 · 발 자리 · 배율 · 겹치는 차례. 그림 자체는 ally_art가 본다
// 설계: docs/superpowers/specs/2026-12-27-helpers-design.md
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
{
  meta.set.story = false;
  const setEnt = v => {
      meta.set.ent = v;
      entOff = false;
      resize();
    },
    start = () => {
      newGame('seonbi', null, 0, 'normal', 'normal', 9);
      G.queue.length = 0;
      show(null);
      G.enemies.length = 0;
    },
    /* f가 drawSpr에 넘긴 것: [그림, x, y, 뒤집힘, 하양, 배율, 진하기] */
    calls = f => {
      const L = [],
        d0 = drawSpr;
      drawSpr = (...a) => {
        L.push(a);
        return d0(...a);
      };
      try {
        f();
      } finally {
        drawSpr = d0;
      }
      return L;
    },
    /* 그림 → 「이름표+장면」 */
    nameOf = s => {
      for (const id in ALLY_ART) for (let f = 0; f < ALLY_ART[id].n; f++) if (ALLY_PICS[id + f] === s) return id + f;
      return '?';
    },
    foe = (x, y) => {
      spawnEnemy('gwihwa', x, y);
      const e = G.enemies[G.enemies.length - 1];
      e.hp = e.maxHp = 1e9;
      e.spd = 0;
      return e;
    };

  /* ---------- 산짐승 동무 ---------- */
  const LV = [
    [1, 1],
    [3, 1],
    [4, 2],
    [5, 2],
    [6, 3],
    [7, 3],
    [8, 4],
    [10, 4]
  ];
  for (const type of ['tiger', 'bear', 'falcon']) {
    start();
    pickPet(type);
    const pt = G.pet,
      at = [];
    for (const [lv, n] of LV) {
      Object.assign(pt, {lv, x: 100, y: 50, ph: 0, vx: 9, pose: 0, go: false, white: 0});
      const L = calls(drawPet);
      ok(
        L.length === 1 && nameOf(L[0][0]) === type + n + '0',
        `${type} 레벨 ${lv}: ${L.map(a => nameOf(a[0]))} (${type + n}0)`
      );
      if (L.length) at.push(L[0][1] + ',' + L[0][2]);
    }
    ok(new Set(at).size === 1, `${type} 레벨이 달라도 발 자리가 같음 (${[...new Set(at)]})`);
    // 보는 쪽: 새 그림은 오른쪽을 본다
    pt.vx = 5;
    ok(!calls(drawPet)[0][3], type + ' 오른쪽으로 갈 때 뒤집지 않음');
    pt.vx = -5;
    ok(calls(drawPet)[0][3] === true, type + ' 왼쪽으로 갈 때 뒤집음');
    // 덮치면 덮치는 쪽을 보고, 0.35초 동안 덤비는 자세
    pt.lv = 4;
    pt.x = 100;
    pt.vx = 5;
    petJump(pt, 60, 50);
    let c = calls(drawPet)[0];
    ok(c[3] === true && nameOf(c[0]) === type + '22', `${type} 왼쪽의 요괴를 덮침 (${nameOf(c[0])} ${c[3]})`);
    petJump(pt, 60, 40);
    ok(calls(drawPet)[0][3] === true, type + ' 제자리에서 덮치면 보던 쪽 그대로');
    petJump(pt, 90, 40);
    ok(!calls(drawPet)[0][3], type + ' 오른쪽의 요괴를 덮침');
    pt.cdA = pt.cdH = pt.cdU = 1e9;
    let on = 0;
    const F = new Set();
    G.P.x = pt.x + 60;
    for (let i = 0; i < 60; i++) {
      petUpd(1 / 60);
      const k = nameOf(calls(drawPet)[0][0]);
      if (k === type + '22') on++;
      else F.add(k);
    }
    ok(on >= 19 && on <= 23, `${type} 덤비는 자세 ${on}장면(0.35초 = 21)`);
    ok(F.has(type + '20') && F.has(type + '21') && F.size === 2, `${type} 따라가며 두 장면을 번갈아 (${[...F]})`);
    // 멈춰 서면 짐승은 가만히, 매는 늘 날갯짓
    F.clear();
    let turn = 0,
      was = null;
    for (let i = 0; i < 300; i++) petUpd(1 / 60);
    for (let i = 0; i < 90; i++) {
      petUpd(1 / 60);
      const q = calls(drawPet)[0];
      F.add(nameOf(q[0]));
      if (was !== null && was !== q[3]) turn++;
      was = q[3];
    }
    ok(
      type === 'falcon' ? F.size === 2 : F.size === 1 && F.has(type + '20'),
      `${type} 퇴마사가 서 있을 때 (${[...F]})`
    );
    ok(type === 'falcon' ? turn <= 2 : !turn, `${type} 서 있을 때 좌우로 떨지 않음 (${turn}번)`);
    // 홀딩 기술 · 궁극기의 자세
    for (const [k, lv, min] of [
      ['h', 4, 0.3],
      ['u', 8, 0.9]
    ]) {
      G.enemies.length = 0;
      for (let i = 0; i < 6; i++) foe(pt.x + 12 + i * 3, pt.y + 4);
      Object.assign(pt, {lv, pose: 0});
      G.petQ.length = 0;
      buildGrid();
      ok(PETSK[type][k](pt), `${type} ${k} 쓰임`);
      let t = 0;
      for (let i = 0; i < 90; i++) {
        petUpd(1 / 60);
        if (nameOf(calls(drawPet)[0][0]).endsWith('2')) t += 1 / 60;
      }
      ok(t >= min, `${type} ${k === 'h' ? '홀딩 기술' : '궁극기'} 자세 ${t.toFixed(2)}초 (${min} 넘게)`);
    }
    // 크기 설정 「2배」에서도 1.5배까지
    for (const [v, k] of [
      [1, 1],
      [2, 1.5]
    ]) {
      setEnt(v);
      ok(calls(drawPet)[0][5] === k, `${type} 크기 설정 ${v}: 배율 ${calls(drawPet)[0][5]}`);
    }
    setEnt(1);
  }
  /* 백호 현신: 하얀 그림과 제 그림이 번갈아. 「화면 번쩍임」을 끄면 하얘지지 않는다 */
  {
    start();
    pickPet('tiger');
    const keep = meta.set.flash;
    for (const on of [true, false]) {
      meta.set.flash = on;
      Object.assign(G.pet, {lv: 8, white: 1.5, pose: 0, cdA: 1e9, cdH: 1e9, cdU: 1e9});
      let w = 0,
        t = 0,
        was = null;
      for (let i = 0; i < 72; i++) {
        petUpd(1 / 60);
        const fl = !!calls(drawPet)[0][4];
        if (fl) w++;
        if (was !== null && was !== fl) t++;
        was = fl;
      }
      ok(on ? w > 20 && w < 52 && t >= 6 && t <= 14 : !w, `백호 현신(번쩍임 ${on}): 하얀 장면 ${w}/72, 바뀜 ${t}`);
    }
    meta.set.flash = keep;
  }

  /* ---------- 기술로 부르는 사람들 ---------- */
  const MEN = ['yeokjol', 'navy', 'uibyeong', 'porter', 'peddler'],
    men = (look, n, sp = 125) => {
      const w = {id: 'zz' + look, lv: 1};
      G.weapons.push(w);
      summon(w, n, 1, look, sp);
      return G.spirits.filter(q => q.own === w.id);
    },
    step = n => {
      for (let i = 0; i < n; i++) {
        G.time += 1 / 60;
        updSpirits(1 / 60);
      }
    },
    drawMen = () => calls(() => drawSpirits());
  for (const look of MEN) {
    start();
    const [s] = men(look, 1);
    // 걷는 동안: 두 장면을 번갈아, 발 자리는 늘 y + 4, 위아래로 흔들리지 않는다
    const F = new Set(),
      off = new Set();
    G.P.x += 400;
    for (let i = 0; i < 60; i++) {
      step(1);
      const [c] = drawMen();
      F.add(nameOf(c[0]));
      off.add(Math.round((c[2] - s.y) * 100) / 100);
    }
    ok(F.size === 2 && F.has(look + '0') && F.has(look + '1'), `${look} 걷는 두 장면 (${[...F]})`);
    ok(off.size === 1 && off.has(4), `${look} 발 자리 ${[...off]}`);
    ok(!drawMen()[0][3], look + ' 오른쪽으로 갈 때 뒤집지 않음');
    G.P.x -= 900;
    step(5);
    ok(drawMen()[0][3] === true, look + ' 왼쪽으로 갈 때 뒤집음');
    // 요괴를 치면 0.2초 동안 치는 장면
    start();
    const [q] = men(look, 1),
      e = foe(G.P.x + 40, G.P.y);
    buildGrid();
    let hit = 0,
      n = 0;
    for (let i = 0; i < 240; i++) {
      step(1);
      const k = nameOf(drawMen()[0][0]);
      if (q.hitT !== undefined) {
        n++;
        if (k === look + '2') hit++;
      } else ok(k !== look + '2', look + ' 치기 전에 치는 장면');
    }
    ok(n > 100 && hit / n > 0.45 && hit / n < 0.75, `${look} 치는 장면의 몫 ${hit}/${n} (0.35초마다 0.2초)`);
    ok(e.hp < e.maxHp, look + ' 요괴가 맞음');
  }
  /* 여덟이 한 요괴에게 몰려도 저마다 보인다: 양옆으로 벌려 서서 요괴를 보고, 떨지 않는다. 맞는 자리는 그대로 */
  for (const kind of ['gwihwa', 'dokchief']) {
    start();
    const L = men('porter', 8);
    let e;
    if (kind === 'dokchief') {
      spawnBoss(kind, false);
      e = G.boss;
      Object.assign(e, {x: G.P.x + 50, y: G.P.y, hp: 1e9, maxHp: 1e9, inv: false});
    } else e = foe(G.P.x + 50, G.P.y);
    buildGrid();
    step(150);
    ok(
      L.every(s => Math.hypot(s.x - e.x, s.y - e.y) < 1),
      kind + ' 규칙의 자리는 예전처럼 요괴 위'
    );
    const at = drawMen().map(c => ({x: c[1] - e.x, y: c[2] - e.y, l: !!c[3]})),
      left = at.filter(a => a.x < 0),
      xs = at.map(a => a.x).sort((a, c) => a - c);
    ok(at.length === 8 && left.length === 4, `${kind} 양옆으로 넷씩 (${left.length})`);
    ok(
      xs.every((x, i) => !i || x - xs[i - 1] > 4),
      `${kind} 겹쳐 서지 않음 (${xs.map(x => Math.round(x))})`
    );
    ok(
      at.every(a => a.l === a.x > 0),
      kind + ' 모두 요괴를 봄'
    );
    ok(Math.max(...xs) < ESPR[kind].w / 2 + 40, `${kind} 너무 멀지 않음 (${Math.round(Math.max(...xs))})`);
    // 맞아 밀리는 요괴를 따라가도 좌우로 떨지 않는다
    let turn = 0;
    const was = new Map();
    for (let i = 0; i < 120; i++) {
      e.x += i % 2 ? 1.5 : -1.5;
      step(1);
      drawSpirits();
      for (const s of L) {
        if (was.has(s) && was.get(s) !== s.fl) turn++;
        was.set(s, s.fl);
      }
    }
    ok(!turn, `${kind} 제자리에서 돌아섬 ${turn}번`);
  }
  /* 아래에 선 사람이 앞: 나중에 그린다. 넋 · 칼 · 벌레 · 연은 예전 그대로 */
  {
    start();
    const L = men('navy', 6);
    L.forEach((s, i) => Object.assign(s, {x: G.P.x + i, y: G.P.y + [5, -9, 3, 12, -2, 0][i]}));
    const ys = drawMen().map(c => c[2]);
    ok(
      ys.every((y, i) => !i || y >= ys[i - 1]),
      '아래 사람이 나중에 (' + ys.map(y => Math.round(y - G.P.y)) + ')'
    );
    const old = ['kite', 'sword', 'bug', 'soul', undefined];
    for (const look of old) {
      G.spirits.length = 0;
      G.spirits.push({own: 'temp', look, x: G.P.x, y: G.P.y, ph: 0.3, id: 0.5, fx: 1});
      let n = 0;
      const r0 = b.fillRect;
      b.fillRect = (...a) => (n++, r0.apply(b, a));
      const c = drawMen();
      b.fillRect = r0;
      ok(!c.length && n > 2, `${look}: 예전 그림 (${n})`);
    }
  }
  for (const [v, k] of [
    [1, 1],
    [2, 1.5]
  ]) {
    setEnt(v);
    start();
    men('uibyeong', 1);
    ok(drawMen()[0][5] === k, `부르는 사람 크기 설정 ${v}: 배율 ${drawMen()[0][5]}`);
  }
  setEnt(1);
  /* 장돌림 수레: 새 보부상이 끈다. 왼쪽으로 가면 뒤집히고, 바퀴가 돈다 */
  {
    start();
    const F = new Set();
    for (const dir of [1, -1])
      for (let i = 0; i < 20; i++) {
        G.time += 0.05;
        const c = calls(() => drawShip({kind: 'cart', x: 100, y: 50, dir, r: 16}));
        ok(c.length === 1 && !!c[0][3] === dir < 0, `수레 방향 ${dir}: 뒤집힘 ${c[0] && c[0][3]}`);
        if (c.length) F.add(nameOf(c[0][0]));
      }
    ok(F.size === 2 && F.has('cart0') && F.has('cart1'), '수레의 바퀴 두 장면 (' + [...F] + ')');
  }
}
if (fails.length) {
  console.log('FAIL ally_draw (' + fails.length + ')\n  ' + [...new Set(fails)].slice(0, 40).join('\n  '));
  process.exitCode = 1;
} else console.log('PASS ally_draw');
