#!/usr/bin/env python3
"""v23.10 출정 준비 한 장: 여러 화면에서 재고, 손가락으로 눌러 본다(어둠 퇴마록 v0.64의 prep_fit.py에서 배움).
  python3 tests/browser/prep_fit.py [그림 둘 곳] [글꼴 도우미 realfont.py가 있는 곳]
  1) 서른두 가지 화면 × 두 언어 × 네 상황 × 모든 쪽: 화면이 늘 한 장, 「출정」 · 「돌아가기」 · 칸이 다 보이고 칸을 바꿔도 제자리, 글이 칸 밖으로 나가거나 잘리지 않음,
     누르는 것 높이 30 이상, 낙관이 글을 가리지 않음, 카드 사이에 빈자리 없음, 하나씩 골라도 카드가 움직이지 않음, 고르는 곳이 안에서 밀리는 것은 아주 낮은 화면뿐(INNER)이고 빈 곳으로는 밀리지 않음
  2) 카메라 자리와 아래 손잡이가 있는 아이폰: 그 자리에 아무것도 들어가지 않음
  3) 넓은 화면의 칸에 적히는 카드 이름: 석 장의 모든 짝이 두 줄 안에
  4) 풍경 위의 안내 글이 또렷함(밝기 견줌 4.5 이상)
  5) 눌러 보기: 고른 그대로 출정함 · 빠르게 두 번 눌러도 새로 나온 것이 눌리지 않음(「설화 출정」 → 설화, 「출정」 → 판의 단추, 설화 출정에서 나오기) · 마우스를 올려도 고른 것의 글이 읽힘 · 글자만 키워도 옆으로 밀리지 않음 · 고르는 곳을 밀어 둔 채 골라도 자리가 그대로이고 칸을 바꾸면 맨 위 ·
     「더 있음」 흐림은 밀 것이 남았을 때만(화면을 돌려도) · 차림을 고르면 머리 그림이 바뀌고 저장됨
재는 코드와 기준은 사파리 엔진으로 재는 prep_wk.py도 가져다 쓴다"""
import sys, pathlib, io
SIZES = ((320, 568), (360, 560), (360, 640), (360, 740), (375, 553), (375, 667), (390, 664), (390, 844), (412, 915), (430, 740), (430, 932), (600, 960),  # 세운 휴대폰
         (568, 320), (667, 331), (667, 375), (740, 360), (812, 325), (844, 340), (844, 390), (932, 430),  # 눕힌 휴대폰
         (768, 1024), (800, 600), (820, 1180), (960, 540), (1024, 600), (1024, 768), (1100, 500), (1280, 600), (1280, 720), (1366, 657), (1421, 618), (1920, 1080))  # 태블릿 · PC
# 고르는 곳이 안에서 밀려도 되는 아주 낮은 화면과 그 길이(점). 그 밖은 모두 0
INNER = {(320, 568): 110, (360, 560): 90, (375, 553): 95, (568, 320): 190, (667, 331): 75, (667, 375): 30, (960, 540): 20}
# 카메라 자리(안전 여백)가 있는 아이폰: 이름, 너비, 높이, 위 · 오른쪽 · 아래 · 왼쪽
SAFE = (('14 사파리 눕힘', 844, 340, 0, 47, 21, 47), ('15 Pro 사파리 눕힘', 852, 343, 0, 59, 21, 59), ('15 Pro Max 사파리 눕힘', 932, 380, 0, 59, 21, 59), ('14 앱 눕힘', 844, 390, 0, 47, 21, 47),
        ('15 Pro 앱 눕힘', 852, 393, 0, 59, 21, 59), ('14 앱 세움', 390, 844, 47, 0, 34, 0), ('15 Pro 앱 세움', 393, 852, 59, 0, 34, 0), ('13 mini 앱 세움', 375, 812, 50, 0, 34, 0))
TILES = ('mode', 'diff', 'curse', 'ks', 'pae', 'hyung')
# 처음 하는 사람(new) · 다 열고 글이 가장 긴 것들을 고른 사람(all) · 무료 플레이의 원정(rush) · 설화 출정(tale)
SET = """k=>{selChar='seonbi';prepTab='mode';meta.unl=meta.unl.filter(u=>!u.startsWith('card:'));meta.curseMax=0;meta.stats.clears=0;meta.hub.ks=null;for(const id in NPCS)meta.hub.aff[id]=0;meta.tale.frag={woochi:0,jiha:0,bari:0};meta.tale.done={};meta.tale.skin={};
 Object.assign(prep,{cards:[],hyung:[],curse:0,diff:'normal',mode:'normal',tale:null});FULL_LOADED=null;
 if(k!=='new'){for(const id in CARDS)meta.unl.push('card:'+id);meta.curseMax=10;meta.stats.clears=1;for(const id in NPCS)meta.hub.aff[id]=5;for(const id of TALE_IDS){meta.tale.frag[id]=3;meta.tale.done[id]={best:1234,n:12}}
  Object.assign(prep,{cards:['samjae','cheoneul','munchang'],hyung:['sangmun','wonjin','gwimun'],curse:10,diff:'hard',mode:k==='all'?'normal':k,tale:'bari'});meta.hub.ks='bangul';meta.tale.skin.seonbi='jjok';if(k!=='rush')FULL_LOADED=FULL_HASH}
 openPrep();document.getElementById('ach').style.display='none'}"""
OPEN = "k=>{const b=document.getElementById('ptab-'+k);if(!b)throw Error('칸이 없음: '+k);b.click()}"
MEAS = r"""()=>{const o=document.querySelector('#overlay'),P=document.querySelector('#prepPanes'),H=o.clientHeight,W=o.clientWidth,q=s=>[...document.querySelectorAll(s)],R=e=>e.getBoundingClientRect(),bad=[];
 const vis=e=>e.checkVisibility({visibilityProperty:true})&&R(e).width>0,name=e=>(e.id||(e.closest('button')||{}).id||e.className||e.tagName)+' '+e.textContent.trim().slice(0,14),lines=e=>{const g=document.createRange();g.selectNodeContents(e);return [...g.getClientRects()]};
 const pane=q('#prep .ppane').filter(vis),fix=[...q('#prepTabs button'),...q('#ptab-skin'),document.querySelector('#prepBack'),document.querySelector('#goBtn')];
 for(const e of fix){const r=R(e),x=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);if(r.top<-.5||r.bottom>H+.5||r.left<-.5||r.right>W+.5||!(x&&e.contains(x)))bad.push('안 보임 '+name(e))}
 for(const e of q('#prep button').filter(vis))if(R(e).height<29.5)bad.push('낮은 단추 '+name(e)+' '+Math.round(R(e).height));
 // 누르는 것 뒤로 풍경이 비치지 않는다(글과 섞인다. v23.9의 약속)
 for(const e of q('#prep button').filter(vis)){const s=getComputedStyle(e),a=s.backgroundColor.match(/[\d.]+/g).map(Number)[3];if(s.backgroundImage==='none'&&a!==undefined&&a<1)bad.push('풍경이 비치는 단추 '+name(e)+' '+a)}
 // 글: 제 칸 안에 있고 잘리지 않는다
 for(const e of q('#prep button,#prep p').filter(vis))if(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+3)bad.push('넘침 '+name(e)+` ${e.scrollWidth}/${e.clientWidth} ${e.scrollHeight}/${e.clientHeight}`);
 for(const e of q('#prep b,#prep small,#prep span,#prep em,#prep i,#prep u').filter(vis)){const b=e.closest('button');if(!b||getComputedStyle(b).fontSize==='0px')continue;const a=R(b);for(const r of lines(e))if(r.width>1&&(r.left<a.left+1||r.right>a.right-1||r.top<a.top-1.5||r.bottom>a.bottom+1.5)){bad.push('칸 밖 '+name(e)+` ${Math.round(r.right-a.right)} ${Math.round(r.bottom-a.bottom)}`);break}
  if(e.tagName==='U'&&e.scrollHeight>e.clientHeight+2)bad.push('이름이 잘림 '+name(e))}
 // 낙관(고른 카드의 ::after)이 글을 가리지 않는다
 for(const b of q('.pcs button[aria-pressed="true"]').filter(vis)){const s=getComputedStyle(b,'::after'),a=R(b);if(s.content==='none'){bad.push('낙관이 없음 '+b.id);continue}const w=parseFloat(s.width),h=parseFloat(s.height),x=a.right-parseFloat(s.right)-w,y=a.top+parseFloat(s.top);
  for(const e of b.children)if(e.tagName!=='IMG')for(const r of lines(e))if(r.right>x+1&&r.left<x+w-1&&r.bottom>y+1&&r.top<y+h-2.5){bad.push('낙관이 글을 가림 '+name(e));break}}
 // 카드 사이에 빈자리가 없다 · 밀린다면 보는 쪽의 끝이 정말 아래에 있다(안 보이는 긴 쪽 때문에 빈 곳으로 밀리지 않는다)
 for(const L of q('#prep .pcs').filter(vis)){if(L.id==='skinList')continue;const s=getComputedStyle(L),C=s.gridTemplateColumns.split(' ').length,g=parseFloat(s.columnGap)||0,cw=(L.clientWidth-g*(C-1))/C,B=[...L.children],row=new Set(B.map(e=>Math.round(R(e).top))).size,u=B.reduce((n,e)=>n+Math.round((R(e).width+g)/(cw+g)),0);if(u!==row*C)bad.push(`빈자리 ${L.id} ${u}/${row*C}`)}
 if(pane[0]&&P.scrollHeight-P.clientHeight>3){const e=Math.max(...[...pane[0].querySelectorAll('button')].map(x=>R(x).bottom))+P.scrollTop;if(e+parseFloat(getComputedStyle(P).paddingBottom)<=R(P).bottom+1)bad.push('빈 곳으로 밀림 +'+(P.scrollHeight-P.clientHeight))}
 const T=lines(document.querySelector('#prepTitle')),bk=R(document.querySelector('#prepBack')),wh=document.querySelector('#prepWho').firstElementChild;if(T.length!==1||T[0].left<bk.right+2||wh&&T[0].right>R(wh).left-2)bad.push('제목이 옆과 붙음 '+T.map(r=>Math.round(r.left)+'~'+Math.round(r.right)));
 return {full:o.scrollHeight-H,wide:o.scrollWidth-W+P.scrollWidth-P.clientWidth,panes:pane.map(p=>p.id),inner:P.scrollHeight-P.clientHeight,at:fix.map(e=>{const r=R(e);return [e.id,...[r.left,r.top,r.right,r.bottom].map(v=>Math.round(v))]}),bad:[...new Set(bad)],top:P.scrollTop}}"""
# 넓은 화면의 칸에 적히는 카드 이름: 석 장까지의 모든 짝이 두 줄 안에
NAMES = r"""()=>{const C=(L,n)=>n?L.flatMap((x,i)=>C(L.slice(i+1),n-1).map(r=>[x,...r])):[[]],bad=[];let n=0;const h=document.getElementById('ptab-mode').offsetHeight;
 for(const [k,key,T] of [['pae','cards',CARDS],['hyung','hyung',HYUNG]])for(const m of [1,2,3])for(const c of C(Object.keys(T),m)){prep[key]=c;renderPrep();n++;const t=document.getElementById('ptab-'+k),u=t.querySelector('u');
  if(!u||!u.checkVisibility()||u.scrollHeight>u.clientHeight+2||u.scrollWidth>u.clientWidth+1||t.offsetHeight!==h||t.scrollWidth>t.clientWidth+1)bad.push((u?u.textContent:'이름 없음')+` ${u&&u.scrollHeight}/${u&&u.clientHeight} ${t.offsetHeight}/${h}`)}
 return {n,bad}}"""
# 하나씩 골라 가는 동안 카드가 손가락 밑에서 움직이는지: 쪽마다 셋을 차례로 고르며 모든 카드의 위쪽 자리를 견준다
SHIFT = """()=>{Object.assign(prep,{cards:[],hyung:[],curse:0,diff:'normal',mode:'normal'});meta.hub.ks=null;renderPrep();const o=[];
 for(const [k,L] of [['pae',['gilil','samjae','cheonsal']],['hyung',['gosin','yangin','wonjin']],['ks',['buchae','gukja','none']],['curse',['1','10','0']],['diff',['easy','normal','hard']]]){document.getElementById('ptab-'+k).click();const at=()=>[...document.querySelectorAll('#'+k+'List button')].map(e=>Math.round(e.getBoundingClientRect().top));let a=at(),m=0;
  for(const i of L){document.getElementById(k+'-'+i).click();const b=at();m=Math.max(m,...a.map((v,j)=>Math.abs(v-b[j])));a=b}if(m)o.push(k+' '+m)}return o.join(', ')}"""
def judge(at, r, first, inner):
    """한 번 잰 것에서 어긋난 것을 글로 모은다. first = 같은 상황에서 처음 연 쪽의 단추 자리, inner = 안에서 밀려도 되는 길이"""
    out = [f'{at}: {b}' for b in r['bad']]
    if r['full'] > 1: out.append(f"{at}: 화면이 한 장을 넘음 +{r['full']}")
    if r['wide'] > 0: out.append(f"{at}: 옆으로 넘침 +{r['wide']}")
    if len(r['panes']) != 1: out.append(f"{at}: 보이는 쪽이 하나가 아님 {r['panes']}")
    if r['inner'] > inner + 1: out.append(f"{at}: 고르는 곳이 안에서 밀림 +{r['inner']} (기준 {inner})")
    if r['top'] != 0: out.append(f"{at}: 맨 위에서 열리지 않음 {r['top']}")
    if first != r['at']: out.append(f"{at}: 칸을 바꾸니 단추가 움직임 {[(a, b) for a, b in zip(first, r['at']) if a != b][:2]}")
    return out
def panes(st): return ('mode', 'tale') if st == 'tale' else TILES + (() if st == 'new' else ('skin',))
def main():
    from playwright.sync_api import sync_playwright
    from PIL import Image
    out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/prep_fit'); out.mkdir(parents=True, exist_ok=True)
    real = None
    if len(sys.argv) > 2: sys.path.insert(0, sys.argv[2]); import realfont; real = realfont.real
    more = 0 if real else 60  # 화면 글꼴을 못 받으면 넓은 대신 글꼴로 재어 몇 줄이 더 접힌다. 정확한 자는 글꼴 도우미가 있을 때
    game = (pathlib.Path(__file__).resolve().parents[2] / 'index.html').as_uri(); fails, errs = [], []
    def ok(c, m):
        if not c: fails.append(m)
    def page(br, loc, w, h, safe=None):
        mob = w < 700 or h < 500 or bool(safe)
        c = br.new_context(locale=loc, viewport={'width': w, 'height': h}, is_mobile=mob, has_touch=mob, service_workers='block')
        if real: real(c)
        else: c.route('**/fonts.g*/**', lambda r: r.abort())
        g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e)[:200])); g.goto(game); g.wait_for_timeout(900 if real else 400)
        if safe: c.new_cdp_session(g).send('Emulation.setSafeAreaInsetsOverride', {'insets': dict(zip(('top', 'right', 'bottom', 'left'), safe))}); g.wait_for_timeout(60)
        return c, g
    def look(g, at, inner, shot=None):
        n = 0; stay = {}
        for st in ('new', 'all', 'rush', 'tale'):
            g.evaluate(SET, st); first = None
            for k in panes(st):
                g.evaluate(OPEN, k); g.wait_for_timeout(20); r = g.evaluate(MEAS); first = first or r['at']; n += 1
                fails.extend(judge(f'{at} {st}/{k}', r, first, inner))
                if st != 'new': stay[st] = [x for x in r['at'] if x[0] in ('prepBack', 'goBtn')]
                if shot and st in ('new', 'all', 'tale'): g.screenshot(path=str(out / f'{shot}_{st}_{k}.png'))
        for t in ('woochi', 'jiha'):  # 칸에 적히는 설화의 이름 셋 모두(위에서는 바리공주)
            g.evaluate("t=>{prep.tale=t;renderPrep()}", t); r = g.evaluate(MEAS); n += 1; fails.extend(judge(f'{at} tale/{t}', r, first, inner))
        v = g.evaluate(SHIFT); ok(not v, f'{at}: 고르는 동안 카드가 움직임 {v}')
        ok(stay['all'] == stay['rush'] == stay['tale'], f"{at}: 출정 방식을 바꾸니 「출정」이나 「돌아가기」가 움직임 {stay['all']} → {stay['tale']}")  # 설화 출정에서 칸이 둘로 줄어도
        return n
    with sync_playwright() as p:
        br = p.chromium.launch(); n = 0; low = 99
        # 1) 화면 크기
        for loc in ('ko-KR', 'zh-CN'):
            for w, h in SIZES:
                c, g = page(br, loc, w, h); n += look(g, f'{loc[:2]} {w}×{h}', INNER.get((w, h), 0) + more, f'{loc[:2]}_{w}x{h}' if (w, h) in ((390, 664), (360, 640), (844, 390), (1280, 720)) else None)
                # 3) 넓은 화면의 카드 이름
                if w >= 720 and h > 520:
                    g.evaluate(SET, 'all'); r = g.evaluate(NAMES); ok(r['n'] == 294 and not r['bad'], f"{loc[:2]} {w}×{h} 카드 이름 {r['n']}짝 가운데 {len(r['bad'])}: {r['bad'][:3]}")
                c.close()
        # 2) 아이폰의 안전 여백
        for name, w, h, *s in SAFE:
            for loc in ('ko-KR', 'zh-CN'):
                c, g = page(br, loc, w, h, s); at = f'{loc[:2]} 아이폰 {name}'; n += look(g, at, more)
                r = g.evaluate("()=>[...document.querySelectorAll('#prep button,#prep p,#prep h2')].filter(e=>e.checkVisibility({visibilityProperty:true})&&e.getBoundingClientRect().width).map(e=>{const r=e.getBoundingClientRect();return [r.top,r.right,r.bottom,r.left]})")
                ok(min(x[0] for x in r) >= s[0] - .5 and max(x[1] for x in r) <= w - s[1] + .5 and max(x[2] for x in r) <= h - s[2] + .5 and min(x[3] for x in r) >= s[3] - .5, f'{at}: 안전 여백으로 들어감')
                # 눕힌 아이폰의 사파리는 세운 너비보다 넓은 글을 스스로 키운다(13점 → 23점쯤). 크롬 엔진은 그러지 않으므로 끄는 규칙이 걸려 있는지를 본다
                v = g.evaluate("()=>getComputedStyle(document.querySelector('#prep')).webkitTextSizeAdjust"); ok(v == '100%', f'{at}: 브라우저가 글을 스스로 키울 수 있음 {v}'); c.close()
        # 4) 풍경 위의 안내 글
        lum = lambda q: sum(k * (v / 3294.6 if v <= 10.31 else ((v / 255 + .055) / 1.055) ** 2.4) for k, v in zip((.2126, .7152, .0722), q))
        for w, h in ((390, 664), (390, 844), (844, 390), (1280, 720)):
            c, g = page(br, 'ko-KR', w, h); g.add_style_tag(content='.t-off #prep *{color:transparent!important;text-shadow:none!important}')
            for k in ('curse', 'ks', 'pae', 'hyung', 'skin'):
                g.evaluate(SET, 'all'); g.evaluate(OPEN, k)
                L = g.evaluate("()=>[...document.querySelectorAll('#prep .ppane p,#prep .ppane p b,#prepTitle')].filter(e=>e.checkVisibility({visibilityProperty:true})).map(e=>{const r=document.createRange();r.selectNodeContents(e);const b=r.getBoundingClientRect();return {n:e.textContent.slice(0,12),x:b.left,y:b.top,w:b.width,h:b.height,c:getComputedStyle(e).color.match(/[\\d.]+/g).map(Number)}})")
                g.evaluate("()=>document.body.classList.add('t-off')"); im = Image.open(io.BytesIO(g.screenshot())).convert('RGB'); g.evaluate("()=>document.body.classList.remove('t-off')")
                ok(len(L) > 1, f'{w}×{h} {k}: 안내 글이 없음')
                for t in L:
                    px = sorted(lum(q) for q in im.crop((int(t['x']), int(t['y']), int(t['x'] + t['w']), int(t['y'] + t['h']))).get_flattened_data()); v = (lum(t['c']) + .05) / (px[int(len(px) * .95)] + .05); low = min(low, v)
                    ok(v >= 4.5, f"{w}×{h} {k}: 풍경 위의 글이 흐림 「{t['n']}」 {v:.1f}")
            c.close()
        # 5) 눌러 보기
        FREE = "()=>{Object.assign(prep,{cards:[],hyung:[],curse:0,diff:'normal',mode:'normal',tale:'woochi'});meta.hub.ks=null;meta.tale.skin={};prepTab='mode';openPrep()}"
        for w, h in ((390, 664), (844, 390), (1280, 720)):
            c, g = page(br, 'ko-KR', w, h); at = f'{w}×{h} 눌러 보기'; mob = w < 700 or h < 500
            tap = lambda s: (g.tap if mob else g.click)(s)
            g.evaluate(SET, 'all'); g.evaluate(FREE)
            for k, ids in (('mode', ['mode-rush']), ('diff', ['diff-easy']), ('curse', ['curse-6']), ('ks', ['ks-gukja']), ('pae', ['pae-samjae', 'pae-gilil', 'pae-hongsu', 'pae-gilil', 'pae-cheonsal']), ('hyung', ['hyung-gosin', 'hyung-yangin'])):
                tap('#ptab-' + k)
                for i in ids: tap('#' + i)
                on = g.evaluate("k=>[...document.querySelectorAll(`#${k}List [aria-pressed=\"true\"]`)].map(b=>b.id).join()", k); want = {'pae': 'pae-hongsu,pae-samjae,pae-cheonsal'}.get(k, ','.join(ids)); ok(on == want, f'{at} {k}: 눌린 모습 {on} (기대 {want})')
            v = g.evaluate("()=>[...document.querySelectorAll('#prepTabs .ptab')].map(b=>(b.querySelector('u')||b.querySelector('b')).textContent+(b.classList.contains('on')?'*':'')).join('|')"); ok(v == '퇴마 원정*|쉬움*|6*|놋 국자*|삼재 · 홍수 · 천살*|고신살 · 양인살*', f'{at}: 칸의 값 {v}')
            g.wait_for_timeout(450); tap('#goBtn'); g.wait_for_timeout(200); v = g.evaluate("()=>G&&[G.mode,G.diff,G.curse,G.ks,G.cards.join(),G.hyung.join()].join('|')"); ok(v == 'rush|easy|6|gukja|samjae,hongsu,cheonsal|gosin,yangin', f'{at}: 출정에 넘어간 것 {v}')
            # 빠르게 두 번: 「설화 출정」 카드 자리에 새로 나온 설화가 눌리면 안 된다. 천천히 누르면 눌린다
            for fx, fy in ((.3, .2), (.5, .5), (.7, .85)):
                g.evaluate("()=>{G=null;show('title')}"); g.evaluate(FREE); g.wait_for_timeout(450); b = g.locator('#mode-tale').bounding_box(); x, y = b['x'] + b['width'] * fx, b['y'] + b['height'] * fy; hit = lambda: g.touchscreen.tap(x, y) if mob else g.mouse.click(x, y)
                hit(); g.wait_for_timeout(110); hit(); g.wait_for_timeout(60); under = g.evaluate("([x,y])=>{const e=document.elementFromPoint(x,y).closest('.pcs button');return e?e.id:''}", [x, y]); v = g.evaluate("()=>prepTab+' '+prep.tale"); ok(v == 'tale woochi', f'{at}: 「설화 출정」을 빠르게 두 번 → {v} (밑에 있던 것 {under}, {fx} {fy})')
                g.wait_for_timeout(450); hit(); v = g.evaluate("()=>'tale-'+prep.tale"); ok(not under or v == under, f'{at}: 한참 뒤에 누른 것이 안 눌림 {v} {under}')
            # 「출정」을 빠르게 두 번: 둘째 누름이 막 시작한 판의 단추(소리 · 상태 · 정지)를 누르면 안 된다. 어느 자리를 눌러도
            for f in (.1, .3, .5, .63, .8, .93):
                g.evaluate("()=>{G=null;muted=false;document.querySelector('#hud').hidden=document.querySelector('#hudbtns').hidden=true;show('title')}"); g.evaluate(FREE); g.wait_for_timeout(450); b = g.locator('#goBtn').bounding_box(); x, y = b['x'] + b['width'] * f, b['y'] + b['height'] / 2; hit = lambda: g.touchscreen.tap(x, y) if mob else g.mouse.click(x, y)
                hit(); g.wait_for_timeout(110); hit(); g.wait_for_timeout(120); v = g.evaluate("()=>[!!G,modal||'',muted].join()"); ok(v == 'true,story,false', f'{at}: 「출정」의 {f} 자리를 빠르게 두 번 → 판 · 열린 창 · 소리 끔 {v}')   # v23.13 첫 이야기가 떠 있어야 한다: 둘째 누름이 책장을 넘기지 않고, 정지나 소리 단추도 누르지 않음
            g.evaluate("()=>{G=null;document.querySelector('#hud').hidden=document.querySelector('#hudbtns').hidden=true}")
            # 설화 출정에서 나올 때 빠르게 두 번: 칸이 한 줄에서 두 줄이 되며 카드가 내려와도 고른 것이 그대로
            for m, f in (('rush', .3), ('rush', .5), ('normal', .3), ('normal', .7)):
                g.evaluate("()=>show('title')"); g.evaluate(FREE); g.evaluate("()=>{prep.mode='tale';renderPrep()}"); g.wait_for_timeout(450); b = g.locator('#mode-' + m).bounding_box(); x, y = b['x'] + b['width'] * .5, b['y'] + b['height'] * f; hit = lambda: g.touchscreen.tap(x, y) if mob else g.mouse.click(x, y)
                hit(); g.wait_for_timeout(110); hit(); g.wait_for_timeout(60); v = g.evaluate("()=>prep.mode+' '+prepTab"); ok(v == m + ' mode', f'{at}: 설화 출정에서 「{m}」의 {f} 자리를 빠르게 두 번 → {v}')
            # 마우스를 올려 두어도 고른 것의 글이 읽힌다
            if not mob:
                for k, q in (('skin', '#ptab-skin'), ('pae', '#ptab-pae'), ('pae', '#pae-samjae'), ('curse', '#curse-6')):
                    g.evaluate(SET, 'all'); g.evaluate("()=>{prep.curse=6;renderPrep()}"); g.evaluate(OPEN, k); g.hover(q); g.wait_for_timeout(60)
                    v = g.evaluate("""q=>{const b=document.querySelector(q),c=s=>s.match(/[\\d.]+/g).slice(0,3).map(Number),L=v=>{const [r,g,b]=v.map(x=>(x/=255)<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b},s=getComputedStyle(b),m=s.backgroundImage.match(/rgb[^)]*\\)/),B=L(c(m?m[0]:s.backgroundColor));
                      return Math.min(...[...b.querySelectorAll('small,b,span,i')].filter(e=>e.checkVisibility()&&e.textContent.trim()).map(e=>{const T=L(c(getComputedStyle(e).color));return (Math.max(T,B)+.05)/(Math.min(T,B)+.05)}))}""", q); ok(v >= 4.5, f'{at}: 고른 {q}에 마우스를 올리면 글이 흐림 {v:.1f}')
                g.mouse.move(5, 5)
            # 차림
            g.evaluate("()=>show('title')"); g.evaluate(FREE); g.wait_for_timeout(450); a = g.evaluate("()=>document.querySelector('#prepWho img').src"); tap('#ptab-skin'); tap('#skin-jjok')
            v = g.evaluate("a=>[document.querySelector('#prepWho img').src!==a,meta.tale.skin.seonbi,JSON.parse(localStorage.getItem(SAVE_KEY)).tale.skin.seonbi,document.querySelector('#ptab-skin').className].join('|')", a); ok(v == 'true|jjok|jjok|pwho on', f'{at}: 차림을 고름 {v}')
            # 돌아갔다 와도 마지막에 본 칸
            tap('#ptab-ks'); tap('#prepBack'); g.wait_for_timeout(450); ok(g.evaluate("modal==='title'"), f'{at}: 돌아가기'); tap('#startBtn'); g.wait_for_timeout(80); ok(g.evaluate("modal==='prep'&&prepTab==='ks'"), f'{at}: 다시 열면 마지막에 본 칸'); c.close()
        # 글자만 키워 쓰는 사람: 제목과 칸의 글이 길어져도 차림 단추와 칸이 제자리에 있다(넘치면 줄임표)
        for w, h in ((390, 664), (844, 390), (1280, 720)):
            c, g = page(br, 'ko-KR', w, h); g.evaluate(SET, 'all'); a = g.evaluate(MEAS)['at']; g.evaluate("()=>{for(const e of document.querySelectorAll('#prepTitle,#prepTabs b'))e.style.fontSize=parseFloat(getComputedStyle(e).fontSize)*1.5+'px'}"); b = g.evaluate(MEAS)['at']
            d = [(x, y) for x, y in zip(a, b) if x[1::2] != y[1::2]]; ok(not d, f'{w}×{h}: 글자를 키우니 옆으로 밀림 {d[:2]}')
            v = g.evaluate("()=>{const R=e=>e.getBoundingClientRect(),t=R(document.querySelector('#prepTitle')),o=[];for(const e of document.querySelectorAll('#prepTitle,#prepTabs b'))if(e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).textOverflow!=='ellipsis')o.push('줄임표 없이 넘침 '+(e.id||e.closest('button').id));if(t.right>R(document.querySelector('#ptab-skin')).left+1||t.left<R(document.querySelector('#prepBack')).right-1)o.push('제목');for(const e of document.querySelectorAll('#prepTabs b'))if(R(e).right>R(e.closest('button')).right+1)o.push(e.closest('button').id);return o.join()}"); ok(not v, f'{w}×{h}: 글자를 키우니 옆을 덮음 {v}'); c.close()
        # 밀리는 화면: 밀어 둔 자리, 「더 있음」 흐림, 화면을 돌림
        c, g = page(br, 'ko-KR', 375, 553); g.evaluate(SET, 'all'); g.evaluate(FREE); P = "()=>{const p=document.querySelector('#prepPanes');return [Math.round(p.scrollTop),Math.round(p.scrollHeight-p.clientHeight),p.classList.contains('more')]}"
        g.tap('#ptab-pae'); g.wait_for_timeout(80); t = g.evaluate(P); ok(t[0] == 0 and t[1] > 30 and t[2], f'375×553: 처음에는 맨 위이고 아래가 더 있음 {t}')
        g.evaluate("()=>{document.querySelector('#prepPanes').scrollTop=9999}"); g.wait_for_timeout(80); t = g.evaluate(P); ok(t[0] == t[1] and not t[2], f'375×553: 끝까지 밀면 흐림이 없음 {t}')
        g.tap('#pae-cheonsal'); g.wait_for_timeout(80); u = g.evaluate(P); ok(u == t and g.get_attribute('#pae-cheonsal', 'aria-pressed') == 'true', f'375×553: 밀어 둔 채 골라도 그 자리 {t} → {u}')
        g.tap('#ptab-hyung'); g.wait_for_timeout(80); ok(g.evaluate(P)[0] == 0, '375×553: 칸을 바꾸면 맨 위'); g.tap('#ptab-pae'); g.wait_for_timeout(80); t = g.evaluate(P); ok(t[0] == 0 and t[2], f'375×553: 돌아와도 맨 위 {t}')
        for w, h, more_ in ((390, 844, False), (375, 553, True), (667, 331, True), (844, 390, False), (360, 560, True)):
            g.set_viewport_size({'width': w, 'height': h}); g.wait_for_timeout(150); t = g.evaluate(P); r = g.evaluate(MEAS); ok(t[2] == more_ or bool(more), f'화면을 {w}×{h}로 돌림: 「더 있음」 {t}'); ok(r['full'] <= 1 and not r['bad'], f"화면을 {w}×{h}로 돌림: +{r['full']} {r['bad'][:2]}")
        g.tap('#ptab-pae'); g.evaluate("()=>{document.querySelector('#prepPanes').scrollTop=9999}"); g.wait_for_timeout(60); g.tap('#ptab-curse'); g.wait_for_timeout(80); t = g.evaluate(P); ok(t[0] == 0 and (t[1] > 0 and t[2] or bool(more)), f'360×560: 밀리는 쪽에서 밀리는 쪽으로 바꿔도 맨 위 {t}')
        c.close(); br.close()
    bad = list(dict.fromkeys(fails)) + ['오류 ' + e for e in dict.fromkeys(errs)]
    print(('FAIL' if bad else 'PASS') + f' prep_fit (화면 {len(SIZES)}가지 · 아이폰 {len(SAFE)}가지 × 두 언어, {n}쪽 · 풍경 위의 글 {low:.1f} 대 1부터)'); print('\n'.join(bad[:60])); sys.exit(bool(bad))
if __name__ == '__main__': main()
