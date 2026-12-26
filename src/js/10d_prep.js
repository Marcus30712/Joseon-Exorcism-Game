/* ======================= v23.10 출정 준비 한 장 =======================
   설계: docs/superpowers/specs/2026-12-26-prep-one-page-design.md (짜임은 어둠 퇴마록 v0.64에서)
   위의 칸에 지금 고른 것이 적혀 있고, 칸을 누르면 고르는 곳(#prepPanes)의 쪽만 바뀐다. 「출정」은 늘 제자리에 있다.
   무엇을 보일지는 자료로 만든다: prepBoard() 칸 · prepList(쪽) 고를 것 · prepHint(쪽) 안내 한 줄. renderPrep()은 그것을 그리기만 한다.
   한 장에 담는 것은 모양 규칙이 한다(shell.html의 v23.10 묶음): 틀의 높이가 곧 화면이고, 길면 고르는 곳만 그 안에서 밀린다 */
const PREP_PAN = {
  mode: 'panMode',
  tale: 'panTale',
  skin: 'panSkin',
  diff: 'panDiff',
  curse: 'panCurse',
  ks: 'panKs',
  pae: 'panPae',
  hyung: 'panHyung'
};
const MODES = {
  normal: {
    n: '출정',
    d: '열 개의 막을 차례로 버티며 평정한다. 제10막 뒤에는 판의금부사의 전갈을 받아 압록강까지 다섯 막을 더 가거나, 끝없는 밤으로 이어 갈 수 있다.'
  },
  tale: {
    n: '설화 출정',
    d: '옛이야기 한 편을 세 막으로 따라간다. 퇴마사와 시작 힘이 정해져 있고, 막마다 이야기의 규칙이 붙는다. 끝내면 옷 빛깔과 결말 글을 얻고, 다시 하면 가장 빠른 완주에 도전한다.'
  },
  rush: {
    n: '퇴마 원정',
    d: '보스만 열 번 연달아 상대한다. 막마다 보스 셋 가운데 하나를 등급(하·중·상)을 보고 고르고, 쓰러뜨리면 넋의 선물을 받는다. 요괴는 적게 나온다.'
  }
};
let prepTab = 'mode'; // 보고 있는 쪽. 저장하지 않으므로 게임을 새로 열면 「출정 방식」부터

function openPrep() {
  if (!selChar) return;
  prep.curse = Math.min(prep.curse, meta.curseMax);
  prep.cards = cardList(prep.cards).filter(id => unlocked('card:' + id));
  renderPrep();
  show('prep');
}

/* ── 고르는 규칙 ── */
function taleCards() {
  return TALE_IDS.map(id => {
    const T = TALES[id],
      f = meta.tale.frag[id],
      D = meta.tale.done[id],
      S = STAGES[T.st];
    if (f < 3)
      return {
        id,
        state: 'lock',
        name: '???',
        sub:
          _t('조각 {f}/3 · {sub} {name}에서 금빛 흔적을 찾자', {f: f, sub: S.sub, name: S.name}) +
          (taleFull(id) ? ' · ' + _t('완전판') : '')
      };
    if (taleFull(id)) return {id, state: 'lock', name: T.n, sub: _t('완전판 코드를 넣으면 나설 수 있다')}; // v23.3
    const base = _t('{name} · {lede} · 보상 {n}', {name: CHARS[T.cid].name, lede: T.lede, n: T.skin.n});
    return D
      ? {
          id,
          state: 'done',
          name: T.n,
          sub: _t('{base} · 가장 빠른 완주 {p} ({n}번)', {base: base, p: fmtT(D.best), n: D.n})
        }
      : {id, state: 'open', name: T.n, sub: base};
  });
}
function skinChoices(cid) {
  const l = [{id: null, n: _t('기본')}];
  for (const id of TALE_IDS) {
    const T = TALES[id];
    if (T.cid === cid && meta.tale.done[id]) l.push({id: T.skin.id, n: T.skin.n, A: T.skin.A});
  }
  return l;
}
function setSkin(cid, k) {
  if (!skinChoices(cid).some(c => c.id === k)) return;
  meta.tale.skin[cid] = k;
  saveMeta();
}
/* 점괘 패 세 장(v19.3) */
function prepCardOk(id) {
  return unlocked('card:' + id) && (prep.cards.includes(id) || prep.cards.length < CARD_MAX);
}
function prepCardToggle(id) {
  if (!prepCardOk(id)) return;
  const i = prep.cards.indexOf(id);
  if (i >= 0) prep.cards.splice(i, 1);
  else prep.cards.push(id);
}
function prepCardClear() {
  prep.cards.length = 0;
}
function prepRandOk() {
  return (
    prep.cards.length < CARD_MAX && Object.keys(CARDS).some(id => unlocked('card:' + id) && !prep.cards.includes(id))
  );
}
function prepCardRand() {
  if (!prepRandOk()) return;
  const c = Object.keys(CARDS).filter(id => unlocked('card:' + id) && !prep.cards.includes(id));
  prep.cards.push(c[(rand() * c.length) | 0]);
}
/* 흉괘(v21.2): 제10막을 한 번 깨면 열리는 따로 세 장 */
function hyungOpen() {
  return (meta.stats.clears || 0) >= 1;
}
function prepHyungOk(id) {
  prep.hyung = prep.hyung || [];
  return hyungOpen() && !!HYUNG[id] && (prep.hyung.includes(id) || prep.hyung.length < HYUNG_MAX);
}
function prepHyungToggle(id) {
  if (!prepHyungOk(id)) return;
  const i = prep.hyung.indexOf(id);
  if (i >= 0) prep.hyung.splice(i, 1);
  else prep.hyung.push(id);
}
function prepHyungClear() {
  prep.hyung = [];
}
/* 옛 저장이나 다른 창에서 바뀐 것 때문에 고를 수 없게 된 것은 버린다 */
function prepFix() {
  const open = taleCards()
    .filter(c => c.state !== 'lock')
    .map(c => c.id);
  if (!MODES[prep.mode]) prep.mode = 'normal';
  prep.hyung = (prep.hyung || []).filter(id => HYUNG[id]);
  if (meta.hub.ks && !ksOwned().includes(meta.hub.ks)) meta.hub.ks = null;
  if (prep.tale && !open.includes(prep.tale)) prep.tale = null;
  if (prep.mode === 'tale' && !prep.tale && open.length) prep.tale = open[0];
}

/* ── 보일 것 ── */
/* 칸: k 쪽 · n 이름 · v 지금 고른 것 · list 고른 카드의 이름(넓은 화면에서 v 대신) · on 처음 값에서 바꿈 · lock 아직 못 엶 */
function prepBoard() {
  const names = (L, T) => L.map(id => T[id].n).join(' · '),
    hy = prep.hyung || [],
    B = [{k: 'mode', n: _t('출정 방식'), v: MODES[prep.mode].n, on: prep.mode !== 'normal'}];
  if (prep.mode === 'tale')
    return B.concat({
      k: 'tale',
      n: _t('설화'),
      v: prep.tale ? TALES[prep.tale].n : _t('없음'),
      on: !!prep.tale,
      lock: !prep.tale
    });
  return B.concat(
    {k: 'diff', n: _t('난이도'), v: DIFFS[prep.diff].n, on: prep.diff !== 'normal'},
    {
      k: 'curse',
      n: _t('액운 단계'),
      v: meta.curseMax ? '' + prep.curse : _t('잠김'),
      on: prep.curse > 0,
      lock: !meta.curseMax
    },
    {k: 'ks', n: _t('정표'), v: meta.hub.ks ? KS[meta.hub.ks].n : _t('없음|정표'), on: !!meta.hub.ks},
    {
      k: 'pae',
      n: _t('점괘 패'),
      v: `${prep.cards.length}/${CARD_MAX}`,
      list: names(prep.cards, CARDS),
      on: prep.cards.length > 0
    },
    {
      k: 'hyung',
      n: _t('흉괘'),
      v: hyungOpen() ? `${hy.length}/${HYUNG_MAX}` : _t('잠김'),
      list: names(hy, HYUNG),
      on: hy.length > 0,
      lock: !hyungOpen()
    }
  );
}
/* 머리 오른쪽의 그림: 떠나는 퇴마사(설화 출정이면 그 설화의 퇴마사). skin이면 그림이 「차림」 단추가 된다 */
function prepWho() {
  const tale = prep.mode === 'tale',
    cid = tale ? prep.tale && TALES[prep.tale].cid : selChar;
  if (!cid) return null;
  const S = tale ? null : taleSkin(cid);
  return {cid, A: S && S.A, skin: !tale && skinChoices(cid).length > 1, on: !!S};
}
const prepFace = (cid, A) => big(charSpr(skinLook(CHARS[cid].look, A)).n, 4);
/* 지금 열 수 있는 쪽: 칸과, 옷이 둘 이상이면 차림 */
function prepKeys() {
  const w = prepWho(),
    K = prepBoard().map(x => x.k);
  return w && w.skin ? K.concat('skin') : K;
}
/* 쪽마다 고를 것: id 이름표 · n 이름 · d 하는 일 · note 작은 글 · pic 그림 · on 고름 · lit 함께 걸림(액운) · off 못 고름 · go 누르면 */
const PREP_LIST = {
  mode: () =>
    Object.keys(MODES).map(k => ({
      id: 'mode-' + k,
      n: MODES[k].n,
      d: MODES[k].d,
      note: freeNote(k).trim(),
      on: prep.mode === k,
      go() {
        prep.mode = meta.mode = k;
        saveMeta();
        if (k === 'tale') prepOpen('tale'); // 다음에 할 일이 설화 고르기라 바로 보인다
      }
    })),
  tale: () =>
    taleCards().map(c => ({
      id: 'tale-' + c.id,
      n: c.name + (c.state === 'done' ? _t(' · 완주') : ''),
      d: c.sub,
      on: prep.tale === c.id,
      off: c.state === 'lock',
      go: () => (prep.tale = c.id)
    })),
  skin: () =>
    skinChoices(selChar).map(c => ({
      id: 'skin-' + (c.id || 'none'),
      n: c.n,
      d: '',
      pic: prepFace(selChar, c.A),
      on: (meta.tale.skin[selChar] || null) === c.id,
      go: () => setSkin(selChar, c.id)
    })),
  diff: () =>
    ['easy', 'normal', 'hard'].map(k => ({
      id: 'diff-' + k,
      n: DIFFS[k].n,
      d: DIFFS[k].d,
      on: prep.diff === k,
      go() {
        prep.diff = meta.diff = k;
        saveMeta();
      }
    })),
  curse: () =>
    CURSES.map((d, i) => ({
      id: 'curse-' + i,
      n: '' + i,
      d: i ? d : _t('액운이 없는 평범한 밤'),
      note: i ? `+${i * 15}%` : '',
      on: prep.curse === i,
      lit: i > 0 && i < prep.curse,
      off: i > meta.curseMax,
      go: () => (prep.curse = i)
    })),
  ks: () =>
    [null, ...Object.keys(KS)].map(id => {
      const off = !!id && !ksOwned().includes(id);
      return {
        id: 'ks-' + (id || 'none'),
        n: !id ? _t('없음|정표') : off ? '???' : KS[id].n,
        d: !id ? _t('정표를 차지 않는다.') : off ? _t('아직 받지 못했다.') : KS[id].d,
        note: id && !off ? NPCS[KS[id].npc].n : '',
        on: meta.hub.ks === id,
        off,
        go() {
          meta.hub.ks = id;
          saveMeta();
        }
      };
    }),
  pae: () =>
    Object.keys(CARDS).map(id => {
      const ok = unlocked('card:' + id);
      return {
        id: 'pae-' + id,
        n: ok ? CARDS[id].n : '???',
        d: ok ? CARDS[id].d : _t('과업으로 해금'),
        on: prep.cards.includes(id),
        off: !prepCardOk(id),
        go: () => prepCardToggle(id)
      };
    }),
  hyung: () =>
    Object.keys(HYUNG).map(id => ({
      id: 'hyung-' + id,
      n: hyungOpen() ? HYUNG[id].n : '???',
      d: hyungOpen() ? HYUNG[id].d : _t('아직 닫혀 있다.'),
      on: (prep.hyung || []).includes(id),
      off: !prepHyungOk(id),
      go: () => prepHyungToggle(id)
    }))
};
const prepList = k => PREP_LIST[k]();
/* 쪽 위의 안내 한 줄 */
function prepHint(k) {
  if (k === 'tale')
    return prep.tale
      ? _t('설화를 하나 고른다. 퇴마사와 시작 힘은 설화마다 정해져 있다.')
      : _t('아직 열린 설화가 없다. 출정 중 관련 막에 나타나는 금빛 흔적을 조사해 설화 조각 3개를 모으면 열린다.');
  if (k === 'skin') return _t('설화 출정에서 얻은 옷 빛깔. 모든 전직 차림의 옷 색이 바뀐다.');
  if (k === 'curse')
    return meta.curseMax
      ? _t('고른 단계까지 모두 일어난다. 한 단계마다 엽전 +15%.')
      : _t('제10막을 완주하면 액운 단계가 열린다. 액운이 높을수록 어렵고 엽전을 더 받는다.');
  if (k === 'ks')
    return ksOwned().length
      ? _t('정표를 하나 차고 나가면 이번 출정 내내 효과가 이어진다. 주막에서 바꿀 수 있다.')
      : _t('퇴마사 본부의 식구에게 막걸리를 건네면 정표를 받는다.');
  if (k === 'pae')
    return (
      _t('세 장까지 고른다.') +
      (Object.keys(CARDS).every(id => unlocked('card:' + id)) ? '' : ' ' + _t('과업을 이루면 패가 늘어난다.'))
    );
  if (k === 'hyung') {
    if (!hyungOpen()) return _t('제10막을 한 번 깨면 흉괘를 얹을 수 있다.');
    const n = (prep.hyung || []).length,
      p = Math.round((Math.pow(HYUNG_COIN, n) - 1) * 100);
    return _t('나쁜 일만 일어난다. 세 장까지, 한 장마다 엽전 +15%.') + (n ? ` <b>${_t('지금 +{p}%', {p})}</b>` : '');
  }
  return '';
}

/* ── 그리기 ── */
/* 카드가 홀수 장이면 글이 가장 긴 하나가 두 칸을 차지한다(빈자리가 남지 않게). 너비 어림: 한글 1, 그 밖 0.6 */
function prepWide(L) {
  const len = s => [...s].reduce((n, c) => n + (c > '\u1100' ? 1 : 0.6), 0);
  return L.length % 2 ? L.reduce((m, t, i) => (len(t) > len(L[m]) ? i : m), 0) : -1;
}
function prepCards(k) {
  const L = prepList(k);
  if (k === 'curse')
    return L.map(
      c =>
        `<button id="${c.id}" class="${c.lit ? 'lit' : ''}" aria-pressed="${!!c.on}"${c.off ? ' disabled' : ''}><i>${c.n}</i><span>${c.d}</span><small>${c.note}</small></button>`
    ).join('');
  const w = prepWide(L.map(c => c.d));
  return L.map(
    (c, i) =>
      `<button id="${c.id}" class="${i === w ? 'wide' : ''}" aria-pressed="${!!c.on}"${c.off ? ' disabled' : ''}>${c.pic ? `<img src="${c.pic}" alt="">` : ''}<b>${c.n}</b>${c.d ? `<span>${c.d}</span>` : ''}${c.note ? `<em>${c.note}</em>` : ''}</button>`
  ).join('');
}
function prepOpen(k) {
  if (!prepKeys().includes(k)) return;
  prepTab = k;
  renderPrep();
}
function renderPrep() {
  prepFix();
  const B = prepBoard(),
    keys = prepKeys(),
    who = prepWho(),
    tale = prep.mode === 'tale';
  if (!keys.includes(prepTab)) prepTab = B[0].k;
  $('#prepTitle').textContent = tale ? _t('설화 출정 준비') : _t('{name} · 출정 준비', {name: CHARS[selChar].name});
  $('#prepTabs').className = 'ptabs' + (tale ? ' two' : '');
  $('#prepTabs').innerHTML = B.map(
    x =>
      `<button id="ptab-${x.k}" class="ptab${x.on ? ' on' : ''}${x.lock ? ' lock' : ''}" role="tab" aria-selected="${x.k === prepTab}" aria-controls="${PREP_PAN[x.k]}"><small>${x.n}</small><b>${x.list ? `<i>${x.v}</i><u>${x.list}</u>` : x.v}</b></button>`
  ).join('');
  $('#prepWho').innerHTML = !who
    ? ''
    : who.skin
      ? `<button id="ptab-skin" class="who${who.on ? ' on' : ''}" aria-selected="${prepTab === 'skin'}" aria-controls="panSkin"><small>${_t('차림')}</small><img src="${prepFace(who.cid, who.A)}" alt=""></button>`
      : `<span class="who"><img src="${prepFace(who.cid, who.A)}" alt=""></span>`;
  for (const k in PREP_PAN) {
    const pan = $('#' + PREP_PAN[k]);
    pan.hidden = !keys.includes(k);
    pan.className = k === prepTab ? 'ppane' : 'ppane off';
    if (pan.hidden) continue;
    $(`#${k}List`).innerHTML = prepCards(k);
    if (k !== 'mode' && k !== 'diff') $(`#${k}Hint`).innerHTML = prepHint(k);
  }
  $('#paeNone').disabled = !prep.cards.length;
  $('#paeRand').disabled = !prepRandOk();
  $('#hyungNone').hidden = !hyungOpen();
  $('#hyungNone').disabled = !prep.hyung.length;
  $('#goBtn').textContent = tale ? _t('설화 출정') : _t('출정');
  $('#goBtn').disabled = tale && !prep.tale;
}
$('#prepTabs').onclick = $('#prepWho').onclick = e => {
  const bt = e.target.closest('button');
  if (bt) prepOpen(bt.id.slice(5));
};
$('#prepPanes').onclick = e => {
  const bt = e.target.closest('button'),
    c = bt && prepList(prepTab).find(c => c.id === bt.id);
  if (!c || c.off) return;
  c.go();
  renderPrep();
};
$('#paeNone').onclick = () => {
  prepCardClear();
  renderPrep();
};
$('#paeRand').onclick = () => {
  prepCardRand();
  renderPrep();
  snd(500, 0.15, 'square', 0.03);
};
$('#hyungNone').onclick = () => {
  prepHyungClear();
  renderPrep();
};
