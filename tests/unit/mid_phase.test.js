// v23.5 중간 보스의 변신 규칙: 체력 절반에서 한 번, 1.1초. 지금 기술은 모두 남고 새 기술 하나가 더해진다. 표(BOSS[id].m2)가 없으면 예전 그대로
// 설계: docs/superpowers/specs/2026-12-25-mids-and-elites-design.md §5.2·5.6
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
// @include tests/lib/tale_helpers.js
{
  const near1 = (a, b, d) => Math.abs(a - b) <= d,
    ID = 'yeoksin',
    D = BOSS[ID],
    KEEP = D.m2,
    BASE = D.skills.slice();
  // 시험용 표: 이미 있는 기술 이름만 쓴다
  const put = () => {
    D.m2 = {n: '시험 둘', col: '#ffd24a', add: ['foxOrbs'], say: '둘이다', hint: '비켜라'};
  };
  const cut = () => {
    delete D.m2;
  };
  function fresh(o = {}) {
    newGame(o.cid || 'jangsu', null, 0, o.diff || 'normal', o.mode || 'normal', 77);
    show(null);
    G.queue.length = 0;
    Object.assign(G.mods, o.mods || {});
    G.stage = 5;
    if (o.loop) G.loop = o.loop;
    G.st = 70;
    G.enemies.length = 0;
    G.weapons = [];
    god();
    spawnBoss(o.id || ID, !o.main);
    G.enemies = G.enemies.filter(q => q.boss); // 어려움에서 함께 나온 엘리트는 뺀다
    const e = o.main ? G.boss : G.mid;
    e.x = G.P.x + 80;
    e.y = G.P.y;
    return e;
  }
  const quiet = () => {
    G.queue.length = 0;
    G.spawnT = G.eliteT = G.potT = 1e9;
    G.anom = G.trace = G.shrine = G.dk = null;
    G.skyAt = G.tmAt = undefined;
    G.P.hp = G.P.maxHp;
  };
  const run = (sec, f) => {
    for (let i = 0, n = Math.round(sec * 60); i < n; i++) {
      quiet();
      if (f && f(i) === false) return i / 60;
      update(1 / 60);
      if (modal) show(null);
    }
    return sec;
  };
  const rest = e => {
    e.act = null;
    e.ulting = false;
    e.cd = 1e9;
  };
  ok(typeof phases === 'function', 'phases 없음');
  if (typeof phases === 'function') {
    /* ① 표가 없는 중간 보스는 예전 그대로 */
    cut();
    {
      let e = fresh();
      ok(e.mid && !e.ults.length && !hasPhase(e) && !phases(e).length, '① 표 없음: 필살기도 변신도 없음');
      e.hp = e.maxHp * 0.3;
      run(1, () => rest(e));
      ok(!G.morph && !e.pn, '① 표 없으면 변하지 않음');
      e = fresh({mods: {midUlt: true}});
      ok(e.ults.join() === '0.5', '① 표 없음 + 필살기 규칙: 50% 그대로 (' + e.ults + ')');
      e = fresh();
      e.hp = e.maxHp = 1e6;
      hurt(e, 1e9, 0, 0, 0, true);
      ok(near1(1e6 - e.hp, 1e6 * MID_CAP, 1), '① 1초에 10%까지 (' + (1e6 - e.hp) + ')');
    }
    /* ② 두 번 변하는 막 보스가 중간 보스로 나오면 그대로 */
    {
      const e = fresh({id: 'dokchief'});
      ok(e.mid && !hasPhase(e) && !phases(e).length, '② 막 보스의 표는 중간 보스로 나왔을 때 쓰지 않음');
      e.hp = e.maxHp * 0.3;
      run(1, () => rest(e));
      ok(!G.morph && !e.pn, '② 변하지 않음');
    }
    put();
    /* ③ 표가 있으면 50%에서 멈추고 치움. 숨거나 뛰는 중이어도 */
    ok(MID_AT === 0.5 && MORPH_MID === 1.1, '③ 50%, 1.1초');
    for (const sk of ['blink', 'ascend', 'pounce3', 'charm', 'hailStorm']) {
      const e = fresh();
      rest(e);
      e.act = sk;
      BSK[sk].start(e);
      for (let i = 0; i < 12; i++) BSK[sk].tick(e, 1 / 60);
      const minion = spawnEnemy('dokkaebi', G.P.x - 60, G.P.y);
      minion.hp = minion.maxHp = 1e6;
      ebul(e.x, e.y, 0, 50);
      warn({x: 0, y: 0, r: 9, t: 9, dmg: 1});
      warn({x: 0, y: 0, r: 9, t: 9, dmg: 1, friendly: true});
      G.ezones.push({x: e.x, y: e.y, r: 9, life: 9, max: 9, dmg: 1, col: '#ff6a3a'});
      G.weapons = [{id: 'meok', lv: 1, t: 5, pos: []}];
      e.hp = e.maxHp * 0.51;
      quiet();
      update(1 / 60);
      ok(!G.morph, '③ ' + sk + ': 51%에서는 아직');
      e.hp = e.maxHp * 0.5;
      quiet();
      update(1 / 60);
      const M = G.morph;
      ok(M && M.e === e && M.n === 1 && M.to === D.m2, '③ ' + sk + ': 50%에서 변신 시작');
      if (!M) continue;
      ok(
        !e.act && !e.inv && !e.hidden && !e.lp && !(e.hop > 0) && !G.pull && !G.wind && !G.dark,
        '③ ' + sk + ': 하던 기술·숨김·뜀·끌어당김이 걷힘'
      );
      ok(
        !G.ebul.length && !G.ezones.length && G.warns.length === 1 && G.warns[0].friendly,
        '③ ' + sk + ': 요괴의 탄·장판·경고만 지움 (' + [G.ebul.length, G.ezones.length, G.warns.length] + ')'
      );
      ok(G.enemies.includes(minion), '③ ' + sk + ': 졸개는 남음');
      const snap = () => JSON.stringify([G.P.x, G.P.y, minion.x, minion.y, e.x, e.y, G.weapons[0].t, G.st]),
        s = snap();
      keys.KeyD = true;
      let n = 0;
      while (G.morph && n < 200) {
        quiet();
        update(1 / 60);
        n++;
      }
      keys.KeyD = false;
      ok(near1(n / 60, 1.1, 0.03), '③ ' + sk + ': 1.1초 (' + (n / 60).toFixed(2) + ')');
      ok(s === snap(), '③ ' + sk + ': 그동안 아무것도 움직이지 않음');
      const h = e.hp;
      e.capT = G.time - 9;
      hurt(e, 10, 0, 0, 0, true);
      ok(e.hp < h, '③ ' + sk + ': 변한 뒤에도 맞음');
    }
    /* ④ 지금 기술은 모두 남고 새 기술 하나가 맨 앞에. 0.9초 뒤 새 기술부터. 다시 변하지 않음 */
    for (let k = 0; k < 6; k++) {
      const e = fresh({mods: {borrow: 2}});
      rest(e);
      const was = e.skills.slice();
      ok(was.length === BASE.length + 2, '④ 빌린 기술 둘');
      for (let i = 0; i < k; i++) rand();
      e.hp = e.maxHp * 0.49;
      run(1.15);
      ok(e.pn === 1 && phaseDef(e) === D.m2, '④ 둘째 모습');
      ok(
        e.skills.join() === ['foxOrbs', ...was.filter(s => s !== 'foxOrbs')].join(),
        '④ 기술 ' + e.skills + ' · 앞서 ' + was
      );
      let t = 0;
      while (!e.act && t < 3) {
        run(1 / 60);
        t += 1 / 60;
      }
      ok(e.act === 'foxOrbs' && near1(t, 0.9, 0.15), '④ 0.9초 뒤 새 기술부터 (' + e.act + ' ' + t.toFixed(2) + '초)');
      rest(e);
      e.hp = e.maxHp * 0.1;
      run(2, () => rest(e));
      ok(!G.morph && e.pn === 1, '④ 다시 변하지 않음');
    }
    /* ⑤ 필살기: 어려움과 액운 8은 25%로. 표가 없으면 50% (①) */
    {
      let e = fresh();
      ok(!e.ults.length, '⑤ 보통에는 필살기 없음');
      e = fresh({mods: {midUlt: true}});
      ok(e.ults.join() === '0.25', '⑤ 필살기 자리 25% (' + e.ults + ')');
      const A = [],
        tu = toastUlt;
      toastUlt = (w, n) => A.push(n);
      rest(e);
      e.hp = e.maxHp * 0.49;
      run(1.15);
      ok(e.pn === 1 && !A.length && !e.ulting, '⑤ 변하자마자 필살기를 쓰지 않음');
      rest(e);
      e.first = null;
      e.hp = e.maxHp * 0.24;
      run(0.05);
      toastUlt = tu;
      ok(e.act === D.ult && e.ulting && A.join() === BSK[D.ult].label, '⑤ 25%에 지금의 필살기 (' + e.act + ', ' + A + ')');
      newGame('jangsu', null, 0, 'hard', 'normal', 5);
      show(null);
      ok(bossUlts(D, true).join() === '0.25' && bossUlts(BOSS.mabok, true).join() === (BOSS.mabok.m2 ? '0.25' : '0.5'), '⑤ 어려움');
    }
    /* ⑥ 막 보스 자리(원정)에서도 한 번 변한다. 필살기 60·25%와 상한 6%는 지금 그대로 */
    {
      let e = fresh({main: true});
      ok(!e.mid && hasPhase(e) && phases(e).length === 1, '⑥ 막 보스 자리에서도 변함');
      ok(e.ults.join() === '0.6,0.25', '⑥ 필살기 60·25% (' + e.ults + ')');
      bossMoreUlt(e);
      ok(e.ults.join() === '0.85,0.6,0.25', '⑥ 원정 상급은 85%에 한 번 더 (' + e.ults + ')');
      e = fresh({main: true, mods: {extraUlt: true}});
      ok(e.ults.join() === '0.85,0.6,0.25', '⑥ 액운 10 (' + e.ults + ')');
      e = fresh({main: true});
      e.hp = e.maxHp = 1e6;
      hurt(e, 1e9, 0, 0, 0, true);
      ok(near1(1e6 - e.hp, 1e6 * BOSS_CAP, 1), '⑥ 첫 모습 1초에 6% (' + (1e6 - e.hp) + ')');
      rest(e);
      e.hp = 5.9e5;
      run(0.05);
      ok(e.ulting && e.act === D.ult, '⑥ 60%에 필살기 (' + e.act + ')');
      e.hp = 4.9e5;
      run(0.05);
      ok(G.morph && !e.act, '⑥ 필살기 중에도 끊고 변신');
      run(1.15);
      ok(e.pn === 1 && e.ults.join() === '0.25' && !e.ulting, '⑥ 남은 필살기 25% (' + e.ults + ')');
      rest(e);
      run(1.1, () => rest(e));
      const h = e.hp;
      hurt(e, 1e9, 0, 0, 0, true);
      ok(near1(h - e.hp, 1e6 * BOSS_CAP, 1), '⑥ 둘째 모습도 1초에 6%까지, 모아 두지 않음 (' + (h - e.hp) + ')');
    }
    /* ⑦ 상한 10%: 매 장면 때려도 두 모습 저마다 5초쯤, 변신을 건너뛰지 않음 */
    {
      const e = fresh();
      e.hp = e.maxHp = 1e7;
      const T = [0, 0];
      let morphs = 0;
      const ms = morphStart;
      morphStart = q => {
        ms(q);
        morphs++;
      };
      run(30, () => {
        rest(e);
        e.first = null;
        if (e.dead) return false;
        if (!G.morph) {
          T[e.pn || 0] += 1 / 60;
          hurt(e, 1e9, 0, 0, 0, true);
        }
      });
      morphStart = ms;
      ok(morphs === 1 && T[0] > 3.9 && T[0] < 5.2 && T[1] > 3.9 && T[1] < 5.2, '⑦ 한 번 변하고 ' + T.map(v => v.toFixed(2)).join(' · ') + '초');
    }
    /* ⑧ 쉬움: 목록 맨 앞(새 기술)부터 차례로 */
    {
      const e = fresh({diff: 'easy'});
      ok(G.mods.bossOrder, '⑧ 쉬움은 차례대로');
      rest(e);
      e.hp = e.maxHp * 0.49;
      run(1.15);
      const O = [],
        all = e.skills.slice();
      ok(all[0] === 'foxOrbs', '⑧ 맨 앞이 새 기술 (' + all + ')');
      for (let k = 0; k < all.length; k++) {
        let t = 0;
        while (!e.act && t < 9) {
          run(1 / 60);
          t += 1 / 60;
        }
        O.push(e.act);
        e.act = null;
        e.cd = 0;
      }
      ok(O.join() === all.join(), '⑧ 처음부터 차례로 (' + O + ' / ' + all + ')');
    }
    /* ⑨ 끝없는 밤에서도 똑같이 */
    {
      const e = fresh({loop: 1});
      rest(e);
      e.hp = e.maxHp * 0.49;
      run(1.15);
      ok(e.pn === 1, '⑨ 끝없는 밤에서도 변함');
    }
    /* ⑩ 남지 않음 */
    {
      const start = () => {
        const e = fresh();
        rest(e);
        e.hp = e.maxHp * 0.49;
        run(0.3);
        return e;
      };
      let e = start();
      ok(G.morph, '⑩ 준비');
      newGame('seonbi', null, 0, 'normal', 'normal');
      show(null);
      ok(!G.morph, '⑩ 새 출정');
      e = start();
      nextStage();
      ok(!G.morph, '⑩ 다음 막');
      e = start();
      kill(e);
      quiet();
      update(1 / 60);
      ok(!G.morph && !G.mid && G.midDone, '⑩ 변신하는 중에 쓰러지면 (' + !!G.morph + ')');
      meta.tale.frag = {woochi: 3, jiha: 3, bari: 3};
      taleStart('woochi');
      show(null);
      G.morph = {e: {}, t: 1, to: {}, n: 1};
      taleAct(1);
      ok(!G.morph, '⑩ 설화 막 넘김');
    }
    /* 이름 */
    {
      const e = fresh();
      ok(bossName(e) === EN[ID].n, '이름: 첫 모습은 원래 이름');
      e.pn = 1;
      ok(bossName(e) === '시험 둘', '이름: 둘째 모습');
      e.taleN = '설화의 역신';
      ok(bossName(e) === '설화의 역신', '이름: 설화 보스는 설화 이름');
    }
  }
  cut();
  if (KEEP) D.m2 = KEEP;
}
console.log(fails.length ? 'FAIL | ' + fails.join(' | ') : 'PASS mid_phase');
if (fails.length) process.exitCode = 1;
