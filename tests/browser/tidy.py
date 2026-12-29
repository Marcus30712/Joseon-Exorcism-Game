#!/usr/bin/env python3
"""v23.9 시작 화면 한 장 · 설정 네 묶음: 진짜 브라우저에서 눌러 보고 잰다(어둠 퇴마록의 tidy.py에서 배움).
  python3 tests/browser/tidy.py [그림 둘 곳] [글꼴 도우미 realfont.py가 있는 곳]
  1) 시작 화면: 여러 크기 × 두 언어 × 여러 상황에서 「출정 준비」가 첫 화면 안, 알림이 없으면 한 장에 다 들어감, 넘침과 잘린 글 없음, 누르는 것 높이 30 이상 · 이웃과 6 이상,
     퇴마사를 바꿔도 카드 높이 그대로, 달이 제목과 단추를 가리지 않음, 풍경 위의 글이 또렷함(밝기 견줌 4.5 이상)
  2) 잠긴 얼굴을 본 채로 다른 창에 갔다 와도 고른 퇴마사로, 두 번 누르면 출정 준비로, 글쇠로 고른 자리를 잃지 않음. 빠르게 두 번 눌러도 새 창의 단추가 눌리지 않음. 다른 창의 종이 칸 뒤로 풍경이 비치지 않음
  3) 설정: 열여덟을 하나씩 눌러 값이 저장되고, 다시 켜도 눌린 모습이 그대로, 끝까지 내려도 「돌아가기」가 보임, 정지에서 열면 정지로
  4) 배경의 빠르기: 네 배 느린 휴대폰 흉내"""
import sys, pathlib, io, time
from playwright.sync_api import sync_playwright
from PIL import Image
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/tidy'); out.mkdir(parents=True, exist_ok=True)
real = None
if len(sys.argv) > 2: sys.path.insert(0, sys.argv[2]); import realfont; real = realfont.real
SLACK = 0 if real else 24  # 화면 글꼴을 못 받으면 넓은 대신 글꼴로 재게 되어 몇 줄이 더 접힌다. 정확한 자는 글꼴 도우미가 있을 때
game = (pathlib.Path(__file__).resolve().parents[2] / 'index.html').as_uri()
# (너비, 높이, 위 여백, 아래 여백, 한 장이어야 하는가). 여백은 아이폰 홈 화면 앱의 상태 막대와 아래 손잡이
SIZES = ((360, 640, 0, 0, 1), (390, 664, 0, 0, 1), (390, 844, 0, 0, 1), (1280, 720, 0, 0, 1),
         (375, 667, 0, 0, 1), (360, 740, 0, 0, 1), (412, 765, 0, 0, 1), (430, 740, 0, 0, 1), (440, 763, 0, 0, 1), (1366, 768, 0, 0, 1), (1536, 742, 0, 0, 1), (820, 1180, 0, 0, 1),
         (390, 844, 47, 34, 1), (375, 812, 50, 34, 1), (430, 932, 59, 34, 1), (375, 553, 0, 0, 0), (320, 568, 0, 0, 0))  # 끝의 둘은 아주 작은 화면: 「출정 준비」까지만
ASKED = SIZES[:4]
CIDS = ('seonbi', 'uiwon', 'mudang', 'jangsu', 'gisaeng', 'sangin', 'baekjeong')
FIRST = "meta.unl=['char:seonbi'];meta.coins=0;meta.best=null;meta.done=[];selChar=null;titleView=null;saveRescue='';UPD.ver=UPD.say=null;UPD.quiet=0;fullOn=()=>false;"
OPEN = "meta.unl=Object.keys(CHARS).map(c=>'char:'+c);meta.coins=123456;meta.best={stage:14,kills:123456,win:true,loop:3};meta.done=TASKS.map(t=>t.id);"
UPD = "UPD.ver='v99.9.9';"
CASES = (
    ('처음 온 사람', '', True),
    ('모두 연 사람', OPEN, True),
    ('완전판', OPEN + 'fullOn=()=>true;', True),
    ('새 판 알림', UPD, False),  # 알림이 있으면 맨 아래는 조금 내려도 된다. 「출정 준비」는 첫 화면 안
    ('바뀐 뒤의 말', "UPD.say=()=>_t('새 판으로 바뀌었습니다: {ver}. 저장은 그대로입니다',{ver:'v99.9.9'});", False),
    ('알림과 긴 저장 안내가 함께', UPD + "saveRescue='none';", False),
)
# 누르는 것끼리의 틈(손가락이 옆 것을 누르지 않게). 나란한 단추 · 언어 · 탭 · 얼굴은 한 덩어리로 본다
GAPS = """root=>{const v=e=>{if(!e.offsetParent||(e.checkVisibility&&!e.checkVisibility()))return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'},o=[];
 const T=[...document.querySelectorAll(root+' button,'+root+' input:not([type=file]),'+root+' textarea,'+root+' summary')].filter(v),grp=e=>e.closest('.seg,.langsw,.settabs,.faces')||e,nm=e=>e.id||(e.textContent||'').trim().slice(0,10)||e.className;
 for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const a=T[i],b=T[j];if(grp(a)===grp(b)||a.contains(b)||b.contains(a))continue;const p=a.getBoundingClientRect(),q=b.getBoundingClientRect(),dx=Math.max(p.left,q.left)-Math.min(p.right,q.right),dy=Math.max(p.top,q.top)-Math.min(p.bottom,q.bottom);
  if(a.closest('.sethead')||b.closest('.sethead')){if(!(a.closest('.sethead')&&b.closest('.sethead')))continue}if(dx<5.9&&dy<5.9)o.push(nm(a)+' · '+nm(b)+' '+Math.round(Math.max(dx,dy)*10)/10)}return o}"""
SEEP = """()=>{const bg=e=>{const m=getComputedStyle(e).backgroundColor.match(/[\\d.]+/g).map(Number);return m.length>3?m[3]:1},o=new Set();
 for(const e of document.querySelectorAll('#overlay *')){const r=e.getBoundingClientRect();if(r.width<20||r.height<10||!bg(e)||(bg(e)===1&&+getComputedStyle(e).opacity===1))continue;let p=e.parentElement;while(p.id!=='overlay'&&!(bg(p)===1&&+getComputedStyle(p).opacity===1))p=p.parentElement;if(p.id==='overlay')o.add((e.id||e.className)+' '+e.textContent.trim().slice(0,12))}return [...o]}"""
SEE = """()=>{const v=e=>{if(!e.offsetParent)return false;const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'};
 const T=document.getElementById('title'),o=document.getElementById('overlay'),E=[...T.querySelectorAll('*')].filter(v),bad=[];
 for(const e of E){const r=e.getBoundingClientRect();if((r.right>innerWidth+.5||r.left<-.5)&&!e.closest('.dots'))bad.push('화면 밖 '+(e.id||e.className||e.tagName));}
 for(const e of E)if(e.matches('button,input')&&e.getBoundingClientRect().height<30)bad.push('낮은 단추 '+(e.id||e.textContent.trim())+' '+Math.round(e.getBoundingClientRect().height));
 const X=[...T.querySelectorAll('.cc.on h3,.cc.on p,.cc.on .path,#startBtn,.tile,.updbar,#updText,.tfoot p,.faces,.oneline,.lede,.eyebrow,h1')].filter(v);if(X.length<12)bad.push('잘린 글을 볼 칸을 못 찾음 '+X.length);
 for(const e of X)if(e.scrollWidth>e.clientWidth+1)bad.push('잘린 글 '+(e.id||e.className||e.tagName)+' '+e.scrollWidth+'>'+e.clientWidth);
 const u=document.getElementById('updText');if(v(u)&&u.offsetHeight>26&&innerWidth>=360)bad.push('새 판 알림이 두 줄 '+u.offsetHeight);
 const L=[...T.querySelectorAll('.dots>span')].map(e=>e.getClientRects().length);if(!L.length||L.some(n=>n>1))bad.push('맨 아랫줄의 덩어리가 끊김 '+L);
 // 달: 제목과 부제, 윗줄 단추를 가리지 않는다(세로) · 가운데 칸 바깥(넓은 화면)
 const q=ntScale(W,H)*S,m=ntMoon(Math.ceil(W/ntScale(W,H)),Math.ceil(H/ntScale(W,H)),titleTop/q,titleRight/q,titleEdge/q),R=m.r*q,X0=m.x*q,Y0=m.y*q,hit=(n,r)=>{const x=Math.max(r.left,Math.min(X0,r.right)),y=Math.max(r.top,Math.min(Y0,r.bottom)),d=Math.round(R-Math.hypot(X0-x,Y0-y));if(d>2)bad.push('달이 '+n+'을 '+d+'점 가림')};
 for(const e of T.querySelectorAll('h1,.eyebrow')){const g=document.createRange();g.selectNodeContents(e);hit(e.tagName,g.getBoundingClientRect())}hit('설정',document.getElementById('setBtn').getBoundingClientRect());hit('도움말',document.getElementById('helpBtn').getBoundingClientRect());
 if(X0-R*.2>innerWidth)bad.push('달이 화면 밖 '+Math.round(X0-R)+' '+innerWidth);
 const b=document.getElementById('startBtn').getBoundingClientRect();
 return {bad:[...new Set(bad)],lede:v(T.querySelector('.lede')),desc:v(T.querySelector('.diffdesc')),start:Math.round(b.bottom),h:innerHeight,more:o.scrollHeight-o.clientHeight,card:Math.round(document.getElementById('charCard').getBoundingClientRect().height)}}"""
SET = {'setVol': 'vol', 'setBgm': 'bgm', 'setLang': 'lang', 'setStory': 'story', 'setFeel': 'feel', 'setNums': 'nums', 'setApTalk': 'apTalk', 'setJoy': 'joy', 'setScale': 'scale', 'setEnt': 'ent', 'setGore': 'gore', 'setVfx': 'vfx',
       'setFxA': 'fxA', 'setShake': 'shake', 'setFlash': 'flash', 'setPerf': 'perf', 'setRefine': 'refine', 'setFps': 'fps'}
fails, errs = [], []
def ok(c, m):
    if not c: fails.append(m)
def page(br, loc, w, h, up=0, dn=0):
    mob = w < 700 or h < 500
    c = br.new_context(locale=loc, viewport={'width': w, 'height': h}, is_mobile=mob, has_touch=mob, service_workers='block')
    if real: real(c)
    else: c.route('**/fonts.g*/**', lambda r: r.abort())
    g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); g.on('dialog', lambda d: d.accept())
    g.goto(game); g.wait_for_timeout(1300 if real else 500); g.add_style_tag(content='#ach{display:none!important}')
    if up: c.new_cdp_session(g).send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': up, 'bottom': dn}}); g.wait_for_timeout(60)
    return c, g
def lum(p):
    f = lambda v: v / 3294.6 if v <= 10.31 else ((v / 255 + .055) / 1.055) ** 2.4
    return .2126 * f(p[0]) + .7152 * f(p[1]) + .0722 * f(p[2])
def clear(g, at):
    """풍경 위에 바로 놓인 글이 또렷한가: 글을 지운 화면에서 글 자리의 밝은 쪽(위에서 5%)과 글색을 견줌"""
    L = g.evaluate("()=>[...document.querySelectorAll('#title .lede,#title .gorenote,#title .diffdesc,.titlediff>span,.oneline .ol>*,.tfoot .dots,#verTag,#title .eyebrow')].filter(e=>e.offsetParent).map(e=>{const r=document.createRange();r.selectNodeContents(e);const b=r.getBoundingClientRect(),c=getComputedStyle(e).color.match(/[\\d.]+/g).map(Number);return {n:e.id||e.className||e.textContent.slice(0,8),x:b.left,y:b.top,w:b.width,h:b.height,c}})")
    g.add_style_tag(content='.t-off #title *{color:transparent!important;text-shadow:none!important}'); g.evaluate("()=>document.body.classList.add('t-off')")
    im = Image.open(io.BytesIO(g.screenshot())).convert('RGB'); g.evaluate("()=>document.body.classList.remove('t-off')"); low = 99
    for t in L:
        if t['y'] + t['h'] > im.height: continue
        px = sorted(lum(p) for p in im.crop((max(0, int(t['x'])), int(t['y']), int(t['x'] + t['w']), int(t['y'] + t['h']))).get_flattened_data()); b = px[int(len(px) * .95)]; k = (lum(t['c']) + .05) / (b + .05); low = min(low, k)
        ok(k >= 4.5, f"{at}: 풍경 위의 글이 흐림 {t['n']} {k:.1f}")
    return low
with sync_playwright() as p:
    br = p.chromium.launch(); low = 99
    # 1) 시작 화면
    for loc in ('ko-KR', 'zh-CN'):
        for w, h, up, dn, fit in SIZES:
            c, g = page(br, loc, w, h, up, dn); full = (w, h, up, dn, fit) in ASKED
            for i, (name, js, one) in enumerate(CASES):
                at = f'{loc[:2]} {w}×{h}' + (f'(앱 {up}/{dn})' if up else '') + ' ' + name
                g.evaluate('()=>{' + FIRST + js + 'renderTitle();show("title")}'); g.wait_for_timeout(50); H = []
                for k in (CIDS if full else ('seonbi', 'baekjeong')):
                    g.click('#ch-' + k); g.wait_for_timeout(25); r = g.evaluate(SEE); H.append(r['card'])
                    for b in r['bad']: fails.append(f'{at}: {b}')
                    ok(r['start'] <= r['h'] + SLACK or (h < 600 and '긴 저장 안내' in name), f"{at}: 「출정 준비」가 첫 화면 밖 {r['start']} > {r['h']}")
                    if one and fit: ok(r['more'] <= SLACK, f"{at}: 한 장에 안 들어감(+{r['more']})")
                ok(len(set(H)) == 1, f'{at}: 카드 높이가 바뀜 {H}')
                for x in g.evaluate(GAPS, '#title'): fails.append(f'{at}: 너무 붙은 단추 {x}')
                if h >= 844 and one and not up: ok(r['lede'] and r['desc'], f'{at}: 자리가 넉넉한데 소개 글이나 난이도 설명이 없음')
                if full and i in (0, 2): low = min(low, clear(g, at))
                if full: g.screenshot(path=str(out / f'title_{loc[:2]}_{w}x{h}_{i}.png'))
            c.close()
    c, g = page(br, 'ko-KR', 390, 844); g.evaluate("()=>{" + FIRST + OPEN + "saveRescue='none';renderTitle();show('title')}"); g.set_viewport_size({'width': 390, 'height': 664}); g.wait_for_timeout(200); r = g.evaluate(SEE)
    ok(r['start'] <= r['h'] + SLACK, f"켜 둔 채 화면이 낮아짐(주소창이 나옴): 「출정 준비」가 밖 {r['start']} > {r['h']}"); g.evaluate("()=>{saveRescue='';renderTitle()}"); g.set_viewport_size({'width': 390, 'height': 844}); g.wait_for_timeout(200)
    ok(g.evaluate(SEE)['lede'], '다시 높아졌는데 소개 글이 돌아오지 않음')
    # 글꼴이 늦게 온 것처럼 글이 커지면 다시 맞춘다
    g.evaluate("()=>{document.querySelector('.lede').style.fontSize='34px';document.fonts.dispatchEvent(new Event('loadingdone'))}"); g.wait_for_timeout(100); r = g.evaluate(SEE); ok(r['more'] <= SLACK, f"글꼴이 늦게 와서 넘침 +{r['more']}"); c.close()
    # 2) 잠긴 얼굴을 본 채로 다른 창에 · 두 번 누르기 · 글쇠
    c, g = page(br, 'ko-KR', 390, 844)
    for way in ('#hubBtn', '#codexBtn', '#archBtn', '#shopBtn', '#setBtn', '#helpBtn'):
        g.evaluate("()=>{" + FIRST + "renderTitle();show('title')}"); g.click('#ch-jangsu'); ok(g.is_disabled('#startBtn'), f'{way}: 잠긴 장수를 보는 동안 「출정 준비」가 켜져 있음')
        g.click(way); g.wait_for_timeout(120); ok(g.evaluate('modal') != 'title', f'{way}: 창이 열리지 않음')
        g.evaluate("()=>{renderTitle();show('title')}"); ok(g.is_enabled('#startBtn') and '선비' in g.inner_text('#charCard'), f'{way}: 돌아왔을 때 고른 선비가 보이지 않음')
    g.click('#startBtn'); g.wait_for_timeout(120); ok(g.evaluate("modal==='prep'&&selChar==='seonbi'"), '출정 준비가 선비로 열리지 않음'); g.click('#prepBack'); g.wait_for_timeout(100)
    g.click('#codeOpen'); g.wait_for_timeout(100); ok(g.evaluate("document.activeElement.id") == 'codeIn' and g.is_visible('#codeGo'), '코드 칸을 폈는데 바로 적을 수 없음'); [fails.append(f'완전판 코드 칸을 편 채: 너무 붙은 단추 {x}') for x in g.evaluate(GAPS, '#title')]; c.close()
    # 작은 화면에서 코드가 틀리면 그 알림이 화면 안에 보인다
    c, g = page(br, 'ko-KR', 360, 640); g.evaluate("()=>{" + FIRST + "renderTitle();show('title')}"); g.click('#codeOpen'); g.fill('#codeIn', 'nope'); g.click('#codeGo'); g.wait_for_timeout(120)
    r = g.evaluate("()=>{const q=document.getElementById('codeMsg').getBoundingClientRect();return [Math.round(q.top),Math.round(q.bottom),innerHeight,document.getElementById('codeMsg').textContent]}"); ok(r[3] and r[0] >= 0 and r[1] <= r[2], f'360×640: 코드가 틀렸다는 알림이 화면 밖 {r}'); c.close()
    c, g = page(br, 'ko-KR', 1280, 720); g.evaluate("()=>{" + FIRST + OPEN + "renderTitle();show('title')}"); g.focus('#ch-mudang'); g.keyboard.press('Enter'); g.wait_for_timeout(60); ok(g.evaluate("document.activeElement.id==='ch-mudang'&&selChar==='mudang'"), '글쇠로 고른 뒤 자리를 잃음 ' + g.evaluate('document.activeElement.id'));
    g.dblclick('#ch-gisaeng'); g.wait_for_timeout(120); ok(g.evaluate("modal==='prep'&&selChar==='gisaeng'"), '두 번 눌러도 출정 준비로 가지 않음'); g.evaluate("()=>{" + FIRST + "renderTitle();show('title')}"); g.dblclick('#ch-gisaeng'); g.wait_for_timeout(120); ok(g.evaluate("modal==='title'&&selChar==='seonbi'"), '잠긴 얼굴을 두 번 눌렀더니 ' + g.evaluate('modal')); c.close()
    # 빠르게 두 번 누르면 둘째 누름이 새로 열린 창의 같은 자리에 떨어진다: 엽전 · 막걸리 · 언어 · 난이도 · 설정의 탭이 바뀌지 않아야 한다
    for loc, w, h, sel, js, see, want in (
        ('ko-KR', 360, 640, '#shopBtn', 'meta.coins=500;meta.up={};', 'meta.coins', 500), ('ko-KR', 412, 732, '#shopBtn', 'meta.coins=500;meta.up={};', 'meta.coins', 500), ('ko-KR', 1280, 720, '#hubBtn', 'meta.hub.mak=3;meta.hub.aff={};', 'meta.hub.mak', 3),
        ('zh-CN', 360, 640, '#setBack', "openSettings('title');", 'LANG', 'zh'), ('zh-CN', 412, 765, '#setBack', "openSettings('title');", 'LANG', 'zh'), ('ko-KR', 390, 664, '#startBtn', "prep.diff=meta.diff='easy';renderTitle();", 'prep.diff', 'easy'),
        ('ko-KR', 390, 664, '#setBtn', '', 'setTab', 'base'), ('ko-KR', 390, 664, '#ch-mudang', OPEN + 'renderTitle();', 'modal', 'prep')):
        c, g = page(br, loc, w, h); at = f'{loc[:2]} {w}×{h} {sel}'
        for fx, fy in ((.5, .5), (.5, .85), (.7, .5), (.3, .6)):
            g.evaluate("()=>{" + FIRST + "renderTitle();show('title');" + js + "}"); g.wait_for_timeout(450); q = g.locator(sel).bounding_box(); x, y = q['x'] + q['width'] * fx, q['y'] + q['height'] * fy
            if w < 700: g.touchscreen.tap(x, y); g.wait_for_timeout(110); g.touchscreen.tap(x, y)
            else: g.mouse.dblclick(x, y, delay=25)
            g.wait_for_timeout(150); v = g.evaluate(see); ok(v == want, f'{at} 두 번 누르니 {see} {want} → {v} ({fx}, {fy})')
            if loc == 'zh-CN': g.evaluate("()=>LANG==='zh'||switchLang('zh')")
        c.close()
    # 다른 창의 종이 칸 뒤로 풍경(초롱 · 불 켜진 창)이 비쳐 글과 섞이지 않는다
    c, g = page(br, 'ko-KR', 390, 844)
    for n, js in (('본부', 'openHub()'), ('출정 준비', 'openPrep()'), ('진혼록', "openCodex('title')"), ('기록관', "openArch('title')"), ('수련 도장', "renderShop();show('shop')"), ('도움말', "openHelp('title')"), ('설정', "openSettings('title')")):
        g.evaluate("()=>{" + FIRST + "renderTitle();" + js + "}"); g.wait_for_timeout(60)
        for x in g.evaluate(SEEP): fails.append(f'{n}: 풍경이 비치는 칸 {x}')
    c.close()
    # 3) 설정. 가로로 눕힌 휴대폰(844×390)에서는 길게 내려가므로 붙은 머리를 여기서 본다
    for loc in ('ko-KR', 'zh-CN'):
        for w, h in tuple(s[:2] for s in ASKED) + ((844, 390), (320, 568)):
            c, g = page(br, loc, w, h); at = f'{loc[:2]} {w}×{h} 설정'
            g.evaluate("()=>show('title')"); g.click('#setBtn'); g.wait_for_timeout(120); far = 0
            for t in ('base', 'view', 'save', 'app'):
                g.click('#tab-' + t); g.wait_for_timeout(60)
                r = g.evaluate("""()=>{const o=document.getElementById('overlay'),P=[...document.querySelectorAll('.setpane')].filter(p=>!p.hidden),bad=[];
                  for(const e of document.querySelectorAll('#settings *')){if(!e.offsetParent)continue;const q=e.getBoundingClientRect();if(!q.width)continue;if(q.right>innerWidth+.5||q.left<-.5)bad.push('화면 밖 '+(e.id||e.className||e.tagName));
                    const b=e.closest('.setbox');if(b&&e!==b&&(q.right>b.getBoundingClientRect().right+.5))bad.push('칸 밖 '+(e.id||e.className||e.tagName));
                    if(e.matches('button,summary')&&!e.matches('.sw')&&q.height<30)bad.push('낮은 단추 '+(e.id||e.textContent.trim())+' '+Math.round(q.height));}
                  for(const e of document.querySelectorAll('.srow .nm,.settabs button,.srow .seg button'))if(e.offsetParent&&e.scrollWidth>e.clientWidth+1)bad.push('잘린 글 '+e.textContent.trim().slice(0,14)+' '+e.scrollWidth+'>'+e.clientWidth);
                  const more=o.scrollHeight-o.clientHeight;o.scrollTop=99999;const k=document.getElementById('setBack').getBoundingClientRect(),x=document.elementFromPoint(k.x+k.width/2,k.y+k.height/2),s=o.scrollTop;
                  const up=document.elementFromPoint(innerWidth/2,Math.max(1,k.y/2)),above=up&&up.closest('.setbox'),z=document.getElementById('resetBtn'),zap=z.offsetParent?Math.round(z.getBoundingClientRect().top-k.bottom):999;o.scrollTop=0;
                  return {n:P.length,id:P[0]&&P[0].id,bad:[...new Set(bad)],back:k.y>=0&&!!x&&!!x.closest('#setBack'),above:!!above,scroll:s,zap,more}}""")
                ok(r['n'] == 1 and r['id'] == 'pane-' + t, f'{at} {t}: 탭 하나만 보여야 함 {r}')
                for b in r['bad']: fails.append(f'{at} {t}: {b}')
                if h >= 664: ok(r['more'] <= SLACK, f"{at} {t}: 한 장에 안 들어감 +{r['more']}")
                far = max(far, r['scroll']); [fails.append(f'{at} {t}: 너무 붙은 단추 {x}') for x in g.evaluate(GAPS, '#settings')]; ok(r['back'], f'{at} {t}: 끝까지 내리면 「돌아가기」가 가려짐'); ok(not r['above'], f'{at} {t}: 붙은 머리 위로 내용이 비침'); ok(r['zap'] >= 200 or h < 500, f"{at} {t}: 「저장 지우기」가 「돌아가기」와 가까움 {r['zap']}"); ok((r['zap'] != 999) == (t == 'save'), f"{at} {t}: 「저장 지우기」는 저장 탭에만 보여야 함 {r['zap']}")
                g.screenshot(path=str(out / f'set_{loc[:2]}_{w}x{h}_{t}.png'))
            if h < 500: ok(far > 150, f'{at}: 눕힌 화면에서 내려가 본 거리가 짧아 머리를 보지 못함 {far}')
            c.close()
    c, g = page(br, 'ko-KR', 390, 844); g.click('#setBtn')
    ids = g.evaluate("()=>[...document.querySelectorAll('#settings select,#settings input:not([type=file])')].filter(e=>!e.closest('label[hidden]')).map(e=>e.id)")
    ok(set(ids) == set(SET), f'설정 열여덟이 다름 {sorted(set(ids) ^ set(SET))}')
    val = lambda i: g.evaluate("i=>{const e=document.getElementById(i);return e.type==='checkbox'?e.checked:e.value}", i)
    kept = lambda k: g.evaluate("k=>JSON.parse(localStorage.getItem(SAVE_KEY)).set[k]", k)
    def tab_of(i): g.click('#tab-' + g.evaluate("i=>document.getElementById(i).closest('.setpane').id.slice(5)", i))
    want = {}
    for i in [k for k in SET if k != 'setLang']:
        tab_of(i); kind = g.evaluate("i=>{const e=document.getElementById(i);return e.tagName==='SELECT'?(e._seg.dataset.sw?'sw':'seg'):e.type}", i)
        if kind == 'seg':
            for v in g.evaluate("i=>[...document.getElementById(i).options].map(o=>o.value)", i) * 2:
                g.click(f'#{i} + .seg button[value="{v}"]')
                on = g.evaluate("i=>[...document.getElementById(i)._seg.children].filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.value)", i)
                ok(on == [v] and val(i) == v and str(kept(SET[i])) == v, f'{i}: {v}를 눌렀는데 표시 {on} · 값 {val(i)} · 저장 {kept(SET[i])}')
            v = g.evaluate("i=>document.getElementById(i).options[0].value", i); g.click(f'#{i} + .seg button[value="{v}"]')
        elif kind == 'sw':
            a = val(i); g.click(f'#{i} + .sw'); ok(val(i) != a and kept(SET[i]) == val(i) and g.get_attribute(f'#{i} + .sw', 'aria-checked') == str(val(i) == 'on').lower(), f'{i}: 스위치가 안 바뀜')
        elif kind == 'checkbox':
            a = val(i); g.click('#' + i); ok(val(i) is (not a) and kept(SET[i]) is val(i), f'{i}: 스위치가 안 바뀜')
        else:
            g.fill('#' + i, '25'); g.dispatch_event('#' + i, 'input'); ok(kept(SET[i]) == 25 and g.inner_text(f'#{i}N') == '25' and g.evaluate("i=>getComputedStyle(document.getElementById(i)).getPropertyValue('--v').trim()", i) == '25', f'{i}: 크기 25가 저장되거나 보이지 않음')
        want[i] = val(i)
    g.reload(); g.wait_for_timeout(500); g.click('#setBtn')
    for i, v in want.items(): ok(val(i) == v, f'{i}: 다시 켜니 {v} → {val(i)}')
    odd = g.evaluate("()=>[...document.querySelectorAll('#settings select')].filter(s=>s._seg&&(s._seg.dataset.sw?s._seg.getAttribute('aria-checked')!==String(s.value==='on'):[...s._seg.children].filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.value).join()!==s.value)).map(s=>s.id)")
    ok(not odd, f'다시 켠 뒤 눌린 모습이 값과 다름 {odd}')
    g.click('#tab-base'); g.click('#setLang + .seg button[value="zh"]'); g.wait_for_timeout(150)
    ok(g.evaluate("LANG==='zh'&&modal==='settings'&&setTab==='base'") and g.inner_text('#tab-base') == '常规', '설정에서 간체로 바꾸기')
    left = g.evaluate("()=>{const o=[];for(const t of ['base','view','save','app']){showSetTab(t);o.push(...document.getElementById('settings').innerText.split('\\n').filter(s=>/[가-힣]/.test(s)&&s!=='한국어'))}return o}"); ok(not left, f'간체 설정에 한글이 남음 {left}')
    g.click('#tab-base'); g.click('#setLang + .seg button[value="ko"]'); g.wait_for_timeout(150); ok(g.evaluate("LANG==='ko'") and g.inner_text('#tab-base') == '기본', '설정에서 한국어로 되돌리기')
    g.evaluate("()=>{openSettings('title');showSetTab('save');document.querySelector('details.savecode').open=true}"); g.wait_for_timeout(80)
    for x in g.evaluate(GAPS, '#settings'): fails.append(f'저장 코드 칸을 편 채: 너무 붙은 단추 {x}')
    # 정지에서 연 설정은 정지로
    g.evaluate("()=>{newGame('seonbi',null,0,'normal','normal',7);G.queue.length=0;show(null);openPause()}"); g.wait_for_timeout(150)
    g.evaluate("()=>openSettings('pause')"); g.wait_for_timeout(100); g.click('#tab-view'); g.click('#setBack'); g.wait_for_timeout(100)
    ok(g.evaluate("modal==='pause'&&!!G"), '정지에서 연 설정이 정지로 돌아가지 않음 ' + str(g.evaluate('modal')))
    g.set_viewport_size({'width': 844, 'height': 390}); g.evaluate("()=>{show(null);openPause();document.getElementById('overlay').scrollTop=9999}"); g.wait_for_timeout(80); g.evaluate("()=>openSettings('pause')"); g.wait_for_timeout(80)
    ok(g.evaluate("document.getElementById('overlay').scrollTop") == 0, '정지 화면을 내린 채 설정을 열면 맨 위가 아님'); c.close()
    # 4) 배경의 빠르기
    c, g = page(br, 'ko-KR', 390, 844); d = c.new_cdp_session(g); g.evaluate("()=>{show('title');window.requestAnimationFrame=()=>0}"); g.wait_for_timeout(200); d.send('Emulation.setCPUThrottlingRate', {'rate': 4})
    one = g.evaluate("()=>{const a=[];for(let i=0;i<9;i++){NT.key='';const t=performance.now();drawTitleBg();ctx.getImageData(0,0,1,1);a.push(performance.now()-t)}return a.sort((x,y)=>x-y)[4]}")
    # 화면으로 옮기는 일(어느 화면이나 장면마다 한 번 하던 것)은 빼고, 풍경을 그리는 일만 잰다
    each = g.evaluate("()=>{const v=NT.view.getContext('2d'),d0=ctx.drawImage;ctx.drawImage=()=>{};for(let i=0;i<60;i++)drawTitleBg();v.getImageData(0,0,1,1);const t=performance.now();for(let i=0;i<240;i++)drawTitleBg();v.getImageData(0,0,1,1);const r=(performance.now()-t)/240;ctx.drawImage=d0;return r}"); d.send('Emulation.setCPUThrottlingRate', {'rate': 1})
    ok(each <= 2, f'배경 한 장면 {each:.2f}ms'); ok(one <= 60, f'배경을 처음 그리는 데 {one:.0f}ms'); c.close(); br.close()
fails = list(dict.fromkeys(fails)) + ['오류 ' + e for e in dict.fromkeys(errs)]
print(('FAIL' if fails else 'PASS') + f' tidy (시작 화면 {len(SIZES) * 2 * len(CASES)}판 · 풍경 위의 글 {low:.1f} 대 1부터 · 설정 {(len(ASKED) + 2) * 2}판 × 탭 4 · 설정 {len(SET)}가지 · 배경 {each:.2f}ms, 처음 {one:.0f}ms)')
print('\n'.join(fails[:80])); sys.exit(bool(fails))
