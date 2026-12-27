// v23.13 진혼록의 「이야기」 탭: 열다섯 막 서른 쪽, 읽은 쪽만 열리고, 다시 읽어도 판과 기록을 건드리지 않는다
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
{
  const shell = require('fs').readFileSync('src/shell.html', 'utf8'),
    has = typeof storyTabHTML === 'function' && typeof storyOpen === 'function';
  ok(has, 'storyTabHTML · storyOpen 있음');
  ok(/id="tabStory"/.test(shell), '틀에 다섯째 탭이 없음');
  if (has) {
    let T = 1e6;
    performance.now = () => T;
    const read = () => {
        T += 700;
        bookNext();
      },
      count = (h, s) => h.split(s).length - 1;
    /* 처음: 모두 빈 종이 */
    meta.story = {};
    openCodex('title');
    $('#tabStory').onclick();
    let H = $('#codexBody').innerHTML;
    ok(modal === 'codex' && codexTab === 'story', '① 탭이 열리지 않음 ' + modal + ' ' + codexTab);
    ok($('#tabStory').textContent === '이야기', '① 탭의 이름 ' + $('#tabStory').textContent);
    ok(
      count(H, 'class="rw"') === 15 && count(H, '빈 종이') === 30 && count(H, 'data-story') === 0,
      '① 열다섯 줄 서른 쪽의 빈 종이 ' + [count(H, 'class="rw"'), count(H, '빈 종이')]
    );
    ok(/막 이야기 0 \/ 30/.test($('#codexSum').textContent), '① 셈 ' + $('#codexSum').textContent);
    for (const s of STAGES) ok(H.includes(s.name), '① 막 이름이 없음 ' + s.name);
    /* 이야기를 끈 사람에게는 채우는 법을 알린다(막을 넘어도 채워지지 않으므로) */
    meta.set.story = 'off';
    renderCodex();
    ok(/설정에서/.test($('#codexSum').textContent), '① 끈 사람의 안내 ' + $('#codexSum').textContent);
    meta.set.story = 'on';
    renderCodex();
    ok(/막을 넘을 때마다/.test($('#codexSum').textContent), '① 켠 사람의 안내 ' + $('#codexSum').textContent);
    /* 읽은 쪽만 눌린다 */
    meta.story = {'1s': 1, '1e': 1, '7s': 1, '10e': 1, '15e': 1};
    renderCodex();
    H = $('#codexBody').innerHTML;
    ok(
      count(H, 'data-story') === 5 && count(H, '빈 종이') === 25,
      '② ' + [count(H, 'data-story'), count(H, '빈 종이')]
    );
    for (const [id, pic] of [
      ['1s', '1s'],
      ['1e', '1e'],
      ['7s', '7s'],
      ['10e', 'end'],
      ['15e', 'north']
    ])
      ok(H.includes(`data-story="${id}"`) && H.includes(`data-pic="${pic}"`), '② 쪽과 그림 ' + id);
    ok(/막 이야기 5 \/ 30/.test($('#codexSum').textContent), '② 셈 ' + $('#codexSum').textContent);
    storyOpen('2s');
    ok(modal === 'codex', '③ 읽지 않은 쪽이 열림');
    /* 눌러서 다시 읽고, 닫으면 보던 자리의 탭으로 */
    $('#overlay').scrollTop = 420;
    const before = JSON.stringify([meta.story, meta.ending, meta.north, meta.stats, meta.coins, meta.done]);
    storyOpen('7s');
    ok(
      modal === 'story' &&
        $('#storyText').textContent === ACT_STORY['7s'] &&
        $('#storyNext').textContent === '책을 덮는다',
      '④ 다시 읽기 ' + modal + ' ' + $('#storyNext').textContent
    );
    $('#overlay').scrollTop = 0;
    read();
    ok(
      modal === 'codex' && codexTab === 'story' && $('#overlay').scrollTop === 420,
      '④ 닫으면 탭으로 ' + modal + ' ' + $('#overlay').scrollTop
    );
    /* 제10막 뒤는 결말 네 쪽, 제15막 뒤는 2부 결말 세 쪽. 글은 한 글자도 다르지 않다 */
    const all = id => {
      const L = [];
      storyOpen(id);
      while (modal === 'story' && L.length < 9) {
        L.push([$('#storyHead').textContent, $('#storyText').textContent, bookPages[bookI].pic].join('|'));
        read();
      }
      return L;
    };
    let L = all('10e');
    ok(
      L.length === 4 && L.every((x, i) => x === ENDING.common[i].title + '|' + ENDING.common[i].t + '|end'),
      '⑤ 결말 ' + L.length
    );
    L = all('15e');
    ok(
      L.length === 3 && L.every((x, i) => x === ENDING.north[i].title + '|' + ENDING.north[i].t + '|north'),
      '⑤ 2부 결말 ' + L.length
    );
    ok(
      JSON.stringify([meta.story, meta.ending, meta.north, meta.stats, meta.coins, meta.done]) === before,
      '⑥ 다시 읽었더니 기록이 바뀜'
    );
    /* 출정을 마친 화면에서 열어도 판은 그대로 */
    newGame('uiwon', null, 0, 'normal');
    G.queue.length = 0;
    show(null);
    G.over = true;
    openCodex('over');
    $('#tabStory').onclick();
    const g = [G.time, G.stage, G.coins, G.P.hp].join();
    storyOpen('1e');
    read();
    ok([G.time, G.stage, G.coins, G.P.hp].join() === g && G.over, '⑦ 판이 바뀜');
    /* 다른 탭으로 갔다 와도 */
    $('#tabTask').onclick();
    ok(codexTab === 'task', '⑧ 다른 탭');
    /* 결말 · 전갈 · 견습의 옛 글(v23.12)은 그대로다 */
    const crypto = require('crypto'),
      sum = crypto
        .createHash('md5')
        .update(
          JSON.stringify(
            [...ENDING.common, ...ENDING.north, ...ENDING.dispatch, ...ENDING.apprentice]
              .map(p => [p.title, p.t])
              .concat(Object.entries(ENDING.epi))
          ).replace(/진혼록/g, '퇴마록') // v23.14 책 이름만 바뀌었다
        )
        .digest('hex');
    ok(sum === '373005a461f0ae312a3302067082963d', '⑨ 옛 글이 바뀜 ' + sum);
  }
}
if (fails.length) {
  console.log('FAIL story_tab (' + fails.length + ')\n  ' + fails.slice(0, 20).join('\n  '));
  process.exit(1);
}
console.log(
  'PASS story_tab (서른 쪽 · 읽은 쪽만 · 다시 읽기 · 보던 자리 · 결말 네 쪽과 세 쪽 · 기록 그대로 · 옛 글 그대로)'
);
