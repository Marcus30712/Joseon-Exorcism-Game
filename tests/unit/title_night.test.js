// v23.9 시작 화면 뒤의 「한양의 밤」: 게임 난수를 쓰지 않고, 움직이지 않는 것은 한 번만 그리며, 달이 제목을 가리지 않는다
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  const SIZES = [
    [180, 320],
    [195, 332],
    [201, 437],
    [640, 360],
    [422, 195]
  ];
  const ready = typeof ntDraw === 'function' && typeof ntMoon === 'function' && typeof ntMoonShow === 'function';
  ok(ready, 'ntDraw · ntMoon · ntMoonShow');
  if (ready) {
    // 무엇을 그렸는지 적는 붓
    const real = document.createElement,
      made = [];
    const brush = ops => ({
      fillStyle: '',
      globalAlpha: 1,
      imageSmoothingEnabled: false,
      fillRect(x, y, w, h) {
        ops.push(['r', x, y, w, h, String(this.fillStyle), this.globalAlpha]);
      },
      drawImage(im, ...at) {
        ops.push(['i', im.no, ...at, this.globalAlpha]);
      },
      createRadialGradient: () => ({addColorStop() {}}),
      createPattern: im => 'pat' + im.no
    });
    document.createElement = t => {
      if (t !== 'canvas') return real(t);
      const ops = [],
        g = brush(ops),
        c = {no: made.length, width: 0, height: 0, ops, getContext: () => g};
      made.push(c);
      return c;
    };
    // 1. 다섯 화면에서 오류 없이, 게임 난수 없이, 두 번째 장면부터는 새 그림판 없이
    let rolls = 0;
    const R0 = RNG,
      V0 = Math.random;
    RNG = () => (rolls++, R0());
    Math.random = () => (rolls++, V0());
    try {
      for (const [w, h] of SIZES) {
        const ops = [],
          c = brush(ops),
          moon = ntMoon(w, h, 40, w * 0.75, w * 0.72);
        let err = null;
        const shot = t => {
          ops.length = 0;
          try {
            ntDraw(c, w, h, t, {moon, a: 1});
          } catch (e) {
            err = e;
          }
          return JSON.stringify(ops);
        };
        const n0 = made.length,
          a = shot(1),
          n1 = made.length;
        ok(!err, `${w}×${h} 그리기 오류: ${err && err.message}`);
        ok(n1 > n0, `${w}×${h}: 그려 둔 그림이 없음`);
        const b = shot(4.2);
        for (let t = 5; t < 40; t += 1.7) shot(t);
        ok(made.length === n1, `${w}×${h}: 두 번째 장면부터 그림판을 ${made.length - n1}개 더 만듦`);
        ok(a !== b, `${w}×${h}: 시간이 흘러도 그림이 그대로`);
        for (const [n, P, least] of [
          ['구름', NT.clouds, 4],
          ['도깨비불', NT.wisps, 2]
        ]) {
          const at = s =>
            JSON.parse(s)
              .filter(o => o[0] === 'i' && P.some(m => m.no === o[1]))
              .map(o => o[2] + ',' + o[3]);
          ok(at(a).length >= least && at(b).length === at(a).length, `${w}×${h}: ${n} ${at(a).length}개`);
          ok(
            at(b).some((q, i) => q !== at(a)[i]),
            `${w}×${h}: ${n}이(가) 멈춤`
          );
        }
        ok(ops.length < 140, `${w}×${h}: 한 장면에 그리는 것이 ${ops.length}번`);
        ok(c.globalAlpha === 1, `${w}×${h}: 옅기가 남음 ${c.globalAlpha}`);
        // 달을 숨기면 달과 달무리만 빠진다
        ops.length = 0;
        ntDraw(c, w, h, 4.2, {moon, a: 0});
        ok(
          JSON.parse(b).length - ops.length === 2,
          `${w}×${h}: 달을 숨겼는데 빠진 것이 ${JSON.parse(b).length - ops.length}개`
        );
        // 마을 그림은 아래쪽만 잘라 옮긴다(빠르게). 잘라 낸 윗줄 위에 그린 것이 없어야 지붕이나 솔잎이 잘리지 않는다
        const cut = ops.find(o => o[0] === 'i' && o.length === 11),
          town = cut && made[cut[1]];
        ok(
          cut && cut[3] === cut[7] && cut[3] + cut[5] === h && cut[4] === w && cut[8] === w && cut[9] === cut[5],
          `${w}×${h}: 마을을 옮기는 자리 ${cut}`
        );
        if (town)
          ok(
            Math.min(...town.ops.map(o => o[2])) >= cut[3],
            `${w}×${h}: 마을 그림의 위가 잘림 ${Math.min(...town.ops.map(o => o[2]))} < ${cut[3]}`
          );
        // 화면 밖에 그리지 않은 바닥: 맨 아래까지 덮는다
        const big = made.slice(n0, n1).filter(m => m.width === w && m.height === h);
        ok(big.length >= 2, `${w}×${h}: 화면만 한 그림판 ${big.length}`);
        ok(
          big.some(m => m.ops.some(o => o[0] === 'r' && o[2] <= h && o[2] + o[4] >= h && o[3] >= 8)),
          `${w}×${h}: 맨 아래가 비어 있음`
        );
      }
      ok(rolls === 0, `난수를 ${rolls}번 씀`);
    } finally {
      RNG = R0;
      Math.random = V0;
      document.createElement = real;
    }
    // 2. 달의 자리(게임 점): 세로 화면은 윗줄 아래, 제목 오른쪽 끝의 바깥. 화면 밖으로 반 넘게 나가지 않는다
    for (const [w, h] of [
      [180, 320],
      [195, 332],
      [201, 437],
      [215, 466]
    ])
      for (const right of [w * 0.7, w * 0.76, w * 0.84]) {
        const m = ntMoon(w, h, 34, right, w * 0.96);
        ok(m.y - m.r >= 34, `세로 ${w}×${h}: 달이 윗줄 단추를 덮음 y=${m.y} r=${m.r}`);
        ok(m.x - m.r >= right, `세로 ${w}×${h} 제목 끝 ${Math.round(right)}: 달이 글자를 가림 ${m.x - m.r}`);
        ok(m.x <= w, `세로 ${w}×${h} 제목 끝 ${Math.round(right)}: 달이 반 넘게 화면 밖 x=${m.x}`);
        ok(m.r >= 14, `세로 ${w}×${h}: 달이 너무 작음 r=${m.r}`);
      }
    for (const [w, h, edge] of [
      [640, 360, 460],
      [422, 195, 351],
      [512, 384, 396]
    ]) {
      const m = ntMoon(w, h, 20, w * 0.6, edge);
      ok(m.side === true, `가로 ${w}×${h}: 옆에 자리가 있는데 쓰지 않음`);
      ok(m.x - m.r >= edge, `가로 ${w}×${h}: 달이 가운데 칸을 덮음 ${m.x - m.r} < ${edge}`);
      ok(m.x + m.r * 0.4 <= w, `가로 ${w}×${h}: 달이 화면 밖 x=${m.x} r=${m.r}`);
      ok(m.y - m.r >= 2 && m.y < h * 0.45, `가로 ${w}×${h}: 달의 높이 y=${m.y} r=${m.r}`);
    }
    // 옆으로 넓지만 가운데 칸이 꽉 찬 창: 세로 화면처럼 제목의 오른쪽에
    const tight = ntMoon(300, 280, 20, 218, 290);
    ok(
      !tight.side && tight.x - tight.r >= 218 && tight.y - tight.r >= 20,
      `좁은 가로 창의 달 ${JSON.stringify(tight)}`
    );
    // 아직 재지 못한 때(값이 0)에도 제자리
    const m0 = ntMoon(201, 437, 0, 0, 0);
    ok(m0.x > 201 * 0.6 && m0.x <= 201 && m0.y > 20 && m0.y < 437 * 0.3, `재기 전의 달 ${JSON.stringify(m0)}`);
    // 3. 글 뒤가 어지럽지 않게: 시작 화면에서만. 넓은 화면은 설정까지(가운데 칸의 바깥이라)
    ok(ntMoonShow('title', false, 0, 874) === 1, '시작 화면의 달');
    ok(ntMoonShow('title', false, 60, 874) > 0 && ntMoonShow('title', false, 60, 874) < 1, '내리는 동안 옅어짐');
    ok(ntMoonShow('title', false, 145, 874) === 0, '화면의 16%를 내리면 사라짐');
    ok(ntMoonShow('title', true, 200, 720) === 1, '옆자리의 달은 내려도 글과 겹치지 않아 그대로');
    ok(
      ntMoonShow('settings', false, 0, 874) === 0 && ntMoonShow('settings', true, 0, 720) === 1,
      '설정: 휴대폰은 숨김, 넓은 화면은 보임'
    );
    for (const k of ['help', 'prep', 'hub', 'codex', 'arch', 'shop'])
      ok(ntMoonShow(k, true, 0, 720) === 0 && ntMoonShow(k, false, 0, 874) === 0, k + '에 달이 비침');
    ok(ntMoonShow('title', false, 0, 0) === 1, '높이를 모르면 그대로');
  }
  // 3-2. 한 칸의 크기: 짧은 변이 150~320칸. 실제 창의 배경 그리기도 오류 없이
  if (typeof ntScale === 'function')
    for (const [w, h, want] of [
      [201, 437, 1],
      [180, 320, 1],
      [360, 640, 2],
      [390, 664, 2],
      [844, 390, 2],
      [427, 240, 1],
      [512, 248, 1],
      [640, 360, 2]
    ])
      ok(ntScale(w, h) === want, `${w}×${h}의 한 칸이 ${ntScale(w, h)}`);
  else ok(false, 'ntScale');
  {
    const G0 = typeof G === 'undefined' ? null : G;
    G = null;
    let err = null;
    try {
      for (const id of ['title', 'settings', 'help']) {
        show(id);
        render();
      }
    } catch (e) {
      err = e;
    }
    ok(!err, '시작 화면을 그리다 오류 ' + (err && err.message));
    // 풍경이 화면을 끝까지 덮고, 다른 앱에 오래 다녀와도 시계가 튀지 않는다
    const p0 = performance.now;
    let now = 5000,
      last = null;
    performance.now = () => now;
    ctx.drawImage = (...a) => (last = a);
    drawTitleBg();
    const t0 = titleT;
    now += 60000;
    drawTitleBg();
    ok(titleT - t0 > 0 && titleT - t0 <= 0.051, '1분 만에 돌아오니 풍경의 시계가 ' + (titleT - t0));
    ok(
      last && last.length === 9 && last[5] === 0 && last[6] === 0 && last[7] >= W * S * DPR && last[8] >= H * S * DPR,
      `풍경이 화면을 다 덮지 못함 ${last && last.slice(1).join()} · ${W * S * DPR}×${H * S * DPR}`
    );
    delete ctx.drawImage;
    performance.now = p0;
    show('title');
    G = G0;
  }
  // 4. 시작 화면에서는 배경이 비쳐 보이게 덮개를 옅게
  ok(
    /#overlay:has\(#title:not\(\[hidden\]\)\)\{[^}]*background/.test(
      require('fs').readFileSync('src/shell.html', 'utf8')
    ),
    '시작 화면의 덮개가 짙음'
  );
  if (fails.length) {
    console.log('FAIL title_night (' + fails.length + ')\n  ' + [...new Set(fails)].slice(0, 40).join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS title_night');
}
