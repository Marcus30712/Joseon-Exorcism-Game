// v23.4 피의 움직임: 튀고, 번지고, 마른 자국이 땅에 새겨져 막이 끝날 때까지 남는다. 물건·옷·발자국·흘리며 걷기·숯. 보이기만 한다
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)),
    lum = c => {
      const [r, g, u] = rgb(c);
      return 0.2126 * r + 0.7152 * g + 0.0722 * u;
    },
    far = (c, d) => {
      const A = rgb(c),
        B = rgb(d);
      return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]);
    };
  const start = (st = 2, cid = 'seonbi') => {
    G = null;
    newGame(cid, null, 0, 'normal');
    G.queue.length = 0;
    show(null);
    G.stage = st;
    G.enemies.length = 0;
    LOW = false;
    meta.set.gore = 'on';
    meta.set.vfx = 'on';
    VFXS.chunks.clear();
    VFXS.chunkSi = vfxSi();
    CUR_SRC = null;
    HSRC = null;
  };
  const put = (k, dx, dy, o = {}) => Object.assign(spawnEnemy(k, G.P.x + dx, G.P.y + dy, {novr: 1}), {elite: false}, o);
  const WOLF = 'sikingyeon'; // 승냥이: 붉은 피
  const stains = (kind = 'big') => [...G.blood.values()].reduce((n, L) => n + L[kind].length, 0);
  if (typeof blKill !== 'function' || typeof blTick !== 'function') fails.push('피를 다루는 blKill·blTick이 없음');
  else {
    // 1. 쓰러지면 갓 튄 피 하나: 퇴마사의 반대쪽으로
    start();
    for (const [dx, dy, want] of [
      [60, 0, 0],
      [0, 60, 4],
      [-60, 0, 8],
      [0, -60, 12]
    ]) {
      G.fresh.length = 0;
      kill(put(WOLF, dx, dy));
      const q = G.fresh[0],
        d = q && Math.min((q.dirs[0] - want + 16) % 16, (want - q.dirs[0] + 16) % 16);
      ok(
        G.fresh.length === 1 && q.dirs.length === 1 && d <= 1,
        `(${dx},${dy})에서 쓰러지면 반대쪽(${want})으로: ${q && q.dirs}`
      );
    }
    // 「진하게」는 뒤로도, 강한 요괴는 다섯 쪽으로
    meta.set.gore = 'max';
    G.fresh.length = 0;
    kill(put(WOLF, 60, 0));
    kill(put('heukho', 60, 60, {elite: true}));
    ok(
      G.fresh.map(q => q.dirs.length).join() === '2,5',
      '「진하게」에서 튀는 쪽의 수: ' + G.fresh.map(q => q.dirs.length)
    );
    meta.set.gore = 'on';
    // 2. 번지고 나면(0.35초) 마른 자국을 땅에 새겨 두고, 그 위의 젖은 피는 3초에 걸쳐 옅어진다
    start();
    kill(put(WOLF, 60, 0));
    const dI = b.drawImage;
    let rec = [],
      als = [];
    const spy = f => {
      rec = [];
      als = [];
      b.globalAlpha = 1;
      b.drawImage = (...a) => (rec.push(a[0]), als.push(b.globalAlpha));
      f();
      b.drawImage = dI;
      return rec;
    };
    G.time += 0.2;
    blTick();
    ok(G.fresh.length === 1 && stains() === 0, '번지는 동안에는 땅에 새기지 않음');
    G.time += 0.3;
    spy(() => blDraw(0, 0)); // 그림을 처음 만드는 것은 세지 않는다
    ok(
      spy(() => blDraw(0, 0)).length === 2 && als.every(a => a === 1),
      '젖은 피는 웅덩이와 부채꼴 둘을 그림: ' + rec.length
    );
    blTick();
    const set = stains();
    ok(G.fresh.length === 1 && set >= 2, '번지고 나면 마른 자국을 새기고, 젖은 피는 그 위에 남음: ' + set);
    const fade = [0.8, 0.7, 0.7].map(dt => {
      G.time += dt;
      blTick();
      spy(() => blDraw(0, 0));
      return als[0];
    });
    ok(
      fade[0] < 1 && fade[1] < fade[0] && fade[2] < fade[1] && fade[2] < 0.25,
      '젖은 피가 점점 옅어짐: ' + fade.map(a => a && a.toFixed(2))
    );
    G.time += 0.4;
    blTick();
    ok(G.fresh.length === 0 && stains() === set, `3초 뒤 목록에서 빠지고 자국은 그대로(${set} → ${stains()})`);
    // 깜빡임이 없다: 쓰러진 뒤 어느 장면이든 땅에 이미 자국이 있거나 젖은 피가 그려진다(땅을 먼저 그리고 drawFallen을 부른다)
    start();
    kill(put(WOLF, 60, 0));
    let blank = 0;
    for (let i = 0; i < 260; i++) {
      G.time += 1 / 60;
      const ground = stains();
      spy(() => drawFallen(R(G.P.x - W / 2), R(G.P.y - H / 2)));
      if (!ground && !rec.some(im => [...BL_IMG.values()].includes(im))) blank++;
    }
    ok(blank === 0, '피가 보이지 않는 장면 ' + blank);
    G.time += 500;
    blTick();
    drawFallen(0, 0);
    ok(G.fallen.length === 0 && stains() >= 2, '시체가 사라져도 자국은 남음');
    // 3. 멀리 갔다 와서 조각을 다시 구워도 같은 자국이 나온다
    const [key, L] = [...G.blood.entries()].find(([, v]) => v.big.length),
      [si, ix, iy] = key.split(':').map(Number);
    VFXS.chunks.clear();
    const again = spy(() => vfxChunk(si, ix, iy)).filter(im => L.big.some(s => s.im === im)).length;
    ok(again === L.big.length, `다시 구운 조각의 자국 ${again} / ${L.big.length}`);
    meta.set.gore = 'off';
    VFXS.chunks.clear();
    ok(
      spy(() => vfxChunk(si, ix, iy)).filter(im => L.big.some(s => s.im === im)).length === 0,
      '끄면 자국을 굽지 않음'
    );
    meta.set.gore = 'on';
    // 4. 한도: 조각 하나에 보통 요괴 서른 마리의 피까지 남는다. 넘치면 새기지 않고 옅어지며 사라진다. 강한 요괴의 피는 늘 남는다. 젖은 피는 16곳
    start();
    const cx = (Math.floor(G.P.x / VFX_CH) + 3) * VFX_CH + 64,
      cy = Math.floor(G.P.y / VFX_CH) * VFX_CH + 64,
      drop = (k, i = 0, o = {}) => {
        const e = put(k, 0, 0, o);
        e.x = cx + (i % 9) - 4;
        e.y = cy + (i % 7) - 3;
        kill(e);
      },
      here = () => G.blood.get(vfxSi() + ':' + Math.floor(cx / VFX_CH) + ':' + Math.floor(cy / VFX_CH));
    for (let i = 0; i < 80; i++) {
      drop(WOLF, i);
      ok(G.fresh.length <= 16, '젖은 피 한도: ' + G.fresh.length);
    }
    ok(G.due.length > 6, '넘친 것은 차례를 기다림: ' + G.due.length);
    const wait = G.due.length;
    blTick();
    ok(wait - G.due.length === 6, '한 장면에 여섯까지 새김: ' + (wait - G.due.length));
    G.time += 10;
    for (let i = 0; i < 12; i++) blTick();
    ok(
      G.due.length === 0 && here() && here().n === 30 && here().big.length === 60,
      `조각 하나에 남은 피 ${here() && here().n}마리 · 자국 ${here() && here().big.length}`
    );
    drop(WOLF);
    const last = G.fresh[G.fresh.length - 1],
      look = () => blDraw(R(cx - W / 2), R(cy - H / 2));
    G.time += 2.6;
    blTick();
    spy(look);
    ok(
      last && G.fresh.includes(last) && here().big.length === 60 && als.length > 0 && als.every(a => a < 0.3),
      '가득 찬 자리의 피는 새기지 않고 옅어짐: ' + als.map(a => a.toFixed(2))
    );
    G.time += 1;
    blTick();
    drop('heukho', 0, {elite: true});
    G.time += 1;
    blTick();
    ok(here().big.length >= 62, '강한 요괴의 피는 가득 찬 자리에도 남음: ' + here().big.length);
    // 한꺼번에 쓰러져 한도가 차면 먼저 것부터 옅다(뚝 사라지지 않게)
    start();
    for (let i = 0; i < 16; i++) kill(put(WOLF, 40 + i * 9, (i % 5) * 14 - 28));
    G.time += 0.5;
    spy(() => blDraw(R(G.P.x - W / 2), R(G.P.y - H / 2)));
    ok(als[0] <= 0.34 && als[als.length - 1] === 1, `먼저 튄 피의 진하기 ${als[0]}, 마지막 ${als[als.length - 1]}`);
    // 막 보스의 피는 함께 스러진 무리에 밀려나지도, 묻혀 옅어지지도 않는다(검토에서 4분의 1로 옅게 그리던 것)
    start(2);
    for (let i = 0; i < 60; i++) put(WOLF, Math.cos(i * 2.4) * (30 + i), Math.sin(i * 2.4) * (30 + i));
    spawnBoss('gangcheol', false);
    Object.assign(G.boss, {x: G.P.x + 60, y: G.P.y});
    kill(G.boss);
    const B = G.fresh.find(q => q.size === 3);
    ok(B && G.fresh.length === 16, '무리와 함께 쓰러져도 보스의 젖은 피가 남음: ' + G.fresh.length);
    for (const [t, want] of [
      [0.2, 1],
      [0.6, 1],
      [0.85, 1],
      [2.9, 0.1]
    ]) {
      G.time = B.t + t;
      const pool = blPool(3, B.sd & 3, t < 0.12 ? 0 : t < 0.35 ? 1 : t < 0.9 ? 2 : 3, B.bl);
      let a = null;
      b.drawImage = im => im === pool && (a = b.globalAlpha);
      blDraw(R(G.P.x - W / 2), R(G.P.y - H / 2));
      b.drawImage = dI;
      ok(want === 1 ? a === 1 : a !== null && a <= want, `${t}초: 보스의 젖은 웅덩이 진하기 ${a} (바람 ${want})`);
    }
    // 5. 피가 없는 것: 귀신·불·달걀귀·아이·신. 절약 모드·끔·분위기 효과 끔
    start();
    for (const k of [
      'changgwi',
      'gwihwa',
      'songaksi',
      'dalgyal',
      'taejagwi',
      'gomsaekki',
      'yeommae',
      'chokeum',
      'go'
    ]) {
      G.fresh.length = 0;
      kill(put(k, 60, 0));
      ok(G.fresh.length === 0, `${EN[k].n}: 피가 없어야 함`);
    }
    G.fresh.length = 0;
    kill(put('dokkaebi', 60, 0));
    ok(G.fresh.length === 1, '도깨비는 물건을 남기고 피도 튐');
    for (const [n, on, off] of [
      ['절약 모드', () => (LOW = true), () => (LOW = false)],
      ['끔', () => (meta.set.gore = 'off'), () => (meta.set.gore = 'on')],
      ['분위기 효과 끔', () => (meta.set.vfx = 'off'), () => (meta.set.vfx = 'on')]
    ]) {
      G.fresh.length = 0;
      on();
      kill(put(WOLF, 60, 0));
      const n0 = G.fresh.length;
      off();
      ok(n0 === 0, n + '이면 튀지 않음');
    }
    // 6. 피가 아닌 것도 제 색으로. 어느 색이든 경고의 붉은색과 멀고, 마른 색은 어둡다
    const seen = new Set();
    for (const id in EN) {
      const c = blOf({kind: id, spr: id});
      if (c) seen.add(c);
    }
    ok(seen.has(TRB) && seen.has(TRB_GOO) && seen.has(TRB_INK) && seen.has(TRB_SEA), '피 색의 가짓수 ' + seen.size);
    for (const bl of seen) {
      const h = blHue(bl);
      ok(h, '색 표에 없는 피 ' + bl);
      if (!h) continue;
      for (const k of ['f', 'w', 'm', 'd', 'o'])
        ok(
          /^#[0-9a-f]{6}$/i.test(h[k]) && far(h[k], '#ff3a2a') >= 110,
          `피 색 ${bl}.${k} ${h[k]} 경고색과의 거리 ${far(h[k], '#ff3a2a').toFixed(0)}`
        );
      ok(lum(h.d) <= 40 && lum(h.o) <= 40, `마른 피 ${bl}가 밝음`);
      ok(lum(h.f) > lum(h.m) && lum(h.m) > lum(h.d), `${bl}: 마를수록 어두워져야 함`);
    }
    // 7. 나무와 바위: 튄 쪽의 가까운 것만, 셋까지
    start();
    let spot = null;
    for (let ty = 3; ty < 60 && !spot; ty++)
      for (let tx = 3; tx < 60 && !spot; tx++) {
        const o = obstAt(tx, ty);
        if (!o) continue;
        let lone = true;
        for (let j = -2; j <= 2; j++)
          for (let i = -2; i <= 2; i++) if ((i || j) && obstAt(tx + i, ty + j)) lone = false;
        if (lone) spot = {o, k: tx + ':' + ty};
      }
    const {o, k} = spot;
    const at = (dx, px, kind = WOLF) => {
      G.P.x = o.x + px;
      G.P.y = o.y;
      const e = put(kind, 0, 0);
      e.x = o.x + dx;
      e.y = o.y;
      kill(e);
    };
    at(-20, 60);
    ok(!G.splat[k], '튄 쪽의 반대편 물건에는 묻지 않음');
    at(-90, -150);
    ok(!G.splat[k], '멀면 묻지 않음');
    at(-20, -80);
    ok(
      G.splat[k] && G.splat[k].n === 1 && G.splat[k].bl === TRB,
      '튄 쪽의 가까운 물건에 묻음: ' + JSON.stringify(G.splat[k])
    );
    for (let i = 0; i < 6; i++) at(-20, -80);
    ok(G.splat[k].n === 3, '세 단계까지: ' + G.splat[k].n);
    ok(blSplat(k) === G.splat[k], '그릴 때 읽는 값');
    LOW = true;
    ok(blSplat(k) === null, '절약 모드에서는 물건에 그리지 않음');
    LOW = false;
    delete G.splat[k];
    at(-20, -80, 'hwangchung');
    ok(G.splat[k] && G.splat[k].bl === TRB_GOO, '벌레의 진물은 제 색으로: ' + JSON.stringify(G.splat[k]));
    // 물건의 종류마다 몸통 안에만 묻는다: 점마다 색은 그 피의 색
    {
      const fR = b.fillRect;
      for (const ob of new Set(STAGES.map(s => s.ob))) {
        const dots = [];
        b.fillRect = (x, y, w, h) => dots.push([x, y, w, h, b.fillStyle]);
        blObDots(ob, 100, 100, 9, 3, 5, TRB_GOO);
        b.fillRect = fR;
        const goo = Object.values(blHue(TRB_GOO));
        ok(
          dots.length >= 12 &&
            dots.every(d => goo.includes(d[4]) && d[0] >= 88 && d[0] <= 112 && d[1] >= 70 && d[1] <= 101),
          `${ob}에 묻은 점 ${dots.length}개: ` +
            JSON.stringify(dots.find(d => !goo.includes(d[4]) || d[0] < 88 || d[0] > 112 || d[1] < 70 || d[1] > 101))
        );
      }
    }
    // 8. 퇴마사의 옷: 가까이서 쓰러뜨릴수록. 6·25·70마리. 막이 바뀌면 깨끗하다
    start();
    const spr = heroFrames(playerLook()).stand,
      lv = () => {
        const s = blHero(spr);
        return s === spr ? 0 : s.soak;
      };
    const near = n => {
      for (let i = 0; i < n; i++) kill(put(WOLF, 30, 0));
    };
    for (let i = 0; i < 40; i++) kill(put(WOLF, 120, 0));
    ok(lv() === 0, '먼 데서 쓰러뜨리면 묻지 않음');
    for (let i = 0; i < 40; i++) kill(put('hwangchung', 30, 0));
    ok(lv() === 0, '벌레의 진물은 옷에 묻지 않음');
    near(5);
    ok(lv() === 0, '다섯까지는 깨끗함');
    near(1);
    ok(lv() === 1, '여섯부터 한 단계: ' + lv());
    near(19);
    ok(lv() === 2, '스물다섯부터 두 단계: ' + lv());
    near(45);
    ok(
      lv() === 3 && blHero(spr) === blHero(spr) && blHero(spr).w === spr.w && blHero(spr).hgt === spr.hgt,
      '일흔부터 세 단계, 크기는 그대로: ' + lv()
    );
    const fine = blHero(spr);
    meta.set.refine = 'off';
    ok(blHero(spr) !== fine && blHero(spr).pad === spr.pad, '「그림 다듬기」를 끄면 피 묻은 옷도 다듬지 않은 그림');
    meta.set.refine = 'on';
    nextStage();
    G.queue.length = 0;
    show(null);
    ok(
      lv() === 0 && G.fresh.length === 0 && G.blood.size === 0 && Object.keys(G.splat).length === 0,
      '다음 막에서 옷·자국·물건이 깨끗함'
    );
    // 9. 발자국: 젖은 웅덩이를 밟은 뒤 열두 걸음
    start();
    kill(put(WOLF, 60, 0));
    const wx = G.P.x + 60,
      wy = G.P.y;
    G.time += 0.5;
    for (let i = 0; i < 6; i++) {
      G.P.x -= 8;
      blTick();
    }
    ok(stains('small') === 0, '밟기 전에는 발자국이 없음');
    G.P.x = wx;
    G.P.y = wy;
    blTick();
    const uniq = () => new Set([...G.blood.values()].flatMap(L => L.small.map(s => s.x + ',' + s.y))).size;
    for (let i = 0; i < 30; i++) {
      G.P.x += 8;
      blTick();
    }
    ok(uniq() === 12, '열두 걸음: ' + uniq());
    ok(uniq() === 12 && G.wet === 0, '열두 걸음 뒤에는 마름');
    G.wet = 5;
    G.P.x += 400;
    blTick();
    ok(uniq() === 12 && G.wet === 5, '순간 이동은 걸음이 아님: ' + uniq());
    // 조각 하나의 작은 자국은 일흔까지
    start();
    for (let i = 0; i < 300; i++) {
      G.wet = 5;
      G.P.x += i % 2 ? 9 : -9;
      blTick();
    }
    ok(
      Math.max(...[...G.blood.values()].map(L => L.small.length)) === 70,
      '조각 하나의 발자국: ' + [...G.blood.values()].map(L => L.small.length)
    );
    // 10. 흘리며 걷기: 체력이 절반 아래인 엘리트와 보스만
    start();
    const el = put('heukho', 80, 40, {elite: true}),
      gh = put('gaekgwi', 80, -40, {elite: true}),
      mob = put(WOLF, 80, 0);
    const stroll = () => {
      for (let i = 0; i < 12; i++) {
        for (const e of [el, gh, mob]) e.x += 5;
        blTick();
      }
      return uniq();
    };
    ok(stroll() === 0, '멀쩡하면 흘리지 않음');
    el.hp = el.maxHp * 0.6;
    ok(stroll() === 0, '절반 넘게 남았으면 흘리지 않음');
    for (const e of [gh, mob]) e.hp = e.maxHp * 0.3;
    ok(stroll() === 0, '귀신과 보통 요괴는 흘리지 않음: ' + uniq());
    el.hp = el.maxHp * 0.4;
    ok(stroll() >= 4, '다친 엘리트는 지나간 자리에 흘림: ' + uniq());
    // 11. 숯: 불과 번개로 쓰러지면 피 대신 그을음. 무당의 궁극 오의와 주작·청룡 신내림도
    start();
    CUR_SRC = 'singijeon';
    kill(put(WOLF, 60, 0));
    CUR_SRC = 'meok';
    kill(put(WOLF, 60, 40));
    HSRC = 'byeorak'; // 남은 화상처럼 따로 적힌 출처가 먼저
    kill(put(WOLF, 60, 80));
    CUR_SRC = HSRC = null;
    const burnt = () => G.fallen.map(q => !!q.e.burn).join();
    ok(burnt() === 'true,false,true', '숯이 되는 것: ' + burnt());
    ok(G.fresh.length === 1, '숯은 피가 튀지 않음: ' + G.fresh.length);
    ok(lvImg(G.fallen[0]) !== lvImg(G.fallen[1]), '숯이 된 몸은 다른 그림');
    for (const id of TR_BURN) ok(WD[id] || FUSE.some(f => f.id === id), '숯 표에 없는 무기: ' + id);
    for (const [cid, want] of [
      ['mudang', true],
      ['seonbi', false]
    ]) {
      start(2, cid);
      CUR_SRC = 'ult';
      kill(put(WOLF, 60, 0));
      CUR_SRC = null;
      ok(!!G.fallen[0].e.burn === want, `${CHARS[cid].name}의 궁극 오의 → 숯 ${!!G.fallen[0].e.burn}`);
    }
    for (const [god, want] of [
      ['jujak', true],
      ['cheongryong', true],
      ['yong', false],
      [null, false]
    ]) {
      start();
      G.bless = god ? {[god]: 3} : {};
      G.blessOrder = god ? [god] : [];
      CUR_SRC = 'call';
      kill(put(WOLF, 60, 0));
      CUR_SRC = null;
      ok(!!G.fallen[0].e.burn === want, `${god || '일갈'} 신내림 → 숯 ${!!G.fallen[0].e.burn}`);
    }
    start();
    CUR_SRC = 'singijeon';
    kill(put('changgwi', 60, 0));
    CUR_SRC = null;
    ok(!G.fallen[0].e.burn && G.due.length === 0, '피가 없는 귀신은 숯도 없음');
    // 막 보스를 벼락으로 쓰러뜨려도 함께 스러진 무리는 숯이 아니다
    start(3);
    put(WOLF, 80, 0);
    spawnBoss('imugi', false);
    CUR_SRC = 'byeorak';
    kill(G.boss);
    CUR_SRC = null;
    ok(
      G.fallen.length === 2 && G.fallen.every(q => !!q.e.burn === q.e.boss),
      '함께 스러진 무리의 숯: ' + G.fallen.map(q => q.e.kind + ' ' + !!q.e.burn)
    );
    // 벼락은 누가 내리쳤든 숯(전우치·우사·담금질 「뇌전」·용호상박이 모두 bolt를 쓴다). 그 뒤의 보통 공격은 피
    start();
    CUR_SRC = 'meok';
    let e1 = put(WOLF, 60, 0);
    buildGrid();
    bolt(e1.x, e1.y, 20, 1e9);
    kill(put(WOLF, 60, 60));
    CUR_SRC = null;
    ok(e1.dead && burnt() === 'true,false', '벼락에 쓰러지면 숯, 그 뒤는 피: ' + burnt());
    // 전우치가 내리치는 벼락
    start();
    e1 = put(WOLF, 50, 0);
    e1.hp = 1;
    buildGrid();
    summonJW('50');
    for (let i = 0; i < 60 * 8 && !e1.dead; i++) updJW(1 / 60);
    ok(e1.dead && G.fallen.length === 1 && G.fallen[0].e.burn, '전우치의 벼락: ' + burnt());
    // 화상으로 쓰러지면 숯, 독으로 쓰러지면 피
    for (const fire of [true, false]) {
      start();
      e1 = put(WOLF, 60, 0);
      e1.hp = e1.maxHp = 50;
      G.P.burnCh = fire ? 1 : 0;
      G.P.frzCh = G.P.crit = 0;
      CUR_SRC = 'meok';
      hurt(e1, 1, 0, 0, 0);
      CUR_SRC = null;
      if (!fire) Object.assign(e1, {dot: 40, dotT: 9, dotSrc: 'yaktang'});
      e1.dot = 400;
      for (let i = 0; i < 240 && !e1.dead; i++) updEnemies(1 / 60, G.P);
      ok(
        e1.dead && !!(G.fallen[0] && G.fallen[0].e.burn) === fire,
        `${fire ? '화상' : '독'}으로 쓰러짐 → 숯 ${burnt()}`
      );
    }
    // 맹화호(화상 입은 요괴가 쓰러지며 터지는 불꽃)와 수화상제(등껍질의 불길)
    const duo = duoOn;
    start();
    duoOn = k => k === 'maenghwa';
    e1 = put(WOLF, 60, 0);
    const e2 = put(WOLF, 72, 0);
    e2.hp = 1;
    Object.assign(e1, {dot: 1, dotT: 2});
    buildGrid();
    kill(e1);
    ok(e2.dead && burnt() === 'false,true', '맹화호의 불꽃에 쓰러진 것은 숯: ' + burnt());
    start();
    duoOn = k => k === 'suhwa';
    e1 = put(WOLF, 20, 0);
    e1.hp = 1;
    Object.assign(G.P, {shieldCd: 9, shieldT: 0, iframe: 0});
    buildGrid();
    damagePlayer(5);
    duoOn = duo;
    ok(e1.dead && burnt() === 'true', '수화상제의 불길: ' + burnt());
    // 숯의 그을음은 땅에 하나 새겨지고, 불씨는 3.5초 동안
    start();
    CUR_SRC = 'singijeon';
    kill(put(WOLF, 60, 0));
    CUR_SRC = null;
    blTick();
    const soot = [...G.blood.values()].flatMap(L => L.big.map(s => s.im));
    ok(new Set(soot).size === 1, '그을린 자리 하나: ' + new Set(soot).size);
    const glow = () => {
      let n = 0;
      const fR = b.fillRect;
      b.fillRect = () => n++;
      blEmbers(R(G.P.x - W / 2), R(G.P.y - H / 2));
      b.fillRect = fR;
      return n;
    };
    let lit = 0;
    for (let i = 0; i < 12; i++) {
      G.time += 0.1;
      lit += glow();
    }
    ok(lit > 12, '숯에 불씨와 연기: ' + lit);
    G.time += 4;
    ok(glow() === 0, '3.5초 뒤 불씨가 꺼짐');
    // 12. 게임 난수를 쓰지 않는다
    start();
    let calls = 0;
    const g0 = RNG;
    const es = [];
    for (let i = 0; i < 20; i++) es.push(put(WOLF, 40 + i * 3, i));
    es.push(put('heukho', 60, 60, {elite: true}));
    es[20].hp = 1;
    RNG = () => {
      calls++;
      return g0();
    };
    for (const e of es) trFall(e);
    for (let i = 0; i < 300; i++) {
      G.time += 1 / 60;
      G.P.x += 1;
      es[20].x += 1;
      drawFallen(0, 0);
      drawObstacles(R(G.P.x - W / 2), R(G.P.y - H / 2));
      drawHeroBody();
    }
    RNG = g0;
    ok(calls === 0, '게임 난수를 ' + calls + '번 씀');
    // 13. 싸우다 절약 모드로 바뀌면: 젖은 피는 마른 자국으로 넘기고 더 그리지 않는다
    start();
    for (let i = 0; i < 6; i++) kill(put(WOLF, 40 + i * 22, 10));
    const m0 = stains();
    ok(G.fresh.length === 6, '젖은 피 여섯: ' + G.fresh.length);
    LOW = true;
    let drawn = 0;
    drawFallen(R(G.P.x - W / 2), R(G.P.y - H / 2)); // 첫 장면: 넘기고, 절약 모드의 그림을 만든다
    b.drawImage = () => drawn++;
    drawFallen(R(G.P.x - W / 2), R(G.P.y - H / 2));
    b.drawImage = dI;
    ok(G.fresh.length === 0 && stains() > m0, `절약 모드: 젖은 피 ${G.fresh.length}곳이 남음`);
    ok(drawn <= G.fallen.length, `절약 모드: ${G.fallen.length}구에 그림 ${drawn}장`);
    LOW = false;
    // 끈 채로 절약 모드를 오가도 피가 되살아나지 않는다(검토: 끈 뒤 절약 → 고화질에서 붉은 자국이 다시 새겨지던 것)
    start();
    for (let i = 0; i < 20; i++) kill(put(WOLF, 40 + i * 9, 10));
    ok(G.fresh.length === 16 && G.due.length > 0, '젖은 피와 차례를 기다리는 자국');
    meta.set.gore = 'off';
    const s0 = stains();
    for (const low of [false, true, false]) {
      LOW = low;
      drawFallen(0, 0);
    }
    ok(
      stains() === s0 && G.fresh.length === 0 && G.due.length === 0,
      `끈 뒤 새긴 자국 ${stains() - s0}, 남은 젖은 피 ${G.fresh.length}, 기다리는 것 ${G.due.length}`
    );
    meta.set.gore = 'on';
    // 14. 새 판은 지난 판의 피가 배지 않은 땅에서 시작한다(같은 막이면 구워 둔 땅 조각을 그대로 쓰던 것)
    start();
    const tile = () => {
      vfxGroundChunks(R(G.P.x - W / 2), R(G.P.y - H / 2));
      return VFXS.chunks.get(vfxSi() + ':' + Math.floor(G.P.x / VFX_CH) + ':' + Math.floor(G.P.y / VFX_CH));
    };
    for (let i = 0; i < 12; i++) tile();
    const t0 = tile();
    ok(t0 && tile() === t0, '같은 판에서는 구운 땅을 그대로 씀');
    const st0 = G.stage;
    newGame('seonbi', null, 0, 'normal');
    G.queue.length = 0;
    show(null);
    G.stage = st0;
    for (let i = 0; i < 12; i++) tile();
    ok(tile() && tile() !== t0, '새 판에서 지난 판의 땅을 그대로 씀');
    // 15. 크기: 보통 0 · 엘리트 1 · 중간 보스와 옛 그림의 보스 2 · 새로 그린 큰 보스 3. 「캐릭터·요괴 크기」를 키우면 보통 요괴도 한 단계 크게
    start();
    const size = f => {
      G.fresh.length = 0;
      kill(f());
      return G.fresh[0] && G.fresh[0].size;
    };
    ok(size(() => put(WOLF, 60, 0)) === 0, '보통 요괴의 피');
    ok(size(() => put('heukho', 60, 0, {elite: true})) === 1, '엘리트의 피');
    ok(size(() => (spawnBoss('geumdwaeji', true), G.mid)) === 2, '중간 보스의 피');
    start(3);
    ok(size(() => (spawnBoss('imugi', false), G.boss)) === 3, '큰 막 보스의 피');
    ok(
      BL_SIZE.every((s, i) => !i || (s.rx > BL_SIZE[i - 1].rx * 1.3 && s.ry > BL_SIZE[i - 1].ry * 1.3 && s.len > BL_SIZE[i - 1].len * 1.3)),
      '피의 크기가 차례로 커지지 않음'
    );
    for (const id of ['dokchief', 'gumiho', 'gangcheol', 'imugi', 'eoduk'])
      for (const pn of [0, 1, 2]) {
        const k = (BL_SIZE[3].rx * 2) / bossPic(id, pn, 0).w;
        ok(k > 0.7 && k < 2.2, `${EN[id].n} ${pn + 1}번째 모습: 웅덩이가 그림 너비의 ${k.toFixed(2)}배`);
      }
    start();
    meta.set.ent = 2;
    ok(entK({kind: WOLF}) === 1.5 && size(() => put(WOLF, 60, 0)) === 1, '크기 2배에서는 보통 요괴의 피도 한 단계 크게');
    meta.set.ent = 1;
    // 그림의 모양: 부채꼴은 제 쪽으로 뻗고, 「진하게」에서는 더 멀리. 웅덩이는 번진다. 빈 그림은 없다
    for (const size of [0, 1, 2, 3]) {
      const L = BL_SIZE[size].len;
      for (const [dir, far] of [
        [0, c => c.bx + c.width],
        [4, c => (c.by + c.height) / 0.66],
        [8, c => -c.bx],
        [12, c => -c.by / 0.66]
      ]) {
        const near = blSpray(dir, 0, size, 0, TRB),
          max = blSpray(dir, 0, size, 0, TRB, true),
          back = {0: c => -c.bx, 4: c => -c.by, 8: c => c.bx + c.width, 12: c => c.by + c.height}[dir];
        ok(
          far(near) > L * 0.8 && back(near) < 6,
          `크기 ${size} 방향 ${dir}: 앞으로 ${far(near).toFixed(0)}칸, 뒤로 ${back(near).toFixed(0)}칸`
        );
        ok(
          far(max) >= far(near) * 1.2,
          `크기 ${size} 방향 ${dir}: 「진하게」에서 ${far(near).toFixed(0)} → ${far(max).toFixed(0)}칸`
        );
      }
    }
    start();
    for (const [g, want] of [
      ['on', false],
      ['max', true]
    ]) {
      meta.set.gore = g;
      G.fresh.length = 0;
      kill(put(WOLF, 60, 0));
      const q = G.fresh[0],
        seen = [];
      G.time += 0.5;
      b.drawImage = im => seen.push(im);
      blDraw(R(G.P.x - W / 2), R(G.P.y - H / 2));
      b.drawImage = dI;
      ok(seen.includes(blSpray(q.dirs[0], q.sd, 0, 0, TRB, want)), `${g}: 튀는 거리가 설정과 다름`);
      blSet(q);
      ok(
        [...G.blood.values()].some(L => L.big.some(s => s.im === blSpray(q.dirs[0], q.sd, 0, 2, TRB, want))),
        `${g}: 마른 자국의 거리가 젖은 피와 다름`
      );
      G.blood.clear();
    }
    meta.set.gore = 'on';
    {
      const blot = TrG.prototype.blot,
        canvas = TrG.prototype.canvas,
        R3 = [];
      let filled = [];
      TrG.prototype.blot = function (x, y, rx, ...r) {
        R3.push(rx);
        return blot.call(this, x, y, rx, ...r);
      };
      TrG.prototype.canvas = function (...a) {
        filled.push(this.u.m.concat(this.o.m, this.v.m).filter(Boolean).length);
        return canvas.apply(this, a);
      };
      BL_IMG.clear();
      for (const size of [0, 1, 2, 3]) {
        R3.length = 0;
        for (const st of [0, 1, 2]) blPool(size, 1, st, TRB);
        ok(R3[0] < R3[1] && R3[1] < R3[2] && R3[2] === BL_SIZE[size].rx, `크기 ${size}의 웅덩이가 번지지 않음: ${R3}`);
        for (const st of [3, 4]) blPool(size, 1, st, TRB);
        blSoot(size, 1);
      }
      for (const v of [0, 1]) for (const dry of [0, 1]) blPrint(v, dry, TRB);
      for (const k of [0, 1, 2, 3]) blDrip(k, TRB);
      TrG.prototype.blot = blot;
      TrG.prototype.canvas = canvas;
      ok(filled.length === 4 * 6 + 8 && filled.every(n => n >= 4), '빈 그림: ' + filled);
    }
    // 옷에 묻히는 점: 단계가 오를수록 많고, 그림 안에, 피의 색으로
    {
      const fR = b.fillRect,
        n = [1, 2, 3].map(lv => {
          const D = [];
          b.fillRect = (x, y, w, h) => D.push([x, y, w, h, b.fillStyle]);
          blSoak({width: 21, height: 23}, lv, 11, 0.42);
          b.fillRect = fR;
          const hue = Object.values(blHue(TRB));
          ok(
            D.every(d => hue.includes(d[4]) && d[0] >= 0 && d[0] < 21 && d[1] >= 9 && d[1] < 23),
            '옷의 점이 그림 밖이거나 다른 색: ' + JSON.stringify(D.find(d => !hue.includes(d[4])))
          );
          return D.length;
        });
      ok(n[0] >= 8 && n[1] > n[0] && n[2] > n[1], '옷에 묻은 점: ' + n);
    }
    // 16. 튀는 부스러기: 피를 흘리는 요괴는 핏방울이 반대쪽으로. 분신과 귀신은 예전 부스러기
    start();
    const bits = e => {
      VFXS.debris.length = 0;
      vfxDebris(e);
      return VFXS.debris.slice();
    };
    const red = Object.values(blHue(TRB)),
      hit = bits({kind: WOLF, spr: WOLF, x: G.P.x + 60, y: G.P.y});
    ok(
      hit.length > 0 && hit.every(d => red.includes(d.c)) && hit.filter(d => d.vx > 0).length >= hit.length * 0.8,
      '핏방울이 반대쪽으로'
    );
    ok(
      bits({kind: WOLF, spr: WOLF, x: 60, y: 0, clone: true}).every(d => !red.includes(d.c)),
      '분신의 부스러기에 핏방울'
    );
    ok(
      bits({kind: 'changgwi', spr: 'changgwi', x: 60, y: 0}).every(d => !red.includes(d.c)),
      '귀신의 부스러기에 핏방울'
    );
    meta.set.gore = 'off';
    ok(
      bits({kind: WOLF, spr: WOLF, x: 60, y: 0}).every(d => !red.includes(d.c)),
      '끄면 예전 부스러기'
    );
    meta.set.gore = 'on';
  }
  if (fails.length) {
    console.log('FAIL blood\n  ' + [...new Set(fails)].slice(0, 40).join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS blood');
}
