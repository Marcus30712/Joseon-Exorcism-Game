"""v23.13 막 앞뒤의 이야기 창과 「이야기」 탭을 아이폰 사파리와 같은 엔진으로 본다. xvfb-run -a python3.12 tests/browser/story_wk.py [그림 폴더] [@fontsource 폴더]
 재는 코드와 기준은 story.py의 것 그대로(책장이 화면 안에 · 글이 넘치지 않음 · 이름표가 글과 단추를 가리지 않음 · 그림이 그려짐 · 탭이 한 줄).
 그리고 세로로 쓴 이름표의 숫자가 눕지 않는지, 종이의 결이 보이는지, 눌러서 다시 읽고 덮으면 보던 자리인지"""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent))
import wk
from story import MEAS, PAGES, TAB
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/story_wk'); out.mkdir(parents=True, exist_ok=True)
fonts = sys.argv[2] if len(sys.argv) > 2 else None; uri = wk.page(fonts=fonts); fails = []; n = 0
def ok(c, m):
    if not c: fails.append(m)
# 이름표의 숫자: 가로로 선 채 한 칸. 누웠으면 두 자리 숫자의 높이가 글자보다 길어진다
NUM = "()=>{const i=document.querySelector('#storyLab i'),f=parseFloat(getComputedStyle(i).fontSize),r=i.getBoundingClientRect();return [r.height<=f*1.35,Math.round(r.width),Math.round(r.height),f,getComputedStyle(document.querySelector('.tbk')).backgroundImage.startsWith('url(')]}"
for lang in ('ko-KR', 'zh-CN'):
    for w, h in ((320, 568), (375, 560), (390, 664), (390, 844), (768, 1024), (667, 331), (844, 390), (1366, 657), (1440, 900)):
        g = wk.WK(uri, w, h, lang); at = f'{lang[:2]} {w}×{h}'; names = g.js(PAGES)
        for i in range(len(names)):
            r = g.js(MEAS, i); n += 1
            for b in r[1]:
                if fonts or '글이 넘침' not in b: fails.append(f'{at} {r[0]}: {b}')
            if names[i] in ('1s', '13e', '14s'):
                q = g.js(NUM); ok(q[0], f'{at} {names[i]}: 이름표의 숫자가 누움 {q}'); ok(q[4], f'{at}: 종이의 결이 없음')
            if names[i] in ('3s', '13e', '결말4') and (w, h) in ((390, 664), (390, 844), (844, 390), (1440, 900)): g.wait(450); g.shot(out / f'story_{lang[:2]}_{w}x{h}_{names[i]}.png')
        g.js("()=>{meta.story={};for(const k of ['1s','1e','2s','2e','3s','3e','4s','4e','7s','7e','10s','10e','13s','14e','15e'])meta.story[k]=1;show(null);openCodex('title');document.querySelector('#tabStory').click();}")
        for _ in range(60):
            g.wait(100)
            if g.js("()=>document.querySelectorAll('canvas[data-pic]').length") == 0: break
        for b in g.js(TAB): fails.append(f'{at} 탭: {b}')
        if (w, h) in ((390, 844), (1440, 900)): g.shot(out / f'tab_{lang[:2]}_{w}x{h}.png')
        if (w, h) == (390, 844):
            g.js("()=>document.querySelector('[data-story=\"13s\"]').scrollIntoView({block:'center'})"); y = g.js("()=>document.querySelector('#overlay').scrollTop"); g.js("()=>document.querySelector('[data-story=\"13s\"]').click()"); g.wait(750)
            a = g.js("()=>[modal,document.querySelector('#storyArt').classList.contains('ink')]"); g.js("()=>document.querySelector('#storyNext').click()"); g.wait(100); b = g.js("()=>[modal,codexTab,document.querySelector('#overlay').scrollTop]")
            ok(a == ['story', True] and b[:2] == ['codex', 'story'] and abs(b[2] - y) <= 2 and y > 500, f'{at} 다시 읽기 {a} {b} 자리 {y}')
        g.close()
fails = list(dict.fromkeys(fails)); print(('FAIL' if fails else 'PASS') + f' story_wk (사파리 엔진 {n}쪽)'); print('\n'.join(fails[:60])); sys.exit(bool(fails))
