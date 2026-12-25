// v23.6 새 기술 시험이 함께 쓰는 검사 (boss_helpers.js 뒤에 붙인다). fails · ok는 시험 파일의 것을 쓴다
const KIT = (() => {
  const isLine = w => w.kind === 'line',
    isArc = w => w.kind === 'arc',
    isDot = w => !w.kind,
    eq = (a, b, m, d = 0.03) =>
      ok(Math.abs(a - b) <= d, m + ': ' + (+a).toFixed(3) + ' (설계 ' + (+b).toFixed(3) + ')'),
    /* 물결마다의 때. gaps = 수 하나 또는 차례대로 */
    times = (W, first, gaps, m) => {
      let t = first;
      W.forEach((g, i) => {
        eq(g[0].at, t, m + ' ' + (i + 1) + '번째 때');
        t += typeof gaps === 'number' ? gaps : gaps[i] || 0;
      });
    },
    mid = w => [w.x + (Math.cos(w.a) * w.len) / 2, w.y + (Math.sin(w.a) * w.len) / 2],
    end = w => [w.x + Math.cos(w.a) * w.len, w.y + Math.sin(w.a) * w.len],
    /* 줄 w가 점 p에서 옆으로 얼마나 떨어졌나 */
    side = (w, p) => -Math.sin(w.a) * (p.x - w.x) + Math.cos(w.a) * (p.y - w.y),
    gap = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]),
    turn = (a, c) => Math.atan2(Math.sin(a - c), Math.cos(a - c)),
    sorted = (A, f) => A.slice().sort((p, q) => f(p) - f(q)),
    size = (w, h, scale = 'mid') => {
      innerWidth = w;
      innerHeight = h;
      meta.set.scale = scale;
      resize();
    },
    /* 화면 반폭과 반높이. 시험의 W(물결)와 게임의 W(화면 폭)가 헷갈리지 않게 */
    half = () => [W / 2, H / 2],
    /* 화면: 「크게」로 둔 휴대폰(반폭 97칸, 가장 좁다) · 폭 412 휴대폰 · 눕힌 휴대폰 · PC · 「크게」로 둔 PC(반높이 90칸, 가장 낮다) */
    VIEWS = [
      [390, 844, 'big'],
      [412, 915],
      [844, 390],
      [1280, 720],
      [1280, 720, 'big']
    ],
    foe = (id, ...a) => (MST[id] ? midStage : bossStage)(id, ...a),
    /* 기술이 끊긴 뒤에 남아 있으면 안 되는 것 */
    held = e =>
      [
        [G.tie, '묶임'],
        [G.nameCall, '이름'],
        [G.lamp, '등불'],
        [G.wind, '바람'],
        [G.pull, '당김'],
        [e.dash || e.at, '질주'],
        [e.lp, '뜀'],
        [e.hop > 0, '떠 있음'],
        [e.inv, '무적'],
        [e.hidden, '숨음'],
        [e.tw, '짝'],
        [e.sp, '띠'],
        [G.ebul.some(q => q.hold && q.life > 0), '붙어 있던 탄'],
        [G.bits.some(f => f.hold) && !e.act, '붙어 있던 물건']
      ]
        .filter(q => q[0])
        .map(q => q[1]),
    strewn = () => [G.ebul.length, G.warns.filter(w => !w.friendly).length, G.ezones.length, G.bits.length];

  /* NEW = {기술: [보스, 모습]} · SPEC = {기술: k => 숫자 검사}. 기술마다 다른 것은 o[기술]:
     max 끝나는 시간의 위쪽 끝 · mul 경고 피해의 배수 · easy(L, q) 쉬움 비율 재는 법 · late 늦게 알아챌 때의 선 · body 몸으로 부딪히는 것이 곧 기술 */
  function suite(NEW, SPEC, o = {}) {
    const slow = process.env.SHOW;
    for (const k in NEW) {
      const [id, pn] = NEW[k],
        O = o[k] || {},
        st = BST[id] ?? MST[id][0],
        D = 14 + 6 * st,
        S = 8 + 3.5 * st,
        Z = 6 + 3 * st,
        log = (seed, diff, q) => skillLog(foe(id, pn, seed, {diff}), k, {max: 18, ...q}),
        n0 = fails.length;
      SPEC[k](k, D);
      if (fails.length > n0 + 3) fails.splice(n0 + 3); // 하나가 틀리면 줄줄이 틀리므로 앞의 셋만
      /* ② 끝나고, 남는 것이 없음 · 피해는 지금 식 */
      const L = log(11);
      ok(L.end !== null && L.end <= (O.max || 12), '② ' + k + ' ' + (O.max || 12) + '초 안에 끝남 (' + L.end + ')');
      ok(!L.nan, '② ' + k + ' 자리에 NaN ' + L.nan);
      ok(!L.left.some(Boolean), '② ' + k + ' 끝나고 5초쯤 뒤 남은 탄·경고·장판·등불·물건 ' + L.left);
      const mul = O.mul || [1];
      ok(
        L.w.every(w => !w.dmg || mul.some(m => Math.abs(w.dmg - D * m) < 0.01)),
        '① ' + k + ' 경고 피해는 지금 식의 ' + mul + '배 (' + [...new Set(L.w.map(w => (w.dmg / D).toFixed(2)))] + ')'
      );
      ok(L.b.every(b => Math.abs(b.dmg - S) < 0.01), '① ' + k + ' 탄 피해는 지금 식');
      ok(L.z.every(z => (z.q.slow ? !z.dmg : z.dmg === Z)), '① ' + k + ' 장판 피해는 지금 식');
      ok(
        L.w.every(w => (w.thin ? !w.dmg : true) && (isLine(w) && !w.dmg ? w.thin : true)),
        '① ' + k + ' 다치지 않는 줄은 점선, 점선은 다치지 않음'
      );
      ok(L.bits <= 80, '② ' + k + ' 물건 ' + L.bits + '개');
      /* 쉬움: 예고와 사이가 1.3배 */
      const q = log(11, 'easy');
      if (O.easy) O.easy(L, q);
      else {
        const A = waves(L.w),
          B = waves(q.w),
          n = Math.min(A.length, B.length) - 1;
        eq(B[0][0].max / A[0][0].max, 1.3, '① ' + k + ' 쉬움 예고', 0.02);
        if (n > 0) eq((B[n][0].at - B[0][0].at) / (A[n][0].at - A[0][0].at), 1.3, '① ' + k + ' 쉬움 사이', 0.05);
      }
      /* ④ 달려드는 줄은 보스의 몸보다 좁지 않다 */
      {
        const need = MST[id] ? 22 : 28;
        let bad = 0,
          n = 0,
          last = null;
        log(7, 'normal', {
          after: 0,
          see: (t, e) => {
            if (e.dash && e.dash !== last) {
              last = e.dash;
              n++;
              const w = L7.find(w => gap([w.x, w.y], [last.x, last.y]) < 1 && Math.abs(turn(w.a, last.a)) < 0.01);
              if (!w || w.w < need || w.len < last.len - 0.5) bad++;
            }
          },
          drive: () => {
            L7 = G.warns.filter(w => isLine(w) && w.dmg).concat(L7).slice(0, 60);
          }
        });
        L7 = [];
        ok(!bad, '④ ' + k + ' 예고한 줄보다 넓게 달려듦 ' + bad + '/' + n);
      }
      /* ⑤ 도중에 끊김: 변신 · 필살기 · 쓰러짐 · 부적 */
      {
        const why = {변신: 0, 필살기: 0, 쓰러짐: 0, 부적: 0},
          msg = {};
        for (const how in why)
          for (let t = 0.1; t < L.end + 0.2; t += how === '부적' ? 1 : 0.25) {
            if (how === '변신' && !phases(foe(id, pn, 3))[pn]) break;
            const e = foe(id, pn, 3),
              P = G.P;
            e.act = k;
            BSK[k].start(e);
            for (let i = 0; i < t * 60 && e.act; i++) {
              P.iframe = 1e9;
              steer2(Math.cos(i / 40), Math.sin(i / 40));
              e.cd = 1e9;
              bossStep(e);
            }
            joy = null;
            let left = [];
            if (how === '변신') {
              morphStart(e);
              left = held(e).concat(strewn().some(Boolean) ? '흩어진 것 ' + strewn() : []);
              G.morph = null;
            } else if (how === '쓰러짐') {
              kill(e); // 쓰러진 보스는 판에서 빠지므로 제 몸의 것(질주·뜀)은 보지 않는다
              left = held({tw: e.tw, sp: e.sp});
              if (MST[id]) {
                /* 중간 보스가 쓰러져도 막은 이어지므로 이미 던진 것은 남는다. 새로 생기는 것은 없어야 한다 */
                const all = () => [...G.ebul, ...G.ezones, ...G.warns],
                  had = new Set(all());
                for (let i = 0; i < 100; i++) {
                  P.iframe = 1e9;
                  bossStep(e);
                  if (all().some(q => !had.has(q) && !(O.after && O.after(q)))) left.push('쓰러진 뒤에 새로 생김');
                }
                if (G.bits.some(f => f.hold)) left.push('붙어 있던 물건');
              } else {
                if (strewn().some(Boolean)) left.push('흩어진 것 ' + strewn());
                P.iframe = 0;
                for (let i = 0; i < 60; i++) if (bossStep(e)) left.push('쓰러진 뒤에 다침');
              }
            } else if (how === '필살기') {
              if (!e.act) continue;
              e.ults = [1];
              P.iframe = 1e9;
              if (e.mid) e.def.ult = e.def.ult || k;
              const s0 = toastUlt;
              let at = null;
              toastUlt = (...a) => ((at = held(e)), s0(...a));
              bossStep(e);
              toastUlt = s0;
              left = at || ['필살기로 안 넘어감'];
              /* 끊긴 기술의 예고가 뒤늦게 보스를 움직이거나 무엇을 걸지 않는다 */
              e.act = null;
              e.ulting = false;
              for (let i = 0; i < 150; i++) {
                P.iframe = 1e9;
                e.cd = 1e9;
                bossStep(e);
                left.push(...held(e).map(s => '나중에 ' + s));
              }
            } else {
              P.maxHp = 100;
              P.hp = 1;
              P.revive = 1;
              P.iframe = 0;
              damagePlayer(1e6);
              left = [G.tie && '묶임', G.nameCall && '이름', G.lamp && '등불', G.ebul.length && '탄'].filter(Boolean);
              P.maxHp = 1e9;
              let n = 0;
              while (e.act && n++ < 1200) {
                P.iframe = 1e9;
                e.cd = 1e9;
                bossStep(e);
              }
              if (e.act) left.push('되살아난 뒤 기술이 끝나지 않음');
              for (let i = 0; i < 30; i++) (P.iframe = 1e9), (e.cd = 1e9), bossStep(e);
              left.push(...held(e));
            }
            if (left.length) {
              why[how]++;
              msg[how] = msg[how] || t.toFixed(2) + '초: ' + [...new Set(left)].join('·');
            }
          }
        for (const how in why) ok(!why[how], '⑤ ' + k + ' ' + how + '(으)로 끊긴 뒤 남음 ' + why[how] + '번 (' + msg[how] + ')');
      }
      /* ⑥ 물건은 보이기만 한다 */
      {
        const play = () => {
            const e = foe(id, pn, 21),
              L = skillLog(e, k, {max: 18, after: 0.5, drive: t => steer2(Math.cos(t), Math.sin(t))});
            return [G.P.x.toFixed(4), G.P.y.toFixed(4), e.x.toFixed(4), L.w.length, L.b.length, rand().toFixed(6)].join('/');
          },
          b0 = bBit,
          a = play();
        bBit = () => {};
        const c = play();
        bBit = b0;
        ok(a === c, '⑥ ' + k + ' 물건을 그리지 않아도 같은 판');
      }
      /* ③ 보고 피하면 덜 맞고, 늦어도 견딜 만하고, 막 걸으면 맞는다 */
      const a = duelAvg(id, pn, k, 1, 8),
        s = duelAvg(id, pn, k, 2, 8),
        c = duelAvg(id, pn, k, 0, 4, 30, {ghost: !O.body}),
        lim = O.lim || (MST[id] ? 1 : 1.5),
        late = O.late || 2;
      if (slow)
        console.log(k.padEnd(16), '피함', a.hits.toFixed(2), '늦게', s.hits.toFixed(2), '막 걸음(몸 빼고)', c.hits.toFixed(2), '끝', L.end.toFixed(2));
      ok(a.hits <= lim, '③ ' + k + ' 보고 피하면 10초에 ' + lim + '번까지 (' + a.hits.toFixed(2) + ')');
      ok(s.hits <= late, '③ ' + k + ' 0.4초 늦게 알아채도 ' + late + '번까지 (' + s.hits.toFixed(2) + ')');
      ok(c.hits >= 1, '③ ' + k + ' 막 걸으면 맞음 (' + c.hits.toFixed(2) + ')');
    }
  }
  let L7 = [];
  return {isLine, isArc, isDot, eq, times, mid, end, side, gap, turn, sorted, size, half, VIEWS, foe, held, strewn, suite};
})();
