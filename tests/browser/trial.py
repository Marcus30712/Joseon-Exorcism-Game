"""v23.3 무료 플레이·완전판 코드: 휴대폰 화면에서 손으로 하듯 코드를 넣어 본다. python3 tests/browser/trial.py <그림 폴더>
진짜 코드는 저장소에 없으므로 시험용 코드로 바꿔 끼운다."""
import pathlib, sys
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parents[2]; out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/trial'); out.mkdir(parents=True, exist_ok=True)
bad = []
def ok(c, m):
    if not c: bad.append(m)
RUN = "meta.set.story=false;newGame('seonbi',null,0,'normal','%s',7);G.queue.length=0;show(null);G.stage=4;G.P.lvl=50;G.kills=1820;G.coins=120;"
with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    def page(w, h, phone, loc='ko-KR'):
        ctx = b.new_context(locale=loc, viewport={"width": w, "height": h}, device_scale_factor=2 if phone else 1, has_touch=phone, is_mobile=phone); pg = ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(root.as_uri() + "/index.html"); pg.wait_for_timeout(700); pg.evaluate("()=>{FULL_HASH=codeHash('TESTAB12');FULL_LOADED=undefined;renderCode();}"); return pg
    def shot(pg, n): pg.wait_for_timeout(500); pg.screenshot(path=str(out / (n + ".png")))
    def wide(pg, n): ok(pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.screen:not([hidden]) *')].every(e=>e.getBoundingClientRect().right<=innerWidth+1)"), "가로로 넘침: " + n)
    CODE = "()=>document.querySelector('#startBtn').scrollIntoView({block:'end'})"
    pg = page(390, 760, True)
    # 1. 시작 화면
    ok(pg.evaluate("()=>!fullOn()"), "처음 열면 무료 플레이"); ok(pg.locator("#codeBox").is_visible() and not pg.locator("#fullBox").is_visible() and not pg.locator("#codeIn").is_visible(), "시작 화면에 접힌 코드 줄")
    y = [pg.locator(s).bounding_box()["y"] for s in ("#titleDiffChips", "#startBtn", "#codeOpen")]; ok(y == sorted(y) and y[2] < 730, "난이도 → 출정 준비 → 코드 줄 순서, 첫 화면 안 " + str(y))
    wide(pg, "시작"); pg.evaluate(CODE); shot(pg, "1-시작")
    pg.tap("#codeOpen"); pg.wait_for_timeout(100); ok(pg.locator("#codeIn").is_visible(), "누르면 코드 칸이 펴짐"); wide(pg, "편 코드 칸"); pg.tap("#codeIn"); pg.keyboard.type("wrong 1c"); ok(pg.input_value("#codeIn") == "wrong 1c", "입력란에 빈칸·숫자·c가 그대로 들어감 " + pg.input_value("#codeIn"))
    pg.tap("#codeGo"); ok("맞지 않습니다" in pg.locator("#codeMsg").inner_text(), "틀린 코드 안내"); shot(pg, "2-틀림")
    b2 = pg.locator("#codeMsg").bounding_box(); ok(b2 and b2["y"] + b2["height"] <= 760, f"틀렸다는 안내가 화면 밖 {b2}")
    # 2. 5막을 막 끝낸 판
    pg.evaluate("()=>{" + RUN % 'normal' + "openTavern();}"); pg.wait_for_timeout(700); wide(pg, "무료 끝"); shot(pg, "3-무료 끝")
    pg.tap("#pick0"); pg.wait_for_timeout(200); ok(pg.locator("#code").is_visible(), "코드 창"); wide(pg, "코드 창")
    pg.tap("#codeIn2"); pg.keyboard.type("nope12"); pg.keyboard.press("Enter"); ok("맞지 않습니다" in pg.locator("#codeMsg2").inner_text(), "코드 창의 틀림 안내"); shot(pg, "4-코드 창")
    pg.tap("#codeBack"); pg.wait_for_timeout(700); ok(pg.locator("#pick").is_visible(), "돌아가기"); pg.tap("#pick0"); pg.wait_for_timeout(200)
    pg.tap("#codeIn2"); pg.keyboard.type("test-ab12"); pg.keyboard.press("Enter"); pg.wait_for_timeout(200)
    ok(pg.evaluate("()=>modal==='tavern'&&G.stage===4&&G.P.lvl===50&&G.coins===120"), "맞으면 주막으로 이어짐"); shot(pg, "5-이어짐")
    pg.evaluate("()=>{nextStage();}"); pg.wait_for_timeout(300); ok(pg.evaluate("()=>G.stage===5&&!modal"), "제6막으로")
    pg.reload(); pg.wait_for_timeout(700); pg.evaluate("()=>{FULL_HASH=codeHash('TESTAB12');FULL_LOADED=undefined;renderCode();}")
    ok(pg.locator("#fullBox").is_visible() and not pg.locator("#codeBox").is_visible(), "다시 열어도 완전판"); pg.evaluate(CODE); wide(pg, "완전판"); shot(pg, "6-완전판")
    # 3. 마치기
    pg.evaluate("()=>{fullLock();" + RUN % 'normal' + "openTavern();}"); pg.wait_for_timeout(700)
    pg.tap("#pick1"); pg.wait_for_timeout(900); ok("다섯 막을 끝까지" in pg.locator("#overTitle").inner_text(), "결과 제목 " + pg.locator("#overTitle").inner_text()); wide(pg, "결과"); shot(pg, "7-마침")
    # 4. 설화: 이미 연 『지하국대적』·『바리공주』도 잠김
    pg.evaluate("()=>{goHome();meta.tale.frag={woochi:3,jiha:1,bari:3};selChar='seonbi';prep.mode='tale';openPrep();prepOpen('tale');}"); pg.wait_for_timeout(300)
    ok(pg.evaluate("()=>[...document.querySelectorAll('#taleList button')].map(b=>b.disabled).join()") == "false,true,true", "전우치전만 고를 수 있음"); wide(pg, "설화"); shot(pg, "8-설화")
    # 5. PC · 좁은 휴대폰 · 눕힌 휴대폰 · 간체
    for n, w, h, ph, loc in (("9-PC", 1280, 720, False, 'ko-KR'), ("10-좁은", 320, 568, True, 'ko-KR'), ("11-눕힌", 844, 390, True, 'ko-KR'), ("12-간체", 390, 760, True, 'zh-CN')):
        q = page(w, h, ph, loc); wide(q, n); q.evaluate(CODE); shot(q, n + " 시작")
        q.evaluate("()=>{" + RUN % 'rush' + "rushNext();}"); q.wait_for_timeout(700); wide(q, n + " 끝"); shot(q, n + " 무료 끝"); q.click("#pick0"); q.wait_for_timeout(200); wide(q, n + " 코드"); shot(q, n + " 코드 창")
        if loc == 'zh-CN': ok(not q.evaluate("()=>/[가-힣]/.test(document.querySelector('#code').innerText+document.querySelector('#codeIn2').placeholder)"), "간체 코드 창에 한글")
        q.context.close()
    ok(not errs, "오류 " + str(errs[:3])); b.close()
print("FAIL trial | " + " | ".join(bad) if bad else "PASS trial"); sys.exit(1 if bad else 0)
