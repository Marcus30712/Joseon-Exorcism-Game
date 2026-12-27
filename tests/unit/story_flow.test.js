// v23.13 막 이야기가 뜨는 때: 출정 · 평정 뒤 · 갈림길 뒤의 차례, 늘 · 처음 한 번 · 끔, 뜨지 않는 곳, 읽은 쪽의 저장
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
{
  const has = typeof storyDue === 'function' && typeof storyGo === 'function';
  ok(has, 'storyDue · storyGo 있음');
  if (has) {
    let T = 1e6;
    performance.now = () => T;
    fullOn = () => true;
    selChar = 'seonbi';
    const head = () =>
        modal === 'story'
          ? __els['#storyLab'].innerHTML.replace(/<[^>]+>/g, '') + '·' + __els['#storyHead'].textContent
          : modal,
      read = () => {
        T += 700;
        bookNext();
      },
      /* 창마다 할 일을 하며 다음 막까지. 지나온 창을 적는다 */
      log = [],
      walk = stop => {
        for (let i = 0; i < 60 && !stop(); i++) {
          log.push(head());
          if (modal === 'story') read();
          else if (modal === 'chest') $('#chestOk').onclick();
          else if (modal === 'tavern') openPath();
          else if (modal === 'pick' || modal === 'bless') (T += 700), (modal === 'pick' ? pickFns : blessPick)[0]();
          else if (modal === 'levelup') (T += 700), pickOpt(0);
          else break;
        }
        return log.splice(0);
      },
      start = (mode = 'normal') => {
        Object.assign(prep, {cards: [], hyung: [], curse: 0, diff: 'normal', mode, tale: null});
        show(null);
        begin();
      },
      /* 막의 우두머리를 쓰러뜨리고 창이 뜰 때까지 */
      win = () => {
        G.queue.length = 0;
        G.mid = null;
        G.midDone = true;
        spawnBoss(curStg().boss, false);
        G.boss.ph = 9;
        kill(G.boss);
        for (let i = 0; i < 400 && !modal; i++) {
          G.P.hp = G.P.maxHp;
          if (G.boss) kill(G.boss);
          G.queue.length = 0;
          update(1 / 60);
        }
      };
    meta.story = {};
    meta.set.story = 'on';
    /* ① 출정: 책장이 먼저, 막의 알림은 닫힌 뒤 */
    let told = 0;
    const st0 = stageToast;
    stageToast = () => (told++, st0());
    start();
    ok(head() === '제1막한양 저잣거리·길을 나서며', '① 출정 ' + head());
    ok(G.stage === 0 && G.time === 0, '① 막은 아직 시작 전');
    told = 0;
    read();
    ok(modal === null && told === 1, '① 닫힌 뒤 막 알림 ' + told + ' ' + modal);
    /* ② 평정 뒤 → 상자 → 주막 → 갈림길 → 길을 나서며 → 제2막 */
    win();
    let L = walk(() => !modal);
    ok(
      L.join(' > ') === '제1막한양 저잣거리·평정 뒤 > chest > tavern > pick > 제2막대숲 오솔길·길을 나서며',
      '② 차례 ' + L.join(' > ')
    );
    ok(G.stage === 1 && modal === null, '② 제2막이 시작되지 않음 ' + G.stage);
    /* ③ 도깨비 보물과 갈림길 보상은 이야기 뒤에 */
    G.dkBoon = true;
    G.path = {id: 'coins', hard: false};
    win();
    L = walk(() => modal === 'tavern');
    ok(
      L[0] === '제2막대숲 오솔길·평정 뒤' &&
        L[1] === 'pick' &&
        L[L.length - 1] === 'chest' &&
        L.filter(x => /평정/.test(x)).length === 1,
      '③ 차례 ' + L.join(' > ')
    );
    /* ④ 제9막 뒤에는 갈림길 없이 제10막 앞. 제10막의 평정 뒤는 결말이 맡는다 */
    show(null);
    G.stage = 8;
    openTavern();
    L = walk(() => !modal);
    ok(
      L.join(' > ') === 'tavern > 제10막근정전 앞뜰·길을 나서며' && G.stage === 9,
      '④ ' + L.join(' > ') + ' ' + G.stage
    );
    ok(!storyDue('10e') && !storyDue('15e'), '④ 결말이 맡는 쪽은 여기서 뜨지 않음');
    /* ⑤ 읽은 쪽이 저장된다 */
    const S = JSON.parse(localStorage.getItem(SAVE_KEY)).story;
    ok(['1s', '1e', '2s', '2e', '10s'].every(k => S[k]) && !S['3s'], '⑤ 저장 ' + JSON.stringify(S));
    /* ⑥ 처음 한 번: 읽은 쪽은 안 뜨고, 안 읽은 쪽은 뜬다 */
    meta.set.story = 'once';
    start();
    ok(modal === null, '⑥ 읽은 쪽이 또 뜸 ' + head());
    G.stage = 2;
    win();
    ok(head() === '제3막범 나오는 고개·평정 뒤', '⑥ 안 읽은 쪽 ' + head());
    /* ⑦ 끔(옛 시험이 쓰는 false도) */
    for (const v of ['off', false]) {
      meta.set.story = v;
      meta.story = {};
      start();
      ok(modal === null, '⑦ 끔인데 뜸 ' + v);
      win();
      ok(modal === 'chest', '⑦ 끔이면 곧바로 상자 ' + head());
    }
    /* ⑧ 뜨지 않는 곳: 끝없는 밤 · 원정 · 설화 · 시험장 */
    meta.set.story = 'on';
    start();
    read();
    G.loop = 1;
    ok(!storyDue('2s'), '⑧ 끝없는 밤');
    G.loop = 0;
    G.lab = true;
    ok(!storyDue('2s'), '⑧ 시험장');
    G.lab = false;
    ok(storyDue('2s'), '⑧ 본편 첫 바퀴');
    start('rush');
    ok(modal !== 'story' && !storyDue('2s'), '⑧ 원정 ' + modal);
    taleStart('woochi');
    ok(modal === 'scene' && !storyDue('2s'), '⑧ 설화 ' + modal);
    /* ⑨ 다시 하기도 출정이다 */
    start();
    read();
    $('#againBtn').onclick();
    ok(head() === '제1막한양 저잣거리·길을 나서며', '⑨ 다시 하기 ' + head());
    read();
    /* ⑩ 무료 플레이의 끝: 제5막의 평정 뒤 → 상자 → 코드 창 */
    fullOn = () => false;
    G.stage = 4;
    win();
    L = walk(() => modal === 'pick');
    ok(
      L.join(' > ') === '제5막폐허가 된 산사·평정 뒤 > chest' && modal === 'pick' && trialStop(),
      '⑩ ' + L.join(' > ') + ' ' + modal
    );
    fullOn = () => true;
    /* ⑪ 북으로 간 판: 제11막 앞 */
    start();
    read();
    G.stage = 9;
    G.north = true;
    show(null);
    openTavern();
    L = walk(() => !modal);
    ok(L[L.length - 1] === '제11막홍제원 고개·길을 나서며' && G.stage === 10, '⑪ ' + L.join(' > '));
    /* ⑫ 저장 바로잡기: 아는 쪽만 남고, 결말을 본 옛 저장은 그 쪽을 읽은 것으로 */
    meta.story = {'1s': 1, '99s': 1, x: 2};
    meta.ending.seen = true;
    meta.north.ending = false;
    storyNorm();
    ok(Object.keys(meta.story).sort().join() === '10e,1s', '⑫ ' + Object.keys(meta.story).join());
    meta.story = 'x';
    meta.north.ending = true;
    storyNorm();
    ok(Object.keys(meta.story).sort().join() === '10e,15e', '⑫ 틀어진 저장 ' + JSON.stringify(meta.story));
    ok(metaSetDefaults({}).story === 'on', '⑬ 처음 값은 늘');
    meta.set.story = '엉뚱';
    normSet();
    ok(meta.set.story === 'on', '⑬ 모르는 값은 처음 값으로');
    /* ⑭ 읽은 쪽은 창을 여는 순간 저장에 남는다(읽는 도중 앱이 닫혀도) */
    meta.story = {};
    saveMeta();
    start();
    ok(
      modal === 'story' && (JSON.parse(localStorage.getItem(SAVE_KEY)).story || {})['1s'] === 1,
      '⑭ 여는 순간 저장되지 않음'
    );
    read();
    /* ⑮ 간체로 바꾸면 스물여덟 편이 모두 간체, 돌아오면 원문 */
    const ko = {...ACT_STORY},
      han = o => Object.values(o).filter(t => /[가-힣]/.test(t)).length;
    setLang('zh', false);
    ok(
      han(ACT_STORY) === 0 && !/[가-힣]/.test(storyPage('1s').go + storyPage('1e').title),
      '⑮ 간체인데 한글 ' + han(ACT_STORY)
    );
    setLang('ko', false);
    ok(
      Object.keys(ko).every(k => ACT_STORY[k] === ko[k]),
      '⑮ 한국어로 돌아오지 않음'
    );
  }
}
if (fails.length) {
  console.log('FAIL story_flow (' + fails.length + ')\n  ' + fails.slice(0, 20).join('\n  '));
  process.exit(1);
}
console.log(
  'PASS story_flow (출정 · 평정 뒤 · 갈림길 뒤 · 늘 · 처음 한 번 · 끔 · 뜨지 않는 곳 · 무료의 끝 · 북으로 · 저장)'
);
