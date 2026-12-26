/* ======================= v23.3 무료 플레이와 완전판 =======================
   무료는 제1~5막(원정은 다섯 번째까지, 설화는 『전우치전』), 완전판은 제15막 압록강·끝없는 밤까지. 완전판 코드를 넣으면 이 기기에 기억한다.
   코드 원문은 저장소 어디에도 적지 않는다. 여기에는 되돌려 읽을 수 없는 값(FULL_HASH)만 있다. 바꾸려면 node tools/full_code.js <새 코드>.
   게임 파일이 공개라 가벼운 자물쇠다: 코드를 고칠 줄 아는 사람은 풀 수 있다.
   함수 이름은 자매 게임 어둠 퇴마록의 05c_trial.js와 같다(옮기기 쉽게). */
const TRIAL_END = 4, // 제5막
  FULL_KEY = 'joseon-toema-full';
let FULL_HASH = '48d5762b2abb6d',
  FULL_LOADED; // 저장 칸에서 읽은 값(없으면 null, 아직 안 읽었으면 undefined)
/* 대소문자·빈칸·줄표는 가리지 않는다 */
function codeHash(s) {
  const t =
    'JOSEON TOEMA|' +
    String(s == null ? '' : s)
      .normalize('NFKC')
      .toUpperCase()
      .replace(/[^0-9A-Z가-힣]/g, '');
  let a = 0x9e3779b9,
    b = 0x5bd1e995;
  for (let n = 0; n < 4000; n++)
    for (let i = 0; i < t.length; i++) {
      a = Math.imul(a ^ (t.charCodeAt(i) + n), 2654435761);
      b = Math.imul(b ^ (a >>> 13) ^ t.charCodeAt(i), 1597334677);
      a ^= b >>> 11;
    }
  return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 8).toString(16).padStart(6, '0');
}
function fullOn() {
  if (FULL_LOADED === undefined) {
    FULL_LOADED = null;
    try {
      FULL_LOADED = localStorage.getItem(FULL_KEY);
    } catch (e) {}
  }
  return FULL_LOADED === FULL_HASH;
}
function tryCode(s) {
  if (codeHash(s) !== FULL_HASH) return false;
  FULL_LOADED = FULL_HASH;
  try {
    localStorage.setItem(FULL_KEY, FULL_HASH);
  } catch (e) {} // 저장이 막힌 브라우저에서는 창을 닫을 때까지만
  return true;
}
/* 무료로 되돌림(시험이 씀) */
function fullLock() {
  FULL_LOADED = null;
  try {
    localStorage.removeItem(FULL_KEY);
  } catch (e) {}
}
const rushEnd = () => (fullOn() ? ACT1_END : TRIAL_END);
/* 방금 끝난 막·원정이 무료 플레이의 끝인가 */
const trialStop = () => !fullOn() && G.stage >= TRIAL_END && (G.mode === 'normal' || G.mode === 'rush');
/* 6막 뒤의 장소가 하나라도 나오는 설화는 완전판에서만 */
const taleFull = id => !fullOn() && TALES[id].acts.some(a => a.st > TRIAL_END);
/* 무료로는 이룰 수 없는 과업: 결과 화면·본부의 「가까운 과업」에서만 뺀다(퇴마록 목록에는 그대로) */
const FULL_TASK =
  /^(clears|clear_\w+|curseClear|hyungClear|hyungKinds|bestLoop|rushClear|ending|north\w+|boss_(bulgasari|jiha|samdu|saja|geuseunde))$/;
const needFull = t =>
  FULL_TASK.test(t.key) ||
  (/^(maxStage|elite2Kinds)$/.test(t.key) && t.need > TRIAL_END + 1) ||
  (t.key === 'codex' && t.need > 35); // 제1~5막에서 만나는 요괴는 35종
/* 출정 준비의 「출정 방식」 설명 끝에 붙는 한 줄 */
function freeNote(mode) {
  if (fullOn()) return '';
  return (
    (LANG === 'ko' ? ' ' : '') +
    (mode === 'rush'
      ? _t('무료 플레이는 다섯 번째까지입니다.')
      : mode === 'tale'
        ? _t('무료 플레이에서는 『전우치전』을 할 수 있습니다.')
        : _t('무료 플레이는 제5막까지입니다.'))
  );
}
function openTrialEnd(next) {
  const rush = G.mode === 'rush';
  openPick(
    'FREE PLAY CLEAR',
    _t('무료 플레이는 여기까지입니다'),
    rush
      ? _t('다섯 번의 원정을 마쳤습니다. 완전판 코드를 넣으면 지금 이 출정 그대로 여섯 번째 원정으로 이어집니다.')
      : _t('다섯 막을 버텨 냈습니다. 완전판 코드를 넣으면 지금 이 출정 그대로 제6막으로 이어집니다.'),
    [
      {
        ic: '<span class="seal" style="background:#2f6b5a">六</span>',
        badge: _t('완전판'),
        name: rush ? _t('코드를 넣고 여섯 번째 원정으로') : _t('코드를 넣고 제6막으로'),
        desc: _t('가진 무기와 레벨이 그대로 이어집니다.'),
        f: () => openCode(next)
      },
      {
        ic: '<span class="seal" style="background:#7a2018">終</span>',
        badge: _t('무료 플레이'),
        bc: 'door',
        name: _t('여기서 마친다'),
        desc: _t('무료 완주로 기록되고 엽전을 받습니다.'),
        f: () => {
          G.trialEnd = 1;
          show(null);
          endGame(false);
        }
      }
    ]
  );
}
const CODE_BAD = () => _t('코드가 맞지 않습니다. 다시 확인해 주세요.');
/* 출정 도중의 코드 창 */
function openCode(next) {
  $('#codeIn2').value = '';
  $('#codeMsg2').textContent = '';
  $('#codeGo2').onclick = () => {
    if (!tryCode($('#codeIn2').value)) {
      $('#codeMsg2').textContent = CODE_BAD();
      return;
    }
    renderCode();
    show(null);
    next();
  };
  $('#codeBack').onclick = () => openTrialEnd(next);
  show('code');
}
/* 시작 화면의 한 줄(v23.9 접어 두었다가 누르면 코드 칸이 펴진다) */
function renderCode() {
  const f = fullOn();
  $('#codeBox').hidden = f;
  $('#fullBox').hidden = !f;
  $('#codeMsg').textContent = !f && $('#codeMsg').textContent ? CODE_BAD() : ''; // 틀렸다는 알림이 뜬 채 언어를 바꾸면 그 언어로
}
function codeFold(shut) {
  $('#codePane').hidden = shut;
  $('#codeOpen').setAttribute('aria-expanded', String(!shut));
  if (shut) $('#codeMsg').textContent = '';
}
/* 편 칸과 알림이 화면 아래로 숨지 않게 */
function codeSeen() {
  const p = $('#codePane');
  if (p.scrollIntoView) p.scrollIntoView({block: 'nearest'});
}
$('#codeOpen').onclick = () => {
  codeFold(!$('#codePane').hidden);
  if ($('#codePane').hidden) return;
  if ($('#codeIn').focus) $('#codeIn').focus();
  codeSeen();
};
$('#codeGo').onclick = () => {
  const good = tryCode($('#codeIn').value);
  $('#codeMsg').textContent = good ? '' : CODE_BAD();
  if (good) {
    $('#codeIn').value = '';
    codeFold(true);
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  } else codeSeen();
  renderCode();
  fitTitle();
};
for (const [i, b] of [
  ['#codeIn', '#codeGo'],
  ['#codeIn2', '#codeGo2']
])
  $(i).addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      $(b).onclick();
    }
  });
