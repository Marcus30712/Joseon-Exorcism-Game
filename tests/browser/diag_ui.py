"""멈춤 기록 화면 시험 (v17.3, 실제 브라우저)
사용: python3 tests/browser/diag_ui.py [게임.html] [캡처 폴더]
 - 처음엔 「기록 없음」, 복사·지우기 꺼짐
 - 그리기 오류가 이어져도 1건만 기록 → 설정에 「기록 1건」, 글상자에 오류 문구·버전·기기 정보
 - 「복사」를 누르면 클립보드에 같은 글 · 「지우기」로 0건 · 다시 켜도 지운 상태
 - v23.4.1 복사를 막아 둔 브라우저(다른 앱 안에서 연 창 · http 주소)에서도 두 「복사」 단추가 예전 방식으로 복사하고, 그것도 안 되면 글을 골라 두고 알려 줌
 - 휴대폰·PC에서 가로 넘침 0, 페이지 오류 0(일부러 낸 오류 말고)
"""
import sys, pathlib
from playwright.sync_api import sync_playwright
game = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'index.html').resolve()
out = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else '/tmp/diag_ui'); out.mkdir(parents=True, exist_ok=True)
fails = []
def ok(c, m):
    if not c: fails.append(m)
with sync_playwright() as p:
    br = p.chromium.launch()
    for mob in (True, False):
        tag = 'phone' if mob else 'pc'
        ctx = br.new_context(viewport={'width': 390, 'height': 844} if mob else {'width': 1280, 'height': 800}, is_mobile=mob, has_touch=mob)
        ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
        ctx.route('**/fonts.g*/**', lambda r: r.abort()); pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('file://' + str(game)); pg.wait_for_timeout(500)
        pg.evaluate("()=>{openSettings('title');}"); pg.wait_for_timeout(200); pg.click('#tab-app')
        st = pg.evaluate("()=>({n:$('#diagN').textContent,cp:$('#diagCopy').disabled,cl:$('#diagClear').disabled,tx:$('#diagText').value})")
        ok(st['n'] == '기록 없음' and st['cp'] and st['cl'] and st['tx'] == '' and pg.is_visible('#diagN') and not pg.is_visible('#diagText'), f"{tag}: 처음 상태 {st}")
        pg.evaluate("()=>{show('title');newGame('seonbi','gilil',0,'normal');G.queue.length=0;show(null);window.__r=render;render=function(){throw new Error('화면 시험 오류');};}")
        pg.wait_for_timeout(800)
        pg.evaluate("()=>{render=window.__r;endGame(false);}"); pg.wait_for_timeout(900)
        pg.evaluate("()=>{openSettings('title');}"); pg.wait_for_timeout(200); pg.click('#tab-app'); ok(pg.is_visible('#diagText'), f'{tag}: 기록이 있는데 글상자가 안 보임')
        st = pg.evaluate("()=>({n:$('#diagN').textContent,tx:$('#diagText').value,cp:$('#diagCopy').disabled,ver:GAME_VER})")
        ok(st['n'] == '기록 1건' and '화면 시험 오류' in st['tx'] and st['ver'] in st['tx'] and '기기:' in st['tx'] and not st['cp'], f"{tag}: 오류 1건 기록 {st['n']} / {st['tx'][:120]}")
        pg.locator('#diagText').scroll_into_view_if_needed(); pg.screenshot(path=str(out / f'settings_{tag}.png'))
        pg.locator('#diagCopy').click(); pg.wait_for_timeout(300)
        clip = pg.evaluate("()=>navigator.clipboard.readText()")
        ok(clip == st['tx'], f"{tag}: 복사한 글이 기록과 같아야 함 ({len(clip)} / {len(st['tx'])})")
        ok(pg.evaluate("()=>$('#diagN').textContent") == '복사했습니다', f"{tag}: 복사 안내")
        over = pg.evaluate("()=>{const sc=document.querySelector('#settings');const o=[];for(const el of sc.querySelectorAll('*')){const r=el.getBoundingClientRect();if(el.offsetParent&&r.width>0&&(r.right>innerWidth+1||r.left<-1))o.push(el.tagName+'#'+el.id);}return o;}")
        ok(not over, f"{tag}: 가로 넘침 {over}")
        pg.locator('#diagClear').click(); pg.wait_for_timeout(200)
        ok(pg.evaluate("()=>DIAG.log.length") == 0 and pg.evaluate("()=>$('#diagCopy').disabled"), f"{tag}: 지우기")
        pg.reload(); pg.wait_for_timeout(500)
        ok(pg.evaluate("()=>DIAG.log.length") == 0, f"{tag}: 다시 켜도 지운 상태 ({pg.evaluate('()=>JSON.stringify(DIAG.log)')[:200]})")
        real = [e for e in errs if '화면 시험 오류' not in e]
        ok(not real, f"{tag}: 페이지 오류 {real}"); ctx.close()
    HINT = '글상자를 길게 눌러 복사하세요'
    for name, init, done in (('거절', "navigator.clipboard.writeText=()=>Promise.reject(new Error('NotAllowedError'))", True), ('없음', "Object.defineProperty(navigator,'clipboard',{value:undefined,configurable:true})", True),
                             ('예전 방식도 안 됨', "Object.defineProperty(navigator,'clipboard',{value:undefined,configurable:true});document.execCommand=()=>false", False)):
        for btn, box, note, good in (('#diagCopy', '#diagText', '#diagN', '복사했습니다'), ('#saveCodeCopy', '#saveCodeText', '#saveCodeN', '복사했습니다. 메모 앱 같은 곳에 붙여 두세요')):
            ctx = br.new_context(locale='ko-KR', viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, permissions=['clipboard-read', 'clipboard-write']); ctx.route('**/fonts.g*/**', lambda r: r.abort()); errs = []
            pg = ctx.new_page(); pg.add_init_script(init); pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto('file://' + str(game)); pg.wait_for_timeout(500); tag = f'{btn} {name}'
            pg.evaluate("()=>{diagNote('시험','복사 시험용 기록');openSettings('title');document.querySelectorAll('#settings details').forEach(d=>d.open=true)}"); pg.click('#tab-app' if btn == '#diagCopy' else '#tab-save'); pg.wait_for_timeout(150); pg.locator(btn).click(); pg.wait_for_timeout(250)
            r = pg.evaluate("([b,n])=>{const a=$(b);return {note:$(n).textContent,text:a.value,sel:document.activeElement===a?a.value.slice(a.selectionStart,a.selectionEnd):''}}", [box, note])
            ok(r['note'] == (good if done else HINT), f"{tag}: 안내 「{r['note']}」"); ok(r['sel'] == r['text'] and len(r['text']) > 40, f"{tag}: 글상자가 골라져 있지 않음 ({len(r['sel'])} / {len(r['text'])})"); ok(not errs, f'{tag}: 오류 {errs}')
            if done:
                q = ctx.new_page(); q.goto('file://' + str(game)); q.wait_for_timeout(300); clip = q.evaluate("()=>navigator.clipboard.readText()"); ok(clip == r['text'], f"{tag}: 복사된 글이 다름 ({len(clip)} / {len(r['text'])})")
            ctx.close()
    br.close()
print('\n'.join('FAIL ' + f for f in fails) if fails else 'PASS diag_ui')
sys.exit(1 if fails else 0)
