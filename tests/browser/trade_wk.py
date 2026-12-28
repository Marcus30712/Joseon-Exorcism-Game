#!/usr/bin/env python3
"""주막의 바꾸는 창(v23.15)을 사파리와 같은 엔진에서 잰다. 크기와 기준은 trade_fit.py와 같다. 깔기와 돌리기는 wk.py.
  xvfb-run -a python3.12 tests/browser/trade_wk.py [그림 둘 곳] [@fontsource 폴더]"""
import sys, pathlib
import wk
from prep_fit import SIZES
from trade_fit import READY, MEAS, CAP, judge
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/trade_wk'); out.mkdir(parents=True, exist_ok=True); fonts = sys.argv[2] if len(sys.argv) > 2 else None
uri = wk.page(fonts=fonts); fails, n = [], 0
for lang, loc in (('ko', 'ko-KR'), ('zh', 'zh-CN')):
    for w, h in SIZES:
        g = wk.WK(uri, w, h, loc); g.js(READY); g.js("()=>__t('seonbi',...__cases('seonbi').p_need)"); g.wait(250)
        L = g.js(MEAS); n += len(L); fails += judge(f'{lang} {w}×{h}', L, CAP.get((w, h), 0) + (12 if fonts else 60))  # 글자를 그리는 법이 조금 달라 열두 점까지 봐준다
        if (w, h) in ((390, 844), (844, 390)): g.js("()=>__t('seonbi',...__cases('seonbi').w_in)"); g.wait(650); g.shot(out / f'{lang}_{w}x{h}.png')
        g.close()
if fails: print(f'FAIL trade_wk (사파리 엔진 {n}창)\n' + '\n'.join(fails[:40])); sys.exit(1)
print(f'PASS trade_wk (사파리 엔진 {n}창)')
