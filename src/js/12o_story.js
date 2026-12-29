/* ======================= v23.13 막 앞뒤의 이야기 =======================
   설계: docs/superpowers/specs/2026-12-27-act-stories-design.md
   막마다 떠나기 전과 평정한 뒤에 옛 책 『진혼록』의 책장 한 장이 뜬다. 그림과 글뿐이고, 싸움의 규칙과 게임 난수는 건드리지 않는다. */

/* ── 막 앞뒤의 글 ── s = 길을 나서며, e = 평정 뒤. 제10막과 제15막의 뒤는 결말(ENDING.common · ENDING.north)이 맡는다. 설계서 §6 */
const ACT_STORY = {
  '1s': '해가 지자 저잣거리의 등이 하나씩 꺼졌다. 사흘째 장이 서지 않았고, 포도청은 문을 걸어 잠갔다. 주막 문간에 누가 책 한 권을 두고 갔다. 겉에는 『진혼록』이라 적혔는데, 속은 모두 빈 종이였다.',
  '1e': '대장 도깨비가 쓰러지자 빈 종이에 먹이 배어 나와 이름 하나가 적혔다. 그런데 도깨비의 그림자는 사라지지 않았다. 저 혼자 일어나 대숲 쪽으로 걸어갔다. 지게 진 아이가 물었다. 「저 그림자는 어디로 가요?」',
  '2s': '그림자를 따라 대숲에 들었다. 바람도 없는데 대나무가 운다. 앞서간 길손들은 모두 아는 목소리를 듣고 길을 벗어났다고 한다. 누군가 내 이름을 부른다.',
  '2e': '구미호는 구슬을 떨어뜨리고 작은 여우로 돌아갔다. 「옛날에는 할미들이 내 이야기를 해 주었지. 이제는 아무도 하지 않아.」 꼬리 아홉의 그림자는 몸을 떠나, 범이 나온다는 고개로 뛰어올랐다.',
  '3s': '고개 아래 주막에 방이 붙었다. 열 사람이 모여야 고개를 넘는다는 것이다. 모인 사람은 나 하나다. 밤인데도 고개 너머 하늘이 붉다. 강철이가 지나간 자리는 가을도 봄 같다고 했다.',
  '3e': '강철이가 떨어진 자리에 석 달 만의 비가 내렸다. 갈라진 땅에서 싹이 돋았다. 바위틈을 빠져나온 그림자는 빗물을 따라 내려갔다. 물은 모두 나루로 모인다.',
  '4s': '나루에 배는 한 척, 사공은 없다. 밤마다 물 밑에서 누가 운다고 했다. 나루 주막집 딸아이가 등불을 들고 나왔다. 「용이 못 된 것이 물 밑에 있어요.」',
  '4e': '이무기가 울었다. 하늘로 오르던 밤, 길이 어두워 보이지 않았다고 했다. 길을 가린 것은 구름이 아니라 그림자였다. 그림자는 물을 건너 벼랑 위 산사의 종루로 올라갔다.',
  '5s': '종이 없는 종루에서 밤마다 종이 운다. 마당에는 그림자가 여럿인데 임자는 하나도 없다. 문설주에 누가 적어 놓았다. 「쳐다볼수록 커지는 것이 있으니 눈을 낮출 것.」',
  '5e': '등불을 들이대자 어둑시니는 손바닥만 해졌다. 빈 불단 뒤로 벽이 뚫려 있었다. 그림자들은 그리로 빠져나가 북쪽으로 가고 있었다. 그들이 지나간 마을마다 병이 돌기 시작했다.',
  '6s': '마을 어귀에 금줄이 걸리고 문마다 붉은 글씨가 붙었다. 어디선가 쇠 씹는 소리가 난다. 솥까지 먹어 치워 약을 달일 그릇이 없다고 한다. 대장장이 하나가 빈 대장간 앞에 앉아 있었다.',
  '6e': '불가사리의 배 속에서 솥과 호미가 쏟아졌다. 집집이 약 달이는 연기가 올랐다. 솥 하나에 낯선 무늬가 새겨져 있었다. 백두산 땅 밑에 나라가 하나 있다는 이야기를, 어릴 적에 들은 것도 같다.',
  '7s': '눈 덮인 골짜기에 바위문이 열려 있다. 잡혀갔다 돌아온 사람은 제 이름을 모른다. 이름도 이야기도 그 안에 두고 왔다고 한다. 문 안에서 더운 바람이 분다.',
  '7e': '아홉 머리가 떨어지자 곳간이 열렸다. 금은보화는 없고 두루마리만 산처럼 쌓여 있었다. 사람들이 잃어버린 옛이야기였다. 그림자들이 그것을 메고 동쪽 바다로 나가고 있었다.',
  '8s': '해가 뜨지 않는 바닷가다. 불개가 해를 물어 갔다고도 하고, 머리 셋 달린 매가 해를 가렸다고도 한다. 그림자에게는 해가 없는 편이 좋을 것이다.',
  '8e': '바다 끝이 잠깐 붉어지자 그림자들이 놀라 땅속으로 숨었다. 그들이 들어간 구멍 앞에 지전이 흩어져 있었다. 산 사람이 다니는 길이 아니었다.',
  '9s': '저승 문이 비뚤어져 있다. 전우치가 문설주를 두드려 보더니 혀를 찼다. 「누가 일부러 틀어 놓은 게지. 문을 지키는 이부터 이상하네.」',
  '9e': '정신을 차린 저승사자가 먹이 번진 명부를 펴 보였다. 「이야기가 끊긴 자는 데려갈 곳이 없다. 그들이 모여 밤이 되었다.」 명부의 마지막 장에는 궁궐이 그려져 있었다.',
  '10s':
    '궁궐 뜰에 달빛 대신 그림자가 고여 있다. 저잣거리의 도깨비, 대숲의 여우, 고개의 강철이. 놓친 그림자가 모두 여기 있었다. 그것들이 하나로 일어선다.',
  '11s':
    '파발이 끊긴 지 이레째다. 역참의 벽에 불에 그을린 새 발자국이 남아 있다. 고개 너머에서 아기 울음소리가 난다. 이런 데에 아기가 있을 리 없다.',
  '11e':
    '상류가 지나간 땅은 쓴 물이 고인 못이 되었다. 쓰러진 뱀의 아홉 얼굴은 모두 북쪽을 돌아보고 있었다. 무엇인가에 쫓겨 내려온 것이다.',
  '12s':
    '나루의 반은 말라붙고 반은 넘친다. 우는 뱀이 있는 쪽은 가물고, 사람 얼굴을 한 뱀이 있는 쪽은 큰물이 진다. 건널 길은 그 사이 한 줄뿐이다.',
  '12e':
    '사공이 말했다. 「강을 건너오는 짐승마다 등에 서리가 앉아 있었소. 서리 내릴 철도 아닌데.」 뱃전에 얼음 조각이 와서 부딪쳤다.',
  '13s': '개성 거리에 밤낮으로 풍악이 울린다. 사람들은 쓰러질 때까지 춤을 춘다. 춤판 한가운데에 얼굴 없는 것이 있었다.',
  '13e':
    '제강은 신이라 벨 수 없었다. 노래가 멎자 날개를 접고 잠들었다. 잠들기 전에 한마디 했다. 「시끄러워서 깼다.」 북쪽에서 북소리와 총소리가 그치지 않았다.',
  '14s':
    '평양성의 문은 안에서 잠겨 있다. 옳은 말을 하는 사람부터 사라진다고 한다. 궁기는 곧은 이를 먹고, 굽은 이에게는 선물을 준다.',
  '14e':
    '성문이 열리자 사람들이 못 한 말을 쏟아 냈다. 가장 많은 말은 춥다는 말이었다. 압록강이 얼었고, 강 위의 큰 눈이 감기면 밤이 되고 뜨이면 낮이 된다고 했다.',
  '15s':
    '강은 물결째 얼어붙었다. 산만 한 뱀이 강을 막고 누워, 눈을 부릅뜬 채 밤을 허락하지 않는다. 잠들지 못한 것은 사람만이 아니었다.'
};
/* 한 쪽을 책장 창에 넘길 꼴로. again = 「이야기」 탭에서 다시 읽을 때 */
const storyAct = id => parseInt(id, 10) - 1; // 막의 차례(0부터)
function storyPage(id, again) {
  const s = STAGES[storyAct(id)],
    e = id.endsWith('e');
  return {
    lab: [s.sub, s.name],
    title: e ? _t('평정 뒤') : _t('길을 나서며'),
    t: ACT_STORY[id],
    pic: id,
    go: again ? _t('책을 덮는다') : e ? _t('책장을 넘긴다') : _t('길을 나선다')
  };
}

/* ── 언제 뜨나 ──
   본편 첫 바퀴에서만. 설정 「막 이야기」가 on이면 늘, once면 아직 읽지 않은 쪽만. 그 밖의 값(옛 시험의 false까지)은 끔.
   읽은 쪽은 meta.story에 남아 진혼록의 「이야기」에 쌓인다. 10e · 15e는 결말을 본 것과 같다 */
function storyNorm() {
  const S = plainObj(meta.story);
  meta.story = {};
  for (const id in ACT_STORY) if (S[id]) meta.story[id] = 1;
  if (meta.ending.seen) meta.story['10e'] = 1;
  if (meta.north.ending) meta.story['15e'] = 1;
}
storyNorm();
function storyDue(id) {
  if (!G || G.mode !== 'normal' || G.loop || G.lab || LAB || !ACT_STORY[id]) return false;
  return meta.set.story === 'on' || (meta.set.story === 'once' && !meta.story[id]);
}
function storyRead(id) {
  if (meta.story[id]) return;
  meta.story[id] = 1;
  saveMeta();
}
/* 뜰 때면 책장을 펴고 닫힌 뒤에 다음 일을, 아니면 곧바로 다음 일을 한다 */
function storyGo(id, done) {
  if (!storyDue(id)) return void done();
  storyRead(id);
  openBook([storyPage(id)], done);
}

/* ── 삽화 ── */
/* 그림 속에 설 퇴마사의 차림: 출정 중이면 지금 차림, 아니면 고른 퇴마사의 처음 차림(설화에서 얻은 옷 빛깔까지) */
function storyLook() {
  if (G && G.P) return playerLook();
  const cid = typeof selChar === 'string' && CHARS[selChar] ? selChar : 'seonbi',
    sk = taleSkin(cid);
  return sk ? skinLook(CHARS[cid].look, sk.A) : CHARS[cid].look;
}
/* 이번 출정에 함께 가는 견습('boy' · 'girl' · 없으면 null) */
const storyKid = () => (G && G.ap ? G.ap.kid : null);
const storyDraw = id => {
  const g = new StoryPx();
  STORY_PIC[id](g);
  return g;
};
/* 종이로 굳힌 삽화. 한 번 그리면 기억하고, 차림이나 견습이나 「그림 다듬기」가 바뀌면 새로 그린다. 없는 쪽은 null */
const storySeen = {look: null, kid: null, ref: null, m: new Map()};
function storyPic(id) {
  if (!STORY_PIC[id]) return null;
  const look = storyLook(),
    kid = storyKid(),
    ref = meta.set.refine;
  if (storySeen.look !== look || storySeen.kid !== kid || storySeen.ref !== ref) {
    Object.assign(storySeen, {look, kid, ref});
    storySeen.m.clear();
  }
  let c = storySeen.m.get(id);
  if (!c) storySeen.m.set(id, (c = storyDraw(id).leaf(id.charCodeAt(0))));
  return c;
}

/* ── 옛 책의 책장 ──
   openBook(쪽들, 다 읽은 뒤 할 일). 쪽 = {lab: [막, 이름] 또는 eye: '전갈 1/3', title 머리글, t 글, pic 삽화, foot 붉은 덧글, go 단추 글}.
   세운 화면은 한 쪽(그림 위, 글 아래), 가로가 더 긴 화면은 펼친 두 쪽. 짜임은 shell.html의 #story CSS가 맡는다. */
const BOOK_ARM = 600; // 싸우던 손가락이 읽기도 전에 넘기지 않게
let bookPages = null,
  bookI = 0,
  bookDone = null,
  bookArt = null; // 지금 그려져 있는 삽화. 다음 쪽도 같은 삽화면(결말 · 전갈 · 견습) 그대로 두어 깜빡이지 않게
/* 한지의 결. 처음 열 때 한 번 만든다 */
function bookPaper() {
  if (bookPaper.on) return;
  bookPaper.on = true;
  const c = keepCanvas(),
    g = c.getContext('2d');
  c.width = c.height = 160;
  g.lineWidth = 0.6;
  for (let i = 0; i < 900; i++) {
    const x = hash(i, 1) * 160,
      y = hash(1, i) * 160,
      l = 2 + hash(i, 2) * 9,
      a = hash(i, 3) * TAU;
    g.strokeStyle = hash(i, 4) > 0.5 ? 'rgba(255,250,232,.5)' : 'rgba(150,120,80,.13)';
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    g.stroke();
  }
  document.documentElement.style.setProperty('--hj', 'url(' + c.toDataURL() + ')');
}
/* 종이 넘기는 소리: 거른 잡음 한 줄기 */
function bookSnd() {
  if (!AC || muted || !meta.set.vol) return;
  try {
    const t = AC.currentTime,
      n = Math.floor(AC.sampleRate * 0.2),
      b = AC.createBuffer(1, n, AC.sampleRate),
      d = b.getChannelData(0),
      s = AC.createBufferSource(),
      f = AC.createBiquadFilter(),
      g = AC.createGain();
    for (let i = 0; i < n; i++) {
      const u = i / n;
      d[i] = (vrand() * 2 - 1) * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.6)), 2) * (0.6 + 0.4 * Math.sin(u * 60));
    }
    s.buffer = b;
    f.type = 'bandpass';
    f.Q.value = 0.8;
    f.frequency.setValueAtTime(1500, t);
    f.frequency.exponentialRampToValueAtTime(4200, t + 0.18);
    g.gain.value = (0.16 * meta.set.vol) / 70;
    s.connect(f).connect(g).connect(AC.destination);
    s.start(t);
  } catch (e) {}
}
/* 그림은 글이 뜬 다음에 배어 나온다. 그리는 데 0.1초쯤 걸리는 기기에서도 창이 먼저 열린다 */
function bookPaint() {
  const c = $('#storyArt'),
    pg = modal === 'story' && bookPages && bookPages[bookI];
  if (!pg) return;
  try {
    const im = storyPic(pg.pic);
    if (!im) return;
    keepCtx(c).drawImage(im, 0, 0);
    keepPic(c);
    c.classList.add('ink');
    bookArt = pg.pic;
  } catch (e) {
    diagNote('이야기 그림', pg.pic + ' ' + e.message); // 그림이 안 되어도 글은 읽고 넘어갈 수 있다
  }
}
function renderBook() {
  const pg = bookPages[bookI],
    last = bookI === bookPages.length - 1,
    eye = /^(.*?)\s*(\d+\/\d+)?$/.exec(pg.eye || ''),
    [a, b] = pg.lab || [eye[1], ''],
    c = $('#storyArt');
  $('#storyLab').innerHTML = '<b>' + a.replace(/\d+/, '<i>$&</i>') + '</b>' + b;
  $('#storyHead').textContent = pg.title || '';
  $('#storyText').textContent = pg.t || '';
  $('#storyFoot').textContent = pg.foot || '';
  $('#storyNo').textContent = eye[2] || '';
  $('#storyNext').textContent = pg.go || (last ? _t('책을 덮는다') : _t('책장을 넘긴다'));
  c.setAttribute('aria-label', pg.title || '');
  $('#storyBody').scrollTop = 0;
  if (bookArt === pg.pic) return;
  keepCtx(c).clearRect(0, 0, STW, STH);
  keepPic(c);
  c.classList.remove('ink');
  setTimeout(bookPaint, 40);
}
function openBook(pages, done) {
  if (!pages.length) return void (done && done());
  bookPages = pages;
  bookI = 0;
  bookDone = done || null;
  bookArt = null;
  bookPaper();
  achHold();
  show('story');
  renderBook();
  bookSnd();
}
function bookNext() {
  if (modal !== 'story' || !bookPages || !armed()) return;
  bookSnd();
  if (bookI < bookPages.length - 1) {
    bookI++;
    renderBook();
    armUntil = performance.now() + 250;
    return;
  }
  const cb = bookDone;
  bookPages = bookDone = null;
  show(null);
  achFree();
  if (cb) cb();
}

/* ── 진혼록의 「이야기」 탭 ──
   막마다 책장 두 쪽. 읽은 쪽은 눌러 다시 읽고, 읽지 않은 쪽은 빈 종이다. 다시 읽는 것은 판에도 기록에도 닿지 않는다 */
const STORY_IDS = STAGES.map((s, i) => [i + 1 + 's', i + 1 + 'e']);
const STORY_END = {'10e': 'end', '15e': 'north'}; // 결말이 뒤를 맡는 두 막과 그 삽화
const storyCap = id =>
  id === '10e' ? _t('결말') : id === '15e' ? _t('2부 결말') : id.endsWith('e') ? _t('평정 뒤') : _t('길을 나서며');
const storySum = () => {
  const n = STORY_IDS.flat().filter(id => meta.story[id]).length,
    m = STORY_IDS.length * 2;
  return n
    ? _t('막 이야기 {n} / {m} · 책장을 누르면 다시 읽습니다', {n, m})
    : meta.set.story === 'off'
      ? _t('막 이야기 {n} / {m} · 설정에서 「막 이야기」를 켜면 채워집니다', {n, m})
      : _t('막 이야기 {n} / {m} · 막을 넘을 때마다 빈 종이가 채워집니다', {n, m});
};
function storyTabHTML() {
  bookPaper();
  const leaf = id =>
    meta.story[id]
      ? `<button class="lf" data-story="${id}"><canvas width="${STW}" height="${STH}" data-pic="${STORY_END[id] || id}" aria-hidden="true"></canvas><span>${storyCap(id)}</span></button>`
      : `<div class="lf"><i>${_t('빈 종이')}</i><span>${storyCap(id)}</span></div>`;
  return `<div class="stl">${STAGES.map(
    (s, i) =>
      `<div class="rw"><b>${s.sub.replace(/\d+/, '<i>$&</i>')} ${s.name}</b>${STORY_IDS[i].map(leaf).join('')}</div>`
  ).join('')}</div>`;
}
/* 탭의 삽화는 보이는 것부터 한 장면에 한 장씩. 탭을 떠나면 멈춘다 */
let storyDrawing = 0; // 그리는 차례의 번호. 탭을 다시 열면 앞의 것은 멈춘다
function storyTabDraw() {
  const run = ++storyDrawing,
    next = () => {
      if (run !== storyDrawing || modal !== 'codex' || codexTab !== 'story') return;
      const L = [...$('#codexBody').querySelectorAll('canvas[data-pic]')],
        c =
          L.find(e => {
            const r = e.getBoundingClientRect();
            return r.bottom > 0 && r.top < innerHeight;
          }) || L[0];
      if (!c) return;
      const id = c.dataset.pic;
      c.removeAttribute('data-pic');
      try {
        keepCtx(c).drawImage(storyPic(id), 0, 0);
        keepPic(c);
      } catch (e) {
        diagNote('이야기 그림', id + ' ' + e.message);
      }
      requestAnimationFrame(next);
    };
  next();
}
/* 책장을 눌러 다시 읽는다. 덮으면 보던 자리로 */
function storyOpen(id) {
  if (!meta.story[id]) return;
  const o = $('#overlay'),
    y = o.scrollTop;
  openBook(id === '10e' ? endingBook() : id === '15e' ? ENDING.north : [storyPage(id, true)], () => {
    show('codex');
    o.scrollTop = y;
    storyTabDraw();
  });
}
