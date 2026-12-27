// v23.13 옛 책의 책장 창: 글과 단추, 쪽 넘기기, 0.6초 동안 눌리지 않음, 글쇠, 정지 창에 덮이지 않음
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
{
  const shell = require('fs').readFileSync('src/shell.html', 'utf8'),
    has = typeof openBook === 'function' && typeof bookNext === 'function';
  ok(has, 'openBook · bookNext 있음');
  for (const id of ['story', 'storyArt', 'storyLab', 'storyHead', 'storyText', 'storyFoot', 'storyNo', 'storyNext'])
    ok(shell.includes('id="' + id + '"'), '틀에 #' + id + ' 없음');
  if (has) {
    let T = 1e6;
    performance.now = () => T;
    newGame('seonbi', null, 0, 'normal');
    G.queue.length = 0;
    show(null);
    const txt = id => __els['#' + id].textContent,
      PG = [
        {lab: ['제7막', '백두산 골짜기'], title: '길을 나서며', t: '눈 덮인 골짜기.', pic: '1s', go: '길을 나선다'},
        {eye: '전갈 2/3', title: '북쪽에서 온 장계', t: '장계가 올라오고 있소.', pic: '1e', foot: '덧글'},
        {eye: '맺음말', title: '선비의 새벽', t: '붓을 꺾으려다 그만두었다.', pic: '없는 쪽'}
      ];
    ok(PICK_SCREENS.has('story'), '① 고르기 창 보호에 story가 들어 있어야 함');
    /* 한 쪽짜리 */
    let done = 0,
      at = 'x';
    const end = () => (done++, (at = modal));
    openBook([PG[0]], end);
    ok(modal === 'story', '② 창이 열리지 않음 ' + modal);
    ok(
      txt('storyHead') === '길을 나서며' && txt('storyText') === '눈 덮인 골짜기.',
      '② 글 ' + txt('storyHead') + '/' + txt('storyText')
    );
    ok(txt('storyNext') === '길을 나선다', '② 단추 ' + txt('storyNext'));
    ok(__els['#storyLab'].innerHTML === '<b>제<i>7</i>막</b>백두산 골짜기', '② 이름표 ' + __els['#storyLab'].innerHTML);
    ok(txt('storyNo') === '' && txt('storyFoot') === '', '② 한 쪽이면 쪽수도 덧글도 없음');
    /* 싸우던 손가락: 0.6초 안에는 넘어가지 않는다 */
    bookNext();
    T += 590;
    bookNext();
    ok(modal === 'story' && done === 0, '③ 0.6초 안에 넘어감');
    T += 20;
    bookNext();
    ok(done === 1 && modal === null && at === null, '③ 닫힌 뒤 한 번 ' + [done, modal, at]);
    bookNext();
    ok(done === 1, '③ 닫힌 창이 또 넘어감');
    /* 여러 쪽 */
    done = 0;
    openBook(PG, end);
    T += 700;
    bookNext();
    ok(modal === 'story' && txt('storyHead') === '북쪽에서 온 장계', '④ 둘째 쪽 ' + txt('storyHead'));
    ok(
      __els['#storyLab'].innerHTML === '<b>전갈</b>' && txt('storyNo') === '2/3',
      '④ 이름표와 쪽수 ' + __els['#storyLab'].innerHTML + txt('storyNo')
    );
    ok(txt('storyFoot') === '덧글' && txt('storyNext') === '책장을 넘긴다', '④ 덧글과 단추 ' + txt('storyNext'));
    bookNext();
    ok(txt('storyHead') === '북쪽에서 온 장계', '④ 넘긴 직후의 두 번째 누름이 한 쪽을 건너뜀');
    T += 300;
    bookNext();
    ok(
      txt('storyHead') === '선비의 새벽' && txt('storyNo') === '' && txt('storyFoot') === '',
      '④ 셋째 쪽 ' + txt('storyHead')
    );
    ok(txt('storyNext') === '책을 덮는다', '④ 마지막 단추 ' + txt('storyNext'));
    /* 글쇠와 바깥일 */
    __keydown({code: 'Escape'});
    ok(modal === 'story', '⑤ Escape가 창을 바꿈 ' + modal);
    for (const f of __ev.blur || []) f({});
    ok(modal === 'story', '⑤ 창을 나갔다 오면 정지 창이 덮음 ' + modal);
    __keydown({code: 'Enter', repeat: true});
    ok(done === 0, '⑤ 누르고 있는 글쇠로 넘어감');
    T += 300;
    __keydown({code: 'Enter'});
    ok(done === 1 && modal === null, '⑤ Enter로 넘어가지 않음');
    for (const e of [{code: 'Space'}, {code: 'Digit1', key: '1'}]) {
      done = 0;
      openBook([PG[0]], end);
      T += 700;
      __keydown(e);
      ok(done === 1, '⑤ ' + e.code + '로 넘어가지 않음');
    }
    /* 쪽이 없으면 창 없이 바로 다음 일 */
    done = 0;
    openBook([], end);
    ok(done === 1 && modal === null, '⑥ 빈 책');
    /* 시간은 멈춰 있다: 창이 뜬 동안 화면을 그려도 판의 시각이 그대로 */
    openBook([PG[0]], end);
    const t0 = G.time;
    for (let i = 0; i < 30; i++) frame((T += 16));
    ok(G.time === t0, '⑦ 창이 떠 있는데 시간이 흐름 ' + (G.time - t0));
  }
}
if (fails.length) {
  console.log('FAIL story_window (' + fails.length + ')\n  ' + fails.slice(0, 20).join('\n  '));
  process.exit(1);
}
console.log('PASS story_window (글 · 단추 · 쪽 넘기기 · 0.6초 · 글쇠 · 정지 창에 덮이지 않음 · 시간 멈춤)');
