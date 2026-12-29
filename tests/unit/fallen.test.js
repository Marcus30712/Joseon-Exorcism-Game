// v23.4 요괴가 쓰러진 자리에 남는 것: 자리·남는 시간·한도·요괴마다 남기는 것. 보이기만 하고 규칙에 영향이 없다
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  const start = (st = 0) => {
    G = null;
    newGame('seonbi', null, 0, 'normal');
    G.queue.length = 0;
    show(null);
    G.stage = st;
    G.enemies.length = 0;
    LOW = false;
    meta.set.gore = 'on';
    meta.set.vfx = 'on';
    meta.set.feel = 'off'; // v23.18 갈라지는 몸이 사라질 때까지 시체를 감추는 것은 hit_feel이 본다
  };
  const put = (k, dx, dy, o = {}) => Object.assign(spawnEnemy(k, G.P.x + dx, G.P.y + dy, {novr: 1}), {elite: false}, o);
  if (typeof trFall !== 'function' || typeof lvOf !== 'function') fails.push('남기는 trFall·lvOf가 없음');
  else {
    // 1. 쓰러진 자리에 남고, 보통 16초 · 엘리트 40초 · 중간 보스와 막 보스는 막이 끝날 때까지
    start();
    const e = put('dokkaebi', 60, 20, {vx: -3});
    kill(e);
    ok(G.fallen.length === 1 && G.fallen[0].x === e.x && G.fallen[0].y === e.y, '쓰러진 자리에 하나');
    ok(G.fallen[0].flip === true, '왼쪽을 보던 요괴는 뒤집힌 그림');
    G.time += 15.8;
    drawFallen(0, 0);
    ok(G.fallen.length === 1, '16초까지 남음');
    G.time += 0.4;
    drawFallen(0, 0);
    ok(G.fallen.length === 0, '16초 뒤 사라짐');
    kill(put('heukho', 60, 0, {elite: true}));
    G.time += 39.8;
    drawFallen(0, 0);
    ok(G.fallen.length === 1, '엘리트는 40초까지');
    G.time += 0.4;
    drawFallen(0, 0);
    ok(G.fallen.length === 0, '엘리트도 40초 뒤 사라짐');
    start();
    spawnBoss(STAGES[0].mid, true);
    kill(G.mid);
    G.time += 300;
    drawFallen(0, 0);
    ok(
      G.fallen.some(q => q.e.kind === STAGES[0].mid),
      '중간 보스는 막이 끝날 때까지 남음'
    );

    // 2. 분신·옹기·전우치의 그림자는 남기지 않는다. 막 보스와 함께 스러지는 무리도 남는다
    start();
    kill(put('dokkaebi', 50, 0, {clone: true}));
    ok(G.fallen.length === 0, '분신은 남기지 않음');
    spawnPot();
    kill(G.enemies.find(q => q.prop));
    ok(G.fallen.length === 0, '옹기는 남기지 않음');
    for (const id of ['jwclone', 'jwshade']) kill(put(id, 60, 0));
    ok(G.fallen.length === 0, '전우치의 그림자는 남기지 않음');
    put('dokkaebi', 80, 0);
    put('dokkaebi', -80, 0);
    spawnBoss(STAGES[0].boss, false);
    kill(G.boss);
    ok(G.fallen.length === 3, '막 보스와 함께 쓰러진 무리도 남음: ' + G.fallen.length);
    // 막 보스가 쓰러질 때 떠 있던 분신과 옹기는 여전히 남기지 않는다
    start();
    put('dokkaebi', 80, 0, {clone: true});
    spawnPot();
    spawnBoss(STAGES[0].boss, false);
    kill(G.boss);
    ok(G.fallen.length === 1, '막 보스와 함께 스러진 분신·옹기는 남기지 않음: ' + G.fallen.length);

    // 3. 한도 90(절약 14·8초), 아홉 칸 안에 새로 쓰러지면 먼저 것을 지움. 보스는 밀려나지 않는다
    start();
    for (let i = 0; i < 130; i++) kill(put('dokkaebi', (i % 13) * 16 - 100, Math.floor(i / 13) * 16 - 80));
    ok(G.fallen.length === 90, '한도 90: ' + G.fallen.length);
    G.fallen.length = 0;
    kill(put('dokkaebi', 30, 0));
    kill(put('dokkaebi', 35, 2));
    ok(
      G.fallen.length === 1 && Math.abs(G.fallen[0].x - G.P.x - 35) < 0.01,
      '가까운 자리는 새 것만 남김: ' + G.fallen.length
    );
    start();
    spawnBoss(STAGES[0].mid, true);
    kill(G.mid);
    for (let i = 0; i < 130; i++) kill(put('dokkaebi', (i % 13) * 16 - 100, Math.floor(i / 13) * 16 + 60));
    ok(G.fallen.length === 90 && G.fallen.some(q => q.e.boss), '한도가 차도 보스는 남음');
    G.fallen.length = 0;
    LOW = true;
    for (let i = 0; i < 40; i++) kill(put('dokkaebi', (i % 10) * 20 - 100, Math.floor(i / 10) * 20 - 40));
    ok(G.fallen.length === 14 && G.fallen[13].life === 8, '절약 모드 14구·8초: ' + G.fallen.length);
    LOW = false;

    // 엘리트는 둘레에서 아무리 많이 쓰러져도 40초를 채운다(가까운 자리에 쓰러져도, 한도가 차도). 검토에서 4초 만에 사라지던 것
    for (const low of [false, true]) {
      start();
      LOW = low;
      const el = put('heukho', 40, 0, {elite: true});
      kill(el);
      const mine = () => G.fallen.some(q => q.e.kind === 'heukho');
      for (let i = 0; i < 400; i++) {
        G.time += low ? 0.019 : 0.0985; // 39.4초(절약 모드는 7.6초)
        kill(
          put('dokkaebi', 40 + Math.cos(i * 2.4) * Math.sqrt(i % 200) * 11, Math.sin(i * 2.4) * Math.sqrt(i % 200) * 11)
        ); // 0번은 엘리트의 바로 그 자리
        drawFallen(0, 0);
      }
      ok(
        mine() && G.fallen.length === (low ? 14 : 90),
        `${low ? '절약 모드의 ' : ''}엘리트가 무리에 밀려나 사라짐(${G.fallen.length}구)`
      );
      G.time += 0.7;
      drawFallen(0, 0);
      ok(!mine(), '제때가 되면 사라짐');
    }
    LOW = false;
    // 엘리트만으로 한도가 차면 오래된 엘리트부터, 보스는 끝까지
    start();
    spawnBoss(STAGES[0].mid, true);
    Object.assign(G.mid, {x: G.P.x - 200, y: G.P.y});
    kill(G.mid);
    for (let i = 0; i < 95; i++) kill(put('heukho', i * 12, 90, {elite: true}));
    ok(
      G.fallen.length === 90 && G.fallen[0].e.boss && Math.abs(G.fallen[1].x - G.P.x - 6 * 12) < 0.01,
      '엘리트끼리는 오래된 것부터: ' + G.fallen.length
    );
    // 한도가 차면 먼저 쓰러진 것부터 옅어진다(뚝 사라지지 않게). 엘리트와 보스는 그대로
    const alphas = () => {
      const m = new Map(),
        dI = b.drawImage;
      G.fallen.forEach(q => lvImg(q));
      const at = new Map(
        G.fallen.map(q => [
          [
            R(q.x - (q.im.width * lvScale(q.e)) / 2 - (G.P.x - W / 2)),
            R(q.y - (q.im.height * lvScale(q.e)) / 2 - 1 - (G.P.y - H / 2))
          ].join(),
          q
        ])
      );
      b.drawImage = (im, x, y) => {
        const q = at.get([x, y].join());
        if (q && q.im === im) m.set(q, b.globalAlpha);
      };
      drawFallen(G.P.x - W / 2, G.P.y - H / 2);
      b.drawImage = dI;
      return G.fallen.map(q => m.get(q));
    };
    start();
    kill(put('heukho', 112, 0, {elite: true}));
    for (let i = 0; i < 40; i++) kill(put('dokkaebi', (i % 10) * 22 - 100, Math.floor(i / 10) * 16 - 70));
    ok(
      alphas().every(a => a === 1),
      '넉넉할 때는 모두 또렷하고 제자리에: ' + alphas().slice(0, 4)
    );
    for (let i = 40; i < 95; i++) kill(put('dokkaebi', (i % 10) * 22 - 100, Math.floor(i / 10) * 16 - 70));
    const al = alphas();
    ok(
      G.fallen.length === 90 &&
        al[0] === 1 &&
        al[1] > 0 &&
        al[1] < 0.3 &&
        al[2] > al[1] &&
        al[4] > al[2] &&
        al[89] === 1,
      '한도가 차면 먼저 쓰러진 것부터 옅게: ' + al.slice(0, 12).map(a => a && a.toFixed(2))
    );
    // 4. 도감의 모든 요괴에게 남기는 법이 있고, 그림이 비지 않는다
    const BODY = new Set(['side', 'flat', 'sprawl', 'sleep']);
    for (const id in EN) {
      const L = lvOf(id);
      ok(
        L && (BODY.has(L[0]) || L[0] === 'none' || typeof LV_THING[L[0]] === 'function'),
        `${EN[id].n}(${id}) 남기는 법이 없음 ${L && L[0]}`
      );
      if (!L || L[0] === 'none') continue;
      const g = lvArt(id, false),
        n = g.o.m.filter(Boolean).length + g.u.m.filter(Boolean).length;
      ok(BODY.has(L[0]) || n > 6, `${EN[id].n} 남긴 그림이 비었음(${n})`);
    }
    ok(lvOf('없는요괴') === null, '표에 없는 요괴는 null');
    // 옛이야기의 물건
    for (const [id, how] of Object.entries({
      dokkaebi: 'broom',
      dokchief: 'broom',
      dudu: 'pestle',
      yagwang: 'sieve',
      dalgyal: 'shell',
      yeommae: 'jeung',
      juktong: 'tube',
      hyeongcheon: 'axe',
      jegang: 'sack',
      bulgasari: 'iron',
      gumiho: 'foxrobe',
      geuseunde: 'screen',
      saja: 'robe',
      mongdal: 'suit', // v23.11 갓과 도포가 아니라 총각의 저고리와 바지, 땋은 머리와 댕기
      samdu: 'talis',
      beomnam: 'talis',
      yeongno: 'mask',
      jangjamari: 'mask',
      ineo: 'water',
      kkeomeok: 'ink',
      gwihwa: 'ash',
      jigwi: 'ash'
    }))
      ok(lvOf(id)[0] === how, `${EN[id].n}: ${lvOf(id)[0]} (바람 ${how})`);
    // 귀신과 불, 신령에게는 몸도 피도 없다. 아이 모습은 몸도 피도 없다
    for (const id of [
      'changgwi',
      'songaksi',
      'dalgyal',
      'mongdal',
      'jibak',
      'geolgwi',
      'palcheok',
      'gaekgwi',
      'yeogwi',
      'saja',
      'gwihwa',
      'gwigok',
      'jigwi',
      'hwama',
      'bulgae',
      'bifang',
      'yeoksin',
      'jangjamari',
      'samdu',
      'taejagwi',
      'gomsaekki',
      'yeommae',
      'juknyeo'
    ])
      ok(!BODY.has(lvOf(id)[0]) && !lvOf(id)[1], `${EN[id].n}이(가) 몸이나 피를 남김 ${lvOf(id)}`);
    for (const id of ['chokeum', 'go']) ok(lvOf(id)[0] === 'sleep' && !lvOf(id)[1], `${EN[id].n}: 신은 피 없이 잠듦`);

    // 바로 서서 이쪽을 보는 그림은 옆으로 눕힌다(납작하게만 하면 서 있는 것처럼 보인다). 잠든 신도 마찬가지
    for (const id of [
      'heukryong',
      'keunmegi',
      'yeongeo',
      'sangryu',
      'hwasa',
      'myeongsa',
      'biyu',
      'bi',
      'gomnaru',
      'gildal',
      'dungap'
    ])
      ok(lvOf(id)[0] === 'side', `${EN[id].n}이(가) 서 있는 모습으로 남음(${lvOf(id)[0]})`);
    // v23.11 새 그림은 옆을 본다. 돌려 눕히면 머리로 물구나무선 것처럼 보인다
    for (const id of ['heumwon', 'jomagu', 'jeoyeo', 'honjwi', 'gojo'])
      ok(lvOf(id)[0] === 'flat', `${EN[id].n}이(가) 거꾸로 선 모습으로 남음(${lvOf(id)[0]})`);
    {
      const r0 = b.rotate;
      let turned = 0;
      b.rotate = () => turned++;
      LV_IMG.clear();
      for (const id of ['chokeum', 'go']) lvImg({e: {kind: id, spr: id, boss: false, pn: 0, sc: 1}, flip: false});
      b.rotate = r0;
      ok(turned === 2, '잠든 신이 옆으로 눕지 않음: ' + turned);
    }

    // 5. 모습을 바꾸는 보스는 지금 모습의 그림으로 눕고, 엘리트는 새 그림으로 눕는다
    for (const id of ['gangcheol', 'imugi'])
      for (const pn of [0, 1, 2])
        ok(lvSrc({kind: id, spr: id, boss: true, pn}) === bossPic(id, pn, 0), `${EN[id].n} ${pn + 1}번째 모습의 그림`);
    ok(
      lvSrc({kind: 'gomnaru', spr: 'gomnaru'}) === ESPR2.gomnaru[2],
      '곰나루 암곰은 등에 새끼가 없는 새 그림(새끼까지 눕지 않게)'
    );
    start(3);
    spawnBoss('imugi', false);
    G.boss.pn = 2;
    kill(G.boss);
    ok(G.fallen[0].e.pn === 2 && G.fallen[0].e.boss, '쓰러진 이무기는 마지막 모습을 기억함');

    // 6. 다음 막 · 새 판 · 설화의 다음 막에서 비운다
    start();
    kill(put('dokkaebi', 60, 0));
    VFXS.chunkSi = 0;
    nextStage();
    G.queue.length = 0;
    show(null);
    ok(G.fallen.length === 0 && VFXS.chunkSi === -1, '다음 막에서 비우고 구운 땅도 버림');
    kill(put('dokkaebi', 60, 0));
    VFXS.chunkSi = 0;
    newGame('seonbi', null, 0, 'normal');
    ok(G.fallen.length === 0 && VFXS.chunkSi === -1, '새 판에서 비우고 구운 땅도 버림');
    taleStart('woochi');
    show(null);
    kill(put('dokkaebi', 60, 0));
    ok(G.fallen.length === 1, '설화 출정에서도 남음');
    taleAct(1);
    show(null);
    ok(G.fallen.length === 0, '설화의 다음 막에서 비움');

    // 7. 설정을 끄면 남기지 않고, 이미 남은 것도 그리지 않는다
    start();
    kill(put('dokkaebi', 60, 0));
    meta.set.gore = 'off';
    let drew = 0;
    const dI = b.drawImage;
    b.drawImage = () => drew++;
    drawFallen(0, 0);
    b.drawImage = dI;
    ok(drew === 0, '끄면 그리지 않음');
    kill(put('dokkaebi', 90, 0));
    ok(G.fallen.length === 1, '끄면 새로 남기지 않음');
    meta.set.gore = 'on';
    meta.set.vfx = 'off';
    kill(put('dokkaebi', 120, 0));
    ok(G.fallen.length === 1, '분위기 효과를 끄면 남기지 않음');
    meta.set.vfx = 'on';

    // 8. 남은 몸의 배율은 산 요괴와 같다(크기 2배 설정). 새로 그린 큰 보스와 보스가 남긴 물건은 1배
    const spawned = {
      sikingyeon: () => put('sikingyeon', 20, 0),
      dokkaebi: () => put('dokkaebi', 20, 0, {sc: 0.8}), // 갈라진 작은 도깨비도 빗자루는 제 크기
      geumdwaeji: () => (spawnBoss('geumdwaeji', true), G.mid),
      yagwang: () => (spawnBoss('yagwang', true), G.mid),
      imugi: () => (spawnBoss('imugi', false), G.boss)
    };
    for (const ent of [1, 2])
      for (const id in spawned) {
        start();
        meta.set.ent = ent;
        resize();
        const q = spawned[id]();
        Object.assign(q, {x: G.P.x + 20, y: G.P.y});
        const esc = bigBoss(id) || id === 'yagwang' ? 1 : (id === 'dokkaebi' ? 1 : q.sc) * entK(q);
        trFall(q);
        lvImg(G.fallen[0]); // 처음 만들 때 그림을 옮겨 그리는 것은 세지 않는다
        const rec = [];
        b.drawImage = (...a) => rec.push(a);
        drawFallen(R(G.P.x - W / 2), R(G.P.y - H / 2));
        b.drawImage = dI;
        const im = lvImg(G.fallen[0]),
          mine = rec.filter(a => a[0] === im);
        ok(
          mine.length === 1 && Math.abs(mine[0][3] - im.width * esc) < 1.01,
          `크기 ${ent}배 설정에서 ${EN[id].n}의 배율 ${mine[0] && mine[0][3] / im.width} (산 요괴 ${esc})`
        );
      }
    meta.set.ent = 1;
    resize();

    // 보스의 누운 그림은 체력이 30% 아래로 내려가면 미리 만든다. 남기는 것이 없는 보스(전우치의 분신)와 이름 없는 보스(시험용)도 탈이 없다
    start(3);
    spawnBoss('imugi', false);
    const made = () => [...LV_IMG.keys()].filter(k => k.startsWith('imugi:')).length;
    LV_IMG.clear();
    G.boss.hp = G.boss.maxHp * 0.5;
    drawFallen(0, 0);
    ok(made() === 0, '체력이 넉넉할 때는 만들지 않음');
    G.boss.hp = G.boss.maxHp * 0.2;
    drawFallen(0, 0);
    ok(made() === 2, '체력이 30% 아래면 두 쪽을 보는 그림을 미리 만듦: ' + made());
    LV_IMG.clear();
    drawFallen(0, 0);
    ok(made() === 0, '한 번만 만듦');
    for (const boss of [
      {hp: 100, x: 0, y: 0},
      {kind: 'jwclone', spr: 'jwclone', boss: true, hp: 1, maxHp: 100, x: 0, y: 0}
    ]) {
      G.boss = boss;
      let err = null;
      try {
        drawFallen(0, 0);
      } catch (e) {
        err = e.message;
      }
      ok(!err && LV_IMG.size === 0, `${boss.kind || '이름 없는'} 보스: ${err || LV_IMG.size + '장을 만듦'}`);
    }
    // v23.5 새로 그린 중간 보스의 누운 그림도 크다. 막 보스가 없을 때 미리 만든다
    start(2);
    spawnBoss('geumdwaeji', true);
    G.mid.pn = 1;
    G.mid.hp = G.mid.maxHp * 0.2;
    LV_IMG.clear();
    drawFallen(0, 0);
    ok(
      LV_IMG.size === 2 && [...LV_IMG.keys()].every(k => k.startsWith('geumdwaeji:')),
      '중간 보스의 누운 그림도 미리 만듦: ' + [...LV_IMG.keys()]
    );
    G.mid = null;
    // 9. 끔 · 보통 · 진하게로 돌린 판이 똑같이 흐른다(게임 난수를 쓰지 않음). 그린 판과 안 그린 판도 같다
    const digest = (gore, draw = true) => {
      G = null;
      meta.set.gore = gore;
      meta.set.story = false;
      newGame('jangsu', null, 0, 'normal', 'normal', 4242);
      G.queue.length = 0;
      show(null);
      let n = 0;
      const g0 = RNG;
      RNG = () => {
        n++;
        return g0();
      };
      for (let i = 0; i < 60 * 40; i++) {
        G.P.hp = G.P.maxHp;
        keys.ArrowRight = (i >> 7) & 1;
        keys.ArrowLeft = !((i >> 7) & 1);
        update(1 / 60);
        if (modal) {
          G.queue.length = 0;
          show(null);
        }
        if (draw && i % 4 === 0) render();
      }
      keys.ArrowRight = keys.ArrowLeft = 0;
      return JSON.stringify([
        n,
        G.kills,
        Math.round(G.P.x * 1000),
        G.enemies.length,
        Math.round(G.P.xp * 1000),
        G.gems.length
      ]);
    };
    const A = digest('on');
    for (const [n, B] of [
      ['끔', digest('off')],
      ['진하게', digest('max')],
      ['그리지 않은 판', digest('on', false)]
    ])
      ok(A === B, `보통과 ${n}이 다르게 흐름: ${A} / ${B}`);
    ok(JSON.parse(A)[1] > 20, '견줄 만큼 쓰러뜨렸나: ' + A);
    meta.set.gore = 'on';
    const fs = require('fs');
    for (const f of fs.readdirSync('src/js').filter(f => /^12[b-g]_/.test(f))) {
      const m = fs
        .readFileSync('src/js/' + f, 'utf8')
        .match(/\bv?(rand|rnd)\(|Math\.random|performance\.now|Date\.now/g);
      ok(!m, f + '에 난수나 시계: ' + m);
    }
  }
  if (fails.length) {
    console.log('FAIL fallen\n  ' + fails.slice(0, 30).join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS fallen');
}
