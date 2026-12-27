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
    /* Space로 책을 덮고 곧바로 한 번 더 쳐도 신내림이 나가지 않는다. 0.4초가 지나면 신내림 */
    {
      let called = 0;
      const c0 = castCall;
      castCall = () => called++;
      openBook([PG[0]], end);
      T += 700;
      __keydown({code: 'Space'});
      T += 120;
      __keydown({code: 'Space'});
      ok(modal === null && called === 0, '⑤ 두 번 친 Space가 신내림을 씀 ' + called);
      T += 500;
      __keydown({code: 'Space'});
      ok(called === 1, '⑤ 조금 뒤의 Space로도 신내림이 안 나감 ' + called);
      castCall = c0;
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
    T += 700;
    bookNext();
    /* 과업 알림은 글을 가리지 않게: 떠 있던 것은 거두고, 읽는 동안 온 것도 기다렸다가 덮은 뒤에 다섯 초씩 */
    const box = $('#ach'),
      timers = [],
      st0 = setTimeout,
      ce0 = document.createElement,
      names = () => box.children.map(d => (/<b>([^<]*)/.exec(d.innerHTML) || [])[1]).join(),
      wrap = d => {
        d.remove = () => (box.children = box.children.filter(x => x !== d));
        d.cloneNode = () => wrap(Object.assign(ce0(), {innerHTML: d.innerHTML}));
        return d;
      };
    box.children = [];
    box.appendChild = d => box.children.push(d);
    document.createElement = () => wrap(ce0());
    setTimeout = (f, ms) => timers.push([f, ms]);
    const [a, b] = TASKS;
    taskToast(a);
    ok(names() === a.n, '⑧ 평소의 알림 ' + names());
    openBook([PG[0], PG[1]], end);
    ok(names() === '', '⑧ 떠 있던 알림이 책장을 가림 ' + names());
    taskToast(b);
    ok(names() === '', '⑧ 읽는 동안 온 알림이 책장을 가림 ' + names());
    const old = timers.splice(0); // 앞서 걸어 둔 시계는 덮은 뒤에 다 된다
    T += 700;
    bookNext();
    ok(names() === '', '⑧ 책장을 넘겼을 뿐인데 알림이 뜸');
    T += 700;
    bookNext();
    ok(names() === a.n + ',' + b.n, '⑧ 덮은 뒤에 알림이 돌아오지 않음 ' + names());
    for (const [f] of old) f();
    ok(names() === a.n + ',' + b.n, '⑧ 거두기 전의 시계가 다시 띄운 알림을 지움 ' + names());
    ok(timers.filter(x => x[1] === 5000).length === 2, '⑧ 다섯 초씩 ' + timers.map(x => x[1]));
    for (const [f] of timers.splice(0)) f();
    ok(names() === '', '⑧ 때가 지나도 알림이 남음');
    openBook([PG[0]], end);
    T += 700;
    bookNext();
    ok(names() === '', '⑧ 지난 알림이 다시 뜸');
    setTimeout = st0;
    document.createElement = ce0;
    /* 다음 쪽도 같은 삽화면 그대로 두고, 다른 삽화면 지우고 새로 */
    let wiped = 0;
    $('#storyArt').getContext = () => ({clearRect: () => wiped++, drawImage() {}});
    const flip = pics => {
      wiped = 0;
      openBook(
        pics.map(pic => ({eye: '시험', title: '가', t: '나', pic})),
        null
      );
      for (const _ of pics) (T += 700), bookNext();
      return wiped;
    };
    ok(flip(['end', 'end', 'end']) === 1, '⑨ 같은 삽화인데 다시 그려 깜빡임 ' + wiped);
    ok(flip(['end', 'north']) === 2, '⑨ 다른 삽화인데 그대로 ' + wiped);
    ok(flip(['end']) === 1, '⑨ 새로 열었는데 앞의 삽화가 남음 ' + wiped);
    /* 삽화가 틀려도 창은 열리고 넘어간다. 까닭은 오류 기록에 */
    const p0 = STORY_PIC['3s'],
      note0 = diagNote,
      notes = [];
    STORY_PIC['3s'] = () => {
      throw new Error('붓이 부러짐');
    };
    diagNote = (k, m) => notes.push(k + ' ' + m);
    storySeen.m.clear();
    let broke = '';
    done = 0;
    try {
      openBook([storyPage('3s')], end);
      T += 700;
      bookNext();
    } catch (e) {
      broke = e.message;
    }
    ok(!broke && done === 1 && /붓이 부러짐/.test(notes.join()), '⑩ 삽화가 틀리면 창이 막힘 ' + broke + ' ' + notes);
    STORY_PIC['3s'] = p0;
    diagNote = note0;
  }
}
if (fails.length) {
  console.log('FAIL story_window (' + fails.length + ')\n  ' + fails.slice(0, 20).join('\n  '));
  process.exit(1);
}
console.log(
  'PASS story_window (글 · 단추 · 쪽 넘기기 · 0.6초 · 글쇠 · 정지 창에 덮이지 않음 · 시간 멈춤 · 알림은 덮은 뒤에)'
);
