/* ======================= v23.9 시작 화면 한 장 · 설정 네 묶음 =======================
   설계: docs/superpowers/specs/2026-12-26-title-settings-design.md (짜임은 어둠 퇴마록 v0.57에서)
   시작 화면: 얼굴 일곱(#chars) + 보고 있는 퇴마사 카드 한 장(#charCard) + 그림 단추 넷(#titleMenu). 뒤의 풍경은 12j_title_night.js
   설정: 탭 넷(#setTabs → #pane-*). 값은 지금까지처럼 <select>와 체크 칸이 들고, 나란한 단추는 그 위에 입힌 모습이다 */

/* ── 시작 화면 ── */
let titleView = null; // 카드에 보이는 퇴마사(잠긴 것도 됨). null이면 고른 퇴마사. 다른 창에 가면 show()가 비운다
const FACES = {}; // 이름표 → 얼굴 단추. 누를 때마다 새로 만들면 그림이 깜빡이고 글쇠로 옮겨 온 자리를 잃는다
function titleFaces() {
  const v = titleView || selChar;
  return Object.keys(CHARS).map(id => ({id, open: unlocked('char:' + id), sel: id === v}));
}
/* 얼굴을 누름: 열린 퇴마사면 고르고, 잠긴 퇴마사면 여는 방법만 보인다(고른 퇴마사는 그대로) */
function pickFace(id) {
  titleView = id;
  if (unlocked('char:' + id)) selChar = id;
  renderTitle();
}
function drawFaces() {
  for (const {id, open, sel} of titleFaces()) {
    let bt = FACES[id];
    if (!bt) {
      bt = FACES[id] = document.createElement('button');
      bt.id = 'ch-' + id;
      bt.pic = document.createElement('img');
      bt.pic.alt = '';
      bt.appendChild(bt.pic);
      bt.onclick = () => pickFace(id);
      bt.ondblclick = () => {
        if (unlocked('char:' + id)) openPrep();
      };
      $('#chars').appendChild(bt);
    }
    const src = big(charSpr(CHARS[id].look).n, 6);
    if (bt.shown !== src) bt.pic.src = bt.shown = src; // 차림이나 「그림 다듬기」를 바꾸면
    bt.className = 'face' + (open ? '' : ' locked');
    bt.setAttribute('aria-pressed', String(sel));
    bt.setAttribute('aria-label', CHARS[id].name + (open ? '' : ' · ' + _t('잠김')));
  }
}
/* 카드의 글. 일곱 사람 것을 한 자리에 겹쳐 두고 하나만 보인다 → 카드 높이가 늘 같아 아래가 출렁이지 않는다 */
function charCard(on) {
  return Object.keys(CHARS)
    .map(id => {
      const C = CHARS[id],
        open = unlocked('char:' + id),
        // 갈래마다 처음과 끝만(좁은 화면은 끝만): 전직 길 전부는 도움말 「직업과 전직」에 있다
        ways = C.branches.map(
          b => `<span class="way"><span>${b.tiers[0].name} → … </span>→ ${b.tiers[b.tiers.length - 1].name}</span>`
        );
      return (
        `<div class="cc${id === on ? ' on' : ''}"><h3>${C.name}<i>${open ? C.trait : _t('잠김')}</i></h3>` +
        `<p>${open ? C.desc : charLock(id)}</p>${open ? `<div class="path">${ways.join('')}</div>` : ''}</div>`
      );
    })
    .join('');
}
function drawCard() {
  const v = titleView || selChar,
    box = $('#charCard');
  if (!v) return false;
  const open = unlocked('char:' + v),
    html = `<span class="seal">${CHARS[v].seal}</span><img src="${big(charSpr(CHARS[v].look).n, 6)}" alt=""><div class="ccs">${charCard(v)}</div>`;
  box.className = 'charcard' + (open ? '' : ' locked');
  if (box.drawn !== html) box.innerHTML = box.drawn = html;
  return open;
}
/* 시작 화면을 한 장에 담는다: 넘칠 때만 한 단계씩 줄인다. f1 난이도 설명을 뺌 → f2 소개 글도 뺌 → f3 간격과 단추를 촘촘히(shell.html의 v23.9 묶음).
   화면 높이로 어림하지 않고 실제로 잰다: 안전 여백 · 글꼴 · 언어 · 알림에 따라 필요한 높이가 저마다 다르다. 펴 둔 코드 칸은 세지 않는다.
   끝나면 배경의 달이 비켜설 자리(titleTop · titleRight · titleEdge)도 적어 둔다 */
function fitTitle() {
  const T = $('#title'),
    o = $('#overlay'),
    pane = $('#codePane');
  if (T.hidden || o.hidden) return;
  for (let k = 0; k <= 3; k++) {
    for (let i = 1; i <= 3; i++) T.classList.toggle('f' + i, i <= k);
    if (o.scrollHeight - (pane.hidden ? 0 : pane.offsetHeight) <= o.clientHeight) break;
  }
  titleTop = $('#setBtn').getBoundingClientRect().bottom + (o.scrollTop || 0);
  titleEdge = T.getBoundingClientRect().right;
  if (document.createRange) {
    const q = document.createRange(),
      end = el => {
        q.selectNodeContents(el);
        return q.getBoundingClientRect().right;
      };
    titleRight = Math.max(end($('#title h1')), end($('#title .eyebrow'))); // 간체 화면은 부제가 제목보다 길다
  }
}
/* 주막의 바꾸는 창(v23.15)도 넘칠 때만 줄인다: f1 꼬리표 줄을 빼고 촘촘히 → f2 「그만두기」의 설명도 뺌 → f3 글을 한 단계 작게 */
function fitTrade() {
  const T = $('#pick'),
    o = $('#overlay');
  if (T.hidden || o.hidden || !T.classList.contains('trade')) return;
  for (let k = 0; k <= 3; k++) {
    for (let i = 1; i <= 3; i++) T.classList.toggle('f' + i, i <= k);
    if (o.scrollHeight <= o.clientHeight) break;
  }
}
const refit = () => (fitTitle(), fitTrade());
addEventListener('resize', refit);
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', refit); // 글꼴이 늦게 오면 글 높이가 바뀐다

/* 그림 단추의 도트(16×16). r(x, y, 가로, 세로, 색) */
// prettier-ignore
const MENU_ART = {
  /* 본부: 초롱을 건 솟을대문 */
  hub(r) {
    for (const q of [[0, 4, 16, 2, '#3f4454'], [1, 2, 14, 2, '#565c70'], [3, 1, 10, 1, '#6d748a'], [0, 3, 1, 1, '#6d748a'], [15, 3, 1, 1, '#6d748a'], [0, 6, 16, 1, '#22252f']]) r(...q);
    for (let i = 1; i < 15; i += 2) { r(i, 5, 1, 1, '#2b2f3c'); r(i, 3, 1, 1, '#474d60'); }
    for (const q of [[2, 7, 12, 8, '#5a2a1e'], [2, 7, 2, 8, '#8a3c2a'], [12, 7, 2, 8, '#8a3c2a'], [4, 7, 8, 1, '#2f6b5a'], [4, 8, 4, 7, '#7a4a2a'], [8, 8, 4, 7, '#6a3e22'], [8, 8, 1, 7, '#2a1812'], [7, 11, 1, 1, '#e0b048'], [9, 11, 1, 1, '#e0b048'], [5, 9, 2, 1, '#94603a'], [5, 13, 2, 1, '#94603a'], [10, 9, 1, 1, '#84522e'], [10, 13, 1, 1, '#84522e'], [1, 15, 14, 1, '#8a8494'], [13, 8, 1, 1, '#c9a24a'], [12, 9, 3, 2, '#d8482e'], [12, 11, 3, 2, '#3a66a8'], [13, 10, 1, 2, '#ffe09a']]) r(...q);
  },
  /* 진혼록: 실로 꿰맨 옛 책 */
  book(r) {
    for (const q of [[3, 2, 11, 13, '#14202e'], [3, 1, 10, 13, '#2f5274'], [3, 1, 10, 1, '#4a7498'], [3, 1, 1, 13, '#1f3a54'], [13, 2, 1, 12, '#e8dcc0'], [4, 14, 10, 1, '#d6c6a2'], [8, 3, 3, 8, '#efe6d2'], [9, 4, 1, 1, '#2a1c18'], [9, 6, 1, 1, '#2a1c18'], [9, 8, 1, 1, '#2a1c18'], [8, 4, 1, 1, '#9a3a2c'], [10, 9, 1, 1, '#c8402c']]) r(...q);
    for (const y of [3, 6, 9, 12]) r(3, y, 3, 1, '#e8dcc0');
    r(5, 3, 1, 10, '#c9bfa2');
  },
  /* 도움말 「저장과 홈 화면 앱」: 기와집 */
  home(r) {
    for (const q of [[5, 2, 6, 1, '#6d748a'], [4, 3, 8, 1, '#565c70'], [3, 4, 10, 1, '#4a5064'], [2, 5, 12, 1, '#3f4454'], [0, 6, 16, 1, '#565c70'], [0, 5, 1, 1, '#6d748a'], [15, 5, 1, 1, '#6d748a'], [1, 7, 14, 1, '#22252f'],
      [2, 8, 12, 6, '#efe6d2'], [2, 8, 1, 6, '#7a4a28'], [13, 8, 1, 6, '#7a4a28'], [2, 8, 12, 1, '#7a4a28'], [6, 8, 1, 6, '#7a4a28'], [7, 9, 3, 5, '#5a341c'], [8, 9, 1, 5, '#8a5a34'], [10, 8, 1, 6, '#7a4a28'],
      [3, 10, 3, 3, '#ffd98a'], [4, 10, 1, 3, '#a8743a'], [3, 11, 3, 1, '#a8743a'], [11, 10, 2, 3, '#ffd98a'], [11, 11, 2, 1, '#a8743a'], [1, 14, 14, 1, '#8a8494'], [0, 15, 16, 1, '#5a5464']]) r(...q);
    for (let i = 3; i < 13; i += 2) r(i, 5, 1, 1, '#2b2f3c');
  },
  /* 기록관: 책가도의 서가 */
  arch(r) {
    for (const q of [[1, 1, 14, 14, '#5a2f1c'], [2, 2, 12, 12, '#1c1210'], [1, 1, 14, 1, '#8a5230'], [1, 7, 14, 1, '#8a5230'], [9, 2, 1, 5, '#7a4628'], [6, 8, 1, 6, '#7a4628'], [1, 14, 14, 1, '#7a4628'],
      [2, 5, 6, 2, '#2f5274'], [3, 3, 5, 2, '#9c3a30'], [2, 6, 6, 1, '#efe6d2'], [3, 4, 1, 1, '#efe6d2'], [11, 3, 2, 1, '#6fa6a0'], [10, 4, 4, 3, '#4f8a84'], [11, 2, 2, 1, '#c8402c'], [11, 5, 1, 1, '#9ad0c8'],
      [2, 9, 1, 5, '#e8dcc0'], [3, 10, 1, 4, '#d6c6a2'], [4, 9, 1, 5, '#e8dcc0'], [2, 11, 3, 1, '#c8402c'], [7, 12, 7, 2, '#3f7a5a'], [8, 10, 6, 2, '#c9a24a'], [7, 13, 7, 1, '#efe6d2'], [9, 8, 3, 2, '#8a5a8a'], [12, 11, 1, 1, '#8a6a24']]) r(...q);
  },
  /* 수련 도장: 화살이 꽂힌 과녁 */
  dojo(r) {
    for (const q of [[2, 14, 3, 2, '#5a341c'], [11, 14, 3, 2, '#5a341c'], [1, 2, 14, 12, '#7a4a28'], [2, 3, 12, 10, '#efe6d2'], [2, 3, 12, 1, '#fff6e0'], [5, 5, 6, 6, '#23201f'], [6, 4, 4, 8, '#23201f'], [6, 6, 4, 4, '#c8402c'], [7, 5, 2, 6, '#c8402c'], [7, 7, 2, 2, '#ffd98a'], [12, 1, 1, 1, '#efe6d2'], [11, 2, 1, 1, '#c8c0b0'], [10, 3, 1, 1, '#8a5a2b'], [9, 4, 1, 1, '#8a5a2b'], [8, 5, 1, 1, '#8a5a2b'], [8, 6, 1, 1, '#b8b0a0'], [1, 1, 2, 2, '#5a341c'], [13, 1, 2, 2, '#5a341c']]) r(...q);
  }
};
const menuPics = {};
const menuArt = k => menuPics[k] || (menuPics[k] = ntPix(16, 16, MENU_ART[k]).toDataURL());
function titleMenu() {
  for (const [id, k, n] of [
    ['#hubBtn', 'hub', _t('본부')],
    ['#codexBtn', 'book', _t('진혼록')],
    ['#archBtn', 'arch', _t('기록관')],
    ['#shopBtn', 'dojo', _t('수련 도장')]
  ])
    $(id).innerHTML = `<img src="${menuArt(k)}" alt=""><span>${n}</span>`;
}

/* ── 설정 ── 설정을 더할 때는 shell.html의 맞는 묶음에 .srow 한 줄로. 켬/끔은 체크 칸, 고르기는 <select>로 두면 아래가 모습을 입힌다 */
const SET_TABS = ['base', 'view', 'save', 'app'];
let setTab = 'base';
function showSetTab(k) {
  setTab = k;
  for (const id of SET_TABS) {
    $('#pane-' + id).hidden = id !== k;
    $('#tab-' + id).setAttribute('aria-selected', String(id === k));
  }
  if (modal === 'settings') $('#overlay').scrollTop = 0;
}
for (const id of SET_TABS) $('#tab-' + id).onclick = () => showSetTab(id);
function setTabNames() {
  $('#tab-base').textContent = _t('기본|탭');
  $('#tab-view').textContent = _t('화면|탭');
  $('#tab-save').textContent = _t('저장|탭');
  $('#tab-app').textContent = _t('앱|탭');
}
/* 크기 막대: 옆의 숫자와 막대의 붉은 자리. 브라우저가 그리는 막대는 기기마다 달라 한지 위에서 빈 자리가 안 보이기도 해서 직접 그린다 */
function barMark(id, v) {
  $(id + 'N').textContent = v;
  $(id).style.setProperty('--v', v);
}
/* 나란한 단추를 누름 = <select>에서 그 값을 고름. 아니라고 하면(「진하게」) <select>가 되돌린 값을 다시 읽는다 */
function segPick(sel, v) {
  if (sel.value === v) return;
  sel.value = v;
  sel.onchange({target: sel});
  segMark(sel);
}
function segMark(sel) {
  const s = sel._seg;
  if (!s) return;
  if (s.dataset.sw) s.setAttribute('aria-checked', String(sel.value === 'on'));
  else for (const b of s.children) b.setAttribute('aria-pressed', String(b.value === sel.value));
}
/* 켬·끔 둘뿐이면 스위치 하나, 아니면 나란한 단추. 글은 <option>에서 읽으므로 언어를 바꾸면 다시 그린다 */
function segDraw(sel) {
  const name = sel.closest('.srow').querySelector('.nm').firstChild.textContent.trim(),
    O = [...sel.options],
    sw = O.length === 2 && O.every(o => o.value === 'on' || o.value === 'off');
  if (sel._seg) sel._seg.remove();
  const s = (sel._seg = document.createElement(sw ? 'button' : 'div'));
  s.className = sw ? 'sw' : 'seg';
  s.setAttribute('aria-label', name);
  if (sw) {
    s.type = 'button';
    s.dataset.sw = '1';
    s.setAttribute('role', 'switch');
    s.onclick = () => segPick(sel, sel.value === 'on' ? 'off' : 'on');
  } else {
    s.setAttribute('role', 'group');
    for (const o of O) {
      const b = document.createElement('button');
      b.type = 'button';
      b.value = o.value;
      b.textContent = o.textContent;
      if (o.lang) b.lang = o.lang;
      b.onclick = () => segPick(sel, o.value);
      s.appendChild(b);
    }
  }
  sel.hidden = true;
  sel.after(s);
  segMark(sel);
}
function segAll() {
  for (const sel of document.querySelectorAll('#settings select')) segDraw(sel);
}
