// v23.18 타격감: 네 단계, 멈춤의 한도, 설정, 시간, 판이 그대로인가 (설계 2026-12-29-hit-feel-design.md)
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  if (typeof FE === 'undefined' || typeof feClock !== 'function') fails.push('타격감 FE와 feClock이 없음');
  else {
    const start = (feel = 'full') => {
      meta.set.feel = feel;
      meta.set.shake = meta.set.flash = meta.set.nums = true;
      meta.set.gore = 'on';
      LOW = false;
      newGame('jangsu', [], 0, 'normal', 'normal', 5);
      G.queue.length = 0;
      show(null);
      G.P.crit = 0;
      G.enemies.length = 0;
      feReset();
    };
    const mob = (o = {}) => Object.assign(spawnEnemy(curStg().early[0], G.P.x + 20, G.P.y), {hp: 1e5, maxHp: 1e5}, o);
    const run = (s, dt = 1 / 60) => {
      let t = 0;
      for (let k = 0; k < s / dt - 1e-6; k++) t += dt * feClock(dt);
      return t;
    };
    // ① 단계
    start();
    let e = mob();
    hurt(e, 10, 40, G.P.x, G.P.y);
    ok(e.fe && FE.spark.length > 0 && FE.stop === 0 && FE.shake === 0, '보통 타격: 눌림과 불똥만');
    G.P.crit = 1;
    hurt(e, 10, 40, G.P.x, G.P.y);
    ok(FE.stop > 0 && FE.stop < 0.06 && FE.shake > 0, '치명타: 짧은 멈춤과 흔들림');
    // ② 한도: 0.5초에 한 번. 치명타가 1초에 60번이어도 멈춘 시간은 1/8 아래
    {
      start();
      e = mob();
      G.P.crit = 1;
      let g = 0;
      for (let i = 0; i < 600; i++) {
        hurt(e, 1, 10, G.P.x, G.P.y);
        g += feClock(1 / 60) / 60;
      }
      ok(g > 8.75 && g < 9.95, '10초 동안 흐른 판의 시간 ' + g.toFixed(2));
    }
    // ③ 저절로 닳는 피해와 견습
    start();
    e = mob();
    G.P.crit = 1;
    G.weapons.length = 0;
    e.dot = 30;
    e.dotT = 1;
    for (let i = 0; i < 40; i++) update(1 / 60);
    ok(e.hp < 1e5 && !e.fe && !FE.spark.length && !FE.stop, '저절로 닳는 피해는 몸을 떨지 않음 ' + e.hp);
    // 검토: 미는 힘이 없는 큰 한 방(궁극 오의·부름·반달곰)은 닳는 피해가 아니다. 때린 자리를 안 넘기면 퇴마사 쪽에서 맞은 것으로
    start();
    G.P.x = G.P.y = 500;
    e = mob({x: 480, y: 500});
    hurt(e, 5, 0, 0, 0, true);
    ok(
      e.fe && FE.spark.length > 0 && !FE.stop && Math.abs(Math.cos(e.fe.a) + 1) < 0.01,
      '큰 한 방의 방향 ' + (e.fe && e.fe.a)
    );
    start();
    e = mob({elite: true});
    HSRC = 'ap:x';
    hurt(e, 5, 20, G.P.x, G.P.y, true);
    HSRC = null;
    ok(e.fe && !FE.stop && !FE.shake, '견습의 공격은 엘리트에게도 1단계');
    // ④ 엘리트
    start();
    spawnElite();
    e = G.enemies.find(q => q.elite);
    ok(!!e, '엘리트가 나옴');
    if (e) {
      e.inv = false;
      hurt(e, 1e9, 40, G.P.x, G.P.y);
      if (e.dead)
        ok(
          FE.half.length === 1 && FE.wave.length === 1 && FE.stop > 0.05 && !FE.slow && !FE.bw,
          '엘리트: 갈라짐·충격파, 느린 시간은 없음'
        );
      else ok(!FE.half.length, '되살아난 엘리트는 갈라지지 않음');
    }
    // ⑤ 막 보스: 흑백·느린 시간, 창이 열리면 거둠
    const boss = () => {
      spawnBoss(curStg().boss, false);
      const q = G.boss;
      q.inv = false;
      kill(q);
      return q;
    };
    start();
    e = boss();
    ok(
      e.dead && FE.bw > 0 && FE.slow > 0 && FE.stamp > 0 && FE.half.length === 1,
      '막 보스: 흑백·느린 시간·도장·갈라짐'
    );
    ok(G.clearT === 1.8, '막이 끝나는 시간은 그대로');
    {
      const g = run(1);
      ok(g > 0.15 && g < 0.5, '마무리 뒤 1초에 흐른 판의 시간 ' + g.toFixed(2));
      run(2);
      ok(feClock(1 / 60) === 1 && !FE.half.length && !FE.bw, '3초 뒤에는 보통 시간으로');
    }
    start();
    boss();
    modal = 'pause';
    ok(feClock(1 / 60) === 1 && !FE.stop && !FE.slow && !FE.bw, '창이 열리면 멈춤을 거둠');
    modal = null;
    // 검토: 맞아서 하얘진 채로 쓰러져도 제 빛깔로 갈라진다. 불붙은 보스가 졸개와 함께 쓰러져도 보스의 시체를 감춘다
    start();
    {
      spawnBoss(curStg().boss, false);
      const q = G.boss,
        duo = duoOn;
      Object.assign(q, {inv: false, dotT: 1, dot: 1, flash: 0.08, wt: -9});
      mob({x: q.x + 5, y: q.y, hp: 1, maxHp: 1});
      duoOn = k => k === 'maenghwa' || duo(k);
      try {
        kill(q);
      } finally {
        duoOn = duo;
      }
      feSnap(1);
      ok(!bossFlash(q), '하얀 채로 찍히지 않음');
      const c = G.fallen.find(f => f.stay && f.x === q.x && f.y === q.y);
      ok(c && c.fe === FE.half[0], '졸개와 함께 쓰러져도 보스의 시체를 감춤');
      run(4);
      ok(c && !c.fe.on, '갈라진 몸이 사라지면 시체가 보임');
    }
    // ⑥ 중간 보스는 3단계
    start();
    spawnBoss(curStg().mid, true);
    e = G.mid;
    kill(e);
    ok(FE.half.length === 1 && !FE.bw && !FE.slow, '중간 보스: 3단계');
    // ⑦ 설정
    start('soft');
    e = mob();
    G.P.crit = 1;
    hurt(e, 10, 40, G.P.x, G.P.y);
    ok(e.fe && !FE.stop && !FE.shake, '약하게: 1단계만');
    boss();
    ok(!FE.bw && !FE.slow && !FE.half.length, '약하게: 보스도 마무리 없음');
    start('off');
    e = mob();
    G.P.crit = 1;
    hurt(e, 10, 40, G.P.x, G.P.y);
    slash(G.P.x, G.P.y, 0, 30, 5, 0.8, 0, '#fff');
    boss();
    ok(
      !e.fe && !FE.spark.length && !FE.stop && !FE.bw && !FE.half.length && !G.fx.some(f => f.fe),
      '끔: 아무것도 없음'
    );
    start();
    meta.set.shake = meta.set.flash = false;
    meta.set.gore = 'off';
    boss();
    ok(!FE.shake && !FE.bw && !FE.zoom && FE.half.every(h => !h.cut), '흔들림·번쩍임·핏자국 끔을 따름');
    meta.set.feel = '이상한 값';
    normSet();
    ok(
      meta.set.feel === 'full' && metaSetDefaults({}).feel === 'full' && metaSetDefaults({feel: 'off'}).feel === 'off',
      '저장 칸'
    );
    // ⑧ 목록이 끝없이 쌓이지 않음(화면이 없어 시간이 흐르지 않아도)
    start();
    e = mob();
    for (let i = 0; i < 4000; i++) hurt(e, 1, 30, G.P.x, G.P.y);
    ok(
      FE.spark.length <= 200 && FE.chip.length <= 160 && FE.wave.length <= 12,
      `목록 상한 ${FE.spark.length} ${FE.chip.length}`
    );
    // ⑨ 같은 씨앗의 판이 설정과 상관없이 같음
    const play = feel => {
      start(feel);
      const pn = performance.now;
      let w = 0;
      performance.now = () => (w += 7);
      for (const id of ['singijeon', 'byeorak', 'meok']) if (WD[id]) addWeapon(id);
      G.P.crit = 0.3;
      G.st = 40;
      for (let i = 0; i < 60 * 40; i++) {
        if (i === 600) spawnElite();
        if (modal) (G.queue.length = 0), show(null);
        G.P.hp = G.P.maxHp;
        update(1 / 60);
        if (i % 2) feClock(1 / 60);
        if (i % 5 === 0) render();
      }
      performance.now = pn;
      return JSON.stringify([G.kills, G.time.toFixed(4), G.P.xp, G.enemies.map(q => [q.kind, q.x, q.y, q.hp]), RNG()]);
    };
    const A = play('full');
    ok(A === play('off') && A === play('soft') && JSON.parse(A)[0] > 30, '설정이 달라도 같은 판');
    meta.set.feel = 'full';
  }
  console.log(fails.length ? 'FAIL | ' + fails.join(' | ') : 'PASS hit_feel');
  if (fails.length) process.exitCode = 1;
}
