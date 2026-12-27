// v23.11 졸개의 새 그림을 따라 바뀌는 것: 쓰러진 자리에 남는 것, 부서지는 몸의 머리 쪽, 도감과 휘장, 설명 글 다섯과 간체
// 설계: docs/superpowers/specs/2026-12-27-small-foes-design.md §6
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
// @include tests/lib/tale_helpers.js
{
  newGame('seonbi', null, 0, 'normal', 'normal', 7);
  show(null);
  G.queue.length = 0;
  LOW = false;
  meta.set.vfx = 'on';
  /* ---- ① 남기는 것 ---- */
  {
    const calls = (id, name) => {
        const f0 = TrG.prototype[name];
        let n = 0;
        TrG.prototype[name] = function (...a) {
          n++;
          return f0.apply(this, a);
        };
        lvArt(id, false, false);
        TrG.prototype[name] = f0;
        return n;
      },
      cols = id => {
        const g = lvArt(id, false, false),
          S = new Set();
        for (const k of Object.keys(g)) if (g[k] && Array.isArray(g[k].m)) for (const q of g[k].m) if (q) S.add(q);
        return S;
      };
    ok(calls('palcheok', 'gat') === 1, '① (셈이 맞는지) 키다리귀는 갓을 남김');
    ok(
      lvOf('mongdal')[0] === 'suit' && !calls('mongdal', 'gat') && calls('mongdal', 'cloth') === 2,
      '① 몽달귀는 갓이 아니라 저고리와 바지 ' + lvOf('mongdal')
    );
    ok(LV_PLUS.mongdal && cols('mongdal').has('#241e36'), '① 몽달귀의 검은 댕기');
    ok(!cols('changgwi').has('#7a6230') && cols('changgwi').has('#7a5236'), '① 창귀는 방울이 아니라 깨진 시루');
    ok(lvOf('jomagu')[0] === 'flat' && lvOf('heumwon')[0] === 'flat', '① 조마구와 흠원은 새처럼 엎드려 눕는다');
    ok(
      lvOf('dungap')[0] === 'side' && TN_WHOLE.has('dungap') && !TN_TEAR.dungap,
      '① 갓과 두루마기를 걸친 쥐는 사람처럼 누워 온전하다'
    );
    ok(
      lvOf('dudu')[0] === 'pestle' && lvOf('dokkaebi')[0] === 'broom' && lvOf('songaksi')[0] === 'shroud',
      '① 나머지는 그대로'
    );
  }
  /* ---- ② 「진하게」에서 잘리는 자리는 머리 가까이: 새 졸개는 오른쪽을 본다 ---- */
  {
    meta.set.gore = 'max';
    const t0 = tnInside,
      got = {};
    tnInside = q => {
      got.q = q;
      return t0(q);
    };
    for (const id of Object.keys(TN_TEAR).filter(id => newMob(id))) {
      got.q = null;
      lvBody({kind: id, spr: id, boss: false, pn: 0, sc: 1}, false);
      const q = got.q;
      ok(q && q.cut > q.w * 0.52, `② ${id} 잘린 자리 ${q && q.cut} / 너비 ${q && q.w} (머리는 오른쪽)`);
    }
    got.q = null;
    lvBody({kind: 'samjokgu', spr: 'samjokgu', boss: false, pn: 0, sc: 1}, false);
    ok(got.q && Math.abs(got.q.cut / got.q.w - 0.5) < 0.12, '② 큰 몸은 예전처럼 가운데');
    tnInside = t0;
    meta.set.gore = 'on';
  }
  /* ---- ③ 도감: 졸개의 그림도 한 장면에 한 장씩 채운다. 만난 것은 위에 그림, 아래에 글(엘리트와 같은 꼴) ---- */
  {
    const IDS = Object.keys(MOB_ART).filter(id => !EN[id].helper && !EN[id].tale), // 설화의 도술 그림자는 도감에 없다
      sv = meta.seen,
      body = $('#codexBody');
    meta.seen = {dokkaebi: {k: 3}, seogeo: {k: 1}};
    codexTab = 'dogam';
    const n0 = Object.keys(MOB_PICS).length;
    renderCodex();
    const h = body.innerHTML;
    ok(
      IDS.every(id => h.includes(`<img data-form="${id},0"`)),
      '③ 졸개의 그림이 천천히 채우는 꼴이 아님'
    );
    ok(!/<img src="/.test(h), '③ 도감을 여는 순간 만들어 넣은 그림이 있음');
    ok(Object.keys(MOB_PICS).length === n0, '③ 도감을 여는 순간 그림을 만듦');
    for (const id of ['dokkaebi', 'seogeo'])
      ok(
        h.includes(`<div class="mon sm"><div class="forms"><img data-form="${id},0" data-k="2"`),
        '③ 만난 졸개의 칸 ' + id
      );
    ok(h.includes('<div class="unk"><img data-form="gwihwa,0" data-k="1"'), '③ 만나지 못한 졸개의 칸');
    const im = {dataset: {form: 'seogeo,0', k: '2'}, removeAttribute() {}},
      q0 = body.querySelector,
      b0 = big,
      ra = requestAnimationFrame;
    let got = null;
    body.querySelector = () => im;
    big = (c, k) => ((got = [c, k]), 'x');
    requestAnimationFrame = () => 0;
    try {
      fillForms();
    } catch (er) {
      ok(false, '③ 채우다 멈춤: ' + er.message);
    }
    body.querySelector = q0;
    big = b0;
    requestAnimationFrame = ra;
    ok(got && got[0] === mobPic('seogeo', 0).n && got[1] === 2 && im.src === 'x', '③ 채우는 그림');
    meta.seen = sv;
  }
  /* ---- ④ 과업 휘장과 이야기 장면: 칸을 넘지 않는다 ---- */
  {
    for (const id in TASK_IC)
      if (TASK_IC[id][0] === 'enemy' && newMob(TASK_IC[id][1])) {
        const n = ESPR[TASK_IC[id][1]].n;
        ok(Math.max(n.width, n.height) <= 24, `④ 휘장 ${id} 그림 ${n.width}×${n.height} (칸 24)`);
      }
  }
  /* ---- ⑤ 설명 글 다섯과 간체 ---- */
  {
    const T5 = {
      mongdal: '장가를 못 가고 죽은 총각의 넋. 땋은 머리에 검은 댕기를 드리고 떠돈다.',
      changgwi: '범에게 먹힌 넋. 무덤에 엎어 둔 시루를 쓰고, 멀리서 홀리는 기운을 던진다.',
      jomagu: '주둥이도 꽁지도 닷 발이나 된다는 산속 요괴. 작고 날래다.',
      geuseunsae: '띠로 엮은 덮개를 뒤집어쓴 검은 새. 어둠 속에서 내리꽂힌다.',
      dudu: '목랑이라고도 하는 나무 도깨비. 절굿공이를 찧으며 온다.'
    };
    for (const id in T5) {
      ok(EN[id].d === T5[id], `⑤ ${EN[id].n}: ${EN[id].d}`);
      const z = I18N.zh[T5[id]];
      ok(z && !/[가-힣A-Za-z]/.test(z), `⑤ ${EN[id].n}의 간체 ${z}`);
    }
    ok(!Object.keys(I18N.zh).some(k => /갓을 쓰고 떠돈다|쇠를 다루는 도깨비/.test(k)), '⑤ 쓰지 않는 간체가 남음');
  }
}
if (fails.length) {
  console.log('FAIL mob_rest\n  ' + fails.join('\n  '));
  process.exitCode = 1;
} else console.log('PASS mob_rest');
