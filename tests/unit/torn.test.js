// v23.4 「진하게」에서만 부서지는 요괴: 짐승 모습만. 사람 모습은 어느 단계에서도 부서지지 않는다
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  G = null;
  newGame('seonbi', null, 0, 'normal');
  G.queue.length = 0;
  show(null);
  G.enemies.length = 0;
  LOW = false;
  meta.set.vfx = 'on';
  meta.set.gore = 'max';
  const rec = (id, o = {}) => ({kind: id, spr: id, boss: !!BOSS[id], pn: 0, sc: 1, ...o});
  if (typeof tnKind !== 'function') fails.push('부서지는 것을 고르는 tnKind가 없음');
  else {
    // 1. 부서지지 않는 것을 하나하나 적어 지킨다. 여기서 빼려면 사용자에게 먼저 묻는다
    const WHOLE = [
      ...['inmyeonjo', 'gojo', 'mabok', 'jegeon', 'hwasa', 'bi'], // 사람 얼굴: 인면조·고조·마복·제건·화사·비
      ...[
        'dungap', // v23.11 갓과 두루마기를 걸친 새 그림
        'ieoin',
        'baekduyacha',
        'geumgang',
        'jomagu',
        'daein',
        'samdugumi',
        'gildal',
        'heukryong',
        'keunmegi',
        'yeongeo',
        'gomnaru'
      ], // 사람처럼 섬: 둔갑한 쥐·갯도깨비·야차 둘·조마구·대인·삼두구미·길달·흑룡·큰 메기·영어·곰나루 암곰
      ...['jangu', 'onghwa', 'hyo', 'juyeom'], // 원숭이
      ...['chokeum', 'go'], // 산해경의 신
      ...['sangryu', 'gunggi'] // 강철이와 이무기 말고는 막 보스도 온전하다
    ];
    const NOBODY = [
      'dokkaebi',
      'dudu',
      'yagwang',
      'dokchief',
      'changgwi',
      'songaksi',
      'dalgyal',
      'mongdal',
      'jibak',
      'geolgwi',
      'palcheok',
      'gaekgwi',
      'yeogwi',
      'gwihwa',
      'gwigok',
      'kkeomeok',
      'ineo',
      'taejagwi',
      'gomsaekki',
      'juknyeo',
      'juktong',
      'beomnam',
      'yeongno',
      'yeommae',
      'yeoksin',
      'jangjamari',
      'jigwi',
      'bulgae',
      'hwama',
      'bifang',
      'hyeongcheon',
      'gumiho',
      'eoduk',
      'bulgasari',
      'jiha',
      'samdu',
      'saja',
      'geuseunde',
      'jegang',
      'jwclone',
      'jwshade'
    ];
    for (const id of [...WHOLE, ...NOBODY]) {
      ok(EN[id], '없는 이름표 ' + id);
      for (const pn of [0, 1, 2])
        for (const boss of [false, true])
          ok(EN[id] && tnKind(rec(id, {pn, boss})) === null, `${id}(${EN[id] && EN[id].n})가 부서짐`);
    }
    // 2. 몸이 남는 요괴는 부서지는 표와 온전한 표 가운데 하나에만 있다(새 요괴를 넣고 적지 않으면 여기서 잡힌다)
    let torn = 0;
    for (const id in EN) {
      const t = TN_TEAR[id],
        whole = TN_WHOLE.has(id);
      if (!LV_BODY.has(lvOf(id)[0])) {
        ok(!whole && !t && NOBODY.includes(id), `${id}(${EN[id].n}): 몸이 남지 않는데 표에 있거나, 시험의 표에 없음`);
        continue;
      }
      ok(whole !== !!t, `${id}(${EN[id].n}): 부서지는 표와 온전한 표 가운데 하나에만 적어야 함`);
      ok(whole === WHOLE.includes(id), `${id}(${EN[id].n}): 온전한 표가 시험과 다름`);
      if (t) {
        torn++;
        ok(['flesh', 'soft', 'shell'].includes(t) && tnKind(rec(id)) === t, id + ': 모르는 재질 ' + t);
      }
    }
    ok(torn >= 25, '부서지는 요괴 ' + torn + '가지');
    // v23.5 장산범의 둘째 모습은 사람 탈을 달고 사람처럼 선다
    ok(
      tnKind(rec('jangsan')) === 'flesh' && tnKind(rec('jangsan', {pn: 1})) === null,
      '사람 탈을 달고 선 장산범이 부서짐'
    );
    // 막 보스는 강철이와 이무기만, 세 모습 모두
    for (const id in EN)
      if (EN[id].c === 'b')
        for (const pn of [0, 1, 2])
          ok(
            !!tnKind(rec(id, {pn, boss: true})) === ['gangcheol', 'imugi'].includes(id),
            `막 보스 ${EN[id].n} ${pn + 1}번째 모습: ${tnKind(rec(id, {pn, boss: true}))}`
          );
    ok(
      ['hwangchung', 'sikinchung', 'golsaeng', 'sadu', 'heumwon'].every(id => tnKind(rec(id)) === 'soft') &&
        tnKind(rec('geodaeha')) === 'shell',
      '벌레는 뼈가 없고 새우는 껍데기'
    );
    // 3. 보통·끔·절약 모드·숯은 부서지지 않는다
    for (const id in EN) {
      for (const g of ['on', 'off']) {
        meta.set.gore = g;
        ok(tnKind(rec(id)) === null, `${g}인데 ${id}가 부서짐`);
      }
      meta.set.gore = 'max';
      LOW = true;
      ok(tnKind(rec(id)) === null, '절약 모드인데 ' + id);
      LOW = false;
      ok(tnKind(rec(id, {burn: true})) === null, '숯이 된 ' + id);
    }
    // 4. 그림: 부서지는 것은 따로 그리고, 나머지는 보통과 같은 그림을 쓴다. 설정을 바꾸면 이미 쓰러진 것도 다시 고른다
    const img = (id, o) => lvImg({flip: false, x: 0, y: 0, e: rec(id, o)});
    for (const id of ['sikingyeon', 'heukho', 'geumdwaeji', 'hwangchung', 'geodaeha', 'gangcheol', 'imugi']) {
      meta.set.gore = 'on';
      const a = img(id);
      meta.set.gore = 'max';
      const c = img(id);
      ok(a !== c, id + ': 「진하게」의 그림이 보통과 같음');
      ok(c.width > a.width, `${id}: 벌어진 몸이 들어갈 자리가 없음(${a.width} → ${c.width})`);
    }
    for (const id of [...WHOLE, ...NOBODY]) {
      if (lvOf(id)[0] === 'none') continue;
      meta.set.gore = 'on';
      const a = img(id);
      meta.set.gore = 'max';
      ok(img(id) === a, `${id}(${EN[id].n}): 「진하게」에서 그림이 달라짐`);
    }
    const q = {flip: false, x: 0, y: 0, e: rec('sikingyeon')};
    meta.set.gore = 'on';
    const p1 = lvImg(q);
    meta.set.gore = 'max';
    const p2 = lvImg(q);
    meta.set.gore = 'on';
    ok(p1 !== p2 && lvImg(q) === p1, '이미 쓰러진 몸도 설정을 따라 바뀜');
    meta.set.gore = 'max';
    // 5. 벌레에게는 뼈가 없고, 짐승에게는 있다
    const bones = (kind, big) => {
      const [, top] = tnInside({
        kind,
        big,
        len: big ? 60 : 14,
        w: big ? 90 : 30,
        h: big ? 40 : 20,
        bl: TRB,
        sd: 5,
        cut: big ? 45 : 12,
        span: big ? [8, 34] : [6, 14],
        gap: tnGap(big, big ? 60 : 14)
      });
      return top.v.m.concat(top.o.m).filter(c => TN_BONE.includes(c)).length;
    };
    ok(
      bones('flesh', false) > 0 && bones('flesh', true) > 12,
      `짐승의 뼈 ${bones('flesh', false)}, ${bones('flesh', true)}`
    );
    ok(bones('soft', false) === 0 && bones('soft', true) === 0 && bones('shell', true) === 0, '벌레와 새우에 뼈');
    // 6. 자르는 자리: 작은 것은 머리 쪽, 큰 것은 한가운데. 두 토막 모두 넉넉하다
    for (let sd = 0; sd < 12; sd++) {
      const s = tnCut(20, false, sd),
        B = tnCut(80, true, sd);
      ok(s >= 5 && s <= 8, '작은 것의 자리 ' + s);
      ok(B >= 32 && B <= 48, '큰 것의 자리 ' + B);
    }
    ok(tnGap(false, 14) >= 3 && tnGap(true, 80) >= 8, '벌어진 틈');
    // 7. 게임 난수를 쓰지 않는다
    let calls = 0;
    const r0 = RNG;
    RNG = () => {
      calls++;
      return r0();
    };
    LV_IMG.clear();
    for (const id in EN)
      if (lvOf(id)[0] !== 'none') for (const pn of bigBoss(id) ? BOSS_ART[id].map((_, i) => i) : [0]) img(id, {pn}); // 막 보스는 세 모습, 중간 보스는 둘(v23.5)
    RNG = r0;
    ok(calls === 0, '게임 난수를 ' + calls + '번 씀');
  }
  meta.set.gore = 'on';
  if (fails.length) {
    console.log('FAIL torn\n  ' + [...new Set(fails)].slice(0, 40).join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS torn');
}
