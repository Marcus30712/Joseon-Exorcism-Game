// v23.10 출정 준비 한 장: 칸에 지금 고른 것이 적히고, 칸마다 고를 것의 설명이 다 나오고, 고른 것은 예전과 똑같이 출정에 넘어간다.
// 화면 크기마다 한 장인지와 실제로 누르는 것은 tests/browser/prep_fit.py(크롬) · prep_wk.py(사파리 엔진)
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  const ready = [
    'prepBoard',
    'prepKeys',
    'prepWho',
    'prepOpen',
    'prepList',
    'prepHint',
    'prepWide',
    'prepHyungClear'
  ].filter(n => {
    try {
      return typeof eval(n) !== 'function';
    } catch (e) {
      return true;
    }
  });
  ok(!ready.length, '없는 함수: ' + ready.join(' · '));
  // 0-1. 이 화면의 모양 규칙은 이 화면에만: 규칙마다 이 화면에서만 쓰는 이름표가 하나는 들어 있다(도움말이 쓰던 「who」를 다시 써서 인물 소개가 찌그러졌던 일)
  {
    const fs = require('fs'),
      shell = fs.readFileSync('src/shell.html', 'utf8'),
      A = shell.indexOf('/* ── v23.10 출정 준비 한 장'),
      B = shell.indexOf('/* ── v', A + 9), // 뒤에 다른 창의 묶음이 이어지면 거기까지(v23.13 막 이야기)
      css = shell.slice(A, B > 0 ? B : shell.indexOf('</style>', A)).replace(/\/\*[\s\S]*?\*\//g, ''),
      own = (shell.match(/<section class="screen" id="prep"[\s\S]*?<\/section>/) || [''])[0],
      other = [shell.slice(shell.indexOf('</style>', A)).replace(own, '')].concat(
        fs
          .readdirSync('src/js')
          .filter(f => f !== '10d_prep.js')
          .map(f => fs.readFileSync('src/js/' + f, 'utf8'))
      ),
      used = new Set();
    for (const t of other)
      for (const m of t.matchAll(/class(?:Name)?\s*=\s*\\?["'`]([^"'`]*)|classList\.\w+\(([^)]*)/g))
        for (const w of (m[1] || m[2] || '').match(/[\w-]+/g) || []) used.add(w);
    const sels = [...css.matchAll(/([^{}]+)\{/g)].map(m => m[1].trim()).filter(x => x && !x.startsWith('@'));
    let n = 0;
    for (const x of sels.flatMap(x => x.split(',')).map(x => x.trim())) {
      n++;
      const mine =
        /#(prep|overlay:has\(#prep)/.test(x) || (x.match(/\.[a-z][\w-]*/g) || []).some(c => !used.has(c.slice(1)));
      ok(mine, '다른 창도 쓰는 이름표뿐인 모양 규칙: ' + x);
    }
    ok(
      A > 0 && n > 100 && used.has('who') && used.has('btn'),
      `모양 규칙을 읽음 ${n}줄 · 다른 창의 이름표 ${used.size}개`
    );
  }
  // 0. 틀: 머리 → 칸 → 고르는 곳 → 「출정」. 고르는 곳 여덟이 저마다 제 이름표를 가진다
  {
    const shell = require('fs').readFileSync('src/shell.html', 'utf8'),
      s = (shell.match(/<section class="screen" id="prep"[\s\S]*?<\/section>/) || [''])[0],
      at = id => s.indexOf(`id="${id}"`),
      ORDER = ['prepBack', 'prepTitle', 'prepWho', 'prepTabs', 'prepPanes', 'goBtn'];
    for (const id of ORDER) ok(at(id) > 0, '틀에 없음: ' + id);
    for (let i = 1; i < ORDER.length; i++)
      ok(at(ORDER[i - 1]) < at(ORDER[i]), `차례: ${ORDER[i - 1]} 다음에 ${ORDER[i]}`);
    for (const id of [
      'panMode',
      'panTale',
      'panSkin',
      'panDiff',
      'panCurse',
      'panKs',
      'panPae',
      'panHyung',
      'paeNone',
      'paeRand',
      'hyungNone'
    ])
      ok(at(id) > at('prepPanes') && at(id) < at('goBtn'), '고르는 곳에 없음: ' + id);
  }
  if (!ready.length) {
    const vals = () =>
        prepBoard()
          .map(x => x.v + (x.on ? '*' : '') + (x.lock ? '#' : ''))
          .join('|'),
      by = (k, id) => prepList(k).find(c => c.id === id) || {},
      pick = (k, id) => by(k, id).go && by(k, id).go(),
      reset = () => {
        selChar = 'seonbi';
        meta.unl = meta.unl.filter(k => !k.startsWith('card:'));
        meta.curseMax = 0;
        meta.stats.clears = 0;
        meta.hub.ks = null;
        for (const id in NPCS) meta.hub.aff[id] = 0;
        meta.tale.frag = {woochi: 0, jiha: 0, bari: 0};
        meta.tale.done = {};
        meta.tale.skin = {};
        Object.assign(prep, {cards: [], hyung: [], curse: 0, diff: 'normal', mode: 'normal', tale: null});
        prepTab = 'mode';
      },
      full = () => {
        meta.curseMax = 10;
        meta.stats.clears = 1;
        for (const id in NPCS) meta.hub.aff[id] = 3;
        for (const id in CARDS) if (!unlocked('card:' + id)) meta.unl.push('card:' + id);
        for (const id of TALE_IDS) {
          meta.tale.frag[id] = 3;
          meta.tale.done[id] = {best: 300, n: 1};
        }
      };
    // 1. 처음 하는 사람: 못 여는 둘은 「잠김」, 바꾼 것이 없으니 금빛도 없다
    reset();
    openPrep();
    ok(modal === 'prep' && prepTab === 'mode', '처음에는 「출정 방식」 ' + modal + ' ' + prepTab);
    ok(
      prepBoard()
        .map(x => x.k + ':' + x.n)
        .join() === 'mode:출정 방식,diff:난이도,curse:액운 단계,ks:정표,pae:점괘 패,hyung:흉괘',
      '칸의 차례와 이름 ' + prepBoard().map(x => x.k + ':' + x.n)
    );
    ok(vals() === '출정|보통|잠김#|없음|0/3|잠김#', '처음의 값 ' + vals());
    ok(
      prepList('curse').length === 11 && prepList('curse').every((c, i) => c.off === i > 0),
      '처음에는 액운 0만 고를 수 있음'
    );
    ok(by('curse', 'curse-3').d === CURSES[3], '아직 못 여는 단계도 읽을 수 있음 ' + by('curse', 'curse-3').d);
    ok(/제10막을 완주하면/.test(prepHint('curse')), '액운을 여는 법 ' + prepHint('curse'));
    ok(/막걸리/.test(prepHint('ks')), '정표를 받는 법 ' + prepHint('ks'));
    ok(/제10막을 한 번 깨면/.test(prepHint('hyung')), '흉괘를 여는 법 ' + prepHint('hyung'));
    ok(/과업을 이루면/.test(prepHint('pae')), '패를 늘리는 법 ' + prepHint('pae'));
    ok(prepList('pae').length === 11 && prepList('pae').every(c => c.off && c.n === '???'), '잠긴 패는 이름을 숨김');
    ok(prepList('hyung').length === 7 && prepList('hyung').every(c => c.off && c.n === '???'), '닫힌 흉괘');
    ok(
      prepList('ks').length === 7 &&
        by('ks', 'ks-none').on &&
        !by('ks', 'ks-none').off &&
        prepList('ks').filter(c => c.off && c.n === '???').length === 6,
      '못 받은 정표'
    );
    // 2. 고르기 전에 다 읽힌다: 세 가지 방식 · 세 난이도 · 정표 여섯의 설명
    ok(
      prepList('mode')
        .map(c => c.d)
        .join() ===
        Object.keys(MODES)
          .map(k => MODES[k].d)
          .join(),
      '방식 셋의 설명'
    );
    ok(
      prepList('diff')
        .map(c => c.id + c.d)
        .join() === ['easy', 'normal', 'hard'].map(k => 'diff-' + k + DIFFS[k].d).join(),
      '난이도 셋의 설명'
    );
    full();
    openPrep();
    ok(vals() === '출정|보통|0|없음|0/3|0/3', '다 연 뒤의 값 ' + vals());
    for (const id in KS) {
      const c = by('ks', 'ks-' + id);
      ok(
        c.n === KS[id].n && c.d === KS[id].d && c.note === NPCS[KS[id].npc].n,
        '정표의 이름 · 하는 일 · 준 사람 ' + JSON.stringify(c)
      );
    }
    ok(!/과업을 이루면/.test(prepHint('pae')), '패를 다 열었으면 늘리는 법은 빼기 ' + prepHint('pae'));
    // 3. 눌러서 고르기: 값이 바뀌고 그 칸만 금빛
    pick('mode', 'mode-rush');
    pick('diff', 'diff-hard');
    pick('curse', 'curse-4');
    pick('ks', 'ks-buchae');
    for (const id of ['gilil', 'cheoneul']) pick('pae', 'pae-' + id);
    pick('hyung', 'hyung-yangin');
    ok(vals() === '퇴마 원정*|어려움*|4*|도술 부채*|2/3*|1/3*', '고른 뒤의 값 ' + vals());
    ok(
      meta.mode === 'rush' && meta.diff === 'hard' && meta.hub.ks === 'buchae',
      '저장되는 것 ' + [meta.mode, meta.diff, meta.hub.ks]
    );
    const list = k => prepBoard().find(x => x.k === k).list;
    ok(
      list('pae') === '길일 · 천을귀인' && list('hyung') === '양인살',
      '고른 것의 이름 ' + list('pae') + ' / ' + list('hyung')
    );
    ok(
      prepList('curse')
        .map(c => (c.on ? 'O' : c.lit ? 'l' : '.'))
        .join('') === '.lllO......',
      '고른 단계까지 밝음 ' +
        prepList('curse')
          .map(c => (c.on ? 'O' : c.lit ? 'l' : '.'))
          .join('')
    );
    for (const k of ['mode', 'diff', 'ks']) ok(prepList(k).filter(c => c.on).length === 1, k + ': 고른 것은 하나');
    pick('pae', 'pae-dohwa');
    ok(
      prepList('pae').filter(c => c.off).length === 8 && !by('pae', 'pae-gilil').off,
      '셋을 고르면 나머지는 못 고르고, 고른 것은 뺄 수 있음'
    );
    pick('pae', 'pae-dohwa');
    ok(list('pae') === '길일 · 천을귀인', '다시 누르면 빠짐 ' + list('pae'));
    // 4. 적힌 엽전이 실제 셈과 같다
    {
      const earned = (h, c) => {
          newGame('seonbi', h, c, 'normal', 'normal', 5);
          G.coins = 1000;
          return runEarned(false);
        },
        base = earned(null, 0);
      for (const c of [1, 4, 10]) {
        const p = Math.round((earned(null, c) / base - 1) * 100);
        ok(
          by('curse', 'curse-' + c).note === `+${p}%`,
          `액운 ${c}: 적힌 것 ${by('curse', 'curse-' + c).note} · 셈 +${p}%`
        );
      }
      G = null;
      for (const h of [['yangin'], ['yangin', 'gosin'], ['yangin', 'gosin', 'gongmang']]) {
        prep.hyung = h.slice();
        const p = Math.round((Math.pow(HYUNG_COIN, h.length) - 1) * 100);
        ok(prepHint('hyung').includes(`+${p}%`), `흉괘 ${h.length}장: ${prepHint('hyung')} · 셈 +${p}%`);
      }
      prepHyungClear();
      ok(!prep.hyung.length && prepHint('hyung').includes('지금 +0%'), '흉괘 모두 빼기 ' + prepHint('hyung')); // 글의 길이가 그대로라 카드가 움직이지 않는다
      ok(by('curse', 'curse-0').note === '', '액운 0에는 더 받는 것이 없음');
    }
    // 5. 고른 그대로 출정한다
    prep.hyung = ['yangin'];
    begin();
    ok(
      G &&
        G.mode === 'rush' &&
        G.diff === 'hard' &&
        G.curse === 4 &&
        G.cards.join() === 'gilil,cheoneul' &&
        G.hyung.join() === 'yangin' &&
        G.ks === 'buchae',
      '출정에 넘어간 것 ' + JSON.stringify(G && [G.mode, G.diff, G.curse, G.cards, G.hyung, G.ks])
    );
    G = null;
    // 6. 칸을 누르면 그 쪽이 열리고, 마지막에 본 칸이 다시 열린다. 없는 칸이면 첫 칸
    openPrep();
    prepOpen('pae');
    ok(prepTab === 'pae', '칸을 누름 ' + prepTab);
    openPrep();
    ok(prepTab === 'pae', '다시 열어도 마지막에 본 칸 ' + prepTab);
    ok(
      $('#panPae').className === 'ppane' && $('#panMode').className === 'ppane off',
      '보이는 쪽은 하나 ' + $('#panPae').className + ' / ' + $('#panMode').className
    );
    prepOpen('없는 칸');
    ok(prepTab === 'pae', '없는 칸은 무시 ' + prepTab);
    prepTab = '없는 칸';
    openPrep();
    ok(prepTab === 'mode', '없는 칸이 남아 있으면 첫 칸 ' + prepTab);
    // 7. 설화 출정: 칸이 둘로, 고르면 바로 설화 목록으로. 되돌리면 여섯
    reset();
    full();
    openPrep();
    pick('mode', 'mode-tale');
    renderPrep();
    ok(
      prepTab === 'tale' && vals() === '설화 출정*|전우치전*' && prepBoard()[1].n === '설화',
      '설화 출정을 고름 ' + prepTab + ' ' + vals()
    );
    ok(
      ['Diff', 'Curse', 'Ks', 'Pae', 'Hyung', 'Skin'].every(k => $('#pan' + k).hidden) &&
        !$('#panTale').hidden &&
        !$('#panMode').hidden,
      '설화 출정에서 숨는 쪽'
    );
    ok(prepWho().cid === 'seonbi' && !prepWho().skin, '머리 그림은 설화의 퇴마사 ' + JSON.stringify(prepWho()));
    pick('tale', 'tale-jiha');
    ok(
      prepWho().cid === 'jangsu' && vals() === '설화 출정*|지하국대적*',
      '다른 설화를 고름 ' + JSON.stringify(prepWho()) + ' ' + vals()
    );
    prepOpen('mode');
    pick('mode', 'mode-normal');
    renderPrep();
    ok(prepTab === 'mode' && prepBoard().length === 6 && !$('#panKs').hidden, '되돌리면 여섯 칸 ' + prepTab);
    prepTab = 'tale';
    openPrep();
    ok(prepTab === 'mode', '설화 칸을 보다 되돌아왔으면 첫 칸 ' + prepTab);
    // 열린 설화가 없을 때
    reset();
    prep.mode = 'tale';
    openPrep();
    ok(
      vals() === '설화 출정*|없음#' && prepWho() === null && $('#goBtn').disabled === true,
      '열린 설화가 없음 ' + vals() + ' ' + JSON.stringify(prepWho())
    );
    ok(
      /금빛 흔적/.test(prepHint('tale')) && prepList('tale').length === 3 && prepList('tale').every(c => c.off),
      '설화를 여는 법 ' + prepHint('tale')
    );
    // 8. 차림: 옷이 둘 이상인 퇴마사만, 머리의 그림이 단추가 된다
    reset();
    openPrep();
    ok(
      !prepKeys().includes('skin') && prepWho().cid === 'seonbi' && !prepWho().skin && $('#panSkin').hidden,
      '옷이 하나면 그림만'
    );
    prepOpen('skin');
    ok(prepTab === 'mode', '옷이 하나면 열리지 않음 ' + prepTab);
    meta.tale.frag.woochi = 3;
    meta.tale.done.woochi = {best: 300, n: 1};
    openPrep();
    prepOpen('skin');
    ok(
      prepTab === 'skin' && prepWho().skin && !prepWho().on && !$('#panSkin').hidden,
      '옷이 둘이면 열림 ' + prepTab + JSON.stringify(prepWho())
    );
    ok(
      prepList('skin')
        .map(c => c.id + (c.on ? '*' : ''))
        .join() === 'skin-none*,skin-jjok',
      '옷 두 벌 ' + prepList('skin').map(c => c.id)
    );
    ok(
      prepList('skin').every(c => c.pic),
      '옷마다 그림'
    );
    pick('skin', 'skin-jjok');
    ok(
      meta.tale.skin.seonbi === 'jjok' && prepWho().on && prepWho().A === TALES.woochi.skin.A,
      '옷을 갈아입음 ' + JSON.stringify(prepWho())
    );
    Object.assign(prep, {mode: 'tale', tale: 'woochi'});
    ok(
      prepWho().A === TALES.woochi.skin.A && !prepWho().skin,
      '설화 출정의 머리 그림도 고른 옷 그대로(판에서 입는 것과 같게) ' + JSON.stringify(prepWho())
    );
    prep.tale = 'jiha';
    ok(prepWho().cid === 'jangsu' && !prepWho().A, '다른 퇴마사의 설화면 그 퇴마사의 옷 ' + JSON.stringify(prepWho()));
    prep.mode = 'normal';
    pick('skin', 'skin-none');
    ok(meta.tale.skin.seonbi === null && !prepWho().on, '기본으로 되돌림');
    selChar = 'uiwon';
    openPrep();
    ok(prepTab === 'mode' && prepWho().cid === 'uiwon', '다른 퇴마사로 오면 첫 칸 ' + prepTab);
    // 9. 옛 저장에 남은 값은 그대로 출정하지 않는다
    reset();
    meta.curseMax = 4;
    meta.unl.push('card:gilil');
    Object.assign(prep, {curse: 9, cards: ['samjae', 'gilil'], hyung: ['없는것']});
    meta.hub.ks = 'gukja';
    openPrep();
    ok(
      prep.curse === 4 && prep.cards.join() === 'gilil' && !prep.hyung.length && meta.hub.ks === null,
      '바로잡음 ' + JSON.stringify([prep.curse, prep.cards, prep.hyung, meta.hub.ks])
    );
    // 10. 무료 플레이는 방식마다 어디까지인지 한 줄
    fullLock();
    ok(
      prepList('mode')
        .map(c => /무료 플레이/.test(c.note) && !/^ /.test(c.note))
        .join() === 'true,true,true',
      '무료 안내 ' + JSON.stringify(prepList('mode').map(c => c.note))
    );
    FULL_LOADED = FULL_HASH;
    ok(
      prepList('mode').every(c => c.note === ''),
      '완전판이면 안내 없음'
    );
    // 11. 홀수 장이면 글이 가장 긴 카드가 두 칸(빈자리가 남지 않게), 짝수면 없음
    ok(
      prepWide(['가', '가나다', '가나']) === 1 &&
        prepWide(['가', '가나']) === -1 &&
        prepWide(['가나', '가나', '가']) === 0 &&
        prepWide(['aaaa', '가나다', 'b']) === 1,
      '두 칸짜리 카드 ' +
        [
          prepWide(['가', '가나다', '가나']),
          prepWide(['가', '가나']),
          prepWide(['가나', '가나', '가']),
          prepWide(['aaaa', '가나다', 'b'])
        ]
    );
    // 11-2. 그린 것: 칸과 카드의 모습, 그리고 누르면 그 카드의 일이 일어나고 다시 그린다
    reset();
    full();
    meta.curseMax = 5;
    Object.assign(prep, {curse: 3, cards: ['gilil'], hyung: ['gosin']});
    meta.hub.ks = 'gukja';
    openPrep();
    const html = id => $('#' + id).innerHTML,
      tagOf = (id, k) => (html(id).match(new RegExp(`<button id="${k}"[^>]*>`)) || [''])[0],
      hit = (id, k) => $('#' + id).onclick({target: {closest: () => (k ? {id: k} : null)}});
    hit('prepTabs', 'ptab-curse');
    ok(
      prepTab === 'curse' &&
        /aria-selected="true"/.test(tagOf('prepTabs', 'ptab-curse')) &&
        (html('prepTabs').match(/aria-selected="true"/g) || []).length === 1,
      '누른 칸 하나만 보는 칸 ' + tagOf('prepTabs', 'ptab-curse')
    );
    ok(
      /class="ptab on"/.test(tagOf('prepTabs', 'ptab-ks')) && /class="ptab"/.test(tagOf('prepTabs', 'ptab-diff')),
      '금빛은 바꾼 칸만 ' + tagOf('prepTabs', 'ptab-diff')
    );
    ok(
      html('prepTabs').includes('<i>1/3</i><u>길일</u>') && html('prepTabs').includes('<b>놋 국자</b>'),
      '칸의 글 ' + html('prepTabs').slice(0, 900)
    );
    hit('prepPanes', 'curse-4');
    ok(
      prep.curse === 4 &&
        /aria-pressed="true"/.test(tagOf('curseList', 'curse-4')) &&
        (html('curseList').match(/class="lit"/g) || []).length === 3,
      '줄을 누르면 거기까지 ' + prep.curse
    );
    ok(html('curseList').includes(`<span>${CURSES[4]}</span><small>+60%</small>`), '줄의 글');
    ok(
      / disabled/.test(tagOf('curseList', 'curse-6')) && !/ disabled/.test(tagOf('curseList', 'curse-5')),
      '안 열린 줄은 눌리지 않음'
    );
    hit('prepPanes', 'curse-9');
    hit('prepPanes', null);
    ok(prep.curse === 4, '안 열린 줄이나 빈 곳을 눌러도 그대로 ' + prep.curse);
    hit('prepTabs', 'ptab-ks');
    hit('prepPanes', 'curse-1');
    ok(prep.curse === 4, '보이지 않는 쪽의 것은 눌리지 않음 ' + prep.curse);
    ok(
      html('ksList').includes(`<b>${KS.gukja.n}</b><span>${KS.gukja.d}</span><em>${NPCS[KS.gukja.npc].n}</em>`) &&
        /aria-pressed="true"/.test(tagOf('ksList', 'ks-gukja')),
      '카드의 이름 · 하는 일 · 작은 글'
    );
    ok(
      (html('ksList').match(/class="wide/g) || []).length === 1 && !/class="wide/.test(html('skinList')),
      '홀수 장이면 두 칸짜리 하나'
    );
    ok(
      /class="wide w3"/.test(html('ksList')) &&
        /class="wide w3"/.test(html('hyungList')) &&
        /class="wide"/.test(html('paeList')),
      '셋씩 놓으면 하나가 남는 일곱 장은 넓은 카드가 한 줄을 다 쓴다'
    );
    ok(html('skinList').split('<img').length === 3, '옷은 그림으로');
    ok(
      !$('#paeNone').disabled && !$('#paeRand').disabled && !$('#hyungNone').disabled && !$('#hyungNone').hidden,
      '빼기와 뽑기가 켜짐'
    );
    $('#paeRand').onclick();
    ok(prep.cards.length === 2 && html('prepTabs').includes('<i>2/3</i>'), '아무 패나 뽑기 ' + prep.cards);
    $('#paeRand').onclick();
    ok($('#paeRand').disabled === true, '셋이면 뽑기가 꺼짐');
    $('#paeNone').onclick();
    ok(
      !prep.cards.length && $('#paeNone').disabled === true && html('prepTabs').includes('0/3'),
      '점괘 패 모두 빼기 ' + prep.cards
    );
    $('#hyungNone').onclick();
    ok(!prep.hyung.length && $('#hyungNone').disabled === true, '흉괘 모두 빼기 ' + prep.hyung);
    meta.stats.clears = 0;
    openPrep();
    ok($('#hyungNone').hidden === true, '닫힌 흉괘에는 모두 빼기가 없음');
    ok($('#prepTabs').className === 'ptabs', '여섯 칸은 한 줄에 셋');
    prep.mode = 'tale';
    openPrep();
    ok($('#prepTabs').className === 'ptabs two', '두 칸은 한 줄에 둘');
    prep.mode = 'normal';
    // 11-3. 칸을 누르면 손가락 밑이 바뀐다: 두 번 누름 막기에 알리고, 맨 위부터 보이고, 더 있으면 흐림
    {
      const p = $('#prepPanes'),
        keep = {h: p.scrollHeight, c: p.clientHeight, l: p.classList},
        seen = [];
      openPrep();
      turnAt = -1e9;
      prepOpen('diff');
      ok(turnAt < 0, '누름이 아니면 알리지 않음');
      tapOn = true;
      prepOpen('diff');
      ok(turnAt < 0, '같은 칸이면 알리지 않음');
      prepOpen('pae');
      ok(turnAt > -1e9 && performance.now() - turnAt < 1000, '누름으로 쪽이 바뀌면 알림 ' + turnAt);
      for (const [from, to, want] of [
        ['tale', 'rush', true],
        ['tale', 'normal', true],
        ['normal', 'rush', false],
        ['rush', 'normal', false]
      ]) {
        prep.mode = from;
        turnAt = -1e9;
        prepList('mode')
          .find(c => c.id === 'mode-' + to)
          .go();
        ok(prep.mode === to && turnAt > -1e9 === want, `${from} → ${to}: 칸의 줄 수가 바뀔 때만 알림 ` + turnAt);
      }
      prepOpen('pae');
      tapOn = false;
      turnAt = -1e9;
      p.classList = {toggle: (n, v) => seen.push(n + ':' + v)};
      p.scrollHeight = 500;
      p.clientHeight = 300;
      p.scrollTop = 80;
      prepOpen('ks');
      ok(p.scrollTop === 0 && seen[seen.length - 1] === 'more:true', '맨 위부터, 더 있음 ' + p.scrollTop + seen);
      p.scrollTop = 199;
      prepMore();
      ok(seen[seen.length - 1] === 'more:false', '끝까지 밀면 흐림이 없음 ' + seen);
      // 넓은 화면: 겹쳐 둔 여덟 쪽 가운데 가장 긴 것이 화면보다 길 때만 겹치지 않는다
      const box = $('#prep'),
        list = box.classList,
        cls = [];
      box.classList = {remove: n => cls.push('-' + n), toggle: (n, v) => cls.push(n + ':' + v)};
      prepFit();
      p.scrollHeight = 301;
      prepFit();
      ok(cls.join() === '-tight,tight:true,-tight,tight:false', '겹친 높이가 화면을 넘을 때만 겹치지 않음 ' + cls);
      box.classList = list;
      p.scrollHeight = keep.h;
      p.clientHeight = keep.c;
      p.classList = keep.l;
      p.scrollTop = 0;
    }
    reset();
  }
  // 12. 칸 그림 일곱: 16×16을 벗어나지 않고, 저마다 다르고, 어두운 칸(안 고름)과 한지 칸(고름) 어디에 놓여도 테두리가 보인다
  if (typeof PREP_ART === 'object') {
    const pic = {},
      lum = c => {
        const f = i => {
          const v = parseInt(c.slice(i, i + 2), 16) / 255;
          return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
        };
        return 0.2126 * f(1) + 0.7152 * f(3) + 0.0722 * f(5);
      },
      gap = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    for (const k of ['mode', 'tale', 'diff', 'curse', 'ks', 'pae', 'hyung']) {
      if (!PREP_ART[k]) {
        ok(false, k + ': 그림이 없음');
        continue;
      }
      const px = Array(256).fill('');
      let out = 0;
      PREP_ART[k]((x, y, w, h, c) => {
        for (let j = y; j < y + h; j++)
          for (let i = x; i < x + w; i++) i < 0 || j < 0 || i > 15 || j > 15 ? out++ : (px[j * 16 + i] = c);
      });
      pic[k] = px.join();
      ok(out === 0, `${k}: 칸 밖에 ${out}점`);
      ok(
        px.filter(Boolean).length > 80 && new Set(px).size >= 8,
        `${k}: 그림이 비었거나 밋밋함 ${px.filter(Boolean).length} · ${new Set(px).size}`
      );
      const at = (i, j) => (i < 0 || j < 0 || i > 15 || j > 15 ? '' : px[j * 16 + i]),
        edge = px.filter(
          (c, n) =>
            c &&
            [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1]
            ].some(([a, b]) => !at((n % 16) + a, ((n / 16) | 0) + b))
        );
      for (const [n, bg] of [
        ['어두운 칸', '#14101c'],
        ['한지 칸', '#ece2c8']
      ]) {
        const see = edge.filter(c => gap(lum(c), lum(bg)) >= 1.35).length / edge.length;
        ok(see >= 0.7, `${k}: ${n}에서 테두리가 ${Math.round(see * 100)}%만 보임`);
      }
    }
    ok(new Set(Object.values(pic)).size === 7, '같은 그림이 있음');
    const p0 = {...prepPics};
    for (const k in PREP_ART) prepPics[k] = 'pic-' + k;
    renderPrep();
    for (const x of prepBoard()) ok($('#prepTabs').innerHTML.includes(`src="pic-${x.k}"`), '칸에 그림이 없음: ' + x.k);
    Object.assign(prepPics, p0);
  } else ok(false, 'PREP_ART: 칸 그림이 없음');
  if (fails.length) {
    console.log(`FAIL prep_board (${fails.length})\n  ` + fails.join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS prep_board');
}
