// v23.9 빠르게 두 번 누름: 창이 바뀐 바로 뒤 같은 자리에 떨어진 둘째 누름은 버린다(「수련 도장」을 두 번 누르니 수련을 사 버리던 것)
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  const ready = typeof ghostTap === 'function' && typeof tapHere === 'function';
  ok(ready, 'ghostTap(x, y) · tapHere(x, y)');
  if (ready) {
    const p0 = performance.now;
    let now = 10000;
    performance.now = () => now;
    G = null;
    renderTitle();
    show('title');
    now += 5000;
    ok(ghostTap(300, 560) === false, '아무것도 누르지 않았는데 버림');
    tapHere(300, 560);
    show('shop');
    now += 120;
    ok(ghostTap(306, 552) === true, '창이 바뀐 바로 뒤 같은 자리의 둘째 누름을 받아들임');
    ok(ghostTap(300, 620) === false, '다른 자리를 누른 것까지 버림');
    now += 400;
    ok(ghostTap(306, 552) === false, '반 초가 지났는데도 버림');
    // 같은 창 안에서 빠르게 여러 번 누르는 것은 그대로(수련을 잇달아 사기)
    tapHere(300, 560);
    show('shop');
    now += 60;
    ok(ghostTap(300, 560) === false, '같은 창을 다시 그렸을 뿐인데 버림');
    // 창이 닫히고 다시 열린 때
    show('title');
    now += 60;
    ok(ghostTap(300, 560) === true, '돌아온 바로 뒤의 둘째 누름을 받아들임');
    performance.now = p0;
  }
  if (fails.length) {
    console.log('FAIL double_tap (' + fails.length + ')\n  ' + [...new Set(fails)].join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS double_tap');
}
