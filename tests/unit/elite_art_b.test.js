// v23.6 제6~10막 엘리트 열의 새 그림(과 다시 일어선 삼두구미): 크기, 세 장면, 행동 장면이 나오는 때, 보는 쪽, 쓰러진 모습. 규칙은 그대로
// 설계: docs/superpowers/specs/2026-12-25-6to10-design.md §5·6
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
// @include tests/lib/tale_helpers.js
{
  const IDS = ['sadu', 'yeogwi', 'daein', 'heukryong', 'cheongu', 'keunmegi', 'taejagwi', 'samdugumi', 'yeongno', 'hwama'],
    ALL = [...IDS, 'samdugumi2'],
    none = ALL.filter(id => !newElite(id));
  ok(!none.length, '새 엘리트 그림 없음 ' + none);
  if (!none.length) {
    const fresh = (id, o = {}) => {
        newGame('seonbi', null, 0, 'normal', 'normal', 7);
        show(null);
        G.queue.length = 0;
        G.stage = STAGES.findIndex(s => s.elite === id || s.elite2 === id);
        G.st = 30;
        G.enemies.length = 0;
        G.weapons.length = 0;
        god();
        const e = spawnEnemy(id, G.P.x + (o.dx === undefined ? 60 : o.dx), G.P.y + (o.dy || 0));
        e.elite = true;
        e.hp = e.maxHp = 1e6;
        e.et = 2;
        return e;
      },
      quiet = () => {
        G.queue.length = 0;
        G.spawnT = G.eliteT = G.potT = 1e9;
        G.anom = G.trace = G.shrine = G.dk = null;
        G.skyAt = G.tmAt = undefined;
        G.P.hp = G.P.maxHp;
        G.P.iframe = 1e9;
      },
      draws = f => {
        const L = [],
          d0 = drawSpr;
        drawSpr = (...a) => {
          L.push(a);
          return d0(...a);
        };
        f();
        drawSpr = d0;
        return L;
      },
      of = id => draws(render).filter(a => [0, 1, 2, 3].some(k => (k < 3 || id === 'hwama') && a[0] === elitePic(id, k)));
    /* ① 칠한 크기 · 서로 다름 · 잘린 곳 없음 */
    let last = null;
    const pc = pxCanvas,
      watch = on =>
        (pxCanvas = on
          ? (m, w, h) => {
              last = {m, w, h};
              return pc(m, w, h);
            }
          : pc);
    {
      const all = {};
      watch(true);
      for (const id of ALL)
        for (const f of id === 'hwama' ? [0, 1, 2, 3] : [0, 1, 2]) {
          ELITE_ART[id](f);
          const {m, w, h} = last,
            X = [],
            Y = [],
            E = [];
          m.forEach((q, i) => {
            if (q) {
              X.push(i % w);
              Y.push((i / w) | 0);
            }
          });
          const sw = Math.max(...X) - Math.min(...X) + 1,
            sh = Math.max(...Y) - Math.min(...Y) + 1,
            key = m.join();
          ok(sw >= 28 && sw <= 66 && sh >= 27 && sh <= 61, `① ${id} ${f} 칠한 크기 ${sw}×${sh}`);
          for (let x = 0; x < w; x++) E.push(m[x], m[(h - 1) * w + x]);
          for (let y = 0; y < h; y++) E.push(m[y * w], m[y * w + w - 1]);
          ok(new Set(E.filter(Boolean)).size <= 1, `① ${id} ${f} 가장자리에서 잘림`);
          ok(!all[key], `① ${id} ${f} = ${all[key]} 같은 그림`);
          all[key] = id + f;
        }
      watch(false);
    }
    /* ② 태자귀의 얼굴은 빛뿐이다: 얼굴 자리에 눈·코·입의 어두운 점이 없다 */
    {
      watch(true);
      ELITE_ART.taejagwi(0);
      watch(false);
      const {m, w} = last,
        white = m.map((q, i) => (q === '#ffffff' ? i : -1)).filter(i => i >= 0),
        ys = white.map(i => (i / w) | 0),
        lum = q => {
          const n = parseInt(q.slice(1), 16);
          return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11;
        },
        top = Math.min(...ys.filter(y => y > 8)),
        face = [];
      for (let y = top + 2; y < top + 9; y++) {
        const row = white.filter(i => ((i / w) | 0) === y).map(i => i % w);
        if (row.length > 3) for (let x = Math.min(...row); x <= Math.max(...row); x++) face.push(m[y * w + x]);
      }
      ok(face.length > 30 && face.every(q => q && lum(q) > 150), '② 태자귀의 얼굴은 빛 (' + face.length + '칸, 가장 어두운 ' + Math.min(...face.map(q => (q ? lum(q) : 0))).toFixed(0) + ')');
    }
    /* ③ 행동 장면: 제 행동이 있는 것은 그 행동 동안 */
    {
      const WHEN = {yeogwi: 'breath', heukryong: 'swallow', keunmegi: 'tide', hwama: 'flare'},
        go = {heukryong: q => (q.xT = 0.05), keunmegi: q => ((q.tT = 0.05), (q.tPh = 0))};
      for (const id in WHEN) {
        const e = fresh(id, {dx: 90});
        if (go[id]) go[id](e);
        let on = 0,
          bad = 0;
        for (let i = 0; i < 60 * 5; i++) {
          quiet();
          update(1 / 60);
          if (modal) show(null);
          const f = eliteFrame(e);
          if (e.eact === WHEN[id]) on++;
          if ((f === 2) !== (e.eact === WHEN[id])) bad++;
        }
        ok(on > 10 && !bad, '③ ' + id + ' 「' + WHEN[id] + '」 동안에만 행동 장면 (' + on + '장면, 어긋남 ' + bad + ')');
      }
      /* 드므의 물에 젖은 화마는 불꽃 날개를 펴지 않고 움츠린다 */
      const e = fresh('hwama');
      e.eact = 'wet';
      e.wetT = 0.2;
      ok(eliteFrame(e) === 3, '③ 젖은 화마는 움츠린 장면 (' + eliteFrame(e) + ')');
      ok(draws(render).some(a => a[0] === elitePic('hwama', 3)), '③ 움츠린 장면이 그려짐');
    }
    /* ④ 탄만 뿌리는 다섯은 뿌리기 0.35초 전부터 0.3초 뒤까지 */
    for (const id of ['sadu', 'daein', 'cheongu', 'taejagwi', 'yeongno']) {
      const e = fresh(id, {dx: 90});
      let t = 0,
        shot = null;
      const S = [];
      for (let i = 0; i < 60 * 4; i++) {
        quiet();
        const n = G.ebul.length;
        update(1 / 60);
        t += 1 / 60;
        if (modal) show(null);
        if (G.ebul.length > n && shot === null) shot = t;
        S.push([t, eliteFrame(e)]);
      }
      const T = S.filter(q => q[1] === 2 && Math.abs(q[0] - shot) < 1).map(q => q[0] - shot);
      ok(shot !== null && Math.abs(Math.min(...T) + 0.35) < 0.04 && Math.abs(Math.max(...T) - 0.3) < 0.04, '④ ' + id + ' 탄 앞뒤 (' + Math.min(...T).toFixed(2) + '~' + Math.max(...T).toFixed(2) + ')');
      const q = fresh(id);
      q.elite = false;
      q.et = 0.1;
      ok(eliteFrame(q) !== 2, '④ ' + id + ' 엘리트가 아니면 걷는 장면만');
    }
    /* ④ 삼두구미: 가까이 덤빌 때 앞발을 들고, 다시 일어나 성난 뒤에는 세 갈래 탄 앞뒤에 든다 */
    {
      const e = fresh('samdugumi', {dx: 90});
      G.time = 0.1;
      ok(eliteFrame(e) !== 2, '④ 삼두구미 멀면 걷는 장면');
      e.x = G.P.x + 25;
      ok(eliteFrame(e) === 2, '④ 삼두구미 가까우면 앞발을 듦');
      e.hp = 1;
      kill(e);
      let shot = null,
        t = 0;
      const S = [];
      for (let i = 0; i < 60 * 5; i++) {
        quiet();
        e.x = G.P.x + 100;
        e.y = G.P.y;
        const n = G.ebul.length;
        update(1 / 60);
        t += 1 / 60;
        if (G.ebul.length > n && shot === null) shot = t;
        S.push([t, eliteFrame(e)]);
      }
      const T = S.filter(q => q[1] === 2 && Math.abs(q[0] - shot) < 0.6).map(q => q[0] - shot);
      ok(shot !== null && Math.abs(Math.min(...T) + 0.35) < 0.05 && Math.abs(Math.max(...T) - 0.3) < 0.05, '④ 성난 삼두구미의 탄 앞뒤 (' + shot + ', ' + Math.min(...T).toFixed(2) + '~' + Math.max(...T).toFixed(2) + ')');
    }
    /* ⑤ 삼두구미: 다시 일어서면 머리가 둘인 그림. 쓰러져도 그 그림으로 눕는다 */
    {
      const e = fresh('samdugumi');
      e.vx = 5;
      ok(of('samdugumi').length === 1 && !of('samdugumi2').length, '⑤ 처음은 머리 셋');
      e.hp = 1;
      kill(e);
      ok(!e.dead && e.revived && e.eact === 'rise', '⑤ 다시 일어남');
      ok(of('samdugumi2').length === 1 && !of('samdugumi').length && eliteFrame(e) === 2, '⑤ 일어나는 동안 머리 둘의 행동 장면');
      for (let i = 0; i < 60; i++) {
        quiet();
        update(1 / 60);
      }
      ok(!e.eact && of('samdugumi2').length === 1, '⑤ 일어선 뒤에도 머리 둘');
      ok(lvSrc(lvRec(e)) === elitePic('samdugumi2', 0), '⑤ 누운 모습도 머리 둘');
      kill(e);
      const q = G.fallen.find(z => z.e.kind === 'samdugumi');
      ok(e.dead && q && q.e.spr2 === 'samdugumi2', '⑤ 두 번째에는 쓰러짐');
    }
    /* ⑥ 가는 쪽을 본다 · 1배 · 크기 2배에서도 1배 · 발이 땅에 · 체력 막대는 새 그림의 자리 */
    for (const ent of [1, 2]) {
      meta.set.ent = ent;
      entOff = false;
      resize();
      for (const id of IDS) {
        const e = fresh(id);
        e.vx = 5;
        let a = of(id);
        ok(a.length === 1 && !a[0][3] && a[0][5] === 1 && entK(e) * e.sc === 1, '⑥ ' + id + ' 오른쪽을 봄, 1배 (' + a.length + ', 크기 ' + ent + ')');
        const at = a[0] && a[0][2] - elitePic(id, 0).foot - e.y;
        ok(at >= 0 && at <= 5, '⑥ ' + id + ' 발이 땅에 (' + (at && at.toFixed(1)) + ')');
        e.vx = -5;
        a = of(id);
        ok(a.length === 1 && a[0][3], '⑥ ' + id + ' 왼쪽을 봄');
      }
    }
    meta.set.ent = 1;
    resize();
    /* ⑦ 쓰러진 자리: v23.4의 표 그대로. 몸이 남는 것은 새 그림으로, 태자귀·여귀·화마는 물건이나 재만 */
    {
      const rec = id => ({kind: id, spr: id, boss: false, pn: 0, sc: 1});
      for (const id of ['daein', 'heukryong', 'cheongu', 'keunmegi', 'sadu']) if (LV_BODY.has(lvOf(id)[0])) ok(lvSrc(rec(id)) === elitePic(id, 0), '⑦ ' + id);
      ok(!LV_BODY.has(lvOf('taejagwi')[0]) && !LV_BODY.has(lvOf('yeogwi')[0]) && !LV_BODY.has(lvOf('hwama')[0]), '⑦ 태자귀·여귀·화마는 몸이 남지 않음');
      meta.set.gore = 'max';
      ok(tnKind(rec('cheongu')) === 'flesh' && tnKind(rec('sadu')) === 'soft', '⑦ 진하게: 천구와 지네만');
      ok(['daein', 'heukryong', 'keunmegi', 'samdugumi', 'yeongno', 'taejagwi', 'yeogwi', 'hwama'].every(id => !tnKind(rec(id))), '⑦ 진하게: 나머지는 부서지지 않음');
      meta.set.gore = 'on';
      for (const id of IDS) {
        const e = fresh(id);
        e.revived = true;
        e.vx = -3;
        kill(e);
        render();
        ok(e.dead, '⑦ ' + id + ' 쓰러짐');
      }
    }
    /* ⑧ 그림이 있든 없든 같은 판 */
    {
      const META0 = JSON.stringify(meta);
      const play = () => {
        meta = JSON.parse(META0);
        meta.set.story = false;
        const pn = performance.now;
        let wall = 0;
        performance.now = () => (wall += 0.4);
        const out = [];
        try {
          for (const st of [5, 6, 7, 8, 9]) {
            newGame('jangsu', null, 0, 'normal', 'normal', 900 + st);
            show(null);
            G.stage = st;
            G.midDone = true;
            for (const id of [STAGES[st].elite, STAGES[st].elite2]) {
              const e = spawnEnemy(id, G.P.x + 50, G.P.y + 30);
              e.elite = true;
              e.hp = e.maxHp *= 10;
              e.et = 2;
            }
            for (let i = 0; i < 60 * 25; i++) {
              G.queue.length = 0;
              if (modal) show(null);
              G.P.hp = G.P.maxHp;
              joy = {id: 1, active: true, ox: 0, oy: 0, x: Math.cos(i / 50) * 40, y: Math.sin(i / 50) * 40};
              update(1 / 60);
              if (i % 3 === 0) render();
            }
            joy = null;
            out.push([G.kills, G.P.x.toFixed(4), G.P.y.toFixed(4), G.enemies.map(e => e.kind + e.x.toFixed(2) + e.hp.toFixed(1)).join(), G.ebul.length, rand().toFixed(6)].join('/'));
          }
        } finally {
          performance.now = pn;
        }
        return out.join('|');
      };
      const a = play(),
        keep = {...ELITE_ART};
      for (const id in ELITE_ART) delete ELITE_ART[id];
      ok(!newElite('daein'), '⑧ 준비');
      const c = play();
      Object.assign(ELITE_ART, keep);
      ok(a === c && a.length > 500, '⑧ 새 그림이 판을 바꿈');
    }
  }
}
console.log(fails.length ? 'FAIL | ' + fails.slice(0, 16).join(' | ') + (fails.length > 16 ? ' | … ' + fails.length + '개' : '') : 'PASS elite_art_b');
if (fails.length) process.exitCode = 1;
