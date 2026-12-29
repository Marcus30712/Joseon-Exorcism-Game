#!/usr/bin/env python3
"""v23.15 주막 대장장이 · 보패상의 바꾸는 창: 여러 화면에서 재고 실제로 눌러 본다(어둠 퇴마록 v0.75의 trade_fit.py에서 배움). 짝이 옳게 적히는지는 단위 시험 swap_mates.
  python3 tests/browser/trade_fit.py [그림 둘 곳] [글꼴 도우미 realfont.py가 있는 곳]
  1) 화면 서른두 가지와 아이폰 여덟 가지 × 두 언어 × 퇴마사 일곱 × 창 일곱 가지(글이 가장 긴 것들로): 한 장에 듦(넘어도 되는 작은 화면은 CAP), 옆으로 안 넘침, 글이 카드 밖으로 안 나감,
     꼬리표는 한 줄, 카드끼리 겹치지 않음, 누르는 것 높이 30 이상
  2) 실제로 누르기: 내려놓을 것 → 받을 것 → 값을 내고 바뀜 · 「그만두기」는 엽전 그대로 · PC의 번호 글쇠 · 다른 고르기 창은 예전 모습 그대로
재는 코드와 기준은 사파리 엔진으로 재는 trade_wk.py도 쓴다"""
import sys, pathlib
from prep_fit import SIZES, SAFE
# 넘어도 되는 화면과 그 길이(점). 밀어서 볼 수 있다. 그 밖은 모두 한 장
CAP = {(568, 320): 16}  # 옛 아이폰 SE를 눕혔을 때
READY = """()=>{fullOn=()=>true;meta.set.story='off';meta.unl=[...new Set([...meta.unl,...Object.keys(WD).map(k=>'w:'+k)])];const s=document.createElement('style');s.textContent='#ach{display:none!important}';document.head.append(s);
 const inP=swapInP,inW=swapInW,desc=d=>Array.isArray(d.desc)?d.desc[0]:d.desc,len=(D,k)=>desc(D[k]).length+D[k].name.length*2,by=(a,D)=>a.slice().sort((x,y)=>len(D,y)-len(D,x));
 window.__t=(cid,W,P,kind,drop,long)=>{newGame(cid,[],0,'normal','normal');G.queue.length=0;show(null);G.weapons=[];G.passives={};for(const [id,lv,ev,more] of W){addWeapon(id);const w=G.weapons[G.weapons.length-1];w.lv=lv;if(ev)Object.assign(w,{lv:WD[id].max,evo:true,ev2:ev});Object.assign(w,more||{})}
  for(const [id,lv] of P)G.passives[id]=lv;G.stage=8;G.coins=9999;G.tavBuy={};G.tavShow=TAVERN.map(t=>t.id);recompute();
  const p3=(D,a,own)=>by(a.filter(k=>!own(k)),D).slice(0,3),J=__job(cid);swapInP=long?()=>p3(PD,J.p,k=>G.passives[k]>0):inP;swapInW=long?()=>p3(WD,J.w,k=>G.weapons.some(w=>w.id===k)):inW;
  openSwap(TAVERN.find(t=>t.id===(kind==='w'?'smith':'pmerch')),()=>{renderTavern();show('tavern')});if(drop!=null)pickFns[drop]()};
 window.__job=c=>{const ok=d=>!d.job||d.job===c||(d.also||[]).includes(c);return {w:Object.keys(WD).filter(k=>WD[k].type==='w'&&!WD[k].fuse&&ok(WD[k])),p:Object.keys(PD).filter(k=>ok(PD[k]))}};
 window.__cases=c=>{const {w,p}=__job(c),st=CHARS[c].start,lp=by(p.filter(k=>w.some(x=>WD[x].evo===k)),PD).slice(0,4),mw=lp.map(k=>by(w.filter(x=>WD[x].evo===k),WD)[0]),lw=by(w.filter(k=>k!==st),WD).slice(0,3),far=by(p.filter(k=>![st,...lw].some(x=>WD[x].evo===k)),PD).slice(0,4),big={seals:['a','b'],lb:12,tm:'x'},S=[[st,3],...lw.map(k=>[k,2])],F=far.map(k=>[k,2]);
  return {p_need:[mw.map(k=>[k,4]),lp.map(k=>[k,3]),'p'],p_done:[mw.map(k=>[k,5,2]),lp.map(k=>[k,3]),'p'],p_free:[S,F,'p'],p_in:[S,F,'p',0,1],w_need:[S,[...new Set(lw.map(k=>WD[k].evo))].map(k=>[k,2]),'w'],w_done:[[[st,3],...lw.map(k=>[k,5,5,big])],F,'w'],w_in:[S,F,'w',0,1]}}}"""
MEAS = r"""()=>{const o=document.querySelector('#overlay'),P=document.querySelector('#pick'),R=e=>e.getBoundingClientRect(),O=[];
 for(const c of Object.keys(CHARS)){const K=__cases(c);for(const k in K){__t(c,...K[k]);const bad=[],B=[...P.querySelectorAll('.card')],nm=b=>b.querySelector('.nm').textContent;
  for(const b of B){const a=R(b);if(a.height<29.5)bad.push('낮은 카드 '+nm(b)+' '+Math.round(a.height));
   for(const e of b.querySelectorAll('.nm,.badge,p,.et,.er,em')){if(!e.checkVisibility())continue;const g=document.createRange();g.selectNodeContents(e);for(const r of g.getClientRects())if(r.width>1&&(r.left<a.left+2||r.right>a.right-2||r.top<a.top-1.5||r.bottom>a.bottom+1.5)){bad.push('카드 밖 '+nm(b)+' '+e.textContent.slice(0,16));break}}
   const t=b.querySelector('.et');if(t&&R(t).height>26)bad.push('꼬리표가 두 줄 '+t.textContent);if(!b.classList.contains('stop')&&!t)bad.push('꼬리표가 없음 '+nm(b));
   const key=b.querySelector('kbd');if(key&&key.checkVisibility())for(const e of b.querySelectorAll('p,.er,em')){if(!e.checkVisibility())continue;const g=document.createRange(),q=R(key);g.selectNodeContents(e);if([...g.getClientRects()].some(r=>r.right>q.left&&r.left<q.right&&r.bottom>q.top+1&&r.top<q.bottom))bad.push('번호가 글을 가림 '+nm(b))}}
  for(const [i,a] of B.entries())for(const b of B.slice(i+1)){const x=R(a),y=R(b);if(x.right>y.left+1&&y.right>x.left+1&&x.bottom>y.top+1&&y.bottom>x.top+1)bad.push('카드가 겹침 '+nm(a)+' · '+nm(b))}
  const s=B.find(b=>b.classList.contains('stop')),z=R(s);for(const e of P.querySelectorAll('h2,.lede,.pknote')){if(!e.checkVisibility())continue;const g=document.createRange();g.selectNodeContents(e);if([...g.getClientRects()].some(r=>r.right>z.left+1&&r.left<z.right-1&&r.bottom>z.top+1&&r.top<z.bottom-1))bad.push('그만두기가 글을 가림 '+e.id)}
  O.push({at:c+' '+k,full:o.scrollHeight-o.clientHeight,wide:o.scrollWidth-o.clientWidth,bad:[...new Set(bad)]})}}return O}"""
def judge(at, L, cap):
    out = []
    for r in L:
        out += [f"{at} {r['at']}: {b}" for b in r['bad']]
        if r['full'] > cap + 1: out.append(f"{at} {r['at']}: 한 장을 넘음 +{r['full']} (기준 {cap})")
        if r['wide'] > 0: out.append(f"{at} {r['at']}: 옆으로 넘침 +{r['wide']}")
    return out
def main():
    from playwright.sync_api import sync_playwright
    out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/trade_fit'); out.mkdir(parents=True, exist_ok=True); real = None
    if len(sys.argv) > 2: sys.path.insert(0, sys.argv[2]); import realfont; real = realfont.real
    more = 0 if real else 60  # 화면 글꼴을 못 받으면 넓은 대신 글꼴로 재어 더 길다
    game = (pathlib.Path(__file__).resolve().parents[2] / 'index.html').as_uri(); fails, errs, n, longest = [], [], 0, {}
    ok = lambda c, m: c or fails.append(m)
    with sync_playwright() as p:
        br = p.chromium.launch()
        def page(loc, w, h, safe=None, touch=None):
            mob = touch if touch is not None else w < 700 or h < 500 or bool(safe)
            c = br.new_context(locale=loc, viewport={'width': w, 'height': h}, is_mobile=mob, has_touch=mob, service_workers='block')
            if real: real(c)
            else: c.route('**/fonts.g*/**', lambda r: r.abort())
            g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e)[:200])); g.goto(game)
            if safe: c.new_cdp_session(g).send('Emulation.setSafeAreaInsetsOverride', {'insets': dict(zip(('top', 'right', 'bottom', 'left'), safe))})
            g.wait_for_timeout(700 if real else 400); g.evaluate(READY); return c, g
        for lang, loc in (('ko', 'ko-KR'), ('zh', 'zh-CN')):
            for name, w, h, safe in [(f'{w}x{h}', w, h, None) for w, h in SIZES] + [(a, b, c, d) for a, b, c, *d in SAFE]:
                c, g = page(loc, w, h, safe); g.evaluate("()=>__t('seonbi',...__cases('seonbi').p_need)"); g.wait_for_timeout(120); g.evaluate('()=>document.fonts.ready.then(()=>1)')
                L = g.evaluate(MEAS); n += len(L); fails.extend(judge(f'{lang} {name}', L, CAP.get((w, h), 0) + more)); m = max(r['full'] for r in L)
                if m > 1: longest[f'{lang} {name}'] = m
                if (w, h) in ((320, 568), (390, 844), (667, 331), (844, 390), (768, 1024), (1280, 720)):
                    for k in ('p_need', 'p_in', 'w_done', 'w_in'): g.evaluate("k=>__t('seonbi',...__cases('seonbi')[k])", k); g.wait_for_timeout(650); g.screenshot(path=str(out / f'{lang}_{name}_{k}.png'))
                c.close()
        for tag, w, h, touch in (('휴대폰', 390, 844, True), ('눕힌 휴대폰', 844, 390, True), ('PC', 1280, 720, False)):
            c, g = page('ko-KR', w, h, None, touch); hit = lambda s: g.tap(s, timeout=4000) if touch else g.click(s, timeout=4000); w8 = lambda: g.wait_for_timeout(700)
            OPEN = "()=>{const a=CHARS.seonbi.start,w=__job('seonbi').w.filter(k=>k!==a&&WD[k].evo!==WD[a].evo),b=w[0],d=w.find(k=>WD[k].evo!==WD[b].evo),far=__job('seonbi').p.filter(p=>![a,b,d].some(k=>WD[k].evo===p));__t('seonbi',[[a,3],[b,3],[d,3]],[[WD[a].evo,3],[far[0],3],[far[1],2]],'p')}"
            st = lambda: g.evaluate("()=>[modal,G.coins,JSON.stringify(G.passives)]")
            try:
                g.evaluate(OPEN); g.evaluate("()=>{G.tavShow=TAVERN.map(t=>t.id);renderTavern();show('tavern')}"); w8(); a = st(); cost = g.evaluate("tavPrice(TAVERN.find(t=>t.id==='pmerch'))"); hit('#tav-pmerch'); w8()
                ok(g.locator('#pick .card').count() == 4 and g.locator('#pick .card.need').count() == 1, f'{tag}: 보패상 창의 카드'); name = g.inner_text('#pick1 .nm'); hit('#pick1'); w8(); ok(name in g.inner_text('#pickTitle'), f'{tag}: 「{name}」 다음 창')
                ok(g.locator('#pick .card.pair').count() >= 1, f'{tag}: 짝 보장'); hit('#pick .card.pair >> nth=0'); g.wait_for_timeout(80); b = st(); ok(b[0] == 'tavern' and b[1] == a[1] - cost and b[2] != a[2], f'{tag}: 고른 뒤 {b} (앞 {a}, 값 {cost})')
                for deep in (False, True):
                    g.evaluate(OPEN); w8(); a = st()
                    if deep: hit('#pick1'); w8()
                    hit('#pick .card.stop'); g.wait_for_timeout(80); b = st(); ok(b[0] == 'tavern' and b[1:] == a[1:], f'{tag}: 그만두기 {b} (앞 {a})')
                if not touch: g.evaluate(OPEN); w8(); g.keyboard.press('2'); w8(); ok(g.locator('#pick .card.pair').count() >= 1, 'PC: 글쇠 2'); g.keyboard.press('4'); g.wait_for_timeout(80); ok(st()[0] == 'tavern', 'PC: 글쇠 4 = 그만두기')
                g.evaluate("()=>{show(null);openSeal&&openSeal()}"); g.wait_for_timeout(80); ok(not g.evaluate("()=>document.getElementById('pick').classList.contains('trade')||!document.getElementById('pickNote').hidden") and g.locator('#pick .card .cm').count() > 0, f'{tag}: 다른 고르기 창에 바꾸는 창의 모습이 남음')
            except Exception as e: fails.append(f'{tag}: 누르다 멈춤 {str(e).splitlines()[0][:200]}')
            c.close()
        br.close()
    fails += ['오류 ' + e for e in dict.fromkeys(errs)]; print('한 장을 넘는 화면:', longest or '없음')
    if fails: print(f'FAIL trade_fit ({len(fails)})\n  ' + '\n  '.join(fails[:60])); sys.exit(1)
    print(f'PASS trade_fit (창 {n}번 · 누르기 세 가지 화면)')
if __name__ == '__main__': main()
