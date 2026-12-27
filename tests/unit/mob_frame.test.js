// v23.11 졸개의 장면 고르기와 그리는 차례: 자세 다섯 갈래, 걷기, 보는 쪽, 겹칠 때의 차례, 그림자, 돌진 표시, 발 자리. 그리기는 읽기만 한다
// 설계: docs/superpowers/specs/2026-12-27-small-foes-design.md §4·6
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
// @include tests/lib/tale_helpers.js
{
  const has = typeof mobPose === 'function' && typeof mobFrame === 'function' && typeof foesInOrder === 'function';
  ok(has, '장면 고르기(mobPose·mobFrame·foesInOrder)가 없음');
  if (has) {
    const board = () => {
        newGame('seonbi', null, 0, 'normal', 'normal', 7);
        show(null);
        G.queue.length = 0;
        G.enemies.length = 0;
        G.weapons.length = 0;
        G.time = 1;
      },
      put = (id, dx, dy = 0, o = {}) => Object.assign(spawnEnemy(id, G.P.x + dx, G.P.y + dy, {novr: 1}), o),
      pose = (id, dx, o) => {
        G.enemies.length = 0;
        return mobPose(put(id, dx, 0, o));
      },
      eq = (a, b2, m) => ok(a === b2, `${m}: ${a} (바람 ${b2})`);
    board();
    /* ① 자세 */
    eq(pose('baekyeou', 100, {}), 0, '① 돌진: 걷는 동안');
    eq(pose('baekyeou', 100, {cs: 'wind'}), 2, '① 돌진: 힘을 모으는 동안');
    eq(pose('baekyeou', 100, {cs: 'dash'}), 3, '① 돌진: 달려드는 동안');
    eq(pose('baekyeou', 8, {cs: null}), 0, '① 돌진하는 요괴는 가까워도 걷기');
    for (const [ct, want] of [
      [0.31, 0],
      [0.29, 2],
      [0, 2],
      [2.56, 2],
      [2.54, 0],
      [1.4, 0]
    ])
      eq(pose('changgwi', 100, {ct}), want, '① 던지기 ct ' + ct);
    eq(pose('changgwi', 190, {ct: -1.5}), 0, '① 사거리 밖에서 기다리면 걷기');
    eq(pose('changgwi', 176, {ct: -1.5}), 2, '① 벼르던 것은 사거리에 들기 조금 앞서 던지는 자세');
    eq(pose('changgwi', 176, {ct: 0.4}), 0, '① 아직 던질 때가 아니면 걷기');
    eq(pose('changgwi', 169, {ct: 0.1}), 2, '① 사거리 안에서 던지기 직전');
    eq(pose('changgwi', 100, {}), 0, '① 갓 나온 요괴(ct 없음)');
    eq(pose('ieoin', 100, {ct: 0.36}), 0, '① 뛰기: 땅에 있는 동안');
    eq(pose('ieoin', 100, {ct: 0.35}), 2, '① 뛰기: 뛰어오른 동안');
    eq(pose('sikinchung', 100, {hp: 50, maxHp: 100}), 0, '① 갈라짐: 절반');
    eq(pose('sikinchung', 100, {hp: 49, maxHp: 100}), 2, '① 갈라짐: 절반 아래');
    for (const id of ['gwihwa', 'kkeomeok', 'dokkaebi', 'gwigok', 'gomsaekki']) {
      eq(pose(id, 25), 2, '① 덤비기 25칸 ' + id);
      eq(pose(id, 27), 0, '① 걷기 27칸 ' + id);
    }
    for (const [id, o] of [
      ['baekyeou', {cs: 'dash'}],
      ['changgwi', {ct: 0.1}],
      ['dokkaebi', {}]
    ])
      eq(pose(id, 10, {...o, frz: 1}), 0, '① 얼면 멈춤 ' + id);
    /* ① 실제로 다가오게 하면: 첫 탄도 던지는 자세를 보이고 나서 나온다 */
    for (const id of ['changgwi', 'ineo', 'songaksi', 'golsaeng', 'haejungjo', 'bifang']) {
      board();
      const e = put(id, 230, 0),
        L = [];
      let shot = -1;
      for (let i = 0; i < 900 && shot < 0; i++) {
        Object.assign(G, {spawnT: 1e9, eliteT: 1e9, potT: 1e9});
        G.P.iframe = 9;
        G.queue.length = 0;
        L.push(mobPose(e));
        update(1 / 60);
        if (G.ebul.length) shot = i;
      }
      const lead = L.length - 1 - L.lastIndexOf(0);
      ok(shot > 60 && lead >= 9 && lead <= 60, `① ${id} 첫 탄(${(shot / 60).toFixed(1)}초) 앞의 자세 ${lead}장면`);
    }
    /* ② 걷기 */
    {
      const walk = (id, o = {}) => {
          G.enemies.length = 0;
          const e = put(id, 120, 0, {bob: 0.2, ...o}),
            L = [];
          for (let i = 0; i < 180; i++) {
            e.bob += 6 / 60;
            L.push(mobFrame(e));
          }
          return L;
        },
        turns = L => L.filter((v, i) => i && v !== L[i - 1]).length,
        a = walk('sikingyeon'),
        s = walk('honjwi'),
        z = walk('sikingyeon', {frz: 5});
      ok(
        a.every(v => v < 2) && turns(a) >= 9 && turns(a) <= 14,
        '② 걷기는 0·1을 0.26초쯤마다 (3초에 ' + turns(a) + '번)'
      );
      ok(turns(s) > turns(a) * 1.3, '② 떼는 더 잰걸음 (' + turns(s) + ' · ' + turns(a) + ')');
      ok(!turns(z), '② 얼면 걸음도 멈춤');
      const b2 = walk('sikingyeon', {bob: 1.9});
      ok(
        a.some((v, i) => v !== b2[i]),
        '② 저마다 걸음이 어긋남'
      );
      eq(eliteFrame(put('dokkaebi', 10)), 2, '② 그림을 고르는 곳(eliteFrame)이 졸개를 맡김');
    }
    /* ③④ 그리는 차례 · 그리기는 읽기만 */
    {
      board();
      const L = [
          put('dokkaebi', 30, 40),
          put('gumiho', 0, 5, {boss: true}),
          put('gwihwa', -30, -40),
          put('heukho', 20, -20, {elite: true}),
          put('kkeomeok', 10, 0),
          put('dokkaebi', 0, 40)
        ],
        [a, bs, c, el, d, f] = L,
        O = foesInOrder();
      ok(
        O.length === 6 && O[0] === c && O[1] === d && O[2] === a && O[3] === f,
        '④ 졸개는 위에서 아래로, 같은 줄이면 있던 차례 ' + O.map(e => e.kind)
      );
      ok(O[4] === bs && O[5] === el, '④ 엘리트와 보스는 뒤(위에 그림)에 있던 차례로');
      ok(G.enemies.length === 6 && G.enemies.every((e, i) => e === L[i]), '④ 싸움의 차례(G.enemies)는 그대로');
      const seen = [],
        d0 = drawSpr;
      drawSpr = (...q) => {
        seen.push(q[0]);
        return d0(...q);
      };
      const snap = () => JSON.stringify(G.enemies, (k, v) => (typeof v === 'number' && !isFinite(v) ? String(v) : v)),
        before = snap();
      render();
      ok(snap() === before, '③ 그리기가 요괴의 값을 바꿈');
      drawSpr = d0;
      const at = s => seen.indexOf(s),
        hk = at(ESPR2.heukho[eliteFrame(el)]);
      ok(
        hk > at(mobPic('dokkaebi', mobFrame(a))) && hk > at(mobPic('kkeomeok', mobFrame(d))),
        '④ 엘리트가 졸개 뒤에 그려짐'
      );
    }
    /* ⑧ 보스의 분신은 졸개의 이름만 빌린다: 제 그림을 쓰고, 보스처럼 졸개 위에 그린다 */
    {
      board();
      const c = put('baekyeou', 60, -30, {}),
        q = Object.assign(
          spawnEnemy('baekyeou', G.P.x - 60, G.P.y - 40, {clone: true, spr: 'gumiho_s', sc: 1, big: true}),
          {
            mode: 'tele',
            mt: 0.9
          }
        ),
        L = [],
        d0 = drawSpr;
      drawSpr = (...a) => {
        L.push(a[0]);
        return d0(...a);
      };
      render();
      drawSpr = d0;
      ok(L.includes(ESPR.gumiho_s), '⑧ 분신이 제 그림이 아님');
      ok(L.filter(s => ESPR2.baekyeou.includes(s)).length === 1, '⑧ 진짜 백여우는 새 그림');
      ok(foesInOrder().join && foesInOrder()[1] === q && foesInOrder()[0] === c, '⑧ 분신은 졸개 위에');
      ok(!q.left && !c.left && mobFlip(q) === false && mobFlip(c) === true, '⑧ 분신도 졸개처럼 퇴마사를 본다'); // v23.12 예전에는 거꾸로 뒤집혔다(ally_windows가 화면으로 본다)
    }
    /* ⑨ 요괴 탄에는 어두운 테: 빛깔이 또렷한 졸개들 위에서도 묻히지 않는다. 테를 먼저, 탄을 그 위에 */
    {
      board();
      G.ebul.push({x: G.P.x + 40, y: G.P.y, vx: 0, vy: 0, r: 2, dmg: 0, life: 99, col: '#ff5a8a'});
      const f0 = b.fillRect,
        L = [];
      b.fillRect = (...q) => L.push([b.fillStyle, ...q]);
      render();
      b.fillRect = f0;
      const i = L.findIndex(q => q[0] === '#ff5a8a'),
        cells = A => {
          const S = new Set();
          for (const [, x, y, w, h] of A)
            for (let X = x; X < x + w; X++) for (let Y = y; Y < y + h; Y++) S.add(X + ',' + Y);
          return S;
        },
        shot = cells(L.filter(q => q[0] === '#ff5a8a')),
        rim = cells(L.slice(0, i).filter(q => /^rgba\(18,4,12/.test(q[0]))),
        open = [...shot].filter(k => {
          const [X, Y] = k.split(',').map(Number);
          return [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1]
          ].some(([dx, dy]) => !shot.has(X + dx + ',' + (Y + dy)) && !rim.has(X + dx + ',' + (Y + dy)));
        });
      ok(shot.size === 12 && !open.length, `⑨ 탄 ${shot.size}칸 가운데 테가 없는 곳 ${open.length}`);
    }
    /* ⑩ 변종의 고리와 언 고리는 졸개를 다 그린 뒤에: 앞줄의 몸에 덮이지 않는다. 엘리트와 보스는 그 위에 */
    {
      board();
      const back = put('dokkaebi', 60, -10, {vr: 'iron'}),
        cold = put('gwihwa', 40, -6, {frz: 5}),
        front = put('sammokgu', 60, 0),
        el = put('heukho', 70, -4, {elite: true}),
        L = [],
        d0 = drawSpr,
        p0 = pxRing,
        s0 = b.stroke;
      drawSpr = (...q) => (L.push(['몸', q[1], q[2]]), d0(...q));
      pxRing = (...q) => (L.push(['고리', q[0], q[1]]), p0(...q));
      b.stroke = () => L.push(['획', b.strokeStyle]);
      render();
      drawSpr = d0;
      pxRing = p0;
      b.stroke = s0;
      const body = e => L.findIndex(q => q[0] === '몸' && q[1] === e.x && Math.abs(q[2] - e.y) < 6),
        ring = L.findIndex(q => q[0] === '고리' && q[1] === back.x && q[2] === back.y),
        ice = L.findIndex(q => q[0] === '획' && /143,211,255/.test(q[1]));
      ok(
        body(back) >= 0 && ring > body(front) && ring < body(el),
        `⑩ 변종 고리의 차례 ${ring} (앞줄 ${body(front)}, 엘리트 ${body(el)})`
      );
      ok(body(cold) >= 0 && ice > body(front) && ice < body(el), `⑩ 언 고리의 차례 ${ice}`);
      const n = L.length;
      Object.assign(back, {hidden: true});
      Object.assign(cold, {x: G.P.x + 5000});
      L.length = 0;
      pxRing = (...q) => L.push(q);
      render();
      pxRing = p0;
      ok(n > 4 && !L.some(q => q[0] === back.x && q[1] === back.y), '⑩ 숨은 것의 고리는 그리지 않음');
      /* 엘리트가 없는 판에서도 그리고, 언 엘리트의 고리는 제 몸 위에 */
      board();
      const lone = put('dokkaebi', 60, -10, {vr: 'venom'});
      L.length = 0;
      pxRing = (...q) => L.push(q);
      render();
      ok(L.filter(q => q[0] === lone.x && q[1] === lone.y).length === 1, '⑩ 졸개만 있을 때의 고리');
      Object.assign(lone, {vr: null, elite: true, kind: 'heukho', spr: 'heukho', frz: 5});
      L.length = 0;
      b.stroke = () => L.push(b.strokeStyle);
      render();
      pxRing = p0;
      b.stroke = s0;
      ok(L.filter(q => /143,211,255/.test(q)).length === 1, '⑩ 언 엘리트의 고리');
    }
    /* ⑬ 경고의 붉은 테는 「분위기 효과」를 끈 낮에도 커진 졸개들 위에 그린다(바닥은 발밑에) */
    for (const vfx of ['off', 'on']) {
      board();
      meta.set.vfx = vfx;
      put('dokkaebi', 40, 0);
      warn({x: G.P.x + 40, y: G.P.y, r: 26, t: 1, dmg: 5});
      const L = [],
        d0 = drawSpr,
        w0 = drawWarn;
      drawSpr = (...q) => (L.push('몸'), d0(...q));
      drawWarn = (w, p) => (L.push('경고' + p), w0(w, p));
      render();
      drawSpr = d0;
      drawWarn = w0;
      const m = L.indexOf('몸');
      ok(
        m > 0 && L.indexOf('경고1') < m && L.lastIndexOf('경고2') > m && !L.includes('경고0'),
        `⑬ 분위기 ${vfx}: ${L}`
      );
    }
    meta.set.vfx = 'on';
    /* ⑫ 피해 숫자는 커진 몸의 얼굴이 아니라 머리께에서 솟는다 */
    {
      board();
      meta.set.nums = true;
      const top = (id, k = 1) => {
        meta.set.ent = k;
        entOff = false;
        resize();
        const e = put(id, 60, 0, {hp: 1e6, maxHp: 1e6, inv: 0});
        G.fx.length = 0;
        hurt(e, 5);
        const q = G.fx.find(f => f.t === 'num');
        meta.set.ent = 1;
        resize();
        return q ? (e.y - q.y) / (ESPR[id].hgt * (k === 2 ? 1.5 : 1)) : -1;
      };
      for (const id of ['baekduyacha', 'changgwi', 'honjwi', 'gwihwa'])
        for (const k of [1, 2]) {
          const t = top(id, k);
          ok(t > 0.75 && t < 1.05, `⑫ ${id}(크기 ${k})의 숫자가 키의 ${Math.round(t * 100)}%에서`);
        }
    }
    /* ⑤ 보는 쪽 · ⑥ 표시 · ⑦ 발 자리와 그림자 */
    {
      const shots = (id, dx, o, k = 1) => {
          board();
          meta.set.ent = k;
          entOff = false;
          resize();
          const e = put(id, dx, 6, {bob: 0.4, ...o}),
            L = [],
            img = [],
            box = [],
            mark = [],
            d0 = drawSpr,
            i0 = b.drawImage,
            r0 = b.rect,
            f0 = b.fillRect;
          drawSpr = (...q) => {
            L.push(q);
            return d0(...q);
          };
          b.drawImage = (...q) => img.push(q);
          b.rect = (...q) => box.push(q);
          b.fillRect = (...q) => {
            if (b.fillStyle === 'rgba(255,90,60,0.5)') mark.push(q);
          };
          G.time = 1 / 24; // 표시가 켜지는 때(1초에 열두 번 깜빡임)
          if (Math.floor(G.time * 12) % 2 === 0) G.time = 1.6 / 12;
          const ek = entK(e);
          render();
          drawSpr = d0;
          b.drawImage = i0;
          b.rect = r0;
          b.fillRect = f0;
          meta.set.ent = 1;
          resize();
          const S = ESPR2[id],
            s = S.find(q => L.some(a => a[0] === q)),
            a = L.find(q => q[0] === s),
            im = img.find(q => q.length > 4 && [s.n, s.f, s.h, s.hf].includes(q[0])); // 처음 만들 때 옮겨 그리는 것은 뺀다
          return {e, s, a, im, box, mark, ek};
        },
        flip = (id, dx, o) => !!shots(id, dx, o).a[3];
      eq(flip('dokkaebi', 60, {vx: -1}), true, '⑤ 오른쪽에 선 요괴는 왼쪽을 봄');
      eq(flip('dokkaebi', -60, {vx: 1}), false, '⑤ 왼쪽에 선 요괴는 오른쪽을 봄');
      eq(flip('changgwi', 50, {vx: 0.6, ct: 0.1}), true, '⑤ 물러나며 던질 때도 퇴마사를 봄');
      eq(flip('baekyeou', 20, {vx: 1, cs: 'dash', cdx: 1}), false, '⑤ 달려 지나치면 달리는 쪽을 봄');
      eq(flip('baekyeou', 20, {vx: 0, cs: 'dash', cdx: -1, frz: 1}), true, '⑤ 달리다 얼어도 달리던 쪽');
      eq(flip('baekyeou', 60, {vx: 0, cs: 'wind', cdx: 0.9}), false, '⑤ 웅크리면 달려들 쪽을 봄(그사이 지나쳐도)');
      /* 쓰러진 몸도 살아서 보던 쪽 그대로 */
      for (const [id, dx, o] of [
        ['sikingyeon', 60, {vx: -1}],
        ['sikingyeon', -60, {vx: 1}],
        ['sikingyeon', 60, {vx: 0, frz: 1}],
        ['sikingyeon', -60, {vx: 0, frz: 1}],
        ['haejungjo', 60, {vx: 0.6, ct: 0.1}],
        ['haejungjo', -60, {vx: -0.6, ct: 0.1}],
        ['baekyeou', 60, {vx: 0, cs: 'wind', cdx: -1}],
        ['baekyeou', 60, {vx: 0, cs: 'dash', cdx: 1, frz: 1}]
      ]) {
        const see = flip(id, dx, o);
        board();
        meta.set.vfx = 'on';
        meta.set.gore = 'on';
        const e = put(id, dx, 6, o);
        G.fallen.length = 0;
        trFall(e);
        ok(
          G.fallen.length === 1 && !!G.fallen[0].flip === see,
          `⑤ 쓰러진 ${id} ${dx} ${JSON.stringify(o)}: 산 몸 ${see} · 누운 몸 ${G.fallen[0] && G.fallen[0].flip}`
        );
      }
      eq(flip('gwihwa', 40, {vx: 0.3}), true, '⑤ 흔들리며 와도 퇴마사를 봄');
      /* 걸음에 맞추어 한 칸 들썩인다: 딛는 장면(0)에서는 땅에, 발을 모으는 장면(1)에서는 한 칸 위 */
      for (const bob of [0.4, 1.9, 3.5, 5.1]) {
        const {e, a} = shots('sikingyeon', 90, {bob});
        eq(a[2] - e.y, a[0] === ESPR2.sikingyeon[1] ? -1 : 0, `② 들썩임이 걸음과 맞음 (${bob})`);
      }
      {
        const {e, s, mark} = shots('seogeo', 90, {cs: 'wind'});
        ok(
          mark.length === 1 && mark[0][1] + mark[0][3] <= Math.round(e.y) - s.hgt,
          '⑥ 돌진 표시가 머리 위 ' + JSON.stringify(mark)
        );
      }
      for (const k of [1, 2])
        for (const sc of [1, 0.8]) {
          const {e, s, im, box, ek} = shots('jaeng', 90, {sc}, k),
            esc = sc * ek,
            foot = im[2] + im[4] - s.pad * esc;
          ok(ek === (k === 2 ? 1.5 : 1), '⑦ 크기 설정 ' + ek); // 「2배」에서도 1.5배까지: 퇴마사와 같은 규칙
          ok(Math.abs(foot - e.y) <= 1.6, `⑦ 발 자리 ${foot.toFixed(1)} · 땅 ${e.y} (크기 ${k}, 배율 ${sc})`);
          ok(Math.abs(im[1] + im[3] / 2 - e.x) <= 1, `⑦ 가운데 (크기 ${k}, 배율 ${sc})`);
          const sh = box.find(q => q[3] === 2);
          ok(
            sh && sh[2] >= s.w * 0.55 * esc && sh[2] <= s.w * esc,
            `⑦ 그림자 너비 ${sh && sh[2]} (그림 ${(s.w * esc).toFixed(1)})`
          );
        }
    }
  }
}
if (fails.length) {
  console.log('FAIL mob_frame\n  ' + fails.join('\n  '));
  process.exitCode = 1;
} else console.log('PASS mob_frame');
