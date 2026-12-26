// v23.9 시작 화면을 한 장에: 차례, 얼굴 일곱과 카드 한 장, 잠긴 퇴마사, 재어서 줄이기, 그림 단추
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  const fs = require('fs');
  const shell = fs.readFileSync('src/shell.html', 'utf8'),
    title = (shell.match(/<section class="screen" id="title">[\s\S]*?<\/section>/) || [''])[0],
    at = id => title.indexOf(`id="${id}"`),
    has = n => {
      try {
        return typeof eval(n) === 'function';
      } catch (e) {
        return false;
      }
    };
  // 1. 위에서 아래로: 윗줄 → 새 판 알림 → 안내 → 얼굴 → 카드 → 난이도 → 출정 준비 → 그림 단추 → 완전판 줄 → 엽전·판 번호
  const ORDER = [
    'langSw',
    'helpBtn',
    'setBtn',
    'updBar',
    'goreNote',
    'migNote',
    'rescueBak',
    'rescueNone',
    'chars',
    'charCard',
    'titleDiffChips',
    'titleDiffDesc',
    'startBtn',
    'hubBtn',
    'codexBtn',
    'archBtn',
    'shopBtn',
    'labBtn',
    'codeBox',
    'fullBox',
    'titleCoins',
    'verTag'
  ];
  for (const id of ORDER) ok(at(id) > 0, '없음: ' + id);
  for (let i = 1; i < ORDER.length; i++)
    ok(at(ORDER[i - 1]) < at(ORDER[i]), `차례: ${ORDER[i - 1]} 다음에 ${ORDER[i]}`);
  ok(/id="updBar"[^>]*hidden/.test(title), '새 판 알림은 숨긴 채 시작');
  ok(!/WASD/.test(title), '맨 아래 긴 설명이 남음');
  ok(/압록강까지, 열다섯 막/.test(title) && !/열 개의 막/.test(title), '소개 글에 2부가 없음');
  ok(/朝鮮退魔錄/.test(title) && /Joseon Night Survivors/i.test(title), '한자 부제와, 간체 화면의 영문 부제');
  // 뺀 설명은 도움말 첫 장에 있다
  {
    helpTab = 'basic';
    renderHelp();
    const h = $('#helpBody').innerHTML;
    for (const w of ['WASD', '방향키', '10·20·30·40·50', '성황당', '주막', '전우치', '붉은', '과업'])
      ok(h.includes(w), '도움말 첫 장에 없음: ' + w);
  }
  // 2. 얼굴 일곱
  const ids = Object.keys(CHARS),
    ready = has('titleFaces') && has('pickFace');
  ok(ready, 'titleFaces() · pickFace(이름표)');
  if (ready) {
    const unl0 = meta.unl.slice();
    meta.unl = meta.unl.filter(k => !k.startsWith('char:')).concat('char:seonbi');
    selChar = null;
    G = null;
    renderTitle();
    show('title');
    const F = titleFaces(),
      card = () => {
        // 일곱 사람의 글이 겹쳐 있고 .on 하나만 보인다
        const cc = $('#charCard')
            .innerHTML.split(/<div class="cc(?=[ "])/)
            .slice(1),
          on = cc.filter(x => x.startsWith(' on"'));
        ok(cc.length === 7 && on.length === 1, `카드의 글은 일곱을 겹쳐 두고 하나만 보임 (${cc.length}·${on.length})`);
        return on[0] || '';
      },
      seal = () => ($('#charCard').innerHTML.match(/class="seal[^"]*">([^<]*)</) || [])[1];
    ok(ids.length === 7 && F.map(f => f.id).join() === ids.join(), '얼굴 일곱');
    ok(F.filter(f => f.open).length === 1 && F[0].open && F[0].sel, '처음에는 선비만 열려 있고 골라져 있음');
    ok(
      card().includes(CHARS.seonbi.name) && card().includes(CHARS.seonbi.trait) && card().includes(CHARS.seonbi.desc),
      '카드에 이름·특성·설명'
    );
    for (const b of CHARS.seonbi.branches)
      ok(
        card().includes(b.tiers[0].name) && card().includes(b.tiers[b.tiers.length - 1].name),
        '카드에 갈래의 처음과 끝: ' + b.tiers[0].name
      );
    ok(!card().includes(CHARS.seonbi.branches[0].tiers[2].name), '갈래의 가운데 이름은 줄임');
    ok(seal() === CHARS.seonbi.seal, '카드에 인장 ' + seal());
    ok($('#startBtn').disabled === false, '출정 준비를 누를 수 있음');
    // 3. 잠긴 얼굴: 여는 방법이 나오고 출정 준비가 흐려진다. 고른 퇴마사는 그대로
    for (const id of ids.slice(1)) {
      pickFace(id);
      ok(
        card().includes(CHARS[id].name) && card().includes(charLock(id)) && !card().includes(CHARS[id].desc),
        CHARS[id].name + ': 잠긴 카드에 여는 방법'
      );
      ok(seal() === CHARS[id].seal, CHARS[id].name + ': 인장 ' + seal());
      ok(/locked/.test($('#charCard').className), CHARS[id].name + ': 잠긴 모습이 아님');
      ok($('#startBtn').disabled === true, CHARS[id].name + ': 잠겼는데 출정 준비가 눌림');
      ok(selChar === 'seonbi', CHARS[id].name + ': 잠긴 퇴마사가 골라짐');
      ok(titleFaces().find(f => f.sel).id === id, CHARS[id].name + ': 본 얼굴에 테가 없음');
    }
    // 잠긴 카드를 본 채로 다른 창에 다녀와도 고른 퇴마사로 돌아온다
    for (const go of ['#shopBtn', '#hubBtn', '#codexBtn', '#archBtn', '#helpBtn', '#setBtn']) {
      pickFace('mudang');
      $(go).onclick();
      ok(modal !== 'title', go + ': 창이 열리지 않음');
      renderTitle();
      show('title');
      ok(
        card().includes(CHARS.seonbi.desc) && $('#startBtn').disabled === false,
        go + '에 다녀온 뒤 고른 퇴마사의 카드가 아님'
      );
    }
    // 잠긴 얼굴을 본 채 난이도를 눌러도 보던 얼굴 그대로, 출정 준비는 여전히 흐림
    pickFace('jangsu');
    const d0 = prep.diff;
    prep.diff = 'hard';
    renderTitle();
    ok(
      titleFaces().find(f => f.sel).id === 'jangsu' && $('#startBtn').disabled === true,
      '난이도를 눌렀더니 보던 얼굴이 바뀜'
    );
    prep.diff = d0;
    // 3-2. 둘째로 연 퇴마사를 고른 채 잠긴 얼굴을 봐도 고른 것은 그대로(첫 퇴마사로 돌아가지도 않음)
    meta.unl = meta.unl.concat('char:' + ids[1]);
    pickFace(ids[1]);
    pickFace(ids[3]);
    ok(selChar === ids[1], '잠긴 얼굴을 봤더니 고른 퇴마사가 ' + selChar);
    // 얼굴 단추: 한 번만 만들고, 잠김과 눌림이 모습과 이름표에 나타난다. 두 번 누르면 열린 퇴마사만 출정 준비로
    {
      const b0 = {...FACES},
        at = {};
      for (const id of ids) FACES[id].setAttribute = (k, v) => ((at[id] = at[id] || {})[k] = v);
      pickFace(ids[3]);
      ok(ids.length === 7 && ids.every(id => FACES[id] && FACES[id] === b0[id]), '얼굴 단추를 누를 때마다 새로 만듦');
      for (const id of ids) {
        const open = id === ids[0] || id === ids[1];
        ok(FACES[id].className === (open ? 'face' : 'face locked'), CHARS[id].name + '의 얼굴 ' + FACES[id].className);
        ok(at[id]['aria-pressed'] === String(id === ids[3]), CHARS[id].name + '의 눌린 표시 ' + at[id]['aria-pressed']);
        ok(
          at[id]['aria-label'] === CHARS[id].name + (open ? '' : ' · 잠김'),
          CHARS[id].name + '의 이름표 ' + at[id]['aria-label']
        );
        delete FACES[id].setAttribute;
        FACES[id].setAttribute = () => {};
      }
      FACES[ids[3]].ondblclick();
      ok(modal === 'title', '잠긴 얼굴을 두 번 눌렀더니 ' + modal);
      FACES[ids[1]].onclick();
      FACES[ids[1]].ondblclick();
      ok(modal === 'prep' && selChar === ids[1], `열린 얼굴을 두 번 눌렀는데 ${modal} · ${selChar}`);
      renderTitle();
      show('title');
    }
    // 4. 모두 연 사람
    meta.unl = meta.unl.concat(ids.map(id => 'char:' + id));
    for (const id of ids) {
      pickFace(id);
      ok(
        selChar === id &&
          $('#startBtn').disabled === false &&
          card().includes(CHARS[id].desc) &&
          !/locked/.test($('#charCard').className),
        CHARS[id].name + ': 열렸는데 고를 수 없음'
      );
    }
    // 고른 퇴마사가 다시 잠기면(다른 저장을 불러옴) 열린 퇴마사로
    pickFace('gisaeng');
    meta.unl = meta.unl.filter(k => k !== 'char:gisaeng');
    titleView = null;
    renderTitle();
    ok(selChar === 'seonbi' && card().includes(CHARS.seonbi.desc), '잠긴 퇴마사가 골라진 채 ' + selChar);
    // 5. 맨 아랫줄: 「·」마다 한 덩어리(줄이 넘어가도 글 가운데가 끊기지 않게)
    const best0 = meta.best;
    meta.best = {stage: 14, kills: 52318, win: true};
    renderTitle();
    const coin = $('#titleCoins').innerHTML,
      bits = [...coin.matchAll(/<span>([^<]*)<\/span>/g)].map(m => m[1]);
    ok(
      bits.length === 3 && /엽전/.test(bits[0]) && /과업 \d+\/\d+/.test(bits[1]) && /최고 기록.*52318/.test(bits[2]),
      '엽전 · 과업 · 최고 기록이 저마다 한 덩어리 ' + coin
    );
    ok(!bits.some(s => /·/.test(s) || s !== s.trim()), '덩어리 안에 가운뎃점이나 빈칸이 남음 ' + bits.join('|'));
    meta.best = best0;
    meta.unl = unl0;
    selChar = null;
    renderTitle();
  }
  // 6. 한 장에 담기: 넘칠 때만 한 단계씩(난이도 설명 → 소개 글 → 촘촘히) 줄이고, 펴 둔 코드 칸은 세지 않는다
  if (has('fitTitle')) {
    const T = $('#title'),
      o = $('#overlay'),
      pane = $('#codePane'),
      on = new Set(),
      cl0 = T.classList,
      hid0 = T.hidden;
    T.classList = {
      toggle: (c, v) => (v ? on.add(c) : on.delete(c)),
      contains: c => on.has(c),
      add: c => on.add(c),
      remove: c => on.delete(c)
    };
    T.hidden = false;
    o.hidden = false;
    const need = [860, 800, 730, 640], // 단계마다 필요한 높이
      lv = () => ['f1', 'f2', 'f3'].filter(c => on.has(c)).length;
    let open = 0;
    Object.defineProperty(o, 'scrollHeight', {
      configurable: true,
      get: () => Math.max(o.clientHeight, need[lv()] + open)
    });
    pane.hidden = true;
    for (const [h, want] of [
      [900, 0],
      [860, 0],
      [830, 1],
      [763, 2],
      [664, 3],
      [390, 3],
      [900, 0]
    ]) {
      o.clientHeight = h;
      fitTitle();
      ok(lv() === want, `높이 ${h}: ${want}단계여야 하는데 ${lv()}단계`);
    }
    o.clientHeight = 830;
    pane.hidden = false;
    pane.offsetHeight = open = 90;
    fitTitle();
    ok(lv() === 1, '코드 칸을 폈다고 화면이 줄어듦 ' + lv());
    pane.hidden = true;
    // 배경의 달이 쓸 자리를 잰다
    const bt = $('#setBtn'),
      r0 = bt.getBoundingClientRect,
      q0 = T.getBoundingClientRect;
    bt.getBoundingClientRect = () => ({left: 300, right: 374, top: 12, bottom: 46});
    T.getBoundingClientRect = () => ({left: 16, right: 374, top: 0, bottom: 600});
    o.scrollTop = 30;
    fitTitle();
    ok(titleTop === 76 && titleEdge === 374, `윗줄의 아래 끝 ${titleTop} · 칸의 오른쪽 끝 ${titleEdge}`);
    // 제목과 부제 가운데 더 긴 쪽의 끝(간체 화면은 영문 부제가 더 길다)
    const cr0 = document.createRange;
    document.createRange = () => ({
      selectNodeContents(e) {
        this.e = e;
      },
      getBoundingClientRect() {
        return {right: this.e === $('#title .eyebrow') ? 301 : 250};
      }
    });
    fitTitle();
    ok(titleRight === 301, '제목의 오른쪽 끝 ' + titleRight);
    document.createRange = cr0;
    o.scrollTop = 0;
    bt.getBoundingClientRect = r0;
    T.getBoundingClientRect = q0;
    delete o.scrollHeight;
    o.clientHeight = undefined;
    T.classList = cl0;
    T.hidden = hid0;
    // 시작 화면이 열릴 때와 화면 크기가 바뀔 때 다시 잰다
    let n = 0;
    const f0 = fitTitle;
    fitTitle = () => n++;
    show('title');
    ok(n > 0, '시작 화면을 열 때 재지 않음');
    n = 0;
    for (const f of __ev.resize || []) f();
    ok(n > 0, '화면 크기가 바뀌어도 재지 않음');
    fitTitle = f0;
  } else ok(false, 'fitTitle(): 재어서 한 장에 담는 함수가 없음');
  // 7. 그림 단추 넷과 도움말의 집: 16×16을 벗어나지 않고 저마다 다르다
  if (typeof MENU_ART === 'object') {
    const pic = {};
    for (const k of ['hub', 'book', 'arch', 'dojo', 'home']) {
      if (!MENU_ART[k]) {
        ok(false, k + ': 그림이 없음');
        continue;
      }
      const px = Array(256).fill('');
      let out = 0;
      MENU_ART[k]((x, y, w, h, c) => {
        for (let j = y; j < y + h; j++)
          for (let i = x; i < x + w; i++) i < 0 || j < 0 || i > 15 || j > 15 ? out++ : (px[j * 16 + i] = c);
      });
      pic[k] = px.join();
      ok(out === 0, `${k}: 칸 밖에 ${out}점`);
      ok(
        px.filter(Boolean).length > 110 && new Set(px).size >= 7,
        `${k}: 그림이 비었거나 밋밋함 ${px.filter(Boolean).length} · ${new Set(px).size}`
      );
    }
    ok(new Set(Object.values(pic)).size === 5, '같은 그림이 있음');
    const mp0 = {...menuPics};
    for (const k in MENU_ART) menuPics[k] = 'pic-' + k;
    renderTitle();
    for (const [id, k, n] of [
      ['#hubBtn', 'hub', '본부'],
      ['#codexBtn', 'book', '퇴마록'],
      ['#archBtn', 'arch', '기록관'],
      ['#shopBtn', 'dojo', '수련 도장']
    ])
      ok(
        $(id).innerHTML.includes(`src="pic-${k}"`) && $(id).innerHTML.includes(`<span>${n}</span>`),
        id + ' ' + $(id).innerHTML
      );
    Object.assign(menuPics, mp0);
  } else ok(false, 'MENU_ART');
  // 7-2. 완전판 코드: 접힌 채 시작하고, 누르면 펴진다
  ok(
    /id="codePane"[^>]*hidden/.test(title) && /id="codeOpen"[^>]*aria-expanded="false"/.test(title),
    '코드 칸이 접혀 있지 않음'
  );
  ok(/제1막~제5막/.test(title) && /완전판 · 제1막~제15막/.test(title), '어디까지 할 수 있는지');
  if ($('#codeOpen').onclick) {
    const bt = $('#codeOpen'),
      at = {},
      set0 = bt.setAttribute,
      f0 = fitTitle;
    let fit = 0,
      focus = 0;
    bt.setAttribute = (k, v) => (at[k] = v);
    $('#codeIn').focus = () => focus++;
    fitTitle = () => fit++;
    fullLock();
    show('title');
    renderTitle();
    ok($('#codeBox').hidden === false && $('#fullBox').hidden === true, '무료 플레이 줄');
    $('#codePane').hidden = true;
    bt.onclick();
    ok(
      $('#codePane').hidden === false && at['aria-expanded'] === 'true' && focus === 1,
      `누르면 펴지고 바로 적을 수 있음 ${$('#codePane').hidden} ${at['aria-expanded']} ${focus}`
    );
    $('#codeIn').value = 'nope';
    $('#codeGo').onclick();
    ok($('#codePane').hidden === false && $('#codeMsg').textContent === CODE_BAD(), '틀리면 편 채로 알림');
    // 알림이 뜬 채 언어를 바꿔도 그 언어로
    const l0 = LANG;
    switchLang('zh');
    ok(
      $('#codeMsg').textContent === CODE_BAD() && !/[가-힣]/.test($('#codeMsg').textContent),
      '간체로 바꿨는데 알림이 ' + $('#codeMsg').textContent
    );
    switchLang('ko');
    ok(
      $('#codeMsg').textContent === CODE_BAD() && /[가-힣]/.test($('#codeMsg').textContent),
      '한국어로 되돌렸는데 알림이 ' + $('#codeMsg').textContent
    );
    if (LANG !== l0) switchLang(l0);
    // 편 채로 다른 창에 다녀오면 접혀 있다(시작 화면이 다시 한 장). 틀렸다는 알림도 지운다
    $('#helpBtn').onclick();
    renderTitle();
    show('title');
    ok(
      $('#codePane').hidden === true && at['aria-expanded'] === 'false' && $('#codeMsg').textContent === '',
      `다른 창에 다녀왔는데 코드 칸이 ${$('#codePane').hidden ? '접힘' : '펴짐'} · ${$('#codeMsg').textContent}`
    );
    bt.onclick();
    bt.onclick();
    ok($('#codePane').hidden === true && at['aria-expanded'] === 'false', '다시 누르면 접힘');
    const real = FULL_HASH;
    FULL_HASH = codeHash('TEST-ab12');
    bt.onclick();
    fit = 0;
    $('#codeIn').value = 'test ab12';
    $('#codeGo').onclick();
    ok(
      $('#codeBox').hidden === true && $('#fullBox').hidden === false && $('#codeMsg').textContent === '',
      '맞으면 완전판 줄'
    );
    ok($('#codePane').hidden === true && at['aria-expanded'] === 'false', '맞은 뒤에도 칸이 펴져 있음');
    ok(fit > 0, '줄이 바뀌었는데 한 장에 다시 맞추지 않음');
    FULL_HASH = real;
    localStorage.setItem(FULL_KEY, FULL_HASH);
    FULL_LOADED = undefined;
    bt.setAttribute = set0;
    fitTitle = f0;
    renderTitle();
  } else ok(false, '코드 단추에 동작이 없음');
  // 7-3. 다른 글에서 설정의 자리를 말할 때는 탭 이름까지(설정이 네 탭으로 나뉘었으므로)
  {
    const mig = (title.match(/id="migNote"[^>]*>([^<]*)/) || [])[1] || '',
      none = (title.match(/id="rescueNone"[^>]*>([^<]*)/) || [])[1] || '';
    ok(/설정 → 「저장」의 「저장 지우기」/.test(mig), '업데이트 안내의 자리 ' + mig.slice(-40));
    ok(/설정 → 「저장」의 「저장 코드」/.test(none), '저장 안내의 자리 ' + none.slice(-40));
    let asked = '';
    const c0 = global.confirm;
    global.confirm = m => ((asked = m), false);
    saveLoadFlow(saveCode());
    global.confirm = c0;
    ok(/설정 → 「저장」의 「불러오기 전으로」/.test(asked), '불러올 때 묻는 글의 자리 ' + asked);
    helpTab = 'basic';
    renderHelp();
    const h = $('#helpBody').innerHTML;
    ok(/설정 → 「저장」의 「저장 내보내기」/.test(h) && /「앱」의 「홈 화면에 추가」/.test(h), '도움말의 저장 줄');
    ok((h.match(/설정 → 「화면」에서 <b>「시체와 핏자국」/g) || []).length === 2, '도움말의 시체와 핏자국 두 줄');
    ok(/「저장」 탭의 「저장 내보내기」/.test(shell), '홈 화면에 추가하는 방법의 마지막 줄');
    ok(!/처음부터 다시」|위의 「저장 내보내기」|설정의 「/.test(shell + h + asked), '옛 자리를 말하는 글이 남음');
    // 코드 속의 글도: 없어진 이름을 가리키거나 탭 이름을 빠뜨리지 않는다
    const js = fs
      .readdirSync('src/js')
      .map(f => fs.readFileSync('src/js/' + f, 'utf8'))
      .join('\n');
    ok(!/「저장 코드로 옮기기」/.test(js), '파일로 못 내보낼 때의 글이 없는 이름을 가리킴');
    ok(
      !/\(설정에서/.test(js) && (js.match(/\(설정 → 「화면」\)/g) || []).length === 2,
      '느려졌을 때의 알림 둘에 탭 이름이 없음'
    );
    // 도움말의 줄마다 그림이 있다(「저장과 홈 화면 앱」이 비어 있었음)
    for (const [k] of HELP_TABS) {
      helpTab = k;
      renderHelp();
      ok(!/<span class="ic"><\/span>/.test($('#helpBody').innerHTML), `도움말 「${k}」에 그림이 빈 줄`);
    }
    helpTab = 'basic';
  }
  // 8. 쓰지 않게 된 옛 모양은 남기지 않는다
  ok(!/\.ch[.{ :[]/.test(shell) && !/\.chars\b/.test(shell), '옛 카드 모양 규칙(.ch · .chars)이 남음');
  if (fails.length) {
    console.log('FAIL title_tidy (' + fails.length + ')\n  ' + [...new Set(fails)].slice(0, 60).join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS title_tidy');
}
