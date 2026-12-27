// v23.11 졸개 서른여섯과 덤 둘의 새 그림: 장면 수, 크기, 서로 다른 그림자, 맨 아랫줄, 잘린 곳, 옛 표의 자리
// 설계: docs/superpowers/specs/2026-12-27-small-foes-design.md §2·4·5
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
// @include tests/lib/tale_helpers.js
{
  const has = typeof newMob === 'function',
    made = has ? Object.keys(MOB_PICS).length : 0, // 켜자마자 만들어진 그림
    IDS = Object.keys(EN).filter(id => EN[id].c === 'n' && id !== 'jwshade'),
    none = has ? IDS.filter(id => !newMob(id)) : IDS;
  ok(IDS.length === 38, '① 졸개 서른여섯과 덤 둘 (' + IDS.length + ')');
  ok(!none.length, '① 새 그림 없음: ' + none.join());
  if (has && !none.length) {
    ok(Object.keys(MOB_ART).length === 39 && newMob('jwshade') && !newMob('gumiho'), '① 졸개가 아닌 것의 그림'); // v23.12 설화의 도술 그림자까지 서른아홉(ally_art가 살핀다)
    ok(made < 6, '① 켤 때 모두 만들지 않음 (' + made + ')');
    const N = id => (EN[id].ai === 'charge' ? 4 : 3),
      pc = pxCanvas,
      shots = {};
    let last = null;
    pxCanvas = (m, w, h) => {
      last = {m, w, h};
      return pc(m, w, h);
    };
    const shot = (id, f) => {
      MOB_ART[id](f);
      const {m, w, h} = last,
        X = [],
        Y = [];
      m.forEach((q, i) => {
        if (q) {
          X.push(i % w);
          Y.push((i / w) | 0);
        }
      });
      const x0 = Math.min(...X),
        y0 = Math.min(...Y),
        x1 = Math.max(...X),
        y1 = Math.max(...Y);
      return {m, w, h, x0, y0, x1, y1, sw: x1 - x0 + 1, sh: y1 - y0 + 1};
    };
    // 퇴마사의 키는 싸움터의 그림으로 잰다(고르기 화면과 상태 창의 큰 그림은 28칸이라 견줄 것이 아니다)
    const heroH = Math.min(
      ...Object.values(CHARS).flatMap(C =>
        [C.look, ...C.branches.flatMap(B => B.tiers.map(T => T.look))].map(l => heroFrames(l).stand.hgt)
      )
    );
    let sum = 0;
    for (const id of IDS) {
      ok(ESPR2[id] && ESPR2[id].length === N(id), `② ${id} 장면 ${ESPR2[id] && ESPR2[id].length} (설계 ${N(id)})`);
      sum += ESPR2[id].length;
      const was = []; // ④ 장면끼리 눈에 띄게 다름: 여덟 칸 이상
      for (let f = 0; f < N(id); f++) {
        const s = shot(id, f);
        if (!f) shots[id] = s;
        ok(
          s.sw <= 24 && s.sh <= (f < 2 ? 20 : 21) && s.sh <= heroH - (f < 2 ? 3 : 2), // 방망이나 두 팔을 치켜들면 한 칸 더
          `③ ${id} ${f} 크기 ${s.sw}×${s.sh} (한도 24×${f < 2 ? 20 : 21}, 싸움터의 퇴마사 ${heroH})`
        );
        ok(s.sw >= 11 && s.sh >= 9, `③ ${id} ${f} 너무 작음 ${s.sw}×${s.sh}`);
        was.forEach((q, j) => {
          const d = q.m.length === s.m.length ? s.m.reduce((n, v, i) => n + (v !== q.m[i]), 0) : 99;
          ok(d >= 8, `④ ${id} ${j}번과 ${f}번이 ${d}칸만 다름`);
        });
        was.push(s);
        if (f < 2 && !(id === 'dokkaebi' && f))
          ok(s.y1 === s.h - 1, `⑥ ${id} ${f} 발이 맨 아랫줄에 닿지 않음 (${s.h - 1 - s.y1}칸)`);
        const edge = [];
        for (let x = 0; x < s.w; x++) edge.push(s.m[x], s.m[(s.h - 1) * s.w + x]);
        for (let y = 0; y < s.h; y++) edge.push(s.m[y * s.w], s.m[y * s.w + s.w - 1]);
        const line = [...new Set(edge.filter(Boolean))];
        ok(line.length <= 1, `⑦ ${id} ${f} 가장자리에서 잘림 (${line})`);
        /* ⑪ 몸이 끊어지지 않음: 맨 위와 맨 아래 사이에 테두리뿐인 줄이 없다 */
        const inner = [];
        for (let y = 0; y < s.h; y++)
          if (s.m.slice(y * s.w, y * s.w + s.w).some(q => q && q !== line[0])) inner.push(y);
        ok(
          inner[inner.length - 1] - inner[0] + 1 === inner.length,
          `⑪ ${id} ${f} 몸이 끊어짐 (칠한 줄 ${inner.length} / ${inner[inner.length - 1] - inner[0] + 1})`
        );
      }
    }
    ok(sum === 122, '② 모두 122장 (' + sum + ')');
    pxCanvas = pc;
    /* ⑤ 색을 뺀 그림자: 발끝 가운데를 맞추어 겹친 넓이 ÷ 합친 넓이. 한 막에 함께 나오는 것끼리는 0.8 미만,
       만날 일이 없는 것끼리도 0.9 미만(옛 그림은 같은 몸을 나눠 써서 1인 짝이 스물여섯이었다) */
    const mask = s => {
        const S = new Set(),
          cx = Math.round((s.x0 + s.x1) / 2);
        s.m.forEach((q, i) => q && S.add((i % s.w) - cx + ',' + (((i / s.w) | 0) - s.y1)));
        return S;
      },
      M = IDS.map(id => [id, mask(shots[id])]),
      meet = (a, b2) =>
        STAGES.some((S, i) => {
          const L = [...S.early, ...S.late, ...['juknyeo', 'gomsaekki'].filter(q => EN[q].st === i + 1)];
          return L.includes(a) && L.includes(b2);
        });
    let top = ['', 0],
      topM = ['', 0];
    for (let i = 0; i < M.length; i++)
      for (let j = 0; j < i; j++) {
        const [a, A] = M[i],
          [b2, B] = M[j];
        let n = 0;
        for (const q of A) if (B.has(q)) n++;
        const r = n / (A.size + B.size - n);
        const mt = meet(a, b2);
        if (r > top[1]) top = [a + '=' + b2, r];
        if (mt && r > topM[1]) topM = [a + '=' + b2, r];
        ok(r < (mt ? 0.8 : 0.9), `⑤ ${mt ? '함께 나오는 ' : ''}${a}와 ${b2}의 그림자가 ${Math.round(r * 100)}% 같음`);
      }
    /* 옛 표의 자리: 읽는 곳은 그대로 새 그림을 받는다. 한 번 만든 그림은 기억한다 */
    ok(
      IDS.every(id => ESPR[id] === mobPic(id, 0) && ESPR2[id].every((s, f) => s === mobPic(id, f))),
      '⑧ ESPR·ESPR2의 자리'
    );
    newGame('seonbi', null, 0, 'normal', 'normal', 7);
    show(null);
    for (const id of IDS) {
      const e = spawnEnemy(id, G.P.x + 60, G.P.y, {novr: 1});
      ok(e.sc === 1 && e.left === false, `⑧ ${id} 배율 ${e.sc}, 왼쪽 보기 ${e.left}`);
    }
    const el = spawnEnemy('heukho', G.P.x + 60, G.P.y),
      jw = spawnEnemy('jwshade', G.P.x + 60, G.P.y);
    ok(el.sc === 1 && jw.sc === (EN.jwshade.sc || 1), '⑧ 다른 요괴의 배율은 그대로');
    /* ⑩ 막이 시작되면 그 막의 졸개부터 한 장면에 한 장씩 미리 만든다(떼가 처음 나올 때 멈칫하지 않게) */
    for (const [stage, mode] of [
      [0, 'normal'],
      [12, 'normal']
    ]) {
      newGame('seonbi', null, 0, mode, 'normal', 7);
      show(null);
      G.stage = stage;
      for (const k in MOB_PICS) delete MOB_PICS[k];
      const S = STAGES[stage],
        L = [...S.early, ...S.late],
        want = L.reduce((q, id) => q + N(id), 0),
        n = () => Object.keys(MOB_PICS).length;
      let step1 = 0;
      if (typeof mobWarm !== 'function') {
        ok(false, '⑩ 미리 만들기(mobWarm)가 없음');
        break;
      }
      for (let i = 0; i < want; i++) {
        const n0 = n();
        render(); // 그리기가 부른다
        if (n() !== n0 + 1) step1++;
      }
      ok(
        !step1 && n() === want,
        `⑩ ${stage + 1}막 졸개 ${want}장을 한 장면에 한 장씩 (${n()}장, 어긋난 장면 ${step1})`
      );
      ok(
        L.every(id => ESPR2[id].every((q, f) => MOB_PICS[id + f])),
        `⑩ ${stage + 1}막에 나오는 졸개`
      );
      render();
      ok(n() === want, '⑩ 다 만들면 그침');
    }
    /* 퇴마 원정에서도 보스가 졸개를 부르므로 미리 만든다 */
    newGame('seonbi', null, 0, 'normal', 'rush', 7);
    show(null);
    for (const k in MOB_PICS) delete MOB_PICS[k];
    G.enemies.length = 0;
    for (let i = 0; i < 5; i++) render();
    ok(
      G.mode === 'rush' && Object.keys(MOB_PICS).length === 5,
      `⑩ 원정(${G.mode})의 다섯 장면에 ${Object.keys(MOB_PICS).length}장`
    );
    /* ⑨ 글자 그림 붓 */
    const c = new BPX(4, 3, 1),
      r = c.rows(1, 0, ' ab.\n .zb ', {a: '#111111', b: '#222222'});
    ok(r === c, '⑨ 붓을 돌려줌');
    const at = (x, y) => c.g.m[(y + 1) * c.g.w + x + 1];
    ok(
      at(1, 0) === '#111111' && at(2, 0) === '#222222' && at(3, 1) === '#222222',
      '⑨ 글자마다 한 칸, 빈칸이나 줄바꿈에서 줄이 바뀜'
    );
    ok(!at(3, 0) && !at(1, 1) && !at(2, 1) && !at(0, 0), "⑨ '.'과 모르는 글자는 비움");
    if (!fails.length)
      console.log(
        `  가장 닮은 그림자: ${top[0]} ${Math.round(top[1] * 100)}% · 함께 나오는 것끼리 ${topM[0]} ${Math.round(topM[1] * 100)}%`
      );
  }
}
if (fails.length) {
  console.log('FAIL mob_art\n  ' + fails.join('\n  '));
  process.exitCode = 1;
} else console.log('PASS mob_art');
