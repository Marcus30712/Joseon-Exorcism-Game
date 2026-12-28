#!/usr/bin/env python3
"""v23.17 수련 도장(공통 · 개별): 여러 화면에서 재고 실제로 눌러 본다. 값과 효과가 옳은지는 단위 시험 own_training.
  python3 tests/browser/shop_fit.py [그림 둘 곳] [글꼴 도우미 realfont.py가 있는 곳]
  1) 화면 서른두 가지와 아이폰 여덟 가지 × 두 언어 × (공통 · 퇴마사 일곱 × 안 배움 · 배우는 중 · 비전이 열림): 옆으로 안 넘침, 글이 카드 밖으로 안 나감, 단추가 글을 안 가림,
     누르는 것 높이 24 이상, 탭과 얼굴이 제자리, 세로로 긴 화면(폭 360~480, 높이 780부터)과 PC에서는 한 장
  2) 실제로 누르기: 탭 → 얼굴 → 사기 → 출정하면 상태창에 보임. 공통 수련의 갑·을도 예전처럼
재는 코드는 사파리 엔진으로 재는 shop_wk.py도 쓴다"""
import sys, pathlib
from prep_fit import SIZES, SAFE
READY = """()=>{fullOn=()=>true;meta.set.story='off';const s=document.createElement('style');s.textContent='#ach{display:none!important}';document.head.append(s);for(const c in CHARS)if(!meta.unl.includes('char:'+c))meta.unl.push('char:'+c);
 window.__shop=(t,c,l,coins)=>{meta.coins=coins==null?12345:coins;meta.up={hp:3,might:5,spd:1,xp:2};meta.ps={[c]:l||{a:0,b:0,c:0}};shopTab=t;psSel=c;renderShop();show('shop')}}"""
MEAS = r"""()=>{const o=document.querySelector('#overlay'),S=document.querySelector('#shop'),R=e=>e.getBoundingClientRect(),O=[];
 const one=(at)=>{const bad=[],Q=[...S.querySelectorAll('.it,.psg button,.settabs button,.shead,.lede')].filter(e=>e.checkVisibility());
  for(const b of Q){const a=R(b);for(const e of b.children.length?b.querySelectorAll('b,i,p,small,.psk,.pips,h2,button'):[b]){if(!e.checkVisibility()||(e.tagName==='BUTTON'&&e!==b&&e.children.length>1))continue;const g=document.createRange();g.selectNodeContents(e);for(const r of g.getClientRects())if(r.width>1&&(r.left<a.left-.5||r.right>a.right+.5||r.top<a.top-2||r.bottom>a.bottom+2)){bad.push('칸 밖 '+e.textContent.trim().slice(0,16));break}}}
  for(const b of S.querySelectorAll('.it')){const k=b.querySelector(':scope>button'),q=R(k);for(const e of b.querySelectorAll('.cm b,.cm p,.cm .pips,.cm .psk')){const g=document.createRange();g.selectNodeContents(e);if([...g.getClientRects()].some(r=>r.right>q.left+.5&&r.left<q.right&&r.bottom>q.top+.5&&r.top<q.bottom-.5)){bad.push('단추가 글을 가림 '+e.textContent.slice(0,14));break}}}
  for(const b of S.querySelectorAll('button'))if(b.checkVisibility()&&R(b).height<23.5)bad.push('낮은 단추 '+b.textContent.trim().slice(0,12)+' '+Math.round(R(b).height));
  const y=e=>Math.round(R(document.querySelector(e)).top+o.scrollTop);
  O.push({at,full:o.scrollHeight-o.clientHeight,wide:o.scrollWidth-o.clientWidth,bad:[...new Set(bad)],tab:y('#tabShopC'),who:document.querySelector('#psWho').hidden?null:y('#psWho')})};
 __shop('c','seonbi');one('공통');for(const c in CHARS)for(const [n,l] of [['처음',{a:0,b:0,c:0}],['배우는 중',{a:2,b:1,c:0}],['비전',{a:3,b:3,c:0}],['다 배움',{a:3,b:3,c:1}]]){__shop('p',c,l);one(c+' '+n)}return O}"""
def judge(at, L, one):
    out = [f"{at} {r['at']}: {b}" for r in L for b in r['bad']] + [f"{at} {r['at']}: 옆으로 넘침 +{r['wide']}" for r in L if r['wide'] > 0]
    if one is not None: out += [f"{at} {r['at']}: 한 장을 넘음 +{r['full']}" for r in L if r['full'] > one]
    if len({r['who'] for r in L if r['who'] is not None}) > 1: out.append(f"{at}: 퇴마사를 바꾸니 얼굴이 움직임 {sorted({r['who'] for r in L if r['who'] is not None})}")
    if len({r['tab'] for r in L}) > 1: out.append(f"{at}: 탭을 바꾸니 탭이 움직임 {sorted({r['tab'] for r in L})}")
    return out
def onepage(w, h): return (360 <= w <= 480 and h >= 780) or (w >= 1024 and h >= 700)
def main():
    from playwright.sync_api import sync_playwright
    out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/shop_fit'); out.mkdir(parents=True, exist_ok=True); real = None
    if len(sys.argv) > 2: sys.path.insert(0, sys.argv[2]); import realfont; real = realfont.real
    game = (pathlib.Path(__file__).resolve().parents[2] / 'index.html').as_uri(); fails, errs, n = [], [], 0
    ok = lambda c, m: c or fails.append(m)
    with sync_playwright() as p:
        br = p.chromium.launch()
        def page(loc, w, h, safe=None):
            mob = w < 700 or h < 500 or bool(safe); c = br.new_context(locale=loc, viewport={'width': w, 'height': h}, is_mobile=mob, has_touch=mob, service_workers='block')
            if real: real(c)
            else: c.route('**/fonts.g*/**', lambda r: r.abort())
            g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e)[:200])); g.goto(game)
            if safe: c.new_cdp_session(g).send('Emulation.setSafeAreaInsetsOverride', {'insets': dict(zip(('top', 'right', 'bottom', 'left'), safe))})
            g.wait_for_timeout(700 if real else 400); g.evaluate(READY); return c, g, mob
        for lang, loc in (('ko', 'ko-KR'), ('zh', 'zh-CN')):
            for name, w, h, safe in [(f'{w}x{h}', w, h, None) for w, h in SIZES] + [(a, b, c, d) for a, b, c, *d in SAFE]:
                c, g, _ = page(loc, w, h, safe); g.evaluate("()=>__shop('p','seonbi',{a:2,b:1,c:0})"); g.wait_for_timeout(120); g.evaluate('()=>document.fonts.ready.then(()=>1)')
                L = g.evaluate(MEAS); n += len(L); fails.extend(judge(f'{lang} {name}', L, (1 if real else 60) if onepage(w, h) and not safe else None))
                if (w, h) in ((320, 568), (390, 844), (844, 390), (768, 1024), (1280, 720)):
                    for k, js in (('공통', "()=>__shop('c','seonbi')"), ('개별', "()=>__shop('p','uiwon',{a:2,b:3,c:0})")): g.evaluate(js); g.wait_for_timeout(650); g.screenshot(path=str(out / f'{lang}_{name}_{k}.png'))
                c.close()
        for tag, w, h in (('휴대폰', 390, 844), ('눕힌 휴대폰', 844, 390), ('PC', 1280, 720)):
            c, g, mob = page('ko-KR', w, h); hit = lambda s: g.tap(s, timeout=4000) if mob else g.click(s, timeout=4000); w8 = lambda: g.wait_for_timeout(700)
            try:
                g.evaluate("()=>{saveMeta();meta.coins=350;meta.up={};meta.ps={};selChar='jangsu';shopTab='c';renderTitle();show('title')}"); w8(); hit('#shopBtn'); w8()
                hit('#upb-hp'); hit('#buy-hp'); ok(g.evaluate("()=>[meta.upB.hp,meta.up.hp,meta.coins].join()") == 'true,1,320', f'{tag}: 공통 수련 사기 ' + g.evaluate("()=>[meta.upB.hp,meta.up.hp,meta.coins].join()")); g.evaluate("()=>{meta.coins=350}")
                hit('#tabShopP'); g.wait_for_timeout(80); ok(g.get_attribute('#psw-jangsu', 'aria-pressed') == 'true', f'{tag}: 시작 화면에서 고른 퇴마사가 골라져 있음')
                hit('#psw-baekjeong'); g.wait_for_timeout(80); hit('#psb-a'); g.wait_for_timeout(60); hit('#psb-a'); g.wait_for_timeout(60)
                ok(g.evaluate("()=>[psLv('baekjeong','a'),meta.coins].join()") == '2,50' and g.is_disabled('#psb-a') and g.is_disabled('#psb-c') and '2/7' in g.inner_text('#psw-baekjeong'), f'{tag}: 두 번 사기 {g.evaluate("()=>JSON.stringify(meta.ps)+meta.coins")}')
                g.reload(); g.wait_for_timeout(600); ok(g.evaluate("()=>psLv('baekjeong','a')") == 2, f'{tag}: 다시 열어도 남음')
                g.evaluate(READY); g.evaluate("()=>{newGame('baekjeong',[],0,'normal','normal');G.queue.length=0;show(null);stTab='w';openStatus&&openStatus()}"); w8(); ok('되돌아오는 칼' in g.inner_text('#status'), f'{tag}: 상태창에 개별 수련이 없음')
            except Exception as e: fails.append(f'{tag}: 누르다 멈춤 {str(e).splitlines()[0][:200]}')
            c.close()
        br.close()
    fails += ['오류 ' + e for e in dict.fromkeys(errs)]
    if fails: print(f'FAIL shop_fit ({len(fails)})\n  ' + '\n  '.join(fails[:60])); sys.exit(1)
    print(f'PASS shop_fit (수련 도장 {n}번 · 누르기 세 가지 화면)')
if __name__ == '__main__': main()
