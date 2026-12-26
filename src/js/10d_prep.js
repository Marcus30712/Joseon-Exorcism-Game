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
  prepFit();
}

/* ── 칸 그림(16×16) ── 짙은 칸과, 고르면 바뀌는 한지 칸 어디서도 테두리가 보이게 한다. r(x, y, 너비, 높이, 색) */
// prettier-ignore
const PREP_ART = {
  /* 출정 방식: 영기(令旗). 푸른 비단에 붉은 「令」, 깃대 끝에 창날과 주석 방울. 군령을 전하러 가는 군사가 들었다
     한국학중앙연구원 조선왕조실록사전 「영기」 dh.aks.ac.kr/sillokwiki/index.php/영기(令旗) (2026-12-26 확인) */
  mode(r) {
    for (const q of [[2, 0, 1, 1, '#c9c4d2'], [1, 1, 3, 1, '#9a94a8'], [2, 2, 1, 1, '#9a94a8'], [1, 3, 3, 1, '#c8922e'], [2, 4, 1, 12, '#8a5a34'], [2, 4, 1, 1, '#b07a48'],
      [3, 3, 12, 11, '#2f5a94'], [3, 3, 12, 1, '#5a86bc'], [14, 4, 1, 10, '#3f6aa4'], [3, 13, 12, 1, '#3f6aa4'], [8, 4, 2, 1, '#ff6a4a'], [7, 5, 1, 1, '#ff6a4a'],
      [10, 5, 1, 1, '#ff6a4a'], [6, 6, 1, 1, '#ff6a4a'], [11, 6, 1, 1, '#ff6a4a'], [8, 6, 2, 1, '#ff6a4a'], [6, 8, 6, 1, '#ff6a4a'], [11, 9, 1, 1, '#ff6a4a'],
      [10, 10, 1, 1, '#ff6a4a'], [8, 10, 1, 1, '#ff6a4a'], [9, 11, 1, 1, '#ff6a4a'], [10, 12, 1, 1, '#ff6a4a']])
      r(...q);
  },
  /* 설화: 펼치다 만 두루마리 */
  tale(r) {
    for (const q of [[1, 2, 3, 12, '#c9b48a'], [1, 2, 1, 12, '#b8985c'], [2, 2, 1, 12, '#e8d8b0'], [3, 2, 1, 12, '#8a744a'], [1, 1, 3, 1, '#9a4a2c'], [1, 14, 3, 1, '#9a4a2c'],
      [2, 0, 1, 1, '#b8562e'], [2, 15, 1, 1, '#b8562e'], [4, 3, 9, 10, '#efe6d2'], [4, 3, 9, 1, '#c2a878'], [4, 12, 9, 1, '#a88c58'], [12, 2, 3, 12, '#c9b48a'],
      [12, 2, 1, 12, '#8a744a'], [13, 2, 1, 12, '#e8d8b0'], [14, 2, 1, 12, '#a8884c'], [12, 1, 3, 1, '#9a4a2c'], [12, 14, 3, 1, '#9a4a2c'], [13, 0, 1, 1, '#b8562e'],
      [13, 15, 1, 1, '#b8562e'], [5, 9, 6, 1, '#3a3442'], [6, 8, 3, 1, '#5a5464'], [7, 7, 1, 1, '#5a5464'], [9, 8, 1, 1, '#8a8494'], [9, 5, 2, 2, '#c8402c'],
      [5, 5, 3, 1, '#8a8494'], [5, 11, 4, 1, '#8a8494']])
      r(...q);
  },
  /* 난이도: 도깨비 얼굴을 새긴 기와 */
  diff(r) {
    for (const q of [[2, 1, 2, 3, '#cdb684'], [12, 1, 2, 3, '#cdb684'], [1, 0, 2, 2, '#d8c08c'], [13, 0, 2, 2, '#d8c08c'], [2, 1, 1, 1, '#f4e6c0'], [13, 1, 1, 1, '#f4e6c0'],
      [3, 3, 1, 2, '#a8925c'], [12, 3, 1, 2, '#a8925c'], [3, 4, 10, 11, '#5f7a78'], [2, 5, 12, 8, '#5f7a78'], [3, 4, 10, 1, '#8aa8a4'], [2, 5, 1, 8, '#7a9692'],
      [13, 5, 1, 8, '#4a6462'], [3, 14, 10, 1, '#4a6462'], [4, 5, 3, 1, '#2a3836'], [9, 5, 3, 1, '#2a3836'], [3, 6, 4, 3, '#efe6d2'], [9, 6, 4, 3, '#efe6d2'],
      [5, 7, 2, 2, '#c8402c'], [9, 7, 2, 2, '#c8402c'], [3, 6, 1, 1, '#5f7a78'], [12, 6, 1, 1, '#5f7a78'], [7, 8, 2, 2, '#8aa8a4'], [6, 10, 4, 1, '#425856'],
      [4, 11, 8, 3, '#1c1414'], [4, 11, 1, 2, '#fff6e0'], [11, 11, 1, 2, '#fff6e0'], [6, 11, 1, 1, '#efe6d2'], [9, 11, 1, 1, '#efe6d2'], [7, 13, 2, 1, '#c8402c']])
      r(...q);
  },
  /* 액운 단계: 정월 보름에 「厄」 자를 써서 날려 보내던 방패연(액막이연). 가운데의 구멍은 방구멍
     한국민족문화대백과사전 「연날리기」 encykorea.aks.ac.kr/Article/E0036725 (2026-12-26 확인) */
  curse(r) {
    for (const q of [[2, 0, 12, 13, '#efe6d2'], [2, 0, 12, 1, '#a8743a'], [2, 1, 12, 2, '#4a4456'], [2, 12, 12, 1, '#b08c54'], [13, 1, 1, 12, '#b08c54'], [2, 1, 1, 12, '#b89a68'],
      [8, 3, 1, 10, '#d0b888'], [3, 4, 1, 1, '#d0b888'], [4, 5, 1, 1, '#d0b888'], [12, 4, 1, 1, '#d0b888'], [11, 5, 1, 1, '#d0b888'], [4, 10, 1, 1, '#d0b888'],
      [3, 11, 1, 1, '#d0b888'], [11, 10, 1, 1, '#d0b888'], [12, 11, 1, 1, '#d0b888'], [6, 5, 4, 5, '#191522'], [5, 6, 6, 3, '#191522'], [6, 5, 4, 1, '#0c0a12'],
      [4, 1, 2, 1, '#c8402c'], [10, 1, 2, 1, '#c8402c'], [7, 1, 2, 2, '#c8402c'], [8, 13, 1, 1, '#9a8a6a'], [9, 14, 1, 1, '#9a8a6a'], [10, 15, 2, 1, '#9a8a6a'],
      [2, 13, 1, 2, '#c8402c'], [13, 13, 1, 2, '#3a66a8']])
      r(...q);
  },
  /* 정표: 매듭과 옥에 세 가닥 술을 단 노리개 */
  ks(r) {
    for (const q of [[7, 0, 2, 1, '#c8922e'], [6, 1, 1, 1, '#c8922e'], [9, 1, 1, 1, '#c8922e'], [7, 2, 2, 1, '#c8922e'], [6, 3, 4, 3, '#d8482e'], [5, 4, 6, 1, '#d8482e'],
      [7, 3, 2, 1, '#ff8a6a'], [7, 5, 2, 1, '#b83424'], [5, 6, 6, 3, '#5aac8c'], [4, 7, 8, 1, '#4a9a7a'], [6, 6, 3, 1, '#9adcbc'], [5, 8, 6, 1, '#3f8a6c'],
      [7, 7, 2, 1, '#2f6b5a'], [3, 8, 1, 1, '#c8922e'], [12, 8, 1, 1, '#c8922e'], [2, 9, 3, 1, '#c8922e'], [6, 9, 4, 1, '#c8922e'], [11, 9, 3, 1, '#c8922e'],
      [2, 10, 3, 5, '#3f6cb0'], [2, 10, 1, 5, '#6a94cc'], [6, 10, 4, 6, '#b88422'], [6, 10, 1, 6, '#d8a83c'], [8, 10, 1, 6, '#d8a83c'], [11, 10, 3, 5, '#c8486a'],
      [11, 10, 1, 5, '#e07892']])
      r(...q);
  },
  /* 점괘 패: 산가지가 든 산통 */
  pae(r) {
    for (const q of [[5, 1, 1, 6, '#c89a4a'], [7, 0, 1, 7, '#d8b060'], [8, 0, 1, 7, '#b88a3c'], [10, 1, 1, 6, '#c89a4a'], [3, 2, 1, 2, '#b88a3c'], [4, 4, 1, 3, '#b88a3c'],
      [12, 2, 1, 2, '#b88a3c'], [11, 4, 1, 3, '#b88a3c'], [5, 1, 1, 1, '#d8482e'], [7, 0, 2, 1, '#d8482e'], [10, 1, 1, 1, '#d8482e'], [3, 2, 1, 1, '#d8482e'],
      [12, 2, 1, 1, '#d8482e'], [3, 6, 10, 10, '#a8743a'], [3, 6, 2, 10, '#c08a48'], [11, 6, 2, 10, '#8a5a2c'], [3, 6, 10, 1, '#7a4a24'], [3, 8, 10, 1, '#8a5a2c'],
      [3, 15, 10, 1, '#7a4a24'], [3, 14, 10, 1, '#8a5a2c'], [5, 9, 6, 4, '#c8402c'], [5, 9, 6, 1, '#e8684a'], [7, 10, 2, 2, '#ffd98a']])
      r(...q);
  },
  /* 흉괘: 달을 등지고 앉은 까마귀 */
  hyung(r) {
    for (const q of [[4, 1, 8, 13, '#c2a25c'], [2, 3, 12, 9, '#c2a25c'], [3, 2, 10, 11, '#c2a25c'], [4, 2, 8, 11, '#e6d6a8'], [3, 4, 10, 7, '#e6d6a8'], [5, 2, 6, 1, '#fff2cc'],
      [10, 10, 2, 2, '#cdb988'], [4, 9, 2, 2, '#cdb988'], [5, 4, 3, 3, '#1c1826'], [3, 5, 2, 1, '#4a4456'], [6, 5, 1, 1, '#ff5a3a'], [6, 7, 4, 4, '#1c1826'],
      [5, 7, 2, 3, '#1c1826'], [8, 6, 3, 3, '#2c2638'], [10, 8, 2, 2, '#1c1826'], [11, 10, 2, 1, '#1c1826'], [12, 11, 1, 1, '#1c1826'], [9, 7, 2, 1, '#4a4260'],
      [7, 11, 1, 2, '#6a5a3a'], [9, 11, 1, 2, '#6a5a3a'], [0, 13, 16, 1, '#7a5030'], [0, 14, 12, 1, '#6a4228'], [2, 12, 1, 1, '#7a5030'], [13, 12, 1, 1, '#7a5030'],
      [14, 11, 1, 1, '#7a5030']])
      r(...q);
  }
};
const prepPics = {};
const prepArt = k => prepPics[k] || (prepPics[k] = ntPix(16, 16, PREP_ART[k]).toDataURL());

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
      v: prep.tale ? TALES[prep.tale].n : _t('없음|칸'),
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
  const S = taleSkin(cid);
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
        // 설화 출정에서 나오면 칸이 두 줄로 늘어 카드가 손가락 밑으로 내려온다. 빠르게 두 번 누른 둘째가 다른 카드를 고르지 않게(prepOpen과 같은 까닭)
        if (tapOn && (prep.mode === 'tale') !== (k === 'tale')) turnAt = performance.now();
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
        d: !id ? _t('정표 없이 간다.') : off ? _t('아직 받지 못했다.') : KS[id].d,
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
  const sp = LANG === 'ko' ? ' ' : ''; // 간체는 문장 사이를 띄우지 않는다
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
      (Object.keys(CARDS).every(id => unlocked('card:' + id)) ? '' : sp + _t('과업을 이루면 패가 늘어난다.'))
    );
  if (k === 'hyung') {
    if (!hyungOpen()) return _t('제10막을 한 번 깨면 흉괘를 얹을 수 있다.');
    const n = (prep.hyung || []).length,
      p = Math.round((Math.pow(HYUNG_COIN, n) - 1) * 100);
    // 고르지 않았을 때도 +0%로 적는다: 글이 한 줄에서 두 줄로 늘면 아래의 카드가 손가락 밑에서 움직인다
    return _t('나쁜 일만 일어난다. 세 장까지, 한 장마다 엽전 +15%.') + `${sp}<b>${_t('지금 +{p}%', {p})}</b>`;
  }
  return '';
}

/* ── 그리기 ── */
/* 카드가 홀수 장이면 글이 가장 긴 하나가 두 칸을 차지한다(빈자리가 남지 않게). 셋씩 놓이는 화면에서 하나가 남는 장수(일곱)면 한 줄을 다 쓴다(.w3).
   너비 어림: 한글 1, 그 밖 0.6 */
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
  const w = prepWide(L.map(c => c.d)),
    wide = L.length % 3 === 1 ? 'wide w3' : 'wide';
  return L.map(
    (c, i) =>
      `<button id="${c.id}" class="${i === w ? wide : ''}" aria-pressed="${!!c.on}"${c.off ? ' disabled' : ''}>${c.pic ? `<img src="${c.pic}" alt="">` : ''}<b>${c.n}</b>${c.d ? `<span>${c.d}</span>` : ''}${c.note ? `<em>${c.note}</em>` : ''}</button>`
  ).join('');
}
/* 칸이나 차림을 누름. 손가락 밑의 쪽이 바뀌므로, 빠르게 두 번 누른 둘째가 새로 나온 카드를 고르지 않게 10_ui.js의 ghostTap에 때를 알린다 */
function prepOpen(k) {
  if (!prepKeys().includes(k)) return;
  if (tapOn && k !== prepTab) turnAt = performance.now();
  prepTab = k;
  renderPrep();
  $('#prepPanes').scrollTop = 0;
  prepMore();
}
/* 넓은 화면은 여덟 쪽을 겹쳐 가장 긴 쪽의 높이를 쓴다. 그 높이가 화면을 넘으면(.tight) 겹치지 않고 화면을 채운다: 짧은 쪽까지 빈 곳으로 밀리지 않게 */
function prepFit() {
  const p = $('#prepPanes'),
    C = $('#prep').classList;
  C.remove('tight');
  C.toggle('tight', p.scrollHeight > p.clientHeight + 1);
  prepMore();
}
/* 고르는 곳에 아래로 더 있으면 흐림으로 알린다 */
function prepMore() {
  const p = $('#prepPanes');
  p.classList.toggle('more', p.scrollHeight - p.clientHeight - p.scrollTop > 3);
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
      `<button id="ptab-${x.k}" class="ptab${x.on ? ' on' : ''}${x.lock ? ' lock' : ''}" role="tab" aria-selected="${x.k === prepTab}" aria-controls="${PREP_PAN[x.k]}"><img src="${prepArt(x.k)}" alt=""><small>${x.n}</small><b>${x.list ? `<i>${x.v}</i><u>${x.list}</u>` : x.v}</b></button>`
  ).join('');
  $('#prepWho').innerHTML = !who
    ? ''
    : who.skin
      ? `<button id="ptab-skin" class="pwho${who.on ? ' on' : ''}" aria-pressed="${prepTab === 'skin'}" aria-controls="panSkin"><small>${_t('차림')}</small><img src="${prepFace(who.cid, who.A)}" alt=""></button>`
      : `<span class="pwho"><img src="${prepFace(who.cid, who.A)}" alt=""></span>`;
  // 지금 열 수 없는 쪽도 그려 둔다: 넓은 화면은 여덟 쪽을 겹쳐 가장 긴 쪽의 높이를 쓰므로, 설화 출정으로 바꿔도 「출정」이 움직이지 않는다
  for (const k in PREP_PAN) {
    const pan = $('#' + PREP_PAN[k]);
    pan.hidden = !keys.includes(k);
    pan.className = k === prepTab ? 'ppane' : 'ppane off';
    $(`#${k}List`).innerHTML = prepCards(k);
    if (k !== 'mode' && k !== 'diff') $(`#${k}Hint`).innerHTML = prepHint(k);
  }
  $('#paeNone').disabled = !prep.cards.length;
  $('#paeRand').disabled = !prepRandOk();
  $('#hyungNone').hidden = !hyungOpen();
  $('#hyungNone').disabled = !prep.hyung.length;
  $('#goBtn').textContent = tale ? _t('설화 출정') : _t('출정');
  $('#goBtn').disabled = tale && !prep.tale;
  prepFit();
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
$('#prepPanes').addEventListener('scroll', prepMore, {passive: true});
addEventListener('resize', prepFit);
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', prepFit); // 글꼴이 늦게 오면 글 높이가 바뀐다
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
