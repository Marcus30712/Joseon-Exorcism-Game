#!/usr/bin/env python3
"""수련 도장(v23.17)을 사파리와 같은 엔진에서 잰다. 크기와 재는 것은 shop_fit.py와 같다. 깔기와 돌리기는 wk.py.
  xvfb-run -a python3.12 tests/browser/shop_wk.py [그림 둘 곳] [@fontsource 폴더]"""
import sys, pathlib
import wk
from prep_fit import SIZES
from shop_fit import READY, MEAS, judge, onepage
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/shop_wk'); out.mkdir(parents=True, exist_ok=True); fonts = sys.argv[2] if len(sys.argv) > 2 else None
uri = wk.page(fonts=fonts); fails, n = [], 0
for lang, loc in (('ko', 'ko-KR'), ('zh', 'zh-CN')):
    for w, h in SIZES:
        g = wk.WK(uri, w, h, loc); g.js(READY); g.js("()=>__shop('p','seonbi',{a:2,b:1,c:0})"); g.wait(250)
        L = g.js(MEAS); n += len(L); fails += judge(f'{lang} {w}×{h}', L, (12 if fonts else 60) if onepage(w, h) else None)
        if (w, h) in ((390, 844), (844, 390)): g.js("()=>__shop('p','uiwon',{a:2,b:3,c:0})"); g.wait(650); g.shot(out / f'{lang}_{w}x{h}.png')
        g.close()
if fails: print(f'FAIL shop_wk (사파리 엔진 {n}번)\n' + '\n'.join(fails[:40])); sys.exit(1)
print(f'PASS shop_wk (사파리 엔진 {n}번)')
