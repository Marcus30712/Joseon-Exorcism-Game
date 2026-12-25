// v23.7 제11~15막 엘리트 아홉의 새 그림: 크기, 세 장면, 행동 장면이 나오는 때, 보는 쪽, 쓰러진 모습. 규칙은 그대로
// 설계: docs/superpowers/specs/2026-12-25-11to15-design.md §5·6
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
// @include tests/lib/tale_helpers.js
{
  const IDS = ['jangu', 'hyo', 'buje', 'yeongeo', 'che', 'bi', 'onghwa', 'juyeom', 'go'],
    none = IDS.filter(id => !newElite(id));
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
      of = id => draws(render).filter(a => [0, 1, 2].some(k => a[0] === elitePic(id, k)));
    /* ① 칠한 크기 · 서로 다름(앞의 열 막 엘리트와도) · 잘린 곳 없음 */
    {
      const all = {},
        pc = pxCanvas;
      let last = null;
      pxCanvas = (m, w, h) => {
        last = {m, w, h};
        return pc(m, w, h);
      };
      for (const id of Object.keys(ELITE_ART))
        for (const f of [0, 1, 2]) {
          ELITE_ART[id](f);
          const {m, w, h} = last,
            key = m.join();
          ok(!all[key], `① ${id} ${f} = ${all[key]} 같은 그림`);
          all[key] = id + f;
          if (!IDS.includes(id)) continue;
          const X = [],
            Y = [],
            E = [];
          m.forEach((q, i) => {
            if (q) {
              X.push(i % w);
              Y.push((i / w) | 0);
            }
          });
          const sw = Math.max(...X) - Math.min(...X) + 1,
            sh = Math.max(...Y) - Math.min(...Y) + 1;
          ok(sw >= 34 && sw <= 70 && sh >= 32 && sh <= 62, `① ${id} ${f} 칠한 크기 ${sw}×${sh}`);
          for (let x = 0; x < w; x++) E.push(m[x], m[(h - 1) * w + x]);
          for (let y = 0; y < h; y++) E.push(m[y * w], m[y * w + w - 1]);
          ok(new Set(E.filter(Boolean)).size <= 1, `① ${id} ${f} 가장자리에서 잘림`);
        }
      pxCanvas = pc;
    }
    /* ② 행동 장면: 제 행동이 있는 셋은 그 행동 동안 */
    {
      const WHEN = {hyo: 'throw', juyeom: 'cry', go: 'coil'};
      for (const id in WHEN) {
        const e = fresh(id, {dx: 90});
        let on = 0,
          bad = 0;
        for (let i = 0; i < 60 * 7; i++) {
          quiet();
          update(1 / 60);
          if (modal) show(null);
          if (e.eact === WHEN[id]) on++;
          if ((eliteFrame(e) === 2) !== (e.eact === WHEN[id])) bad++;
        }
        ok(on > 10 && !bad, '② ' + id + ' 「' + WHEN[id] + '」 동안에만 행동 장면 (' + on + '장면, 어긋남 ' + bad + ')');
      }
    }
    /* ③ 흘리고 다니는 둘(물웅덩이의 영어, 풀을 말리는 비)은 흘린 직후 잠깐만 */
    for (const [id, every, show2] of [
      ['yeongeo', 0.5, 0.24],
      ['bi', 0.6, 0.28]
    ]) {
      const e = fresh(id, {dx: 90});
      let t = 0,
        drop = -9,
        bad = 0,
        on = 0,
        n = 0;
      for (let i = 0; i < 60 * 6; i++) {
        quiet();
        const z0 = new Set(G.ezones);
        update(1 / 60);
        t += 1 / 60;
        if (modal) show(null);
        if (G.ezones.some(z => !z0.has(z) && z.owner === e)) (drop = t), n++;
        const act = eliteFrame(e) === 2,
          u = t - drop;
        if (act) on++;
        if (n && (act ? u > show2 + 0.03 : u < show2 - 0.03)) bad++;
      }
      ok(n >= 9 && !bad && on > 60, '③ ' + id + ' 흘린 뒤 ' + show2 + '초쯤 (' + n + '번, 행동 ' + on + '장면, 어긋남 ' + bad + ')');
      ok(Math.abs(6 / n - every) < 0.09, '③ ' + id + ' 흘리는 사이는 그대로 ' + (6 / n).toFixed(2));
    }
    /* ④ 탄만 뿌리는 넷은 뿌리기 0.35초 전부터 0.3초 뒤까지 */
    for (const id of ['jangu', 'buje', 'che', 'onghwa']) {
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
    /* ⑤ 가는 쪽을 본다 · 1배 · 크기 2배에서도 1배 · 발이 땅에 */
    for (const ent of [1, 2]) {
      meta.set.ent = ent;
      entOff = false;
      resize();
      for (const id of IDS) {
        const e = fresh(id);
        e.vx = 5;
        let a = of(id);
        ok(a.length === 1 && !a[0][3] && a[0][5] === 1 && entK(e) * e.sc === 1, '⑤ ' + id + ' 오른쪽을 봄, 1배 (' + a.length + ', 크기 ' + ent + ')');
        const at = a[0] && a[0][2] - elitePic(id, 0).foot - e.y;
        ok(at >= 0 && at <= 5, '⑤ ' + id + ' 발이 땅에 (' + (at && at.toFixed(1)) + ')');
        e.vx = -5;
        a = of(id);
        ok(a.length === 1 && a[0][3], '⑤ ' + id + ' 왼쪽을 봄');
      }
    }
    meta.set.ent = 1;
    resize();
    /* ⑥ 장우는 두 막에서 같은 그림 · 엘리트가 나오는 자리가 모두 새 그림 · 쓰러진 자리는 v23.4의 표 그대로 */
    {
      ok(STAGES[10].elite === 'jangu' && STAGES[14].elite === 'jangu', '⑥ 장우는 제11막과 제15막');
      ok(STAGES.every(s => newElite(s.elite) && (!s.elite2 || newElite(s.elite2))), '⑥ 모든 막의 엘리트가 새 그림');
      const rec = id => ({kind: id, spr: id, boss: false, pn: 0, sc: 1});
      for (const id of IDS) if (LV_BODY.has(lvOf(id)[0])) ok(lvSrc(rec(id)) === elitePic(id, 0), '⑥ ' + id + ' 누운 모습');
      ok(lvOf('go')[0] === 'sleep', '⑥ 고는 잠든 모습');
      meta.set.gore = 'max';
      ok(tnKind(rec('che')) === 'flesh' && tnKind(rec('buje')) === 'flesh', '⑥ 진하게: 체와 부제만');
      ok(['jangu', 'hyo', 'yeongeo', 'bi', 'onghwa', 'juyeom', 'go'].every(id => !tnKind(rec(id))), '⑥ 진하게: 나머지는 부서지지 않음');
      meta.set.gore = 'on';
      for (const id of IDS) {
        const e = fresh(id);
        e.vx = -3;
        kill(e);
        render();
        ok(e.dead, '⑥ ' + id + ' 쓰러짐');
      }
    }
    /* ⑦ 그림이 있든 없든 같은 판 */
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
          for (const st of [10, 11, 12, 13, 14]) {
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
      ok(!newElite('hyo'), '⑦ 준비');
      const c = play();
      Object.assign(ELITE_ART, keep);
      ok(a === c && a.length > 500, '⑦ 새 그림이 판을 바꿈');
    }
  }
}
console.log(fails.length ? 'FAIL | ' + fails.slice(0, 16).join(' | ') + (fails.length > 16 ? ' | … ' + fails.length + '개' : '') : 'PASS elite_art_c');
if (fails.length) process.exitCode = 1;
