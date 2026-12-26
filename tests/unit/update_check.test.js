// v23.9 업데이트 확인: 새 판이 나오면 시작 화면에 한 줄로 알리고, 누르면 새 판으로 다시 연다. 저장은 그대로, 판은 끊지 않는다
(async () => {
  const fs = require('fs'),
    fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  const has = n => {
    try {
      return typeof eval(n) === 'function';
    } catch (e) {
      return false;
    }
  };
  // 1. 판 번호 견주기
  if (has('verNewer')) {
    for (const [a, b, want] of [
      ['v23.10', 'v23.9', true],
      ['v23.9', 'v23.10', false],
      ['v23.9', 'v23.9', false],
      ['v23.9.1', 'v23.9', true],
      ['v23.9', 'v23.9.1', false],
      ['v24.0', 'v23.99', true],
      ['', 'v23.9', false],
      [undefined, 'v23.9', false],
      ['<b>', 'v23.9', false]
    ])
      ok(verNewer(a, b) === want, `${a} > ${b}가 ${verNewer(a, b)}`);
  } else ok(false, 'verNewer');
  // 2. 빌드가 판 번호 파일을 맞추고, 오프라인 일꾼은 저장본으로 답하지 않는다
  let vj = null;
  try {
    vj = JSON.parse(fs.readFileSync('version.json', 'utf8'));
  } catch (e) {}
  ok(vj && vj.ver === GAME_VER, `version.json의 판 번호 ${vj && vj.ver} · 게임 ${GAME_VER}`);
  {
    const sw = fs.readFileSync('sw.js', 'utf8'),
      asked = [],
      on = {};
    const run = new Function('self', 'caches', 'fetch', 'location', 'Response', 'URL', sw);
    run(
      {addEventListener: (t, f) => (on[t] = f), skipWaiting() {}, clients: {claim() {}}},
      {
        open: () => Promise.resolve({match: () => Promise.resolve(), put() {}, addAll: () => Promise.resolve()}),
        match: () => Promise.resolve(),
        keys: () => Promise.resolve([])
      },
      r => (asked.push(r.url), Promise.resolve({ok: false})),
      {origin: 'https://a.io'},
      Response,
      URL
    );
    const go = u => {
      let own = false;
      on.fetch({request: {method: 'GET', url: u}, respondWith: () => (own = true)});
      return own;
    };
    ok(go('https://a.io/g/version.json?t=1') === false, 'sw.js가 판 번호를 저장본으로 답함');
    ok(go('https://a.io/g/index.html') === true, 'sw.js가 게임 파일을 다루지 않음');
  }
  if (!has('checkUpdate') || !has('applyUpdate') || !has('updWelcome')) {
    ok(false, 'checkUpdate · applyUpdate · updWelcome');
    return end();
  }
  const f0 = globalThis.fetch,
    bar = $('#updBar'),
    text = () => $('#updText').textContent,
    note = () => $('#updNote').textContent,
    fresh = () => Object.assign(UPD, {ver: null, st: '', say: null, quiet: 0, busy: false, at: 0});
  let asked = [];
  const serve = ver => {
    globalThis.fetch = (u, o) => {
      asked.push([String(u), o && o.cache]);
      return Promise.resolve({ok: true, json: () => Promise.resolve({ver})});
    };
  };
  // 3. 파일로 열었거나 서버가 없으면 묻지 않는다. 직접 누르면 까닭을 말한다
  serve('v99.0');
  for (const L of [undefined, {protocol: 'file:', pathname: '/x/index.html', search: ''}]) {
    if (L) globalThis.location = L;
    fresh();
    G = null;
    show('title');
    await checkUpdate();
    ok(asked.length === 0 && bar.hidden === true, `서버가 없는데 물어봄 ${asked.length}`);
    openSettings('title');
    await checkUpdate(true);
    ok(asked.length === 0 && /이 주소에서는/.test(note()), '까닭을 말하지 않음 ' + note());
  }
  globalThis.location = {protocol: 'https:', pathname: '/Joseon-Exorcism-Game/', search: '?v=1', reload() {}};
  const tick = () => new Promise(r => setImmediate(r));
  // 4-0. 게임을 열면 한 번 묻고, 새 판이면 바로 알린다(가장 흔한 길)
  fresh();
  renderTitle();
  show('title');
  asked = [];
  serve('v99.0');
  for (const f of __ev.load || []) f();
  await tick();
  ok(
    asked.length === 1 && bar.hidden === false && /v99\.0/.test(text()),
    `게임을 열었는데 새 판을 묻지 않음 ${asked.length} ${text()}`
  );
  // 4. 시작 화면의 알림
  fresh();
  show('title');
  asked = [];
  serve(GAME_VER);
  await checkUpdate();
  ok(bar.hidden === true, '같은 판인데 알림이 뜸');
  ok(
    asked.length === 1 && /version\.json\?/.test(asked[0][0]) && asked[0][1] === 'no-store',
    '저장본을 거치지 않고 물어봄 ' + JSON.stringify(asked)
  );
  serve('v0.1');
  await checkUpdate();
  ok(bar.hidden === true, '낮은 판인데 알림이 뜸');
  serve('v99.0');
  let fit = 0;
  const fit0 = fitTitle;
  fitTitle = () => fit++;
  await checkUpdate();
  fitTitle = fit0;
  ok(bar.hidden === false && /v99\.0/.test(text()) && $('#updBtn').hidden === false, '새 판인데 알림이 없음 ' + text());
  ok(fit > 0, '알림이 떠서 길어졌는데 한 장에 다시 맞추지 않음');
  // 언어를 바꾸면 알림도 그 언어로
  switchLang('zh');
  ok(bar.hidden === false && /v99\.0/.test(text()) && !/[가-힣]/.test(text()), '간체로 바꿨는데 알림이 ' + text());
  switchLang('ko');
  ok(/[가-힣]/.test(text()), '한국어로 되돌렸는데 알림이 ' + text());
  // 다른 창에 다녀와도 그대로
  $('#hubBtn').onclick();
  renderTitle();
  show('title');
  ok(bar.hidden === false, '다른 창에 다녀오니 알림이 사라짐');
  // 5. 인터넷이 없을 때: 조용히. 직접 누르면 말한다
  fresh();
  renderTitle();
  globalThis.fetch = () => Promise.reject(new Error('offline'));
  await checkUpdate();
  ok(bar.hidden === true, '인터넷이 없는데 알림이 뜸');
  openSettings('title');
  const note0 = note();
  ok(
    /시작 화면에서 알려/.test(note0) && $('#updVer').textContent === GAME_VER,
    `설정의 처음 글 ${note0} · ${$('#updVer').textContent}`
  );
  await $('#updCheckBtn').onclick();
  ok(/확인하지 못/.test(note()) && $('#updCheckBtn').disabled === false, '직접 눌렀는데 까닭이 없음 ' + note());
  globalThis.fetch = () => Promise.resolve({ok: false, status: 404, json: () => Promise.resolve({ver: GAME_VER})});
  await $('#updCheckBtn').onclick();
  ok(/확인하지 못/.test(note()), '파일이 없을 때 ' + note());
  serve(GAME_VER);
  await $('#updCheckBtn').onclick();
  ok(/최신 판/.test(note()), '최신 판이라고 알려 주지 않음 ' + note());
  $('#setBack').onclick();
  openSettings('title');
  ok(note() === note0, '다시 열었는데 앞의 대답이 남음 ' + note());
  // 6. 설정에서 새 판을 찾으면 그 자리에서 받는다
  serve('v99.0');
  await $('#updCheckBtn').onclick();
  ok(
    /v99\.0/.test(note()) && /받기/.test($('#updCheckBtn').textContent),
    `설정에서 찾은 새 판 ${note()} · ${$('#updCheckBtn').textContent}`
  );
  // 7. 받기: 지금 주소와 index.html을 저장본 없이 받고 다시 연다. 실패해도 다시 연다
  let reloaded = 0;
  const got = [];
  globalThis.fetch = (u, o) => (got.push([String(u), o && o.cache]), Promise.resolve({ok: true}));
  await applyUpdate(() => reloaded++);
  ok(reloaded === 1, `다시 열기 ${reloaded}번`);
  const files = got.filter(g => !/version\.json/.test(g[0]));
  ok(
    files.length === 2 &&
      files.every(g => g[1] === 'reload') &&
      files.some(g => /index\.html$/.test(g[0])) &&
      files.some(g => g[0] === '/Joseon-Exorcism-Game/?v=1'),
    '새 파일 받기 ' + JSON.stringify(got)
  );
  // 하나라도 받았으면 연다. 하나도 못 받았으면 열지 않고 그렇게 말한다(인터넷이 없는 채 다시 열면 게임 대신 빈 화면이 될 수 있다)
  globalThis.fetch = u =>
    /index\.html$|version\.json/.test(u) ? Promise.resolve({ok: true}) : Promise.reject(new Error('x'));
  reloaded = 0;
  await applyUpdate(() => reloaded++);
  ok(reloaded === 1, '하나를 받았는데 열지 않음');
  for (const [why, f] of [
    ['인터넷이 없음', () => Promise.reject(new Error('x'))],
    ['서버가 고장', () => Promise.resolve({ok: false, status: 503})],
    [
      '인터넷이 없는데 오프라인 일꾼이 저장본으로 답함',
      u => (/version\.json/.test(u) ? Promise.reject(new Error('x')) : Promise.resolve({ok: true}))
    ]
  ]) {
    fresh();
    show('title');
    serve('v99.0');
    await checkUpdate();
    let n = 0;
    location.reload = () => n++;
    globalThis.fetch = f;
    await $('#updBtn').onclick();
    ok(n === 0, why + ': 받지 못했는데 다시 엶');
    ok(
      /받지 못했/.test(text()) && $('#updBtn').hidden === false && $('#updBtn').disabled === false,
      `${why}: 받지 못했다는 말과 다시 누를 단추 ${text()}`
    );
    ok(localStorage.getItem(UPD_KEY) === null, why + ': 받지 못한 판을 적어 둠');
    // 인터넷이 돌아와 다시 꺼내거나 다른 창에 다녀오면 새 판 알림으로 돌아온다
    serve('v99.0');
    await checkUpdate();
    ok(/v99\.0/.test(text()), why + ': 인터넷이 돌아왔는데 여전히 ' + text());
    UPD.st = 'lost';
    $('#hubBtn').onclick();
    renderTitle();
    show('title');
    ok(/v99\.0/.test(text()), why + ': 다른 창에 다녀왔는데 여전히 ' + text());
    openSettings('title');
    ok(/받기/.test($('#updCheckBtn').textContent), why + ': 설정에서도 다시 받을 수 있음');
  }
  // 오프라인 일꾼의 새 파일을 못 받아도 오류로 남지 않는다
  {
    const sw0 = navigator.serviceWorker;
    let loose = 0;
    const un = () => loose++;
    process.on('unhandledRejection', un);
    navigator.serviceWorker = {getRegistration: async () => ({update: () => Promise.reject(new Error('503'))})};
    globalThis.fetch = () => Promise.resolve({ok: true});
    await applyUpdate(() => {});
    await tick();
    await tick();
    ok(loose === 0, 'sw.js를 못 받으면 오류가 남음');
    process.off('unhandledRejection', un);
    navigator.serviceWorker = sw0;
  }
  // 받는 사이 출정하면 다시 열지 않는다(하던 판이 사라진다). 돌아오면 다시 권한다
  {
    fresh();
    G = null;
    renderTitle();
    show('title');
    serve('v99.0');
    await checkUpdate();
    let n = 0;
    const wait = [];
    location.reload = () => n++;
    globalThis.fetch = () => new Promise(r => wait.push(() => r({ok: true})));
    const p = $('#updBtn').onclick();
    await tick();
    newGame('seonbi', null, 0, 'normal', 'normal', 3);
    G.queue.length = 0;
    show(null);
    for (let i = 0; i < 6; i++) {
      while (wait.length) wait.shift()();
      await tick();
    }
    await p;
    ok(n === 0 && !!G, '받는 사이 출정했는데 판을 끊고 다시 엶');
    ok(localStorage.getItem(UPD_KEY) === null, '열지 않았는데 받은 판을 적어 둠');
    goHome();
    ok(
      /v99\.0/.test(text()) && $('#updBtn').hidden === false && $('#updBtn').disabled === false,
      '출정을 마치고 왔는데 다시 권하지 않음 ' + text()
    );
  }
  {
    // 단추를 누르면: 적어 두고, 두 번 눌리지 않게 하고, 다시 연다
    fresh();
    show('title');
    serve('v99.0');
    await checkUpdate();
    let n = 0;
    location.reload = () => n++;
    const p = $('#updBtn').onclick();
    ok($('#updBtn').disabled === true && /받는 중/.test(text()), '받는 동안의 글 ' + text());
    ok(localStorage.getItem(UPD_KEY) === 'v99.0', '받으려던 판을 적지 않음');
    await p;
    ok(n === 1, '다시 열지 않음');
    $('#updBtn').disabled = false;
  }
  // 8. 다시 열린 뒤 한 번: 새 판이면 저장이 그대로라고, 아직 옛 판이면 퍼지는 중이라고. 되풀이해 알리지 않는다
  fresh();
  show('title');
  localStorage.setItem(UPD_KEY, GAME_VER);
  updWelcome();
  ok(
    bar.hidden === false && text().includes(GAME_VER) && /저장은 그대로/.test(text()) && $('#updBtn').hidden === true,
    '새 판으로 바뀐 뒤의 말 ' + text()
  );
  ok(localStorage.getItem(UPD_KEY) === null, '한 번만 말해야 함');
  serve(GAME_VER);
  await checkUpdate();
  ok(bar.hidden === false && /저장은 그대로/.test(text()), '확인이 끝나자 바뀌었다는 말이 바로 사라짐');
  $('#hubBtn').onclick();
  renderTitle();
  show('title');
  ok(bar.hidden === true, '다른 창에 다녀와도 바뀌었다는 말이 남음');
  fresh();
  localStorage.setItem(UPD_KEY, 'v99.0');
  updWelcome();
  ok(/퍼지는 중/.test(text()) && $('#updBtn').hidden === true, '아직 옛 판일 때의 말 ' + text());
  serve('v99.0');
  await checkUpdate();
  ok(/퍼지는 중/.test(text()), '퍼지는 중이라고 하고는 곧바로 또 받으라고 함 ' + text());
  $('#hubBtn').onclick();
  renderTitle();
  show('title');
  ok(bar.hidden === true, '받지 못한 새 판을 되풀이해 알림 ' + text());
  // 십 분이 지나면 다시 권한다. 홈 화면 앱처럼 다른 창에 가지 않고 그대로 두었다가 다시 꺼낸 때에도
  fresh();
  renderTitle();
  show('title');
  localStorage.setItem(UPD_KEY, 'v99.0');
  updWelcome();
  await checkUpdate();
  ok(/퍼지는 중/.test(text()), '퍼지는 중이라는 말 ' + text());
  const d0 = Date.now;
  Date.now = () => d0() + 11 * 60e3;
  await checkUpdate();
  ok(
    bar.hidden === false && /v99\.0/.test(text()) && $('#updBtn').hidden === false,
    '십 분이 지나 다시 꺼냈는데 여전히 ' + text()
  );
  Date.now = d0;
  // 「바뀌었습니다」가 떠 있어도 그보다 새 판이 나오면 그것을 알린다
  fresh();
  renderTitle();
  localStorage.setItem(UPD_KEY, GAME_VER);
  updWelcome();
  await checkUpdate();
  ok(/v99\.0/.test(text()) && $('#updBtn').hidden === false, '바뀌었다는 말이 다음 판을 가림 ' + text());
  // 스스로 묻던 답이 늦는 동안 직접 눌러도 확인하는 중이라고 하고, 답이 오면 말한다
  {
    fresh();
    renderTitle();
    show('title');
    let come;
    globalThis.fetch = () => new Promise(r => (come = r));
    const a = checkUpdate();
    openSettings('title');
    const b2 = $('#updCheckBtn').onclick();
    ok(/확인하는 중/.test(note()) && $('#updCheckBtn').disabled === true, '눌렀는데 아무 말이 없음 ' + note());
    come({ok: true, json: () => Promise.resolve({ver: GAME_VER})});
    await a;
    await b2;
    ok(/최신 판/.test(note()) && $('#updCheckBtn').disabled === false, '답이 왔는데 말이 없음 ' + note());
  }
  // 9. 출정 중에는 묻지도 받지도 않는다
  fresh();
  newGame('seonbi', null, 0, 'normal', 'normal', 3);
  G.queue.length = 0;
  show(null);
  asked = [];
  serve('v99.0');
  await checkUpdate();
  ok(asked.length === 0, '출정 중에 물어봄');
  show('pause');
  $('#pauseSet').onclick();
  await $('#updCheckBtn').onclick();
  ok(
    asked.length === 1 &&
      /v99\.0/.test(note()) &&
      /출정을 마/.test(note()) &&
      !/받기/.test($('#updCheckBtn').textContent),
    `출정 중에 받으면 판이 사라진다 ${note()} · ${$('#updCheckBtn').textContent}`
  );
  {
    // 한 번 더 눌러도 판은 그대로
    let n = 0;
    location.reload = () => n++;
    await $('#updCheckBtn').onclick();
    await new Promise(r => setImmediate(r));
    ok(n === 0 && !!G && localStorage.getItem(UPD_KEY) === null, `출정 중에 누르니 다시 엶 ${n}`);
  }
  // 10. 켜 둔 채 오래 지나 시작 화면으로 돌아오면 다시 묻는다. 방금 물었으면 묻지 않는다
  goHome();
  asked = [];
  UPD.at = Date.now();
  show('title');
  ok(asked.length === 0, '방금 물었는데 또 물음');
  UPD.at = Date.now() - 11 * 60e3;
  show('title');
  ok(asked.length === 1, '오래 지났는데 묻지 않음 ' + asked.length);
  await new Promise(r => setImmediate(r));
  globalThis.fetch = f0;
  delete globalThis.location;
  end();
  function end() {
    if (fails.length) {
      console.log('FAIL update_check (' + fails.length + ')\n  ' + [...new Set(fails)].slice(0, 60).join('\n  '));
      process.exitCode = 1;
    } else console.log('PASS update_check');
  }
})().catch(e => {
  console.log('FAIL update_check ' + e.stack.split('\n').slice(0, 4).join(' | '));
  process.exitCode = 1;
});
