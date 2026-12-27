#!/usr/bin/env python3
"""v23.13 막 앞뒤의 이야기: 여러 화면에서 재고, 실제로 눌러 본다(Playwright)
  python3 tests/browser/story.py [게임.html] [캡처 둘 곳] [글꼴 도우미 realfont.py가 있는 곳]
  1) 열두 화면 × 두 언어 × 모든 쪽(막 앞뒤 스물여덟 · 결말과 맺음말 · 전갈 · 견습 · 2부 결말): 책장이 화면 안에 있고, 글이 넘치거나 밀리지 않고, 이름표가 글과 단추를 가리지 않고, 단추가 눌리는 자리에 있고, 그림이 너무 작지 않음
  2) 카메라 자리가 있는 아이폰: 그 자리에 책장이 들어가지 않음
  3) 읽는 도중 눕혔다 세워도 그림과 글과 단추가 남음 · 글씨를 1.6배로 키워도 단추가 보이고 글은 안에서 굴러감"""
import sys, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]
game = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'index.html').resolve()
out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None
if out: out.mkdir(parents=True, exist_ok=True)
real = None
if len(sys.argv) > 3:
    sys.path.insert(0, sys.argv[3]); import realfont; real = realfont.real
SIZES = ((320, 568), (375, 560), (390, 664), (390, 844), (430, 932), (768, 1024), (667, 331), (667, 375), (844, 390), (1024, 768), (1366, 657), (1440, 900), (1920, 1080))
SAFE = (('14 앱 세움', 390, 844, 47, 0, 34, 0), ('15 Pro 앱 세움', 393, 852, 59, 0, 34, 0), ('14 앱 눕힘', 844, 390, 0, 47, 21, 47), ('15 Pro Max 사파리 눕힘', 932, 380, 0, 59, 21, 59))
INIT = "window.requestAnimationFrame=()=>0;"
PAGES = """()=>{const L=[];for(const id in ACT_STORY)L.push([id,[storyPage(id)],0]);const add=(n,P)=>P.forEach((p,i)=>L.push([n+(i+1),P,i]));
 meta.ending={seen:false,epi:[]};add('결말',endingPages('seonbi'));for(const c in ENDING.epi)L.push(['맺음말 '+c,endingPages(c),4]);add('2부 결말',ENDING.north);add('전갈',ENDING.dispatch);add('견습',ENDING.apprentice);window.__L=L;return L.map(l=>l[0]);}"""
MEAS = """i=>{const [n,P,k]=window.__L[i];openBook(P,null);bookI=k;renderBook();bookPaint();const q=s=>document.querySelector(s),R=e=>e.getBoundingClientRect(),W=innerWidth,H=innerHeight,bad=[],o=q('#overlay'),bk=R(q('.tbk')),bt=R(q('#storyNext')),wr=q('#storyBody'),lab=R(q('#storyLab')),art=R(q('#storyArt'));
 if(bk.left<-.5||bk.top<-.5||bk.right>W+.5||bk.bottom>H+.5)bad.push('책장이 화면 밖');if(o.scrollHeight>o.clientHeight+1||o.scrollWidth>o.clientWidth+1)bad.push('화면이 밀림');
 if(wr.scrollHeight>wr.clientHeight+1)bad.push('글이 넘침 '+wr.scrollHeight+'/'+wr.clientHeight);
 const x=document.elementFromPoint(bt.x+bt.width/2,bt.y+bt.height/2);if(!(x&&(x.id==='storyNext'||getComputedStyle(q('#storyNext')).pointerEvents==='none'))||bt.bottom>bk.bottom-12||bt.right>bk.right-12)bad.push('단추가 안 눌리는 자리');if(bt.height<34)bad.push('단추가 낮음 '+bt.height);
 const hit=(a,b)=>a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1,lines=e=>{const g=document.createRange();g.selectNodeContents(e);return [...g.getClientRects()].filter(r=>r.width>1);};
 for(const s of ['#storyHead','#storyText','#storyFoot','#storyNo'])for(const r of lines(q(s))){if(hit(r,lab))bad.push('이름표가 가림 '+s);if(r.left<bk.left+16||r.right>bk.right-16||r.bottom>bt.top+2&&s!=='#storyNo')bad.push('글이 테두리에 닿음 '+s);if(s!=='#storyNo'&&hit(r,art)&&r.top<art.bottom-2)bad.push('글이 그림에 겹침 '+s);}
 if(hit(lab,bt))bad.push('이름표가 단추를 가림');if(lab.bottom>bk.bottom-6)bad.push('이름표가 책장보다 김');
 if(bk.width>bk.height){const a=R(q('.tbk .tx')),w=R(wr),u=a.top-w.top,v=w.bottom-a.bottom,pt=parseFloat(getComputedStyle(wr).paddingTop);if(Math.abs(u-pt-v)>3)bad.push('글이 가운데가 아님 '+Math.round(u-pt)+'/'+Math.round(v));}
 const side=Math.min(art.width/160,art.height/176);if(side*176<110)bad.push('그림이 작음 '+Math.round(side*176));if(!q('#storyArt').classList.contains('ink'))bad.push('그림이 없음');if(!q('#storyText').textContent||!q('#storyHead').textContent)bad.push('글이 비었음');
 return [n,[...new Set(bad)],Math.round(side*176),0];}"""
fails = []; note = []
def ctx_of(br, w, h, **kw):
    c = br.new_context(viewport={'width': w, 'height': h}, **{'device_scale_factor': 1, 'locale': 'ko-KR', **kw}); c.add_init_script(INIT)
    if real: real(c)
    else: c.route('**/fonts.g*/**', lambda r: r.abort())
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto('file://' + str(game)); pg.wait_for_timeout(300); pg.evaluate("()=>document.fonts.ready")
    return c, pg, errs
with sync_playwright() as p:
    br = p.chromium.launch(); small = {}
    for w, h in SIZES:
        phone = w < 700 or h < 500
        c, pg, errs = ctx_of(br, w, h, is_mobile=phone, has_touch=phone)
        for lang in ('ko', 'zh'):
            if lang == 'zh': pg.evaluate("()=>{setLang('zh');}") if pg.evaluate("()=>typeof setLang==='function'") else pg.evaluate("()=>{LANG='zh';applyLang();}")
            names = pg.evaluate(PAGES)
            for i in range(len(names)):
                n, bad, side, room = pg.evaluate(MEAS, i)
                small[(w, h)] = min(small.get((w, h), 999), side)
                for b in bad: fails.append(f'{w}×{h} {lang} {n}: {b}')
                if out and lang == 'ko' and n in ('1s', '14e', '결말2', '맺음말 seonbi') and (w, h) in ((320, 568), (390, 844), (844, 390), (1440, 900)): pg.wait_for_timeout(420); pg.screenshot(path=str(out / f'{w}x{h}_{n}.png'))
        if errs: fails.append(f'{w}×{h} 페이지 오류 {errs[:2]}')
        c.close()
    note.append('그림 높이 ' + ' · '.join(f'{w}×{h} {v}' for (w, h), v in small.items()))
    # 카메라 자리
    for nm, w, h, t, r, b, l in SAFE:
        c, pg, errs = ctx_of(br, w, h, is_mobile=True, has_touch=True)
        pg.evaluate("([t,r,b,l])=>{for(const s of document.querySelectorAll('style'))s.textContent=s.textContent.replace(/env\\(safe-area-inset-(\\w+),\\s*0px\\)/g,(_,k)=>({top:t,right:r,bottom:b,left:l})[k]+'px');}", [t, r, b, l])
        names = pg.evaluate(PAGES)
        for i in range(len(names)):
            n, bad, side, room = pg.evaluate(MEAS, i); q = pg.evaluate("()=>{const r=document.querySelector('.tbk').getBoundingClientRect();return [r.left,r.top,innerWidth-r.right,innerHeight-r.bottom];}")
            for x in bad: fails.append(f'{nm} {n}: {x}')
            if q[0] < l - .5 or q[1] < t - .5 or q[2] < r - .5 or q[3] < b - .5: fails.append(f'{nm} {n}: 카메라 자리에 들어감 {[round(v) for v in q]}')
        c.close()
    # 읽는 도중 돌리기 · 큰 글씨
    c, pg, errs = ctx_of(br, 390, 844, is_mobile=True, has_touch=True)
    names = pg.evaluate(PAGES); pg.evaluate(MEAS, 0)
    for w, h in ((844, 390), (390, 844)):
        pg.set_viewport_size({'width': w, 'height': h}); pg.wait_for_timeout(80)
        r = pg.evaluate("()=>{const q=s=>document.querySelector(s),b=q('#storyNext').getBoundingClientRect(),a=q('#storyArt').getBoundingClientRect(),x=q('#storyArt').getContext('2d').getImageData(80,90,1,1).data[3];return [modal,b.bottom<innerHeight&&b.right<innerWidth,a.height>110,x,q('#storyBody').scrollHeight-q('#storyBody').clientHeight];}")
        if r[0] != 'story' or not r[1] or not r[2] or r[3] != 255 or r[4] > 1: fails.append(f'돌린 뒤 {w}×{h}: {r}')
    pg.add_style_tag(content='#story{--tf:26px!important}'); big = pg.evaluate("i=>{const [n,P,k]=window.__L[i];openBook(P,null);renderBook();const q=s=>document.querySelector(s),b=q('#storyNext').getBoundingClientRect(),w=q('#storyBody');w.scrollTop=1e4;const r=[...(()=>{const g=document.createRange();g.selectNodeContents(q('#storyText'));return g.getClientRects();})()].pop(),k2=w.getBoundingClientRect();return [b.bottom<=innerHeight-8,w.scrollHeight-w.clientHeight,r.bottom<=k2.bottom+1];}", 1)
    if not big[0] or not big[2]: fails.append(f'큰 글씨: {big}')
    if errs: fails.append(f'돌리기 오류 {errs[:2]}')
    c.close(); br.close()
if fails: print(f'FAIL story ({len(fails)})\n  ' + '\n  '.join(fails[:400])); print('  ' + ' | '.join(note)); sys.exit(1)
print('PASS story (' + ' | '.join(note) + ')')
