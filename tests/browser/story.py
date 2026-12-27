#!/usr/bin/env python3
"""v23.13 막 앞뒤의 이야기: 여러 화면에서 재고, 실제로 눌러 본다(Playwright)
  python3 tests/browser/story.py [게임.html] [캡처 둘 곳] [글꼴 도우미 realfont.py가 있는 곳]
  1) 열두 화면 × 두 언어 × 모든 쪽(막 앞뒤 스물여덟 · 결말과 맺음말 · 전갈 · 견습 · 2부 결말): 책장이 화면 안에 있고, 글이 넘치거나 밀리지 않고, 이름표가 글과 단추를 가리지 않고, 단추가 눌리는 자리에 있고, 그림이 너무 작지 않음
  2) 카메라 자리가 있는 아이폰: 그 자리에 책장이 들어가지 않음
  3) 읽는 도중 눕혔다 세워도 그림과 글과 단추가 남음 · 글씨를 1.6배로 키워도 단추가 보이고 글은 안에서 굴러감
  4) 진혼록의 「이야기」 탭: 다섯 탭이 한 줄에 들고, 막 이름표가 잘리지 않고, 읽은 쪽의 그림이 모두 그려짐. 손가락으로 눌러 다시 읽고 덮으면 보던 자리 · 결말은 네 쪽
  5) 실제로 눌러서 출정 → 첫 이야기 → 1막 → 평정 뒤 → 상자 → 주막 → 갈림길 → 길을 나서며 → 2막(세운 · 눕힌 휴대폰, PC). 너무 일찍 누르면 넘어가지 않고, 읽는 동안 시간이 멈춤
  6) 책장의 단추를 한 번 · 빠르게 두 번 눌러도, 덮인 뒤 그 밑에서 드러난 판의 단추(소리 · 상태 · 정지 · 신내림)나 「이야기」 탭의 다른 책장이 눌리지 않음"""
import sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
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
 if(LANG==='zh'){const L=lines(q('#storyText')).filter(r=>r.width>1),row={};for(const r of L){const y=Math.round(r.top/6);row[y]=(row[y]||0)+r.width;}const w=Object.values(row),full=q('#storyText').getBoundingClientRect().width;if(w.slice(0,-1).filter(x=>x<full*.72).length>1)bad.push('간체 줄이 짧게 끊김');}
 if(hit(lab,bt))bad.push('이름표가 단추를 가림');if(lab.bottom>bk.bottom-6)bad.push('이름표가 책장보다 김');
 if(bk.width>bk.height){const a=R(q('.tbk .tx')),w=R(wr),u=a.top-w.top,v=w.bottom-a.bottom,pt=parseFloat(getComputedStyle(wr).paddingTop);if(Math.abs(u-pt-v)>3)bad.push('글이 가운데가 아님 '+Math.round(u-pt)+'/'+Math.round(v));}
 const side=Math.min(art.width/160,art.height/176);if(side*176<110)bad.push('그림이 작음 '+Math.round(side*176));if(!q('#storyArt').classList.contains('ink'))bad.push('그림이 없음');if(!q('#storyText').textContent||!q('#storyHead').textContent)bad.push('글이 비었음');
 return [n,[...new Set(bad)],Math.round(side*176),0];}"""
TAB = """()=>{const q=s=>[...document.querySelectorAll(s)],o=document.querySelector('#overlay'),bad=[],W=innerWidth,B=q('#codex .tabs button').map(b=>[b,b.getBoundingClientRect()]);
 if(B.length!==5)bad.push('탭 '+B.length);if(new Set(B.map(x=>Math.round(x[1].top))).size!==1)bad.push('탭이 두 줄');for(const [b,r] of B){if(r.left<4||r.right>W-4)bad.push('탭이 화면 밖 '+b.textContent);if(b.scrollWidth>b.clientWidth||r.height>46)bad.push('탭 글이 잘림 '+b.textContent);if(r.height<34)bad.push('탭이 낮음 '+r.height);}
 if(o.scrollWidth>o.clientWidth+1)bad.push('옆으로 밀림');const L=q('.stl .rw>b');if(L.length!==15)bad.push('줄 '+L.length);for(const b of L){const g=document.createRange();g.selectNodeContents(b);const t=g.getBoundingClientRect(),r=b.getBoundingClientRect();if(t.bottom>r.bottom-3||t.right>r.right+1||t.left<r.left-1)bad.push('막 이름표가 잘림 '+b.textContent);}
 for(const f of q('.stl .lf')){const s=f.querySelector('span').getBoundingClientRect(),r=f.closest('.rw').getBoundingClientRect();if(s.bottom>r.bottom-6||s.width>f.getBoundingClientRect().width+1)bad.push('쪽 이름이 넘침 '+f.textContent);}
 const C=q('.stl canvas');if(C.length!==15)bad.push('그림 '+C.length);for(const c of C)if(c.dataset.pic||c.getContext('2d').getImageData(80,90,1,1).data[3]!==255)bad.push('안 그려진 그림 '+c.closest('.rw').textContent);if(q('.stl .lf>i').length!==15)bad.push('빈 종이 '+q('.stl .lf>i').length);
 return [...new Set(bad)];}"""
def main():
    from playwright.sync_api import sync_playwright   # 사파리 엔진 시험(story_wk.py)이 재는 코드만 빌려 쓸 때는 없어도 되게
    game = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'index.html').resolve()
    out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 and sys.argv[2] else None
    if out: out.mkdir(parents=True, exist_ok=True)
    real = None
    if len(sys.argv) > 3:
        sys.path.insert(0, sys.argv[3]); import realfont; real = realfont.real
    fails = []; note = []
    def ctx_of(br, w, h, live=False, **kw):
        c = br.new_context(viewport={'width': w, 'height': h}, **{'device_scale_factor': 1, 'locale': 'ko-KR', **kw})
        if not live: c.add_init_script(INIT)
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
        c.close()
        # 진혼록의 「이야기」 탭
        for w, h in SIZES:
            phone = w < 700 or h < 500
            c, pg, errs = ctx_of(br, w, h, live=True, is_mobile=phone, has_touch=phone)
            for lang in ('ko', 'zh'):
                pg.evaluate("l=>{setLang(l);meta.story={};for(const k of ['1s','1e','2s','2e','3s','3e','4s','4e','7s','7e','10s','10e','13s','14e','15e'])meta.story[k]=1;openCodex('title');}", lang)
                (pg.tap if phone else pg.click)('#tabStory')
                try: pg.wait_for_function("()=>!document.querySelector('canvas[data-pic]')", timeout=20000)
                except Exception: pass
                for b in pg.evaluate(TAB): fails.append(f'{w}×{h} {lang} 탭: {b}')
                if out and (w, h) in ((320, 568), (390, 844), (1440, 900)): pg.screenshot(path=str(out / f'tab_{w}x{h}_{lang}.png'))
            if (w, h) in ((390, 844), (1440, 900)):
                press = pg.tap if phone else pg.click
                pg.evaluate("()=>{setLang('ko');renderCodex();}"); before = pg.evaluate("()=>JSON.stringify([meta.story,meta.ending,meta.north,meta.stats,meta.coins])")
                for k, title, n in (('13s', '길을 나서며', 1), ('10e', '그림자가 무너지다', 4), ('15e', '해가 다시 뜨다', 3)):
                    pg.evaluate("k=>document.querySelector('[data-story=\"'+k+'\"]').scrollIntoView({block:'center'})", k); y = pg.evaluate("()=>document.querySelector('#overlay').scrollTop"); press(f'[data-story="{k}"]'); pg.wait_for_timeout(900)
                    got = pg.evaluate("()=>[modal,document.querySelector('#storyHead').textContent,document.querySelector('#storyArt').classList.contains('ink')]"); seen = 0
                    if got != ['story', title, True]: fails.append(f'{w}×{h} {k} 다시 읽기: {got}')
                    while pg.evaluate("()=>modal") == 'story' and seen < 9: press('#storyNext'); seen += 1; pg.wait_for_timeout(450)
                    end = pg.evaluate("()=>[modal,codexTab,document.querySelector('#overlay').scrollTop,document.querySelectorAll('canvas[data-pic]').length]")
                    if seen != n or end[0] != 'codex' or end[1] != 'story' or abs(end[2] - y) > 2: fails.append(f'{w}×{h} {k} 덮은 뒤: {seen}쪽 {end} 자리 {y}')
                if pg.evaluate("()=>JSON.stringify([meta.story,meta.ending,meta.north,meta.stats,meta.coins])") != before: fails.append(f'{w}×{h} 다시 읽었더니 기록이 바뀜')
                press('#codexBack'); pg.wait_for_timeout(200)
                if pg.evaluate("()=>modal") != 'title': fails.append(f'{w}×{h} 돌아가기')
            if errs: fails.append(f'{w}×{h} 탭 오류 {errs[:2]}')
            c.close()
        # 실제로 눌러서 1막에서 2막까지
        WIN = "()=>{G.queue.length=0;G.mid=null;G.midDone=true;if(!G.boss)spawnBoss(curStg().boss,false);G.boss.ph=9;G.P.iframe=1e9;kill(G.boss);}"
        NOW = "()=>[modal,modal==='story'?document.querySelector('#storyLab').textContent+'·'+document.querySelector('#storyHead').textContent:'',G?G.stage:-1,G?+G.time.toFixed(3):0]"
        for w, h in ((390, 844), (844, 390), (1440, 900)):
            phone = h != 900; c, pg, errs = ctx_of(br, w, h, live=True, is_mobile=phone, has_touch=phone); press = pg.tap if phone else pg.click; nm = f'{w}×{h} 눌러 보기'
            def poke():   # 기다리지 않고 단추 자리를 바로 누름
                x, y = pg.evaluate("()=>{const r=document.querySelector('#storyNext').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];}"); (pg.touchscreen.tap if phone else pg.mouse.click)(x, y)
            def shot(k):
                if out: pg.wait_for_timeout(450); pg.screenshot(path=str(out / f'flow_{w}_{k}.png'))
            def read(want, k):
                try: pg.wait_for_function("()=>modal==='story'", timeout=15000)
                except Exception: fails.append(f'{nm} {want}: 책장이 안 뜸 {pg.evaluate(NOW)}'); return
                poke(); a = pg.evaluate(NOW)   # 열리자마자 누름
                if pg.evaluate("()=>document.querySelector('#ach').children.length"): fails.append(f'{nm} {want}: 과업 알림이 책장을 가림')
                if a[0] != 'story' or want not in a[1]: fails.append(f'{nm} {want}: 너무 일찍 눌렀는데 {a}')
                shot(k); pg.wait_for_timeout(700); b = pg.evaluate(NOW)
                if b[3] != a[3]: fails.append(f'{nm} {want}: 읽는 동안 시간이 흐름 {a[3]} → {b[3]}')
                if phone: poke()
                else: pg.keyboard.press('Enter')
                pg.wait_for_timeout(120)
                if pg.evaluate("()=>modal==='story'"): fails.append(f'{nm} {want}: 눌러도 안 넘어감')
                if k == '1e' and pg.evaluate("()=>document.querySelector('#ach').textContent").find('도깨비 방망이') < 0: fails.append(f'{nm} 덮은 뒤에 과업 알림이 안 돌아옴')
            pg.wait_for_timeout(400); press('#startBtn'); pg.wait_for_timeout(250); press('#goBtn')
            read('제1막한양 저잣거리·길을 나서며', '1s'); t0 = pg.evaluate(NOW); pg.wait_for_timeout(900); t1 = pg.evaluate(NOW)
            if t1[0] is not None or not t1[3] > t0[3]: fails.append(f'{nm} 첫 이야기 뒤 싸움이 안 움직임 {t0} {t1}')
            shot('play'); pg.evaluate("()=>{G.queue.length=0;if(modal)show(null);}"); pg.evaluate(WIN); read('제1막한양 저잣거리·평정 뒤', '1e'); seen = []
            for _ in range(24):   # 상자 · 레벨업 · 주막 · 갈림길을 눌러 넘긴다
                pg.wait_for_function("()=>!modal||modal==='story'||performance.now()>=armUntil&&performance.now()-turnAt>GHOST_MS"); m = pg.evaluate("()=>modal")   # 창이 바뀐 지 0.4초 안에 같은 자리를 누르면 버려지므로 사람처럼 기다린다
                if m == 'story' or m is None: break
                seen.append(m); b = {'chest': '#chestOk', 'tavern': '#tavGo', 'pick': '#pickCards button', 'levelup': '#luCards button', 'bless': '#blessCards button', 'adv': '#advCards button', 'petpick': '#petCards button'}.get(m)
                if not b: fails.append(f'{nm} 모르는 창 {m}'); break
                q = pg.locator(b).first; q.scroll_into_view_if_needed(); (q.tap if phone else q.click)()
            if [m for m in seen if m in ('chest', 'tavern', 'pick')] != ['chest', 'tavern', 'pick']: fails.append(f'{nm} 창의 차례 {seen}')
            read('제2막대숲 오솔길·길을 나서며', '2s'); pg.evaluate("()=>{G.queue.length=0;if(modal)show(null);}"); a = pg.evaluate(NOW); pg.wait_for_timeout(900); b = pg.evaluate(NOW)   # 밀린 레벨업 창은 치우고 본다
            if b[0] is not None or b[2] != 1 or not b[3] > a[3]: fails.append(f'{nm} 2막이 시작되지 않음 {b}')
            shot('act2')
            if pg.evaluate("()=>Object.keys(meta.story).sort().join()") != '1e,1s,2s': fails.append(f'{nm} 읽은 쪽 ' + pg.evaluate("()=>Object.keys(meta.story).join()"))
            if errs: fails.append(f'{nm} 오류 {errs[:2]}')
            c.close()
        # 덮인 책장 밑에서 드러난 단추
        for w, h, ys in ((667, 375, (.5,)), (740, 360, (.5,)), (667, 331, (.5,)), (320, 568, (.5,)), (932, 380, (.5,)), (390, 664, (.5, .85)), (375, 667, (.85,)), (844, 390, (.5,))):
            for fy in ys:
                for times in (1, 2):
                    c, pg, errs = ctx_of(br, w, h, live=True, is_mobile=True, has_touch=True); at = f'{w}×{h} 단추의 {fy} 자리를 {times}번'
                    pg.evaluate("()=>{selChar='seonbi';prep.mode='normal';begin();G.call=100;}"); pg.wait_for_timeout(750)
                    x, y = pg.evaluate("fy=>{const r=document.querySelector('#storyNext').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height*fy];}", fy)
                    for k in range(times): pg.touchscreen.tap(x, y); pg.wait_for_timeout(110)
                    pg.wait_for_timeout(350); v = pg.evaluate("()=>[modal,muted,Math.round(G.call)]")
                    if v != [None, False, 100]: fails.append(f'{at}: 밑의 단추가 눌림 (창 {v[0]} · 소리 끔 {v[1]} · 신내림 {v[2]})')
                    c.close()
        for w, h in ((390, 844), (667, 375)):
            c, pg, errs = ctx_of(br, w, h, live=True, is_mobile=True, has_touch=True)
            for k in ('3s', '6e', '9s'):
                pg.evaluate("()=>{for(const id in ACT_STORY)meta.story[id]=1;show(null);openCodex('title');document.querySelector('#tabStory').click();}"); pg.wait_for_timeout(500)
                pg.evaluate("k=>document.querySelector('[data-story=\"'+k+'\"]').scrollIntoView({block:'center'})", k); pg.tap(f'[data-story="{k}"]'); pg.wait_for_timeout(750)
                x, y = pg.evaluate("()=>{const r=document.querySelector('#storyNext').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];}")
                for _ in range(2): pg.touchscreen.tap(x, y); pg.wait_for_timeout(110)
                pg.wait_for_timeout(350); v = pg.evaluate("()=>modal")
                if v != 'codex': fails.append(f'{w}×{h} 「이야기」 탭 {k}: 두 번 눌러 덮었더니 다른 책장이 열림 ({v})')
            c.close()
        br.close()
    if fails: print(f'FAIL story ({len(fails)})\n  ' + '\n  '.join(fails[:400])); print('  ' + ' | '.join(note)); sys.exit(1)
    print('PASS story (' + ' | '.join(note) + ')')
if __name__ == '__main__': main()
