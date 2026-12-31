"""v23.20 간체의 긴 글을 아이폰 사파리와 같은 엔진으로 본다. xvfb-run -a python3.12 tests/browser/fix_2320_wk.py [게임.html] [그림 폴더] [@fontsource 폴더]
 사파리는 「낱말을 끊지 않음」(word-break: keep-all)이면 띄어쓰기 없는 간체를 쉼표에서도 끊지 않는다(크롬은 끊는다). 그래서 설화 장면의 글이 한 줄로 화면 밖까지 나갔다.
 1) 설화 세 편의 표지 · 막 · 조각 · 결말 글이 화면 안에 들어감(폭 셋)  2) 보스 필살기의 「피하는 법」 한 줄도(알림은 뜰 때 잠깐 커지므로 배치된 너비로 잰다)  3) 진혼록 「이야기」 탭의 합계 줄(막 이야기를 껐을 때가 가장 긺)  4) 한국어도 넘치지 않음"""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent))
import wk
game = sys.argv[1] if len(sys.argv) > 1 else str(wk.GAME); out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None; uri = wk.page(game, sys.argv[3] if len(sys.argv) > 3 else None)
if out: out.mkdir(parents=True, exist_ok=True)
fails, n = [], 0
FIT = """()=>{const o=document.querySelector('#overlay'),e=document.querySelector('#sceneText'),g=document.createRange();g.selectNodeContents(e);const r=[...g.getClientRects()].filter(q=>q.width>1),p=e.parentElement.getBoundingClientRect();
 return [modal,o.scrollWidth-o.clientWidth,Math.round(Math.max(...r.map(q=>q.right))-p.right),r.length]}"""
ULT = """()=>{const L=[];const seen=new Set(),walk=(o,k,d)=>{if(!o||typeof o!=='object'||seen.has(o)||d>6)return;seen.add(o);for(const q in o){let v=o[q];if(q==='hint'){try{if(typeof v==='function')v=v()}catch(e){v=null}if(typeof v==='string'&&v)L.push([k,v])}else walk(v,k||q,d+1)}};walk(BSK,'',0);walk(EN,'',0);walk(BOSS,'',0);for(const m of [typeof MIDS!=='undefined'?MIDS:0])walk(m,'',0);
 const T=document.querySelector('#toast'),bad=[];for(const [k,v] of L){T.innerHTML='<div class="big red ult">가<em></em></div>';const e=T.querySelector('em');e.textContent=v;const m=Math.min(innerWidth*.88,520);if(e.scrollWidth>e.clientWidth+1||e.offsetWidth>m+1)bad.push(k+' '+e.scrollWidth+'/'+Math.round(m)+' '+v.slice(0,24))}
 T.innerHTML='';return [L.length,bad]}"""
for lang in ('zh-CN', 'ko-KR'):
    for w, h in ((320, 568), (402, 874), (768, 1024)):
        g = wk.WK(uri, w, h, lang); g.js("()=>{requestAnimationFrame=()=>0;FULL_LOADED=FULL_HASH;meta.set.story='off'}")
        for t in ('woochi', 'jiha', 'bari'):
            for part in ('lede', 'act0', 'act1', 'act2', 'frag0', 'frag1', 'frag2', 'end'):
                g.js("([t,p])=>{const T=TALES[t],i=+p.slice(-1);openScene([{title:T.n,t:p==='lede'?T.lede:p==='end'?T.end:p.startsWith('act')?T.acts[i].intro:T.frags[i].t}])}", [t, part])
                g.wait(30); m, over, past, lines = g.js(FIT); n += 1
                if m != 'scene' or over > 0 or past > 0 or not lines: fails.append(f'{lang} {w} {t} {part}: 창 {m} · 화면 밖 {over} · 종이 밖 {past} · {lines}줄')
                if out and w == 402 and t == 'woochi' and part == 'act0': g.wait(500); g.shot(out / f'scene_{lang[:2]}.png')
        c, bad = g.js(ULT); n += c; fails += [f'{lang} {w} 피하는 법 {b}' for b in bad]
        if not c: fails.append(f'{lang} {w}: 피하는 법을 찾지 못함')
        r = g.js("()=>{openCodex('title');codexTab='story';renderCodex();const e=document.querySelector('#codexSum'),g=document.createRange();g.selectNodeContents(e);const q=[...g.getClientRects()].filter(r=>r.width>1);return [Math.round(Math.min(...q.map(r=>r.left))),Math.round(innerWidth-Math.max(...q.map(r=>r.right))),e.textContent.length]}"); n += 1
        if min(r[0], r[1]) < 4 or r[2] < 10: fails.append(f'{lang} {w} 진혼록의 합계 줄이 화면 가장자리를 넘음: 왼쪽 {r[0]} · 오른쪽 {r[1]} 남음')
        g.close()
print(('FAIL' if fails else 'PASS') + f' fix_2320_wk (사파리 엔진, 설화 글 · 피하는 법 · 진혼록 {n}번)')
for m in fails[:30]: print('  ' + m)
sys.exit(1 if fails else 0)
