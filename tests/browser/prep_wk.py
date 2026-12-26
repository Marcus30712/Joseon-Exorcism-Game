"""v23.10 출정 준비 한 장을 아이폰 사파리와 같은 엔진으로 본다. xvfb-run -a python3.12 tests/browser/prep_wk.py [그림 폴더] [@fontsource 폴더]
 재는 코드와 기준은 prep_fit.py의 것 그대로(화면 한 장 · 단추 제자리 · 글이 칸 안에 · 낙관이 글을 가리지 않음 · 안에서 밀리지 않음).
 그리고 칸과 머리의 그림이 제 비율로 보이는지, 고르는 곳이 안에서 밀리고 「더 있음」 흐림이 맞는지"""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent))
import wk
from prep_fit import MEAS, OPEN, SET, INNER, judge, panes
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/prep_wk'); out.mkdir(parents=True, exist_ok=True)
fonts = sys.argv[2] if len(sys.argv) > 2 else None; more = 0 if fonts else 60
uri = wk.page(fonts=fonts); fails = []; n = 0
def ok(c, m):
    if not c: fails.append(m)
PICS = """()=>[...document.querySelectorAll('#prep img')].filter(e=>e.checkVisibility({visibilityProperty:true})).filter(e=>{const r=e.getBoundingClientRect();return !e.complete||!e.naturalWidth||r.height<20||Math.abs(r.width/r.height-e.naturalWidth/e.naturalHeight)>.06}).map(e=>(e.closest('button')||{}).id+' '+e.offsetWidth+'×'+e.offsetHeight)"""
for lang in ('ko-KR', 'zh-CN'):
    for w, h in ((390, 664), (390, 844), (375, 667), (360, 640), (375, 553), (844, 390), (844, 340), (1280, 720)):
        g = wk.WK(uri, w, h, lang); inner = INNER.get((w, h), 0) + more
        for st in ('new', 'all', 'rush', 'tale'):
            g.js(SET, st); first = None
            for k in panes(st):
                g.js(OPEN, k); g.wait(60); r = g.js(MEAS); first = first or r['at']; n += 1; at = f'{lang[:2]} {w}×{h} {st}/{k}'
                fails.extend(judge(at, r, first, inner)); [fails.append(f'{at}: 그림이 이상함 {x}') for x in g.js(PICS)]
                if st == 'all' and (w, h) in ((390, 664), (844, 340), (1280, 720)): g.wait(120); g.shot(out / f'prep_{lang[:2]}_{w}x{h}_{k}.png')
        if (w, h) == (375, 553):
            P = "()=>{const p=document.querySelector('#prepPanes');return [Math.round(p.scrollTop),Math.round(p.scrollHeight-p.clientHeight),p.classList.contains('more')]}"
            g.js(SET, 'all'); g.js(OPEN, 'pae'); g.wait(80); a = g.js(P); g.js("()=>{document.querySelector('#prepPanes').scrollTop=9999}"); g.wait(120); b = g.js(P); g.js("()=>document.querySelector('#pae-munchang').click()"); g.wait(120); c = g.js(P)
            ok(a[0] == 0 and a[1] > 20 and a[2] and b[0] == b[1] and not b[2] and c == b, f'{lang[:2]} 375×553: 안에서 밀기 {a} {b} {c}')
        g.close()
fails = list(dict.fromkeys(fails)); print(('FAIL' if fails else 'PASS') + f' prep_wk (사파리 엔진 {n}쪽)'); print('\n'.join(fails[:60])); sys.exit(bool(fails))
