// v23.9 설정을 네 묶음으로: 열여덟 설정(v23.13 막 이야기를 더함)이 저마다 한 탭에, 돌아가기는 늘 위에, 저장 지우기는 떼어 놓음, 나란한 단추
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  const shell = require('fs').readFileSync('src/shell.html', 'utf8'),
    html = (shell.match(/<section class="screen" id="settings"[\s\S]*?<\/section>/) || [''])[0],
    count = id => html.split(`id="${id}"`).length - 1;
  // 1. 묶음마다 들어 있는 것(설계서의 표)
  const WANT = {
    base: ['setVol', 'setBgm', 'setLang', 'setStory', 'setNums', 'setApTalk', 'setJoy'], // v23.13 막 이야기
    view: [
      'setScale',
      'setEnt',
      'setFeel', // v23.18 타격감
      'setGore',
      'setVfx',
      'setFxA',
      'setShake',
      'setFlash',
      'setPerf',
      'setRefine',
      'setFps'
    ],
    save: [
      'saveFileOut',
      'saveFileIn',
      'saveFilePick',
      'saveFileN',
      'saveCodeN',
      'saveCodeText',
      'saveCodeCopy',
      'saveCodeLoad',
      'saveCodeUndo',
      'resetBtn'
    ],
    app: [
      'updVer',
      'updCheckBtn',
      'a2hsBox',
      'a2hsN',
      'a2hsBtn',
      'a2hsSteps',
      'offlineN',
      'diagN',
      'diagText',
      'diagCopy',
      'diagClear'
    ]
  };
  const pane = {};
  for (const s of html.split(/<div class="setpane" id="pane-/).slice(1)) pane[s.slice(0, s.indexOf('"'))] = s;
  ok(Object.keys(pane).join() === 'base,view,save,app', '탭 넷의 차례 ' + Object.keys(pane).join());
  for (const k in WANT)
    for (const id of WANT[k]) {
      ok(count(id) === 1, `${id}가 ${count(id)}개`);
      ok(pane[k] && pane[k].includes(`id="${id}"`), `${id}가 ${k} 탭에 없음`);
    }
  // 화면 틀의 설정(고르기·체크·막대)이 표와 똑같이 열여덟: 새로 더하면 이 표에도 적는다
  const have = [...html.matchAll(/<(?:select|input)[^>]*id="(set\w+)"/g)].map(m => m[1]).sort();
  ok(have.join() === WANT.base.concat(WANT.view).sort().join(), '설정 열여덟과 다름 ' + have.join());
  for (const id of ['setEntNote', 'perfNote', 'setVolN', 'setBgmN', 'diagMore']) ok(count(id) === 1, id + ' 없음');
  // 2. 돌아가기는 탭보다 위, 저장 지우기는 저장 탭의 맨 끝에 따로
  ok(
    html.indexOf('id="setBack"') > 0 &&
      html.indexOf('id="setBack"') < html.indexOf('id="setTabs"') &&
      html.indexOf('id="setTabs"') < html.indexOf('id="pane-base"'),
    '돌아가기 → 탭 → 내용'
  );
  ok(
    pane.save &&
      !/<(button|input|textarea|details)/.test(
        pane.save
          .slice(pane.save.indexOf('id="resetBtn"') + 14)
          .split('</button>')
          .slice(1)
          .join('')
      ),
    '저장 지우기 뒤에 다른 단추가 있음'
  );
  ok(/class="danger"[\s\S]{0,200}id="resetBtn"/.test(html), '저장 지우기가 따로 떨어진 칸에 없음');
  ok(!/\.setlist\b|\.diagbox\b/.test(shell), '옛 설정 모양 규칙(.setlist · .diagbox)이 남음');
  ok(
    /도트 크기<small>[^<]*넓게[^<]*<\/small>/.test(pane.view || ''),
    '도트 크기를 줄이면 무엇이 달라지는지 적혀 있지 않음'
  );
  // 크기 막대의 손잡이: 아이폰은 손잡이 안을 눌러야만 움직인다 → 잡는 자리가 손가락만 해야 한다(보이는 동그라미는 작아도 됨)
  for (const k of ['-webkit-slider-thumb', '-moz-range-thumb']) {
    const q = (shell.match(new RegExp(`\\.rg input::${k}\\{([^}]*)\\}`)) || ['', ''])[1],
      n = w => +(q.match(new RegExp(`(?:^|;)${w}:(\\d+)px`)) || [0, 0])[1];
    ok(n('width') >= 28 && n('height') >= 28, `${k}: 잡는 자리가 ${n('width')}×${n('height')}`);
  }
  // 3. 탭: 밖에서 열면 늘 「기본」, 언어를 바꾸면 보던 탭 그대로
  const T = typeof showSetTab === 'function' && typeof segPick === 'function';
  ok(T, 'showSetTab(탭) · segPick(고르기, 값)');
  if (T) {
    const shown = () => ['base', 'view', 'save', 'app'].filter(k => !$('#pane-' + k).hidden).join();
    G = null;
    renderTitle();
    show('title');
    openSettings('title');
    ok(modal === 'settings' && shown() === 'base', '처음엔 기본 (' + shown() + ')');
    const sel = {};
    for (const k of ['base', 'view', 'save', 'app'])
      $('#tab-' + k).setAttribute = (a, v) => a === 'aria-selected' && (sel[k] = v);
    for (const [k, n] of [
      ['view', '화면'],
      ['save', '저장'],
      ['app', '앱'],
      ['base', '기본']
    ]) {
      $('#overlay').scrollTop = 90;
      $('#tab-' + k).onclick();
      ok(shown() === k, k + ' 탭을 눌렀는데 ' + shown());
      ok($('#overlay').scrollTop === 0, k + ' 탭을 눌렀는데 내려간 자리 그대로 ' + $('#overlay').scrollTop);
      ok(
        Object.keys(sel)
          .filter(x => sel[x] === 'true')
          .join() === k,
        k + ' 탭의 고른 표시 ' + JSON.stringify(sel)
      );
      ok($('#tab-' + k).textContent === n, k + ' 탭의 이름 ' + $('#tab-' + k).textContent);
    }
    showSetTab('view');
    const l0 = LANG;
    $('#overlay').scrollTop = 120;
    switchLang(l0 === 'ko' ? 'zh' : 'ko');
    ok(modal === 'settings' && shown() === 'view', '언어를 바꾸니 탭이 ' + shown());
    switchLang(l0);
    ok(shown() === 'view', '언어를 되돌리니 탭이 ' + shown());
    $('#setBack').onclick();
    ok(modal === 'title', '시작 화면에서 열었으면 시작 화면으로 (' + modal + ')');
    $('#overlay').scrollTop = 200;
    openSettings('title');
    ok(
      shown() === 'base' && $('#overlay').scrollTop === 0,
      '다시 열면 기본, 맨 위부터 ' + shown() + ' ' + $('#overlay').scrollTop
    );
    $('#setBack').onclick();
    newGame('seonbi', null, 0, 'normal', 'normal', 7);
    G.queue.length = 0;
    show('pause');
    $('#pauseSet').onclick();
    showSetTab('save');
    $('#setBack').onclick();
    ok(modal === 'pause', '정지에서 열었으면 정지로 (' + modal + ')');
    $('#pauseSet').onclick();
    ok(shown() === 'base', '정지에서 다시 열어도 기본');
    // 4. 나란한 단추: 값과 저장이 바뀌고, 아니라고 하면 되돌아간다
    const set0 = JSON.parse(JSON.stringify(meta.set)),
      saved = () => JSON.parse(localStorage.getItem(SAVE_KEY)).set;
    const CASES = [
      ['#setStory', 'story', ['once', 'off', 'on']],
      ['#setGore', 'gore', ['off', 'on']],
      ['#setVfx', 'vfx', ['off', 'soft', 'on']],
      ['#setScale', 'scale', ['small', 'big', 'mid']],
      ['#setPerf', 'perf', ['low', 'high', 'auto']],
      ['#setRefine', 'refine', ['off', 'on']],
      ['#setEnt', 'ent', ['2', '1']],
      ['#setFxA', 'fxA', ['0.4', '0.7', '1']]
    ];
    for (const [sel, key, vals] of CASES)
      for (const v of vals) {
        segPick($(sel), v);
        ok(
          String(meta.set[key]) === v && String(saved()[key]) === v && $(sel).value === v,
          `${sel}에서 ${v}를 눌렀는데 ${meta.set[key]}`
        );
      }
    // 화면 틀의 값과 견줌: 나란한 단추에 빠지거나 더 있는 값이 없게
    for (const [sel, , vals] of CASES) {
      const o = [
        ...(html.match(new RegExp(`id="${sel.slice(1)}">([\\s\\S]*?)</select>`)) || ['', ''])[1].matchAll(
          /value="([^"]*)"/g
        )
      ].map(m => m[1]);
      ok(
        o.slice().sort().join() ===
          vals
            .concat(sel === '#setGore' ? 'max' : [])
            .sort()
            .join(),
        `${sel}의 값 ${o.join()}`
      );
    }
    const cf = global.confirm;
    let asked = 0;
    global.confirm = () => (asked++, false);
    segPick($('#setGore'), 'max');
    ok(
      asked === 1 && meta.set.gore === 'on' && $('#setGore').value === 'on',
      '「진하게」를 아니라고 했는데 ' + meta.set.gore + ' · ' + $('#setGore').value
    );
    global.confirm = () => (asked++, true);
    segPick($('#setGore'), 'max');
    ok(asked === 2 && meta.set.gore === 'max', '「진하게」를 켬');
    global.confirm = cf;
    // 4-2. 눌린 표시가 늘 진짜 값과 같다
    {
      const at = {},
        b = v => ({value: v, setAttribute: (k, x) => (at[v] = x)}),
        fake = {
          value: 'on',
          options: [],
          onchange: e => (e.target.value = 'on'),
          _seg: {dataset: {}, children: ['off', 'on', 'max'].map(b)}
        };
      segPick(fake, 'max'); // 고쳤더니 되돌린 고르기
      ok(
        at.on === 'true' && at.max === 'false' && at.off === 'false',
        '되돌아간 값에 눌린 표시가 없음 ' + JSON.stringify(at)
      );
    }
    // 4-2-2. 켬·끔 둘뿐이면 스위치, 아니면 나란한 단추. 글과 언어 표시는 <option>에서
    {
      const ce = document.createElement,
        made = [];
      document.createElement = t => {
        const e = ce(t),
          kids = [];
        e.at = {};
        e.setAttribute = (k, v) => (e.at[k] = v);
        e.appendChild = x => kids.push(x);
        e.children = kids;
        made.push(e);
        return e;
      };
      const pick = (vals, value) => ({
        value,
        options: vals.map(([v, n, lang]) => ({value: v, textContent: n, lang})),
        closest: () => ({querySelector: () => ({firstChild: {textContent: ' 이름 '}})}),
        after() {},
        n: 0,
        onchange() {
          this.n++;
        }
      });
      const sw = pick(
          [
            ['off', '끔'],
            ['on', '켬']
          ],
          'off'
        ),
        say = () => sw.value + ' ' + sw._seg.at['aria-checked'];
      segDraw(sw);
      ok(
        sw._seg.at.role === 'switch' && sw._seg.at['aria-label'] === '이름' && say() === 'off false',
        '스위치 ' + say()
      );
      sw._seg.onclick();
      ok(say() === 'on true' && sw.n === 1, '스위치를 눌러 켰는데 ' + say());
      sw._seg.onclick();
      ok(say() === 'off false' && sw.n === 2, '스위치를 다시 눌러 껐는데 ' + say());
      const lg = pick(
        [
          ['ko', '한국어', 'ko'],
          ['zh', '中文', 'zh-CN']
        ],
        'ko'
      );
      segDraw(lg);
      const B = lg._seg.children;
      ok(
        B.length === 2 &&
          B.map(x => x.textContent + x.lang + x.at['aria-pressed']).join() === '한국어kotrue,中文zh-CNfalse',
        '나란한 단추 ' + B.map(x => x.textContent + x.lang + x.at['aria-pressed']).join()
      );
      B[1].onclick();
      ok(lg.value === 'zh' && lg.n === 1 && B[1].at['aria-pressed'] === 'true', '나란한 단추를 눌렀는데 ' + lg.value);
      document.createElement = ce;
    }
    // 4-3. 느려져서 꺼진 2배: 까닭이 적혀 있고, 2배를 다시 누르면 켜지면서 글도 바뀐다
    meta.set.ent = 2;
    entOff = true;
    openSettings('pause');
    ok(
      $('#setEnt').value === '1' && /다시 켭니다/.test($('#setEntNote').textContent),
      '느려져 꺼진 2배의 까닭 ' + $('#setEntNote').textContent
    );
    segPick($('#setEnt'), '2');
    ok(entOff === false && meta.set.ent === 2, '2배를 다시 켬');
    ok(
      !/다시 켭니다/.test($('#setEntNote').textContent) && /그대로/.test($('#setEntNote').textContent),
      '2배를 켰는데 옆 글이 ' + $('#setEntNote').textContent
    );
    // 4-4. 성능 모드의 옆 글
    segPick($('#setPerf'), 'high');
    ok($('#perfNote').textContent === '', '고화질을 골랐는데 옆 글이 ' + $('#perfNote').textContent);
    segPick($('#setPerf'), 'auto');
    ok(/고화질.*느려지면 절약/.test($('#perfNote').textContent), '자동의 옆 글 ' + $('#perfNote').textContent);
    autoLow = true;
    openSettings('pause');
    ok(/절약으로 도는 중/.test($('#perfNote').textContent), '절약으로 바뀐 자동의 옆 글 ' + $('#perfNote').textContent);
    autoLow = false;
    // 5. 크기 숫자와 막대의 붉은 자리(--v)가 값을 따라간다
    const fill = {},
      now = k => `${$(k + 'N').textContent} · 막대 ${fill[k]}`;
    for (const k of ['#setVol', '#setBgm']) $(k).style.setProperty = (p, v) => p === '--v' && (fill[k] = String(v));
    $('#setVol').oninput({target: {value: '35'}});
    ok(meta.set.vol === 35 && now('#setVol') === '35 · 막대 35', '효과음 크기 ' + now('#setVol'));
    $('#setBgm').oninput({target: {value: '20'}});
    ok(meta.set.bgm === 20 && now('#setBgm') === '20 · 막대 20', '배경음 크기 ' + now('#setBgm'));
    meta.set.vol = 80;
    openSettings('pause');
    ok(
      now('#setVol') === '80 · 막대 80' && now('#setBgm') === '20 · 막대 20',
      `열 때의 크기 ${now('#setVol')} · ${now('#setBgm')}`
    );
    // v23.13 막 이야기: 연 때의 값을 보인다
    for (const v of ['once', 'off', 'on']) {
      meta.set.story = v;
      openSettings('pause');
      ok($('#setStory').value === v, `막 이야기 ${v} → ${$('#setStory').value}`);
    }
    // 6. 오류 기록은 있을 때만 글상자가 보인다
    diagClear();
    openSettings('pause');
    ok($('#diagMore').hidden === true, '기록이 없는데 글상자가 보임');
    diagNote('시험', '한 건');
    openSettings('pause');
    ok($('#diagMore').hidden === false && $('#diagCopy').disabled === false, '기록이 있는데 글상자가 안 보임');
    $('#diagClear').onclick();
    ok(
      $('#diagMore').hidden === true && /지웠습니다/.test($('#diagN').textContent),
      '지운 뒤 ' + $('#diagN').textContent
    );
    Object.assign(meta.set, set0);
    saveMeta();
    applyPerf();
    G = null;
    show('title');
  }
  if (fails.length) {
    console.log('FAIL settings_tabs (' + fails.length + ')\n  ' + [...new Set(fails)].slice(0, 60).join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS settings_tabs');
}
