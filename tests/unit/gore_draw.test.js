// v23.4 피와 몸이 정말 화면에 그려지는지: 조각 함수가 아니라 render()를 불러 본다
// (규칙과 목록만 보는 fallen·blood·torn은 그리는 줄을 지워도 통과할 수 있다. 여기서 잡는다)
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  const start = (st = 2) => {
    G = null;
    newGame('seonbi', null, 0, 'normal');
    G.queue.length = 0;
    show(null);
    G.stage = st;
    G.enemies.length = 0;
    LOW = false;
    meta.set.gore = 'on';
    meta.set.vfx = 'on';
    CUR_SRC = null;
    HSRC = null;
  };
  const put = (k, dx, dy, o = {}) => Object.assign(spawnEnemy(k, G.P.x + dx, G.P.y + dy, {novr: 1}), {elite: false}, o);
  const dI = b.drawImage,
    fR = b.fillRect;
  /* 한 장면을 그리며 쓴 그림과 색을 차례대로 모은다. 땅 조각을 다 굽고 그림을 다 만든 뒤에 모아, 굽느라 부른 것은 뺀다 */
  const shot = () => {
    // 새 보스와 엘리트의 그림은 한 장면에 한 장씩 미리 만든다(bossWarm). 그것도 끝난 뒤에
    const all = () => [VFXS, BOSS_PICS, ELITE_PICS].reduce((n, o) => n + (o === VFXS ? o.made : Object.keys(o).length), 0);
    for (let i = 0, made = -1; i < 60 && made !== all(); i++) {
      made = all();
      render();
    }
    const im = [],
      al = [],
      col = {};
    b.drawImage = (...a) => (im.push(a), al.push(b.globalAlpha));
    b.fillRect = () => (col[b.fillStyle] = (col[b.fillStyle] || 0) + 1);
    render();
    b.drawImage = dI;
    b.fillRect = fR;
    return {im, al, col, set: new Set(im.map(a => a[0]))};
  };
  const from = (S, map, re) => [...map.entries()].filter(([k, c]) => (!re || re.test(k)) && S.set.has(c)).length;

  // 1. 젖은 피와 몸, 「진하게」의 부서진 몸
  start();
  kill(put('sikingyeon', 60, 0));
  G.time += 0.5;
  let S = shot();
  const WETP = /^p\d,\d+,[0-3],/, // 웅덩이의 마른 그림은 4, 부채꼴의 마른 그림은 2
    WETS = /^s\d+,\d,\d,[01],/;
  ok(
    from(S, BL_IMG, WETP) === 1 && from(S, BL_IMG, WETS) === 1,
    `젖은 웅덩이 ${from(S, BL_IMG, WETP)}, 부채꼴 ${from(S, BL_IMG, WETS)}`
  );
  ok(from(S, LV_IMG) === 1 && from(S, LV_IMG, /:flesh:/) === 0, '몸 하나, 부서지지 않은 그림');
  // 제자리에, 또렷하게: 몸과 웅덩이의 가운데가 쓰러진 자리이고 비치지 않는다
  {
    const q = G.fallen[0],
      sx = q.x - RCX,
      sy = q.y - RCY,
      near = (c, dx, dy) => Math.abs(c[1] + c[3] / 2 - sx - dx) <= 1.5 && Math.abs(c[2] + c[4] / 2 - sy - dy) <= 2.5;
    const got = (map, re) => {
      const im = [...map.entries()].find(([k, c]) => (!re || re.test(k)) && S.set.has(c))[1],
        a = S.im.find(a => a[0] === im);
      return [im, a[1], a[2], a[3] || im.width, a[4] || im.height, S.al[S.im.indexOf(a)]];
    };
    const body = got(LV_IMG),
      pool = got(BL_IMG, WETP);
    ok(
      near(body, 0, -1) && body[5] === 1,
      `몸의 자리와 진하기: ${body.slice(1)} (쓰러진 자리 ${sx.toFixed(0)}, ${sy.toFixed(0)})`
    );
    ok(near(pool, 0, 2) && pool[5] === 1, `웅덩이의 자리와 진하기: ${pool.slice(1)}`);
    const spray = got(BL_IMG, WETS);
    ok(
      spray[1] >= sx - 3 && spray[1] < sx + 12 && spray[5] === 1,
      `퇴마사의 반대쪽(오른쪽)으로 뻗은 피: ${spray.slice(1)}`
    );
  }
  // 차례: 땅 → 피 → 몸 → 산 요괴 → 퇴마사
  const foe = put('dokkaebi', 30, 0);
  S = shot();
  const idx = f => S.im.findIndex(a => f(a[0])),
    body = idx(c => [...LV_IMG.values()].includes(c)),
    pool = idx(c => [...BL_IMG.values()].includes(c)),
    ground = idx(c => [...VFXS.chunks.values()].includes(c)),
    alive = idx(c => ESPR2.dokkaebi.some(q => c === q.n || c === q.f)); // v23.11 졸개도 장면이 여럿
  ok(
    ground >= 0 && ground < pool && pool < body && body < alive,
    `그리는 차례: 땅 ${ground} · 피 ${pool} · 몸 ${body} · 산 요괴 ${alive}`
  );
  foe.dead = true;
  G.enemies.length = 0;
  meta.set.gore = 'max';
  S = shot();
  ok(from(S, LV_IMG, /:flesh:/) === 1, '「진하게」에서 부서진 그림이 그려지지 않음');
  meta.set.gore = 'off';
  S = shot();
  ok(from(S, BL_IMG) === 0 && from(S, LV_IMG) === 0, '끄면 피와 몸이 그려지지 않음');
  meta.set.gore = 'on';

  // 2. 마르며 땅에: 이미 구운 조각에 그 자리에서 그린다
  start();
  shot();
  kill(put('sikingyeon', 40, 0));
  G.time += 0.5;
  const E = VFX_CH,
    marks = [];
  b.drawImage = (...a) => marks.push(a);
  blTick();
  b.drawImage = dI;
  const L = [...G.blood.entries()]
    .filter(([k]) => VFXS.chunks.has(k))
    .flatMap(([k, q]) => q.big.map(s => [k.split(':').map(Number), s]));
  ok(
    L.length >= 2 &&
      L.every(([[, ix, iy], s]) => marks.some(a => a[0] === s.im && a[1] === s.x - ix * E && a[2] === s.y - iy * E)),
    `구운 땅에 그린 자국 ${marks.length} / ${L.length}`
  );

  // 3. 숯의 불씨
  start();
  CUR_SRC = 'singijeon';
  kill(put('sikingyeon', 60, 0));
  CUR_SRC = null;
  G.time += 0.4;
  let glow = 0;
  for (let i = 0; i < 12; i++) {
    G.time += 0.05;
    S = shot();
    glow += (S.col['#e07a28'] || 0) + (S.col['#a83a18'] || 0);
  }
  ok(glow > 5, '숯의 불씨 ' + glow);

  // 4. 퇴마사의 옷에 묻은 피. 견습이 곁에 있어도 바뀌는 그림은 퇴마사 하나뿐
  for (const [kid, wid] of [[null], ['boy', 'mokgeom'], ['girl', 'saechong']]) {
    start(10);
    if (kid) {
      apStart(kid, wid);
      Object.assign(G.ap, {x: G.P.x + 20, y: G.P.y, hidden: false, down: 0});
    }
    const clean = shot().set;
    G.gory = 80;
    const worn = shot().set,
      fresh = [...worn].filter(c => !clean.has(c)),
      gone = [...clean].filter(c => !worn.has(c)),
      hero = heroFrames(playerLook()),
      heros = Object.values(hero)
        .flat()
        .flatMap(s => [s.n, s.f]);
    ok(
      fresh.length === 1 && gone.length === 1 && heros.includes(gone[0]),
      `${kid ? AP_KIDS[kid].n + '와 함께' : '혼자'}: 피가 묻어 바뀐 그림 ${fresh.length}, 사라진 그림 ${gone.length}`
    );
    if (kid) {
      const s = charSpr(AP_KIDS[kid].look);
      ok(worn.has(s.n) || worn.has(s.f), AP_KIDS[kid].n + '의 옷은 그대로');
    }
  }

  // 5. 나무와 바위에 튄 피: 막마다의 물건(v23.8 무너진 토막으로 바뀐 것은 scene_ruins가 본다)
  for (const st of [0, 1, 2, 3, 4, 6, 8, 9, 13, 14]) {
    start(st);
    let p = null;
    for (let ty = 3; ty < 90 && !p; ty++)
      for (let tx = 3; tx < 90 && !p; tx++) {
        const o = obstAt(tx, ty);
        if (o && !scRuinAt(vfxSi(), tx, ty, o)) p = {o, k: tx + ':' + ty};
      }
    G.P.x = p.o.x + 60;
    G.P.y = p.o.y + 20;
    const hue = blHue(TRB),
      dots = q => (q.col[hue.f] || 0) + (q.col[hue.m] || 0),
      A = shot();
    G.splat[p.k] = {n: 3, bl: TRB};
    const B = shot();
    ok(dots(B) >= dots(A) + 15, `제${st + 1}막 ${STAGES[st].ob}에 튄 피 ${dots(B) - dots(A)}점`);
  }
  meta.set.gore = 'on';
  if (fails.length) {
    console.log('FAIL gore_draw\n  ' + [...new Set(fails)].slice(0, 40).join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS gore_draw');
}
