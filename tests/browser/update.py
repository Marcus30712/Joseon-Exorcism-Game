"""업데이트 확인을 진짜 브라우저와 작은 서버로 본다(v23.9). python3 tests/browser/update.py [그림 폴더]
깃허브 페이지처럼 「10분 동안 저장본을 써도 된다」고 답하는 서버라, 새 판이라고 알리고도 브라우저가 붙든 옛 파일이 다시 열리는 일을 잡는다."""
import sys, pathlib, shutil, tempfile, threading, time, json, functools, http.server
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parents[2]
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/update'); out.mkdir(parents=True, exist_ok=True)
site = pathlib.Path(tempfile.mkdtemp()); g = site / 'game'; g.mkdir()
for f in ('index.html', 'sw.js', 'manifest.webmanifest', 'version.json'): shutil.copy(root / f, g / f)
shutil.copytree(root / 'docs' / 'app', g / 'docs' / 'app')
slow = [0]  # 게임 파일을 몇 초씩 늦게 줄까
class Q(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if slow[0] and (self.path.split('?')[0].endswith(('/', '/index.html'))): time.sleep(slow[0])
        super().do_GET()
    def end_headers(self): self.send_header('Cache-Control', 'max-age=600'); super().end_headers()
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(site)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{srv.server_address[1]}/game/?v=1'
html = (root / 'index.html').read_text(encoding='utf8'); fails, errs = [], []
def ok(c, m):
    if not c: fails.append(m)
def put(ver, page=True):
    (g / 'version.json').write_text(json.dumps({'ver': ver}))
    if page: (g / 'index.html').write_text(html.replace(f"const GAME_VER = '{cur}'", f"const GAME_VER = '{ver}'"), encoding='utf8')
with sync_playwright() as p:
    b = p.chromium.launch(); cx = b.new_context(locale='ko-KR', viewport={'width': 390, 'height': 664}, device_scale_factor=2, is_mobile=True, has_touch=True)
    cx.route('**/fonts.g*/**', lambda r: r.abort()); pg = cx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url); pg.wait_for_function('()=>navigator.serviceWorker.controller', timeout=20000); pg.wait_for_timeout(400)
    cur = pg.evaluate('GAME_VER'); bar = lambda: pg.inner_text('#updText') if pg.is_visible('#updBar') else ''
    def back(): pg.evaluate("()=>{document.dispatchEvent(new Event('visibilitychange'))}"); pg.wait_for_timeout(500)   # 앱을 다시 꺼냄
    def app(): pg.tap('#setBtn'); pg.wait_for_timeout(450); pg.tap('#tab-app')   # 「앱」 탭이 「설정」 단추와 같은 자리라, 곧바로 누르면 두 번 누른 것으로 보고 버린다
    def opened(): pg.wait_for_function('()=>typeof modal!=="undefined"&&document.readyState==="complete"'); pg.wait_for_timeout(700)
    ok(bar() == '', '같은 판인데 알림 ' + bar()); back(); ok(bar() == '', '다시 꺼냈더니 알림 ' + bar())
    # 1) 새 판이 올라옴 → 앱을 다시 꺼냄 → 알림 → 받기 → 새 판, 저장은 그대로
    pg.evaluate("()=>{meta.coins=777;saveMeta();}"); put('v99.0'); back()
    ok('v99.0' in bar() and pg.is_visible('#updBtn'), '새 판 알림이 없음 ' + bar()); bx = pg.locator('#updBtn').bounding_box(); ok(bx and bx['height'] >= 30 and pg.locator('#startBtn').bounding_box()['y'] + 40 < 664, f'「지금 받기」 {bx}')
    pg.screenshot(path=str(out / '1-알림.png'))
    with pg.expect_navigation(): pg.tap('#updBtn')
    opened(); ok(pg.evaluate('GAME_VER') == 'v99.0', '받았는데 아직 ' + pg.evaluate('GAME_VER')); ok('저장은 그대로' in bar() and not pg.is_visible('#updBtn'), '바뀐 뒤의 말 ' + bar()); ok(pg.evaluate('meta.coins') == 777, '저장이 바뀜')
    pg.screenshot(path=str(out / '2-바뀐 뒤.png')); pg.tap('#hubBtn'); pg.wait_for_timeout(200); pg.tap('#hubGo'); pg.wait_for_timeout(200); ok(bar() == '', '다른 창에 다녀와도 남음 ' + bar())
    # 2) 설정에서 확인
    note = lambda: pg.inner_text('#updNote')
    app(); ok('v99.0' == pg.inner_text('#updVer') and '알려' in note(), '설정의 글 ' + note()); pg.tap('#updCheckBtn'); pg.wait_for_timeout(500); ok('최신 판' in note(), '최신 판 ' + note()); pg.screenshot(path=str(out / '3-설정.png'))
    # 3) 판 번호만 먼저 퍼짐: 받아도 옛 판이 열린다 → 그렇게 말하고, 되풀이해 권하지 않는다
    put('v99.1', page=False); pg.tap('#updCheckBtn'); pg.wait_for_timeout(500); ok('v99.1' in note() and '받기' in pg.inner_text('#updCheckBtn'), '설정에서 찾은 새 판 ' + note())
    with pg.expect_navigation(): pg.tap('#updCheckBtn')
    opened(); ok(pg.evaluate('GAME_VER') == 'v99.0' and '퍼지는 중' in bar() and not pg.is_visible('#updBtn'), '아직 옛 판일 때 ' + bar()); back(); ok('v99.1' not in bar(), '곧바로 또 권함 ' + bar()); pg.screenshot(path=str(out / '4-퍼지는 중.png'))
    # 홈 화면 앱처럼 그대로 두었다가 십 분 뒤 다시 꺼냄(시계만 옮긴다)
    put('v99.1'); pg.evaluate("()=>{const d=Date.now;Date.now=()=>d()+11*60e3}"); back(); ok('v99.1' in bar() and pg.is_visible('#updBtn'), '십 분 뒤 다시 꺼냈는데 ' + bar())
    with pg.expect_navigation(): pg.tap('#updBtn')
    opened(); ok(pg.evaluate('GAME_VER') == 'v99.1', '다 퍼진 뒤 받았는데 ' + pg.evaluate('GAME_VER'))
    # 3-2) 게임을 열면 묻는다. 받는 사이 출정하면 하던 판을 끊지 않고, 마치고 오면 다시 권한다
    put('v99.2', page=False); pg.reload(); opened(); ok(pg.evaluate('GAME_VER') == 'v99.1' and 'v99.2' in bar() and pg.is_visible('#updBtn'), '게임을 열었는데 새 판을 알리지 않음 ' + bar())
    slow[0] = 1.5; pg.tap('#updBtn'); pg.wait_for_timeout(150); ok('받는 중' in bar(), '받는 중이라는 말 ' + bar()); pg.tap('#startBtn'); pg.wait_for_timeout(500); pg.tap('#goBtn'); pg.wait_for_timeout(6500); slow[0] = 0
    ok(pg.evaluate('!!G'), '받는 사이 출정했는데 판이 사라짐'); pg.evaluate('()=>goHome()'); pg.wait_for_timeout(100); ok('v99.2' in bar() and pg.is_enabled('#updBtn'), '출정을 마치고 왔는데 ' + bar()); pg.evaluate('()=>{UPD.ver=null}')
    # 4) 출정 중에는 묻지 않고, 정지 화면의 설정에서 확인해도 받지 않는다
    put('v99.2'); pg.evaluate("()=>{newGame('seonbi',null,0,'normal','normal',7);G.queue.length=0;show(null);}"); back(); ok(pg.evaluate('UPD.ver') is None, '출정 중에 물어봄')
    pg.evaluate("()=>{openPause();openSettings('pause');showSetTab('app');}"); pg.tap('#updCheckBtn'); pg.wait_for_timeout(500); ok('출정을 마치고' in note() and '받기' not in pg.inner_text('#updCheckBtn'), '출정 중의 설정 ' + note()); pg.screenshot(path=str(out / '5-출정 중.png')); ok(pg.evaluate('!!G'), '판이 사라짐')
    # 5) 인터넷이 끊김: 조용하고, 게임은 저장본으로 열린다. 판 번호는 저장본에 없다
    pg.evaluate('()=>goHome()'); has = pg.evaluate("async()=>{const o=[];for(const k of await caches.keys())for(const r of await (await caches.open(k)).keys())o.push(r.url);return o}"); ok(has and not any('version.json' in u for u in has), f'판 번호가 저장본에 들어감 {[u for u in has if "version" in u][:2]}')
    cx.set_offline(True); pg.evaluate('()=>{UPD.ver=null;renderTitle()}'); back(); ok(bar() == '', '인터넷이 없는데 알림 ' + bar()); app(); pg.tap('#updCheckBtn'); pg.wait_for_timeout(500); ok('확인하지 못했습니다' in note(), '인터넷이 없을 때 ' + note())
    pg.tap('#setBack'); pg.wait_for_timeout(500); pg.evaluate("()=>{UPD.ver='v99.2';renderTitle();window.same=1}"); pg.tap('#updBtn'); pg.wait_for_timeout(900); ok(pg.evaluate('window.same===1') and '받지 못했습니다' in bar() and pg.is_enabled('#updBtn'), '인터넷이 없는데 받기를 누름 ' + bar()); pg.screenshot(path=str(out / '6-받지 못함.png'))
    pg.reload(); opened(); ok(pg.evaluate('GAME_VER') in ('v99.1', 'v99.2') and pg.is_visible('#startBtn'), '인터넷 없이 다시 열기'); b.close()
srv.shutdown(); shutil.rmtree(site, ignore_errors=True)
fails += ['오류 ' + e for e in dict.fromkeys(errs)]
print(('FAIL update | ' + ' | '.join(fails)) if fails else 'PASS update'); sys.exit(bool(fails))
