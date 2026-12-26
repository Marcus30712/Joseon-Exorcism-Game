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
  ok(
    got.length === 2 &&
      got.every(g => g[1] === 'reload') &&
      got.some(g => /index\.html$/.test(g[0])) &&
      got.some(g => g[0] === '/Joseon-Exorcism-Game/?v=1'),
    '새 파일 받기 ' + JSON.stringify(got)
  );
  globalThis.fetch = () => Promise.reject(new Error('x'));
  reloaded = 0;
  await applyUpdate(() => reloaded++);
  ok(reloaded === 1, '받기에 실패하면 멈춤');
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
  UPD.quiet = 0; // 십 분이 지나면 다시
  renderTitle();
  ok(bar.hidden === false && /v99\.0/.test(text()) && $('#updBtn').hidden === false, '시간이 지나도 다시 알리지 않음');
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
