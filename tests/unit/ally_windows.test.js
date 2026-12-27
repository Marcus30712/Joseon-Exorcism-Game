// v23.12 창에 나오는 조력자의 그림: 펫 고르는 창 · 상태 창 · 왼쪽 위 칸 · 도움말 · 본부 · 전갈 · 설화
// 설계: docs/superpowers/specs/2026-12-27-helpers-design.md
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
{
  meta.set.story = false;
  /* 캔버스 → 「이름표+장면」(다듬은 그림이든 아니든) */
  const nameOf = c => {
    for (const k in ALLY_PICS) if (ALLY_PICS[k].n === c || ALLY_PICS[k].raw.n === c) return k;
    return '?';
  };
  /* f가 창에 넣으려고 그림 주소로 바꾼 것들 */
  const shown = f => {
    const L = [],
      b0 = big;
    big = (c, s) => {
      const k = nameOf(c);
      L.push(k + '×' + s);
      return 'pic:' + k;
    };
    let out;
    try {
      out = f();
    } finally {
      big = b0;
    }
    return [L, out];
  };
  const start = () => {
    newGame('seonbi', null, 0, 'normal', 'normal', 9);
    G.queue.length = 0;
    show(null);
  };

  /* 펫 고르는 창: 레벨 4의 모습을 크게, 자라는 네 모습을 작게 */
  start();
  const cards = [],
    box = $('#petCards'),
    ap0 = box.appendChild;
  box.appendChild = c => (cards.push(c), ap0.call(box, c));
  shown(openPet);
  box.appendChild = ap0;
  ok(cards.length === 3, '고르는 창 카드 ' + cards.length);
  ['tiger', 'bear', 'falcon'].forEach((t, i) => {
    const h = (cards[i] && cards[i].innerHTML) || '',
      pics = [...h.matchAll(/src="pic:(\w+)"/g)].map(m => m[1]);
    ok(pics.join() === [t + '20', t + '10', t + '20', t + '30', t + '40'].join(), `고르는 창 ${t}: ${pics}`);
    ok(
      h.includes(_t('펫 레벨 4 · 6 · 8에 모습이 자란다')) && [1, 4, 6, 8].every(l => h.includes('Lv ' + l + '<')),
      `고르는 창 ${t}: 자라는 레벨을 적음`
    );
  });

  /* 왼쪽 위 칸과 상태 창은 지금 모습 */
  for (const [type, lv, k] of [
    ['tiger', 1, 'tiger10'],
    ['bear', 6, 'bear30'],
    ['falcon', 9, 'falcon40']
  ]) {
    start();
    pickPet(type);
    G.pet.lv = lv;
    ok(shown(buildHTML)[1].includes('pic:' + k), `칸: ${type} 레벨 ${lv}`);
    stTab = 'w';
    const [L] = shown(renderStatus);
    ok(
      L.some(q => q.startsWith(k + '×')) && !L.some(q => q.startsWith(type) && !q.startsWith(k + '×')),
      `상태 창: ${type} 레벨 ${lv} (${L.filter(q => q.startsWith(type))})`
    );
  }
}
if (fails.length) {
  console.log('FAIL ally_windows (' + fails.length + ')\n  ' + [...new Set(fails)].slice(0, 40).join('\n  '));
  process.exitCode = 1;
} else console.log('PASS ally_windows');
