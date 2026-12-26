/* ======================= v23.9 업데이트 확인 =======================
   홈 화면에 추가한 앱은 한번 열어 두면 새 판이 나와도 예전 화면에 머문다. 빌드가 만드는 version.json(판 번호 한 줄)을 저장본 없이 물어보고,
   더 높은 판이면 시작 화면에 한 줄로 알린다. 누르면 새 파일을 받아 다시 연다. 저장은 그대로다.
   출정 중에는 스스로 묻지 않고, 설정에서 직접 확인해도 받지는 않는다(다시 열면 하던 판이 사라지므로). 어둠 퇴마록 v0.11에서 배움 */
const UPD_KEY = 'joseon-toema-upd', // 「지금 받기」를 누른 새 판 번호. 다시 열린 뒤 한 번 보고 지운다
  UPD_REST = 10 * 60e3, // 다시 묻기까지, 그리고 받았는데 아직 옛 판일 때 다시 알리기까지
  UPD = {
    ver: null, // 나와 있는 더 높은 판
    st: '', // '' · 'busy' 확인 중 · 'last' 최신 판 · 'fail' 닿지 않음 · 'file' 물어볼 서버가 없음 · 'get' 받는 중 · 'lost' 받지 못함
    say: null, // 다시 열린 뒤 한 번 하는 말. 다른 창에 가면 지운다
    quiet: 0, // 이 시각까지는 시작 화면에 알리지 않음
    busy: false,
    ask: false, // 직접 눌러 답을 기다리는 중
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
/* 대답이 없는 인터넷에서 끝없이 기다리지 않게 */
const updLimit = ms => {
  const c = new AbortController();
  setTimeout(() => c.abort(), ms);
  return c.signal;
};
const updSite = () => typeof location !== 'undefined' && /^https?:$/.test(location.protocol); // 파일로 직접 열면 물어볼 곳이 없다
/* 시작 화면의 한 줄(#updBar)과 설정 「앱」 탭의 글을 지금 언어로 그린다 */
function updDraw() {
  const run = !!G && !G.over,
    get = UPD.st === 'get',
    lost = UPD.st === 'lost' && _t('인터넷에 닿지 않아 받지 못했습니다'),
    news = UPD.ver && _t('새 판이 나왔습니다: {ver}', {ver: UPD.ver}),
    due = lost || (Date.now() >= UPD.quiet && news), // 권할 것이 있으면 다시 열린 뒤의 말보다 먼저: 켜 둔 채 머무는 앱이 그 말에 갇히지 않게
    bar = get ? _t('새 판을 받는 중…') : due || (UPD.say ? UPD.say() : '');
  $('#updBar').hidden = !bar;
  $('#updText').textContent = bar;
  $('#updBtn').hidden = !get && !due;
  $('#updBtn').disabled = get;
  $('#updVer').textContent = GAME_VER;
  $('#updNote').textContent = get
    ? _t('새 판을 받는 중…')
    : UPD.st === 'busy'
      ? _t('확인하는 중…')
      : lost
        ? lost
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
  if (UPD.st === 'get' || (!manual && modal !== 'title')) return;
  if (!updSite()) {
    if (manual) UPD.st = 'file';
    return updDraw();
  }
  if (manual) {
    UPD.ask = true;
    UPD.st = 'busy';
    updDraw();
  }
  if (UPD.busy) return; // 스스로 묻던 답이 오면 그것으로 대답한다
  UPD.busy = true;
  UPD.at = Date.now();
  let st = 'fail';
  try {
    const r = await fetch('version.json?t=' + Date.now(), {cache: 'no-store', signal: updLimit(10e3)});
    if (r.ok) {
      const {ver} = await r.json();
      UPD.ver = verNewer(ver, GAME_VER) ? ver : null;
      st = 'last';
    }
  } catch (e) {} // 인터넷이 없으면 조용히
  UPD.busy = false;
  if (UPD.ask) UPD.st = st;
  else if (UPD.st === 'lost' && st === 'last') UPD.st = ''; // 인터넷이 돌아옴
  UPD.ask = false;
  updDraw();
  fitTitle();
}
/* 브라우저가 붙들고 있는 예전 파일을 밀어내고 다시 연다. 지금 주소와 index.html은 저장본이 따로다.
   열지 않을 때가 둘: 받는 사이 출정했으면(하던 판이 사라진다), 하나도 못 받았으면(인터넷이 없는 채 다시 열면 게임 대신 빈 화면이 될 수 있다) */
async function applyUpdate(reload) {
  const signal = updLimit(60e3),
    take = async (u, cache) => {
      try {
        return (await fetch(u, {cache, signal})).ok;
      } catch (e) {
        return false;
      }
    };
  let got = await take('version.json?t=' + Date.now(), 'no-store'); // 오프라인 일꾼은 인터넷이 없으면 저장본으로 답한다 → 일꾼을 거치지 않는 이것으로 먼저 본다
  if (got) {
    try {
      const reg = navigator.serviceWorker && (await navigator.serviceWorker.getRegistration());
      if (reg) reg.update().catch(() => {});
    } catch (e) {}
    const a = await take(location.pathname + location.search, 'reload'),
      b = await take('./index.html', 'reload');
    got = a || b;
  }
  if (got && !G) return (reload || (() => location.reload()))();
  UPD.st = got ? '' : 'lost';
  try {
    localStorage.removeItem(UPD_KEY);
  } catch (e) {}
  updDraw();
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
