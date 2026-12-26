/* ======================= v23.9 업데이트 확인 =======================
   홈 화면에 추가한 앱은 한번 열어 두면 새 판이 나와도 예전 화면에 머문다. 빌드가 만드는 version.json(판 번호 한 줄)을 저장본 없이 물어보고,
   더 높은 판이면 시작 화면에 한 줄로 알린다. 누르면 새 파일을 받아 다시 연다. 저장은 그대로다.
   출정 중에는 스스로 묻지 않고, 설정에서 직접 확인해도 받지는 않는다(다시 열면 하던 판이 사라지므로). 어둠 퇴마록 v0.11에서 배움 */
const UPD_KEY = 'joseon-toema-upd', // 「지금 받기」를 누른 새 판 번호. 다시 열린 뒤 한 번 보고 지운다
  UPD_REST = 10 * 60e3, // 다시 묻기까지, 그리고 받았는데 아직 옛 판일 때 다시 알리기까지
  UPD = {
    ver: null, // 나와 있는 더 높은 판
    st: '', // '' · 'busy' 확인 중 · 'last' 최신 판 · 'fail' 닿지 않음 · 'file' 물어볼 서버가 없음 · 'get' 받는 중
    say: null, // 다시 열린 뒤 한 번 하는 말. 다른 창에 가면 지운다
    quiet: 0, // 이 시각까지는 시작 화면에 알리지 않음
    busy: false,
    at: 0 // 마지막으로 물은 시각
  };
function verNewer(a, b) {
  const p = s => (/^v?\d+(\.\d+)*$/.test(s || '') ? String(s).replace('v', '').split('.').map(Number) : null),
    x = p(a),
    y = p(b);
  if (!x || !y) return false;
  for (let i = 0; i < Math.max(x.length, y.length); i++)
    if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
}
const updSite = () => typeof location !== 'undefined' && /^https?:$/.test(location.protocol); // 파일로 직접 열면 물어볼 곳이 없다
/* 시작 화면의 한 줄(#updBar)과 설정 「앱」 탭의 글을 지금 언어로 그린다 */
function updDraw() {
  const run = !!G && !G.over,
    get = UPD.st === 'get',
    news = UPD.ver && _t('새 판이 나왔습니다: {ver}', {ver: UPD.ver}),
    bar = get ? _t('새 판을 받는 중…') : UPD.say ? UPD.say() : Date.now() >= UPD.quiet ? news : '';
  $('#updBar').hidden = !bar;
  $('#updText').textContent = bar || '';
  $('#updBtn').hidden = !get && !!UPD.say;
  $('#updBtn').disabled = get;
  $('#updVer').textContent = GAME_VER;
  $('#updNote').textContent = get
    ? _t('새 판을 받는 중…')
    : UPD.st === 'busy'
      ? _t('확인하는 중…')
      : news
        ? news + (run ? '. ' + _t('출정을 마치고 시작 화면에서 받을 수 있습니다') : '')
        : UPD.st === 'last'
          ? _t('최신 판입니다')
          : UPD.st === 'fail'
            ? _t('인터넷에 닿지 않아 확인하지 못했습니다')
            : UPD.st === 'file'
              ? _t('이 주소에서는 확인할 수 없습니다 (플레이 사이트 주소로 열면 됩니다)')
              : _t('새 판이 나오면 시작 화면에서 알려 줍니다. 저장은 그대로 남습니다');
  $('#updCheckBtn').textContent = news && !run ? _t('지금 받기') : _t('업데이트 확인');
  $('#updCheckBtn').disabled = get || UPD.st === 'busy';
}
/* manual: 설정에서 직접 누름 — 결과를 꼭 알려 준다 */
async function checkUpdate(manual) {
  if (UPD.busy || UPD.st === 'get' || (!manual && modal !== 'title')) return;
  if (!updSite()) {
    if (manual) UPD.st = 'file';
    return updDraw();
  }
  UPD.busy = true;
  UPD.at = Date.now();
  if (manual) {
    UPD.st = 'busy';
    updDraw();
  }
  let st = 'fail';
  try {
    const r = await fetch('version.json?t=' + Date.now(), {cache: 'no-store'});
    if (r.ok) {
      const {ver} = await r.json();
      UPD.ver = verNewer(ver, GAME_VER) ? ver : null;
      st = 'last';
    }
  } catch (e) {} // 인터넷이 없으면 조용히
  UPD.busy = false;
  if (manual) UPD.st = st;
  updDraw();
  fitTitle();
}
/* 브라우저가 붙들고 있는 예전 파일을 밀어내고 다시 연다. 지금 주소와 index.html은 저장본이 따로다 */
async function applyUpdate(reload) {
  try {
    const reg = navigator.serviceWorker && (await navigator.serviceWorker.getRegistration());
    if (reg) reg.update();
  } catch (e) {}
  for (const u of [location.pathname + location.search, './index.html'])
    try {
      await fetch(u, {cache: 'reload'});
    } catch (e) {}
  (reload || (() => location.reload()))();
}
function updGet() {
  UPD.st = 'get';
  updDraw();
  try {
    localStorage.setItem(UPD_KEY, UPD.ver);
  } catch (e) {}
  return applyUpdate();
}
/* 받고 다시 열린 뒤 한 번 */
function updWelcome() {
  let v = null;
  try {
    v = localStorage.getItem(UPD_KEY);
    localStorage.removeItem(UPD_KEY);
  } catch (e) {}
  if (!v) return;
  if (verNewer(v, GAME_VER)) {
    UPD.quiet = Date.now() + UPD_REST;
    UPD.say = () => _t('새 판이 아직 퍼지는 중입니다. 잠시 뒤 다시 열어 주세요');
  } else UPD.say = () => _t('새 판으로 바뀌었습니다: {ver}. 저장은 그대로입니다', {ver: GAME_VER});
  updDraw();
  fitTitle();
}
/* 켜 둔 채 오래 지나 시작 화면에 오면(show가 부름). 처음 한 번은 화면이 다 열린 뒤 load가 묻는다 */
function updSoon() {
  if (UPD.at && Date.now() - UPD.at > UPD_REST) checkUpdate();
}
$('#updBtn').onclick = updGet;
$('#updCheckBtn').onclick = () => (UPD.ver && !(G && !G.over) ? updGet() : checkUpdate(true));
addEventListener('load', () => {
  updWelcome();
  checkUpdate();
});
addEventListener('pageshow', e => e.persisted && checkUpdate()); // 뒤로 가기로 되살아난 화면
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) checkUpdate(); // 홈 화면 앱을 다시 꺼냈을 때
});
